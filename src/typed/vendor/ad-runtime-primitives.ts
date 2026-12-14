/** Small Babel helpers and immutable VPAID event vocabulary. */
interface LegacyModule { exports: any }
type LegacyRequire = (id: number) => any;
function markDefault(module: LegacyModule): void { module.exports.__esModule = true; module.exports.default = module.exports; }
export function initializeAwaitValue(module: LegacyModule): void {
    module.exports = function (this: any, value: any, kind: any) {
        const receiver = this == null ? globalThis : Object(this);
        Reflect.set(receiver, 'v', value); Reflect.set(receiver, 'k', kind);
    };
    markDefault(module);
}
export function initializeObjectKeysIterator(module: LegacyModule): void {
    module.exports = function (value: any) {
        const object = Object(value), keys: string[] = [];
        for (const key in object) keys.unshift(key);
        return function e(): any {
            while (keys.length) {
                const key = keys.pop()!;
                if (key in object) { (e as any).value = key; (e as any).done = false; return e; }
            }
            (e as any).done = true; return e;
        };
    };
    markDefault(module);
}
export function initializeAdEvents(module: LegacyModule, exports: any): void {
    const events: any = ['AdLoaded','AdStarted','AdStopped','AdSkipped','AdSkippableStateChange','AdSizeChange','AdLinearChange','AdDurationChange','AdExpandedChange','AdRemainingTimeChange','AdVolumeChange','AdImpression','AdVideoStart','AdVideoFirstQuartile','AdVideoMidpoint','AdVideoThirdQuartile','AdVideoComplete','AdClickThru','AdInteraction','AdUserAcceptInvitation','AdUserMinimize','AdUserClose','AdPaused','AdPlaying','AdLog','AdError','MRC_UNMEASUREABLE','MRC_VIEW'];
    events.forEach(function (event: string) { events[event] = event; Reflect.set(Object(exports), event, event, exports); });
    Object.freeze(events); module.exports = events;
}
