
const e: any = { exports: {} };
var t: any = function (this: any, n?: any, r?: any, i?: any, o?: any): any { var a: any = Object.defineProperty; try {
    a({}, "", {});
}
catch (n: any) {
    a = 0;
} e.exports = t = function (this: any, e?: any, n?: any, r?: any, i?: any): any { function o(this: any, n?: any, r?: any): any { t(e, n, function (this: any, e?: any): any { var receiver: any = this == null ? globalThis : Object(this); return receiver._invoke(n, r, e); }); } n ? a ? a(e, n, { value: r, enumerable: !i, configurable: !i, writable: !i }) : (e == null ? e[n] = r : Reflect.set(Object(e), n, r, e)) : (o("next", 0), o("throw", 1), o("return", 2)); }, e.exports.__esModule = !0, e.exports.default = e.exports, t(n, r, i, o); }; e.exports = t, e.exports.__esModule = !0, e.exports.default = e.exports; 
const generatorDefineMethod: any = e.exports;
export { generatorDefineMethod };
