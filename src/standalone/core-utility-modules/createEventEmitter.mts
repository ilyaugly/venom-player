import { createPropertyDescriptor as __venomDirect0 } from "../data-modules/createPropertyDescriptor.mjs";
import { requireFunction as __venomDirect1 } from "../unwrapped/requireFunction.mjs";
let t: any;
var r: any, i: any, o: any, a: any, s: any, c: any, u: any, l: any = __venomDirect0, f: any = __venomDirect1, d: any = Function.prototype.apply, h: any = Function.prototype.call, p: any = Object.create, v: any = Object.defineProperty, m: any = Object.defineProperties, g: any = Object.prototype.hasOwnProperty, b: any = { configurable: !0, enumerable: !1, writable: !0 };
    i = function (this: any, e: any, t: any) { var n: any, i: any; return f(t), i = this, r.call(this, e, n = function (this: any) { o.call(i, e, n), d.call(t, this, arguments); }), n.__eeOnceListener__ = t, this; }, a = function (this: any, e: any) { var t: any, n: any, r: any, i: any, o: any; if (g.call(this, "__ee__") && (i = this.__ee__[e]))
        if ("object" == typeof i) {
            for (n = arguments.length, o = new Array(n - 1), t = 1; t < n; ++t)
                o[t - 1] = arguments[t];
            for (i = i.slice(), t = 0; r = i[t]; ++t)
                d.call(r, this, o);
        }
        else
            switch (arguments.length) {
                case 1:
                    h.call(i, this);
                    break;
                case 2:
                    h.call(i, this, arguments[1]);
                    break;
                case 3:
                    h.call(i, this, arguments[1], arguments[2]);
                    break;
                default:
                    for (n = arguments.length, o = new Array(n - 1), t = 1; t < n; ++t)
                        o[t - 1] = arguments[t];
                    d.call(i, this, o);
            } }, s = { on: r = function (this: any, e: any, t: any) { var n: any; return f(t), g.call(this, "__ee__") ? n = this.__ee__ : (n = b.value = p(null), v(this, "__ee__", b), b.value = null), n[e] ? "object" == typeof n[e] ? n[e].push(t) : n[e] = [n[e], t] : n[e] = t, this; }, once: i, off: o = function (this: any, e: any, t: any) { var n: any, r: any, i: any, o: any; if (f(t), !g.call(this, "__ee__"))
            return this; if (!(n = this.__ee__)[e])
            return this; if ("object" == typeof (r = n[e]))
            for (o = 0; i = r[o]; ++o)
                i !== t && i.__eeOnceListener__ !== t || (2 === r.length ? n[e] = r[o ? 0 : 1] : r.splice(o, 1));
        else
            r !== t && r.__eeOnceListener__ !== t || delete n[e]; return this; }, emit: a }, c = { on: l(r), once: l(i), off: l(o), emit: l(a) }, u = m({}, c), t = function (this: any, e: any) { return null == e ? p(u) : m(Object(e), c); }, t.methods = s;
export { t as createEventEmitter };
