/** Collection conversion, destructuring and generator-to-Promise helpers. */
export function createAdBabelHelpers() {
    function e(e: any, t?: any): any {
        (null == t || t > e.length) && (t = e.length);
        for (var n: any = 0, r: any = Array(t); n < t; n++)
            r[n] = e[n];
        return r;
    }
    function t(t: any, n?: any): any {
        if (t) {
            if ("string" == typeof t)
                return e(t, n);
            var r: any = {}.toString.call(t).slice(8, -1);
            return "Object" === r && t.constructor && (r = t.constructor.name), "Map" === r || "Set" === r ? Array.from(t) : "Arguments" === r || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(r) ? e(t, n) : void 0;
        }
    }
    function i(e: any, n: any): any {
        return function (e: any): any {
            if (Array.isArray(e))
                return e;
        }(e) || function (e: any, t: any): any {
            var n: any = null == e ? null : "undefined" != typeof Symbol && e[Symbol.iterator] || e["@@iterator"];
            if (null != n) {
                var r: any, i: any, o: any, a: any, s: any = [], c: any = !0, u: any = !1;
                try {
                    if (o = (n = n.call(e)).next, 0 === t) {
                        if (Object(n) !== n)
                            return;
                        c = !1;
                    }
                    else
                        for (; !(c = (r = o.call(n)).done) && (s.push(r.value), s.length !== t); c = !0)
                            ;
                }
                catch (e: any) {
                    u = !0, i = e;
                }
                finally {
                    try {
                        if (!c && null != n.return && (a = n.return(), Object(a) !== a))
                            return;
                    }
                    finally {
                        if (u)
                            throw i;
                    }
                }
                return s;
            }
        }(e, n) || t(e, n) || function (): any { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }();
    }
    function o(e: any, t: any, n: any, r: any, i: any, o: any, a: any): any {
        try {
            var s: any = e[o](a), c: any = s.value;
        }
        catch (e: any) {
            return void n(e);
        }
        s.done ? t(c) : Promise.resolve(c).then(r, i);
    }
    function a(this: any, e: any): any { return function (this: any): any { var t: any = this, n: any = arguments; return new Promise(function (r: any, i: any): any { var a: any = e.apply(t, n); function s(e: any): any { o(a, r, i, s, c, "next", e); } function c(e: any): any { o(a, r, i, s, c, "throw", e); } s(void 0); }); }; }
    function k(n: any): any {
        return function (t: any): any {
            if (Array.isArray(t))
                return e(t);
        }(n) || function (e: any): any {
            if ("undefined" != typeof Symbol && null != e[Symbol.iterator] || null != e["@@iterator"])
                return Array.from(e);
        }(n) || t(n) || function (): any { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }();
    }
    return { e, t, i, o, a, k };
}
/** Time parsing, delay and compatibility error formatting. */
export function createAdBasicTimeHelpers() {
    var ve: any = function (e: any): any { return new Promise(function (t: any): any { return setTimeout(t, e); }); }, me: any = function (e: any): any { return e.replace(/000ms/, "s"); };
    function ge(e: any): number | undefined {
        if (typeof e !== 'string') return undefined;
        const parts = /^(\d{2,}):([0-5]\d):([0-5]\d(?:\.\d+)?)$/.exec(e.trim());
        if (!parts) return undefined;
        const seconds = Number(parts[1]) * 3600 + Number(parts[2]) * 60 + Number(parts[3]);
        return Number.isFinite(seconds) ? seconds : undefined;
    }
    function be(e: any): any {
        var t: any, n: any, r: any = null == (t = e.response) ? void 0 : t.status;
        if (r)
            return "" + r;
        var i: any = null == e || null == (n = e.message) ? void 0 : n.match(/timeout of (\d+ms) exceeded/);
        return i ? "axios timeout " + me(i[1]) : e;
    }
    return { ve, me, ge, be };
}
