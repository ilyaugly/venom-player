import { getIsIterable as __venomDirect0 } from "./getIsIterable.mjs";
const contexts = new WeakMap<object, {value: (value: unknown) => unknown}>();
export function getRequireIterable(context: object) {
    if (contexts.has(context)) return contexts.get(context)!.value;
    const state = { value: {} as (value: unknown) => unknown };
    contexts.set(context, state);
    
    var r = __venomDirect0(context);
    state.value = function (e: unknown) { if (!r(e))
        throw new TypeError((e as string) + " is not iterable"); return e; };
    return state.value;
}
