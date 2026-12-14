import { resolveGlobalObject as __venomDirect0 } from "../core-utility-modules/resolveGlobalObject.mjs";
var r = __venomDirect0, i: Record<string, boolean> = { object: !0, symbol: !0 };
    const exported = [function () { var e, t = r.Symbol; if ("function" != typeof t)
        return !1; e = t("test symbol"); try {
        String(e);
    }
    catch (e) {
        return !1;
    } return !!i[typeof t.iterator] && !!i[typeof t.toPrimitive] && !!i[typeof t.toStringTag]; }][0];
export { exported as supportsNativeSymbol };
