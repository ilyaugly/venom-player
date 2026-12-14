import { typeOfHelper as __venomDirect0 } from "../model-modules/typeOfHelper.mjs";
const t = {} as {readonly A: typeof i};
Object.defineProperty(t, "A", { enumerable: true, get: function () { return i; } });
    var r = __venomDirect0;
    function i(e: unknown): PropertyKey { var t = function (e: unknown) { if ("object" != (0, r.A)(e) || !e)
        return e; var t = (e as {[Symbol.toPrimitive]?: (hint: string) => unknown})[Symbol.toPrimitive]; if (void 0 !== t) {
        var n = t.call(e, "string");
        if ("object" != (0, r.A)(n))
            return n;
        throw new TypeError("@@toPrimitive must return a primitive value.");
    } return String(e); }(e); return "symbol" == (0, r.A)(t) ? t as symbol : (t as string) + ""; }
export { t as toPropertyKeyHelper };
