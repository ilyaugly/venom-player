import { slicedToArrayHelper as __venomDirect0 } from "../helper-modules/slicedToArrayHelper.mjs";
import { toConsumableArrayHelper as __venomDirect1 } from "../helper-modules/toConsumableArrayHelper.mjs";
import { installRegeneratorRuntime as __venomDirect2 } from "./installRegeneratorRuntime.mjs";
function __venomExport_defineExports(this: any, exports?: any, getters?: any): any { for (const key in getters) if (Object.prototype.hasOwnProperty.call(getters,key) && !Object.prototype.hasOwnProperty.call(exports,key)) Object.defineProperty(exports,key,{enumerable:true,get:getters[key]}); }
function __venomExport_defaultGetter(this: any, value?: any): any { const getter: any=value && value.__esModule ? function(this: any): any{return value.default;} : function(this: any): any{return value;}; __venomExport_defineExports(getter,{a:getter}); return getter; }
const contexts: any = new WeakMap();
export function getArrayHelpers(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    const initialExports: any = state.value;
    
    __venomExport_defineExports(initialExports, { HV: function (this: any): any { return s; }, Ro: function (this: any): any { return f; }, TF: function (this: any): any { return m; }, ce: function (this: any): any { return d; }, eb: function (this: any): any { return h; }, ic: function (this: any): any { return v; }, qP: function (this: any): any { return p; }, xS: function (this: any): any { return l; }, y1: function (this: any): any { return g; } });
    var r: any = __venomDirect0, i: any = __venomDirect1, o: any = __venomDirect2(context), a: any = __venomExport_defaultGetter(o), s: any = function (this: any, e?: any): any { return e[e.length - 1]; }, c: any = parseInt, u: any = function (this: any, e?: any, t?: any): any { return c(e) - c(t); }, l: any = function (this: any, e?: any): any { return function (this: any, t?: any, n?: any): any { return t[e] - n[e]; }; }, f: any = function (this: any, e?: any): any { return function (this: any, t?: any, n?: any): any { return n[e] - t[e]; }; }, d: any = function (this: any, e?: any): any { for (var t: any = (0, i.A)(e).sort(u), n: any = [[t.shift()]], r = 0, o: any = t; r < o.length; r++) {
        var a: any = o[r], l: any = s(n);
        c(s(l)) + 1 === c(a) ? l.push(a) : n.push([a]);
    } return n; }, h: any = function (this: any, e?: any): any { return d(e).map(function (this: any, e?: any): any { return [e[0], s(e)]; }); }, p: any = function (this: any, e?: any, t?: any): any { for (var n = 0, i: any = e; n < i.length; n++)
        for (var o: any = (0, r.A)(i[n], 2), a: any = o[0], s: any = o[1], c: any = a; c <= s; c++)
            t(c); }, v: any = function (this: any, e?: any): any { return e.map(function (this: any, e?: any): any { return 1 == e.length ? e[0] : e[0] + "-" + s(e); }); };
    function m(this: any, e?: any, t?: any): any { var n: any = e.findIndex(t); if (n > -1)
        return e.splice(n, 1)[0]; }
    function g(this: any, e?: any): any { for (var t: any = Array(e), n = 0; n < e; n++)
        t[n] = n; return t; }
    var b: any = Symbol.iterator, y: any = Array.prototype;
    y[b] || (y[b] = a().mark(function e(this: any): any { var t: any; return a().wrap(function (this: any, e?: any): any { for (;;)
        switch (e.prev = e.next) {
            case 0: t = 0;
            case 1:
                if (!(t < this.length)) {
                    e.next = 3;
                    break;
                }
                return e.next = 2, this[t];
            case 2:
                t++, e.next = 1;
                break;
            case 3:
            case "end": return e.stop();
        } }, e, this); }));
    return state.value;
}
