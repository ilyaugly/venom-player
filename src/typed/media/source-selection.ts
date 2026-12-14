/** Shaka streaming candidates and native file fallback in the original Venom source host. */
export interface SourceOptions {
  dasha?: string; dash?: string; hls?: string;
  file?: Record<string, string>; quality?: unknown; time?: number;
}
import type { EngineEvent, EngineObserver, StreamPreferences } from './engine-contract';
import type { ExternalSubtitle, ShakaSourceOptions } from './shaka-engine';
import { matchStreamTrack } from './engine-contract';
import { readOwnedPreferences, awaitVideoDisposal, startOwnedStream, stopOwnedStream, type StreamLoadHost, type OwnedStreamFactory } from './engine-lifecycle';
export interface OwnedSourceOptions extends SourceOptions {
  live?: boolean; cc?: ExternalSubtitle[]; preferredSubtitle?: string; subtitleOffLabel?: string;
}
interface OwnedFallbackHost extends StreamLoadHost {
  _options: OwnedSourceOptions;
  sourceGeneration?: number; sourcePending?: number;
  streamOwnsSubtitles?: boolean; live?: boolean;
  initFile(sources: Record<string, string>, quality: unknown): unknown;
  emit?(event: string, value: unknown): unknown;
  events?: { QUALITY: string };
}
/** Preserve the original ordering, with one active SDK per attempt. */
export async function initializeOwnedSource(host: OwnedFallbackHost, factory: OwnedStreamFactory, observer: () => EngineObserver, chooseInitialQuality: NonNullable<ShakaSourceOptions['chooseInitialQuality']>, allowDasha: () => boolean = () => true): Promise<unknown> {
  if (host.sourcePending !== undefined || host.streamEngine || host.hls || host.dash || host.p2p) throw new Error('Медиадвижок уже активен');
  const generation = (host.sourceGeneration || 0) + 1;
  host.sourceGeneration = host.sourcePending = generation;
  let pendingTicket = generation;
  const check = () => { if (host.sourceGeneration !== generation) throw new Error('Источник отменён'); };
  const {dasha, dash, hls, file, quality, time, cc, preferredSubtitle, subtitleOffLabel, live} = host._options;
  const adResumeTime = host.streamAdResumeTime;
  host.streamAdResumeTime = undefined;
  const adPreferences = host.streamAdPreferences;
  host.streamAdPreferences = undefined;
  const candidates: {kind: 'dash' | 'hls'; url: string}[] = [];
  type Resume = {time?: number; playing: boolean; rate: number; preferences?: StreamPreferences};
  const snapshot = (): Resume => ({
    time: !host.live && Number.isFinite(host.video.currentTime) && host.video.currentTime >= 0 ? host.video.currentTime : undefined,
    playing: !host.video.paused, rate: host.video.playbackRate, preferences:readOwnedPreferences(host)
  });
  const restore = (resume: Resume) => {
    check();
    if (Number.isFinite(resume.rate) && resume.rate > 0) host.video.playbackRate = resume.rate;
    if (resume.playing) {
      // Autoplay rejection is not a transport failure and must not consume another candidate.
      try { void Promise.resolve(host.video.play()).catch(() => {}); } catch (_) { /* browser policy or user interruption */ }
    }
  };
  const run = async (start: number, resume?: Resume, failure?: unknown): Promise<unknown> => {
    const preferences = resume?.preferences ?? adPreferences;
    let lastError: unknown = failure ?? new Error('Нет подходящего источника');
    for (let index = start; index < candidates.length; index++) {
      check();
      const candidate = candidates[index];
      const events: EngineEvent[] = [], observe = observer();
      let committed = false, recovering = false;
      const forward = (event: EngineEvent) => {
        if (host.sourceGeneration !== generation || recovering) return;
        if (event.type !== 'error' || !event.error.fatal || index + 1 >= candidates.length && !file) { observe(event); return; }
        recovering = true;
        const ticket = ++pendingTicket;
        host.sourcePending = ticket;
        const state = snapshot();
        // Schedule after the initial commit, then acquire the same source generation.
        void Promise.resolve().then(async () => {
          check();
          try {
            await stopOwnedStream(host);
            check();
            const result = await run(index + 1, state, event.error);
            check();
            if (result !== undefined) host.emit?.(host.events?.QUALITY || 'quality', result);
          } catch (error) {
            if (host.sourceGeneration === generation) observe({type:'error',error:{...event.error,message:error instanceof Error ? error.message : event.error.message,cause:error}});
          } finally {
            if (host.sourceGeneration === generation && host.sourcePending === ticket) host.sourcePending = undefined;
          }
        }).catch(() => { /* cancellation before acquiring the source */ });
      };
      try {
        await startOwnedStream(host, {...candidate, startTime: live ? undefined : resume ? resume.time : adResumeTime ?? (time && time > 0 ? time : undefined), live, initialQuality:quality, preferences, chooseInitialQuality, externalSubtitles:Array.isArray(cc) ? cc : undefined, preferredSubtitle, subtitleOffLabel}, factory, event => {
          if (committed) forward(event); else events.push(event);
        });
        check();
        const fatal = events.find(event => event.type === 'error' && event.error.fatal);
        if (fatal?.type === 'error') { await stopOwnedStream(host); throw fatal.error; }
      } catch (error) {
        check();
        lastError = error;
        await host.streamDisposal;
        await awaitVideoDisposal(host);
        check();
        continue;
      }
      host.streamOwnsSubtitles = true;
      if (preferences?.audio && host.streamEngine) {
        const tracks = host.streamEngine.getTracks();
        if (matchStreamTrack(tracks.audio, preferences.audio)?.id === tracks.audioId) host.streamAudioPreferenceEngine = host.streamEngine;
      }
      committed = true;
      for (const event of events) { check(); forward(event); }
      if (resume) restore(resume);
      return;
    }
    if (file) {
      await host.streamDisposal;
      await awaitVideoDisposal(host);
      check();
      host.streamOwnsSubtitles = false;
      const wasLive = host.live;
      host.live = false; // The file candidates are VOD, regardless of the previous manifest.
      if (wasLive) host.emit?.('streamLive', false);
      const fileQuality = preferences?.quality ?? quality;
      if (preferences) host.emit?.('streamNative', undefined);
      if (resume || adResumeTime !== undefined) {
        // Native media requires metadata before seeking. Remove listeners on completion/cancel.
        const video = host.video;
        const cleanup = () => { video.removeEventListener('loadedmetadata', ready); video.removeEventListener('error', cleanup); if (host.cancelNativeResume === cleanup) host.cancelNativeResume = undefined; };
        const ready = () => {
          cleanup();
          if (host.sourceGeneration !== generation) return;
          const position = resume ? resume.time : adResumeTime;
          if (position !== undefined) { try { video.currentTime = position; } catch (_) { /* non-seekable file */ } }
          if (resume) restore(resume);
        };
        host.cancelNativeResume = cleanup;
        video.addEventListener('loadedmetadata', ready);
        video.addEventListener('error', cleanup);
        try { return host.initFile(file, fileQuality); } catch (error) { cleanup(); throw error; }
      }
      return host.initFile(file, fileQuality);
    }
    throw lastError;
  };
  try {
    if (dasha && allowDasha()) candidates.push({kind:'dash',url:dasha});
    if (dash) candidates.push({kind:'dash',url:dash});
    if (hls) candidates.push({kind:'hls',url:hls});
    return await run(0);
  }
  finally { if (host.sourceGeneration === generation && host.sourcePending === generation) host.sourcePending = undefined; }
}
