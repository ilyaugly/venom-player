import { getSetPrototypeOf as __venomDirect0 } from "./getSetPrototypeOf.mjs";
import { containsString as __venomDirect1 } from "../dependency-modules/containsString.mjs";
import { createPropertyDescriptor as __venomDirect2 } from "../data-modules/createPropertyDescriptor.mjs";
import { getSymbol as __venomDirect3 } from "./getSymbol.mjs";
import { getBaseIterator as __venomDirect4 } from "./getBaseIterator.mjs";
const contexts: any = new WeakMap();
export function getArrayIterator(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    
    var r: any, i: any = __venomDirect0(context), o: any = __venomDirect1, a: any = __venomDirect2, s: any = __venomDirect3(context), c: any = __venomDirect4(context), u: any = Object.defineProperty;
    r = state.value = function (this: any, e?: any, t?: any): any { if (!(this instanceof r))
        throw new TypeError("Constructor requires 'new'"); c.call(this, e), t = t ? o.call(t, "key+value") ? "key+value" : o.call(t, "key") ? "key" : "value" : "value", u(this, "__kind__", a("", t)); }, i && i(r, c), delete r.prototype.constructor, r.prototype = Object.create(c.prototype, { _resolve: a(function (this: any, e?: any): any { return "value" === this.__kind__ ? this.__list__[e] : "key+value" === this.__kind__ ? [e, this.__list__[e]] : e; }) }), u(r.prototype, s.toStringTag, a("c", "Array Iterator"));
    return state.value;
}
