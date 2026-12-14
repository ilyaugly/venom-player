import { getSymbol as __venomDirect0 } from "./getSymbol.mjs";
import { isArgumentsObject as __venomDirect1 } from "../modules/isArgumentsObject.mjs";
import { isOrdinaryFunction as __venomDirect2 } from "../modules/isOrdinaryFunction.mjs";
import { toNonNegativeInteger as __venomDirect3 } from "../dependency-modules/toNonNegativeInteger.mjs";
import { requireFunction as __venomDirect4 } from "../unwrapped/requireFunction.mjs";
import { requireDefinedAlternate as __venomDirect5 } from "../dependency-modules/requireDefinedAlternate.mjs";
import { isDefinedAlternate as __venomDirect6 } from "../modules/isDefinedAlternate.mjs";
import { isStringValue as __venomDirect7 } from "../modules/isStringValue.mjs";
const contexts: any = new WeakMap();
export function getArrayFromFallback(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    
    var r: any = __venomDirect0(context).iterator, i: any = __venomDirect1, o: any = __venomDirect2, a: any = __venomDirect3, s: any = __venomDirect4, c: any = __venomDirect5, u: any = __venomDirect6, l: any = __venomDirect7, f: any = Array.isArray, d: any = Function.prototype.call, h: any = { configurable: !0, enumerable: !0, writable: !0, value: null }, p: any = Object.defineProperty;
    state.value = function (this: any, e?: any): any { var t: any, n: any, v: any, m: any, g: any, b: any, y: any, _: any, w: any, A: any, k: any = arguments[1], x: any = arguments[2]; if (e = Object(c(e)), u(k) && s(k), this && this !== Array && o(this))
        t = this;
    else {
        if (!k) {
            if (i(e))
                return 1 !== (g = e.length) ? Array.apply(null, e) : ((m = new Array(1))[0] = e[0], m);
            if (f(e)) {
                for (m = new Array(g = e.length), n = 0; n < g; ++n)
                    m[n] = e[n];
                return m;
            }
        }
        m = [];
    } if (!f(e))
        if (void 0 !== (w = e[r])) {
            for (y = s(w).call(e), t && (m = new t), _ = y.next(), n = 0; !_.done;)
                A = k ? d.call(k, x, _.value, n) : _.value, t ? (h.value = A, p(m, n, h)) : m[n] = A, _ = y.next(), ++n;
            g = n;
        }
        else if (l(e)) {
            for (g = e.length, t && (m = new t), n = 0, v = 0; n < g; ++n)
                A = e[n], n + 1 < g && (b = A.charCodeAt(0)) >= 55296 && b <= 56319 && (A += e[++n]), A = k ? d.call(k, x, A, v) : A, t ? (h.value = A, p(m, v, h)) : m[v] = A, ++v;
            g = v;
        } if (void 0 === g)
        for (g = a(e.length), t && (m = new t(g)), n = 0; n < g; ++n)
            A = k ? d.call(k, x, e[n], n) : e[n], t ? (h.value = A, p(m, n, h)) : m[n] = A; return t && (h.value = null, m.length = g), m; };
    return state.value;
}
