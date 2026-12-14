/** Recovered ad event emitter; dynamic vendor ABI preserved. */
interface LegacyModule {
    exports: any;
}
type LegacyRequire = (id: number) => any;
/** Vendor module 7007. */
export function initializeEventEmitter(e: LegacyModule, _exports: any, _require: LegacyRequire): void {
    "use strict";
    var t: any, n: any = "object" == typeof Reflect ? Reflect : null, r: any = n && "function" == typeof n.apply ? n.apply : function (this: any, e?: any, t?: any, n?: any): any { return Function.prototype.apply.call(e, t, n); };
    t = n && "function" == typeof n.ownKeys ? n.ownKeys : Object.getOwnPropertySymbols ? function (this: any, e?: any): any { return (Object.getOwnPropertyNames(e) as (string | symbol)[]).concat(Object.getOwnPropertySymbols(e)); } : function (this: any, e?: any): any { return Object.getOwnPropertyNames(e); };
    var i: any = Number.isNaN || function (this: any, e?: any): any { return e != e; };
    function o(this: any): any { o.init.call(this); }
    e.exports = o, e.exports.once = function (this: any, e?: any, t?: any): any { return new Promise(function (this: any, n?: any, r?: any): any { function i(this: any, n?: any): any { e.removeListener(t, o), r(n); } function o(this: any): any { "function" == typeof e.removeListener && e.removeListener("error", i), n([].slice.call(arguments)); } v(e, t, o, { once: !0 }), "error" !== t && function (this: any, e?: any, t?: any): any { "function" == typeof e.on && v(e, "error", t, { once: !0 }); }(e, i); }); }, o.EventEmitter = o, o.prototype._events = void 0, o.prototype._eventsCount = 0, o.prototype._maxListeners = void 0;
    var a: any = 10;
    function s(this: any, e?: any): any {
        if ("function" != typeof e)
            throw new TypeError('The "listener" argument must be of type Function. Received type ' + typeof e);
    }
    function c(this: any, e?: any): any { return void 0 === e._maxListeners ? (o as any).defaultMaxListeners : e._maxListeners; }
    function u(this: any, e?: any, t?: any, n?: any, r?: any): any {
        var i: any, o: any, a: any, u: any;
        if (s(n), void 0 === (o = e._events) ? (o = e._events = Object.create(null), e._eventsCount = 0) : (void 0 !== o.newListener && (e.emit("newListener", t, n.listener ? n.listener : n), o = e._events), a = o[t]), void 0 === a)
            a = o[t] = n, ++e._eventsCount;
        else if ("function" == typeof a ? a = o[t] = r ? [n, a] : [a, n] : r ? a.unshift(n) : a.push(n), (i = c(e)) > 0 && a.length > i && !a.warned) {
            a.warned = !0;
            var l: any = new Error("Possible EventEmitter memory leak detected. " + a.length + " " + String(t) + " listeners added. Use emitter.setMaxListeners() to increase limit");
            l.name = "MaxListenersExceededWarning", l.emitter = e, l.type = t, l.count = a.length, u = l, console && console.warn && console.warn(u);
        }
        return e;
    }
    function l(this: any): any {
        if (!this.fired)
            return this.target.removeListener(this.type, this.wrapFn), this.fired = !0, 0 === arguments.length ? this.listener.call(this.target) : this.listener.apply(this.target, arguments);
    }
    function f(this: any, e?: any, t?: any, n?: any): any { var r: any = { fired: !1, wrapFn: void 0, target: e, type: t, listener: n }, i: any = l.bind(r); return i.listener = n, r.wrapFn = i, i; }
    function d(this: any, e?: any, t?: any, n?: any): any {
        var r: any = e._events;
        if (void 0 === r)
            return [];
        var i: any = r[t];
        return void 0 === i ? [] : "function" == typeof i ? n ? [i.listener || i] : [i] : n ? function (this: any, e?: any): any {
            for (var t: any = new Array(e.length), n: any = 0; n < t.length; ++n)
                t[n] = e[n].listener || e[n];
            return t;
        }(i) : p(i, i.length);
    }
    function h(this: any, e?: any): any {
        var t: any = this._events;
        if (void 0 !== t) {
            var n: any = t[e];
            if ("function" == typeof n)
                return 1;
            if (void 0 !== n)
                return n.length;
        }
        return 0;
    }
    function p(this: any, e?: any, t?: any): any {
        for (var n: any = new Array(t), r: any = 0; r < t; ++r)
            n[r] = e[r];
        return n;
    }
    function v(this: any, e?: any, t?: any, n?: any, r?: any): any {
        if ("function" == typeof e.on)
            r.once ? e.once(t, n) : e.on(t, n);
        else {
            if ("function" != typeof e.addEventListener)
                throw new TypeError('The "emitter" argument must be of type EventEmitter. Received type ' + typeof e);
            e.addEventListener(t, function i(this: any, o?: any): any { r.once && e.removeEventListener(t, i), n(o); });
        }
    }
    Object.defineProperty(o, "defaultMaxListeners", { enumerable: !0, get: function (this: any): any { return a; }, set: function (this: any, e?: any): any {
            if ("number" != typeof e || e < 0 || i(e))
                throw new RangeError('The value of "defaultMaxListeners" is out of range. It must be a non-negative number. Received ' + e + ".");
            a = e;
        } }), o.init = function (this: any): any { void 0 !== this._events && this._events !== Object.getPrototypeOf(this)._events || (this._events = Object.create(null), this._eventsCount = 0), this._maxListeners = this._maxListeners || void 0; }, o.prototype.setMaxListeners = function (this: any, e?: any): any {
        if ("number" != typeof e || e < 0 || i(e))
            throw new RangeError('The value of "n" is out of range. It must be a non-negative number. Received ' + e + ".");
        return this._maxListeners = e, this;
    }, o.prototype.getMaxListeners = function (this: any): any { return c(this); }, o.prototype.emit = function (this: any, e?: any): any {
        for (var t: any = [], n: any = 1; n < arguments.length; n++)
            t.push(arguments[n]);
        var i: any = "error" === e, o: any = this._events;
        if (void 0 !== o)
            i = i && void 0 === o.error;
        else if (!i)
            return !1;
        if (i) {
            var a: any;
            if (t.length > 0 && (a = t[0]), a instanceof Error)
                throw a;
            var s: any = new Error("Unhandled error." + (a ? " (" + a.message + ")" : ""));
            throw s.context = a, s;
        }
        var c: any = o[e];
        if (void 0 === c)
            return !1;
        if ("function" == typeof c)
            r(c, this, t);
        else {
            var u: any = c.length, l: any = p(c, u);
            for (n = 0; n < u; ++n)
                r(l[n], this, t);
        }
        return !0;
    }, o.prototype.addListener = function (this: any, e?: any, t?: any): any { return u(this, e, t, !1); }, o.prototype.on = o.prototype.addListener, o.prototype.prependListener = function (this: any, e?: any, t?: any): any { return u(this, e, t, !0); }, o.prototype.once = function (this: any, e?: any, t?: any): any { return s(t), this.on(e, f(this, e, t)), this; }, o.prototype.prependOnceListener = function (this: any, e?: any, t?: any): any { return s(t), this.prependListener(e, f(this, e, t)), this; }, o.prototype.removeListener = function (this: any, e?: any, t?: any): any {
        var n: any, r: any, i: any, o: any, a: any;
        if (s(t), void 0 === (r = this._events))
            return this;
        if (void 0 === (n = r[e]))
            return this;
        if (n === t || n.listener === t)
            0 == --this._eventsCount ? this._events = Object.create(null) : (delete r[e], r.removeListener && this.emit("removeListener", e, n.listener || t));
        else if ("function" != typeof n) {
            for (i = -1, o = n.length - 1; o >= 0; o--)
                if (n[o] === t || n[o].listener === t) {
                    a = n[o].listener, i = o;
                    break;
                }
            if (i < 0)
                return this;
            0 === i ? n.shift() : function (this: any, e?: any, t?: any): any {
                for (; t + 1 < e.length; t++)
                    e[t] = e[t + 1];
                e.pop();
            }(n, i), 1 === n.length && (r[e] = n[0]), void 0 !== r.removeListener && this.emit("removeListener", e, a || t);
        }
        return this;
    }, o.prototype.off = o.prototype.removeListener, o.prototype.removeAllListeners = function (this: any, e?: any): any {
        var t: any, n: any, r: any;
        if (void 0 === (n = this._events))
            return this;
        if (void 0 === n.removeListener)
            return 0 === arguments.length ? (this._events = Object.create(null), this._eventsCount = 0) : void 0 !== n[e] && (0 == --this._eventsCount ? this._events = Object.create(null) : delete n[e]), this;
        if (0 === arguments.length) {
            var i: any, o: any = Object.keys(n);
            for (r = 0; r < o.length; ++r)
                "removeListener" !== (i = o[r]) && this.removeAllListeners(i);
            return this.removeAllListeners("removeListener"), this._events = Object.create(null), this._eventsCount = 0, this;
        }
        if ("function" == typeof (t = n[e]))
            this.removeListener(e, t);
        else if (void 0 !== t)
            for (r = t.length - 1; r >= 0; r--)
                this.removeListener(e, t[r]);
        return this;
    }, o.prototype.listeners = function (this: any, e?: any): any { return d(this, e, !0); }, o.prototype.rawListeners = function (this: any, e?: any): any { return d(this, e, !1); }, o.listenerCount = function (this: any, e?: any, t?: any): any { return "function" == typeof e.listenerCount ? e.listenerCount(t) : h.call(e, t); }, o.prototype.listenerCount = h, o.prototype.eventNames = function (this: any): any { return this._eventsCount > 0 ? t(this._events) : []; };
}
