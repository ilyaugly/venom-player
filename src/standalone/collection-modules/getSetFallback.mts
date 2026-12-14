import { clearArrayLike as __venomDirect0 } from "../dependency-modules/clearArrayLike.mjs";
import { indexOfIncludingNaN as __venomDirect1 } from "../dependency-modules/indexOfIncludingNaN.mjs";
import { getSetPrototypeOf as __venomDirect2 } from "../compatibility-modules/getSetPrototypeOf.mjs";
import { requireFunction as __venomDirect3 } from "../unwrapped/requireFunction.mjs";
import { createPropertyDescriptor as __venomDirect4 } from "../data-modules/createPropertyDescriptor.mjs";
import { createEventEmitter as __venomDirect5 } from "../core-utility-modules/createEventEmitter.mjs";
import { getAlternateSymbol as __venomDirect6 } from "../compatibility-modules/getAlternateSymbol.mjs";
import { getRequireIterable as __venomDirect7 } from "../compatibility-modules/getRequireIterable.mjs";
import { getForOf as __venomDirect8 } from "../compatibility-modules/getForOf.mjs";
import { getSetIterator as __venomDirect9 } from "./getSetIterator.mjs";
import { hasNativeSet as __venomDirect10 } from "../data-modules/hasNativeSet.mjs";
const contexts: any = new WeakMap();
export function getSetFallback(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    
    var r: any, i: any, o: any, a: any = __venomDirect0, s: any = __venomDirect1, c: any = __venomDirect2(context), u: any = __venomDirect3, l: any = __venomDirect4, f: any = __venomDirect5, d: any = __venomDirect6(context), h: any = __venomDirect7(context), p: any = __venomDirect8(context), v: any = __venomDirect9(context), m: any = __venomDirect10, g: any = Function.prototype.call, b: any = Object.defineProperty, y: any = Object.getPrototypeOf;
    m && (o = Set), state.value = r = function (this: any): any { var e: any, t: any = arguments[0]; if (!(this instanceof r))
        throw new TypeError("Constructor requires 'new'"); return e = m && c ? c(new o, y(this)) : this, null != t && h(t), b(e, "__setData__", l("c", [])), t ? (p(t, function (this: any, e?: any): any { -1 === s.call(this, e) && this.push(e); }, e.__setData__), e) : e; }, m && (c && c(r, o), r.prototype = Object.create(o.prototype, { constructor: l(r) })), f(Object.defineProperties(r.prototype, { add: l(function (this: any, e?: any): any { return this.has(e) || this.emit("_add", this.__setData__.push(e) - 1, e), this; }), clear: l(function (this: any): any { this.__setData__.length && (a.call(this.__setData__), this.emit("_clear")); }), delete: l(function (this: any, e?: any): any { var t: any = s.call(this.__setData__, e); return -1 !== t && (this.__setData__.splice(t, 1), this.emit("_delete", t, e), !0); }), entries: l(function (this: any): any { return new v(this, "key+value"); }), forEach: l(function (this: any, e?: any): any { var t: any, n: any, r: any, i: any = arguments[1]; for (u(e), n = (t = this.values())._next(); void 0 !== n;)
            r = t._resolve(n), g.call(e, i, r, r, this), n = t._next(); }), has: l(function (this: any, e?: any): any { return -1 !== s.call(this.__setData__, e); }), keys: l(i = function (this: any): any { return this.values(); }), size: l.gs(function (this: any): any { return this.__setData__.length; }), values: l(function (this: any): any { return new v(this); }), toString: l(function (this: any): any { return "[object Set]"; }) })), b(r.prototype, d.iterator, l(i)), b(r.prototype, d.toStringTag, l("c", "Set"));
    return state.value;
}
