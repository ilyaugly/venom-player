import { isArgumentsObject as __venomDirect0 } from "../modules/isArgumentsObject.mjs";
import { isStringValue as __venomDirect1 } from "../modules/isStringValue.mjs";
import { getArrayIterator as __venomDirect2 } from "./getArrayIterator.mjs";
import { getStringIterator as __venomDirect3 } from "./getStringIterator.mjs";
import { getRequireIterable as __venomDirect4 } from "./getRequireIterable.mjs";
import { getSymbol as __venomDirect5 } from "./getSymbol.mjs";
const contexts = new WeakMap<object, {value: (input: any) => Iterator<unknown>}>();
export function getIterator(context: object) {
    if (contexts.has(context)) return contexts.get(context)!.value;
    const state = { value: {} as (input: any) => Iterator<unknown> };
    contexts.set(context, state);
    
    var r = __venomDirect0, i = __venomDirect1, o = __venomDirect2(context) as any, a = __venomDirect3(context) as any, s = __venomDirect4(context), c = __venomDirect5(context).iterator;
    state.value = function (e: any) { return "function" == typeof (s(e) as any)[c] ? e[c]() : r(e) ? new o(e) : i(e) ? new a(e) : new o(e); };
    return state.value;
}
