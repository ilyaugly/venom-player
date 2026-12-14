// Explicit lazy initialization. Importing this module does not touch browser state.
const contexts = new WeakMap<object, {value: object}>();
export function installStringIncludes(context: object) {
    if (contexts.has(context)) return contexts.get(context)!.value;
    const state = { value: {} };
    contexts.set(context, state);
    if (!String.prototype.includes) Reflect.set(String.prototype, 'includes', function (this: unknown, search: string, start?: number) { const receiver = this == null ? globalThis : Object(this); if (typeof start !== 'number') start = 0; return !(start + search.length > receiver.length) && receiver.indexOf(search, start) !== -1; });
    return state.value;
}
