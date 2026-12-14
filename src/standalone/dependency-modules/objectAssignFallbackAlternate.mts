import { objectKeysAlternate as __venomDirect0 } from "./objectKeysAlternate.mjs";
import { requireDefinedAlternate as __venomDirect1 } from "./requireDefinedAlternate.mjs";
var r = __venomDirect0, i = __venomDirect1, o = Math.max;
export const objectAssignFallbackAlternate = [function (e: Record<string, unknown>, t: Record<string, unknown>) { var n: unknown, a, s, c = o(arguments.length, 2); for (e = Object(i(e)), s = function (r: string) { try {
        e[r] = t[r];
    }
    catch (e) {
        n || (n = e);
    } }, a = 1; a < c; ++a)
        r(t = arguments[a]).forEach(s); if (void 0 !== n)
        throw n; return e; }][0];
