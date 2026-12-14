import { supportsArrayFrom as __venomDirect0 } from "../unwrapped/supportsArrayFrom.mjs";
import { getArrayFromFallback as __venomDirect1 } from "./getArrayFromFallback.mjs";
const contexts = new WeakMap<object, {value: typeof Array.from}>();
export function getArrayFrom(context: object) {
    if (contexts.has(context)) return contexts.get(context)!.value;
    const state = { value: {} as typeof Array.from };
    contexts.set(context, state);
    
    state.value = __venomDirect0() ? Array.from : __venomDirect1(context) as typeof Array.from;
    return state.value;
}
