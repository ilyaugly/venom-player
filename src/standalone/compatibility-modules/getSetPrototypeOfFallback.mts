import { isObjectOrFunction as __venomDirect0 } from "../modules/isObjectOrFunction.mjs";
import { requireDefinedAlternate as __venomDirect1 } from "../dependency-modules/requireDefinedAlternate.mjs";
import { getObjectCreate as __venomDirect2 } from "./getObjectCreate.mjs";
const contexts: any = new WeakMap();
export function getSetPrototypeOfFallback(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    
    var r: any, i: any, o: any, a: any, s: any = __venomDirect0, c: any = __venomDirect1, u: any = Object.prototype.isPrototypeOf, l: any = Object.defineProperty, f: any = { configurable: !0, enumerable: !1, writable: !0, value: void 0 };
    r = function (this: any, e?: any, t?: any): any { if (c(e), null === t || s(t))
        return e; throw new TypeError("Prototype must be null or an object"); }, state.value = (i = function (this: any): any { var e: any, t: any = Object.create(null), n: any = {}, r: any = Object.getOwnPropertyDescriptor(Object.prototype, "__proto__"); if (r) {
        try {
            (e = r.set).call(t, n);
        }
        catch (e: any) { }
        if (Object.getPrototypeOf(t) === n)
            return { set: e, level: 2 };
    } return t.__proto__ = n, Object.getPrototypeOf(t) === n ? { level: 2 } : ((t = {} as any).__proto__ = n, Object.getPrototypeOf(t) === n && { level: 1 }); }(), i ? (2 === i.level ? i.set ? (a = i.set, o = function (this: any, e?: any, t?: any): any { return a.call(r(e, t), t), e; }) : o = function (this: any, e?: any, t?: any): any { return r(e, t).__proto__ = t, e; } : o = function e(this: any, t?: any, n?: any): any { var i: any; return r(t, n), (i = u.call((e as any).nullPolyfill, t)) && delete (e as any).nullPolyfill.__proto__, null === n && (n = (e as any).nullPolyfill), t.__proto__ = n, i && l((e as any).nullPolyfill, "__proto__", f), t; }, Object.defineProperty(o, "level", { configurable: !1, enumerable: !1, writable: !1, value: i.level })) : null), __venomDirect2(context);
    return state.value;
}
