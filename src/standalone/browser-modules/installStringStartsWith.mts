// Explicit lazy initialization. Importing this module does not touch browser state.
const contexts = new WeakMap<object, {value: object}>();
export function installStringStartsWith(context: object) {
    if (contexts.has(context)) return contexts.get(context)!.value;
    const state = { value: {} };
    contexts.set(context, state);
    if (!String.prototype.startsWith) Reflect.set(String.prototype, 'startsWith', function (this: unknown, search: string, start?: number) { const receiver = this == null ? globalThis : Object(this); start = start || 0; return receiver.substr(start, search.length) === search; });
    return state.value;
}
