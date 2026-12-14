/** Recovered ad axios runtime; dynamic vendor ABI preserved. */
interface LegacyModule {
    exports: any;
}
type LegacyRequire = (id: number) => any;
declare const process: any;
/** Vendor module 3948. */
export function initializeCookies(e: LegacyModule, t: any, n: LegacyRequire): void {
    "use strict";
    var r: any = n(9516);
    e.exports = r.isStandardBrowserEnv() ? { write: function (this: any, e?: any, t?: any, n?: any, i?: any, o?: any, a?: any): any { var s: any = []; s.push(e + "=" + encodeURIComponent(t)), r.isNumber(n) && s.push("expires=" + (new Date(n) as any).toGMTString()), r.isString(i) && s.push("path=" + i), r.isString(o) && s.push("domain=" + o), !0 === a && s.push("secure"), document.cookie = s.join("; "); }, read: function (this: any, e?: any): any { var t: any = document.cookie.match(new RegExp("(^|;\\s*)(" + e + ")=([^;]*)")); return t ? decodeURIComponent(t[3]) : null; }, remove: function (this: any, e?: any): any { this.write(e, "", Date.now() - 864e5); } } : { write: function (this: any): any { }, read: function (this: any): any { return null; }, remove: function (this: any): any { } };
}
/** Vendor module 4202. */
export function initializeSameOrigin(e: LegacyModule, t: any, n: LegacyRequire): void {
    "use strict";
    var r: any = n(9516);
    e.exports = r.isStandardBrowserEnv() ? function (this: any): any { var e: any, t: any = /(msie|trident)/i.test(navigator.userAgent), n: any = document.createElement("a"); function i(this: any, e?: any): any { var r: any = e; return t && (n.setAttribute("href", r), r = n.href), n.setAttribute("href", r), { href: n.href, protocol: n.protocol ? n.protocol.replace(/:$/, "") : "", host: n.host, search: n.search ? n.search.replace(/^\?/, "") : "", hash: n.hash ? n.hash.replace(/^#/, "") : "", hostname: n.hostname, port: n.port, pathname: "/" === n.pathname.charAt(0) ? n.pathname : "/" + n.pathname }; } return e = i(window.location.href), function (this: any, t?: any): any { var n: any = r.isString(t) ? i(t) : t; return n.protocol === e.protocol && n.host === e.host; }; }() : function (this: any): any { return !0; };
}
/** Vendor module 4490. */
export function initializeDispatchRequest(e: LegacyModule, t: any, n: LegacyRequire): void {
    "use strict";
    var r: any = n(9516), i: any = n(2881), o: any = n(3864), a: any = n(6987);
    function s(this: any, e?: any): any { e.cancelToken && e.cancelToken.throwIfRequested(); }
    e.exports = function (this: any, e?: any): any { return s(e), e.headers = e.headers || {}, e.data = i(e.data, e.headers, e.transformRequest), e.headers = r.merge(e.headers.common || {}, e.headers[e.method] || {}, e.headers), r.forEach(["delete", "get", "head", "post", "put", "patch", "common"], function (this: any, t?: any): any { delete e.headers[t]; }), (e.adapter || a.adapter)(e).then(function (this: any, t?: any): any { return s(e), t.data = i(t.data, t.headers, e.transformResponse), t; }, function (this: any, t?: any): any { return o(t) || (s(e), t && t.response && (t.response.data = i(t.response.data, t.response.headers, e.transformResponse))), Promise.reject(t); }); };
}
/** Vendor module 5155. */
export function initializeAxiosConstructor(e: LegacyModule, t: any, n: LegacyRequire): void {
    "use strict";
    var r: any = n(9516), i: any = n(9106), o: any = n(3471), a: any = n(4490), s: any = n(5343);
    function c(this: any, e?: any): any { this.defaults = e, this.interceptors = { request: new o, response: new o }; }
    c.prototype.request = function (this: any, e?: any): any {
        "string" == typeof e ? (e = arguments[1] || {}).url = arguments[0] : e = e || {}, (e = s(this.defaults, e)).method ? e.method = e.method.toLowerCase() : this.defaults.method ? e.method = this.defaults.method.toLowerCase() : e.method = "get";
        var t: any = [a, void 0], n: any = Promise.resolve(e);
        for (this.interceptors.request.forEach(function (this: any, e?: any): any { t.unshift(e.fulfilled, e.rejected); }), this.interceptors.response.forEach(function (this: any, e?: any): any { t.push(e.fulfilled, e.rejected); }); t.length;)
            n = n.then(t.shift(), t.shift());
        return n;
    }, c.prototype.getUri = function (this: any, e?: any): any { return e = s(this.defaults, e), i(e.url, e.params, e.paramsSerializer).replace(/^\?/, ""); }, r.forEach(["delete", "get", "head", "options"], function (this: any, e?: any): any { c.prototype[e] = function (this: any, t?: any, n?: any): any { return this.request(s(n || {}, { method: e, url: t, data: (n || {}).data })); }; }), r.forEach(["post", "put", "patch"], function (this: any, e?: any): any { c.prototype[e] = function (this: any, t?: any, n?: any, r?: any): any { return this.request(s(r || {}, { method: e, url: t, data: n })); }; }), e.exports = c;
}
/** Vendor module 5592. */
export function initializeXhrAdapter(e: LegacyModule, t: any, n: LegacyRequire): void {
    "use strict";
    var r: any = n(9516), i: any = n(7522), o: any = n(3948), a: any = n(9106), s: any = n(9615), c: any = n(2012), u: any = n(4202), l: any = n(7763);
    e.exports = function (this: any, e?: any): any {
        return new Promise(function (this: any, t?: any, n?: any): any {
            var f: any = e.data, d: any = e.headers;
            r.isFormData(f) && delete d["Content-Type"];
            var h: any = new XMLHttpRequest;
            if (e.auth) {
                var p: any = e.auth.username || "", v: any = e.auth.password ? unescape(encodeURIComponent(e.auth.password)) : "";
                d.Authorization = "Basic " + btoa(p + ":" + v);
            }
            var m: any = s(e.baseURL, e.url);
            if (h.open(e.method.toUpperCase(), a(m, e.params, e.paramsSerializer), !0), h.timeout = e.timeout, h.onreadystatechange = function (this: any): any {
                if (h && 4 === h.readyState && (0 !== h.status || h.responseURL && 0 === h.responseURL.indexOf("file:"))) {
                    var r: any = "getAllResponseHeaders" in h ? c(h.getAllResponseHeaders()) : null, o: any = { data: e.responseType && "text" !== e.responseType ? h.response : h.responseText, status: h.status, statusText: h.statusText, headers: r, config: e, request: h };
                    i(t, n, o), h = null;
                }
            }, h.onabort = function (this: any): any { h && (n(l("Request aborted", e, "ECONNABORTED", h)), h = null); }, h.onerror = function (this: any): any { n(l("Network Error", e, null, h)), h = null; }, h.ontimeout = function (this: any): any { var t: any = "timeout of " + e.timeout + "ms exceeded"; e.timeoutErrorMessage && (t = e.timeoutErrorMessage), n(l(t, e, "ECONNABORTED", h)), h = null; }, r.isStandardBrowserEnv()) {
                var g: any = (e.withCredentials || u(m)) && e.xsrfCookieName ? o.read(e.xsrfCookieName) : void 0;
                g && (d[e.xsrfHeaderName] = g);
            }
            if ("setRequestHeader" in h && r.forEach(d, function (this: any, e?: any, t?: any): any { void 0 === f && "content-type" === t.toLowerCase() ? delete d[t] : h.setRequestHeader(t, e); }), r.isUndefined(e.withCredentials) || (h.withCredentials = !!e.withCredentials), e.responseType)
                try {
                    h.responseType = e.responseType;
                }
                catch (t: any) {
                    if ("json" !== e.responseType)
                        throw t;
                }
            "function" == typeof e.onDownloadProgress && h.addEventListener("progress", e.onDownloadProgress), "function" == typeof e.onUploadProgress && h.upload && h.upload.addEventListener("progress", e.onUploadProgress), e.cancelToken && e.cancelToken.promise.then(function (this: any, e?: any): any { h && (h.abort(), n(e), h = null); }), f || (f = null), h.send(f);
        });
    };
}
/** Vendor module 6987. */
export function initializeAxiosDefaults(e: LegacyModule, t: any, n: LegacyRequire): void {
    "use strict";
    var r: any = n(9516), i: any = n(7018), o: any = { "Content-Type": "application/x-www-form-urlencoded" };
    function a(this: any, e?: any, t?: any): any { !r.isUndefined(e) && r.isUndefined(e["Content-Type"]) && (e["Content-Type"] = t); }
    var s: any, c: any = { adapter: (("undefined" != typeof XMLHttpRequest || "undefined" != typeof process && "[object process]" === Object.prototype.toString.call(process)) && (s = n(5592)), s), transformRequest: [function (this: any, e?: any, t?: any): any { return i(t, "Accept"), i(t, "Content-Type"), r.isFormData(e) || r.isArrayBuffer(e) || r.isBuffer(e) || r.isStream(e) || r.isFile(e) || r.isBlob(e) ? e : r.isArrayBufferView(e) ? e.buffer : r.isURLSearchParams(e) ? (a(t, "application/x-www-form-urlencoded;charset=utf-8"), e.toString()) : r.isObject(e) ? (a(t, "application/json;charset=utf-8"), JSON.stringify(e)) : e; }], transformResponse: [function (this: any, e?: any): any {
                if ("string" == typeof e)
                    try {
                        e = JSON.parse(e);
                    }
                    catch (e: any) { }
                return e;
            }], timeout: 0, xsrfCookieName: "XSRF-TOKEN", xsrfHeaderName: "X-XSRF-TOKEN", maxContentLength: -1, maxBodyLength: -1, validateStatus: function (this: any, e?: any): any { return e >= 200 && e < 300; }, headers: { common: { Accept: "application/json, text/plain, */*" } } };
    r.forEach(["delete", "get", "head"], function (this: any, e?: any): any { c.headers[e] = {}; }), r.forEach(["post", "put", "patch"], function (this: any, e?: any): any { c.headers[e] = r.merge(o); }), e.exports = c;
}
/** Vendor module 8015. */
export function initializeAxiosInstance(e: LegacyModule, t: any, n: LegacyRequire): void {
    "use strict";
    var r: any = n(9516), i: any = n(9012), o: any = n(5155), a: any = n(5343);
    function s(this: any, e?: any): any { var t: any = new o(e), n: any = i(o.prototype.request, t); return r.extend(n, o.prototype, t), r.extend(n, t), n; }
    var c: any = s(n(6987));
    c.Axios = o, c.create = function (this: any, e?: any): any { return s(a(c.defaults, e)); }, c.Cancel = n(1928), c.CancelToken = n(3191), c.isCancel = n(3864), c.all = function (this: any, e?: any): any { return Promise.all(e); }, c.spread = n(7980), c.isAxiosError = n(5019), e.exports = c, e.exports.default = c;
}
/** Vendor module 9516. */
export function initializeAxiosUtilities(e: LegacyModule, t: any, n: LegacyRequire): void {
    "use strict";
    var r: any = n(9012), i: any = Object.prototype.toString;
    function o(this: any, e?: any): any { return "[object Array]" === i.call(e); }
    function a(this: any, e?: any): any { return void 0 === e; }
    function s(this: any, e?: any): any { return null !== e && "object" == typeof e; }
    function c(this: any, e?: any): any {
        if ("[object Object]" !== i.call(e))
            return !1;
        var t: any = Object.getPrototypeOf(e);
        return null === t || t === Object.prototype;
    }
    function u(this: any, e?: any): any { return "[object Function]" === i.call(e); }
    function l(this: any, e?: any, t?: any): any {
        if (null != e)
            if ("object" != typeof e && (e = [e]), o(e))
                for (var n: any = 0, r: any = e.length; n < r; n++)
                    t.call(null, e[n], n, e);
            else
                for (var i in e)
                    Object.prototype.hasOwnProperty.call(e, i) && t.call(null, e[i], i, e);
    }
    e.exports = { isArray: o, isArrayBuffer: function (this: any, e?: any): any { return "[object ArrayBuffer]" === i.call(e); }, isBuffer: function (this: any, e?: any): any { return null !== e && !a(e) && null !== e.constructor && !a(e.constructor) && "function" == typeof e.constructor.isBuffer && e.constructor.isBuffer(e); }, isFormData: function (this: any, e?: any): any { return "undefined" != typeof FormData && e instanceof FormData; }, isArrayBufferView: function (this: any, e?: any): any { return "undefined" != typeof ArrayBuffer && ArrayBuffer.isView ? ArrayBuffer.isView(e) : e && e.buffer && e.buffer instanceof ArrayBuffer; }, isString: function (this: any, e?: any): any { return "string" == typeof e; }, isNumber: function (this: any, e?: any): any { return "number" == typeof e; }, isObject: s, isPlainObject: c, isUndefined: a, isDate: function (this: any, e?: any): any { return "[object Date]" === i.call(e); }, isFile: function (this: any, e?: any): any { return "[object File]" === i.call(e); }, isBlob: function (this: any, e?: any): any { return "[object Blob]" === i.call(e); }, isFunction: u, isStream: function (this: any, e?: any): any { return s(e) && u(e.pipe); }, isURLSearchParams: function (this: any, e?: any): any { return "undefined" != typeof URLSearchParams && e instanceof URLSearchParams; }, isStandardBrowserEnv: function (this: any): any { return ("undefined" == typeof navigator || "ReactNative" !== navigator.product && "NativeScript" !== navigator.product && "NS" !== navigator.product) && "undefined" != typeof window && "undefined" != typeof document; }, forEach: l, merge: function e(this: any): any {
            var t: any = {};
            function n(this: any, n?: any, r?: any): any { c(t[r]) && c(n) ? t[r] = (e as any)(t[r], n) : c(n) ? t[r] = (e as any)({}, n) : o(n) ? t[r] = n.slice() : t[r] = n; }
            for (var r: any = 0, i: any = arguments.length; r < i; r++)
                l(arguments[r], n);
            return t;
        }, extend: function (this: any, e?: any, t?: any, n?: any): any { return l(t, function (this: any, t?: any, i?: any): any { e[i] = n && "function" == typeof t ? r(t, n) : t; }), e; }, trim: function (this: any, e?: any): any { return e.replace(/^\s*/, "").replace(/\s*$/, ""); }, stripBOM: function (this: any, e?: any): any { return 65279 === e.charCodeAt(0) && (e = e.slice(1)), e; } };
}
