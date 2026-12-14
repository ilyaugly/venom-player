import { isDefinedAlternate as __venomDirect0 } from "../modules/isDefinedAlternate.mjs";
var r = __venomDirect0, i = Array.prototype.forEach, o = Object.create;
export const mergeEnumerableKeys = [function (e: unknown) { var t: Record<string, unknown> = o(null); return i.call(arguments, function (e: unknown) { r(e) && function (e: Record<string, unknown>, t: Record<string, unknown>) { var n; for (n in e)
        t[n] = e[n]; }(Object(e), t); }), t; }][0];
