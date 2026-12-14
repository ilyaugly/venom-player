/** Lifecycle of the existing engine host, including an optional asynchronous streaming source. */
import { streamPreferences, type StreamPreferences, type StreamP2PStats, type EngineFailure, type EngineObserver, type MediaEngine } from './engine-contract';
import type { ShakaSourceOptions, LiveWindow, ShakaDiagnostics } from './shaka-engine';
export interface OwnedStream extends Pick<MediaEngine, 'getTracks' | 'selectAudio' | 'selectQuality' | 'selectSubtitle' | 'getLiveEdge'> {
  getLiveWindow?(): LiveWindow | null;
  getDiagnostics?(): ShakaDiagnostics;
  load(source: ShakaSourceOptions): Promise<void>;
  destroy(): Promise<void>;
}
export type OwnedStreamFactory = (video: HTMLVideoElement, emit: EngineObserver, source: ShakaSourceOptions) => OwnedStream;
interface StreamOwner {
  streamEngine?: OwnedStream;
  streamKind?: 'hls' | 'dash';
  streamOwnsSubtitles?: boolean;
  streamDisposal?: Promise<void>;
  streamGeneration?: number;
  sourceGeneration?: number;
  sourcePending?: number;
  cancelNativeResume?: () => void;
  streamAdResumeTime?: number;
  streamAdPreferences?: StreamPreferences;
  streamAudioPreferenceEngine?: OwnedStream;
  streamAudioIds?: (string | undefined)[];
  streamWarnings?: EngineFailure[];
  streamP2PStats?: StreamP2PStats;
  emit?(event: string, value: unknown): unknown;
  audioList?: string[];
  _url: string | null;
}
export interface StreamLoadHost extends StreamOwner {
  video: HTMLVideoElement;
  hls?: unknown; dash?: unknown; p2p?: unknown;
}
// A video element can be reused by a different source owner during renew.
const videoOwners = new WeakMap<HTMLVideoElement, StreamLoadHost>();
const videoDisposals = new WeakMap<HTMLVideoElement, Promise<void>>();
export async function awaitVideoDisposal(host: StreamLoadHost): Promise<void> {
  await videoDisposals.get(host.video);
  const owner = videoOwners.get(host.video);
  if (owner && owner !== host) throw new Error('Видеоплеер занят другим источником');
}
/** An explicit factory is required; the default transport remains unchanged. */
export async function startOwnedStream(host: StreamLoadHost, source: ShakaSourceOptions, factory: OwnedStreamFactory, observe: EngineObserver): Promise<void> {
  if (source.kind === 'native') throw new Error('Ожидается поток HLS или DASH');
  if (host.hls || host.dash || host.p2p || host.streamEngine) throw new Error('Медиадвижок уже активен');
  const generation = (host.streamGeneration || 0) + 1;
  host.streamGeneration = generation;
  await host.streamDisposal;
  await awaitVideoDisposal(host);
  if (host.streamGeneration !== generation) throw new Error('Источник отменён');
  if (host.hls || host.dash || host.p2p || host.streamEngine) throw new Error('Медиадвижок уже активен');
  const previousOwner = videoOwners.get(host.video);
  if (previousOwner && previousOwner !== host) throw new Error('Видеоплеер занят другим источником');
  let engine: OwnedStream | undefined;
  engine = factory(host.video, event => {
    if (engine && host.streamGeneration === generation && host.streamEngine === engine) observe(event);
  }, source);
  host.streamWarnings = [];
  host.streamP2PStats = undefined;
  videoOwners.set(host.video, host);
  host.streamEngine = engine;
  host.streamKind = source.kind;
  host._url = source.url;
  try {
    await engine.load(source);
    if (host.streamGeneration !== generation) throw new Error('Источник отменён');
  } catch (error) {
    if (host.streamEngine === engine) {
      try { await stopOwnedStream(host); } catch (_) { /* preserve load error */ }
    }
    throw error;
  }
}
/** Invalidate observers immediately, but retain the disposal barrier until it settles. */
export function stopOwnedStream(host: StreamOwner): Promise<void> | undefined {
  host.streamGeneration = (host.streamGeneration || 0) + 1;
  const engine = host.streamEngine;
  if (!engine) return host.streamDisposal;
  host.streamEngine = undefined;
  host.streamKind = undefined;
  host.streamAudioIds = undefined;
  host.streamAudioPreferenceEngine = undefined;
  host.streamWarnings = undefined;
  const hadP2PStats = host.streamP2PStats !== undefined;
  host.streamP2PStats = undefined;
  host.audioList = undefined;
  host._url = null;
  const video = (host as Partial<StreamLoadHost>).video;
  const disposal = Promise.resolve().then(() => engine.destroy()).then(() => {
    if (video && videoOwners.get(video) === host) videoOwners.delete(video);
    if (video && videoDisposals.get(video) === disposal) videoDisposals.delete(video);
  });
  if (video) videoDisposals.set(video, disposal);
  host.streamDisposal = disposal;
  // Legacy destroy callers are synchronous. Mark rejection handled without hiding it from awaiters.
  disposal.catch(() => {});
  // Diagnostic subscribers must not interrupt media disposal.
  if (hadP2PStats) { try {host.emit?.('streamP2PStats', undefined);} catch (_) {} }
  return disposal;
}
export interface DisposableEngine { destroy(): void }
export interface LifecycleHost extends StreamOwner {
  _offInterception?: (() => void) | null;
  p2p?: DisposableEngine | null;
  hls?: DisposableEngine | null;
  dash?: DisposableEngine | null;
  _url: string | null;
  removeAllListeners(): unknown;
  init(): PromiseLike<unknown> | unknown;
  events: { QUALITY: string };
  emit(event: string, value: unknown): unknown;
}
export function destroy(host: LifecycleHost, removeListeners?: boolean): void | Promise<void> {
  if (host.sourceGeneration !== undefined || host.streamOwnsSubtitles) host.sourceGeneration = (host.sourceGeneration || 0) + 1;
  host.sourcePending = undefined;
  host.cancelNativeResume?.();
  const disposal = host.streamGeneration !== undefined ? stopOwnedStream(host) : undefined;
  host._offInterception?.();
  host.p2p?.destroy();
  host.hls?.destroy();
  host.dash?.destroy();
  host._url = null;
  if (removeListeners) { host.streamAdResumeTime = undefined; host.streamAdPreferences = undefined; host.removeAllListeners(); }
  return disposal;
}
interface DeferredLoad { generation?: number; promise: Promise<void> }
const deferredLoads = new WeakMap<LifecycleHost, DeferredLoad>();
export function deferredInit(host: LifecycleHost): PromiseLike<void> {
  // Preserve the original synchronous invocation for legacy transports.
  if (!host.streamDisposal && !host.streamOwnsSubtitles && host.sourceGeneration === undefined) {
    try { return Promise.resolve(host.init()).then(quality => { if (quality) host.emit(host.events.QUALITY, quality); }); }
    catch (error) { return Promise.reject(error); }
  }
  const generation = host.sourceGeneration;
  const existing = deferredLoads.get(host);
  if (existing && existing.generation === generation) return existing.promise;
  const entry: DeferredLoad = {generation, promise: Promise.resolve()};
  const clear = () => { if (deferredLoads.get(host) === entry) deferredLoads.delete(host); };
  entry.promise = Promise.resolve(host.streamDisposal).then(() => {
    if (host.sourceGeneration !== generation) throw new Error('Источник отменён');
    const loading = host.init();
    entry.generation = host.sourceGeneration;
    return Promise.resolve(loading).then(quality => {
      if (host.sourceGeneration !== entry.generation) throw new Error('Источник отменён');
      if (quality) host.emit(host.events.QUALITY, quality);
    });
  }).then(clear, error => { clear(); throw error; });
  deferredLoads.set(host, entry);
  return entry.promise;
}

/** The native-TV advertising path must not start loading until owned media is released.
 * Legacy synchronous transports retain their original ordering. */
export function afterSourceDisposal<T>(host: Pick<StreamOwner, 'sourceGeneration' | 'streamDisposal'>, task: () => T): T | Promise<T> {
  const generation = host.sourceGeneration;
  if (!host.streamDisposal) return task();
  return host.streamDisposal.then(() => {
    if (host.sourceGeneration !== generation) throw new Error('Источник отменён');
    return task();
  });
}

/** Capture content time once, before an ad roll releases the active SDK. */
export function rememberOwnedAdPosition(host: Pick<StreamLoadHost, 'video' | 'streamEngine' | 'sourcePending' | 'streamAdResumeTime' | 'streamAdPreferences'> & {live?: boolean}): void {
  if (!host.streamEngine || host.sourcePending !== undefined) return;
  host.streamAdPreferences = readOwnedPreferences(host);
  const time = host.video.currentTime;
  host.streamAdResumeTime = !host.live && Number.isFinite(time) && time >= 0 ? time : undefined;
}

/** Only read a ready engine; capture failure must never block cleanup. */
export function readOwnedPreferences(host: Pick<StreamOwner, 'streamEngine'>): StreamPreferences | undefined {
  try { return host.streamEngine ? streamPreferences(host.streamEngine.getTracks()) : undefined; }
  catch (_) { return undefined; }
}

// Transfer a snapshot without changing the public configuration or constructor.
const renewPreferences = new WeakMap<object, StreamPreferences>();
export function rememberRenewPreferences(player: object, preferences: StreamPreferences | undefined): void {
  if (preferences) renewPreferences.set(player, preferences);
}
export function consumeRenewPreferences(player: object): StreamPreferences | undefined {
  const preferences = renewPreferences.get(player);
  renewPreferences.delete(player);
  return preferences;
}
