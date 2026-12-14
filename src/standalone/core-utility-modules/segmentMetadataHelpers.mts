import { slicedToArrayHelper as __venomDirect0 } from "../helper-modules/slicedToArrayHelper.mjs";
const t: any = {};
for (const [key, get] of Object.entries({ B: function (this: any) { return i; }, q: function (this: any) { return a; } })) Object.defineProperty(t, key, { enumerable: true, get });
    var r: any = __venomDirect0;
    function i(this: any, e: any) { var t: any = e.mediaType; if (e.mediaInfo.streamInfo.manifestInfo.isDynamic) {
        var n: any = e.url.match(/\/(\d+)-(\d+)\.webm$/).map(function (this: any, e: any) { return +e; }), i: any = (0, r.A)(n, 3);
        return i[0], { type: t, level: i[1], sn: i[2] };
    } return { type: t, level: o(e), sn: e.index }; }
    var o: any = function (this: any, e: any) { return "audio" === e.mediaType ? e.mediaInfo.index : e.quality; }, a: any = function (this: any, e: any) { var t: any, n: any, r: any; return null != e && null != (t = e.error) && t.message ? null != (n = e.error.data) && null != (n = n.response) && n.statusText ? e.error.message + " (" + (null == (r = e.error.data) || null == (r = r.response) ? void 0 : r.statusText) + ")" : e.error.message : e; };
export { t as segmentMetadataHelpers };
