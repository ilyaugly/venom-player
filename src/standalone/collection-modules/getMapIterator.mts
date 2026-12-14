import { getSetPrototypeOf as __venomDirect0 } from "../compatibility-modules/getSetPrototypeOf.mjs";
import { createPropertyDescriptor as __venomDirect1 } from "../data-modules/createPropertyDescriptor.mjs";
import { getBaseIterator as __venomDirect2 } from "../compatibility-modules/getBaseIterator.mjs";
import { getSymbol as __venomDirect3 } from "../compatibility-modules/getSymbol.mjs";
import { iteratorKindSet as __venomDirect4 } from "../data-modules/iteratorKindSet.mjs";
const contexts: any = new WeakMap();
export function getMapIterator(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    
    var r: any, i: any = __venomDirect0(context), o: any = __venomDirect1, a: any = __venomDirect2(context), s: any = __venomDirect3(context).toStringTag, c: any = __venomDirect4, u: any = Object.defineProperties, l: any = a.prototype._unBind;
    r = state.value = function (this: any, e?: any, t?: any): any { if (!(this instanceof r))
        return new r(e, t); a.call(this, e.__mapKeysData__, e), t && c[t] || (t = "key+value"), u(this, { __kind__: o("", t), __values__: o("w", e.__mapValuesData__) }); }, i && i(r, a), r.prototype = Object.create(a.prototype, { constructor: o(r), _resolve: o(function (this: any, e?: any): any { return "value" === this.__kind__ ? this.__values__[e] : "key" === this.__kind__ ? this.__list__[e] : [this.__list__[e], this.__values__[e]]; }), _unBind: o(function (this: any): any { this.__values__ = null, l.call(this); }), toString: o(function (this: any): any { return "[object Map Iterator]"; }) }), Object.defineProperty(r.prototype, s, o("c", "Map Iterator"));
    return state.value;
}
