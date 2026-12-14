// Explicit lazy initialization. Importing this module does not touch browser state.
const contexts = new WeakMap<object, {value: object}>();
export function installNumberIsInteger(context: object) {
    if (contexts.has(context)) return contexts.get(context)!.value;
    const state = { value: {} };
    contexts.set(context, state);
    Number.isInteger = Number.isInteger || function (e: unknown) { return "number" == typeof e && isFinite(e) && Math.floor(e) === e; };
    return state.value;
}
