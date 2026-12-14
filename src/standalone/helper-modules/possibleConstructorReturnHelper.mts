import { typeOfHelper as __venomDirect0 } from "../model-modules/typeOfHelper.mjs";
const t = {} as {readonly A: typeof i};
Object.defineProperty(t, "A", { enumerable: true, get: function () { return i; } });
    var r = __venomDirect0;
    function i(e: unknown, t: unknown): unknown { if (t && ("object" == (0, r.A)(t) || "function" == typeof t))
        return t; if (void 0 !== t)
        throw new TypeError("Derived constructors may only return object or undefined"); return function (e: unknown) { if (void 0 === e)
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); return e; }(e); }
export { t as possibleConstructorReturnHelper };
