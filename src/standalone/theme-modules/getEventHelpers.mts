import { createClassHelper as __venomDirect0 } from "../helper-modules/createClassHelper.mjs";
import { possibleConstructorReturnHelper as __venomDirect1 } from "../helper-modules/possibleConstructorReturnHelper.mjs";
import { getPrototypeOfHelper as __venomDirect2 } from "../helper-modules/getPrototypeOfHelper.mjs";
import { superGetHelper as __venomDirect3 } from "../helper-modules/superGetHelper.mjs";
import { inheritsHelper as __venomDirect4 } from "../helper-modules/inheritsHelper.mjs";
import { eventEmitter as __venomDirect5 } from "../helper-modules/eventEmitter.mjs";
import { getReportingHelpers as __venomDirect6 } from "./getReportingHelpers.mjs";
function __venomExport_hasOwn(this: any, object?: any,key?: any): any{return Object.prototype.hasOwnProperty.call(object,key);}
function __venomExport_defineExports(this: any, exports?: any,getters?: any): any{for(const key in getters)if(__venomExport_hasOwn(getters,key)&&!__venomExport_hasOwn(exports,key))Object.defineProperty(exports,key,{enumerable:true,get:getters[key]});}
function __venomExport_markModule(this: any, exports?: any): any{if(typeof Symbol!=='undefined'&&Symbol.toStringTag)Object.defineProperty(exports,Symbol.toStringTag,{value:'Module'});Object.defineProperty(exports,'__esModule',{value:true});}
function __venomExport_defaultGetter(this: any, value?: any): any{const getter: any=value&&value.__esModule?function(this: any): any{return value.default;}:function(this: any): any{return value;};__venomExport_defineExports(getter,{a:getter});return getter;}
const contexts: any = new WeakMap();
export function getEventHelpers(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).exports;
    const state: any = { exports: {} };
    contexts.set(context, state);
    var e: any = state, t: any = state.exports, n: any = context;
    __venomExport_defineExports(t, { EU: function (this: any): any { return g; }, N7: function (this: any): any { return v; }, Oo: function (this: any): any { return m; }, cb: function (this: any): any { return h; }, wj: function (this: any): any { return p; } });
    var r: any = __venomDirect0, i: any = __venomDirect1, o: any = __venomDirect2, a: any = __venomDirect3, s: any = __venomDirect4, c: any = __venomDirect5, u: any = __venomExport_defaultGetter(c), l: any = __venomDirect6(n);
    var f: any = function (this: any): any { try {
        var e: any = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function (this: any): any { }));
    }
    catch (e: any) { } return (f = function (this: any): any { return !!e; })(); };
    function d(this: any, e?: any, t?: any, n?: any, r?: any): any { var i: any = (0, a.A)((0, o.A)(1 & r ? e.prototype : e), t, n); return 2 & r && "function" == typeof i ? function (this: any, e?: any): any { return i.apply(n, e); } : i; }
    var h: any = function (this: any, e?: any): any { return new Promise(function (this: any, t?: any): any { return setTimeout(t, e); }); }, p: any = function (this: any, e?: any, t?: any): any { return new Promise(function (this: any, n?: any, r?: any): any { e.then(n, r), setTimeout(r, t); }); }, v: any = function (this: any, e?: any, t?: any, n?: any): any { return new Promise(function (this: any, r?: any, i?: any): any { var o: any = Array.isArray(t) ? t : [t], a: any = function (this: any, t?: any): any { return o.forEach(function (this: any, n?: any): any { return e[t](n, s); }); }, s: any = function (this: any): any { o.length > 1 && a("off"), clearTimeout(c); for (var e: any = arguments.length, t: any = new Array(e), n = 0; n < e; n++)
        t[n] = arguments[n]; r(t); }; a("once"); var c: any = setTimeout(function (this: any): any { a("off"), i("timeout"); }, n); }); }, m: any = function (this: any, e?: any, t?: any, n?: any): any { e.addEventListener(t, function r(this: any, i?: any): any { e.removeEventListener(t, r), n(i); }); }, g: any = function (this: any, e?: any): any { function t(this: any, e?: any): any { var n: any, r: any, a: any, s: any; return r = this, a = t, a = (0, o.A)(a), (n = (0, i.A)(r, f() ? Reflect.construct(a, [], (0, o.A)(r).constructor) : a.apply(r, s)))._debugCode = e || "cn_" + n.constructor.name, n._listenErr("unhandled"), n; } (0, s.A)(t, e); var n: any = t.prototype; return n.removeAllListeners = function (this: any, e?: any): any { var n: any = arguments.length; return n ? d(t, "removeAllListeners", this, 3)([e]) : d(t, "removeAllListeners", this, 3)([]), n && b != e || this._listenErr("afterRmAll"), this; }, n._listenErr = function (this: any, e?: any): any { var t: any = this; this.on(b, function (this: any, n?: any): any { if (1 == t.listenerCount(b)) {
        var r: any = n || "<empty>";
        (0, l.M1)({ cat: "err", hit: e, sub: t._debugCode, label: r.message || r });
    } }); }, (0, r.A)(t); }(u()), b: any = "error";
    return state.exports;
}
