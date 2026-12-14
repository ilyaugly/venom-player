import { supportsNativeSymbol as __venomDirect0 } from "../media-support-modules/supportsNativeSymbol.mjs";
import { resolveGlobalObject as __venomDirect1 } from "../core-utility-modules/resolveGlobalObject.mjs";
import { getSymbolFallback as __venomDirect2 } from "./getSymbolFallback.mjs";
const contexts = new WeakMap<object, {value: object}>();
export function installSymbol(context: object) {
    if (contexts.has(context)) return contexts.get(context)!.value;
    const state = { value: {} as object };
    contexts.set(context, state);
    
    __venomDirect0() || Object.defineProperty(__venomDirect1, "Symbol", { value: __venomDirect2(context), configurable: !0, enumerable: !1, writable: !0 });
    return state.value;
}
