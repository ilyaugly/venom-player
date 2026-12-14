import { isNotNullish as __venomDirect0 } from "../css-modules/../dependency-modules/../modules/../unwrapped/isNotNullish.mjs";
import { isCallableNonClass as __venomDirect1 } from "../css-modules/../dependency-modules/isCallableNonClass.mjs";
import { objectAssign as __venomDirect2 } from "../css-modules/../dependency-modules/objectAssign.mjs";
import { mergeEnumerableKeysAlternate as __venomDirect3 } from "../css-modules/../dependency-modules/mergeEnumerableKeysAlternate.mjs";
import { containsStringAlternate as __venomDirect4 } from "../css-modules/../dependency-modules/containsStringAlternate.mjs";
var r: any = __venomDirect0, i: any = __venomDirect1, o: any = __venomDirect2, a: any = __venomDirect3, s: any = __venomDirect4, c: any = function (this: any, e: any, t: any) { var n: any, i: any, c: any, u: any, l: any; return arguments.length < 2 || "string" != typeof e ? (u = t, t = e, e = null) : u = arguments[2], r(e) ? (n = s.call(e, "c"), i = s.call(e, "e"), c = s.call(e, "w")) : (n = c = !0, i = !1), l = { value: t, configurable: n, enumerable: i, writable: c }, u ? o(a(u), l) : l; };
    c.gs = function (this: any, e: any, t: any, n: any) { var c: any, u: any, l: any, f: any; return "string" != typeof e ? (l = n, n = t, t = e, e = null) : l = arguments[3], r(t) ? i(t) ? r(n) ? i(n) || (l = n, n = void 0) : n = void 0 : (l = t, t = n = void 0) : t = void 0, r(e) ? (c = s.call(e, "c"), u = s.call(e, "e")) : (c = !0, u = !1), f = { get: t, set: n, configurable: c, enumerable: u }, l ? o(a(l), f) : f; };
export { c as createPropertyDescriptorAlternate };
