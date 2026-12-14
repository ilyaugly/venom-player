import { createClassHelper as __venomDirect0 } from "../helper-modules/createClassHelper.mjs";
import { toConsumableArrayHelper as __venomDirect1 } from "../helper-modules/toConsumableArrayHelper.mjs";
import { slicedToArrayHelper as __venomDirect2 } from "../helper-modules/slicedToArrayHelper.mjs";
import { getSourceSelection as __venomDirect3 } from "./getSourceSelection.mjs";
import { urlHelpers as __venomDirect4 } from "../core-utility-modules/urlHelpers.mjs";
function __venomExport_hasOwn(this: any, object?: any,key?: any): any{return Object.prototype.hasOwnProperty.call(object,key);}
function __venomExport_defineExports(this: any, exports?: any,getters?: any): any{for(const key in getters)if(__venomExport_hasOwn(getters,key)&&!__venomExport_hasOwn(exports,key))Object.defineProperty(exports,key,{enumerable:true,get:getters[key]});}
function __venomExport_markModule(this: any, exports?: any): any{if(typeof Symbol!=='undefined'&&Symbol.toStringTag)Object.defineProperty(exports,Symbol.toStringTag,{value:'Module'});Object.defineProperty(exports,'__esModule',{value:true});}
function __venomExport_defaultGetter(this: any, value?: any): any{const getter: any=value&&value.__esModule?function(this: any): any{return value.default;}:function(this: any): any{return value;};__venomExport_defineExports(getter,{a:getter});return getter;}
const contexts: any = new WeakMap();
export function getPlaylistParser(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).exports;
    const state: any = { exports: {} };
    contexts.set(context, state);
    var e: any = state, t: any = state.exports, n: any = context;
    __venomExport_defineExports(t, { yH: function (this: any): any { return v; }, vn: function (this: any): any { return m; }, GF: function (this: any): any { return g; } });
    var r: any = __venomDirect0, i: any = __venomDirect1, o: any = __venomDirect2, a: any = /^(\d+)x(\d+)$/, s: any = /\s*(.+?)\s*=((?:\".*?\")|.*?)(?:,|$)/g, c: any = function (this: any): any { function e(this: any, t?: any): any { for (var n in "string" == typeof t && (t = e.parseAttrList(t)), t)
        t.hasOwnProperty(n) && (this[n] = t[n]); } var t: any = e.prototype; return t.decimalInteger = function (this: any, e?: any): any { var t: any = parseInt(this[e], 10); return t > Number.MAX_SAFE_INTEGER ? 1 / 0 : t; }, t.hexadecimalInteger = function (this: any, e?: any): any { if (this[e]) {
        var t: any = (this[e] || "0x").slice(2);
        t = (1 & t.length ? "0" : "") + t;
        for (var n: any = new Uint8Array(t.length / 2), r: any = 0; r < t.length / 2; r++)
            n[r] = parseInt(t.slice(2 * r, 2 * r + 2), 16);
        return n;
    } return null; }, t.hexadecimalIntegerAsNumber = function (this: any, e?: any): any { var t: any = parseInt(this[e], 16); return t > Number.MAX_SAFE_INTEGER ? 1 / 0 : t; }, t.decimalFloatingPoint = function (this: any, e?: any): any { return parseFloat(this[e]); }, t.enumeratedString = function (this: any, e?: any): any { return this[e]; }, t.decimalResolution = function (this: any, e?: any): any { var t: any = a.exec(this[e]); if (null !== t)
        return { width: parseInt(t[1], 10), height: parseInt(t[2], 10) }; }, e.parseAttrList = function (this: any, e?: any): any { var t: any, n: any = {}; for (s.lastIndex = 0; null !== (t = s.exec(e));) {
        var r: any = t[2];
        0 === r.indexOf('"') && r.lastIndexOf('"') === r.length - 1 && (r = r.slice(1, -1)), n[t[1]] = r;
    } return n; }, (0, r.A)(e); }(), u: any = function (this: any): any { return (0, r.A)(function (this: any, e?: any): any { this.endCC = 0, this.endSN = 0, this.fragments = [], this.initSegment = null, this.live = !0, this.needSidxRanges = !1, this.startCC = 0, this.startSN = 0, this.startTimeOffset = null, this.targetduration = 0, this.totalduration = 0, this.type = null, this.url = e, this.version = null; }, [{ key: "hasProgramDateTime", get: function (this: any): any { return !(!this.fragments[0] || !Number.isFinite(this.fragments[0].programDateTime)); } }]); }(), l: any = { audio: { a3ds: !0, "ac-3": !0, "ac-4": !0, alac: !0, alaw: !0, dra1: !0, "dts+": !0, "dts-": !0, dtsc: !0, dtse: !0, dtsh: !0, "ec-3": !0, enca: !0, g719: !0, g726: !0, m4ae: !0, mha1: !0, mha2: !0, mhm1: !0, mhm2: !0, mlpa: !0, mp4a: !0, "raw ": !0, Opus: !0, samr: !0, sawb: !0, sawp: !0, sevc: !0, sqcp: !0, ssmv: !0, twos: !0, ulaw: !0 }, video: { avc1: !0, avc2: !0, avc3: !0, avc4: !0, avcp: !0, drac: !0, dvav: !0, dvhe: !0, encv: !0, hev1: !0, hvc1: !0, mjp2: !0, mp4v: !0, mvc1: !0, mvc2: !0, mvc3: !0, mvc4: !0, resv: !0, rv60: !0, s263: !0, svc1: !0, svc2: !0, "vc-1": !0, vp08: !0, vp09: !0 } }, f: any = __venomDirect3(n), d: any = __venomDirect4;
    function h(this: any, e?: any, t?: any, n?: any): any { return n ? t ? t(e) : e : (e && e.then || (e = Promise.resolve(e)), t ? e.then(t) : e); }
    function p(this: any, e?: any): any { return function (this: any): any { for (var t: any = [], n: any = 0; n < arguments.length; n++)
        t[n] = arguments[n]; try {
        return Promise.resolve(e.apply(this, t));
    }
    catch (e: any) {
        return Promise.reject(e);
    } }; }
    var v: any = p(function (this: any, e?: any): any { return h(k(e).then(function (this: any, t?: any): any { return function (this: any, e?: any, t?: any): any { return e.indexOf("#EXTINF:") > 0 || e.indexOf("#EXT-X-TARGETDURATION:") > 0 ? D(e, t) : function (this: any, e?: any, t?: any): any { var n: any = function (this: any, e?: any, t?: any): any { var n: any, r: any = []; for (T.lastIndex = 0; n = T.exec(e);) {
        var o: any, a: any = {}, s: any = a.attrs = new c(n[1]);
        a.url = M(n[2], t);
        var u: any = s.decimalResolution("RESOLUTION");
        u && (a.width = u.width, a.height = u.height), a.bitrate = s.decimalInteger("AVERAGE-BANDWIDTH") || s.decimalInteger("BANDWIDTH"), a.name = s.NAME, L((0, i.A)((s.CODECS || "").split(/[ ,]+/)), a), null != (o = a.videoCodec) && o.includes("avc1") && (a.videoCodec = I(a.videoCodec)), r.push(a);
    } return r; }(e, t); if (!n.length)
        return console.warn("no level found in manifest"), { levels: n, audioTracks: [] }; var r: any = function (this: any, e?: any, t?: any, n?: any, r?: any): any { void 0 === r && (r = []); var i: any, o: any = 0, a: any = []; for (O.lastIndex = 0; i = O.exec(e);) {
        var s: any = {}, u: any = new c(i[1]);
        if (u.TYPE === n) {
            if (s.groupId = u["GROUP-ID"], s.name = u.NAME, s.type = n, s.default = "YES" === u.DEFAULT, u.URI && (s.url = M(u.URI, t)), s.name || (s.name = s.lang), r.length) {
                var l: any = R(r, s.groupId);
                s.audioCodec = (null == l ? void 0 : l.codec) || r[0].codec;
            }
            s.id = o++, a.push(s);
        }
    } return a; }(e, t, "AUDIO", n.map(function (this: any, e?: any): any { return { id: e.attrs.AUDIO, codec: e.audioCodec }; })); return { levels: n, audioTracks: r }; }(e, t); }(t, e); }), function (this: any, e?: any): any { var t: any = [].concat((0, i.A)(e.levels), (0, i.A)(e.audioTracks)); function n(this: any, e?: any): any { for (var n: any = j(e), r: any = 0, i: any = t; r < i.length; r++) {
        var o: any = i[r].details, a: any = null == o ? void 0 : o.fragments.find(function (this: any, e?: any): any { return j(e.url) == n; });
        if (a)
            return a;
    } } if (!t.length)
        throw "empty"; if (e.levels[0].details)
        return n; var r: any = t.map(C); return new Promise(function (this: any, e?: any, t?: any): any { var i: any = function (this: any): any { return e(n); }, o: any = 0, a: any = function (this: any): any { ++o === r.length && t(); }; r.forEach(function (this: any, e?: any): any { return e.then(i, a); }); }); }); }), m: any = p(function (this: any, e?: any): any { return h(k(e), function (this: any, e?: any): any { for (var t: any = e.split("\n"), n: any = /-([va]\d+)\.m3u8/, r: any = new Map, i: any = new Set, a: any = 0; a < t.length; a++) {
        var s: any = t[a];
        if (y(s)) {
            var c: any = s.match(A), u: any = (0, o.A)(c, 3), l: any = u[1], f: any = u[2], d: any = t[a + 1].match(n)[1];
            r.set(d, l + "x" + f), a++;
        }
        else
            s.startsWith(w) && i.add(s.match(n)[1]);
    } return { v: r, a: i }; }); }), g: any = p(function (this: any, e?: any, t?: any): any { if (!1 !== t) {
        var n: any = t && "string" == typeof t;
        if (n || (window.btoa as any))
            return h(k(e), function (this: any, r?: any): any { var i: any, a: any = r.split("\n"), s: any = a.filter(y).map(function (this: any, e?: any): any { return e.match(A); }).filter(Boolean); if (s.length) {
                !function (this: any, e?: any, t?: any): any { for (var n: any = 0; n < e.length; n++) {
                    var r: any = e[n];
                    y(r) ? e[n + 1] = new URL(e[n + 1], t).href : r.startsWith(w) && (e[n] = r.replace(/\s*URI\s*="(.+?)"(,|$)/, function (this: any, e?: any, n?: any, r?: any): any { return 'URI="' + new URL(n, t) + '"' + r; }));
                } }(a, e);
                var c: any = {};
                null == (i = Object.defineProperty) || i.call(Object, c, "manifestUrl", { value: e, enumerable: !1 });
                for (var u: any = 0, l: any = s; u < l.length; u++) {
                    var h: any = l[u], p: any = (0, o.A)(h, 3), v: any = p[0], m: any = p[1], g: any = p[2];
                    c[(0, f.fn)({ width: m, height: g })] = n ? (0, d.Y9)(e, t, m + "x" + g) : x(a, v);
                }
                return c;
            } });
    } }), b: any = "#EXT-X-", y: any = function (this: any, e?: any): any { return e.startsWith(b + "STREAM-INF:"); }, _: any = b + "I-FRAME-STREAM-INF:", w: any = b + "MEDIA:", A: any = /,RESOLUTION=(\d+)x(\d+)/, k: any = function (this: any, e?: any): any { return fetch(e).then(function (this: any, e?: any): any { return e.text(); }); };
    function x(this: any, e?: any, t?: any): any { for (var n: any, r: any = 0, i: any = []; r < e.length;)
        n = e[r], y(n) ? (n.includes(t) && (i.push(n), i.push(e[r + 1])), r += 2) : (n.startsWith(_) ? n.includes(t) && i.push(n) : i.push(n), r += 1); return "data:application/vnd.apple.mpegurl;base64," + btoa(i.join("\n")); }
    var T: any = /#EXT-X-STREAM-INF:([^\n\r]*)[\r\n]+([^\r\n]+)/g, O: any = /#EXT-X-MEDIA:(.*)/g, E: any = new RegExp([/#EXTINF:\s*(\d*(?:\.\d+)?)(?:,(.*)\s+)?/.source, /|(?!#)([\S+ ?]+)/.source, /|#EXT-X-BYTERANGE:*(.+)/.source, /|#EXT-X-PROGRAM-DATE-TIME:(.+)/.source, /|#.*/.source].join(""), "g"), S: any = /(?:(?:#(EXTM3U))|(?:#EXT-X-(PLAYLIST-TYPE):(.+))|(?:#EXT-X-(MEDIA-SEQUENCE): *(\d+))|(?:#EXT-X-(TARGETDURATION): *(\d+))|(?:#EXT-X-(KEY):(.+))|(?:#EXT-X-(START):(.+))|(?:#EXT-X-(ENDLIST))|(?:#EXT-X-(DISCONTINUITY-SEQ)UENCE:(\d+))|(?:#EXT-X-(DIS)CONTINUITY))|(?:#EXT-X-(VERSION):(\d+))|(?:#EXT-X-(MAP):(.+))|(?:(#)([^:]*):(.*))|(?:(#)(.*))(?:.*)\r?\n?/, P: any = /\.(mp4|m4s|m4v|m4a)$/i, C: any = function (this: any, e?: any): any { return k(e.url).then(function (this: any, t?: any): any { return D(t, e.url, e); }); }, j: any = function (this: any, e?: any): any { var t: any = new URL(e); return t.pathname + t.search; };
    function L(this: any, e?: any, t?: any): any { ["video", "audio"].forEach(function (this: any, n?: any): any { var r: any = e.filter(function (this: any, e?: any): any { return function (this: any, e?: any, t?: any): any { var n: any = l[t]; return !!n && !0 === n[e.slice(0, 4)]; }(e, n); }); if (r.length) {
        var i: any = r.filter(function (this: any, e?: any): any { return 0 === e.lastIndexOf("avc1", 0) || 0 === e.lastIndexOf("mp4a", 0); });
        t[n + "Codec"] = i.length ? i[0] : r[0], e = e.filter(function (this: any, e?: any): any { return !r.includes(e); });
    } }), t.unknownCodecs = e; }
    function I(this: any, e?: any): any { var t: any = e.split("."); if (t.length < 3)
        return e; var n: any = (0, o.A)(t, 3), r: any = n[0], i: any = n[1], a: any = n[2], s: any = function (this: any, e?: any): any { return parseInt(e).toString(16); }; return r + "." + s(i) + s(a).padStart(4, "0"); }
    var M: any = function (this: any, e?: any, t?: any): any { return new URL(e, t).href; }, R: any = function (this: any, e?: any, t?: any): any { return (null == e ? void 0 : e.find(function (this: any, e?: any): any { return e.id === t; })) || null; };
    function D(this: any, e?: any, t?: any, n?: any): any { void 0 === n && (n = {}); var r: any = n, i: any = r.id, o: any = r.level, a: any = r.type, s: any = Number.isFinite(i) ? i : 0, l: any = function (this: any, e?: any, t?: any, n?: any, r?: any, i?: any): any { var o: any, a: any, s: any, l: any = 0, f: any = 0, d: any = new u(t), h: any = 0, p: any = null, v: any = new B, m: any = null; for (E.lastIndex = 0; a = E.exec(e);) {
        var g: any = a[1];
        if (g) {
            v.duration = parseFloat(g);
            var b: any = (" " + a[2]).slice(1);
            v.title = b || null, v.tagList.push(b ? ["INF", g, b] : ["INF", g]);
        }
        else if (a[3]) {
            if (Number.isFinite(v.duration)) {
                var y: any = l++;
                v.type = r, v.start = f, v.sn = y, v.level = n, v.cc = h, v.urlId = i, v.baseurl = t, v.relurl = (" " + a[3]).slice(1), N(v, p), d.fragments.push(v), p = v, f += v.duration, v = new B;
            }
        }
        else if (a[4])
            {}
        else if (a[5])
            v.rawProgramDateTime = (" " + a[5]).slice(1), v.tagList.push(["PROGRAM-DATE-TIME", v.rawProgramDateTime]), null === m && (m = d.fragments.length);
        else {
            for (a = a[0].match(S), s = 1; s < a.length && void 0 === a[s]; s++)
                ;
            var _: any = (" " + a[s + 1]).slice(1), w: any = (" " + a[s + 2]).slice(1);
            switch (a[s]) {
                case "#":
                    v.tagList.push(w ? [_, w] : [_]);
                    break;
                case "PLAYLIST-TYPE":
                    d.type = _.toUpperCase();
                    break;
                case "MEDIA-SEQUENCE":
                    l = d.startSN = parseInt(_);
                    break;
                case "TARGETDURATION":
                    d.targetduration = parseFloat(_);
                    break;
                case "VERSION":
                    d.version = parseInt(_);
                    break;
                case "EXTM3U": break;
                case "ENDLIST":
                    d.live = !1;
                    break;
                case "DIS":
                    h++, v.tagList.push(["DIS"]);
                    break;
                case "DISCONTINUITY-SEQ":
                    h = parseInt(_);
                    break;
                case "START":
                    var A: any = new c(_).decimalFloatingPoint("TIME-OFFSET");
                    Number.isFinite(A) && (d.startTimeOffset = A);
                    break;
                case "MAP":
                    var k: any = new c(_);
                    v.relurl = k.URI, v.baseurl = t, v.level = n, v.type = r, v.sn = "initSegment", d.initSegment = v, (v = new B).rawProgramDateTime = d.initSegment.rawProgramDateTime;
                    break;
                default: console.log("line parsed but not handled: " + a);
            }
        }
    } return null != (o = v = p) && o.relurl || (d.fragments.pop(), f -= v.duration), d.totalduration = f, d.averagetargetduration = f / d.fragments.length, d.endSN = l - 1, d.startCC = d.fragments[0] ? d.fragments[0].cc : 0, d.endCC = h, !d.initSegment && d.fragments.length && d.fragments.every(function (this: any, e?: any): any { return P.test(e.relurl); }) && (console.warn("MP4 fragments found but no init segment (probably no MAP, incomplete M3U8), trying to fetch SIDX"), (v = new B).relurl = d.fragments[0].relurl, v.baseurl = t, v.level = n, v.type = r, v.sn = "initSegment", d.initSegment = v, d.needSidxRanges = !0), m && function (this: any, e?: any, t?: any): any { for (var n: any = e[t], r: any = t - 1; r >= 0; r--) {
        var i: any = e[r];
        i.programDateTime = n.programDateTime - 1e3 * i.duration, n = i;
    } }(d.fragments, m), d; }(e, t, Number.isFinite(o) ? o : s, "AUDIO" === a ? "audio" : "main", s); if ("manifest" === a)
        return { levels: [{ url: t, details: l }], audioTracks: [], url: t }; n.details = l; }
    var B: any = function (this: any): any { return (0, r.A)(function (this: any): any { this._url = null, this.tagList = [], this.programDateTime = null, this.rawProgramDateTime = null; }, [{ key: "url", get: function (this: any): any { return !this._url && this.relurl && (this._url = M(this.relurl, this.baseurl)), this._url; }, set: function (this: any, e?: any): any { this._url = e; } }]); }();
    function N(this: any, e?: any, t?: any): any { e.rawProgramDateTime ? e.programDateTime = Date.parse(e.rawProgramDateTime) : t && t.programDateTime && (e.programDateTime = t.endProgramDateTime), Number.isFinite(e.programDateTime) || (e.programDateTime = null, e.rawProgramDateTime = null); }
    return state.exports;
}
