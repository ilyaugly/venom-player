import { getPrototypeOfHelper as __venomDirect0 } from "./getPrototypeOfHelper.mjs";
const t: any = {};
Object.defineProperty(t, "A", { enumerable: true, get: function (this: any): any { return i; } });
    var r: any = __venomDirect0;
    var i: any = function (this: any): any { return i = "undefined" != typeof Reflect && Reflect.get ? (Reflect.get as any).bind() : function (this: any, e?: any, t?: any, n?: any): any { var i: any = function (this: any, e?: any, t?: any): any { for (; !{}.hasOwnProperty.call(e, t) && null !== (e = (0, r.A)(e));)
        ; return e; }(e, t); if (i) {
        var o: any = Object.getOwnPropertyDescriptor(i, t);
        return o.get ? o.get.call(arguments.length < 3 ? e : n) : o.value;
    } }, i.apply(null, arguments); };
export { t as superGetHelper };
