/** Recovered ad regenerator runtime; dynamic vendor ABI preserved. */
interface LegacyModule {
    exports: any;
}
type LegacyRequire = (id: number) => any;
declare var regeneratorRuntime: any;
/** Vendor module 579. */
export function initializeIteratorValues(e: LegacyModule, t: any, n: LegacyRequire): void {
    var r: any = n(3738).default;
    e.exports = function (this: any, e?: any): any {
        if (null != e) {
            var t: any = e["function" == typeof Symbol && Symbol.iterator || "@@iterator"], n: any = 0;
            if (t)
                return t.call(e);
            if ("function" == typeof e.next)
                return e;
            if (!isNaN(e.length))
                return { next: function (this: any): any { return e && n >= e.length && (e = void 0), { value: e && e[n++], done: !e }; } };
        }
        throw new TypeError(r(e) + " is not iterable");
    }, e.exports.__esModule = !0, e.exports.default = e.exports;
}
/** Vendor module 887. */
export function initializeAsyncGenerator(e: LegacyModule, t: any, n: LegacyRequire): void { var r: any = n(6993), i: any = n(1791); e.exports = function (this: any, e?: any, t?: any, n?: any, o?: any, a?: any): any { return new i(r().w(e, t, n, o), a || Promise); }, e.exports.__esModule = !0, e.exports.default = e.exports; }
/** Vendor module 1791. */
export function initializeAsyncIterator(e: LegacyModule, t: any, n: LegacyRequire): void {
    var r: any = n(5172), i: any = n(5546);
    e.exports = function e(this: any, t?: any, n?: any): any {
        function o(this: any, e?: any, i?: any, a?: any, s?: any): any {
            try {
                var c: any = t[e](i), u: any = c.value;
                return u instanceof r ? n.resolve(u.v).then(function (this: any, e?: any): any { o("next", e, a, s); }, function (this: any, e?: any): any { o("throw", e, a, s); }) : n.resolve(u).then(function (this: any, e?: any): any { Reflect.set(Object(c), "value", e, c), a(c); }, function (this: any, e?: any): any { return o("throw", e, a, s); });
            }
            catch (e: any) {
                s(e);
            }
        }
        var receiver: any = this == null ? globalThis : Object(this);
        var a: any;
        receiver.next || (i(e.prototype), i(e.prototype, "function" == typeof Symbol && (Symbol as any).asyncIterator || "@asyncIterator", function (this: any): any { return this == null ? globalThis : Object(this); })), i(receiver, "_invoke", function (this: any, e?: any, t?: any, r?: any): any { function i(this: any): any { return new n(function (this: any, t?: any, n?: any): any { o(e, r, t, n); }); } return a = a ? a.then(i, i) : i(); }, !0);
    }, e.exports.__esModule = !0, e.exports.default = e.exports;
}
/** Vendor module 3738. */
export function initializeTypeOf(e: LegacyModule, _exports: any, _require: LegacyRequire): void { var t: any = function (this: any, n?: any): any { return e.exports = t = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (this: any, e?: any): any { return typeof e; } : function (this: any, e?: any): any { return e && "function" == typeof Symbol && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e; }, e.exports.__esModule = !0, e.exports.default = e.exports, t(n); }; e.exports = t, e.exports.__esModule = !0, e.exports.default = e.exports; }
/** Vendor module 4633. */
export function initializeRegeneratorFacade(e: LegacyModule, t: any, n: LegacyRequire): void {
    var r: any = n(5172), i: any = n(6993), o: any = n(5869), a: any = n(887), s: any = n(1791), c: any = n(4373), u: any = n(579);
    var l: any = function (this: any): any {
        "use strict";
        var t: any = i(), n: any = t.m(l), f: any = (Object.getPrototypeOf ? Object.getPrototypeOf(n) : n.__proto__).constructor;
        function d(this: any, e?: any): any { var t: any = "function" == typeof e && e.constructor; return !!t && (t === f || "GeneratorFunction" === (t.displayName || t.name)); }
        var h: any = { throw: 1, return: 2, break: 3, continue: 3 };
        function p(this: any, e?: any): any {
            var t: any, n: any;
            return function (this: any, r?: any): any {
                t || (t = { stop: function (this: any): any { return n(r.a, 2); }, catch: function (this: any): any { return r.v; }, abrupt: function (this: any, e?: any, t?: any): any { return n(r.a, h[e], t); }, delegateYield: function (this: any, e?: any, i?: any, o?: any): any { return t.resultName = i, n(r.d, u(e), o); }, finish: function (this: any, e?: any): any { return n(r.f, e); } }, n = function (this: any, e?: any, n?: any, i?: any): any {
                    r.p = t.prev, r.n = t.next;
                    try {
                        return e(n, i);
                    }
                    finally {
                        t.next = r.n;
                    }
                }), t.resultName && (t[t.resultName] = r.v, t.resultName = void 0), t.sent = r.v, t.next = r.n;
                try {
                    return e.call(this, t);
                }
                finally {
                    r.p = t.prev, r.n = t.next;
                }
            };
        }
        return (e.exports = l = function (this: any): any { return { wrap: function (this: any, e?: any, n?: any, r?: any, i?: any): any { return t.w(p(e), n, r, i && i.reverse()); }, isGeneratorFunction: d, mark: t.m, awrap: function (this: any, e?: any, t?: any): any { return new r(e, t); }, AsyncIterator: s, async: function (this: any, e?: any, t?: any, n?: any, r?: any, i?: any): any { return (d(t) ? a : o)(p(e), t, n, r, i); }, keys: c, values: u }; }, e.exports.__esModule = !0, e.exports.default = e.exports)();
    };
    e.exports = l, e.exports.__esModule = !0, e.exports.default = e.exports;
}
/** Vendor module 4756. */
export function initializeRegeneratorGlobal(e: LegacyModule, t: any, n: LegacyRequire): void {
    var r: any = n(4633)();
    e.exports = r;
    try {
        regeneratorRuntime = r;
    }
    catch (e: any) {
        "object" == typeof globalThis ? Reflect.set(globalThis, "regeneratorRuntime", r) : Function("r", "regeneratorRuntime = r")(r);
    }
}
/** Vendor module 5546. */
export function initializeGeneratorDefine(e: LegacyModule, _exports: any, _require: LegacyRequire): void {
    var t: any = function (this: any, n?: any, r?: any, i?: any, o?: any): any {
        var a: any = Object.defineProperty;
        try {
            a({}, "", {});
        }
        catch (n: any) {
            a = 0;
        }
        e.exports = t = function (this: any, e?: any, n?: any, r?: any, i?: any): any { function o(this: any, n?: any, r?: any): any { t(e, n, function (this: any, e?: any): any { var receiver: any = this == null ? globalThis : Object(this); return receiver._invoke(n, r, e); }); } n ? a ? a(e, n, { value: r, enumerable: !i, configurable: !i, writable: !i }) : (e == null ? e[n] = r : Reflect.set(Object(e), n, r, e)) : (o("next", 0), o("throw", 1), o("return", 2)); }, e.exports.__esModule = !0, e.exports.default = e.exports, t(n, r, i, o);
    };
    e.exports = t, e.exports.__esModule = !0, e.exports.default = e.exports;
}
/** Vendor module 5869. */
export function initializeAsyncResult(e: LegacyModule, t: any, n: LegacyRequire): void { var r: any = n(887); e.exports = function (this: any, e?: any, t?: any, n?: any, i?: any, o?: any): any { var a: any = r(e, t, n, i, o); return a.next().then(function (this: any, e?: any): any { return e.done ? e.value : a.next(); }); }, e.exports.__esModule = !0, e.exports.default = e.exports; }
/** Vendor module 6993. */
export function initializeGeneratorRuntime(e: LegacyModule, t: any, n: LegacyRequire): void {
    var r: any = n(5546);
    var i: any = function (this: any): any {
        var t: any, n: any, o: any = "function" == typeof Symbol ? Symbol : {}, a: any = o.iterator || "@@iterator", s: any = o.toStringTag || "@@toStringTag";
        function c(this: any, e?: any, i?: any, o?: any, a?: any): any {
            var s: any = i && i.prototype instanceof l ? i : l, c: any = Object.create(s.prototype);
            return r(c, "_invoke", function (this: any, e?: any, r?: any, i?: any): any {
                var o: any, a: any, s: any, c: any = 0, l: any = i || [], f: any = !1, d: any = { p: 0, n: 0, v: t, a: h, f: h.bind(t, 4), d: function (this: any, e?: any, n?: any): any { return o = e, a = 0, s = t, d.n = n, u; } };
                function h(this: any, e?: any, r?: any): any {
                    for (a = e, s = r, n = 0; !f && c && !i && n < l.length; n++) {
                        var i: any, o: any = l[n], h: any = d.p, p: any = o[2];
                        e > 3 ? (i = p === r) && (s = o[(a = o[4]) ? 5 : (a = 3, 3)], o[4] = o[5] = t) : o[0] <= h && ((i = e < 2 && h < o[1]) ? (a = 0, d.v = r, d.n = o[1]) : h < p && (i = e < 3 || o[0] > r || r > p) && (o[4] = e, o[5] = r, d.n = p, a = 0));
                    }
                    if (i || e > 1)
                        return u;
                    throw f = !0, r;
                }
                return function (this: any, i?: any, l?: any, p?: any): any {
                    if (c > 1)
                        throw TypeError("Generator is already running");
                    for (f && 1 === l && h(l, p), a = l, s = p; (n = a < 2 ? t : s) || !f;) {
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
                    }
                    return { value: n, done: f };
                };
            }(e, o, a), !0), c;
        }
        var u: any = {};
        function l(this: any): any { }
        function f(this: any): any { }
        function d(this: any): any { }
        n = Object.getPrototypeOf;
        var h: any = ([] as any)[a] ? n(n(([] as any)[a]())) : (r(n = {}, a, function (this: any): any { return this == null ? globalThis : Object(this); }), n), p: any = d.prototype = l.prototype = Object.create(h);
        function v(this: any, e?: any): any { return Object.setPrototypeOf ? Object.setPrototypeOf(e, d) : (Reflect.set(e, "__proto__", d), r(e, s, "GeneratorFunction")), e.prototype = Object.create(p), e; }
        return f.prototype = d, r(p, "constructor", d), r(d, "constructor", f), f.displayName = "GeneratorFunction", r(d, s, "GeneratorFunction"), r(p), r(p, s, "Generator"), r(p, a, function (this: any): any { return this == null ? globalThis : Object(this); }), r(p, "toString", function (this: any): any { return "[object Generator]"; }), (e.exports = i = function (this: any): any { return { w: c, m: v }; }, e.exports.__esModule = !0, e.exports.default = e.exports)();
    };
    e.exports = i, e.exports.__esModule = !0, e.exports.default = e.exports;
}
