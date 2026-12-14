
const contexts: any = new WeakMap();
export function getReconnectingWebSocket(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    const initialExports: any = state.value;
    
    var n: any = function (this: any, e?: any, t?: any): any { return n = Object.setPrototypeOf || { __proto__: [] } instanceof Array && function (this: any, e?: any, t?: any): any { e.__proto__ = t; } || function (this: any, e?: any, t?: any): any { for (var n in t)
        t.hasOwnProperty(n) && (e[n] = t[n]); }, n(e, t); };
    function r(this: any, e?: any, t?: any): any { function r(this: any): any { this.constructor = e; } n(e, t), e.prototype = null === t ? Object.create(t) : (r.prototype = t.prototype, new (r as any)); }
    function i(this: any, e?: any, t?: any): any { var n: any = "function" == typeof Symbol && e[Symbol.iterator]; if (!n)
        return e; var r: any, i: any, o: any = n.call(e), a: any = []; try {
        for (; (void 0 === t || t-- > 0) && !(r = o.next()).done;)
            a.push(r.value);
    }
    catch (e: any) {
        i = { error: e };
    }
    finally {
        try {
            r && !r.done && (n = o.return) && n.call(o);
        }
        finally {
            if (i)
                throw i.error;
        }
    } return a; }
    var o: any = function (this: any, e?: any, t?: any): any { this.target = t, this.type = e; }, a: any = function (this: any, e?: any): any { function t(this: any, t?: any, n?: any): any { var r: any = e.call(this, "error", n) || this; return r.message = t.message, r.error = t, r; } return r(t, e), t; }(o), s: any = function (this: any, e?: any): any { function t(this: any, t?: any, n?: any, r?: any): any { void 0 === t && (t = 1e3), void 0 === n && (n = ""); var i: any = e.call(this, "close", r) || this; return i.wasClean = !0, i.code = t, i.reason = n, i; } return r(t, e), t; }(o), c: any = function (this: any): any { if ("undefined" != typeof WebSocket)
        return WebSocket; }, u: any = { maxReconnectionDelay: 1e4, minReconnectionDelay: 1e3 + 4e3 * Math.random(), minUptime: 5e3, reconnectionDelayGrowFactor: 1.3, connectionTimeout: 4e3, maxRetries: 1 / 0, maxEnqueuedMessages: 1 / 0, startClosed: !1, debug: !1 }, l: any = function (this: any): any { function e(this: any, e?: any, t?: any, n?: any): any { var r: any = this; void 0 === n && (n = {}), this._listeners = { error: [], message: [], open: [], close: [] }, this._retryCount = -1, this._shouldReconnect = !0, this._connectLock = !1, this._binaryType = "blob", this._closeCalled = !1, this._messageQueue = [], this.onclose = null, this.onerror = null, this.onmessage = null, this.onopen = null, this._handleOpen = function (this: any, e?: any): any { r._debug("open event"); var t: any = r._options.minUptime, n: any = void 0 === t ? u.minUptime : t; clearTimeout(r._connectTimeout), r._uptimeTimeout = setTimeout(function (this: any): any { return r._acceptOpen(); }, n), r._ws.binaryType = r._binaryType, r._messageQueue.forEach(function (this: any, e?: any): any { return r._ws.send(e); }), r._messageQueue = [], r.onopen && r.onopen(e), r._listeners.open.forEach(function (this: any, t?: any): any { return r._callEventListener(e, t); }); }, this._handleMessage = function (this: any, e?: any): any { r._debug("message event"), r.onmessage && r.onmessage(e), r._listeners.message.forEach(function (this: any, t?: any): any { return r._callEventListener(e, t); }); }, this._handleError = function (this: any, e?: any): any { r._debug("error event", e.message), r._disconnect(void 0, "TIMEOUT" === e.message ? "timeout" : void 0), r.onerror && r.onerror(e), r._debug("exec error listeners"), r._listeners.error.forEach(function (this: any, t?: any): any { return r._callEventListener(e, t); }), r._connect(); }, this._handleClose = function (this: any, e?: any): any { r._debug("close event"), r._clearTimeouts(), r._shouldReconnect && r._connect(), r.onclose && r.onclose(e), r._listeners.close.forEach(function (this: any, t?: any): any { return r._callEventListener(e, t); }); }, this._url = e, this._protocols = t, this._options = n, this._options.startClosed && (this._shouldReconnect = !1), this._connect(); } return Object.defineProperty(e, "CONNECTING", { get: function (this: any): any { return 0; }, enumerable: !0, configurable: !0 }), Object.defineProperty(e, "OPEN", { get: function (this: any): any { return 1; }, enumerable: !0, configurable: !0 }), Object.defineProperty(e, "CLOSING", { get: function (this: any): any { return 2; }, enumerable: !0, configurable: !0 }), Object.defineProperty(e, "CLOSED", { get: function (this: any): any { return 3; }, enumerable: !0, configurable: !0 }), Object.defineProperty(e.prototype, "CONNECTING", { get: function (this: any): any { return (e as any).CONNECTING; }, enumerable: !0, configurable: !0 }), Object.defineProperty(e.prototype, "OPEN", { get: function (this: any): any { return (e as any).OPEN; }, enumerable: !0, configurable: !0 }), Object.defineProperty(e.prototype, "CLOSING", { get: function (this: any): any { return (e as any).CLOSING; }, enumerable: !0, configurable: !0 }), Object.defineProperty(e.prototype, "CLOSED", { get: function (this: any): any { return (e as any).CLOSED; }, enumerable: !0, configurable: !0 }), Object.defineProperty(e.prototype, "binaryType", { get: function (this: any): any { return this._ws ? this._ws.binaryType : this._binaryType; }, set: function (this: any, e?: any): any { this._binaryType = e, this._ws && (this._ws.binaryType = e); }, enumerable: !0, configurable: !0 }), Object.defineProperty(e.prototype, "retryCount", { get: function (this: any): any { return Math.max(this._retryCount, 0); }, enumerable: !0, configurable: !0 }), Object.defineProperty(e.prototype, "bufferedAmount", { get: function (this: any): any { return this._messageQueue.reduce(function (this: any, e?: any, t?: any): any { return "string" == typeof t ? e += t.length : t instanceof Blob ? e += t.size : e += t.byteLength, e; }, 0) + (this._ws ? this._ws.bufferedAmount : 0); }, enumerable: !0, configurable: !0 }), Object.defineProperty(e.prototype, "extensions", { get: function (this: any): any { return this._ws ? this._ws.extensions : ""; }, enumerable: !0, configurable: !0 }), Object.defineProperty(e.prototype, "protocol", { get: function (this: any): any { return this._ws ? this._ws.protocol : ""; }, enumerable: !0, configurable: !0 }), Object.defineProperty(e.prototype, "readyState", { get: function (this: any): any { return this._ws ? this._ws.readyState : this._options.startClosed ? (e as any).CLOSED : (e as any).CONNECTING; }, enumerable: !0, configurable: !0 }), Object.defineProperty(e.prototype, "url", { get: function (this: any): any { return this._ws ? this._ws.url : ""; }, enumerable: !0, configurable: !0 }), e.prototype.close = function (this: any, e?: any, t?: any): any { void 0 === e && (e = 1e3), this._closeCalled = !0, this._shouldReconnect = !1, this._clearTimeouts(), this._ws ? this._ws.readyState !== this.CLOSED ? this._ws.close(e, t) : this._debug("close: already closed") : this._debug("close enqueued: no ws instance"); }, e.prototype.reconnect = function (this: any, e?: any, t?: any): any { this._shouldReconnect = !0, this._closeCalled = !1, this._retryCount = -1, this._ws && this._ws.readyState !== this.CLOSED ? (this._disconnect(e, t), this._connect()) : this._connect(); }, e.prototype.send = function (this: any, e?: any): any { if (this._ws && this._ws.readyState === this.OPEN)
        this._debug("send", e), this._ws.send(e);
    else {
        var t: any = this._options.maxEnqueuedMessages, n: any = void 0 === t ? u.maxEnqueuedMessages : t;
        this._messageQueue.length < n && (this._debug("enqueue", e), this._messageQueue.push(e));
    } }, e.prototype.addEventListener = function (this: any, e?: any, t?: any): any { this._listeners[e] && this._listeners[e].push(t); }, e.prototype.dispatchEvent = function (this: any, e?: any): any { var t: any, n: any, r: any = this._listeners[e.type]; if (r)
        try {
            for (var i: any = function (this: any, e?: any): any { var t: any = "function" == typeof Symbol && e[Symbol.iterator], n: any = 0; return t ? t.call(e) : { next: function (this: any): any { return e && n >= e.length && (e = void 0), { value: e && e[n++], done: !e }; } }; }(r), o: any = i.next(); !o.done; o = i.next()) {
                var a: any = o.value;
                this._callEventListener(e, a);
            }
        }
        catch (e: any) {
            t = { error: e };
        }
        finally {
            try {
                o && !o.done && (n = i.return) && n.call(i);
            }
            finally {
                if (t)
                    throw t.error;
            }
        } return !0; }, e.prototype.removeEventListener = function (this: any, e?: any, t?: any): any { this._listeners[e] && (this._listeners[e] = this._listeners[e].filter(function (this: any, e?: any): any { return e !== t; })); }, e.prototype._debug = function (this: any): any { for (var e: any = [], t: any = 0; t < arguments.length; t++)
        e[t] = arguments[t]; this._options.debug && console.log.apply(console, (function (this: any): any { for (var e: any = [], t: any = 0; t < arguments.length; t++)
        e = e.concat(i(arguments[t])); return e; } as any)(["RWS>"], e)); }, e.prototype._getNextDelay = function (this: any): any { var e: any = this._options, t: any = e.reconnectionDelayGrowFactor, n: any = void 0 === t ? u.reconnectionDelayGrowFactor : t, r: any = e.minReconnectionDelay, i: any = void 0 === r ? u.minReconnectionDelay : r, o: any = e.maxReconnectionDelay, a: any = void 0 === o ? u.maxReconnectionDelay : o, s: any = 0; return this._retryCount > 0 && (s = i * Math.pow(n, this._retryCount - 1)) > a && (s = a), this._debug("next delay", s), s; }, e.prototype._wait = function (this: any): any { var e: any = this; return new Promise(function (this: any, t?: any): any { setTimeout(t, e._getNextDelay()); }); }, e.prototype._getNextUrl = function (this: any, e?: any): any { if ("string" == typeof e)
        return Promise.resolve(e); if ("function" == typeof e) {
        var t: any = e();
        if ("string" == typeof t)
            return Promise.resolve(t);
        if (t.then)
            return t;
    } throw Error("Invalid URL"); }, e.prototype._connect = function (this: any): any { var e: any = this; if (!this._connectLock && this._shouldReconnect) {
        this._connectLock = !0;
        var t: any = this._options, n: any = t.maxRetries, r: any = void 0 === n ? u.maxRetries : n, i: any = t.connectionTimeout, o: any = void 0 === i ? u.connectionTimeout : i, a: any = t.WebSocket, s: any = void 0 === a ? c() : a;
        if (this._retryCount >= r)
            this._debug("max retries reached", this._retryCount, ">=", r);
        else {
            if (this._retryCount++, this._debug("connect", this._retryCount), this._removeListeners(), void 0 === (l = s) || !l || 2 !== l.CLOSING)
                throw Error("No valid WebSocket class provided");
            var l: any;
            this._wait().then(function (this: any): any { return e._getNextUrl(e._url); }).then(function (this: any, t?: any): any { e._closeCalled || (e._debug("connect", { url: t, protocols: e._protocols }), e._ws = e._protocols ? new s(t, e._protocols) : new s(t), e._ws.binaryType = e._binaryType, e._connectLock = !1, e._addListeners(), e._connectTimeout = setTimeout(function (this: any): any { return e._handleTimeout(); }, o)); });
        }
    } }, e.prototype._handleTimeout = function (this: any): any { this._debug("timeout event"), this._handleError(new a(Error("TIMEOUT"), this)); }, e.prototype._disconnect = function (this: any, e?: any, t?: any): any { if (void 0 === e && (e = 1e3), this._clearTimeouts(), this._ws) {
        this._removeListeners();
        try {
            this._ws.close(e, t), this._handleClose(new s(e, t, this));
        }
        catch (e: any) { }
    } }, e.prototype._acceptOpen = function (this: any): any { this._debug("accept open"), this._retryCount = 0; }, e.prototype._callEventListener = function (this: any, e?: any, t?: any): any { "handleEvent" in t ? t.handleEvent(e) : t(e); }, e.prototype._removeListeners = function (this: any): any { this._ws && (this._debug("removeListeners"), this._ws.removeEventListener("open", this._handleOpen), this._ws.removeEventListener("close", this._handleClose), this._ws.removeEventListener("message", this._handleMessage), this._ws.removeEventListener("error", this._handleError)); }, e.prototype._addListeners = function (this: any): any { this._ws && (this._debug("addListeners"), this._ws.addEventListener("open", this._handleOpen), this._ws.addEventListener("close", this._handleClose), this._ws.addEventListener("message", this._handleMessage), this._ws.addEventListener("error", this._handleError)); }, e.prototype._clearTimeouts = function (this: any): any { clearTimeout(this._connectTimeout), clearTimeout(this._uptimeTimeout); }, e; }();
    initialExports.A = l;
    return state.value;
}
