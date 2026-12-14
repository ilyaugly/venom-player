import { toPropertyKeyHelper as __venomDirect0 } from "./toPropertyKeyHelper.mjs";
const t = {} as {readonly A: typeof i};
Object.defineProperty(t, "A", { enumerable: true, get: function () { return i; } });
    var r = __venomDirect0;
    function i<T extends object>(e: T, t: PropertyKey, n: unknown): T { return (t = (0, r.A)(t)) in e ? Object.defineProperty(e, t, { value: n, enumerable: !0, configurable: !0, writable: !0 }) : (e as Record<PropertyKey, unknown>)[t] = n, e; }
export { t as definePropertyHelper };
