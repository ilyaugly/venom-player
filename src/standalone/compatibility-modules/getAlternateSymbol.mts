import { supportsNativeSymbol as __venomDirect0 } from "../data-modules/supportsNativeSymbol.mjs";
import { getAlternateSymbolFallback as __venomDirect1 } from "./getAlternateSymbolFallback.mjs";
const contexts = new WeakMap<object, {value: SymbolConstructor}>();
export function getAlternateSymbol(context: object) {
    if (contexts.has(context)) return contexts.get(context)!.value;
    const state = { value: {} as SymbolConstructor };
    contexts.set(context, state);
    
    state.value = __venomDirect0() ? Symbol : __venomDirect1(context) as SymbolConstructor;
    return state.value;
}
