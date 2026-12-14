import { createPropertyDescriptor as __venomDirect0 } from "../data-modules/createPropertyDescriptor.mjs";
import { requireSymbolAlternate as __venomDirect1 } from "../dependency-modules/requireSymbolAlternate.mjs";
const contexts: any = new WeakMap();
export function getAlternateSymbolFallback(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    
    var r: any, i: any, o: any, a: any, s: any = __venomDirect0, c: any = __venomDirect1, u: any = Object.create, l: any = Object.defineProperties, f: any = Object.defineProperty, d: any = Object.prototype, h: any = u(null);
    if ("function" == typeof Symbol) {
        r = Symbol;
        try {
            String(r()), a = !0;
        }
        catch (e: any) { }
    }
    var p: any, v: any = (p = u(null), function (this: any, e?: any): any { for (var t: any, n: any, r = 0; p[e + (r || "")];)
        ++r; return p[e += r || ""] = !0, f(d, t = "@@" + e, s.gs(null, function (this: any, e?: any): any { n || (n = !0, f(this, t, s(e)), n = !1); })), t; });
    o = function (this: any, e?: any): any { if (this instanceof o)
        throw new TypeError("Symbol is not a constructor"); return i(e); }, state.value = i = function e(this: any, t?: any): any { var n: any; if (this instanceof e)
        throw new TypeError("Symbol is not a constructor"); return a ? r(t) : (n = u(o.prototype), t = void 0 === t ? "" : String(t), l(n, { __description__: s("", t), __name__: s("", v(t)) })); }, l(i, { for: s(function (this: any, e?: any): any { return h[e] ? h[e] : h[e] = i(String(e)); }), keyFor: s(function (this: any, e?: any): any { var t: any; for (t in c(e), h)
            if (h[t] === e)
                return t; }), hasInstance: s("", r && r.hasInstance || i("hasInstance")), isConcatSpreadable: s("", r && r.isConcatSpreadable || i("isConcatSpreadable")), iterator: s("", r && r.iterator || i("iterator")), match: s("", r && r.match || i("match")), replace: s("", r && r.replace || i("replace")), search: s("", r && r.search || i("search")), species: s("", r && r.species || i("species")), split: s("", r && r.split || i("split")), toPrimitive: s("", r && r.toPrimitive || i("toPrimitive")), toStringTag: s("", r && r.toStringTag || i("toStringTag")), unscopables: s("", r && r.unscopables || i("unscopables")) }), l(o.prototype, { constructor: s(i), toString: s("", function (this: any): any { return this.__name__; }) }), l(i.prototype, { toString: s(function (this: any): any { return "Symbol (" + c(this).__description__ + ")"; }), valueOf: s(function (this: any): any { return c(this); }) }), f(i.prototype, i.toPrimitive, s("", function (this: any): any { var e: any = c(this); return "symbol" == typeof e ? e : e.toString(); })), f(i.prototype, i.toStringTag, s("c", "Symbol")), f(o.prototype, i.toStringTag, s("c", i.prototype[i.toStringTag])), f(o.prototype, i.toPrimitive, s("c", i.prototype[i.toPrimitive]));
    return state.value;
}
