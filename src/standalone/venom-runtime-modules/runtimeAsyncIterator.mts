import { GeneratorValue as __venomDirect0 } from "../data-modules/GeneratorValue.mjs";
import { generatorDefineMethod as __venomDirect1 } from "./generatorDefineMethod.mjs";
const e: any = { exports: {} };
var r: any = __venomDirect0, i: any = __venomDirect1; e.exports = function e(this: any, t: any, n: any) { function o(this: any, e: any, i: any, a: any, s: any) { try {
    var c: any = t[e](i), u: any = c.value;
    return u instanceof r ? n.resolve(u.v).then(function (this: any, e: any) { o("next", e, a, s); }, function (this: any, e: any) { o("throw", e, a, s); }) : n.resolve(u).then(function (this: any, e: any) { Reflect.set(Object(c), "value", e, c), a(c); }, function (this: any, e: any) { return o("throw", e, a, s); });
}
catch (e: any) {
    s(e);
} } var receiver: any = this == null ? globalThis : Object(this); var a: any; receiver.next || (i(e.prototype), i(e.prototype, "function" == typeof Symbol && Symbol.asyncIterator || "@asyncIterator", function (this: any) { return this == null ? globalThis : Object(this); })), i(receiver, "_invoke", function (this: any, e: any, t: any, r: any) { function i(this: any) { return new n(function (this: any, t: any, n: any) { o(e, r, t, n); }); } return a = a ? a.then(i, i) : i(); }, !0); }, e.exports.__esModule = !0, e.exports.default = e.exports; 
const runtimeAsyncIterator: any = e.exports;
export { runtimeAsyncIterator };
