import { getSetPrototypeOf as __venomDirect0 } from "../compatibility-modules/getSetPrototypeOf.mjs";
import { containsString as __venomDirect1 } from "../dependency-modules/containsString.mjs";
import { createPropertyDescriptor as __venomDirect2 } from "../data-modules/createPropertyDescriptor.mjs";
import { getBaseIterator as __venomDirect3 } from "../compatibility-modules/getBaseIterator.mjs";
import { getAlternateSymbol as __venomDirect4 } from "../compatibility-modules/getAlternateSymbol.mjs";
const contexts: any = new WeakMap();
export function getSetIterator(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    
    var r: any, i: any = __venomDirect0(context), o: any = __venomDirect1, a: any = __venomDirect2, s: any = __venomDirect3(context), c: any = __venomDirect4(context).toStringTag, u: any = Object.defineProperty;
    r = state.value = function (this: any, e?: any, t?: any): any { if (!(this instanceof r))
        return new r(e, t); s.call(this, e.__setData__, e), t = t && o.call(t, "key+value") ? "key+value" : "value", u(this, "__kind__", a("", t)); }, i && i(r, s), r.prototype = Object.create(s.prototype, { constructor: a(r), _resolve: a(function (this: any, e?: any): any { return "value" === this.__kind__ ? this.__list__[e] : [this.__list__[e], this.__list__[e]]; }), toString: a(function (this: any): any { return "[object Set Iterator]"; }) }), u(r.prototype, c, a("c", "Set Iterator"));
    return state.value;
}
