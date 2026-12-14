import { supportsNativeSymbol as __venomDirect0 } from "../media-support-modules/supportsNativeSymbol.mjs";
import { resolveGlobalObject as __venomDirect1 } from "../core-utility-modules/resolveGlobalObject.mjs";
import { getSymbolFallback as __venomDirect2 } from "./getSymbolFallback.mjs";
const contexts = new WeakMap<object, {value: SymbolConstructor}>();
export function getSymbol(context: object) {
    if (contexts.has(context)) return contexts.get(context)!.value;
    const state = { value: {} as SymbolConstructor };
    contexts.set(context, state);
    
    state.value = __venomDirect0() ? __venomDirect1.Symbol : __venomDirect2(context) as SymbolConstructor;
    return state.value;
}
