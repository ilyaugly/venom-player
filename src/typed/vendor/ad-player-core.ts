/** Ad Player public class and original lifecycle; dependency injection preserves per-context initialization. */
interface AdPlayerDependencies {
    $t: any;
    A: any;
    B: any;
    Cn: any;
    Ft: any;
    G: any;
    Ke: any;
    Ln: any;
    Mn: any;
    N: any;
    O: any;
    P: any;
    Re: any;
    Ve: any;
    X: any;
    Ze: any;
    _e: any;
    a: any;
    an: any;
    b: any;
    be: any;
    d: any;
    de: any;
    h: any;
    i: any;
    j: any;
    l: any;
    ln: any;
    m: any;
    me: any;
    on: any;
    p: any;
    pe: any;
    pn: any;
    rn: any;
    reportVastError?: (urls: string[], code: number, mapURL: (url: string) => string) => void;
    u: any;
    un: any;
    ve: any;
    we: any;
    wn: any;
    xn: any;
    y: any;
    ye: any;
}
export function createAdPlayerCore({ $t, A, B, Cn, Ft, G, Ke, Ln, Mn, N, O, P, Re, Ve, X, Ze, _e, a, an, b, be, d, de, h, i, j, l, ln, m, me, on, p, pe, pn, rn, reportVastError, u, un, ve, we, wn, xn, y, ye }: AdPlayerDependencies) {
    function Rn(this: any, e: any, t?: any): any {
        var n: any = Object.keys(e);
        if (Object.getOwnPropertySymbols) {
            var r: any = Object.getOwnPropertySymbols(e);
            t && (r = r.filter(function (this: any, t: any): any { return Object.getOwnPropertyDescriptor(e, t)!.enumerable; })), n.push.apply(n, r);
        }
        return n;
    }
    function Dn(this: any, e: any): any {
        for (var t: any = 1; t < arguments.length; t++) {
            var n: any = null != arguments[t] ? arguments[t] : {};
            t % 2 ? Rn(Object(n), !0).forEach(function (this: any, t: any): any { u(e, t, n[t]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : Rn(Object(n)).forEach(function (this: any, t: any): any { Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t)!); });
        }
        return e;
    }
    var Bn: any = function (this: any): any {
        try {
            var e: any = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function (this: any): any { }));
        }
        catch (e: any) { }
        return (Bn = function (this: any): any { return !!e; })();
    };
    let Ye: any;
    var Nn: any = function (this: any, e: any): any {
        function t(this: any, e: any): any { var n: any, r: any, i: any, o: any = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : {}, a: any = arguments.length > 2 ? arguments[2] : void 0; l(this, t), r = this, i = p(i = t), (n = h(r, Bn() ? Reflect.construct(i, [], p(r).constructor) : i.apply(r, void 0))).setMaxListeners(1e3), n._config = (Dn as any)((Dn as any)({ logger: y(), disableVolumeCheck: !1, skipHandler: null, sequential: !1, noFrame: !1, maxImp: 0 }, o), {}, { vast: (Dn as any)({ maxRedirects: 5, removeCredentials: !1 }, o.vast), timeouts: (Dn as any)({ loading: 8e3, starting: 5e3, toNextImp: 0, global: 65e3 }, o.timeouts) }); var s: any = N("div", {}, { className: wn.di }); n._container = s, n._mapperURL = function (this: any, e: any): any { return j(O(e), n, a); }, n._impressions = 0, n._player = null, n._linear = !0, n._volume = 1, n._voluming = [], n._volumeMutex = new $t, e.appendChild(s), n.on("AdImpression", function (this: any): any { n._impressions++, n._mrc(e), n._complete(); }), n._setGlobalTimeout(); var c: any = n._config.logger; return an().forEach(function (this: any, e: any): any { n.on(e, c.bind(null, e)); }), c("new"), n; }
        return m(t, e), d(t, [{ key: "container", get: function (this: any): any { return this._container; } }, { key: "vast", get: function (this: any): any { return this._vast; } }, { key: "ready", get: function (this: any): any { return this._ready; } }, { key: "adLinear", get: function (this: any): any { return this._linear; } }, { key: "adSkippableState", get: function (this: any): any { var e: any = this._player; return e && e.adSkippableState || !1; } }, { key: "adExpanded", get: function (this: any): any { var e: any = this._player; return e && e.adExpanded || !1; } }, { key: "adRemainingTime", get: function (this: any): any { return this.ready ? this._player.adRemainingTime : -2; } }, { key: "adDuration", get: function (this: any): any { return this.ready ? this._player.adDuration : -2; } }, { key: "adVolume", get: function (this: any): any { return this.ready ? this._player.adVolume : this._volume; }, set: function (this: any, e: any): any {
                    var t: any, n: any = this;
                    e !== (t = this._voluming)[t.length - 1] && (this._voluming.push(e), this._volumeMutex.use(a(b().mark(function t(this: any): any {
                        var r: any, i: any;
                        return b().wrap(function (this: any, t: any): any {
                            for (;;)
                                switch (t.prev = t.next) {
                                    case 0:
                                        if ((r = n._config.logger.extend("volume"))("set %s", e), n._volume = e, n.ready) {
                                            t.next = 1;
                                            break;
                                        }
                                        return r("ignore until ready"), t.abrupt("return");
                                    case 1:
                                        if (i = n._player, !(!n._config.disableVolumeCheck && e && i instanceof pn) || i.canAutoPlay) {
                                            t.next = 6;
                                            break;
                                        }
                                        return t.prev = 2, t.next = 3, Ye || (Ye = function (this: any): any { return Ze.apply(this, arguments); }().then(function (this: any): any { (window as any)[Ke] = !0, Ve("is allowed"); }).finally(function (this: any): any { Ye = null; }), Ye);
                                    case 3:
                                        i.adVolume = e, t.next = 5;
                                        break;
                                    case 4: t.prev = 4, t.catch(2), r("autoplay denied, mute"), i.adVolume = 0, rn({ category: "autoplay", action: "no" });
                                    case 5:
                                        t.next = 7;
                                        break;
                                    case 6: i.adVolume = e;
                                    case 7:
                                    case "end": return t.stop();
                                }
                        }, t, null, [[2, 4]]);
                    }))).finally(function (this: any): any { n._voluming.shift(); }));
                } }, { key: "_mrc", value: function (this: any, e: any): any { var t: any = this, n: any = new Re(e); ye(this, ["AdImpression", "AdStopped", "AdEnded"]).then(function (this: any): any { n.dispose(); }), n.once("unmeasureable", function (this: any): any { t.emit(on.MRC_UNMEASUREABLE); }), n.once("complete", function (this: any): any { t.emit(on.MRC_VIEW); }), n.start(); } }, { key: "_error", value: function (this: any, e: any, code?: number): any {
                    var t: any = this;
                    setTimeout(function (this: any): any { return t.stopAd(); }, 0);
                    var n: any = function (this: any, e: any): any {
                        return e ? e instanceof Error ? e.message : "string" == typeof e ? e : function (this: any, e: any): any {
                            try {
                                return JSON.stringify(e);
                            }
                            catch (t: any) {
                                return e;
                            }
                        }(e) : "TODO";
                    }(e);
                    return this.emit(on.AdError, n, code ?? this._lastCreativeErrorCode ?? 900), Promise.reject(new Error(n));
                } }, { key: "load", value: (f = a(b().mark(function e(this: any, t: any): any {
                    var n: any, r: any, i: any, o: any, a: any, s: any;
                    return b().wrap(function (this: any, e: any): any {
                        for (;;)
                            switch (e.prev = e.next) {
                                case 0:
                                    if (this._stopped) return e.abrupt("return");
                                    this._vastAbort?.abort(); this._vastAbort = new AbortController();
                                    return e.prev = 0, this.emit("AdRequest", t), e.next = 1, Ft.fetch(this._mapperURL(t), this._config.vast, this._mapperURL, this._vastAbort.signal);
                                case 1:
                                    if (this._stopped) return e.abrupt("return");
                                    r = e.sent, e.next = 3;
                                    break;
                                case 2:
                                    e.prev = 2; a = e.catch(0);
                                    if (this._stopped || a?.name === "AbortError") return e.abrupt("return");
                                    return e.abrupt("return", this._error(be(a || "vast fetch err"), a?.vastCode));
                                case 3:
                                    if (null != (n = r) && null != (n = n.ads) && n.length) {
                                        e.next = 4;
                                        break;
                                    }
                                    return e.abrupt("return", this._error("fetched empty", 303));
                                case 4:
                                    if (e.prev = 4, r.ads = r.ads.filter((ad: any) => { const linear = ad.creatives?.some((creative: any) => creative.type === "linear"); if (de(this.container)(ad)) return true; if (linear) { try { reportVastError?.(ad.errors || [], 403, this._mapperURL); } catch (_) {} } return false; }), r.ads.length) {
                                        e.next = 5;
                                        break;
                                    }
                                    return e.abrupt("return", this._error("no playable", 403));
                                case 5:
                                    if (this._vast = r, (i = r.ads.filter(function (this: any, e: any): any { return "linear" === e.creatives[0].type; })).length || (this._linear = !1, i = r.ads.filter(function (this: any, e: any): any { return "nonLinear" === e.creatives[0].type; })), i.length) {
                                        e.next = 6;
                                        break;
                                    }
                                    return e.abrupt("return", this._error("ad list is empty", 303));
                                case 6: return r.ads = i, this.emit("AdParsed"), e.next = 7, _e(this.loadNextAd(), this._config.timeouts.loading, "timeout");
                                case 7:
                                    if (!this._stopped) { this.emit("ready"); this.emit(on.AdLoaded); } e.next = 9;
                                    break;
                                case 8: e.prev = 8; s = e.catch(4); if (this._stopped) return e.abrupt("return"); return o = "timeout" === s ? "load timeout" : "load err: " + (s && s.message || s || "_"), e.abrupt("return", this._error(o, "timeout" === s ? 402 : undefined));
                                case 9:
                                case "end": return e.stop();
                            }
                    }, e, this, [[0, 2], [4, 8]]);
                })), function (this: any, e: any): any { return f.apply(this, arguments); }) }, { key: "loadNextAd", value: (u = a(b().mark(function e(this: any): any {
                    var t: any, n: any;
                    return b().wrap(function (this: any, e: any): any {
                        for (;;)
                            switch (e.prev = e.next) {
                                case 0: t = this.vast.ads;
                                case 1:
                                    if (!t.length || this._stopped) {
                                        e.next = 5;
                                        break;
                                    }
                                    if (n = t.shift(), t.length) {
                                        e.next = 2;
                                        break;
                                    }
                                    return e.abrupt("return", this._loadAd(n));
                                case 2: return e.prev = 2, e.next = 3, this._loadAd(n);
                                case 3: return e.abrupt("return", e.sent);
                                case 4:
                                    e.prev = 4, e.catch(2), e.next = 1;
                                    break;
                                case 5:
                                    if (t.length) {
                                        e.next = 6;
                                        break;
                                    }
                                    throw "no next";
                                case 6:
                                case "end": return e.stop();
                            }
                    }, e, this, [[2, 4]]);
                })), function (this: any): any { return u.apply(this, arguments); }) }, { key: "_loadAd", value: async function (this: any, ad: any): Promise<any> {
                    this._lastCreativeErrorCode = undefined;
                    this.emit("AdCreativeLoading");
                    const creative = ad.creatives[0];
                    const files = this.adLinear ? creative.mediaFiles : [undefined];
                    // A legacy interactive creative is never retried as another executable resource.
                    const candidates = files?.[0]?.playability === 2 ? files.slice(0, 4) : (files || []).slice(0, 1);
                    if (this._player) { const previous = this._player; this._player = null; await Promise.resolve().then(() => previous.stopAd()).catch(() => {}); }
                    this._cleanup();
                    if (this._stopped) return;
                    const ordinary = this.adLinear && candidates[0]?.playability === 2;
                    let lastError: unknown = new Error("creative type is not supported");
                    let lastCode = 403;
                    const configured = Number(this._config.timeouts.loading);
                    const budget = Number.isFinite(configured) && configured > 0 ? configured : 8000;
                    const deadline = Date.now() + Math.max(1, budget - Math.min(100, budget / 10));
                    for (let index = 0; index < candidates.length; index++) {
                        if (this._stopped) return;
                        const remaining = deadline - Date.now();
                        if (remaining <= 0) { lastCode = 402; lastError = new Error('Media load timeout'); break; }
                        const [player, load] = this._makePlayer(ad, candidates[index]);
                        if (!player) break;
                        this._player = player;
                        let attemptCode = 401;
                        player.on(on.AdError, (error: unknown, code?: number) => {
                            if (this._stopped || this._player !== player) return;
                            attemptCode = typeof code === 'number' ? code : 900;
                            if (!ordinary || this._ready) { this._lastCreativeErrorCode = attemptCode; this.emit('AdCreativeError', error, attemptCode); }
                        });
                        if (!ordinary) un(ad, this.adLinear, player, this._mapperURL);
                        this.emit(on.AdSkippableStateChange);
                        ['force-muted','JSLoaded','preload','initAdCalled','error.video.load','error.video.start'].forEach(event => player.on(event, (...args: any[]) => {
                            if (!this._stopped && this._player === player) this.emit(event, ...args);
                        }));
                        let timer: ReturnType<typeof setTimeout> | undefined;
                        try {
                            const allowance = Math.max(1, Math.floor(remaining / (candidates.length - index)));
                            await Promise.race([Promise.resolve().then(() => load()), new Promise((_, reject) => {
                                timer = setTimeout(() => { attemptCode = 402; reject(new Error('Media load timeout')); }, allowance);
                            })]);
                        } catch (error) {
                            lastError = error; lastCode = attemptCode;
                            if (this._player === player) this._player = null;
                            await Promise.resolve().then(() => player.stopAd()).catch(() => {});
                            if (this._stopped) return;
                            this._cleanup();
                            continue;
                        } finally { if (timer !== undefined) clearTimeout(timer); }
                        if (this._stopped || this._player !== player) return;
                        if (ordinary) un(ad, this.adLinear, player, this._mapperURL);
                        // SIMID metadata is not executable until an isolated protocol controller is available.
                        if (creative.interactiveCreativeFiles?.length) { try { reportVastError?.(ad.errors || [], 409, this._mapperURL); } catch (_) {} }
                        player.on(on.AdClickThru, (e: any, n: any, r: any) => this._click(creative, e, n, r));
                        we(player, this, an(), ['AdLoaded','AdStarted','AdError','AdStopped']);
                        this._bindSkipBtn(ad); this._ready = true;
                        if (ad.system?.name !== 'MovieADS') this.adVolume = this._volume;
                        return player;
                    }
                    if (this._stopped) return;
                    this._lastCreativeErrorCode = lastCode;
                    if (ordinary) { try { reportVastError?.(ad.errors || [], lastCode, this._mapperURL); } catch (_) {} this.emit('AdCreativeError', lastError, lastCode); }
                    throw lastError;
                } }, { key: "_makePlayer", value: function (this: any, e: any, candidate?: any): any {
                    var t: any = this._config, n: any = t.logger;
                    if (this.adLinear) {
                        var r: any = candidate || e.creatives[0].mediaFiles[0], i: any = function (this: any, e: any): any {
                            var t: any = P(e.type);
                            if ("VPAID" === P(e.apiFramework)) {
                                if (G.test(t))
                                    return "vpaid";
                            }
                            else if (t.startsWith("video/"))
                                return "video";
                        }(r);
                        if ("video" != i && "vpaid" != i)
                            return [];
                        this[ln] = i;
                        var o: any = "vpaid" == i ? new pn(this.container, n.extend(i), t.noFrame, t.video) : new xn(this.container, n.extend(i), t.skipHandler, e.creatives[0].skipOffset, t.video), a: any = function (this: any, e: any, t: any): any {
                            var n: any = P(e);
                            if (!t || !n)
                                return e;
                            try {
                                var r: any = JSON.parse(n);
                                return r.seq = t, JSON.stringify(r);
                            }
                            catch (t: any) {
                                return e;
                            }
                        }(e.creatives[0].parameters, t.sequential);
                        if (t.ab && !/abp"\s?:\s?true/.test(a || ""))
                            throw "no param";
                        return [o, function (this: any): any { return o.load(r, a); }];
                    }
                    var s: any = e.creatives[0].ads[0], c: any = P(s.parameters), u: any = P(s.clickThrough), l: any = P(s.resources[0].data), f: any = function (this: any, e: any): any {
                        var t: any = P(e.type);
                        if ("iframe" == t || "html" == t)
                            return t;
                        if ("static" == t) {
                            var n: any = P(e.creativeType);
                            if (X.test(n))
                                return "image";
                            if (G.test(n))
                                return "vpaid";
                        }
                    }(s.resources[0]);
                    if ("vpaid" == f) {
                        this[ln] = f;
                        var d: any = { uri: O(l), bitrate: null }, h: any = new pn(this.container, n.extend(f));
                        return [h, function (this: any): any { return h.load(d, c, u); }];
                    }
                    var p: any = ({ html: Cn, iframe: Ln, image: Mn } as Record<string, any>)[f];
                    if (!p)
                        return [];
                    this[ln] = f, this._makeSandbox(s);
                    var v: any = new p(this.sandbox.contentWindow.document.body, n.extend(f));
                    return [v, function (this: any): any { return v.load(l, c, u); }];
                } }, { key: "_bindSkipBtn", value: function (this: any, e: any): any {
                    var t: any = this, n: any = this._player;
                    if (!(this.adLinear || n instanceof pn)) {
                        var r: any = e.creatives[0].ads[0].minSuggestedDuration;
                        r && n.once("AdImpression", a(b().mark(function e(this: any): any {
                            return b().wrap(function (this: any, e: any): any {
                                for (;;)
                                    switch (e.prev = e.next) {
                                        case 0: return t.vast.ads = [], e.next = 1, ve(1e3 * r);
                                        case 1:
                                            if (t.sandbox && n === t._player) {
                                                e.next = 2;
                                                break;
                                            }
                                            return e.abrupt("return");
                                        case 2: return e.next = 3, pe(t.sandbox.contentWindow.document.body);
                                        case 3: t.emit(on.AdUserClose), t.stopAd();
                                        case 4:
                                        case "end": return e.stop();
                                    }
                            }, e);
                        })));
                    }
                } }, { key: "_detachAfterStart", value: (s = a(b().mark(function e(this: any): any {
                    var t: any;
                    return b().wrap(function (this: any, e: any): any {
                        for (;;)
                            switch (e.prev = e.next) {
                                case 0: return t = ["AdUserClose", "AdSkipped", "AdStopped", "AdError"], e.next = 1, ye(this._player, t);
                                case 1:
                                    if (!this.vast.ads.length) {
                                        e.next = 8;
                                        break;
                                    }
                                    return e.next = 2, this.loadNextAd().catch(function (this: any): any { return null; });
                                case 2:
                                    if (e.sent && !this._stopped) {
                                        e.next = 3;
                                        break;
                                    }
                                    return e.abrupt("return", this.stopAd());
                                case 3: return e.prev = 3, e.next = 4, this._proxy("startAd");
                                case 4: return e.next = 5, ye(this._player, t);
                                case 5:
                                    e.next = 7;
                                    break;
                                case 6: e.prev = 6, e.catch(3);
                                case 7:
                                    e.next = 1;
                                    break;
                                case 8: return e.abrupt("return", this.stopAd());
                                case 9:
                                case "end": return e.stop();
                            }
                    }, e, this, [[3, 6]]);
                })), function (this: any): any { return s.apply(this, arguments); }) }, { key: "startAd", value: (o = a(b().mark(function e(this: any): any {
                    var t: any, n: any;
                    return b().wrap(function (this: any, e: any): any {
                        for (;;)
                            switch (e.prev = e.next) {
                                case 0: this.emit("startingAd"), t = ve(this._config.timeouts.starting).then(function (this: any): any { return Promise.reject("timeout"); });
                                case 1:
                                    if (this._stopped) {
                                        e.next = 9;
                                        break;
                                    }
                                    return e.prev = 2, e.next = 3, Promise.race([this._proxy("startAd"), t]);
                                case 3: return this.emit(on.AdStarted), this._detachAfterStart().catch(console.warn), e.abrupt("return");
                                case 4:
                                    if (e.prev = 4, "timeout" !== e.catch(2)) {
                                        e.next = 5;
                                        break;
                                    }
                                    return e.abrupt("return", this._error("start timeout", 402));
                                case 5: return e.prev = 5, e.next = 6, Promise.race([this.loadNextAd(), t]);
                                case 6:
                                    e.next = 8;
                                    break;
                                case 7: return e.prev = 7, n = e.catch(5), e.abrupt("return", this._error("timeout" === n ? "start timeout" : "start err"));
                                case 8:
                                    e.next = 1;
                                    break;
                                case 9: return e.abrupt("return", this._error("start after stop"));
                                case 10:
                                case "end": return e.stop();
                            }
                    }, e, this, [[2, 4], [5, 7]]);
                })), function (this: any): any { return o.apply(this, arguments); }) }, { key: "stopAd", value: (r = a(b().mark(function e(this: any): any {
                    var t: any, n: any = arguments;
                    return b().wrap(function (this: any, e: any): any {
                        for (;;)
                            switch (e.prev = e.next) {
                                case 0:
                                    if (this._stopped) {
                                        e.next = 2;
                                        break;
                                    }
                                    if (this._stopped = !0, this._vastAbort?.abort(), !this._player) {
                                        e.next = 1;
                                        break;
                                    }
                                    return e.next = 1, (t = this._player, Promise.resolve().then(() => t.stopAd.apply(t, n)).catch(() => {}));
                                case 1: this.emit(on.AdStopped), this.removeAllListeners(), this._cleanup(), this.container.remove();
                                case 2:
                                case "end": return e.stop();
                            }
                    }, e, this);
                })), function (this: any): any { return r.apply(this, arguments); }) }, { key: "pauseAd", value: function (this: any): any { this._proxy("pauseAd"); } }, { key: "resumeAd", value: function (this: any): any { this._proxy("resumeAd"); } }, { key: "_cleanup", value: function (this: any): any { this._ready = !1, this._sandboxRO && (this._sandboxRO.unobserve(this.container), this._sandboxRO = null), this.sandbox && this.sandbox.remove(), this.container.innerHTML = ""; } }, { key: "_proxy", value: (n = a(b().mark(function e(this: any, t: any): any {
                    return b().wrap(function (this: any, e: any): any {
                        for (;;)
                            switch (e.prev = e.next) {
                                case 0:
                                    if (this.ready) {
                                        e.next = 1;
                                        break;
                                    }
                                    throw new Error("VASTPlayer not ready.");
                                case 1: return e.next = 2, this._player[t]();
                                case 2:
                                case "end": return e.stop();
                            }
                    }, e, this);
                })), function (this: any, e: any): any { return n.apply(this, arguments); }) }, { key: "_click", value: function (this: any, e: any, t: any, n: any, r: any): any {
                    var o: any, a: any;
                    if (Array.isArray(t) && 3 === t.length) {
                        var s: any = i(t, 3);
                        t = s[0], s[1], r = s[2];
                    }
                    if (r) {
                        var c: any = ("string" == typeof t || t instanceof String) && P(t);
                        !c && e && (c = this.adLinear ? null == (o = e.videoClicks) ? void 0 : o.clickThrough : null == (a = e.ads[0]) ? void 0 : a.clickThrough), c && window.open(j(c));
                    }
                } }, { key: "_makeSandbox", value: function (this: any, e: any): any { var t: any = this; this.sandbox = N("iframe", { width: "0", height: "0", pointerEvents: "all", visibility: "visible", position: "absolute", left: "50%", bottom: "0", webkitTransform: "translateX(-50%)", msTransform: "translateX(-50%)", transform: "translateX(-50%)", boxShadow: "0 -2px 7px 0 rgba(0,0,0,0.7)" }, { src: "about:blank", className: wn.Lw }, { frameborder: 0, width: 0, height: 0, allow: "encrypted-media *;", referrerpolicy: "unsafe-url" }), this.container.appendChild(this.sandbox), this.sandbox.contentWindow.document.open(), this.sandbox.contentWindow.document.close(), B(this.sandbox.contentWindow.document.body, { margin: "0" }), this._scaleSandbox(e); var n: any = window.ResizeObserver; n && (this._sandboxRO = new n(function (this: any): any { return t._scaleSandbox(e); }), this._sandboxRO.observe(this.container)); } }, { key: "_scaleSandbox", value: function (this: any, e: any): any {
                    var t: any = this.container.getBoundingClientRect(), n: any = t.width, r: any = t.height, i: any = function (this: any, e: any, t: any, n: any, r: any): any {
                        if (n < e) {
                            var i: any = e / n;
                            t /= i, e /= i;
                        }
                        if (r < t) {
                            var o: any = t / r;
                            e /= o, t /= o;
                        }
                        return { width: e, height: t };
                    }(e.width, e.height, n, r);
                    n && r && !i.width && !i.height && (console.warn("ad has no width and height"), i.width = n, i.height = r), B(this.sandbox, { width: i.width + "px", height: i.height + "px" });
                } }, { key: "_complete", value: function (this: any): any { var e: any = this; ye(this, ["AdVideoComplete", "AdSkipped"]).then(function (this: any): any { var t: any = e._config, n: any = t.maxImp, r: any = t.timeouts.toNextImp; n && n == e._impressions ? e.stopper(300, ["AdError", "AdStopped"]) : r && e.stopper(r, ["AdImpression"]); }); } }, { key: "stopper", value: function (this: any, e: any, t: any, n: any, r: any): any { var i: any = this, o: any = setTimeout(function (this: any): any { n && n(r), i.stopAd(); }, e); ye(this, t).then(function (this: any): any { clearTimeout(o); }); } }, { key: "_setGlobalTimeout", value: function (this: any): any { var e: any, t: any = this, n: any = this._config.timeouts.global, r: any = 0; this.once("AdLoaded", function (this: any): any { var e: any = Date.now(); t.once("startingAd", function (this: any): any { r = Date.now() - e; }); }), Promise.race([ve(n).then(function (this: any): any { return ve(r); }), (e = this, new Promise(function (this: any, t: any): any { e.once("AdStopped", t); }))]).then(function (this: any): any { var e: any = "global timeout " + me(n + "ms"); t._stopped || t.emit("AdError", e), t.stopAd(); }); } }]);
        var n: any, r: any, o: any, s: any, c: any, u: any, f: any;
    }(A());
    return Nn;
}
