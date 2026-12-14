import { createPropertyDescriptorAlternate as __venomDirect0 } from "../data-modules/createPropertyDescriptorAlternate.mjs";
import { requireSymbol as __venomDirect1 } from "../modules/requireSymbol.mjs";
import { resolveGlobalObject as __venomDirect2 } from "../core-utility-modules/resolveGlobalObject.mjs";
import { allocateSymbolProperty as __venomDirect3 } from "../media-support-modules/allocateSymbolProperty.mjs";
import { defineWellKnownSymbols as __venomDirect4 } from "../media-support-modules/defineWellKnownSymbols.mjs";
import { defineSymbolRegistry as __venomDirect5 } from "../media-support-modules/defineSymbolRegistry.mjs";
const contexts: any = new WeakMap();
export function getSymbolFallback(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    
    var r: any, i: any, o: any, a: any = __venomDirect0, s: any = __venomDirect1, c: any = __venomDirect2.Symbol, u: any = __venomDirect3, l: any = __venomDirect4, f: any = __venomDirect5, d: any = Object.create, h: any = Object.defineProperties, p: any = Object.defineProperty;
    if ("function" == typeof c)
        try {
            String(c()), o = !0;
        }
        catch (e: any) { }
    else
        c = null;
    i = function (this: any, e?: any): any { if (this instanceof i)
        throw new TypeError("Symbol is not a constructor"); return r(e); }, state.value = r = function e(this: any, t?: any): any { var n: any; if (this instanceof e)
        throw new TypeError("Symbol is not a constructor"); return o ? c(t) : (n = d(i.prototype), t = void 0 === t ? "" : String(t), h(n, { __description__: a("", t), __name__: a("", u(t)) })); }, l(r), f(r), h(i.prototype, { constructor: a(r), toString: a("", function (this: any): any { return this.__name__; }) }), h(r.prototype, { toString: a(function (this: any): any { return "Symbol (" + s(this).__description__ + ")"; }), valueOf: a(function (this: any): any { return s(this); }) }), p(r.prototype, r.toPrimitive, a("", function (this: any): any { var e: any = s(this); return "symbol" == typeof e ? e : e.toString(); })), p(r.prototype, r.toStringTag, a("c", "Symbol")), p(i.prototype, r.toStringTag, a("c", r.prototype[r.toStringTag])), p(i.prototype, r.toPrimitive, a("c", r.prototype[r.toPrimitive]));
    return state.value;
}
