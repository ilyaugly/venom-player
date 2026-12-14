/** Babel class helpers. A fresh closure per Ad Player runtime preserves lazy specialization. */
export function createAdClassHelpers(onReplace?: (name: "s" | "p" | "v", value: any) => void) {
    let s: any = function (e: any): any { return s = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (e: any): any { return typeof e; } : function (e: any): any { return e && "function" == typeof Symbol && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e; }, typeof onReplace === "function" && onReplace("s", s), s(e); };
    function c(e: any): any {
        var t: any = function (e: any): any {
            if ("object" != s(e) || !e)
                return e;
            var t: any = e[Symbol.toPrimitive];
            if (void 0 !== t) {
                var n: any = t.call(e, "string");
                if ("object" != s(n))
                    return n;
                throw new TypeError("@@toPrimitive must return a primitive value.");
            }
            return String(e);
        }(e);
        return "symbol" == s(t) ? t : t + "";
    }
    function u(e: any, t: any, n: any): any { return (t = c(t)) in e ? Object.defineProperty(e, t, { value: n, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = n, e; }
    function l(e: any, t: any): any {
        if (!(e instanceof t))
            throw new TypeError("Cannot call a class as a function");
    }
    function f(e: any, t: any): any {
        for (var n: any = 0; n < t.length; n++) {
            var r: any = t[n];
            r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(e, c(r.key), r);
        }
    }
    function d(e: any, t: any, n: any): any { return t && f(e.prototype, t), n && f(e, n), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
    function h(e: any, t: any): any {
        if (t && ("object" == s(t) || "function" == typeof t))
            return t;
        if (void 0 !== t)
            throw new TypeError("Derived constructors may only return object or undefined");
        return function (e: any): any {
            if (void 0 === e)
                throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
        }(e);
    }
    let p: any = function (e: any): any { return p = (Object as any).setPrototypeOf ? (Object.getPrototypeOf as any).bind() : function (e: any): any { return e.__proto__ || Object.getPrototypeOf(e); }, typeof onReplace === "function" && onReplace("p", p), p(e); };
    let v: any = function (e: any, t: any): any { return v = (Object as any).setPrototypeOf ? (Object.setPrototypeOf as any).bind() : function (e: any, t: any): any { return e.__proto__ = t, e; }, typeof onReplace === "function" && onReplace("v", v), v(e, t); };
    function m(e: any, t: any): any {
        if ("function" != typeof t && null !== t)
            throw new TypeError("Super expression must either be null or a function");
        e.prototype = Object.create(t && t.prototype, { constructor: { value: e, writable: !0, configurable: !0 } }), Object.defineProperty(e, "prototype", { writable: !1 }), t && v(e, t);
    }
    return { get s() { return s; }, c, u, l, f, d, h, get p() { return p; }, get v() { return v; }, m };
}
