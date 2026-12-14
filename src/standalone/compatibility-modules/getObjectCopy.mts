import { getArrayFrom as __venomDirect0 } from "./getArrayFrom.mjs";
import { objectAssignAlternate as __venomDirect1 } from "../dependency-modules/objectAssignAlternate.mjs";
import { requireDefinedAlternate as __venomDirect2 } from "../dependency-modules/requireDefinedAlternate.mjs";
const contexts = new WeakMap<object, {value: (input: unknown) => object}>();
export function getObjectCopy(context: object) {
    if (contexts.has(context)) return contexts.get(context)!.value;
    const state = { value: {} as (input: unknown) => object };
    contexts.set(context, state);
    
    var r = __venomDirect0(context), i = __venomDirect1, o = __venomDirect2;
    state.value = function (e: any) { var t = Object(o(e)), n = arguments[1], a = Object(arguments[2]); if (t !== e && !n)
        return t; var s: Record<string, unknown> = {}; return n ? r(n, function (t: string) { (a.ensure || t in e) && (s[t] = e[t]); }) : i(s, e), s; };
    return state.value;
}
