/** Independent playback boundary. No dependencies on the recovered module graph. */
export type EngineKind = 'native' | 'hls' | 'dash';
export interface EngineSource {
  readonly kind: EngineKind;
  readonly url: string;
  readonly live?: boolean;
  readonly mimeType?: string;
}
export interface EngineTrack {
  readonly id: string;
  readonly label: string;
  readonly language?: string;
}
export interface EngineQuality {
  readonly id: string;
  readonly width?: number;
  readonly height?: number;
  readonly bitrate?: number;
}
export interface EngineTracks {
  readonly qualities: readonly EngineQuality[];
  readonly audio: readonly EngineTrack[];
  readonly subtitles: readonly EngineTrack[];
  readonly quality: string | 'auto';
  readonly audioId: string | null;
  readonly subtitleId: string | null;
}
/** Selection snapshot, independent of manifest-local numeric IDs. */
export interface StreamPreferences {
  quality?: number | 'auto';
  audio?: EngineTrack;
  subtitle?: EngineTrack | null;
}
export function streamPreferences(tracks: EngineTracks): StreamPreferences {
  const quality = tracks.quality === 'auto' ? 'auto' : qualityHeight(tracks.qualities.find(t => t.id === tracks.quality) || {id:''});
  return {quality, audio:tracks.audio.find(t=>t.id===tracks.audioId), subtitle:tracks.subtitleId === null ? null : tracks.subtitles.find(t=>t.id===tracks.subtitleId)};
}
/** An ID alone is not sufficient across manifests; never guess among duplicate labels. */
export function matchStreamTrack(tracks: readonly EngineTrack[], wanted: EngineTrack): EngineTrack | undefined {
  const matches = tracks.filter(t=>t.label===wanted.label && t.language===wanted.language);
  return matches.find(t=>t.id===wanted.id) ?? (matches.length===1 ? matches[0] : undefined);
}
type QualityChoice = number | 'auto';
export function qualityHeight(track: EngineQuality): number | undefined {
  const height = track.height;
  return typeof height === 'number' && Number.isFinite(height) && height > 0 ? Math.round(height) : undefined;
}
export function streamQualityChoices(tracks: EngineTracks): QualityChoice[] {
  const heights = new Set<number>();
  tracks.qualities.forEach(track => {const height = qualityHeight(track); if (height !== undefined) heights.add(height);});
  return heights.size ? ['auto', ...Array.from(heights).sort((a,b)=>a-b)] : [];
}
export function streamQualityId(tracks: EngineTracks, value: QualityChoice): string {
  if (value === 'auto') return 'auto';
  const candidates = tracks.qualities.filter(track => qualityHeight(track) === value);
  if (!candidates.length) throw new Error('Качество недоступно');
  // Retain the active representation when possible; otherwise deterministic highest bitrate.
  return candidates.find(track => track.id === tracks.quality)?.id ?? candidates.slice().sort((a,b)=>(b.bitrate ?? 0)-(a.bitrate ?? 0) || a.id.localeCompare(b.id))[0].id;
}
export function streamSubtitleLabels(tracks: EngineTracks, off: string): {id: string; label: string}[] {
  const used = new Set([off]);
  return tracks.subtitles.map(track => {
    const base = track.label || track.language || 'Субтитры';
    let label = base, suffix = 2;
    while (used.has(label)) label = `${base} (${suffix++})`;
    used.add(label);
    return {id:track.id,label};
  });
}
export interface EngineCapabilities {
  readonly quality: boolean;
  readonly audio: boolean;
  readonly subtitles: boolean;
}
export interface EngineFailure {
  readonly code: string;
  readonly message: string;
  readonly fatal: boolean;
  readonly cause?: unknown;
}
export interface P2PSegmentSample {
  readonly start: number;
  readonly end: number;
  readonly stream: 'main' | 'secondary';
  readonly transport: 'http' | 'p2p' | 'unknown';
  readonly state: 'loaded' | 'error' | 'aborted';
}
export interface P2PDiagnostics {
  readonly httpBps: number;
  readonly p2pBps: number;
  readonly uploadBps: number;
  readonly trackerErrors: number;
  readonly peerErrors: number;
  readonly registrationErrors: number;
  readonly recent: readonly P2PSegmentSample[];
}
/** Per-source P2P-loader counters, not total browser network traffic. */
export interface StreamP2PStats {
  readonly httpBytes: number;
  readonly p2pBytes: number;
  readonly uploadedBytes: number;
  readonly peers: number;
  readonly segments: number;
  readonly segmentErrors: number;
  readonly ratio: number;
  readonly diagnostics?: P2PDiagnostics;
}
export type EngineEvent =
  | {type: 'ready'}
  | {type: 'tracks'; tracks: EngineTracks}
  | {type: 'live'; live: boolean}
  | {type: 'p2p'; stats: StreamP2PStats}
  | {type: 'error'; error: EngineFailure};
export type EngineObserver = (event: EngineEvent) => void;
export interface MediaEngine {
  readonly kind: EngineKind;
  readonly capabilities: EngineCapabilities;
  load(source: EngineSource): void;
  getTracks(): EngineTracks;
  selectQuality(id: string): void;
  selectAudio(id: string): void;
  selectSubtitle(id: string | null): void;
  getLiveEdge(): number | null;
  destroy(): void;
}
export interface EngineProvider {
  readonly kind: EngineKind;
  isSupported(video: HTMLVideoElement, source: EngineSource): boolean;
  create(video: HTMLVideoElement, emit: EngineObserver): MediaEngine;
}
export function emptyTracks(): EngineTracks {
  return {qualities: [], audio: [], subtitles: [], quality: 'auto', audioId: null, subtitleId: null};
}
/** Owns exactly one engine. Providers cannot silently change the source or its protection settings. */
export class MediaEngineSession {
  private engine: MediaEngine | null = null;
  private generation = 0;
  private disposed = false;
  private transitioning = false;
  private readonly providers: Map<EngineKind, EngineProvider> = new Map();
  constructor(private readonly video: HTMLVideoElement, providers: readonly EngineProvider[], private readonly emit: EngineObserver) {
    providers.forEach(provider => {
      if (this.providers.has(provider.kind)) throw new Error('Duplicate engine: ' + provider.kind);
      this.providers.set(provider.kind, provider);
    });
  }
  get current(): MediaEngine | null { return this.engine; }
  open(source: EngineSource): MediaEngine {
    if (this.disposed) throw new Error('Media session destroyed');
    if (this.transitioning) throw new Error('Media session transition in progress');
    if (!source.url.trim()) throw new Error('Empty media URL');
    const provider = this.providers.get(source.kind);
    if (!provider || !provider.isSupported(this.video, source)) throw new Error('Unsupported media engine: ' + source.kind);
    this.transitioning = true;
    try {
      this.releaseCurrent();
      const generation = this.generation;
      const notify: EngineObserver = event => {
        if (!this.disposed && this.generation === generation) this.emit(event);
      };
      let next: MediaEngine | null = null;
      try {
        next = provider.create(this.video, notify);
        if (next.kind !== source.kind) throw new Error('Engine provider kind mismatch');
        this.engine = next;
        next.load(source);
        return next;
      } catch (error) {
        this.generation++;
        this.engine = null;
        if (next) {
          try { next.destroy(); } catch (_) { /* preserve the initialization failure */ }
        }
        throw error;
      }
    } finally { this.transitioning = false; }
  }
  close(): void {
    if (this.transitioning) throw new Error('Media session transition in progress');
    this.transitioning = true;
    try { this.releaseCurrent(); } finally { this.transitioning = false; }
  }
  private releaseCurrent(): void {
    this.generation++;
    const previous = this.engine;
    this.engine = null;
    if (previous) previous.destroy();
  }
  destroy(): void {
    if (this.disposed) return;
    if (this.transitioning) throw new Error('Media session transition in progress');
    this.disposed = true;
    this.close();
  }
  play(): Promise<void> { this.assertActive(); return this.video.play(); }
  pause(): void { this.assertActive(); this.video.pause(); }
  seek(seconds: number): void {
    this.assertActive();
    if (!Number.isFinite(seconds)) throw new RangeError('Invalid playback position');
    this.video.currentTime = Math.max(0, seconds);
  }
  goLive(): boolean {
    this.assertActive();
    const edge = this.engine!.getLiveEdge();
    if (edge === null || !Number.isFinite(edge) || edge < 0) return false;
    this.video.currentTime = edge;
    return true;
  }
  private assertActive(): void { if (!this.engine || this.disposed) throw new Error('No active media engine'); }
}
/** Native HTML5 implementation; a single source, no emulated HLS/DASH quality lists. */
export class NativeMediaEngine implements MediaEngine {
  readonly kind = 'native' as const;
  readonly capabilities: EngineCapabilities = {quality: false, audio: false, subtitles: true};
  private destroyed = false;
  private loaded = false;
  private live = false;
  private ready = false;
  private readonly trackIds = new WeakMap<TextTrack, string>();
  private nextTrackId = 0;
  private readonly onReady = () => {
    if (!this.loaded || this.destroyed || this.ready) return;
    this.ready = true;
    this.emit({type: 'ready'});
    if (!this.destroyed) this.emitTracks();
  };
  private readonly onError = () => {
    if (!this.loaded || this.destroyed) return;
    const error = this.video.error;
    if (error) this.emit({type:'error', error:{code: String(error.code), message: error.message, fatal: true, cause:error}});
  };
  private readonly onTracks = () => { if (this.loaded && !this.destroyed) this.emitTracks(); };
  constructor(private readonly video: HTMLVideoElement, private readonly emit: EngineObserver) {
    video.addEventListener('loadedmetadata', this.onReady);
    video.addEventListener('error', this.onError);
    video.textTracks.addEventListener('addtrack', this.onTracks);
    video.textTracks.addEventListener('removetrack', this.onTracks);
    video.textTracks.addEventListener('change', this.onTracks);
  }
  load(source: EngineSource): void {
    if (this.destroyed || this.loaded) throw new Error('Native engine cannot be reused');
    if (source.kind !== 'native') throw new Error('Unsupported native source');
    if (!source.url.trim()) throw new Error('Empty media URL');
    this.loaded = true;
    this.live = source.live === true;
    this.video.src = source.url;
    this.video.load();
    this.emit({type:'live', live:this.live});
  }
  private get subtitleTracks(): TextTrack[] {
    return Array.from(this.video.textTracks).filter(track => track.kind === 'subtitles' || track.kind === 'captions');
  }
  private trackId(track: TextTrack): string {
    let id = this.trackIds.get(track);
    if (id === undefined) { id = 'text:' + this.nextTrackId++; this.trackIds.set(track, id); }
    return id;
  }
  getTracks(): EngineTracks {
    const tracks = this.subtitleTracks;
    const active = tracks.find(track => track.mode === 'showing');
    return {...emptyTracks(), subtitles:tracks.map(track => ({id:this.trackId(track), label:track.label || track.language || 'Субтитры', language:track.language || undefined})), subtitleId:active ? this.trackId(active) : null};
  }
  private emitTracks(): void { this.emit({type:'tracks', tracks:this.getTracks()}); }
  selectQuality(id: string): void {
    if (this.destroyed || !this.loaded) throw new Error('Native engine inactive');
    if (id !== 'auto') throw new Error('Native quality selection unavailable');
  }
  selectAudio(_id: string): void { throw new Error('Native audio selection unavailable'); }
  selectSubtitle(id: string | null): void {
    if (this.destroyed || !this.loaded) throw new Error('Native engine inactive');
    const tracks = this.subtitleTracks;
    if (id !== null && !tracks.some(track => this.trackId(track) === id)) throw new Error('Unknown subtitle track');
    tracks.forEach(track => {track.mode = this.trackId(track) === id ? 'showing' : 'disabled';});
    this.emitTracks();
  }
  getLiveEdge(): number | null {
    if (!this.live || this.destroyed || !this.loaded) return null;
    const ranges = this.video.seekable;
    if (!ranges.length) return null;
    const edge = ranges.end(ranges.length - 1);
    return Number.isFinite(edge) ? edge : null;
  }
  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.video.removeEventListener('loadedmetadata', this.onReady);
    this.video.removeEventListener('error', this.onError);
    this.video.textTracks.removeEventListener('addtrack', this.onTracks);
    this.video.textTracks.removeEventListener('removetrack', this.onTracks);
    this.video.textTracks.removeEventListener('change', this.onTracks);
    if (this.loaded) {
      this.video.pause();
      this.video.removeAttribute('src');
      this.video.load();
    }
  }
}
export const nativeMediaProvider: EngineProvider = {
  kind: 'native',
  isSupported: (video, source) => {
    if (source.kind !== 'native') return false;
    const mime = source.mimeType || (/\.m3u8(?:[?#]|$)/i.test(source.url) ? 'application/vnd.apple.mpegurl' : undefined);
    return !mime || Boolean(video.canPlayType(mime));
  },
  create: (video, emit) => new NativeMediaEngine(video, emit)
};
