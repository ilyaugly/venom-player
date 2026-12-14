declare const hasOwnProperty: typeof Object.prototype.hasOwnProperty;
import { isPrototypeObject as __venomDirect0 } from "../modules/isPrototypeObject.mjs";
var r = __venomDirect0;
export const isCallableFunction = [function (e: unknown): boolean { if ("function" != typeof e)
        return !1; if (!hasOwnProperty.call(e, "length"))
        return !1; try {
        if ("number" != typeof e.length)
            return !1;
        if ("function" != typeof e.call)
            return !1;
        if ("function" != typeof e.apply)
            return !1;
    }
    catch (e) {
        return !1;
    } return !r(e); }][0];
