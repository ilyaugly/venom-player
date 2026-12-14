import { expandTrackingMacros } from "./ad-iteration-tracking";
/** Context-local no-op logger, preserving the original extend() identity. */
interface DebugLogger { (...args: any[]): void; extend: (...args: any[]) => DebugLogger; }
export function createAdDebugShim(): () => DebugLogger {
    function _(): void { }
    _.extend = function () { return _; };
    function y(): DebugLogger { return _; }
    return y;
}

interface PageContext { referrer: string; host: string; url: string; rr: string | null | undefined; chain: string[]; }
interface AdContainer { container: { getBoundingClientRect(): { width: number; height: number } }; }
interface AdMacroIds { imdb?: any; kp?: any; }
/** Original page snapshot and VAST macro substitution. No network side effects. */
export function createAdPageContext() {
    let cached: PageContext | undefined;
    function E(): PageContext {
        if (cached) return cached;
        const ancestors = location.ancestorOrigins ? Array.from(location.ancestorOrigins) : null;
        const root = ancestors ? ancestors.length ? ancestors[ancestors.length - 1].split("//")[1] : location.host : null;
        return cached = { referrer: document.referrer, host: location.host, url: location.href, rr: root,
            chain: (ancestors || []).map(function (origin) { return origin.replace(/https?:\/\//, ""); }) };
    }
    function S(e?: any, t?: any): number {
        return e || (e = 0), null != t || (t = Number.MAX_SAFE_INTEGER), Math.floor(Math.random() * (t - e)) + e;
    }
    const P = function (e: any): string { return ((e || "") + "").trim(); };
    const C = E();
    function j(e: string, t?: AdContainer | null, n?: AdMacroIds | null): string {
        const r = encodeURIComponent, i = n || {}, o = i.imdb, a = i.kp;
        const s = expandTrackingMacros(e)
            .replace(/\[PAGEURL]/g, r(C.url)).replace(/\[PAGEHOST]/g, r(C.host))
            .replace(/\[PAGEREFERER]/g, r(C.referrer)).replace(/\[ANCESTOR]/g, r(C.rr as any))
            .replace(/\[ANCESTOR_OR_PAGEHOST]/g, r(C.rr || C.host)).replace(/\[IMDB]/g, o || 0).replace(/\[KP]/g, a || 0);
        if (!t) return s;
        const c = t.container.getBoundingClientRect(), u = c.width, l = c.height;
        return s.replace(/\[WIDTH]/g, u + "").replace(/\[HEIGHT]/g, l + "");
    }
    return { E, S, P, j };
}

/** Preserve the original user-agent heuristics and their evaluation order. */
export function readAdDeviceProfile() {
    const De = navigator.userAgent;
    const Be = function (e: RegExp): boolean { return e.test(De); };
    const Ne = Be(/ip[honead]{2,4}/i), ze = Be(/Safari/) && !Be(/chrome|andr[o0]id/i),
        Fe = Ne || ze && navigator.maxTouchPoints > 2,
        Ue = [/TV/, /NetCast/, /Linux; U/, /BRAVIA/, /Andr0id/].some(Be) && !Be(/Mobile/) || Be(/Pristavka/) || Be(/MIBOX/);
    return { Ne, ze, Fe, Ue };
}

interface AdReportingDependencies {
    nn: (...args: any[]) => void;
    ht: (value: any) => any;
    S: () => number;
    Ct: (url: string) => unknown;
    i: (value: any, count: number) => any[];
    s: (value: any) => string;
    tn: () => (value: any) => string;
}
/** Compatibility wrapper for the existing reporter; transport is injected by the entry. */
export function createAdReporter({ nn, ht, S, Ct, i, s, tn }: AdReportingDependencies) {
    function rn(e: any): void {
        nn("%o", e);
        const t = ht(e);
        t.rnd = S();
        Ct("https://stats.getaim.org/event/ad?" + function (e: any) {
            const t: Record<string, any> = Object.create(null);
            for (let n = 0, r = Object.entries(e); n < r.length; n++) {
                const o = i(r[n], 2), a = o[0], c = o[1];
                "object" === s(c) ? c instanceof Error ? t[a] = c.message : t[a] = JSON.stringify(c) : t[a] = c;
            }
            return tn()(t);
        }(t));
    }
    return rn;
}
