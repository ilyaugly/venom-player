const themeInitializers: any = {"themes/ruclassic/interface": "getThemeRuclassic", "themes/classic/interface": "getThemeClassic", "themes/metro/interface": "getThemeMetro", "themes/modern/interface": "getThemeModern", "themes/simple/interface": "getThemeSimple", "themes/tuber/interface": "getThemeTuber", "themes/venom/interface": "getThemeVenom"};
const themeFactories: any = {
  "themes/ruclassic/interface": () => import("./getThemeRuclassic.mjs"),
  "themes/classic/interface": () => import("./getThemeClassic.mjs"),
  "themes/metro/interface": () => import("./getThemeMetro.mjs"),
  "themes/modern/interface": () => import("./getThemeModern.mjs"),
  "themes/simple/interface": () => import("./getThemeSimple.mjs"),
  "themes/tuber/interface": () => import("./getThemeTuber.mjs"),
  "themes/venom/interface": () => import("./getThemeVenom.mjs")
};

function __venomExport_hasOwn(this: any, object?: any,key?: any): any{return Object.prototype.hasOwnProperty.call(object,key);}
function __venomExport_defineExports(this: any, exports?: any,getters?: any): any{for(const key in getters)if(__venomExport_hasOwn(getters,key)&&!__venomExport_hasOwn(exports,key))Object.defineProperty(exports,key,{enumerable:true,get:getters[key]});}
function __venomExport_markModule(this: any, exports?: any): any{if(typeof Symbol!=='undefined'&&Symbol.toStringTag)Object.defineProperty(exports,Symbol.toStringTag,{value:'Module'});Object.defineProperty(exports,'__esModule',{value:true});}
function __venomExport_defaultGetter(this: any, value?: any): any{const getter: any=value&&value.__esModule?function(this: any): any{return value.default;}:function(this: any): any{return value;};__venomExport_defineExports(getter,{a:getter});return getter;}
const contexts: any = new WeakMap();
export function getThemeContext(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).exports;
    const state: any = { exports: {} };
    contexts.set(context, state);
    var e: any = state, t: any = state.exports, n: any = context;
    var r: any = { "./theme-ruclassic": ["themes/ruclassic/interface", ["theme-ruclassic"]], "./theme-ruclassic.jsx": ["themes/ruclassic/interface", ["theme-ruclassic"]], "./theme-classic": ["themes/classic/interface", ["theme-classic"]], "./theme-classic.jsx": ["themes/classic/interface", ["theme-classic"]], "./theme-metro": ["themes/metro/interface", ["theme-metro"]], "./theme-metro.jsx": ["themes/metro/interface", ["theme-metro"]], "./theme-modern": ["themes/modern/interface", ["theme-modern"]], "./theme-modern.jsx": ["themes/modern/interface", ["theme-modern"]], "./theme-simple": ["themes/simple/interface", ["theme-simple"]], "./theme-simple.jsx": ["themes/simple/interface", ["theme-simple"]], "./theme-tuber": ["themes/tuber/interface", ["theme-tuber"]], "./theme-tuber.jsx": ["themes/tuber/interface", ["theme-tuber"]], "./theme-venom": ["themes/venom/interface", ["theme-venom"]], "./theme-venom.jsx": ["themes/venom/interface", ["theme-venom"]] }; function i(this: any, e?: any): any { try {
    if (!__venomExport_hasOwn(r, e))
        return Promise.resolve().then(function (this: any): any { var t: any = new Error("Cannot find module '" + e + "'"); throw t.code = "MODULE_NOT_FOUND", t; });
}
catch (e: any) {
    return Promise.reject(e);
} var t: any = r[e], i: any = t[0]; return n.loadChunk(t[1][0]).then(() => themeFactories[i]()).then((module: any) => module[themeInitializers[i]](n)); } i.keys = function (this: any): any { return Object.keys(r); }, i.id = 7179, e.exports = i;
    return state.exports;
}
