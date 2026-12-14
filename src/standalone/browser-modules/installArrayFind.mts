// Explicit lazy initialization. Importing this module does not touch browser state.
const contexts = new WeakMap<object, {value: object}>();
export function installArrayFind(context: object) {
    if (contexts.has(context)) return contexts.get(context)!.value;
    const state = { value: {} };
    contexts.set(context, state);
    if (!Array.prototype.find) Reflect.set(Array.prototype, 'find', function (this: unknown, predicate: (value: unknown, index: number, receiver: unknown) => unknown) {
        const receiver = this == null ? globalThis : Object(this);
        if (typeof predicate !== 'function') throw new TypeError('predicate must be a function');
        const length = receiver.length >>> 0, context = arguments[1];
        for (let index = 0; index < length; index++) {
            const value = receiver[index];
            if (predicate.call(context, value, index, receiver)) return value;
        }
    });
    return state.value;
}
