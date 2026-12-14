// Explicit lazy initialization. Importing this module does not touch browser state.
const contexts = new WeakMap<object, {value: object}>();
export function installArrayIncludes(context: object) {
    if (contexts.has(context)) return contexts.get(context)!.value;
    const state = { value: {} };
    contexts.set(context, state);
    if (!Array.prototype.includes) Reflect.set(Array.prototype, 'includes', function (this: unknown, search: unknown) {
        const receiver = this == null ? globalThis : Object(this);
        const length = parseInt(receiver.length, 10) || 0;
        if (length === 0) return false;
        const offset = parseInt(arguments[1], 10) || 0;
        let index = offset >= 0 ? offset : length + offset;
        if (index < 0) index = 0;
        for (; index < length; index++) {
            const value = receiver[index];
            if (search === value || search != search && value != value) return true;
        }
        return false;
    });
    return state.value;
}
