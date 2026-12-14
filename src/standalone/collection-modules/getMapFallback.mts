import { clearArrayLike as __venomDirect0 } from "../dependency-modules/clearArrayLike.mjs";
import { indexOfIncludingNaN as __venomDirect1 } from "../dependency-modules/indexOfIncludingNaN.mjs";
import { getSetPrototypeOf as __venomDirect2 } from "../compatibility-modules/getSetPrototypeOf.mjs";
import { requireFunction as __venomDirect3 } from "../unwrapped/requireFunction.mjs";
import { requireDefinedAlternate as __venomDirect4 } from "../dependency-modules/requireDefinedAlternate.mjs";
import { createPropertyDescriptor as __venomDirect5 } from "../data-modules/createPropertyDescriptor.mjs";
import { createEventEmitter as __venomDirect6 } from "../core-utility-modules/createEventEmitter.mjs";
import { getSymbol as __venomDirect7 } from "../compatibility-modules/getSymbol.mjs";
import { getRequireIterable as __venomDirect8 } from "../compatibility-modules/getRequireIterable.mjs";
import { getForOf as __venomDirect9 } from "../compatibility-modules/getForOf.mjs";
import { getMapIterator as __venomDirect10 } from "./getMapIterator.mjs";
import { hasNativeMap as __venomDirect11 } from "../data-modules/hasNativeMap.mjs";
const contexts: any = new WeakMap();
export function getMapFallback(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    
    var r: any, i: any = __venomDirect0, o: any = __venomDirect1, a: any = __venomDirect2(context), s: any = __venomDirect3, c: any = __venomDirect4, u: any = __venomDirect5, l: any = __venomDirect6, f: any = __venomDirect7(context), d: any = __venomDirect8(context), h: any = __venomDirect9(context), p: any = __venomDirect10(context), v: any = __venomDirect11, m: any = Function.prototype.call, g: any = Object.defineProperties, b: any = Object.getPrototypeOf;
    state.value = r = function (this: any): any { var e: any, t: any, n: any, i: any = arguments[0]; if (!(this instanceof r))
        throw new TypeError("Constructor requires 'new'"); return n = v && a && Map !== r ? a(new Map, b(this)) : this, null != i && d(i), g(n, { __mapKeysData__: u("c", e = []), __mapValuesData__: u("c", t = []) }), i ? (h(i, function (this: any, n?: any): any { var r: any = c(n)[0]; n = n[1], -1 === o.call(e, r) && (e.push(r), t.push(n)); }, n), n) : n; }, v && (a && a(r, Map), r.prototype = Object.create(Map.prototype, { constructor: u(r) })), l(g(r.prototype, { clear: u(function (this: any): any { this.__mapKeysData__.length && (i.call(this.__mapKeysData__), i.call(this.__mapValuesData__), this.emit("_clear")); }), delete: u(function (this: any, e?: any): any { var t: any = o.call(this.__mapKeysData__, e); return -1 !== t && (this.__mapKeysData__.splice(t, 1), this.__mapValuesData__.splice(t, 1), this.emit("_delete", t, e), !0); }), entries: u(function (this: any): any { return new p(this, "key+value"); }), forEach: u(function (this: any, e?: any): any { var t: any, n: any, r: any = arguments[1]; for (s(e), n = (t = this.entries())._next(); void 0 !== n;)
            m.call(e, r, this.__mapValuesData__[n], this.__mapKeysData__[n], this), n = t._next(); }), get: u(function (this: any, e?: any): any { var t: any = o.call(this.__mapKeysData__, e); if (-1 !== t)
            return this.__mapValuesData__[t]; }), has: u(function (this: any, e?: any): any { return -1 !== o.call(this.__mapKeysData__, e); }), keys: u(function (this: any): any { return new p(this, "key"); }), set: u(function (this: any, e?: any, t?: any): any { var n: any, r: any = o.call(this.__mapKeysData__, e); return -1 === r && (r = this.__mapKeysData__.push(e) - 1, n = !0), this.__mapValuesData__[r] = t, n && this.emit("_add", r, e), this; }), size: u.gs(function (this: any): any { return this.__mapKeysData__.length; }), values: u(function (this: any): any { return new p(this, "value"); }), toString: u(function (this: any): any { return "[object Map]"; }) })), Object.defineProperty(r.prototype, f.iterator, u(function (this: any): any { return this.entries(); })), Object.defineProperty(r.prototype, f.toStringTag, u("c", "Map"));
    return state.value;
}
