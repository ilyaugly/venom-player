import { isArgumentsObject as __venomDirect0 } from "../modules/isArgumentsObject.mjs";
import { isDefinedAlternate as __venomDirect1 } from "../modules/isDefinedAlternate.mjs";
import { isStringValue as __venomDirect2 } from "../modules/isStringValue.mjs";
import { getSymbol as __venomDirect3 } from "./getSymbol.mjs";
const contexts = new WeakMap<object, {value: (value: unknown) => boolean}>();
export function getIsIterable(context: object) {
    if (contexts.has(context)) return contexts.get(context)!.value;
    const state = { value: {} as (value: unknown) => boolean };
    contexts.set(context, state);
    
    var r = __venomDirect0, i = __venomDirect1, o = __venomDirect2, a = __venomDirect3(context).iterator, s = Array.isArray;
    state.value = function (e: unknown) { return !(!i(e) || !s(e) && !o(e) && !r(e) && "function" != typeof (e as Record<PropertyKey, unknown>)[a]); };
    return state.value;
}
