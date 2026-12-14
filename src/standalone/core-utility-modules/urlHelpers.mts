import { slicedToArrayHelper as __venomDirect0 } from "../helper-modules/slicedToArrayHelper.mjs";
const t: any = {};
for (const [key, get] of Object.entries({ Y9: function (this: any) { return o; }, d: function (this: any) { return s; }, yd: function (this: any) { return i; } })) Object.defineProperty(t, key, { enumerable: true, get });
    var r: any = __venomDirect0;
    function i(this: any, e: any, t: any) { var n: any = a(e); return n.hostname = t, n.href; }
    function o(this: any, e: any, t: any, n: any) { var r: any = a(e); return r.searchParams.set(t, n), r.href; }
    var a: any = function (this: any, e: any) { return new URL(e, document.baseURI); };
    function s(this: any, e: any, t: any) { if ("https:" == location.protocol)
        for (var n = 0, i: any = Object.entries(e); n < i.length; n++) {
            var o: any = (0, r.A)(i[n], 2), a: any = o[0], c: any = o[1];
            c && (c.startsWith ? c.startsWith("http://") && console.warn(t + "." + a + " mixed content") : s(c, t + "." + a));
        } }
export { t as urlHelpers };
