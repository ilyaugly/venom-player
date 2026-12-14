/** Iterator compatibility helpers, preserving iterator closing and thrown errors. */
export function Dt(e: any, t: any): any {
    var n: any = "undefined" != typeof Symbol && e[Symbol.iterator] || e["@@iterator"];
    if (!n) {
        if (Array.isArray(e) || (n = function (e: any, t?: any): any {
            if (e) {
                if ("string" == typeof e)
                    return Bt(e, t);
                var n: any = {}.toString.call(e).slice(8, -1);
                return "Object" === n && e.constructor && (n = e.constructor.name), "Map" === n || "Set" === n ? Array.from(e) : "Arguments" === n || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n) ? Bt(e, t) : void 0;
            }
        }(e)) || t && e && "number" == typeof e.length) {
            n && (e = n);
            var r: any = 0, i: any = function (): any { };
            return { s: i, n: function (): any { return r >= e.length ? { done: !0 } : { done: !1, value: e[r++] }; }, e: function (e: any): any { throw e; }, f: i };
        }
        throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
    }
    var o: any, a: any = !0, s: any = !1;
    return { s: function (): any { n = n.call(e); }, n: function (): any { var e: any = n.next(); return a = e.done, e; }, e: function (e: any): any { s = !0, o = e; }, f: function (): any {
            try {
                a || null == n.return || n.return();
            }
            finally {
                if (s)
                    throw o;
            }
        } };
}
function Bt(e: any, t: any): any {
    (null == t || t > e.length) && (t = e.length);
    for (var n: any = 0, r: any = Array(t); n < t; n++)
        r[n] = e[n];
    return r;
}
function formatAdPlayhead(time: number): string {
    const ms = Math.floor(time*1000), hours = Math.floor(ms/3600000);
    const pad = (n: number, digits = 2) => String(n).padStart(digits,'0');
    return `${pad(hours)}:${pad(Math.floor(ms/60000)%60)}:${pad(Math.floor(ms/1000)%60)}.${pad(ms%1000,3)}`;
}
/** Expand event-time macros without inventing unavailable content data. */
export function expandTrackingMacros(url: string, errorCode?: number, adTime?: number): string {
    const cache = String(Math.floor(10000000 + Math.random() * 90000000));
    const playhead = typeof adTime === 'number' && Number.isFinite(adTime) && adTime >= 0 ? formatAdPlayhead(adTime) : '-1';
    return url.replace(/(?:\[|%5B)(CACHEBUSTING|RANDOM|TIMESTAMP|ERRORCODE|ADPLAYHEAD)(?:\]|%5D)/gi, (whole, name: string) => {
        switch (name.toUpperCase()) {
            case 'CACHEBUSTING': case 'RANDOM': return cache;
            case 'TIMESTAMP': return encodeURIComponent(new Date().toISOString());
            case 'ADPLAYHEAD': return encodeURIComponent(playhead);
            case 'ERRORCODE': return errorCode === undefined ? whole : String(errorCode);
            default: return whole;
        }
    });
}
export function progressOffset(offset: unknown, duration: number): number | undefined {
    if (typeof offset !== 'string' || !Number.isFinite(duration) || duration <= 0) return undefined;
    const percent = /^(\d+(?:\.\d+)?)%$/.exec(offset.trim());
    const clock = /^(\d{2,}):([0-5]\d):([0-5]\d(?:\.\d+)?)$/.exec(offset.trim());
    const time = percent ? duration * Number(percent[1]) / 100 : clock ? Number(clock[1])*3600+Number(clock[2])*60+Number(clock[3]) : NaN;
    return Number.isFinite(time) && time >= 0 && time <= duration ? time : undefined;
}
/** Bind tracking events to the actual creative, not the content video. */
interface CreativeTrackingDependencies { Ct: any; O: any; on: any; cn: any; sn: any; }
export function createCreativeTracking({ Ct, O, on, cn, sn }: CreativeTrackingDependencies): any {
    return function(ad: any, linear: boolean, player: any, mapURL: any): void {
        const urls: Record<string, string[]> = Object.create(null);
        urls.impression = (ad.impressions || []).map((item: any) => item.uri);
        urls.error = (ad.errors || []).slice();
        const creative = ad.creatives?.[0];
        const progress: Array<{uri: string; offset: unknown; sent: boolean}> = [];
        if (creative && !creative.companions) {
            const clicks = linear ? creative.videoClicks?.clickTrackings : creative.ads?.[0]?.clickTracking;
            if (clicks) urls.clickThrough = clicks.slice();
            for (const event of creative.trackingEvents || []) {
                if (event.event === 'progress') progress.push({uri:event.uri,offset:event.offset,sent:false});
                else (urls[event.event] || (urls[event.event] = [])).push(event.uri);
            }
        }
        let volume: number | undefined;
        try { volume = player.adVolume; } catch (_) { /* creative not loaded */ }
        let adTime: number | undefined;
        function send(uri: string, code?: number): void {
            if (typeof uri !== 'string' || !uri.trim()) return;
            try {
                const target = O(mapURL(expandTrackingMacros(uri, code, adTime)));
                if (target) Ct(target);
            } catch (_) { /* telemetry must not interrupt playback */ }
        }
        function sendAll(name: string, code?: number): void { (urls[name] || []).forEach(uri => send(uri, code)); }
        const once = new Set<string>();
        function bind(event: string, name: string, repeat = false): void {
            if (!urls[name]?.length) return;
            player.on(event, () => { if (!repeat && once.has(name)) return; once.add(name); sendAll(name); });
        }
        player.on('vast.position', (position: number) => { if (Number.isFinite(position) && position >= 0) adTime = position; });
        player.on('vast.progress', (position: number, duration: number) => {
            if (!Number.isFinite(position) || position < 0 || !Number.isFinite(duration) || duration <= 0) return;
            adTime = position;
            for (const item of progress) {
                const offset = progressOffset(item.offset, duration);
                if (!item.sent && offset !== undefined && position >= offset) { item.sent = true; send(item.uri); }
            }
        });
        if (urls[cn] || urls[sn]) player.on(on.AdVolumeChange, () => {
            const next = player.adVolume;
            if (volume === 0 && next > 0) sendAll(sn);
            else if (volume !== undefined && volume > 0 && next === 0) sendAll(cn);
            volume = next;
        });
        player.on(on.AdError, (_message: unknown, code: unknown) => {
            if (once.has('error')) return; once.add('error');
            sendAll('error', typeof code === 'number' && Number.isInteger(code) && code >= 100 && code <= 999 ? code : 900);
        });
        bind(on.AdSkipped,'skip'); bind(on.AdStarted,'creativeView'); bind(on.AdImpression,'impression');
        bind(on.AdVideoStart,'start'); bind(on.AdVideoFirstQuartile,'firstQuartile'); bind(on.AdVideoMidpoint,'midpoint');
        bind(on.AdVideoThirdQuartile,'thirdQuartile'); bind(on.AdVideoComplete,'complete'); bind(on.AdClickThru,'clickThrough',true);
        bind(on.AdUserAcceptInvitation,'acceptInvitationLinear',true); bind(on.AdUserMinimize,'collapse',true);
        bind(on.AdUserClose,'closeLinear'); bind(on.AdPaused,'pause',true); bind(on.AdPlaying,'resume',true);
    };
}
