    function r(e: Record<string, {length?: number} | null | false>) { for (var t in e) {
        var n = e[t];
        (!n && !1 !== n || 0 == (n as {length?: number}).length || "{}" == JSON.stringify(n)) && delete e[t];
    } }
    function i(e: Record<string, unknown>, t: Record<string, unknown>) { for (var n in t)
        if (e[n] !== t[n])
            return !1; return !0; }
export const objectCleanupHelpers = Object.defineProperties({}, { Z: { enumerable: true, get: function () { return r; } }, u: { enumerable: true, get: function () { return i; } } });
