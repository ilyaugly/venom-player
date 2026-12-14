import { definePropertyHelper as __venomDirect0 } from "../helper-modules/definePropertyHelper.mjs";
import { slicedToArrayHelper as __venomDirect1 } from "../helper-modules/slicedToArrayHelper.mjs";
import { getReconnectingWebSocket as __venomDirect2 } from "../collection-modules/getReconnectingWebSocket.mjs";
import { getDefaultOptions as __venomDirect3 } from "./getDefaultOptions.mjs";
function __venomExport_hasOwn(this: any, object?: any,key?: any): any{return Object.prototype.hasOwnProperty.call(object,key);}
function __venomExport_defineExports(this: any, exports?: any,getters?: any): any{for(const key in getters)if(__venomExport_hasOwn(getters,key)&&!__venomExport_hasOwn(exports,key))Object.defineProperty(exports,key,{enumerable:true,get:getters[key]});}
function __venomExport_markModule(this: any, exports?: any): any{if(typeof Symbol!=='undefined'&&Symbol.toStringTag)Object.defineProperty(exports,Symbol.toStringTag,{value:'Module'});Object.defineProperty(exports,'__esModule',{value:true});}
function __venomExport_defaultGetter(this: any, value?: any): any{const getter: any=value&&value.__esModule?function(this: any): any{return value.default;}:function(this: any): any{return value;};__venomExport_defineExports(getter,{a:getter});return getter;}
const contexts: any = new WeakMap();
export function getReportingHelpers(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).exports;
    const state: any = { exports: {} };
    contexts.set(context, state);
    var e: any = state, t: any = state.exports, n: any = context;
    __venomExport_defineExports(t, { Ex: function (this: any): any { return d; }, Lj: function (this: any): any { return v; }, M1: function (this: any): any { return p; }, dZ: function (this: any): any { return l; } });
    var r: any, i: any = __venomDirect0, o: any = __venomDirect1, a: any = __venomDirect2(n), s: any = __venomDirect3(n);
    function c(this: any, e?: any, t?: any): any { var n: any = Object.keys(e); if (Object.getOwnPropertySymbols) {
        var r: any = Object.getOwnPropertySymbols(e);
        t && (r = r.filter(function (this: any, t?: any): any { return Object.getOwnPropertyDescriptor(e, t)!.enumerable; })), n.push.apply(n, r);
    } return n; }
    function u(this: any, e?: any): any { for (var t = 1; t < arguments.length; t++) {
        var n: any = null != arguments[t] ? arguments[t] : {};
        t % 2 ? c(Object(n), !0).forEach(function (this: any, t?: any): any { (0, i.A)(e, t, n[t]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : c(Object(n)).forEach(function (this: any, t?: any): any { Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t)!); });
    } return e; }
    var l: any, f: any = [];
    function d(this: any, e?: any): any { e && !f.length && (Array.isArray(e) ? e : [e]).forEach(function (this: any, e?: any): any { var t: any; try {
        t = new a.A(e, "", { minReconnectionDelay: 1e4, maxReconnectionDelay: 6e4, maxEnqueuedMessages: 50 });
    }
    catch (e: any) { } t && (t.onmessage = h, f.push(t)); }); }
    function h(this: any, e?: any): any { var t: any = JSON.parse(e.data); t.session && (l = t.session); }
    function p(this: any, e?: any): any { if (f.length) {
        for (var t: any = { v: s.rE }, n = 0, r: any = Object.entries(e); n < r.length; n++) {
            var i: any = (0, o.A)(r[n], 2), a: any = i[0], c: any = i[1];
            null != c && (t[a] = "value" === a || "time" === a ? +c || 0 : "" + c);
        }
        f.forEach(function (this: any, e?: any): any { e.send(JSON.stringify(t)); });
    } }
    function v(this: any, e?: any, t?: any): any { var n: any = function (this: any, t?: any, n?: any): any { return e.on(t, (r = n, function (this: any, e?: any, t?: any): any { return p((u as any)({ cat: "hls", hit: e }, r(t))); })); var r: any; }, r: any = function (this: any, e?: any): any { var t: any = e.stats; return { value: Math.round(t.total / 1024), time: Math.round(t.tload - t.trequest) }; }; n(t.MANIFEST_LOADING, function (this: any, e?: any): any { return { description: e.url }; }), n(t.MANIFEST_LOADED, function (this: any, e?: any): any { return (u as any)({ description: e.url }, r(e)); }), n(t.LEVEL_LOADING, function (this: any, e?: any): any { return { description: e.url }; }), n(t.LEVEL_LOADED, function (this: any, e?: any): any { return (u as any)({ description: e.details.url }, r(e)); }), e.on(t.ERROR, function (this: any, e?: any, t?: any): any { var n: any, r: any; if (!t.fatal) {
        var i: any = t.url || (null == (n = t.frag) ? void 0 : n.url) || (null == (r = t.context) ? void 0 : r.url), o: any = { cat: "hls", hit: "error", type: "warn", sub: t.type, label: t.details };
        i && (o.description = i, o.video_host = new URL(i).hostname), p(o);
    } }); }
    null == (r = Object.defineProperty) || r.call(Object, p, "online", { get: function (this: any): any { return f.some(function (this: any, e?: any): any { return e.readyState === a.A.OPEN; }); } });
    return state.exports;
}
