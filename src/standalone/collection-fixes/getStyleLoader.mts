// Explicit lazy initialization. Importing this module does not touch browser state.
const contexts: any = new WeakMap();
export function getStyleLoader(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    var r: any, i: any = function (this: any): any { var e: any = {}; return function (this: any, t?: any): any { if (void 0 === e[t]) {
        var n: any = document.querySelector(t);
        if (window.HTMLIFrameElement && n instanceof window.HTMLIFrameElement)
            try {
                n = n.contentDocument!.head;
            }
            catch (e: any) {
                n = null;
            }
        e[t] = n;
    } return e[t]; }; }(), o: any = [];
    function a(this: any, e?: any): any { for (var t: any = -1, n = 0; n < o.length; n++)
        if (o[n].identifier === e) {
            t = n;
            break;
        } return t; }
    function s(this: any, e?: any, t?: any): any { for (var n: any = {}, r: any = [], i = 0; i < e.length; i++) {
        var s: any = e[i], c: any = t.base ? s[0] + t.base : s[0], u: any = n[c] || 0, l: any = "".concat(c, " ").concat(u);
        n[c] = u + 1;
        var f: any = a(l), d: any = { css: s[1], media: s[2], sourceMap: s[3] };
        -1 !== f ? (o[f].references++, o[f].updater(d)) : o.push({ identifier: l, updater: v(d, t), references: 1 }), r.push(l);
    } return r; }
    function c(this: any, e?: any): any { var t: any = document.createElement("style"), r: any = e.attributes || {}; if (void 0 === r.nonce) {
        var o: any = context.nonce;
        o && (r.nonce = o);
    } if (Object.keys(r).forEach(function (this: any, e?: any): any { t.setAttribute(e, r[e]); }), "function" == typeof e.insert)
        e.insert(t);
    else {
        var a: any = i(e.insert || "head");
        if (!a)
            throw new Error("Couldn't find a style target. This probably means that the value for the 'insert' parameter is invalid.");
        a.appendChild(t);
    } return t; }
    var u: any, l: any = (u = [], function (this: any, e?: any, t?: any): any { return u[e] = t, u.filter(Boolean).join("\n"); });
    function f(this: any, e?: any, t?: any, n?: any, r?: any): any { var i: any = n ? "" : r.media ? "@media ".concat(r.media, " {").concat(r.css, "}") : r.css; if (e.styleSheet)
        e.styleSheet.cssText = l(t, i);
    else {
        var o: any = document.createTextNode(i), a: any = e.childNodes;
        a[t] && e.removeChild(a[t]), a.length ? e.insertBefore(o, a[t]) : e.appendChild(o);
    } }
    function d(this: any, e?: any, t?: any, n?: any): any { var r: any = n.css, i: any = n.media, o: any = n.sourceMap; if (i ? e.setAttribute("media", i) : e.removeAttribute("media"), o && "undefined" != typeof btoa && (r += "\n/*# sourceMappingURL=data:application/json;base64,".concat(btoa(unescape(encodeURIComponent(JSON.stringify(o)))), " */")), e.styleSheet)
        e.styleSheet.cssText = r;
    else {
        for (; e.firstChild;)
            e.removeChild(e.firstChild);
        e.appendChild(document.createTextNode(r));
    } }
    var h: any = null, p = 0;
    function v(this: any, e?: any, t?: any): any { var n: any, r: any, i: any; if (t.singleton) {
        var o: any = p++;
        n = h || (h = c(t)), r = f.bind(null, n, o, !1), i = f.bind(null, n, o, !0);
    }
    else
        n = c(t), r = d.bind(null, n, t), i = function (this: any): any { !function (this: any, e?: any): any { if (null === e.parentNode)
            return !1; e.parentNode.removeChild(e); }(n); }; return r(e), function (this: any, t?: any): any { if (t) {
        if (t.css === e.css && t.media === e.media && t.sourceMap === e.sourceMap)
            return;
        r(e = t);
    }
    else
        i(); }; }
    state.value = function (this: any, e?: any, t?: any): any { (t = t || {}).singleton || "boolean" == typeof t.singleton || (t.singleton = (void 0 === r && (r = Boolean(window && document && document.all && !window.atob)), r)); var n: any = s(e = e || [], t); return function (this: any, e?: any): any { if (e = e || [], "[object Array]" === Object.prototype.toString.call(e)) {
        for (var r = 0; r < n.length; r++) {
            var i: any = a(n[r]);
            o[i].references--;
        }
        for (var c: any = s(e, t), u = 0; u < n.length; u++) {
            var l: any = a(n[u]);
            0 === o[l].references && (o[l].updater(), o.splice(l, 1));
        }
        n = c;
    } }; };
    return state.value;
}
