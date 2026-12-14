
const contexts: any = new WeakMap();
export function installFetch(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).exports;
    const state: any = { exports: {} };
    contexts.set(context, state);
    var e: any = "undefined" != typeof globalThis && globalThis || "undefined" != typeof self && self || void 0 !== e && e, t: any = "URLSearchParams" in e, n: any = "Symbol" in e && "iterator" in Symbol, r: any = "FileReader" in e && "Blob" in e && function (this: any): any { try {
        return new Blob, !0;
    }
    catch (e: any) {
        return !1;
    } }(), i: any = "FormData" in e, o: any = "ArrayBuffer" in e;
    if (o)
        var a: any = ["[object Int8Array]", "[object Uint8Array]", "[object Uint8ClampedArray]", "[object Int16Array]", "[object Uint16Array]", "[object Int32Array]", "[object Uint32Array]", "[object Float32Array]", "[object Float64Array]"], s: any = ArrayBuffer.isView || function (this: any, e?: any): any { return e && a.indexOf(Object.prototype.toString.call(e)) > -1; };
    function c(this: any, e?: any): any { if ("string" != typeof e && (e = String(e)), /[^a-z0-9\-#$%&'*+.^_`|~!]/i.test(e) || "" === e)
        throw new TypeError('Invalid character in header field name: "' + e + '"'); return e.toLowerCase(); }
    function u(this: any, e?: any): any { return "string" != typeof e && (e = String(e)), e; }
    function l(this: any, e?: any): any { var t: any = { next: function (this: any): any { var t: any = e.shift(); return { done: void 0 === t, value: t }; } }; return n && (t[Symbol.iterator] = function (this: any): any { return t; }), t; }
    function f(this: any, e?: any): any { this.map = {}, (e as any) instanceof f ? e.forEach(function (this: any, e?: any, t?: any): any { this.append(t, e); }, this) : Array.isArray(e) ? e.forEach(function (this: any, e?: any): any { this.append(e[0], e[1]); }, this) : e && Object.getOwnPropertyNames(e).forEach(function (this: any, t?: any): any { this.append(t, e[t]); }, this); }
    function d(this: any, e?: any): any { if (e.bodyUsed)
        return Promise.reject(new TypeError("Already read")); e.bodyUsed = !0; }
    function h(this: any, e?: any): any { return new Promise(function (this: any, t?: any, n?: any): any { e.onload = function (this: any): any { t(e.result); }, e.onerror = function (this: any): any { n(e.error); }; }); }
    function p(this: any, e?: any): any { var t: any = new FileReader, n: any = h(t); return t.readAsArrayBuffer(e), n; }
    function v(this: any, e?: any): any { if (e.slice)
        return e.slice(0); var t: any = new Uint8Array(e.byteLength); return t.set(new Uint8Array(e)), t.buffer; }
    function m(this: any): any { return this.bodyUsed = !1, this._initBody = function (this: any, e?: any): any { var n: any; this.bodyUsed = this.bodyUsed, this._bodyInit = e, e ? "string" == typeof e ? this._bodyText = e : r && Blob.prototype.isPrototypeOf(e) ? this._bodyBlob = e : i && FormData.prototype.isPrototypeOf(e) ? this._bodyFormData = e : t && URLSearchParams.prototype.isPrototypeOf(e) ? this._bodyText = e.toString() : o && r && (n = e) && DataView.prototype.isPrototypeOf(n) ? (this._bodyArrayBuffer = v(e.buffer), this._bodyInit = new Blob([this._bodyArrayBuffer])) : o && (ArrayBuffer.prototype.isPrototypeOf(e) || s(e)) ? this._bodyArrayBuffer = v(e) : this._bodyText = e = Object.prototype.toString.call(e) : this._bodyText = "", this.headers.get("content-type") || ("string" == typeof e ? this.headers.set("content-type", "text/plain;charset=UTF-8") : this._bodyBlob && this._bodyBlob.type ? this.headers.set("content-type", this._bodyBlob.type) : t && URLSearchParams.prototype.isPrototypeOf(e) && this.headers.set("content-type", "application/x-www-form-urlencoded;charset=UTF-8")); }, r && (this.blob = function (this: any): any { var e: any = d(this); if (e)
        return e; if (this._bodyBlob)
        return Promise.resolve(this._bodyBlob); if (this._bodyArrayBuffer)
        return Promise.resolve(new Blob([this._bodyArrayBuffer])); if (this._bodyFormData)
        throw new Error("could not read FormData body as blob"); return Promise.resolve(new Blob([this._bodyText])); }, this.arrayBuffer = function (this: any): any { return this._bodyArrayBuffer ? d(this) || (ArrayBuffer.isView(this._bodyArrayBuffer) ? Promise.resolve(this._bodyArrayBuffer.buffer.slice(this._bodyArrayBuffer.byteOffset, this._bodyArrayBuffer.byteOffset + this._bodyArrayBuffer.byteLength)) : Promise.resolve(this._bodyArrayBuffer)) : this.blob().then(p); }), this.text = function (this: any): any { var e: any, t: any, n: any, r: any = d(this); if (r)
        return r; if (this._bodyBlob)
        return e = this._bodyBlob, n = h(t = new FileReader), t.readAsText(e), n; if (this._bodyArrayBuffer)
        return Promise.resolve(function (this: any, e?: any): any { for (var t: any = new Uint8Array(e), n: any = new Array(t.length), r: any = 0; r < t.length; r++)
            n[r] = String.fromCharCode(t[r]); return n.join(""); }(this._bodyArrayBuffer)); if (this._bodyFormData)
        throw new Error("could not read FormData body as text"); return Promise.resolve(this._bodyText); }, i && (this.formData = function (this: any): any { return this.text().then(y); }), this.json = function (this: any): any { return this.text().then(JSON.parse); }, this; }
    f.prototype.append = function (this: any, e?: any, t?: any): any { e = c(e), t = u(t); var n: any = this.map[e]; this.map[e] = n ? n + ", " + t : t; }, f.prototype.delete = function (this: any, e?: any): any { delete this.map[c(e)]; }, f.prototype.get = function (this: any, e?: any): any { return e = c(e), this.has(e) ? this.map[e] : null; }, f.prototype.has = function (this: any, e?: any): any { return this.map.hasOwnProperty(c(e)); }, f.prototype.set = function (this: any, e?: any, t?: any): any { this.map[c(e)] = u(t); }, f.prototype.forEach = function (this: any, e?: any, t?: any): any { for (var n in this.map)
        this.map.hasOwnProperty(n) && e.call(t, this.map[n], n, this); }, f.prototype.keys = function (this: any): any { var e: any = []; return this.forEach(function (this: any, t?: any, n?: any): any { e.push(n); }), l(e); }, f.prototype.values = function (this: any): any { var e: any = []; return this.forEach(function (this: any, t?: any): any { e.push(t); }), l(e); }, f.prototype.entries = function (this: any): any { var e: any = []; return this.forEach(function (this: any, t?: any, n?: any): any { e.push([n, t]); }), l(e); }, n && (f.prototype[Symbol.iterator] = f.prototype.entries);
    var g: any = ["DELETE", "GET", "HEAD", "OPTIONS", "POST", "PUT"];
    function b(this: any, e?: any, t?: any): any { if (!((this as any) instanceof b))
        throw new TypeError('Please use the "new" operator, this DOM object constructor cannot be called as a function.'); var n: any, r: any, i: any = (t = t || {}).body; if ((e as any) instanceof b) {
        if (e.bodyUsed)
            throw new TypeError("Already read");
        this.url = e.url, this.credentials = e.credentials, t.headers || (this.headers = new (f as any)(e.headers)), this.method = e.method, this.mode = e.mode, this.signal = e.signal, i || null == e._bodyInit || (i = e._bodyInit, e.bodyUsed = !0);
    }
    else
        this.url = String(e); if (this.credentials = t.credentials || this.credentials || "same-origin", !t.headers && this.headers || (this.headers = new (f as any)(t.headers)), this.method = (r = (n = t.method || this.method || "GET").toUpperCase(), g.indexOf(r) > -1 ? r : n), this.mode = t.mode || this.mode || null, this.signal = t.signal || this.signal, this.referrer = null, ("GET" === this.method || "HEAD" === this.method) && i)
        throw new TypeError("Body not allowed for GET or HEAD requests"); if (this._initBody(i), !("GET" !== this.method && "HEAD" !== this.method || "no-store" !== t.cache && "no-cache" !== t.cache)) {
        var o: any = /([?&])_=[^&]*/;
        o.test(this.url) ? this.url = this.url.replace(o, "$1_=" + (new Date).getTime()) : this.url += (/\?/.test(this.url) ? "&" : "?") + "_=" + (new Date).getTime();
    } }
    function y(this: any, e?: any): any { var t: any = new FormData; return e.trim().split("&").forEach(function (this: any, e?: any): any { if (e) {
        var n: any = e.split("="), r: any = n.shift().replace(/\+/g, " "), i: any = n.join("=").replace(/\+/g, " ");
        t.append(decodeURIComponent(r), decodeURIComponent(i));
    } }), t; }
    function _(this: any, e?: any, t?: any): any { if (!((this as any) instanceof _))
        throw new TypeError('Please use the "new" operator, this DOM object constructor cannot be called as a function.'); t || (t = {}), this.type = "default", this.status = void 0 === t.status ? 200 : t.status, this.ok = this.status >= 200 && this.status < 300, this.statusText = void 0 === t.statusText ? "" : "" + t.statusText, this.headers = new (f as any)(t.headers), this.url = t.url || "", this._initBody(e); }
    b.prototype.clone = function (this: any): any { return new (b as any)(this, { body: this._bodyInit }); }, m.call(b.prototype), m.call(_.prototype), _.prototype.clone = function (this: any): any { return new (_ as any)(this._bodyInit, { status: this.status, statusText: this.statusText, headers: new (f as any)(this.headers), url: this.url }); }, _.error = function (this: any): any { var e: any = new (_ as any)(null, { status: 0, statusText: "" }); return e.type = "error", e; };
    var w: any = [301, 302, 303, 307, 308];
    _.redirect = function (this: any, e?: any, t?: any): any { if (-1 === w.indexOf(t))
        throw new RangeError("Invalid status code"); return new (_ as any)(null, { status: t, headers: { location: e } }); };
    var A: any = e.DOMException;
    try {
        new (A as any);
    }
    catch (e: any) {
        (A = function (this: any, e?: any, t?: any): any { this.message = e, this.name = t; var n: any = Error(e); this.stack = n.stack; }).prototype = Object.create(Error.prototype), A.prototype.constructor = A;
    }
    function k(this: any, t?: any, n?: any): any { return new Promise(function (this: any, i?: any, a?: any): any { var s: any = new (b as any)(t, n); if (s.signal && s.signal.aborted)
        return a(new (A as any)("Aborted", "AbortError")); var c: any = new XMLHttpRequest; function l(this: any): any { c.abort(); } c.onload = function (this: any): any { var e: any, t: any, n: any = { status: c.status, statusText: c.statusText, headers: (e = c.getAllResponseHeaders() || "", t = new (f as any), e.replace(/\r?\n[\t ]+/g, " ").split("\r").map(function (this: any, e?: any): any { return 0 === e.indexOf("\n") ? e.substr(1, e.length) : e; }).forEach(function (this: any, e?: any): any { var n: any = e.split(":"), r: any = n.shift().trim(); if (r) {
            var i: any = n.join(":").trim();
            t.append(r, i);
        } }), t) }; n.url = "responseURL" in c ? c.responseURL : n.headers.get("X-Request-URL"); var r: any = "response" in c ? c.response : c.responseText; setTimeout(function (this: any): any { i(new (_ as any)(r, n)); }, 0); }, c.onerror = function (this: any): any { setTimeout(function (this: any): any { a(new TypeError("Network request failed")); }, 0); }, c.ontimeout = function (this: any): any { setTimeout(function (this: any): any { a(new TypeError("Network request failed")); }, 0); }, c.onabort = function (this: any): any { setTimeout(function (this: any): any { a(new (A as any)("Aborted", "AbortError")); }, 0); }, c.open(s.method, function (this: any, t?: any): any { try {
        return "" === t && e.location.href ? e.location.href : t;
    }
    catch (e: any) {
        return t;
    } }(s.url), !0), "include" === s.credentials ? c.withCredentials = !0 : "omit" === s.credentials && (c.withCredentials = !1), "responseType" in c && (r ? c.responseType = "blob" : o && s.headers.get("Content-Type") && -1 !== s.headers.get("Content-Type").indexOf("application/octet-stream") && (c.responseType = "arraybuffer")), !n || "object" != typeof n.headers || n.headers instanceof f ? s.headers.forEach(function (this: any, e?: any, t?: any): any { c.setRequestHeader(t, e); }) : Object.getOwnPropertyNames(n.headers).forEach(function (this: any, e?: any): any { c.setRequestHeader(e, u(n.headers[e])); }), s.signal && (s.signal.addEventListener("abort", l), c.onreadystatechange = function (this: any): any { 4 === c.readyState && s.signal.removeEventListener("abort", l); }), c.send(void 0 === s._bodyInit ? null : s._bodyInit); }); }
    k.polyfill = !0, e.fetch || (e.fetch = k, e.Headers = f, e.Request = b, e.Response = _);
    return state.exports;
}
