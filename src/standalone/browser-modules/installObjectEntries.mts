// Explicit lazy initialization. Importing this module does not touch browser state.
const contexts = new WeakMap<object, {value: object}>();
export function installObjectEntries(context: object) {
    if (contexts.has(context)) return contexts.get(context)!.value;
    const state = { value: {} };
    contexts.set(context, state);
    "function" != typeof Object.entries && (Object.entries = function (e: Record<string, unknown>) { for (var t = Object.keys(e), n = t.length, r = new Array(n); n--;)
    r[n] = [t[n], e[t[n]]]; return r; });
    return state.value;
}
