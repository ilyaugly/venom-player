// Explicit lazy initialization. Importing this module does not touch browser state.
const contexts = new WeakMap<object, {value: object}>();
export function installStringRepeat(context: object) {
    if (contexts.has(context)) return contexts.get(context)!.value;
    const state = { value: {} };
    contexts.set(context, state);
    if (!String.prototype.repeat) Reflect.set(String.prototype, 'repeat', function (this: unknown, count: number) { const receiver = this == null ? globalThis : Object(this); const text = '' + receiver; if ((count = +count) != count) count = 0; if (count < 0) throw new RangeError('repeat count must be non-negative'); if (count == 1 / 0) throw new RangeError('repeat count must be less than infinity'); count = Math.floor(count); if (text.length == 0 || count == 0) return ''; if (text.length * count >= 1 << 28) throw new RangeError('repeat count must not overflow maximum string size'); let result = '', chunk = text; for (; !(1 & ~count) && (result += chunk), 0 != (count >>>= 1);) chunk += chunk; return result; });
    return state.value;
}
