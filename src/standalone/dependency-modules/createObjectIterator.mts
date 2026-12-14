import { requireFunction as __venomDirect0 } from "../unwrapped/requireFunction.mjs";
import { requireDefinedAlternate as __venomDirect1 } from "./requireDefinedAlternate.mjs";
var r = __venomDirect0, i = __venomDirect1, o = Function.prototype.bind, a = Function.prototype.call, s = Object.keys, c = Object.prototype.propertyIsEnumerable;
export const createObjectIterator = [function (e: any, t?: unknown) { return function (n: any, u: Function) { var l: string[], f = arguments[2], d = arguments[3]; return n = Object(i(n)), r(u), l = s(n), d && l.sort("function" == typeof d ? o.call(d, n) : void 0), "function" != typeof e && (e = l[e]), a.call(e, l, function (e: string, r: number) { return c.call(n, e) ? a.call(u, f, n[e], e, n, r) : t; }); }; }][0];
