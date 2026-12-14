/** Shaka 5.x source boundary. Uses the caller's existing video element; no UI or legacy SDK emulation. */
import {emptyTracks, streamQualityChoices, streamQualityId, streamSubtitleLabels, matchStreamTrack} from './engine-contract';
import type {EngineObserver, EngineTracks, EngineSource, StreamPreferences, StreamP2PStats, P2PSegmentSample} from './engine-contract';

export interface ShakaAudioTrack {
  id?: number; active: boolean; language: string; label: string | null;
  roles: readonly string[]; codecs?: string | null; channelsCount?: number | null;
  audioSamplingRate?: number | null; spatialAudio?: boolean; accessibilityPurpose?: string | null;
  mimeType?: string | null;
}
export interface ShakaVideoTrack {
  active: boolean; width: number | null; height: number | null; bandwidth: number;
  label?: string | null; codecs?: string | null; frameRate?: number | null;
  hdr?: string | null; videoLayout?: string | null; colorGamut?: string | null;
  pixelAspectRatio?: string | null; mimeType?: string | null; roles?: readonly string[];
  language?: string;
}
export interface ShakaTextTrack { id: number; active: boolean; label: string | null; language: string; }
/** Generic parameters preserve the official track objects for selection. */
export interface ShakaRuntimeStats { estimatedBandwidth?: number; streamBandwidth?: number; maxSegmentDuration?: number; }
export interface ShakaDiagnostics { state: string; version?: string; manifestType?: string; live?: boolean; abr?: boolean; video?: ShakaVideoTrack; audio?: ShakaAudioTrack; subtitle?: ShakaTextTrack; stats?: ShakaRuntimeStats; p2p?: StreamP2PStats; }
export interface ShakaPort<A extends ShakaAudioTrack, V extends ShakaVideoTrack, T extends ShakaTextTrack> {
  attach(video: HTMLVideoElement): Promise<unknown>;
  load(url: string, startTime?: number, mimeType?: string): Promise<unknown>;
  destroy(): Promise<unknown>;
  getAudioTracks(): A[];
  getVideoTracks(): V[];
  getTextTracks(): T[];
  selectAudioTrack(track: A): void;
  selectVideoTrack(track: V, clearBuffer?: boolean, safeMargin?: number): void;
  selectTextTrack(track: T | null): void;
  addTextTrack?(uri: string, language: string, kind: string, mimeType: string | undefined, codec: string | undefined, label: string): Promise<T>;
  isAbrEnabled(): boolean;
  setAbrEnabled(enabled: boolean): boolean;
  isLive(): boolean;
  seekRange(): {start: number; end: number};
  getP2PStats?(): StreamP2PStats | undefined;
  getVersion?(): string;
  getManifestType?(): string;
  getStats?(): ShakaRuntimeStats;
  subscribe(listener: (event: 'tracks' | 'error' | 'p2p' | 'manifest', detail?: unknown) => void): () => void;
}
/** An explicit per-source authorization: never derive a swarm from a signed URL. */
export interface ShakaP2PConfig {
  allowPeerSharing: true;
  swarmId: string;
  trackers: readonly string[];
  iceServers?: readonly RTCIceServer[];
  /** Opt-in bounded cache and prefetch policy; default SDK policy otherwise. */
  profile?: 'balanced';
}
export function validateShakaP2PConfig(config: ShakaP2PConfig): void {
  if (config.allowPeerSharing !== true || typeof config.swarmId !== 'string' || !config.swarmId.trim()) throw new Error('P2P требует разрешения и идентификатора потока');
  if (config.profile !== undefined && config.profile !== 'balanced') throw new Error('Неизвестный профиль P2P');
  if (!Array.isArray(config.trackers) || !config.trackers.length || config.trackers.some(value => {
    try {const url = new URL(value); return url.protocol !== 'wss:' || !url.hostname || !!url.username || !!url.password || !!url.hash;}
    catch (_) {return true;}
  })) throw new Error('P2P требует явно заданных WSS-трекеров');
}
/** Conservative starting values, not a measured performance optimum. */
export function shakaP2PProfile(profile?: ShakaP2PConfig['profile']) {
  return profile === 'balanced' ? {segmentMemoryStorageLimit:128, p2pMaxPeers:16, highDemandTimeWindow:15, httpDownloadTimeWindow:30, p2pDownloadTimeWindow:90, httpDownloadInitialTimeoutMs:0} : {};
}
/** Local accounting for the official loader; do not count segment bytes twice. */
export class ShakaP2PCounters {
  private httpBytes = 0;
  private p2pBytes = 0;
  private uploadedBytes = 0;
  private segments = 0;
  private segmentErrors = 0;
  private readonly connections = new Set<string>();
  private closed = false;
  private trackerErrors = 0;
  private peerErrors = 0;
  private registrationErrors = 0;
  private recent: P2PSegmentSample[] = [];
  private sampledAt: number;
  private previous = [0,0,0];
  private rates = [0,0,0];
  constructor(private readonly clock: () => number = () => performance.now()) { this.sampledAt = clock(); }
  private validBytes(bytes: number): boolean {return Number.isSafeInteger(bytes) && bytes > 0;}
  download(bytes: number, transport: string): void {
    if (this.closed || !this.validBytes(bytes)) return;
    if (transport === 'http') this.httpBytes += bytes;
    else if (transport === 'p2p') this.p2pBytes += bytes;
  }
  upload(bytes: number): void {if (!this.closed && this.validBytes(bytes)) this.uploadedBytes += bytes;}
  peer(connected: boolean, peerId: string, infoHash: string): void {
    if (this.closed || !peerId || !infoHash) return;
    const key = JSON.stringify([peerId, infoHash]);
    if (connected) this.connections.add(key); else this.connections.delete(key);
  }
  segment(success: boolean): void {if (!this.closed) {if (success) this.segments++; else this.segmentErrors++;}}
  networkError(kind: 'tracker' | 'peer' | 'registration'): void {
    if(this.closed)return;
    if(kind==='tracker')this.trackerErrors++;
    else if(kind==='peer')this.peerErrors++;
    else if(kind==='registration')this.registrationErrors++;
  }
  recordSegment(state: P2PSegmentSample['state'], details: {segment?: {startTime?: number; endTime?: number}; streamType?: string; downloadSource?: string}): void {
    if(this.closed)return;
    if(state !== 'aborted')this.segment(state==='loaded');
    const start=details.segment?.startTime,end=details.segment?.endTime,stream=details.streamType;
    if(typeof start!=='number'||typeof end!=='number'||!Number.isFinite(start)||!Number.isFinite(end)||end<=start||(stream!=='main'&&stream!=='secondary'))return;
    const transport=details.downloadSource==='http'||details.downloadSource==='p2p'?details.downloadSource:'unknown';
    this.recent.push({start,end,stream,transport,state});
    if(this.recent.length>48)this.recent.shift();
  }
  snapshot(includeDiagnostics = false): StreamP2PStats {
    const total = this.httpBytes + this.p2pBytes;
    const now=this.clock(), elapsed=now-this.sampledAt;
    if(includeDiagnostics&&!this.closed&&elapsed>=1000){
      const current=[this.httpBytes,this.p2pBytes,this.uploadedBytes];
      this.rates=current.map((value,i)=>Math.round((value-this.previous[i])*8000/elapsed));
      this.previous=current;this.sampledAt=now;
    }
    return {httpBytes:this.httpBytes,p2pBytes:this.p2pBytes,uploadedBytes:this.uploadedBytes,peers:this.connections.size,segments:this.segments,segmentErrors:this.segmentErrors,ratio:total ? Math.round(this.p2pBytes / total * 10000) / 100 : 0,...(includeDiagnostics?{diagnostics:{httpBps:this.rates[0],p2pBps:this.rates[1],uploadBps:this.rates[2],trackerErrors:this.trackerErrors,peerErrors:this.peerErrors,registrationErrors:this.registrationErrors,recent:this.recent.map(item=>({...item}))}}:{})};
  }
  close(): void {this.closed = true; this.connections.clear(); this.recent=[]; this.rates=[0,0,0];}
}
/** Explicit configuration supplied by the embedding application for authorized content. */
export interface ShakaDrmConfig {
  readonly servers: Readonly<Record<string, string>>;
}
/** Forward only supported license-server settings. No keys or EME overrides. */
export function shakaDrmServers(config: ShakaDrmConfig): Record<string,string> {
  if (!config || !config.servers || typeof config.servers !== 'object' || Array.isArray(config.servers)) throw new Error('Не заданы серверы лицензий DRM');
  const result: Record<string,string> = {};
  const entries = Object.entries(config.servers);
  if (!entries.length) throw new Error('Не заданы серверы лицензий DRM');
  for (const [system, address] of entries) {
    if (!['com.widevine.alpha','com.microsoft.playready','com.apple.fps'].includes(system) || typeof address !== 'string') throw new Error('Неподдерживаемая конфигурация DRM');
    const url = new URL(address);
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password || url.hash) throw new Error('Сервер лицензий DRM должен использовать HTTPS');
    result[system] = address;
  }
  return result;
}
export interface LiveWindow { readonly start: number; readonly end: number }
export function validLiveWindow(range: LiveWindow | null | undefined): LiveWindow | null {
  return range && Number.isFinite(range.start) && Number.isFinite(range.end) && range.start >= 0 && range.end > range.start ? {start:range.start,end:range.end} : null;
}
export interface ExternalSubtitle {name: string; url: string; language?: string; mimeType?: string; codec?: string}
export type ShakaSourceOptions = EngineSource & {
  startTime?: number; initialQuality?: unknown; preferences?: StreamPreferences;
  chooseInitialQuality?: (requested: unknown, heights: number[]) => unknown;
  externalSubtitles?: readonly ExternalSubtitle[]; preferredSubtitle?: string; subtitleOffLabel?: string;
};
/** The native Shaka audio/video track descriptors don't always have numeric IDs. */
export function shakaAudioKey(track: ShakaAudioTrack): string {
  return 'audio:' + JSON.stringify([track.id ?? null, track.language, track.label, [...track.roles].sort(), track.codecs ?? null, track.channelsCount ?? null, track.audioSamplingRate ?? null, track.spatialAudio ?? false, track.accessibilityPurpose ?? null, track.mimeType ?? null]);
}
export function shakaVideoKey(track: ShakaVideoTrack): string {
  return 'video:' + JSON.stringify([track.width, track.height, track.bandwidth, track.label ?? null, track.codecs ?? null, track.frameRate ?? null, track.hdr ?? null, track.videoLayout ?? null, track.colorGamut ?? null, track.pixelAspectRatio ?? null, track.mimeType ?? null, [...(track.roles || [])].sort(), track.language ?? null]);
}
function keyed<T extends {active: boolean}>(tracks: readonly T[], key: (track: T) => string): Map<string,T> {
  const result = new Map<string,T>();
  tracks.forEach(track => {const id = key(track); if (!result.has(id) || track.active) result.set(id,track);});
  return result;
}
function failure(cause: unknown) {
  const data = cause && typeof cause === 'object' ? cause as {code?: unknown; message?: unknown; severity?: unknown} : {};
  return {code:String(data.code ?? 'SHAKA'), message:typeof data.message==='string' ? data.message : 'Ошибка воспроизведения Shaka', fatal:data.severity !== 1, cause};
}
/** Asynchronous attach/load/destroy, intentionally not cast into the old synchronous session API. */
export class ShakaSource<A extends ShakaAudioTrack, V extends ShakaVideoTrack, T extends ShakaTextTrack> {
  private state: 'idle' | 'loading' | 'ready' | 'closed' = 'idle';
  private unsubscribe?: () => void;
  private disposal?: Promise<void>;
  private initializing = true;
  private reportedLive?: boolean;
  private publishLive(): void {
    if (!this.active() || this.initializing) return;
    const live = this.sdk.isLive();
    if (this.reportedLive === live) return;
    this.reportedLive = live;
    this.emit({type:'live',live});
  }
  constructor(private readonly video: HTMLVideoElement, private readonly sdk: ShakaPort<A,V,T>, private readonly emit: EngineObserver) {}
  private active(): boolean { return this.state === 'ready'; }
  private assertReady(): void { if (!this.active()) throw new Error('Источник Shaka не готов'); }
  private publishP2P(): void {
    if (!this.active() || this.initializing) return;
    const stats = this.sdk.getP2PStats?.();
    if (stats) this.emit({type:'p2p',stats});
  }
  private publish(): void { if (this.active() && !this.initializing) this.emit({type:'tracks',tracks:this.getTracks()}); }
  async load(source: ShakaSourceOptions): Promise<void> {
    if (this.state !== 'idle') throw new Error('Источник Shaka уже использован');
    if ((source.kind !== 'hls' && source.kind !== 'dash') || !source.url.trim()) throw new Error('Некорректный источник Shaka');
    if (source.startTime !== undefined && (!Number.isFinite(source.startTime) || source.startTime < 0)) throw new RangeError('Некорректная позиция');
    this.state = 'loading';
    try {
      this.unsubscribe = this.sdk.subscribe((event, detail) => {
        if (!this.active() || this.initializing) return;
        if (event === 'manifest') this.publishLive(); else if (event === 'tracks') { this.publishLive(); this.publish(); } else if (event === 'p2p') this.publishP2P(); else this.emit({type:'error',error:failure(detail)});
      });
      await this.sdk.attach(this.video);
      this.assertLoading();
      await this.sdk.load(source.url, source.startTime, source.mimeType || (source.kind === 'hls' ? 'application/vnd.apple.mpegurl' : 'application/dash+xml'));
      this.assertLoading();
      const warnings: ReturnType<typeof failure>[] = [];
      for (const track of source.externalSubtitles || []) {
        try {
          if (!track || typeof track.url !== 'string' || !track.url.trim() || typeof track.name !== 'string' || !track.name.trim()) throw new Error('Некорректная внешняя дорожка');
          if (this.sdk.isLive()) throw new Error('Внешние субтитры Shaka не поддерживаются для прямого эфира');
          if (!this.sdk.addTextTrack) throw new Error('SDK не предоставляет внешние субтитры');
          await this.sdk.addTextTrack(track.url, track.language || 'und', 'subtitle', track.mimeType, track.codec, track.name);
        } catch (error) { warnings.push({...failure(error), code:'EXTERNAL_SUBTITLE', fatal:false}); }
        this.assertLoading();
      }
      this.state = 'ready';
      const heights = streamQualityChoices(this.getTracks()).filter((value): value is number => typeof value === 'number');
      const initialQuality = source.preferences?.quality ?? source.initialQuality;
      const requested = typeof initialQuality === 'number' || typeof initialQuality === 'string' ? Number(initialQuality) : 0;
      if (heights.length && Number.isFinite(requested) && requested > 0) {
        const selected = source.chooseInitialQuality ? source.chooseInitialQuality(requested, heights) : heights.reduce((best, current) => Math.abs(current - requested) < Math.abs(best - requested) ? current : best);
        if (typeof selected === 'number' && heights.includes(selected)) this.selectQuality(streamQualityId(this.getTracks(), selected));
      } else if ((initialQuality === 'auto' || initialQuality === 0) && !this.sdk.isAbrEnabled()) this.selectQuality('auto');
      const wantedAudio = source.preferences?.audio;
      const audio = wantedAudio && matchStreamTrack(this.getTracks().audio, wantedAudio);
      if (audio) this.selectAudio(audio.id);
      const wantedSubtitle = source.preferences?.subtitle;
      const subtitle = wantedSubtitle && matchStreamTrack(this.getTracks().subtitles, wantedSubtitle);
      const off = source.subtitleOffLabel || 'Выкл.';
      if (wantedSubtitle === null) this.selectSubtitle(null);
      else if (subtitle) this.selectSubtitle(subtitle.id);
      else if (wantedSubtitle) this.selectSubtitle(null);
      else if (source.preferredSubtitle === off) this.selectSubtitle(null);
      else if (source.preferredSubtitle) {
        const track = streamSubtitleLabels(this.getTracks(), off).find(item => item.label === source.preferredSubtitle);
        if (track) this.selectSubtitle(track.id);
      }
      this.initializing = false;
      this.publishLive();
      this.publish();
      if (this.active()) this.emit({type:'ready'});
      this.publishP2P();
      for (const error of warnings) if (this.active()) this.emit({type:'error',error});
    } catch (error) {
      // Preserve the actual SDK error for the owning source controller.
      try { await this.destroy(); } catch (_) { /* original failure takes precedence */ }
      throw error;
    }
  }
  private assertLoading(): void { if (this.state !== 'loading') throw new Error('Источник Shaka закрыт'); }
  /** Read live SDK state only; no manifest URLs, tokens or configuration secrets. */
  getDiagnostics(): ShakaDiagnostics {
    const result: ShakaDiagnostics = {state:this.state, version:this.sdk.getVersion?.()};
    if (!this.active()) return result;
    return {...result, manifestType:this.sdk.getManifestType?.(), live:this.sdk.isLive(), abr:this.sdk.isAbrEnabled(),
      video:this.sdk.getVideoTracks().find(track=>track.active), audio:this.sdk.getAudioTracks().find(track=>track.active),
      subtitle:this.sdk.getTextTracks().find(track=>track.active), stats:this.sdk.getStats?.(), p2p:this.sdk.getP2PStats?.()};
  }
  getTracks(): EngineTracks {
    if (!this.active()) return emptyTracks();
    const audio = keyed(this.sdk.getAudioTracks(),shakaAudioKey);
    const video = keyed(this.sdk.getVideoTracks(),shakaVideoKey);
    const text = keyed(this.sdk.getTextTracks(),track=>'text:'+track.id);
    const activeId = <U extends {active:boolean}>(tracks: Map<string,U>): string | null => Array.from(tracks.entries()).find(([,track])=>track.active)?.[0] ?? null;
    return {
      qualities:Array.from(video,([id,track])=>({id,width:track.width ?? undefined,height:track.height ?? undefined,bitrate:track.bandwidth})),
      audio:Array.from(audio,([id,track])=>({id,label:track.label || (track.language !== 'und' ? track.language : 'Аудиодорожка'),language:track.language})),
      subtitles:Array.from(text,([id,track])=>({id,label:track.label || (track.language !== 'und' ? track.language : 'Субтитры'),language:track.language})),
      quality:this.sdk.isAbrEnabled() ? 'auto' : activeId(video) || 'auto', audioId:activeId(audio), subtitleId:activeId(text)
    };
  }
  selectQuality(id: string): void {
    this.assertReady();
    if (id === 'auto') { if (!this.sdk.isAbrEnabled() && !this.sdk.setAbrEnabled(true)) throw new Error('Не удалось включить ABR'); }
    else {
      const track = keyed(this.sdk.getVideoTracks(),shakaVideoKey).get(id);
      if (!track) throw new Error('Качество недоступно');
      const wasAuto = this.sdk.isAbrEnabled();
      if (wasAuto && !this.sdk.setAbrEnabled(false)) throw new Error('Не удалось отключить ABR');
      // Do not reload the same track or discard the buffer at the playhead.
      // With sufficient contiguous data, retain at least two segment durations.
      // Near the live edge, or when segment timing is unknown, switch naturally.
      try {
        if (!track.active) {
          const duration = this.sdk.getStats?.()?.maxSegmentDuration;
          const rate = this.video.playbackRate;
          const margin = typeof duration === 'number' && Number.isFinite(duration) && duration > 0
            ? Math.max(4, 2 * duration * (Number.isFinite(rate) ? Math.max(1, rate) : 1)) : 0;
          const time = this.video.currentTime, ranges = this.video.buffered;
          let ahead = 0;
          if (ranges && Number.isFinite(time)) for (let i=0; i<ranges.length; i++) {
            if (ranges.start(i) <= time && time < ranges.end(i)) { ahead = ranges.end(i)-time; break; }
          }
          const trim = !this.initializing && margin > 0 && ahead > margin + 1;
          this.sdk.selectVideoTrack(track, trim, trim ? margin : 0);
        }
      } catch (error) { if (wasAuto) this.sdk.setAbrEnabled(true); throw error; }
    }
    this.publish();
  }
  selectAudio(id: string): void {
    this.assertReady();
    const track = keyed(this.sdk.getAudioTracks(),shakaAudioKey).get(id);
    if (!track) throw new Error('Аудиодорожка недоступна');
    this.sdk.selectAudioTrack(track); this.publish();
  }
  selectSubtitle(id: string | null): void {
    this.assertReady();
    const track = id === null ? null : this.sdk.getTextTracks().find(track=>'text:'+track.id===id);
    if (track === undefined) throw new Error('Субтитры недоступны');
    this.sdk.selectTextTrack(track); this.publish();
  }
  getLiveWindow(): LiveWindow | null {
    return this.active() && this.sdk.isLive() ? validLiveWindow(this.sdk.seekRange()) : null;
  }
  getLiveEdge(): number | null { return this.getLiveWindow()?.end ?? null; }
  destroy(): Promise<void> {
    if (this.disposal) return this.disposal;
    this.state = 'closed';
    const unsubscribe = this.unsubscribe; this.unsubscribe = undefined;
    this.disposal = Promise.resolve().then(async () => {
      try { unsubscribe?.(); } finally { await this.sdk.destroy(); }
    });
    return this.disposal;
  }
}
