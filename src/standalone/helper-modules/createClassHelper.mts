import { toPropertyKeyHelper as __venomDirect0 } from "./toPropertyKeyHelper.mjs";
const t = {} as {readonly A: typeof o};
Object.defineProperty(t, "A", { enumerable: true, get: function () { return o; } });
    var r = __venomDirect0;
    function i(e: object, t: (PropertyDescriptor & {key: PropertyKey})[]) { for (var n = 0; n < t.length; n++) {
        var i = t[n];
        i.enumerable = i.enumerable || !1, i.configurable = !0, "value" in i && (i.writable = !0), Object.defineProperty(e, (0, r.A)(i.key), i);
    } }
    function o<T extends {prototype: object}>(e: T, t?: (PropertyDescriptor & {key: PropertyKey})[] | null, n?: (PropertyDescriptor & {key: PropertyKey})[] | null): T { return t && i(e.prototype, t), n && i(e, n), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
export { t as createClassHelper };
