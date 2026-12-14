import { validLiveWindow, type LiveWindow } from "../media/shaka-engine";
/** Reconstructed playback operations. Browser/legacy side effects are provided by the host. */
export interface PlaybackMedia {
  play(): unknown;
  pause(): void;
  paused: boolean;
  muted: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  playbackRate: number;
  src: string;
  buffered: Pick<TimeRanges, 'length' | 'start' | 'end'>;
}
export interface PlaybackHost {
  videoElement: PlaybackMedia;
  wrapper: { parentElement: HTMLElement | null };
  config: { fullPlayTV?: boolean };
  source: { isLiveDash?: boolean; getLiveEdge(): number | null; type?: string; live?: boolean; sourcePending?: number; streamEngine?: {getLiveWindow?(): LiveWindow | null} };
  resumePending?: boolean;
  errorScreenActive?: boolean;
  isAds?: boolean;
  isPlayAllowed?: boolean;
  ui: { playing$: { value: boolean }; hide(): void; modals: { hide(menu: unknown): unknown }; radialMenu: unknown; showAction(action: string, value?: number): unknown };
  cp?: { setCurrentTime(time: number): unknown };
  pingTimer: ReturnType<typeof setTimeout>;
  _lastMuted: boolean;
  _lastVolume: number;
  waitings: number;
  time: number;
  readonly duration: number;
  play(): void;
  pause(): void;
  pausePing(): void;
  stats(event: string, data?: Record<string, unknown>): unknown;
  emit(event: string, ...args: unknown[]): unknown;
  on(event: string, callback: () => void): PlaybackHost;
  once(event: string, callback: () => void): unknown;
}
export function play(host: PlaybackHost, isTV: () => boolean, fullscreen: (element: HTMLElement | null) => unknown): void {
  if (host.resumePending || host.errorScreenActive) return;
  host.videoElement.play();
  clearTimeout(host.pingTimer);
  if (isTV() && host.config.fullPlayTV !== false) fullscreen(host.wrapper.parentElement);
  host.ui.playing$.value = true;
  host.ui.hide();
}
export function pause(host: PlaybackHost): void {
  host.videoElement.pause();
  host.stats('pause');
  host.pausePing();
}
export function playPause(host: PlaybackHost, reason: unknown): void {
  if (host.resumePending || host.errorScreenActive) return;
  if (host.videoElement.paused) { host.play(); host.emit('playBy', reason); }
  else host.pause();
  host.ui.modals.hide(host.ui.radialMenu);
}
export function pausePing(host: PlaybackHost, delay: () => number): void {
  clearTimeout(host.pingTimer);
  host.pingTimer = setTimeout(() => { host.stats('pausePing'); host.pausePing(); }, delay());
}
export function toggleMute(host: PlaybackHost): void {
  const media = host.videoElement;
  const muted = media.muted;
  if (media.volume !== 0 || (media.volume = 0.1, muted)) {
    media.muted = !muted;
    host._lastMuted = !muted;
  }
}
export function setVolume(host: PlaybackHost, volume: number, clamp: (min: number, max: number, value: number) => number): void {
  if (host.videoElement.muted) { host.videoElement.muted = false; host._lastMuted = false; }
  host._lastVolume = clamp(0, 1, volume);
  host.videoElement.volume = host._lastVolume;
}
/** Read the current sliding window from the owning engine rather than HTMLMediaElement.duration. */
export function isOwnedLive(source: {streamEngine?: unknown; live?: boolean} | undefined): boolean {
  return !!(source?.streamEngine && source.live);
}
export function ownedLiveWindow(source: PlaybackHost['source'] | undefined): LiveWindow | null {
  return validLiveWindow(source?.streamEngine?.getLiveWindow?.());
}
export function liveWindowTime(window: LiveWindow, absoluteTime: number): number {
  return Math.max(0, Math.min(window.end - window.start, Number.isFinite(absoluteTime) ? absoluteTime - window.start : 0));
}
/** Seek the actual media element, including MSE sources attached without a src attribute. */
export function setTime(host: PlaybackHost, value: number): void {
  if (host.errorScreenActive || !Number.isFinite(value) || (host.isAds && host.isPlayAllowed === false) || host.source?.sourcePending !== undefined) return;
  const window = ownedLiveWindow(host.source);
  if (!window && isOwnedLive(host.source)) return;
  const media = host.videoElement;
  const duration = media.duration;
  const time = window ? Math.max(window.start, Math.min(window.end, value)) :
    Math.max(0, Number.isFinite(duration) && duration > 0 ? Math.min(duration, value) : value);
  // Shaka owns the attached media element; src is not a readiness test for MSE.
  if (!window && !host.source?.streamEngine && !media.src && !(Number.isFinite(duration) && duration > 0)) return;
  // Do not schedule a stale timeupdate retry: a newer seek or source may supersede this request.
  media.currentTime = time;
  if (media.paused && host.cp) host.cp.setCurrentTime(window ? liveWindowTime(window, media.currentTime) : media.currentTime);
}
export function shift(host: PlaybackHost, seconds: number): void {
  if (host.errorScreenActive) return;
  if (!host.source.isLiveDash) {
    host.time = host.videoElement.currentTime + seconds;
    if (seconds < 0) host.ui.showAction('timeSub', -seconds);
    else host.ui.showAction('timeAdd', seconds);
  }
}
export function toLive(host: PlaybackHost): void {
  if (host.errorScreenActive) return;
  const edge = host.source.getLiveEdge();
  if (edge !== null && Number.isFinite(edge) && edge >= 0) host.videoElement.currentTime = edge;
}
export function duration(host: PlaybackHost): number {
  return host.source.isLiveDash ? host.videoElement.currentTime + 30 : host.videoElement.duration;
}
export function buffered(host: PlaybackHost): number[][] {
  const ranges = host.videoElement.buffered;
  const window = ownedLiveWindow(host.source);
  const total = window ? window.end - window.start : host.duration;
  const result: number[][] = [];
  if (window) {
    for (let index = 0; index < ranges.length; index++) {
      const start = Math.max(window.start, ranges.start(index)), end = Math.min(window.end, ranges.end(index));
      if (end > start) result.push([(start-window.start)/total*100,100-(end-window.start)/total*100]);
    }
    return result;
  }
  if (isOwnedLive(host.source)) return result;
  for (let index = 0; index < ranges.length; index++) result.push([ranges.start(index) / total * 100, 100 - ranges.end(index) / total * 100]);
  return result;
}
export function preBuffer(host: PlaybackHost): number {
  const media = host.videoElement;
  const time = media.currentTime;
  const ranges = media.buffered;
  for (let index = 0; index < ranges.length; index++) {
    const end = ranges.end(index);
    if (ranges.start(index) <= time && time <= end) return end - time;
  }
  return 0;
}
export function trackWaiting(host: PlaybackHost, platform: () => unknown): void {
  host.waitings = 0;
  let seeking = false;
  host.on('seeking', () => { seeking = true; }).on('seeked', () => { seeking = false; }).on('waiting', () => {
    if (!seeking) {
      const sub = platform();
      const source = host.source;
      host.stats('waiting', { sub, type: source == null ? undefined : source.type, value: ++host.waitings });
    }
  });
}
export function changeSpeed(media: Pick<PlaybackMedia, 'playbackRate'>, speed: number): number {
  return media.playbackRate = speed;
}

/** Ordinary timeline seeking; preserves zero-duration return and non-finite handling. */
export function seekFraction(host: Pick<PlaybackHost, 'time'> & Partial<Pick<PlaybackHost, 'source'>>, media: Pick<PlaybackMedia, 'duration' | 'currentTime'>, fraction: number, interval: () => number, snap: (time: number, interval: number, duration: number) => number): number | void {
  const window = ownedLiveWindow(host.source);
  if (window) {
    if (Number.isFinite(fraction)) host.time = window.start + (window.end - window.start) * Math.max(0, Math.min(1,fraction));
    return;
  }
  if (isOwnedLive(host.source)) return;
  if (!Number.isFinite(fraction) || !Number.isFinite(media.duration) || media.duration <= 0) return;
  const seconds = media.duration * Math.max(0, Math.min(1, fraction));
  const step = interval();
  const target = Number.isFinite(step) && step > 0 ? snap(seconds, step, media.duration) : seconds;
  host.time = Number.isFinite(target) ? Math.max(0, Math.min(media.duration, target)) : seconds;
}
/** Legacy HH:MM:SS conversion, including its permissive numeric coercion. */
export function seekClock(media: Pick<PlaybackMedia, 'currentTime'>, clock: string): void {
  const seconds = (clock || '').split(':').reverse().reduce((sum, component, index) => sum + Number(component) * Math.pow(60, index), 0);
  if (seconds) media.currentTime = seconds;
}

/** The prompt displays DVR-relative time; the public time property stays absolute. */
export function seekPlaybackClock(host: Pick<PlaybackHost, 'source' | 'time'>, media: Pick<PlaybackMedia, 'currentTime'>, clock: string): void {
  const window = ownedLiveWindow(host.source);
  if (!window) {
    if (isOwnedLive(host.source)) return;
    const parts = (clock || '').trim().split(':');
    if (parts.length > 3 || parts.some(part => !/^\d+$/.test(part))) return;
    const values = parts.map(Number);
    if (values.slice(1).some(value => value >= 60)) return;
    const seconds = values.reduce((sum, value) => sum * 60 + value, 0);
    if (Number.isFinite(seconds)) host.time = seconds;
    return;
  }
  const parts = (clock || '').trim().split(':');
  if (parts.length > 3 || parts.some(part => !/^\d+$/.test(part))) return;
  const values = parts.map(Number);
  if (values.slice(1).some(value => value >= 60)) return;
  const seconds = values.reduce((sum, value) => sum * 60 + value, 0);
  if (Number.isFinite(seconds)) host.time = window.start + Math.min(seconds, window.end - window.start);
}
