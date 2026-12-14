import { supportsSetPrototypeOf as __venomDirect0 } from "../modules/supportsSetPrototypeOf.mjs";
import { getSetPrototypeOfFallback as __venomDirect1 } from "./getSetPrototypeOfFallback.mjs";
const contexts = new WeakMap<object, {value: typeof Object.setPrototypeOf}>();
export function getSetPrototypeOf(context: object) {
    if (contexts.has(context)) return contexts.get(context)!.value;
    const state = { value: {} as typeof Object.setPrototypeOf };
    contexts.set(context, state);
    
    state.value = __venomDirect0() ? Object.setPrototypeOf : __venomDirect1(context) as typeof Object.setPrototypeOf;
    return state.value;
}
