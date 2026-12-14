import { supportsSet as __venomDirect0 } from "../unwrapped/supportsSet.mjs";
import { globalContext as __venomDirect1 } from "../model-modules/globalContext.mjs";
import { getSetFallback as __venomDirect2 } from "./getSetFallback.mjs";
const contexts = new WeakMap<object, {value: object}>();
export function installSet(context: object) {
    if (contexts.has(context)) return contexts.get(context)!.value;
    const state = { value: {} as object };
    contexts.set(context, state);
    
    __venomDirect0() || Object.defineProperty(__venomDirect1, "Set", { value: __venomDirect2(context), configurable: !0, enumerable: !1, writable: !0 });
    return state.value;
}
