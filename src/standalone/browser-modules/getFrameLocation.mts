// Explicit lazy initialization. Importing this module does not touch browser state.
const contexts = new WeakMap<object, {value: object}>();
export function getFrameLocation(context: object) {
    if (contexts.has(context)) return contexts.get(context)!.value;
    const state = { value: {} };
    contexts.set(context, state);
    var r: boolean;
    Object.defineProperty(state.value, "OI", { enumerable: true, get: function () { return a; } });
Object.defineProperty(state.value, "U$", { enumerable: true, get: function () { return s; } });
Object.defineProperty(state.value, "bt", { enumerable: true, get: function () { return i; } });
    try {
        r = self !== top;
    }
    catch (e) {
        r = !0;
    }
    var i = function () { return r && function () { try {
        return top!.location.href;
    }
    catch (e) {
        return document.referrer;
    } }() || location.href; }, o = new URL(i()), a = o.hostname, s = o.searchParams;
    try {
        top!.location.origin, location.origin;
    }
    catch (e) { }
    return state.value;
}
