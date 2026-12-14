/** Context-local browser UI helpers. Legacy fullscreen names are retained in priority order. */
export type FullscreenRequest = (this: FullscreenTarget, options: { navigationUI: 'hide' }) => void | PromiseLike<unknown> & { catch: (callback: (reason: unknown) => unknown) => unknown };
export interface FullscreenTarget {
  requestFullscreen?: FullscreenRequest;
  webkitRequestFullScreen?: FullscreenRequest;
  webkitEnterFullscreen?: FullscreenRequest;
  webkitEnterFullScreen?: FullscreenRequest;
  mozRequestFullScreen?: FullscreenRequest;
  msRequestFullScreen?: FullscreenRequest;
}
type ExitFullscreen = (this: FullscreenDocument) => unknown;
export interface FullscreenDocument extends Pick<Document, 'addEventListener' | 'removeEventListener'> {
  fullscreenElement?: Element | null;
  webkitFullscreenElement?: Element | null;
  webkitCurrentFullScreenElement?: Element | null;
  webkitIsFullScreen?: boolean;
  mozFullScreen?: boolean;
  msFullscreenElement?: Element | null;
  exitFullscreen?: ExitFullscreen;
  webkitExitFullscreen?: ExitFullscreen;
  webkitCancelFullScreen?: ExitFullscreen;
  mozCancelFullScreen?: ExitFullscreen;
  msExitFullscreen?: ExitFullscreen;
}
export function createFullscreenControls(doc: FullscreenDocument, getDocument: () => FullscreenDocument) {
  function getFullscreenElement() {
    return doc.fullscreenElement || doc.webkitFullscreenElement || doc.webkitCurrentFullScreenElement || doc.webkitIsFullScreen || doc.mozFullScreen || doc.msFullscreenElement;
  }
  function getFullscreenRequestMethod(element: FullscreenTarget): FullscreenRequest | undefined {
    return element.requestFullscreen || element.webkitRequestFullScreen || element.webkitEnterFullscreen || element.webkitEnterFullScreen || element.mozRequestFullScreen || element.msRequestFullScreen;
  }
  function requestElementFullscreen(element: FullscreenTarget, onError?: (reason: unknown) => unknown) {
    const request = getFullscreenRequestMethod(element);
    if (request) {
      const result = request.call(element, { navigationUI: 'hide' });
      if (result && onError) result.catch(onError);
    }
    return request;
  }
  function canRequestFullscreen(element: FullscreenTarget) { return !!getFullscreenRequestMethod(element); }
  let exitDocumentFullscreen: () => unknown = function () {
    const exit = doc.exitFullscreen || doc.webkitExitFullscreen || doc.webkitCancelFullScreen || doc.mozCancelFullScreen || doc.msExitFullscreen;
    if (exit) (exitDocumentFullscreen = exit.bind(doc))();
  };
  function subscribeFullscreenChange(listener: EventListenerOrEventListenerObject) {
    const events = ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange', 'MSFullscreenChange'];
    events.forEach(event => getDocument().addEventListener(event, listener));
    return function () { return events.forEach(event => getDocument().removeEventListener(event, listener)); };
  }
  return { getFullscreenElement, requestElementFullscreen, canRequestFullscreen, subscribeFullscreenChange,
    get exitDocumentFullscreen() { return exitDocumentFullscreen; } };
}
export function observeIntersectionOnce(element: Element, callback: () => unknown): IntersectionObserver | undefined {
  if (window.IntersectionObserver) {
    const observer = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting || entries[0].intersectionRatio) { callback(); observer.disconnect(); }
    }, { threshold: [0] });
    observer.observe(element);
    return observer;
  }
}
export function createClipboardControl(textarea: HTMLTextAreaElement) {
  return function copyTextToClipboard(text: string, callback?: (() => unknown) | null) {
    if (!('execCommand' in document)) return alert('Копирование не поддерживается браузером');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    if (callback != null) callback();
  };
}
export function loadImage(url: string, onload: GlobalEventHandlers['onload'], onerror: GlobalEventHandlers['onerror']): () => void {
  const image = new Image();
  image.onload = onload;
  image.onerror = onerror;
  image.src = url;
  return ()=>{image.onload=null;image.onerror=null;image.removeAttribute('src');};
}
export interface PlaybackQualitySource {
  getVideoPlaybackQuality?: () => Pick<VideoPlaybackQuality, 'droppedVideoFrames'>;
  webkitDroppedFrameCount?: number;
}
export function droppedFrameCount(video: PlaybackQualitySource): number {
  const getter = video.getVideoPlaybackQuality;
  return (getter == null ? undefined : getter.call(video).droppedVideoFrames) || video.webkitDroppedFrameCount || 0;
}

export {createChromecastControl} from './chromecast-control';

/** Original context-local logging levels and prototype descriptors. */
export interface ContextLogger {name: string; level: unknown; isEnable(level: unknown): boolean; debug(...args: unknown[]): void; info(...args: unknown[]): void; warn(...args: unknown[]): void; error(...args: unknown[]): void}
export function createContextLogger(a: {A: (ctor: any) => any}, b: {U$: {get(key: string): unknown}}): new (name: unknown, level: unknown) => ContextLogger {
  const levels = ["debug", "info", "warn", "error", "none"];
  const index = (level: unknown) => levels.findIndex(value => value === level);
  function e(this: ContextLogger, name: unknown, level: unknown) {
    this.name = "[" + (name as string) + "]";
    if (level === true) level = "debug";
    if (level === false) level = "none";
    const override = b.U$.get("p2p");
    if (override) level = override;
    if (!levels.includes(level as string)) level = "none";
    this.level = level;
  }
  const t = e.prototype;
  t.isEnable = function (this: ContextLogger, level: unknown) { return index(level) >= index(this.level); };
  t.debug = function (this: ContextLogger, ...args: unknown[]) { if (this.isEnable("debug")) console.log.apply(console, [this.name].concat(args as string[])); };
  t.info = function (this: ContextLogger, ...args: unknown[]) { if (this.isEnable("info")) console.info.apply(console, [this.name].concat(args as string[])); };
  t.warn = function (this: ContextLogger, ...args: unknown[]) { if (this.isEnable("warn")) console.warn.apply(console, [this.name].concat(args as string[])); };
  t.error = function (this: ContextLogger, ...args: unknown[]) { if (this.isEnable("error")) console.error.apply(console, [this.name].concat(args as string[])); };
  return (0, a.A)(e);
}

/** Browser capability probe; retains the original codec and lazy SourceBuffer lookup. */
export function detectMsePlaybackSupport(): boolean {
  const source = window.MediaSource || (window as Window & {WebKitMediaSource?: typeof MediaSource}).WebKitMediaSource;
  if (!source) return false;
  const buffer = self.SourceBuffer || (self as Window & {WebKitSourceBuffer?: typeof SourceBuffer}).WebKitSourceBuffer;
  const supported = source && typeof source.isTypeSupported === "function" && source.isTypeSupported('video/mp4; codecs="avc1.42E01E,mp4a.40.2"');
  const usable = !buffer || buffer.prototype && typeof buffer.prototype.appendBuffer === "function" && typeof buffer.prototype.remove === "function";
  return !!supported && !!usable;
}

/** snapshot browser codecs without changing the existing source selection policy. */
export interface MediaSourceProbe { isTypeSupported?: (mime: string) => boolean; }
export interface PlaybackCapabilityWindow {
  MediaSource?: MediaSourceProbe; WebKitMediaSource?: MediaSourceProbe;
  ManagedMediaSource?: MediaSourceProbe; Uint8Array?: typeof Uint8Array;
}
export interface PlaybackCapabilities {
  managed: boolean | undefined; opus: boolean | undefined; av1: boolean | undefined;
  mse: boolean; nativeHls: string | undefined;
}
export function probePlaybackCapabilities(win: PlaybackCapabilityWindow, doc: Pick<Document, 'getElementsByTagName' | 'createElement'>, detectMse: () => boolean): PlaybackCapabilities {
  const source = win.MediaSource || win.WebKitMediaSource;
  const managed = source && source == win.ManagedMediaSource;
  const opus = win.Uint8Array && source?.isTypeSupported?.('audio/webm; codecs="opus"');
  const av1 = source?.isTypeSupported?.('video/webm; codecs="av01.0.04M.08"');
  const mse = detectMse();
  const video = doc.getElementsByTagName('video')[0] || doc.createElement('video');
  const nativeHls = video.canPlayType?.('application/vnd.apple.mpegurl');
  return {managed, opus, av1, mse, nativeHls};
}

/** Labels used by the local playback error/report UI; not a source selection policy. */
export function createPlaybackCapabilityLabels(av1: boolean | undefined, opus: boolean | undefined, mse: boolean, nativeHls: string | undefined, p2pSupported: () => unknown): () => string[] {
  return function () {
    return [av1 && "av", opus && "opus", mse && "hls", nativeHls && "mpegurl:" + nativeHls, p2pSupported() && "p2"].filter(Boolean) as string[];
  };
}
