import { definePropertyHelper as __venomDirect0 } from "../helper-modules/definePropertyHelper.mjs";
import { slicedToArrayHelper as __venomDirect1 } from "../helper-modules/slicedToArrayHelper.mjs";
import { getLocalizedLabels as __venomDirect3 } from "../compatibility-modules/getLocalizedLabels.mjs";
import { getPlaybackPreferences as __venomDirect4 } from "./getPlaybackPreferences.mjs";
import { getFrameLocation as __venomDirect5 } from "../browser-modules/getFrameLocation.mjs";
import { getBrowserDetection as __venomDirect6 } from "../browser-modules/getBrowserDetection.mjs";
import { getSourceSelection as __venomDirect7 } from "./getSourceSelection.mjs";
function __venomExport_hasOwn(this: any, object?: any,key?: any): any{return Object.prototype.hasOwnProperty.call(object,key);}
function __venomExport_defineExports(this: any, exports?: any,getters?: any): any{for(const key in getters)if(__venomExport_hasOwn(getters,key)&&!__venomExport_hasOwn(exports,key))Object.defineProperty(exports,key,{enumerable:true,get:getters[key]});}
function __venomExport_markModule(this: any, exports?: any): any{if(typeof Symbol!=='undefined'&&Symbol.toStringTag)Object.defineProperty(exports,Symbol.toStringTag,{value:'Module'});Object.defineProperty(exports,'__esModule',{value:true});}
function __venomExport_defaultGetter(this: any, value?: any): any{const getter: any=value&&value.__esModule?function(this: any): any{return value.default;}:function(this: any): any{return value;};__venomExport_defineExports(getter,{a:getter});return getter;}
const contexts: any = new WeakMap();
export function getDefaultOptions(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).exports;
    const state: any = { exports: {} };
    contexts.set(context, state);
    var e: any = state, t: any = state.exports, n: any = context;
    __venomExport_defineExports(t, { Bb: function (this: any): any { return A; }, GP: function (this: any): any { return b; }, bR: function (this: any): any { return w; }, oQ: function (this: any): any { return p; }, rE: function (this: any): any { return h; } });
    var r: any = __venomDirect0, i: any = __venomDirect1, a: any = __venomDirect3(n), s: any = __venomDirect4(n), c: any = __venomDirect5(n), u: any = __venomDirect6(n), l: any = __venomDirect7(n);
    function d(this: any, e?: any, t?: any): any { var n: any = Object.keys(e); if (Object.getOwnPropertySymbols) {
        var r: any = Object.getOwnPropertySymbols(e);
        t && (r = r.filter(function (this: any, t?: any): any { return Object.getOwnPropertyDescriptor(e, t)!.enumerable; })), n.push.apply(n, r);
    } return n; }
    var h: any = "v1beta";
    function p(this: any, e?: any): any { var t: any = /2g/i.test(u.sv) ? 600 : /3g/i.test(u.sv) ? 120 : 30; return e && ((0, u.D)(function (this: any): any { e(p()); }), e(t)), t; }
    t.Ay = { copyFrom: function (this: any, e?: any): any { var t: any; e.publicPath && (n.publicPath = e.publicPath); for (var r = 0, i: any = ["timeSearchParamName", "endedSoon", "autoLandscape", "oneSound", "preventExternalSilencing"]; r < i.length; r++) {
            var o: any = i[r];
            o in e && (this[o] = e[o]);
        } var a: any = Object.assign; a(this.ui, e.ui), a(b, e.format); var s: any = this.preview; a(s, e.preview), s.src && (s.src = s.src.replace("${id}", e.id)), 2 === (null == (t = e.rewind) ? void 0 : t.length) && (this.rewind = e.rewind); var c: any = function (this: any, e?: any): any { return "function" == typeof e ? e : function (this: any): any { return !1; }; }; this.restrictQuality = c(e.restrictQuality), this.restrictSpeed = c(e.restrictSpeed); }, ui: {}, preview: { interval: 1, pad: 0, firstNum: 0 }, recoverThrottle: 6e4, timeSearchParamName: "t", delayControlsTimeout: u.lB ? 9e3 : 3e3, longPressTime: 1e3, triggerProgress: 60, saveProgress: 5, endedSoon: 20, preventExternalSilencing: !1, pausePing: 3e4, rewind: [5, 20], speed: [1] };
    var b: any = { quality: function (this: any, e?: any): any { var label = l.DF(e); return label === "auto" ? a.Q.auto : label; }, sound: function (this: any, e?: any): any { return e === "auto" ? a.Q.auto : e; }, skip: function (this: any, e?: any): any { return e.title || a.Q[e.type] || e.type; }, fit: function (this: any, e?: any): any { return a.Q[e] || e; } }, y: any = "santabarbaranoads", _: any = c.U$.has(y);
    u.lB && _ && s.A.set(y, 1);
    var w: any = { disable: _ || u.lB && s.A.get(y), debug: c.U$.has("debug_ads"), unreliablePreTimout: 10, toLongSkip: 30, flyOffset: 600, coolDown: 420, nonLinearOffset: 600, middleOffset: 300, postMinDuration: 900, postOffset: function (this: any, e?: any): any { return e > 3600 ? 540 : e > 1800 ? 240 : 120; } };
    function A(this: any, e?: any, t?: any): any { var n: any = t.current, r: any = s.A.getLast(t.id), o: any = (0, i.A)(r, 2), a: any = o[0], c: any = o[1]; if (!(!t.ignoreLast || a && c && a == (null == n ? void 0 : n.season)) || !k(e, t, { id: a, season: a, episode: c })) {
        if (n) {
            if (k(e, t, n))
                return;
            console.warn("playlist.current not found in playlist");
        }
        if (t.flat)
            x(e, t.flat[0]);
        else {
            var u: any = t.seasons[0];
            x(e, u.episodes[0], u);
        }
    } }
    function k(this: any, e?: any, t?: any, n?: any): any { var r: any = t.flat, i: any = t.seasons, o: any = n.id, a: any = n.season, s: any = n.episode; if (r) {
        var c: any = r.find(function (this: any, e?: any): any { return e.id == o; });
        if (c)
            return x(e, c), !0;
    }
    else {
        var u: any = null == i ? void 0 : i.find(function (this: any, e?: any): any { return e.season == a; }), l: any = null == u ? void 0 : u.episodes.find(function (this: any, e?: any): any { return e.episode == s; });
        if (l)
            return x(e, l, u), !0;
    } }
    function x(this: any, e?: any, t?: any, n?: any): any { n && (null == t.season && (t.season = n.season), n.blocked && (t.blocked = !0)); var i: any = (function (this: any, e?: any): any { for (var t = 1; t < arguments.length; t++) {
        var n: any = null != arguments[t] ? arguments[t] : {};
        t % 2 ? d(Object(n), !0).forEach(function (this: any, t?: any): any { (0, r.A)(e, t, n[t]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : d(Object(n)).forEach(function (this: any, t?: any): any { Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t)!); });
    } return e; } as any)({ dasha: t.dasha, dash: t.dash, hls: t.hls, file: t.file, audio: t.audio, cc: t.cc }, t.source), o: any = Object.assign, a: any = t.id, s: any = t.season, c: any = t.episode; o(e, { source: i, id: a, title: t.title, poster: t.poster, blocked: t.blocked, qbw: t.qbw, sections: t.sections, download: t.download }), e.preview = o({}, e.preview, t.preview), e.playlist.current = { id: a, season: s, episode: c }; }
    return state.exports;
}
