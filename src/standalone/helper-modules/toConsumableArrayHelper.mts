import { arrayLikeToArrayHelper as __venomDirect0 } from "./arrayLikeToArrayHelper.mjs";
import { iterableToArrayHelper as __venomDirect1 } from "../model-modules/iterableToArrayHelper.mjs";
import { unsupportedIterableToArrayHelper as __venomDirect2 } from "./unsupportedIterableToArrayHelper.mjs";
const t = {} as {readonly A: typeof a};
Object.defineProperty(t, "A", { enumerable: true, get: function () { return a; } });
    var r = __venomDirect0, i = __venomDirect1, o = __venomDirect2;
    function a(e: unknown): unknown[] { return function (e: unknown) { if (Array.isArray(e))
        return (0, r.A)(e); }(e) || (0, i.A)(e as Iterable<unknown> & ArrayLike<unknown>) || (0, o.A)(e) || function () { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }(); }
export { t as toConsumableArrayHelper };
