declare const setImmediate: ((callback: () => void) => unknown) | undefined;

const contexts: any = new WeakMap();
export function installPromise(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    
    var r: any = function (this: any, e?: any): any { var t: any = this.constructor; return this.then(function (this: any, n?: any): any { return t.resolve(e()).then(function (this: any): any { return n; }); }, function (this: any, n?: any): any { return t.resolve(e()).then(function (this: any): any { return t.reject(n); }); }); }, i: any = function (this: any, e?: any): any { return new this(function (this: any, t?: any, n?: any): any { if (!e || void 0 === e.length)
        return n(new TypeError(typeof e + " " + e + " is not iterable(cannot read property Symbol(Symbol.iterator))")); var r: any = Array.prototype.slice.call(e); if (0 === r.length)
        return t([]); var i: any = r.length; function o(this: any, e?: any, n?: any): any { if (n && ("object" == typeof n || "function" == typeof n)) {
        var a: any = n.then;
        if ("function" == typeof a)
            return void a.call(n, function (this: any, t?: any): any { o(e, t); }, function (this: any, n?: any): any { r[e] = { status: "rejected", reason: n }, 0 === --i && t(r); });
    } r[e] = { status: "fulfilled", value: n }, 0 === --i && t(r); } for (var a = 0; a < r.length; a++)
        o(a, r[a]); }); }, o: any = setTimeout, a: any = "undefined" != typeof setImmediate ? setImmediate : null;
    function s(this: any, e?: any): any { return Boolean(e && void 0 !== e.length); }
    function c(this: any): any { }
    function u(this: any, e?: any): any { if (!(this instanceof u))
        throw new TypeError("Promises must be constructed via new"); if ("function" != typeof e)
        throw new TypeError("not a function"); (this as any)._state = 0, (this as any)._handled = !1, (this as any)._value = void 0, (this as any)._deferreds = [], v(e, this); }
    function l(this: any, e?: any, t?: any): any { for (; 3 === e._state;)
        e = e._value; 0 !== e._state ? (e._handled = !0, u._immediateFn(function (this: any): any { var n: any = 1 === e._state ? t.onFulfilled : t.onRejected; if (null !== n) {
        var r: any;
        try {
            r = n(e._value);
        }
        catch (e: any) {
            return void d(t.promise, e);
        }
        f(t.promise, r);
    }
    else
        (1 === e._state ? f : d)(t.promise, e._value); })) : e._deferreds.push(t); }
    function f(this: any, e?: any, t?: any): any { try {
        if (t === e)
            throw new TypeError("A promise cannot be resolved with itself.");
        if (t && ("object" == typeof t || "function" == typeof t)) {
            var n: any = t.then;
            if (t instanceof u)
                return e._state = 3, e._value = t, void h(e);
            if ("function" == typeof n)
                return void v((r = n, i = t, function (this: any): any { r.apply(i, arguments); }), e);
        }
        e._state = 1, e._value = t, h(e);
    }
    catch (t: any) {
        d(e, t);
    } var r: any, i: any; }
    function d(this: any, e?: any, t?: any): any { e._state = 2, e._value = t, h(e); }
    function h(this: any, e?: any): any { 2 === e._state && 0 === e._deferreds.length && u._immediateFn(function (this: any): any { e._handled || u._unhandledRejectionFn(e._value); }); for (var t = 0, n: any = e._deferreds.length; t < n; t++)
        l(e, e._deferreds[t]); e._deferreds = null; }
    function p(this: any, e?: any, t?: any, n?: any): any { this.onFulfilled = "function" == typeof e ? e : null, this.onRejected = "function" == typeof t ? t : null, this.promise = n; }
    function v(this: any, e?: any, t?: any): any { var n: any = !1; try {
        e(function (this: any, e?: any): any { n || (n = !0, f(t, e)); }, function (this: any, e?: any): any { n || (n = !0, d(t, e)); });
    }
    catch (e: any) {
        if (n)
            return;
        n = !0, d(t, e);
    } }
    u.prototype.catch = function (this: any, e?: any): any { return this.then(null, e); }, u.prototype.then = function (this: any, e?: any, t?: any): any { var n: any = new this.constructor(c); return l(this, new (p as any)(e, t, n)), n; }, u.prototype.finally = r, u.all = function (this: any, e?: any): any { return new (u as any)(function (this: any, t?: any, n?: any): any { if (!s(e))
        return n(new TypeError("Promise.all accepts an array")); var r: any = Array.prototype.slice.call(e); if (0 === r.length)
        return t([]); var i: any = r.length; function o(this: any, e?: any, a?: any): any { try {
        if (a && ("object" == typeof a || "function" == typeof a)) {
            var s: any = a.then;
            if ("function" == typeof s)
                return void s.call(a, function (this: any, t?: any): any { o(e, t); }, n);
        }
        r[e] = a, 0 === --i && t(r);
    }
    catch (e: any) {
        n(e);
    } } for (var a = 0; a < r.length; a++)
        o(a, r[a]); }); }, u.allSettled = i, u.resolve = function (this: any, e?: any): any { return e && "object" == typeof e && e.constructor === u ? e : new (u as any)(function (this: any, t?: any): any { t(e); }); }, u.reject = function (this: any, e?: any): any { return new (u as any)(function (this: any, t?: any, n?: any): any { n(e); }); }, u.race = function (this: any, e?: any): any { return new (u as any)(function (this: any, t?: any, n?: any): any { if (!s(e))
        return n(new TypeError("Promise.race accepts an array")); for (var r = 0, i: any = e.length; r < i; r++)
        u.resolve(e[r]).then(t, n); }); }, u._immediateFn = "function" == typeof a && function (this: any, e?: any): any { a(e); } || function (this: any, e?: any): any { o(e, 0); }, u._unhandledRejectionFn = function (this: any, e?: any): any { "undefined" != typeof console && console && console.warn("Possible Unhandled Promise Rejection:", e); };
    var m: any = u, g: any = function (this: any): any { if ("undefined" != typeof self)
        return self; if ("undefined" != typeof window)
        return window; if (void 0 !== context.globalObject)
        return context.globalObject; throw new Error("unable to locate global object"); }();
    "function" != typeof g.Promise ? g.Promise = m : (g.Promise.prototype.finally || (g.Promise.prototype.finally = r), g.Promise.allSettled || (g.Promise.allSettled = i));
    return state.value;
}
