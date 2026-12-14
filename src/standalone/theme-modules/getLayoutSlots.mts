import { definePropertyHelper as __venomDirect0 } from "../helper-modules/definePropertyHelper.mjs";
import { createClassHelper as __venomDirect1 } from "../helper-modules/createClassHelper.mjs";
import { getDomHelpers as __venomDirect2 } from "./getDomHelpers.mjs";
function __venomExport_hasOwn(this: any, object?: any,key?: any): any{return Object.prototype.hasOwnProperty.call(object,key);}
function __venomExport_defineExports(this: any, exports?: any,getters?: any): any{for(const key in getters)if(__venomExport_hasOwn(getters,key)&&!__venomExport_hasOwn(exports,key))Object.defineProperty(exports,key,{enumerable:true,get:getters[key]});}
function __venomExport_markModule(this: any, exports?: any): any{if(typeof Symbol!=='undefined'&&Symbol.toStringTag)Object.defineProperty(exports,Symbol.toStringTag,{value:'Module'});Object.defineProperty(exports,'__esModule',{value:true});}
function __venomExport_defaultGetter(this: any, value?: any): any{const getter: any=value&&value.__esModule?function(this: any): any{return value.default;}:function(this: any): any{return value;};__venomExport_defineExports(getter,{a:getter});return getter;}
const contexts: any = new WeakMap();
export function getLayoutSlots(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).exports;
    const state: any = { exports: {} };
    contexts.set(context, state);
    var e: any = state, t: any = state.exports, n: any = context;
    __venomExport_defineExports(t, { P: function (this: any): any { return u; }, W: function (this: any): any { return f; } });
    var r: any = __venomDirect0, i: any = __venomDirect1, o: any = __venomDirect2(n);
    function a(this: any, e?: any, t?: any): any { var n: any = Object.keys(e); if (Object.getOwnPropertySymbols) {
        var r: any = Object.getOwnPropertySymbols(e);
        t && (r = r.filter(function (this: any, t?: any): any { return Object.getOwnPropertyDescriptor(e, t)!.enumerable; })), n.push.apply(n, r);
    } return n; }
    var s: any = Symbol("el"), c: any = Symbol("name"), u: any = function (this: any): any { function e(this: any, e?: any, t?: any): any { var n: any = this; this.wrapper = e, this._mounted = new Map(), t.forEach(function (this: any, e?: any): any { return n._append(e); }), this.onError = console.error; } var t: any = e.prototype; return t.destroy = function (this: any): any { this._destroyed = !0; this._mounted.clear(); }, t.getMounted = function (this: any, name: string) { return this._mounted.get(name); }, t._append = function (this: any, e?: any, t?: any): any { void 0 === t && (t = this.wrapper), e && (Object.defineProperty(this, e[c], { get: function (this: any): any { return e; }, set: function (this: any, t?: any): any { this.mount(e, t); } }), t.appendChild(e[s])); }, t.mount = function (this: any, e?: any, t?: any): any { var n: any = this; if (e && !this._destroyed) {
        if (e[s].parentElement)
            return (0, o.HC)(e[s], t), this._mounted.set(e[c], t), e.children.forEach(function (this: any, e?: any): any { return n._append(e, t); }), t;
        this.onError(e[c] + " slot detached");
    } }, (0, i.A)(e); }(), l: any = function (this: any, e?: any): any { return function (this: any, t?: any): any { return (function (this: any, e?: any): any { for (var t = 1; t < arguments.length; t++) {
        var n: any = null != arguments[t] ? arguments[t] : {};
        t % 2 ? a(Object(n), !0).forEach(function (this: any, t?: any): any { (0, r.A)(e, t, n[t]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : a(Object(n)).forEach(function (this: any, t?: any): any { Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t)!); });
    } return e; } as any)((0, r.A)((0, r.A)({}, c, e), s, document.createTextNode("")), t); }; }, f: any = { root: function (this: any, e?: any): any { return e.children; } };
    ["Loading", "BadNews", "Play", "PlayBig", "ActionNotifier", "TapAnimation", "BugReport", "ReportBtn", "Timeline", "SkipSection", "Playlist", "PlaylistBtn", "Prev", "Next", "Spacer", "AudioTracks", "Sound", "FullScreen", "Pip", "Chromecast", "SettingsBtn", "Settings", "RadialMenu", "ContextMenu", "AboutMenu", "ShareBtn", "Share", "Download", "LiveLogo", "ControlsPanel", "Fold", "Top", "TopLeft", "TopRight", "NearCenter", "CenterRight", "BottomControls", "BottomInner", "BottomLeft", "BottomRight", "Title", "Remaining", "Live", "SeekBack", "SeekForward", "SubtitleBtn"].forEach(function (this: any, e?: any): any { return f[e] = l(e); });
    return state.exports;
}
