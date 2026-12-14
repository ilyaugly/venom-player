import { slicedToArrayHelper as __venomDirect0 } from "../helper-modules/slicedToArrayHelper.mjs";
import { toConsumableArrayHelper as __venomDirect1 } from "../helper-modules/toConsumableArrayHelper.mjs";
import { definePropertyHelper as __venomDirect2 } from "../helper-modules/definePropertyHelper.mjs";
import { classNames as __venomDirect3 } from "../utility-modules/classNames.mjs";
import { getCssVariables as __venomDirect4 } from "../browser-modules/getCssVariables.mjs";
import { getBrowserDetection as __venomDirect5 } from "../browser-modules/getBrowserDetection.mjs";
import { playerNumericHelpers as __venomDirect6 } from "../core-utility-modules/playerNumericHelpers.mjs";
import { installUtilityStyles as __venomDirect7 } from "../collection-modules/installUtilityStyles.mjs";
import { getThemeLoader as __venomDirect8 } from "./getThemeLoader.mjs";
function __venomExport_hasOwn(this: any, object?: any,key?: any): any{return Object.prototype.hasOwnProperty.call(object,key);}
function __venomExport_defineExports(this: any, exports?: any,getters?: any): any{for(const key in getters)if(__venomExport_hasOwn(getters,key)&&!__venomExport_hasOwn(exports,key))Object.defineProperty(exports,key,{enumerable:true,get:getters[key]});}
function __venomExport_markModule(this: any, exports?: any): any{if(typeof Symbol!=='undefined'&&Symbol.toStringTag)Object.defineProperty(exports,Symbol.toStringTag,{value:'Module'});Object.defineProperty(exports,'__esModule',{value:true});}
function __venomExport_defaultGetter(this: any, value?: any): any{const getter: any=value&&value.__esModule?function(this: any): any{return value.default;}:function(this: any): any{return value;};__venomExport_defineExports(getter,{a:getter});return getter;}
const contexts: any = new WeakMap();
export function getDomHelpers(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).exports;
    const state: any = { exports: {} };
    contexts.set(context, state);
    var e: any = state, t: any = state.exports, n: any = context;
    __venomExport_defineExports(t, { BC: function (this: any): any { return A; }, BG: function (this: any): any { return U; }, HC: function (this: any): any { return B; }, Hs: function (this: any): any { return D; }, If: function (this: any): any { return T; }, L$: function (this: any): any { return j; }, SU: function (this: any): any { return L; }, TF: function (this: any): any { return M; }, VG: function (this: any): any { return F; }, WU: function (this: any): any { return P; }, Yf: function (this: any): any { return I; }, dK: function (this: any): any { return E; }, eU: function (this: any): any { return q; }, f: function (this: any): any { return z; }, gS: function (this: any): any { return R; }, ho: function (this: any): any { return C; }, jD: function (this: any): any { return S; }, lU: function (this: any): any { return O; }, l_: function (this: any): any { return H; }, tT: function (this: any): any { return w; }, y4: function (this: any): any { return x; } });
    var r: any, i: any, o: any = __venomDirect0, a: any = __venomDirect1, s: any = __venomDirect2, c: any = __venomDirect3, u: any = __venomExport_defaultGetter(c), l: any = __venomDirect4(n), f: any = (__venomDirect5(n), __venomDirect6), d: any = __venomDirect7(n), h: any = __venomDirect8(n);
    function p(this: any, e?: any, t?: any): any { var n: any = Object.keys(e); if (Object.getOwnPropertySymbols) {
        var r: any = Object.getOwnPropertySymbols(e);
        t && (r = r.filter(function (this: any, t?: any): any { return Object.getOwnPropertyDescriptor(e, t)!.enumerable; })), n.push.apply(n, r);
    } return n; }
    function v(this: any, e?: any): any { for (var t = 1; t < arguments.length; t++) {
        var n: any = null != arguments[t] ? arguments[t] : {};
        t % 2 ? p(Object(n), !0).forEach(function (this: any, t?: any): any { (0, s.A)(e, t, n[t]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : p(Object(n)).forEach(function (this: any, t?: any): any { Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t)!); });
    } return e; }
    var m: any = "opened", g: any = "active", b: any = "before-show", y: any = "animate-hide", _ = 160;
    function w(this: any, e?: any, t?: any): any { void 0 === t && (t = {}); for (var n: any = arguments.length, r: any = new Array(n > 2 ? n - 2 : 0), i = 2; i < n; i++)
        r[i - 2] = arguments[i]; if ("function" == typeof e)
        return e((v as any)((v as any)({}, t), {}, { children: r })); var o: any = document.createElement(e); for (var a in t) {
        var s: any = t[a];
        "ref" === a ? s(o) : "style" === a ? Object.assign(o.style, t.style) : a.startsWith("on") ? o[a.toLowerCase()] = s : /[A-Z]/.test(a) || ["volume", "muted"].includes(a) ? o[a] = s : "aria-checked" === a ? o.setAttribute(a, s) : !0 === s ? o.setAttribute(a, "") : !1 === s || void 0 === s || ("class" === a ? o.setAttribute(a, u()(s)) : o.setAttribute(a, s));
    } return A(o, r), o; }
    function A(this: any, e?: any, t?: any): any { t.forEach(function (this: any, t?: any): any { var n: any, r: any, i: any, o: any, a: any, s: any; (t || 0 === t) && (Array.isArray(t) ? A(e, t) : t instanceof Node ? e.appendChild(t) : t instanceof Promise ? e.appendChild((a = t, s = document.createTextNode(""), a.then(function (this: any, e?: any): any { e && s.parentElement && B(s, e); }), s)) : "function" == typeof t.subscribe ? e.appendChild((r = (n = t).value, i = r instanceof Element ? r : document.createTextNode(r), o = function (this: any, e?: any): any { i.parentElement && (B(i, e), i = e); }, n.subscribe(function (this: any, e?: any): any { e instanceof Element ? o(e) : i instanceof Element ? o(document.createTextNode(e)) : i.textContent = e; }), i)) : t.toString().trim().startsWith("<") && t.length > 1 ? e.appendChild(k(t)) : e.appendChild(document.createTextNode(t))); }); }
    function k(this: any, e?: any): any { var t: any = document.createElement("div"); return t.innerHTML = e, t.firstElementChild; }
    function x(this: any, e?: any, t?: any): any { return (w as any)("div", Array.isArray(e) || "string" == typeof e ? { class: e } : e, t); }
    function T(this: any, e?: any): any { var t: any = e.rx, n: any = e.children, r: any = document.createTextNode(""), i: any = function (this: any, e?: any): any { return r.parentElement.insertBefore(e, r); }, o: any = function (this: any, e?: any): any { return e.parentElement && M(e); }; return t.subscribe(function (this: any, e?: any): any { return n.forEach(e ? i : o); }), t.value ? function (this: any, e?: any): any { var t: any = document.createDocumentFragment(); return e.forEach(function (this: any, e?: any): any { return t.appendChild(e); }), t; }(([] as any[]).concat((0, a.A)(n), [r])) : r; }
    function O(this: any, e?: any, t?: any): any { t ? S(e) : P(e); }
    var E: any = function (this: any, e?: any): any { return null == e ? void 0 : e.classList.contains(d.A.hidden); };
    function S(this: any, e?: any): any { null == e || e.classList.add(d.A.hidden); }
    function P(this: any, e?: any): any { if (e) {
        var t: any = e.classList;
        t.add(b), t.remove(d.A.hidden, y), setTimeout(function (this: any): any { return t.remove(b); }, 10);
    } }
    function C(this: any, e?: any, t?: any): any { void 0 === t && (t = m), Array.from(e.parentNode.children).forEach(function (this: any, e?: any): any { return e.classList.remove(t); }), e.classList.add(t); }
    function j(this: any, e?: any, t?: any): any { var n: any = e.classList; n.contains(t) ? n.remove(t) : C(e, t); }
    function L(this: any, e?: any, t?: any): any { if (void 0 === t && (t = !1), e)
        return ![d.A.hidden, y].some(function (this: any, t?: any): any { return e.classList.contains(t); }) && (t ? function (this: any, e?: any, t?: any): any { if (void 0 === t && (t = _), e) {
            var n: any = e.classList;
            [d.A.hidden, y].some(function (this: any, e?: any): any { return n.contains(e); }) || (n.add(y), setTimeout(function (this: any): any { n.contains(y) && (n.remove(y), n.add(d.A.hidden)); }, t));
        } }(e) : S(e), !0); }
    function I(this: any, e?: any, t?: any): any { void 0 === t && (t = g), e && (Array.from(e.parentNode.getElementsByClassName(t)).forEach(function (this: any, e?: any): any { return e.classList.remove(t); }), e.classList.add(t)); }
    var M: any = function (this: any, e?: any): any { return e.parentElement.removeChild(e); };
    function R(this: any, e?: any): any { for (; e.firstChild;)
        e.removeChild(e.firstChild); }
    function D(this: any, e?: any, t?: any): any { var n: any = e.firstChild; n ? e.insertBefore(t, n) : e.appendChild(t); }
    function B(this: any, e?: any, t?: any): any { e.parentElement.replaceChild(t, e); }
    var N: any = null == (r = window.CSS) || null == (i = r.supports) ? void 0 : i.call(r, "(--a: 0)");
    function z(this: any, e?: any, t?: any): any { var n: any; void 0 === e && (e = {}); var r: any = {}, i: any = function (this: any, e?: any): any { return function (this: any, t?: any): any { var n: any = (0, o.A)(t, 2), i: any = n[0], a: any = n[1]; return r[e + i] = a; }; }, a: any = null == (n = e["background-color-primary"]) ? void 0 : n.match(/rgba\((\d+),\s?(\d+),\s?(\d+),\s?([\d.]+)\)/); if (a) {
        var s: any = (0, o.A)(a, 5), c: any = s[1], u: any = s[2], d: any = s[3], p: any = s[4];
        Object.entries((v as any)({ opacity: p }, (0, f.SU)(c, u, d))).forEach(i("--vp-background-color-primary-"));
    } Object.entries(e).forEach(i("--vp-")), function (this: any, e?: any): any { e["--vp-background-color-item-saturation"] = "calc(var(--vp-background-color-primary-saturation) - 5%)", h.Mc.venom ? (e["--vp-background-color-item-lightness"] = "calc(var(--vp-background-color-primary-lightness) + 10%)", e["--vp-button-icon-bg-hover"] = "var(--vp-background-color-primary)") : e["--vp-background-color-item-lightness"] = "calc(var(--vp-background-color-primary-lightness) + 15%)", e["--vp-background-color-item"] = "hsla(var(--vp-background-color-primary-hue),var(--vp-background-color-item-saturation),var(--vp-background-color-item-lightness), var(--vp-background-color-primary-opacity))"; }(r), N && t ? (0, l.A)({ variables: r, rootElement: t }) : (0, l.A)({ variables: r }); }
    var F: any = function (this: any, e?: any): any { var t: any; return null == (t = e.scrollIntoView) ? void 0 : t.call(e, { block: "nearest", inline: "nearest" }); };
    function U(this: any, e?: any, t?: any): any { var n: any = k(e), r: any = k(t); return function (this: any, e?: any): any { return e ? n : r; }; }
    function H(this: any, e?: any, t?: any): any { var n: any = e.getElementsByTagName("svg")[0]; n && B(n, t instanceof Element ? t : k(t)); }
    function q(this: any, e?: any, t?: any): any { var n: any = e.getElementsByTagName("text")[0]; n && (n.textContent = t); }
    return state.exports;
}
