/** DOM event and media progress helpers. Retains the legacy event ordering and descriptor shape. */
type Handler = (...args: any[]) => any;
interface EventTargetLike {
    addEventListener?: (name: string, handler: Handler) => void;
    removeEventListener?: (name: string, handler: Handler) => void;
    attachEvent?: (name: string, handler: Handler) => void;
    detachEvent?: (name: string, handler: Handler) => void;
    aborted?: boolean;
}
export function createAdDomHelpers(modern: boolean) {
    function M(target: EventTargetLike, event: string, handler: Handler, signal?: EventTargetLike) {
        if (signal && signal.aborted) return;
        if (modern) target.addEventListener!(event, handler);
        else target.attachEvent!('on' + event, handler);
        if (signal) D(signal, 'abort', function () { R(target, event, handler); });
    }
    function R(target: EventTargetLike | null | undefined, event: string, handler: Handler) {
        if (target) {
            if (modern) target.removeEventListener!(event, handler);
            else target.detachEvent!('on' + event, handler);
        }
    }
    function D(target: EventTargetLike, event: string, handler: Handler, signal?: EventTargetLike) {
        M(target, event, handler, signal);
        M(target, event, function r() { R(target, event, r); R(target, event, handler); }, signal);
    }
    function B(element: {style: object}, style: object) { Object.assign(element.style, style); }
    function N(tag: any, style?: object, props?: object, attrs?: {[key: string]: any}) {
        const element = tag.tagName ? tag : document.createElement(tag);
        if (style) B(element, style);
        if (props) Object.assign(element, props);
        if (attrs) Object.keys(attrs).forEach(function (name) { element.setAttribute(name, attrs[name]); });
        return element;
    }
    return { M, R, D, B, N };
}
interface MediaState {duration: number; currentTime: number; paused: boolean; seeking?: boolean; ended?: boolean}
interface ProgressTracker {
    emit: (event: string, ...args: any[]) => void;
    was: {[event: string]: boolean};
    tick(media: MediaState, ended?: boolean): void;
    fire(event: string): void;
}
interface VideoEvents {AdVideoStart: string; AdVideoFirstQuartile: string; AdVideoMidpoint: string; AdVideoThirdQuartile: string; AdVideoComplete: string}
export function createAdMediaProgress(defineClass: any, checkClass: any, bindEvent: any, events: VideoEvents) {
    const frameStyle = { opacity: '1', position: 'absolute', top: '0', border: '0', margin: '0', padding: '0', width: '100%', height: '100%', overflow: 'hidden' };
    const mediaEvents = ['playing', 'timeupdate', 'ended'];
    const Progress = defineClass(function e(this: ProgressTracker, media: MediaState, emit: (event: string, ...args: any[]) => void, signal: any) {
        const tracker = this;
        checkClass(this, e);
        this.emit = emit;
        this.was = Object.create(null);
        mediaEvents.forEach(function (event) { bindEvent(media, event, () => tracker.tick(media, event === 'ended'), signal); });
    }, [{ key: 'tick', value: function (this: ProgressTracker, media: MediaState, ended = false) {
        if (this.was[events.AdVideoComplete] || media.seeking || (media.paused && !ended)) return;
        const duration = media.duration, position = media.currentTime;
        if (!Number.isFinite(duration) || duration <= 0 || !Number.isFinite(position) || position < 0) return;
        if (ended && !this.was[events.AdVideoStart]) return;
        const time = Math.min(position, duration);
        this.emit('vast.position', time);
        if (!ended) this.fire(events.AdVideoStart);
        this.emit('vast.progress', time, duration);
        if (time >= duration / 4) this.fire(events.AdVideoFirstQuartile);
        if (time >= duration / 2) this.fire(events.AdVideoMidpoint);
        if (time >= 3 * duration / 4) this.fire(events.AdVideoThirdQuartile);
        if (ended) this.fire(events.AdVideoComplete);
    } }, { key: 'fire', value: function (this: ProgressTracker, event: string) {
        if (!this.was[event]) { this.was[event] = true; this.emit(event); }
    } }]);
    return { frameStyle, mediaEvents, Progress };
}
