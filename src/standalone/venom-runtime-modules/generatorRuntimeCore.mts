import { generatorDefineMethod as __venomDirect0 } from "./generatorDefineMethod.mjs";
const e: any = { exports: {} };
var r: any = __venomDirect0; var i: any = function (this: any): any { var t: any, n: any, o: any = "function" == typeof Symbol ? Symbol : {}, a: any = o.iterator || "@@iterator", s: any = o.toStringTag || "@@toStringTag"; function c(this: any, e?: any, i?: any, o?: any, a?: any): any { var s: any = i && i.prototype instanceof l ? i : l, c: any = Object.create(s.prototype); return r(c, "_invoke", function (this: any, e?: any, r?: any, i?: any): any { var o: any, a: any, s: any, c = 0, l: any = i || [], f: any = !1, d: any = { p: 0, n: 0, v: t, a: h, f: h.bind(t, 4), d: function (this: any, e?: any, n?: any): any { return o = e, a = 0, s = t, d.n = n, u; } }; function h(this: any, e?: any, r?: any): any { for (a = e, s = r, n = 0; !f && c && !i && n < l.length; n++) {
    var i: any, o: any = l[n], h: any = d.p, p: any = o[2];
    e > 3 ? (i = p === r) && (s = o[(a = o[4]) ? 5 : (a = 3, 3)], o[4] = o[5] = t) : o[0] <= h && ((i = e < 2 && h < o[1]) ? (a = 0, d.v = r, d.n = o[1]) : h < p && (i = e < 3 || o[0] > r || r > p) && (o[4] = e, o[5] = r, d.n = p, a = 0));
} if (i || e > 1)
    return u; throw f = !0, r; } return function (this: any, i?: any, l?: any, p?: any): any { if (c > 1)
    throw TypeError("Generator is already running"); for (f && 1 === l && h(l, p), a = l, s = p; (n = a < 2 ? t : s) || !f;) {
    o || (a ? a < 3 ? (a > 1 && (d.n = -1), h(a, s)) : d.n = s : d.v = s);
    try {
        if (c = 2, o) {
            if (a || (i = "next"), n = o[i]) {
                if (!(n = n.call(o, s)))
                    throw TypeError("iterator result is not an object");
                if (!n.done)
                    return n;
                s = n.value, a < 2 && (a = 0);
            }
            else
                1 === a && (n = o.return) && n.call(o), a < 2 && (s = TypeError("The iterator does not provide a '" + i + "' method"), a = 1);
            o = t;
        }
        else if ((n = (f = d.n < 0) ? s : e.call(r, d)) !== u)
            break;
    }
    catch (e: any) {
        o = t, a = 1, s = e;
    }
    finally {
        c = 1;
    }
} return { value: n, done: f }; }; }(e, o, a), !0), c; } var u: any = {}; function l(this: any): any { } function f(this: any): any { } function d(this: any): any { } n = Object.getPrototypeOf; var h: any = ([] as any)[a] ? n(n(([] as any)[a]())) : (r(n = {}, a, function (this: any): any { return this == null ? globalThis : Object(this); }), n), p: any = d.prototype = l.prototype = Object.create(h); function v(this: any, e?: any): any { return Object.setPrototypeOf ? Object.setPrototypeOf(e, d) : (Reflect.set(e, "__proto__", d), r(e, s, "GeneratorFunction")), e.prototype = Object.create(p), e; } return f.prototype = d, r(p, "constructor", d), r(d, "constructor", f), f.displayName = "GeneratorFunction", r(d, s, "GeneratorFunction"), r(p), r(p, s, "Generator"), r(p, a, function (this: any): any { return this == null ? globalThis : Object(this); }), r(p, "toString", function (this: any): any { return "[object Generator]"; }), (e.exports = i = function (this: any): any { return { w: c, m: v }; }, e.exports.__esModule = !0, e.exports.default = e.exports)(); }; e.exports = i, e.exports.__esModule = !0, e.exports.default = e.exports; 
const generatorRuntimeCore: any = e.exports;
export { generatorRuntimeCore };
