const t = {} as {readonly A: typeof r};
function r(e: Record<PropertyKey, unknown> | null | undefined, t: PropertyKey[]): Record<PropertyKey, unknown> { if (null == e)
        return {}; var n, r, i = function (e: Record<PropertyKey, unknown> | null | undefined, t: PropertyKey[]) { if (null == e)
        return {}; var n: Record<PropertyKey, unknown> = {}; for (var r in e)
        if ({}.hasOwnProperty.call(e, r)) {
            if (-1 !== t.indexOf(r))
                continue;
            n[r] = e[r];
        } return n; }(e, t); if (Object.getOwnPropertySymbols) {
        var o = Object.getOwnPropertySymbols(e);
        for (r = 0; r < o.length; r++)
            n = o[r], -1 === t.indexOf(n) && {}.propertyIsEnumerable.call(e, n) && (i[n] = e[n]);
    } return i; }
    Object.defineProperty(t, "A", { enumerable: true, get: function () { return r; } });
export { t as objectWithoutPropertiesHelper };
