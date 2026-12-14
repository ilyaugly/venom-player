import { supportsSetPrototypeOf as __venomDirect0 } from "../modules/supportsSetPrototypeOf.mjs";
import { getSetPrototypeOfFallback as __venomDirect1 } from "./getSetPrototypeOfFallback.mjs";
const contexts: any = new WeakMap();
export function getObjectCreate(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    
    var r: any, i: any, o: any, a: any, s: any = Object.create;
    __venomDirect0() || (r = __venomDirect1(context)), state.value = r ? 1 !== r.level ? s : (i = {}, o = {}, a = { configurable: !1, enumerable: !1, writable: !0, value: void 0 }, Object.getOwnPropertyNames(Object.prototype).forEach(function (this: any, e?: any): any { o[e] = "__proto__" !== e ? a : { configurable: !0, enumerable: !1, writable: !0, value: void 0 }; }), Object.defineProperties(i, o), Object.defineProperty(r, "nullPolyfill", { configurable: !1, enumerable: !1, writable: !1, value: i }), function (this: any, e?: any, t?: any): any { return s(null === e ? i : e, t); }) : s;
    return state.value;
}
