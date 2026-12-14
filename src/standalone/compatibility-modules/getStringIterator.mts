import { getSetPrototypeOf as __venomDirect0 } from "./getSetPrototypeOf.mjs";
import { createPropertyDescriptor as __venomDirect1 } from "../data-modules/createPropertyDescriptor.mjs";
import { getSymbol as __venomDirect2 } from "./getSymbol.mjs";
import { getBaseIterator as __venomDirect3 } from "./getBaseIterator.mjs";
const contexts: any = new WeakMap();
export function getStringIterator(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    
    var r: any, i: any = __venomDirect0(context), o: any = __venomDirect1, a: any = __venomDirect2(context), s: any = __venomDirect3(context), c: any = Object.defineProperty;
    r = state.value = function (this: any, e?: any): any { if (!(this instanceof r))
        throw new TypeError("Constructor requires 'new'"); e = String(e), s.call(this, e), c(this, "__length__", o("", e.length)); }, i && i(r, s), delete r.prototype.constructor, r.prototype = Object.create(s.prototype, { _next: o(function (this: any): any { if (this.__list__)
            return this.__nextIndex__ < this.__length__ ? this.__nextIndex__++ : void this._unBind(); }), _resolve: o(function (this: any, e?: any): any { var t: any, n: any = this.__list__[e]; return this.__nextIndex__ === this.__length__ ? n : (t = n.charCodeAt(0)) >= 55296 && t <= 56319 ? n + this.__list__[this.__nextIndex__++] : n; }) }), c(r.prototype, a.toStringTag, o("c", "String Iterator"));
    return state.value;
}
