import * as themeLoaderOps from "../../typed/themes/theme-loader.ts";
import * as themeSelectionOps from "../../typed/themes/theme-selection.ts";
import { getDefaultOptions as __venomDirect0 } from "../theme-modules/getDefaultOptions.mjs";
import { getLocalizedLabels as __venomDirect1 } from "../compatibility-modules/getLocalizedLabels.mjs";
import { getThemeContext as __venomDirect2 } from "../theme-modules/getThemeContext.mjs";
function __venomExport_hasOwn(this: any, object?: any,key?: any): any{return Object.prototype.hasOwnProperty.call(object,key);}
function __venomExport_defineExports(this: any, exports?: any,getters?: any): any{for(const key in getters)if(__venomExport_hasOwn(getters,key)&&!__venomExport_hasOwn(exports,key))Object.defineProperty(exports,key,{enumerable:true,get:getters[key]});}
function __venomExport_markModule(this: any, exports?: any): any{if(typeof Symbol!=='undefined'&&Symbol.toStringTag)Object.defineProperty(exports,Symbol.toStringTag,{value:'Module'});Object.defineProperty(exports,'__esModule',{value:true});}
function __venomExport_defaultGetter(this: any, value?: any): any{const getter: any=value&&value.__esModule?function(this: any): any{return value.default;}:function(this: any): any{return value;};__venomExport_defineExports(getter,{a:getter});return getter;}
const contexts: any = new WeakMap();
export function getThemeLoader(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).exports;
    const state: any = { exports: {} };
    contexts.set(context, state);
    var e: any = state, t: any = state.exports, n: any = context;
    __venomExport_defineExports(t, { A4: function (this: any): any { return s; }, EQ: function (this: any): any { return c; }, Kk: function (this: any): any { return a; }, Mc: function (this: any): any { return f; } });
    var r: any, i: any = __venomDirect0(n), o: any = __venomDirect1(n), a: any = {}, s: any = {};
    function c(this: any, e?: any): any { u = l(e); return themeLoaderOps.loadTheme(e, u, __venomDirect2(n), function (this: any): any { return i.rE; }, o.Q, function (this: any, icons?: any): any { a = icons; }, function (this: any, controls?: any): any { s = controls; }, function (this: any): any { return r; }, function (this: any, styles?: any): any { r = styles; }); }
    var u: any = "venom", l: any = function (this: any, e?: any): any { return themeSelectionOps.normalizeTheme(e); }, f: any = { get modern(): any { return "modern" === u; }, get venom(): any { return "venom" === u; }, get classic(): any { return "classic" === u; }, get metro(): any { return "metro" === u; }, get simple(): any { return "simple" === u; }, get tuber(): any { return "tuber" === u; } };
    return state.exports;
}
