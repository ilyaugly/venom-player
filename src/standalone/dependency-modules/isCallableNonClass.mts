import { isCallableFunction as __venomDirect0 } from "./isCallableFunction.mjs";
var r = __venomDirect0, i = /^\s*class[\s{/}]/, o = Function.prototype.toString;
export const isCallableNonClass = [function (e: unknown): boolean { return !!r(e) && !i.test(o.call(e)); }][0];
