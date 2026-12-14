// Explicit lazy initialization. Importing this module does not touch browser state.
const contexts = new WeakMap<object, {value: object}>();
export function installObjectAssign(context: object) {
    if (contexts.has(context)) return contexts.get(context)!.value;
    const state = { value: {} };
    contexts.set(context, state);
    if (typeof Object.assign !== 'function') Reflect.set(Object, 'assign', function (target: unknown) { if (target == null) throw new TypeError('Cannot convert undefined or null to object'); const receiver = Object(target); for (let index = 1; index < arguments.length; index++) { const source = arguments[index]; if (source != null) for (const key in source) if (source.hasOwnProperty(key)) Reflect.set(receiver, key, source[key]); } return receiver; });
    return state.value;
}
