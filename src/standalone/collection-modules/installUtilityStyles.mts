import { getStyleLoader as __venomDirect0 } from "../collection-fixes/getStyleLoader.mjs";
import { stylesUtilityClassesCss as __venomDirect1 } from "../css-modules/stylesUtilityClassesCss.mjs";
function __venomExport_defineExports(this: any, exports?: any, getters?: any): any { for (const key in getters) if (Object.prototype.hasOwnProperty.call(getters,key) && !Object.prototype.hasOwnProperty.call(exports,key)) Object.defineProperty(exports,key,{enumerable:true,get:getters[key]}); }
function __venomExport_defaultGetter(this: any, value?: any): any { const getter: any=value && value.__esModule ? function(this: any): any{return value.default;} : function(this: any): any{return value;}; __venomExport_defineExports(getter,{a:getter}); return getter; }
const contexts: any = new WeakMap();
export function installUtilityStyles(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    const initialExports: any = state.value;
    
    var r: any = __venomDirect0(context), i: any = __venomExport_defaultGetter(r), o: any = __venomDirect1, a: any = __venomExport_defaultGetter(o);
    i()(a(), { injectType: "singletonStyleTag", insert: "head", singleton: !0 }), initialExports.A = a().locals || {};
    return state.value;
}
