// Explicit lazy initialization. Importing this module does not touch browser state.
const contexts: any = new WeakMap();
export function installArrayFrom(this: any, context: any) {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    var e: any, t: any, n: any, r: any; Array.from || (Reflect.set(Array, "from", (e = Object.prototype.toString, t = function (this: any, t: any) { return "function" == typeof t || "[object Function]" === e.call(t); }, n = Math.pow(2, 53) - 1, r = function (this: any, e: any) { var t: any, r: any = (t = Number(e), isNaN(t) ? 0 : 0 !== t && isFinite(t) ? (0 < t ? 1 : -1) * Math.floor(Math.abs(t)) : t); return Math.min(Math.max(r, 0), n); }, function (this: any, e: any) { var n: any = Object(e); if (null == e)
    throw new TypeError("Array.from requires an array-like object - not null or undefined"); var i: any, o: any = 1 < arguments.length ? arguments[1] : void 0; if (void 0 !== o) {
    if (!t(o))
        throw new TypeError("Array.from: when provided, the second argument must be a function");
    2 < arguments.length && (i = arguments[2]);
} for (var a: any, s: any = r(n.length), c: any = t(this) ? Object(new this(s)) : new Array(s), u = 0; u < s;)
    a = n[u], Reflect.set(c, u, o ? void 0 === i ? o(a, u) : o.call(i, a, u) : a), u += 1; return Reflect.set(c, "length", s), c; })));
    return state.value;
}
