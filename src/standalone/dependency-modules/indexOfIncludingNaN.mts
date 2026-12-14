import { numberIsNaN as __venomDirect0 } from "./numberIsNaN.mjs";
import { toNonNegativeInteger as __venomDirect1 } from "./toNonNegativeInteger.mjs";
import { requireDefinedAlternate as __venomDirect2 } from "./requireDefinedAlternate.mjs";
var r = __venomDirect0, i = __venomDirect1, o = __venomDirect2, a = Array.prototype.indexOf, s = Object.prototype.hasOwnProperty, c = Math.abs, u = Math.floor;
export const indexOfIncludingNaN = [function (this: ArrayLike<unknown>, e: unknown) { var t, n, l, f; if (!r(e))
        return a.apply(this, arguments as any); for (n = i((o(this) as ArrayLike<unknown>).length), l = arguments[1], t = l = isNaN(l) ? 0 : l >= 0 ? u(l) : i(this.length) - u(c(l)); t < n; ++t)
        if (s.call(this, t) && (f = this[t], r(f)))
            return t; return -1; }][0];
