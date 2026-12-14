import { playerTiming as __venomDirect0 } from "../core-utility-modules/playerTiming.mjs";
import { getTrackPreference as __venomDirect1 } from "./getTrackPreference.mjs";
const contexts: any = new WeakMap();
export function getPlaybackPreferences(this: any, context: any) {
    if (contexts.has(context)) return contexts.get(context).exports;
    const state: any = { exports: {} };
    contexts.set(context, state);
    var e: any = state, t: any = state.exports, n: any = context;
    var r: any = __venomDirect0, i: any = __venomDirect1(n), o = "localStorage unavailable", a = "player";
    function s(this: any, e: any, t: any) { if (void 0 !== t)
        try {
            var n: any = "." == e[0] ? a + e : e;
            localStorage.setItem(n, t);
        }
        catch (e: any) {
            console.log(o);
        }
    else
        console.warn("value is undefined. Use .remove(key) instead"); }
    t.A = { set totalTime(e: any) { s(".totalTime", e); }, get totalTime() { return this.read(".totalTime", 0); }, get skip() { return this.read(".skip", []); }, set skip(e: any) { s(".skip", JSON.stringify(e)); }, set speed(e: any) { s(".speed", e); }, get speed() { return this.read(".speed", 1); }, set: s, setVolume: (0, r.sg)(function (this: any, e: any) { return s(".volume", e); }, 500), get: function (this: any, e: any) { try {
            return localStorage.getItem("." == e[0] ? a + e : e);
        }
        catch (e: any) {
            return console.log(o), null;
        } }, read: function (this: any, e: any, t: any) { try {
            var n: any = this.get(e);
            return n ? JSON.parse(n) : t;
        }
        catch (e: any) {
            return t;
        } }, getDefaultTrackIndex: function (this: any, e: any, t: any) { void 0 === t && (t = 0); var n: any = e.findIndex(i.e); if (n > -1)
            return n; var r: any = this.get(".track"); if (!r)
            return t; var o: any = e.findIndex(function (this: any, e: any) { return e == r; }); return -1 == o ? t : o; }, saveLast: function (this: any, e: any, t: any) { var n: any = e.id, r: any = e.flat, i: any = t.id, o: any = t.season, a: any = t.episode; n && s("vp" + n, r ? i : o + ":" + a); }, getLast: function (this: any, e: any) { return (this.get("vp" + e) || "").split(":"); }, remove: function (this: any, e: any) { try {
            localStorage.removeItem(e);
        }
        catch (e: any) {
            console.log(o);
        } } };
    return state.exports;
}
