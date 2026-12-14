
const contexts: any = new WeakMap();
export function installURLPolyfill(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    
    !function (this: any, e?: any): any { var t: any = function (this: any): any { try {
    return !!Symbol.iterator;
}
catch (e: any) {
    return !1;
} }(), n: any = function (this: any, e?: any): any { var n: any = { next: function (this: any): any { var t: any = e.shift(); return { done: void 0 === t, value: t }; } }; return t && (n[Symbol.iterator] = function (this: any): any { return n; }), n; }, r: any = function (this: any, e?: any): any { return encodeURIComponent(e).replace(/%20/g, "+"); }, i: any = function (this: any, e?: any): any { return decodeURIComponent(String(e).replace(/\+/g, " ")); }; (function (this: any): any { try {
    var t: any = e.URLSearchParams;
    return "a=1" === new t("?a=1").toString() && "function" == typeof t.prototype.set && "function" == typeof t.prototype.entries;
}
catch (e: any) {
    return !1;
} })() || function (this: any): any { var i: any = function (this: any, e?: any): any { Object.defineProperty(this, "_entries", { writable: !0, value: {} }); var t: any = typeof e; if ("undefined" === t)
    {}
else if ("string" === t)
    "" !== e && this._fromString(e);
else if (e instanceof i) {
    var n: any = this;
    e.forEach(function (this: any, e?: any, t?: any): any { n.append(t, e); });
}
else {
    if (null === e || "object" !== t)
        throw new TypeError("Unsupported input's type for URLSearchParams");
    if ("[object Array]" === Object.prototype.toString.call(e))
        for (var r: any = 0; r < e.length; r++) {
            var o: any = e[r];
            if ("[object Array]" !== Object.prototype.toString.call(o) && 2 === o.length)
                throw new TypeError("Expected [string, any] as entry at index " + r + " of URLSearchParams's input");
            this.append(o[0], o[1]);
        }
    else
        for (var a in e)
            e.hasOwnProperty(a) && this.append(a, e[a]);
} }, o: any = i.prototype; o.append = function (this: any, e?: any, t?: any): any { e in this._entries ? this._entries[e].push(String(t)) : this._entries[e] = [String(t)]; }, o.delete = function (this: any, e?: any): any { delete this._entries[e]; }, o.get = function (this: any, e?: any): any { return e in this._entries ? this._entries[e][0] : null; }, o.getAll = function (this: any, e?: any): any { return e in this._entries ? this._entries[e].slice(0) : []; }, o.has = function (this: any, e?: any): any { return e in this._entries; }, o.set = function (this: any, e?: any, t?: any): any { this._entries[e] = [String(t)]; }, o.forEach = function (this: any, e?: any, t?: any): any { var n: any; for (var r in this._entries)
    if (this._entries.hasOwnProperty(r)) {
        n = this._entries[r];
        for (var i: any = 0; i < n.length; i++)
            e.call(t, n[i], r, this);
    } }, o.keys = function (this: any): any { var e: any = []; return this.forEach(function (this: any, t?: any, n?: any): any { e.push(n); }), n(e); }, o.values = function (this: any): any { var e: any = []; return this.forEach(function (this: any, t?: any): any { e.push(t); }), n(e); }, o.entries = function (this: any): any { var e: any = []; return this.forEach(function (this: any, t?: any, n?: any): any { e.push([n, t]); }), n(e); }, t && (o[Symbol.iterator] = o.entries), o.toString = function (this: any): any { var e: any = []; return this.forEach(function (this: any, t?: any, n?: any): any { e.push(r(n) + "=" + r(t)); }), e.join("&"); }, e.URLSearchParams = i; }(); var o: any = e.URLSearchParams.prototype; "function" != typeof o.sort && (o.sort = function (this: any): any { var e: any = this, t: any = []; this.forEach(function (this: any, n?: any, r?: any): any { t.push([r, n]), e._entries || e.delete(r); }), t.sort(function (this: any, e?: any, t?: any): any { return e[0] < t[0] ? -1 : e[0] > t[0] ? 1 : 0; }), e._entries && (e._entries = {}); for (var n: any = 0; n < t.length; n++)
    this.append(t[n][0], t[n][1]); }), "function" != typeof o._fromString && Object.defineProperty(o, "_fromString", { enumerable: !1, configurable: !1, writable: !1, value: function (this: any, e?: any): any { if (this._entries)
        this._entries = {};
    else {
        var t: any = [];
        this.forEach(function (this: any, e?: any, n?: any): any { t.push(n); });
        for (var n: any = 0; n < t.length; n++)
            this.delete(t[n]);
    } var r: any, o: any = (e = e.replace(/^\?/, "")).split("&"); for (n = 0; n < o.length; n++)
        r = o[n].split("="), this.append(i(r[0]), r.length > 1 ? i(r[1]) : ""); } }); }(void 0 !== context.globalObject ? context.globalObject : "undefined" != typeof window ? window : "undefined" != typeof self ? self : this); (function (this: any, e?: any): any { if (function (this: any): any { try {
    var t: any = new e.URL("b", "http://a");
    return t.pathname = "c d", "http://a/c%20d" === t.href && t.searchParams;
}
catch (e: any) {
    return !1;
} }() || function (this: any): any { var t: any = e.URL, n: any = function (this: any, t?: any, n?: any): any { "string" != typeof t && (t = String(t)), n && "string" != typeof n && (n = String(n)); var r: any, i: any = document; if (n && (void 0 === e.location || n !== e.location.href)) {
    n = n.toLowerCase(), (r = (i = document.implementation.createHTMLDocument("")).createElement("base")).href = n, i.head.appendChild(r);
    try {
        if (0 !== r.href.indexOf(n))
            throw new Error(r.href);
    }
    catch (e: any) {
        throw new Error("URL unable to set base " + n + " due to " + e);
    }
} var o: any = i.createElement("a"); o.href = t, r && (i.body.appendChild(o), o.href = o.href); var a: any = i.createElement("input"); if (a.type = "url", a.value = t, ":" === o.protocol || !/:/.test(o.href) || !a.checkValidity() && !n)
    throw new TypeError("Invalid URL"); Object.defineProperty(this, "_anchorElement", { value: o }); var s: any = new e.URLSearchParams(this.search), c: any = !0, u: any = !0, l: any = this; ["append", "delete", "set"].forEach(function (this: any, e?: any): any { var t: any = s[e]; s[e] = function (this: any): any { t.apply(s, arguments), c && (u = !1, l.search = s.toString(), u = !0); }; }), Object.defineProperty(this, "searchParams", { value: s, enumerable: !0 }); var f: any = void 0; Object.defineProperty(this, "_updateSearchParams", { enumerable: !1, configurable: !1, writable: !1, value: function (this: any): any { this.search !== f && (f = this.search, u && (c = !1, this.searchParams._fromString(this.search), c = !0)); } }); }, r: any = n.prototype; ["hash", "host", "hostname", "port", "protocol"].forEach(function (this: any, e?: any): any { !function (this: any, e?: any): any { Object.defineProperty(r, e, { get: function (this: any): any { return this._anchorElement[e]; }, set: function (this: any, t?: any): any { this._anchorElement[e] = t; }, enumerable: !0 }); }(e); }), Object.defineProperty(r, "search", { get: function (this: any): any { return this._anchorElement.search; }, set: function (this: any, e?: any): any { this._anchorElement.search = e, this._updateSearchParams(); }, enumerable: !0 }), Object.defineProperties(r, { toString: { get: function (this: any): any { var e: any = this; return function (this: any): any { return e.href; }; } }, href: { get: function (this: any): any { return this._anchorElement.href.replace(/\?$/, ""); }, set: function (this: any, e?: any): any { this._anchorElement.href = e, this._updateSearchParams(); }, enumerable: !0 }, pathname: { get: function (this: any): any { return this._anchorElement.pathname.replace(/(^\/?)/, "/"); }, set: function (this: any, e?: any): any { this._anchorElement.pathname = e; }, enumerable: !0 }, origin: { get: function (this: any): any { var e: any = ({ "http:": 80, "https:": 443, "ftp:": 21 } as Record<string, number>)[this._anchorElement.protocol], t: any = this._anchorElement.port != e && "" !== this._anchorElement.port; return this._anchorElement.protocol + "//" + this._anchorElement.hostname + (t ? ":" + this._anchorElement.port : ""); }, enumerable: !0 }, password: { get: function (this: any): any { return ""; }, set: function (this: any, e?: any): any { }, enumerable: !0 }, username: { get: function (this: any): any { return ""; }, set: function (this: any, e?: any): any { }, enumerable: !0 } }), n.createObjectURL = function (this: any, e?: any): any { return t.createObjectURL.apply(t, arguments); }, n.revokeObjectURL = function (this: any, e?: any): any { return t.revokeObjectURL.apply(t, arguments); }, e.URL = n; }(), void 0 !== e.location && !("origin" in e.location)) {
    var t: any = function (this: any): any { return e.location.protocol + "//" + e.location.hostname + (e.location.port ? ":" + e.location.port : ""); };
    try {
        Object.defineProperty(e.location, "origin", { get: t, enumerable: !0 });
    }
    catch (n: any) {
        setInterval(function (this: any): any { e.location.origin = t(); }, 100);
    }
} }(void 0 !== context.globalObject ? context.globalObject : "undefined" != typeof window ? window : "undefined" != typeof self ? self : state.value));
    return state.value;
}
