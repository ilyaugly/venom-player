// Explicit lazy initialization. Importing this module does not touch browser state.
const contexts = new WeakMap<object, {value: object}>();
export function installStringPadStart(context: object) {
    if (contexts.has(context)) return contexts.get(context)!.value;
    const state = { value: {} };
    contexts.set(context, state);
    if (!String.prototype.padStart) Reflect.set(String.prototype, 'padStart', function (this: unknown, length: number, fill: string) { const receiver = this == null ? globalThis : Object(this); length >>= 0; fill = String(fill || ' '); if (receiver.length > length) return String(receiver); length -= receiver.length; if (length > fill.length) fill += fill.repeat(length / fill.length); return fill.slice(0, length) + String(receiver); });
    return state.value;
}
