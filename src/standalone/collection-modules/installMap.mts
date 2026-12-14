import { supportsMap as __venomDirect0 } from "../unwrapped/supportsMap.mjs";
import { globalContext as __venomDirect1 } from "../model-modules/globalContext.mjs";
import { getMapFallback as __venomDirect2 } from "./getMapFallback.mjs";
const contexts = new WeakMap<object, {value: object}>();
export function installMap(context: object) {
    if (contexts.has(context)) return contexts.get(context)!.value;
    const state = { value: {} as object };
    contexts.set(context, state);
    
    __venomDirect0() || Object.defineProperty(__venomDirect1, "Map", { value: __venomDirect2(context), configurable: !0, enumerable: !1, writable: !0 });
    return state.value;
}
