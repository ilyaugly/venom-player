import { getObjectCopy as __venomDirect0 } from "./getObjectCopy.mjs";
import { mergeEnumerableKeys as __venomDirect1 } from "../dependency-modules/mergeEnumerableKeys.mjs";
import { requireFunction as __venomDirect2 } from "../unwrapped/requireFunction.mjs";
import { mapObjectValues as __venomDirect3 } from "../data-modules/mapObjectValues.mjs";
import { requireDefinedAlternate as __venomDirect4 } from "../dependency-modules/requireDefinedAlternate.mjs";
const contexts: any = new WeakMap();
export function getDescriptorCopy(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    
    var r: any, i: any = __venomDirect0(context), o: any = __venomDirect1, a: any = __venomDirect2, s: any = __venomDirect3, c: any = __venomDirect2, u: any = __venomDirect4, l: any = Function.prototype.bind, f: any = Object.defineProperty, d: any = Object.prototype.hasOwnProperty;
    r = function (this: any, e?: any, t?: any, n?: any): any { var r: any, o: any = u(t) && c(t.value); return delete (r = i(t)).writable, delete r.value, r.get = function (this: any): any { return !n.overwriteDefinition && d.call(this, e) ? o : (t.value = l.call(o, n.resolveContext ? n.resolveContext(this) : this), f(this, e, t), this[e]); }, r; }, state.value = function (this: any, e?: any): any { var t: any = o(arguments[1]); return null != t.resolveContext && a(t.resolveContext), s(e, function (this: any, e?: any, n?: any): any { return r(n, e, t); }); };
    return state.value;
}
