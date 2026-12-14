import { arrayLikeToArrayHelper as __venomDirect0 } from "./arrayLikeToArrayHelper.mjs";
const t = {} as {readonly A: typeof i};
Object.defineProperty(t, "A", { enumerable: true, get: function () { return i; } });
    var r = __venomDirect0;
    function i(e: unknown, t?: number | null): unknown[] | undefined { if (e) {
        if ("string" == typeof e)
            return (0, r.A)(e, t);
        var n = {}.toString.call(e).slice(8, -1);
        return "Object" === n && (e as {constructor?: Function}).constructor && (n = (e as {constructor: Function}).constructor.name), "Map" === n || "Set" === n ? Array.from(e as Iterable<unknown>) : "Arguments" === n || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n) ? (0, r.A)(e as ArrayLike<unknown>, t) : void 0;
    } }
export { t as unsupportedIterableToArrayHelper };
