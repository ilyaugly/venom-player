import { definePropertyHelper as __venomDirect0 } from "../helper-modules/definePropertyHelper.mjs";
import { toConsumableArrayHelper as __venomDirect1 } from "../helper-modules/toConsumableArrayHelper.mjs";
import { getArrayHelpers as __venomDirect2 } from "../compatibility-modules/getArrayHelpers.mjs";
import { getDefaultOptions as __venomDirect3 } from "./getDefaultOptions.mjs";
function __venomExport_hasOwn(this: any, object?: any,key?: any): any{return Object.prototype.hasOwnProperty.call(object,key);}
function __venomExport_defineExports(this: any, exports?: any,getters?: any): any{for(const key in getters)if(__venomExport_hasOwn(getters,key)&&!__venomExport_hasOwn(exports,key))Object.defineProperty(exports,key,{enumerable:true,get:getters[key]});}
function __venomExport_markModule(this: any, exports?: any): any{if(typeof Symbol!=='undefined'&&Symbol.toStringTag)Object.defineProperty(exports,Symbol.toStringTag,{value:'Module'});Object.defineProperty(exports,'__esModule',{value:true});}
function __venomExport_defaultGetter(this: any, value?: any): any{const getter: any=value&&value.__esModule?function(this: any): any{return value.default;}:function(this: any): any{return value;};__venomExport_defineExports(getter,{a:getter});return getter;}
const contexts: any = new WeakMap();
export function getSourceSelection(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).exports;
    const state: any = { exports: {} };
    contexts.set(context, state);
    var e: any = state, t: any = state.exports, n: any = context;
    __venomExport_defineExports(t, { DF: function (this: any): any { return u; }, S: function (this: any): any { return f; }, X$: function (this: any): any { return v; }, YB: function (this: any): any { return l; }, fn: function (this: any): any { return m; }, m8: function (this: any): any { return d; } });
    var r: any = __venomDirect0, i: any = __venomDirect1, o: any = __venomDirect2(n), a: any = __venomDirect3(n);
    function s(this: any, e?: any, t?: any): any { var n: any = Object.keys(e); if (Object.getOwnPropertySymbols) {
        var r: any = Object.getOwnPropertySymbols(e);
        t && (r = r.filter(function (this: any, t?: any): any { return Object.getOwnPropertyDescriptor(e, t)!.enumerable; })), n.push.apply(n, r);
    } return n; }
    function c(this: any, e?: any): any { for (var t = 1; t < arguments.length; t++) {
        var n: any = null != arguments[t] ? arguments[t] : {};
        t % 2 ? s(Object(n), !0).forEach(function (this: any, t?: any): any { (0, r.A)(e, t, n[t]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : s(Object(n)).forEach(function (this: any, t?: any): any { Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t)!); });
    } return e; }
    var u: any = function (this: any, e?: any): any { return isNaN(e) ? "auto" : e < 2e3 ? e + "p" : Math.round(e / 1e3) + "K"; }, l: any = function (this: any, e?: any, t?: any): any { return (0, o.HV)(e.filter(function (this: any, e?: any): any { return e !== t && +e < t; })); };
    function f(this: any, e?: any, t?: any): any { var n: any = Object.keys(e), r: any = d(t, n); return { src: e[r] || "", list: n, active: r }; }
    function d(this: any, e?: any, t?: any): any { e = +e || 0; var n: any = t.filter(function (this: any, e?: any): any { return !a.Ay.restrictQuality(e); }); n.length && (t = n); var r: any = t.map(function (this: any, e?: any): any { return +e; }); return r.includes(e) ? e : (0, o.HV)([].concat((0, i.A)(r.filter(function (this: any, t?: any): any { return t > e; }).sort(function (this: any, e?: any, t?: any): any { return t - e; })), (0, i.A)(r.filter(function (this: any, t?: any): any { return t < e; }).sort(function (this: any, e?: any, t?: any): any { return e - t; })))); }
    var h: any = { 120: 160, 240: 320, 360: 480, 480: 640, 720: 960, 1080: 1440, 1440: 2560, 4e3: 3840, 6e3: 6144, 8e3: 7680, 16e3: 15360, asIs: 17e3 }, p: any = (c as any)({}, h), v: any = function (this: any, e?: any): any { return p = (c as any)((c as any)({}, h), e); };
    function m(this: any, e?: any): any { var t: any = e.width, n: any = e.height, r = 0; if (t < p.asIs)
        for (var i in p)
            t >= p[i] && +i > r && (r = +i); return r || (t > 4e3 ? t : n); }
    return state.exports;
}
