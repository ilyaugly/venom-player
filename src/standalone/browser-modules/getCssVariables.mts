declare const XDomainRequest: new () => any;
// Explicit lazy initialization. Importing this module does not touch browser state.
const contexts: any = new WeakMap();
export function getCssVariables(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    let n: any = function (this: any): any { return n = Object.assign || function (this: any, e?: any): any { for (var t: any = 1; t < arguments.length; t++) {
        var n: any = arguments[t];
        for (var r in n)
            Object.prototype.hasOwnProperty.call(n, r) && (e[r] = n[r]);
    } return e; }, n.apply(this, arguments); };
    function r(this: any, e?: any, t?: any): any { (null == t || t > e.length) && (t = e.length); for (var n: any = 0, r: any = new Array(t); n < t; n++)
        r[n] = e[n]; return r; }
    function i(this: any, e?: any): any { var t: any = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : {}, n: any = { mimeType: t.mimeType || null, onBeforeSend: t.onBeforeSend || Function.prototype, onSuccess: t.onSuccess || Function.prototype, onError: t.onError || Function.prototype, onComplete: t.onComplete || Function.prototype }, r: any = Array.isArray(e) ? e : [e], i: any = Array.apply(null, Array(r.length)).map(function (this: any, e?: any): any { return null; }); function o(this: any): any { return !("<" === (arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : "").trim().charAt(0)); } function a(this: any, e?: any, t?: any): any { n.onError(e, r[t], t); } function s(this: any, e?: any, t?: any): any { var o: any = n.onSuccess(e, r[t], t); e = !1 === o ? "" : o || e, i[t] = e, -1 === i.indexOf(null) && n.onComplete(i); } var c: any = document.createElement("a"); r.forEach(function (this: any, e?: any, t?: any): any { if (c.setAttribute("href", e), c.href = String(c.href), Boolean(document.all && !window.atob) && c.host.split(":")[0] !== location.host.split(":")[0])
        if (c.protocol === location.protocol) {
            var r: any = new XDomainRequest;
            r.open("GET", e), r.timeout = 0, r.onprogress = Function.prototype, r.ontimeout = Function.prototype, r.onload = function (this: any): any { (o as any)(r.responseText) ? s(r.responseText, t) : a(r, t); }, r.onerror = function (this: any, e?: any): any { a(r, t); }, setTimeout(function (this: any): any { r.send(); }, 0);
        }
        else
            console.warn("Internet Explorer 9 Cross-Origin (CORS) requests must use the same protocol (".concat(e, ")")), a(null, t);
    else {
        var i: any = new XMLHttpRequest;
        i.open("GET", e), n.mimeType && i.overrideMimeType && i.overrideMimeType(n.mimeType), n.onBeforeSend(i, e, t), i.onreadystatechange = function (this: any): any { 4 === i.readyState && (200 === i.status && (o as any)(i.responseText) ? s(i.responseText, t) : a(i, t)); }, i.send();
    } }); }
    function o(this: any, e?: any): any { var t: any = /\/\*[\s\S]+?\*\//g, n: any = /(?:@import\s*)(?:url\(\s*)?(?:['"])([^'"]*)(?:['"])(?:\s*\))?(?:[^;]*;)/g, r: any = { rootElement: e.rootElement || document, include: e.include || 'style,link[rel="stylesheet"]', exclude: e.exclude || null, filter: e.filter || null, skipDisabled: !1 !== e.skipDisabled, useCSSOM: e.useCSSOM || !1, onBeforeSend: e.onBeforeSend || Function.prototype, onSuccess: e.onSuccess || Function.prototype, onError: e.onError || Function.prototype, onComplete: e.onComplete || Function.prototype }, o: any = Array.apply(null, r.rootElement.querySelectorAll(r.include)).filter(function (this: any, e?: any): any { return t = e, n = r.exclude, !(t.matches || t.matchesSelector || t.webkitMatchesSelector || t.mozMatchesSelector || t.msMatchesSelector || t.oMatchesSelector).call(t, n); var t: any, n: any; }), s: any = Array.apply(null, Array(o.length)).map(function (this: any, e?: any): any { return null; }); function c(this: any): any { if (-1 === s.indexOf(null)) {
        var e: any = s.join("");
        r.onComplete(e, s, o);
    } } function u(this: any, e?: any, t?: any, n?: any, i?: any): any { var o: any = r.onSuccess(e, n, i); f(e = void 0 !== o && !1 === Boolean(o) ? "" : o || e, n, i, function (this: any, e?: any, i?: any): any { null === s[t] && (i.forEach(function (this: any, e?: any): any { return r.onError(e.xhr, n, e.url); }), !r.filter || r.filter.test(e) ? s[t] = e : s[t] = "", c()); }); } function l(this: any, e?: any, r?: any): any { var i: any = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : [], o: any = {}; return o.rules = (e.replace(t, "").match(n) || []).filter(function (this: any, e?: any): any { return -1 === i.indexOf(e); }), o.urls = o.rules.map(function (this: any, e?: any): any { return e.replace(n, "$1"); }), o.absoluteUrls = o.urls.map(function (this: any, e?: any): any { return a(e, r); }), o.absoluteRules = o.rules.map(function (this: any, e?: any, t?: any): any { var n: any = o.urls[t], i: any = a(o.absoluteUrls[t], r); return e.replace(n, i); }), o; } function f(this: any, e?: any, t?: any, n?: any, o?: any): any { var a: any = arguments.length > 4 && void 0 !== arguments[4] ? arguments[4] : [], s: any = arguments.length > 5 && void 0 !== arguments[5] ? arguments[5] : [], c: any = (l as any)(e, n, s); c.rules.length ? (i as any)(c.absoluteUrls, { onBeforeSend: function (this: any, e?: any, n?: any, i?: any): any { r.onBeforeSend(e, t, n); }, onSuccess: function (this: any, e?: any, n?: any, i?: any): any { var o: any = r.onSuccess(e, t, n), a: any = (l as any)(e = !1 === o ? "" : o || e, n, s); return a.rules.forEach(function (this: any, t?: any, n?: any): any { e = e.replace(t, a.absoluteRules[n]); }), e; }, onError: function (this: any, r?: any, i?: any, u?: any): any { a.push({ xhr: r, url: i }), s.push(c.rules[u]), (f as any)(e, t, n, o, a, s); }, onComplete: function (this: any, r?: any): any { r.forEach(function (this: any, t?: any, n?: any): any { e = e.replace(c.rules[n], t); }), (f as any)(e, t, n, o, a, s); } }) : o(e, a); } o.length ? o.forEach(function (this: any, e?: any, t?: any): any { var n: any = e.getAttribute("href"), o: any = e.getAttribute("rel"), l: any = "LINK" === e.nodeName && n && o && -1 !== o.toLowerCase().indexOf("stylesheet"), f: any = !1 !== r.skipDisabled && e.disabled, d: any = "STYLE" === e.nodeName; if (l && !f)
        (i as any)(n, { mimeType: "text/css", onBeforeSend: function (this: any, t?: any, n?: any, i?: any): any { r.onBeforeSend(t, e, n); }, onSuccess: function (this: any, r?: any, i?: any, o?: any): any { var s: any = a(n); u(r, t, e, s); }, onError: function (this: any, n?: any, i?: any, o?: any): any { s[t] = "", r.onError(n, e, i), c(); } });
    else if (d && !f) {
        var h: any = e.textContent;
        r.useCSSOM && (h = Array.apply(null, e.sheet.cssRules).map(function (this: any, e?: any): any { return e.cssText; }).join("")), u(h, t, e, location.href);
    }
    else
        s[t] = "", c(); }) : r.onComplete("", []); }
    function a(this: any, e?: any, t?: any): any { var n: any = document.implementation.createHTMLDocument(""), r: any = n.createElement("base"), i: any = n.createElement("a"); return n.head.appendChild(r), n.body.appendChild(i), r.href = t || document.baseURI || (document.querySelector("base") || {}).href || location.href, i.href = e, i.href; }
    var s: any = c;
    function c(this: any, e?: any, t?: any, n?: any): any { e instanceof RegExp && (e = u(e, n)), t instanceof RegExp && (t = u(t, n)); var r: any = l(e, t, n); return r && { start: r[0], end: r[1], pre: n.slice(0, r[0]), body: n.slice(r[0] + e.length, r[1]), post: n.slice(r[1] + t.length) }; }
    function u(this: any, e?: any, t?: any): any { var n: any = t.match(e); return n ? n[0] : null; }
    function l(this: any, e?: any, t?: any, n?: any): any { var r: any, i: any, o: any, a: any, s: any, c: any = n.indexOf(e), u: any = n.indexOf(t, c + 1), l: any = c; if (c >= 0 && u > 0) {
        for (r = [], o = n.length; l >= 0 && !s;)
            l == c ? (r.push(l), c = n.indexOf(e, l + 1)) : 1 == r.length ? s = [r.pop(), u] : ((i = r.pop()) < o && (o = i, a = u), u = n.indexOf(t, l + 1)), l = c < u && c >= 0 ? c : u;
        r.length && (s = [o, a]);
    } return s; }
    function f(this: any, e?: any): any { var t: any = n({}, { preserveStatic: !0, removeComments: !1 }, arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : {}); function r(this: any, e?: any): any { throw new Error("CSS parse error: ".concat(e)); } function i(this: any, t?: any): any { var n: any = t.exec(e); if (n)
        return e = e.slice(n[0].length), n; } function o(this: any): any { return i(/^{\s*/); } function a(this: any): any { return i(/^}/); } function c(this: any): any { i(/^\s*/); } function u(this: any): any { if (c(), "/" === e[0] && "*" === e[1]) {
        for (var t: any = 2; e[t] && ("*" !== e[t] || "/" !== e[t + 1]);)
            t++;
        if (!e[t])
            return r("end of comment is missing");
        var n: any = e.slice(2, t);
        return e = e.slice(t + 2), { type: "comment", comment: n };
    } } function l(this: any): any { for (var e: any, n: any = []; e = u();)
        n.push(e); return t.removeComments ? [] : n; } function f(this: any): any { for (c(); "}" === e[0];)
        r("extra closing bracket"); var t: any = i(/^(("(?:\\"|[^"])*"|'(?:\\'|[^'])*'|[^{])+)/); if (t)
        return t[0].trim().replace(/\/\*([^*]|[\r\n]|(\*+([^*/]|[\r\n])))*\*\/+/g, "").replace(/"(?:\\"|[^"])*"|'(?:\\'|[^'])*'/g, function (this: any, e?: any): any { return e.replace(/,/g, "‌"); }).split(/\s*(?![^(]*\)),\s*/).map(function (this: any, e?: any): any { return e.replace(/\u200C/g, ","); }); } function d(this: any): any { if ("@" === e[0])
        return v(); i(/^([;\s]*)+/); var t: any = /\/\*[^*]*\*+([^/*][^*]*\*+)*\//g, n: any = i(/^(\*?[-#/*\\\w]+(\[[0-9a-z_-]+\])?)\s*/); if (n) {
        if (n = n[0].trim(), !i(/^:\s*/))
            return r("property missing ':'");
        var o: any = i(/^((?:\/\*.*?\*\/|'(?:\\'|.)*?'|"(?:\\"|.)*?"|\((\s*'(?:\\'|.)*?'|"(?:\\"|.)*?"|[^)]*?)\s*\)|[^};])+)/), a: any = { type: "declaration", property: n.replace(t, ""), value: o ? o[0].replace(t, "").trim() : "" };
        return i(/^[;\s]*/), a;
    } } function h(this: any): any { if (!o())
        return r("missing '{'"); for (var e: any, t: any = l(); e = d();)
        t.push(e), t = t.concat(l()); return a() ? t : r("missing '}'"); } function p(this: any): any { c(); for (var e: any, t: any = []; e = i(/^((\d+\.\d+|\.\d+|\d+)%?|[a-z]+)\s*/);)
        t.push(e[1]), i(/^,\s*/); if (t.length)
        return { type: "keyframe", values: t, declarations: h() }; } function v(this: any): any { if (c(), "@" === e[0]) {
        var n: any = function (this: any): any { var e: any = i(/^@(import|charset|namespace)\s*([^;]+);/); if (e)
            return { type: e[1], name: e[2].trim() }; }() || function (this: any): any { if (i(/^@font-face\s*/))
            return { type: "font-face", declarations: h() }; }() || function (this: any): any { var e: any = i(/^@media([^{]+)*/); if (e)
            return { type: "media", media: (e[1] || "").trim(), rules: g() }; }() || function (this: any): any { var e: any = i(/^@([-\w]+)?keyframes\s*/); if (e) {
            var t: any = e[1];
            if (!(e = i(/^([-\w]+)\s*/)))
                return r("@keyframes missing name");
            var n: any, s: any = e[1];
            if (!o())
                return r("@keyframes missing '{'");
            for (var c: any = l(); n = p();)
                c.push(n), c = c.concat(l());
            return a() ? { type: "keyframes", name: s, vendor: t, keyframes: c } : r("@keyframes missing '}'");
        } }() || function (this: any): any { var e: any = i(/^@supports *([^{]+)/); if (e)
            return { type: "supports", supports: e[1].trim(), rules: g() }; }() || function (this: any): any { var e: any = i(/^@([-\w]+)?document *([^{]+)/); if (e)
            return { type: "document", document: e[2].trim(), vendor: e[1] ? e[1].trim() : null, rules: g() }; }() || function (this: any): any { var e: any = i(/^@custom-media\s+(--[^\s]+)\s*([^{;]+);/); if (e)
            return { type: "custom-media", name: e[1].trim(), media: e[2].trim() }; }() || function (this: any): any { if (i(/^@host\s*/))
            return { type: "host", rules: g() }; }() || function (this: any): any { if (i(/^@page */))
            return { type: "page", selectors: f() || [], declarations: h() }; }() || function (this: any): any { var e: any = i(/@(top|bottom|left|right)-(left|center|right|top|middle|bottom)-?(corner)?\s*/); if (e)
            return { type: "page-margin-box", name: "".concat(e[1], "-").concat(e[2]) + (e[3] ? "-".concat(e[3]) : ""), declarations: h() }; }();
        if (n && !t.preserveStatic) {
            return (n.declarations ? n.declarations.some(function (this: any, e?: any): any { return /var\(/.test(e.value); }) : (n.keyframes || n.rules || []).some(function (this: any, e?: any): any { return (e.declarations || []).some(function (this: any, e?: any): any { return /var\(/.test(e.value); }); })) ? n : {};
        }
        return n;
    } } function m(this: any): any { if (!t.preserveStatic) {
        var n: any = s("{", "}", e);
        if (n) {
            var i: any = /:(?:root|host)(?![.:#(])/.test(n.pre) && /--\S*\s*:/.test(n.body), o: any = /var\(/.test(n.body);
            if (!i && !o)
                return e = e.slice(n.end + 1), {};
        }
    } var a: any = f() || [], c: any = t.preserveStatic ? h() : h().filter(function (this: any, e?: any): any { var t: any = a.some(function (this: any, e?: any): any { return /:(?:root|host)(?![.:#(])/.test(e); }) && /^--\S/.test(e.property), n: any = /var\(/.test(e.value); return t || n; }); return a.length || r("selector missing"), { type: "rule", selectors: a, declarations: c }; } function g(this: any, t?: any): any { if (!t && !o())
        return r("missing '{'"); for (var n: any, i: any = l(); e.length && (t || "}" !== e[0]) && (n = v() || m());)
        n.type && i.push(n), i = i.concat(l()); return t || a() ? i : r("missing '}'"); } return { type: "stylesheet", stylesheet: { rules: g(!0), errors: [] } }; }
    function d(this: any, e?: any): any { var t: any = n({}, { parseHost: !1, store: {}, onWarning: function (this: any): any { } }, arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : {}), r: any = new RegExp(":".concat(t.parseHost ? "host" : "root", "$")); return "string" == typeof e && (e = (f as any)(e, t)), e.stylesheet.rules.forEach(function (this: any, e?: any): any { "rule" === e.type && e.selectors.some(function (this: any, e?: any): any { return r.test(e); }) && e.declarations.forEach(function (this: any, e?: any, n?: any): any { var r: any = e.property, i: any = e.value; r && 0 === r.indexOf("--") && (t.store[r] = i); }); }), t.store; }
    function h(this: any, e?: any): any { var t: any = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : "", n: any = arguments.length > 2 ? arguments[2] : void 0, r: any = { charset: function (this: any, e?: any): any { return "@charset " + e.name + ";"; }, comment: function (this: any, e?: any): any { return 0 === e.comment.indexOf("__CSSVARSPONYFILL") ? "/*" + e.comment + "*/" : ""; }, "custom-media": function (this: any, e?: any): any { return "@custom-media " + e.name + " " + e.media + ";"; }, declaration: function (this: any, e?: any): any { return e.property + ":" + e.value + ";"; }, document: function (this: any, e?: any): any { return "@" + (e.vendor || "") + "document " + e.document + "{" + i(e.rules) + "}"; }, "font-face": function (this: any, e?: any): any { return "@font-face{" + i(e.declarations) + "}"; }, host: function (this: any, e?: any): any { return "@host{" + i(e.rules) + "}"; }, import: function (this: any, e?: any): any { return "@import " + e.name + ";"; }, keyframe: function (this: any, e?: any): any { return e.values.join(",") + "{" + i(e.declarations) + "}"; }, keyframes: function (this: any, e?: any): any { return "@" + (e.vendor || "") + "keyframes " + e.name + "{" + i(e.keyframes) + "}"; }, media: function (this: any, e?: any): any { return "@media " + e.media + "{" + i(e.rules) + "}"; }, namespace: function (this: any, e?: any): any { return "@namespace " + e.name + ";"; }, page: function (this: any, e?: any): any { return "@page " + (e.selectors.length ? e.selectors.join(", ") : "") + "{" + i(e.declarations) + "}"; }, "page-margin-box": function (this: any, e?: any): any { return "@" + e.name + "{" + i(e.declarations) + "}"; }, rule: function (this: any, e?: any): any { var t: any = e.declarations; if (t.length)
            return e.selectors.join(",") + "{" + i(t) + "}"; }, supports: function (this: any, e?: any): any { return "@supports " + e.supports + "{" + i(e.rules) + "}"; } }; function i(this: any, e?: any): any { for (var i: any = "", o: any = 0; o < e.length; o++) {
        var a: any = e[o];
        n && n(a);
        var s: any = r[a.type](a);
        s && (i += s, s.length && a.selectors && (i += t));
    } return i; } return i(e.stylesheet.rules); }
    function p(this: any, e?: any, t?: any): any { e.rules.forEach(function (this: any, n?: any): any { n.rules ? p(n, t) : n.keyframes ? n.keyframes.forEach(function (this: any, e?: any): any { "keyframe" === e.type && t(e.declarations, n); }) : n.declarations && t(n.declarations, e); }); }
    function v(this: any, e?: any): any { var t: any = n({}, { preserveStatic: !0, preserveVars: !1, variables: {}, onWarning: function (this: any): any { } }, arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : {}); return "string" == typeof e && (e = (f as any)(e, t)), p(e.stylesheet, function (this: any, e?: any, n?: any): any { for (var r: any = 0; r < e.length; r++) {
        var i: any = e[r], o: any = i.type, a: any = i.property, s: any = i.value;
        if ("declaration" === o)
            if (t.preserveVars || !a || 0 !== a.indexOf("--")) {
                if (-1 !== s.indexOf("var(")) {
                    var c: any = (g as any)(s, t);
                    c !== i.value && (c = m(c), t.preserveVars ? (e.splice(r, 0, { type: o, property: a, value: c }), r++) : i.value = c);
                }
            }
            else
                e.splice(r, 1), r--;
    } }), h(e); }
    function m(this: any, e?: any): any { return (e.match(/calc\(([^)]+)\)/g) || []).forEach(function (this: any, t?: any): any { var n: any = "calc".concat(t.split("calc").join("")); e = e.replace(t, n); }), e; }
    function g(this: any, e?: any): any { var t: any = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : {}, n: any = arguments.length > 2 ? arguments[2] : void 0; if (-1 === e.indexOf("var("))
        return e; var r: any = s("(", ")", e); return r ? "var" === r.pre.slice(-3) ? 0 === r.body.trim().length ? (t.onWarning("var() must contain a non-whitespace string"), e) : r.pre.slice(0, -3) + function (this: any, e?: any): any { var r: any = e.split(",")[0].replace(/[\s\n\t]/g, ""), i: any = (e.match(/(?:\s*,\s*){1}(.*)?/) || [])[1], o: any = Object.prototype.hasOwnProperty.call(t.variables, r) ? String(t.variables[r]) : void 0, a: any = o || (i ? String(i) : void 0), s: any = n || e; return o || t.onWarning('variable "'.concat(r, '" is undefined')), a && "undefined" !== a && a.length > 0 ? (g as any)(a, t, s) : "var(".concat(s, ")"); }(r.body) + (g as any)(r.post, t) : r.pre + "(".concat((g as any)(r.body, t), ")") + (g as any)(r.post, t) : (-1 !== e.indexOf("var(") && t.onWarning('missing closing ")" in the value "'.concat(e, '"')), e); }
    c.range = l;
    var b: any = "undefined" != typeof window, y: any = b && window.CSS && window.CSS.supports && window.CSS.supports("(--a: 0)"), _: any = { group: 0, job: 0 }, w: any = { rootElement: b ? document : null, shadowDOM: !1, include: "style,link[rel=stylesheet]", exclude: "", variables: {}, onlyLegacy: !0, preserveStatic: !0, preserveVars: !1, silent: !1, updateDOM: !0, updateURLs: !0, watch: null, onBeforeSend: function (this: any): any { }, onError: function (this: any): any { }, onWarning: function (this: any): any { }, onSuccess: function (this: any): any { }, onComplete: function (this: any): any { }, onFinally: function (this: any): any { } }, A: any = { cssComments: /\/\*[\s\S]+?\*\//g, cssKeyframes: /@(?:-\w*-)?keyframes/, cssMediaQueries: /@media[^{]+\{([\s\S]+?})\s*}/g, cssUrls: /url\((?!['"]?(?:data|http|\/\/):)['"]?([^'")]*)['"]?\)/g, cssVarDeclRules: /(?::(?:root|host)(?![.:#(])[\s,]*[^{]*{\s*[^}]*})/g, cssVarDecls: /(?:[\s;]*)(-{2}\w[\w-]*)(?:\s*:\s*)([^;]*);/g, cssVarFunc: /var\(\s*--[\w-]/, cssVars: /(?:(?::(?:root|host)(?![.:#(])[\s,]*[^{]*{\s*[^;]*;*\s*)|(?:var\(\s*))(--[^:)]+)(?:\s*[:)])/ }, k: any = { dom: {}, job: {}, user: {} }, x: any = !1, T: any = null, O: any = 0, E: any = null, S: any = !1;
    function P(this: any): any { var e: any = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {}, t: any = "cssVars(): ", i: any = n({}, w, e); function a(this: any, e?: any, n?: any, r?: any, o?: any): any { !i.silent && window.console && console.error("".concat(t).concat(e, "\n"), n), i.onError(e, n, r, o); } function s(this: any, e?: any): any { !i.silent && window.console && console.warn("".concat(t).concat(e)), i.onWarning(e); } function c(this: any, e?: any): any { i.onFinally(Boolean(e), y, j() - i.__benchmark); } if (b) {
        if (i.watch)
            return i.watch = w.watch, function (this: any, e?: any): any { function t(this: any, e?: any): any { var t: any = e.hasAttribute("disabled"), n: any = (e.sheet || {}).disabled; return t || n; } function n(this: any, e?: any): any { return "LINK" === e.tagName && -1 !== (e.getAttribute("rel") || "").indexOf("stylesheet") && !t(e); } function r(this: any, e?: any): any { return Array.apply(null, e).some(function (this: any, e?: any): any { var r: any = 1 === e.nodeType && e.hasAttribute("data-cssvars"), i: any = function (this: any, e?: any): any { return "STYLE" === e.tagName && !t(e); }(e) && A.cssVars.test(e.textContent); return !r && (n(e) || i); }); } window.MutationObserver && (T && (T.disconnect(), T = null), (T = new MutationObserver(function (this: any, t?: any): any { t.some(function (this: any, t?: any): any { var i: any, o: any = !1; return "attributes" === t.type ? o = n(t.target) : "childList" === t.type && (o = r(t.addedNodes) || (i = t.removedNodes, Array.apply(null, i).some(function (this: any, t?: any): any { var n: any = 1 === t.nodeType, r: any = n && "out" === t.getAttribute("data-cssvars"), i: any = n && "src" === t.getAttribute("data-cssvars"), o: any = i; if (i || r) {
                var a: any = t.getAttribute("data-cssvars-group"), s: any = e.rootElement.querySelector('[data-cssvars-group="'.concat(a, '"]'));
                i && (L(e.rootElement), k.dom = {}), s && s.parentNode.removeChild(s);
            } return o; }))), o; }) && (P as any)(e); })).observe(document.documentElement, { attributes: !0, attributeFilter: ["disabled", "href"], childList: !0, subtree: !0 })); }(i), void (P as any)(i);
        if (!1 === i.watch && T && (T.disconnect(), T = null), !i.__benchmark) {
            if (x === i.rootElement)
                return void function (this: any, e?: any): any { var t: any = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : 100; clearTimeout(E), E = setTimeout(function (this: any): any { e.__benchmark = null, (P as any)(e); }, t); }(e);
            if (i.__benchmark = j(), i.exclude = [T ? '[data-cssvars]:not([data-cssvars=""])' : '[data-cssvars="out"]', i.exclude].filter(function (this: any, e?: any): any { return e; }).join(","), i.variables = (function (this: any): any { var e: any = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {}, t: any = /^-{2}/; return Object.keys(e).reduce(function (this: any, n?: any, r?: any): any { return n[t.test(r) ? r : "--".concat(r.replace(/^-+/, ""))] = e[r], n; }, {}); } as any)(i.variables), !T && (Array.apply(null, i.rootElement.querySelectorAll('[data-cssvars="out"]')).forEach(function (this: any, e?: any): any { var t: any = e.getAttribute("data-cssvars-group"); t && i.rootElement.querySelector('[data-cssvars="src"][data-cssvars-group="'.concat(t, '"]')) || e.parentNode.removeChild(e); }), O)) {
                var u: any = i.rootElement.querySelectorAll('[data-cssvars]:not([data-cssvars="out"])');
                u.length < O && (O = u.length, k.dom = {});
            }
        }
        if ("loading" !== document.readyState)
            if (y && i.onlyLegacy) {
                var l: any = !1;
                if (i.updateDOM) {
                    var p: any = i.rootElement.host || (i.rootElement === document ? document.documentElement : i.rootElement);
                    Object.keys(i.variables).forEach(function (this: any, e?: any): any { var t: any = i.variables[e]; l = l || t !== getComputedStyle(p).getPropertyValue(e), p.style.setProperty(e, t); });
                }
                c(l);
            }
            else
                !S && (i.shadowDOM || i.rootElement.shadowRoot || i.rootElement.host) ? o({ rootElement: w.rootElement, include: w.include, exclude: i.exclude, skipDisabled: !1, onSuccess: function (this: any, e?: any, t?: any, n?: any): any { return (e = ((e = e.replace(A.cssComments, "").replace(A.cssMediaQueries, "")).match(A.cssVarDeclRules) || []).join("")) || !1; }, onComplete: function (this: any, e?: any, t?: any, n?: any): any { (d as any)(e, { store: k.dom, onWarning: s }), S = !0, (P as any)(i); } }) : (x = i.rootElement, o({ rootElement: i.rootElement, include: i.include, exclude: i.exclude, skipDisabled: !1, onBeforeSend: i.onBeforeSend, onError: function (this: any, e?: any, t?: any, n?: any): any { var r: any = e.responseURL || (C as any)(n, location.href), i: any = e.statusText ? "(".concat(e.statusText, ")") : "Unspecified Error" + (0 === e.status ? " (possibly CORS related)" : ""); a("CSS XHR Error: ".concat(r, " ").concat(e.status, " ").concat(i), t, e, r); }, onSuccess: function (this: any, e?: any, t?: any, n?: any): any { var r: any = "LINK" === t.tagName, o: any = "STYLE" === t.tagName && e !== t.textContent, a: any = i.onSuccess(e, t, n); return e = void 0 !== a && !1 === Boolean(a) ? "" : a || e, i.updateURLs && (r || o) && (e = function (this: any, e?: any, t?: any): any { return (e.replace(A.cssComments, "").match(A.cssUrls) || []).forEach(function (this: any, n?: any): any { var r: any = n.replace(A.cssUrls, "$1"), i: any = (C as any)(r, t); e = e.replace(n, n.replace(r, i)); }), e; }(e, n)), e; }, onComplete: function (this: any, e?: any, t?: any): any { var o: any, u: any = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : [], l: any = n({}, k.dom, k.user); if (k.job = {}, u.forEach(function (this: any, e?: any, n?: any): any { var r: any = t[n]; if (A.cssVars.test(r))
                        try {
                            var o: any = (f as any)(r, { preserveStatic: i.preserveStatic, removeComments: !0 });
                            (d as any)(o, { parseHost: Boolean(i.rootElement.host), store: k.dom, onWarning: s }), e.__cssVars = { tree: o };
                        }
                        catch (t: any) {
                            a(t.message, e);
                        } }), n(k.job, k.dom), i.updateDOM ? (n(k.user, i.variables), n(k.job, k.user)) : (n(k.job, k.user, i.variables), n(l, i.variables)), _.job > 0 && Boolean(Object.keys(k.job).length > Object.keys(l).length || Boolean(Object.keys(l).length && Object.keys(k.job).some(function (this: any, e?: any): any { return k.job[e] !== l[e]; }))))
                        L(i.rootElement), (P as any)(i);
                    else {
                        var p: any = [], m: any = [], g: any = !1;
                        if (i.updateDOM && _.job++, u.forEach(function (this: any, e?: any, r?: any): any { var o: any = !e.__cssVars; if (e.__cssVars)
                            try {
                                (v as any)(e.__cssVars.tree, (n as any)({}, i, { variables: k.job, onWarning: s }));
                                var c: any = h(e.__cssVars.tree);
                                if (i.updateDOM) {
                                    var u: any = t[r], l: any = A.cssVarFunc.test(u);
                                    if (e.getAttribute("data-cssvars") || e.setAttribute("data-cssvars", "src"), c.length && l) {
                                        var f: any = e.getAttribute("data-cssvars-group") || ++_.group, d: any = c.replace(/\s/g, ""), b: any = i.rootElement.querySelector('[data-cssvars="out"][data-cssvars-group="'.concat(f, '"]')) || document.createElement("style");
                                        g = g || A.cssKeyframes.test(c), i.preserveStatic && (e.sheet.disabled = !0), b.hasAttribute("data-cssvars") || b.setAttribute("data-cssvars", "out"), d === e.textContent.replace(/\s/g, "") ? (o = !0, b && b.parentNode && (e.removeAttribute("data-cssvars-group"), b.parentNode.removeChild(b))) : d !== b.textContent.replace(/\s/g, "") && ([e, b].forEach(function (this: any, e?: any): any { e.setAttribute("data-cssvars-job", _.job), e.setAttribute("data-cssvars-group", f); }), b.textContent = c, p.push(c), m.push(b), b.parentNode || e.parentNode.insertBefore(b, e.nextSibling));
                                    }
                                }
                                else
                                    e.textContent.replace(/\s/g, "") !== c && p.push(c);
                            }
                            catch (t: any) {
                                a(t.message, e);
                            } o && e.setAttribute("data-cssvars", "skip"), e.hasAttribute("data-cssvars-job") || e.setAttribute("data-cssvars-job", _.job); }), O = i.rootElement.querySelectorAll('[data-cssvars]:not([data-cssvars="out"])').length, i.shadowDOM)
                            for (var b: any, y: any = [i.rootElement].concat(function (this: any, e?: any): any { if (Array.isArray(e))
                                return r(e); }(o = i.rootElement.querySelectorAll("*")) || function (this: any, e?: any): any { if ("undefined" != typeof Symbol && Symbol.iterator in Object(e))
                                return Array.from(e); }(o) || function (this: any, e?: any, t?: any): any { if (e) {
                                if ("string" == typeof e)
                                    return r(e, t);
                                var n: any = Object.prototype.toString.call(e).slice(8, -1);
                                return "Object" === n && e.constructor && (n = e.constructor.name), "Map" === n || "Set" === n ? Array.from(e) : "Arguments" === n || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n) ? r(e, t) : void 0;
                            } }(o) || function (this: any): any { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }()), w: any = 0; b = y[w]; ++w)
                                b.shadowRoot && b.shadowRoot.querySelector("style") && (P as any)((n as any)({}, i, { rootElement: b.shadowRoot }));
                        i.updateDOM && g && function (this: any, e?: any): any { var t: any = ["animation-name", "-moz-animation-name", "-webkit-animation-name"].filter(function (this: any, e?: any): any { return getComputedStyle(document.body)[e]; })[0]; if (t) {
                            for (var n: any = e.getElementsByTagName("*"), r: any = [], i: any = "__CSSVARSPONYFILL-KEYFRAMES__", o: any = 0, a: any = n.length; o < a; o++) {
                                var s: any = n[o];
                                "none" !== getComputedStyle(s)[t] && (s.style[t] += i, r.push(s));
                            }
                            document.body.offsetHeight;
                            for (var c: any = 0, u: any = r.length; c < u; c++) {
                                var l: any = r[c].style;
                                l[t] = l[t].replace(i, "");
                            }
                        } }(i.rootElement), x = !1, i.onComplete(p.join(""), m, JSON.parse(JSON.stringify(k.job)), j() - i.__benchmark), c(m.length);
                    } } }));
        else
            document.addEventListener("DOMContentLoaded", function t(this: any, n?: any): any { (P as any)(e), document.removeEventListener("DOMContentLoaded", t); });
    } }
    function C(this: any, e?: any): any { var t: any = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : location.href, n: any = document.implementation.createHTMLDocument(""), r: any = n.createElement("base"), i: any = n.createElement("a"); return n.head.appendChild(r), n.body.appendChild(i), r.href = t, i.href = e, i.href; }
    function j(this: any): any { return b && ((window.performance || {}).now as any) ? window.performance.now() : (new Date).getTime(); }
    function L(this: any, e?: any): any { Array.apply(null, e.querySelectorAll('[data-cssvars="skip"],[data-cssvars="src"]')).forEach(function (this: any, e?: any): any { return e.setAttribute("data-cssvars", ""); }); }
    P.reset = function (this: any): any { for (var e in _.job = 0, _.group = 0, x = !1, T && (T.disconnect(), T = null), O = 0, E = null, S = !1, k)
        k[e] = {}; }, state.value.A = P;
    return state.value;
}
