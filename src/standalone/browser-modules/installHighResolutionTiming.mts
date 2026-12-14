// Explicit lazy initialization. Importing this module does not touch browser state.
const contexts = new WeakMap<object, {value: object}>();
export function installHighResolutionTiming(context: object) {
    if (contexts.has(context)) return contexts.get(context)!.value;
    const state = { value: {} };
    contexts.set(context, state);
    var e: number; window.performance || (window.performance = {} as Performance), performance.now || (e = Date.now(), performance.now = (performance as Performance & {webkitNow?: () => number}).webkitNow || (performance as Performance & {mozNow?: () => number}).mozNow || function () { return Date.now() - e; });
    return state.value;
}
