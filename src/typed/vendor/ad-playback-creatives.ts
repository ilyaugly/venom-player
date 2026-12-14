/** Linear video and static creative controllers. Preserves legacy descriptors and generator scheduling at the compatibility boundary. */
interface VideoCreativeDependencies {
    l: any;
    m: any;
    d: any;
    p: any;
    h: any;
    kn: any;
    he: any;
    an: any;
    on: any;
    rn: any;
    a: any;
    b: any;
    N: any;
    tt: any;
    Ot: any;
    D: any;
    M: any;
    _n: any;
    wn: any;
    He: any;
    A: any;
}
interface StaticCreativeDependencies {
    l: any;
    m: any;
    d: any;
    p: any;
    h: any;
    En: any;
    on: any;
    N: any;
    A: any;
}
export function createAdVideoCreative({ l, m, d, p, h, kn, he, an, on, rn, a, b, N, tt, Ot, D, M, _n, wn, He, A }: VideoCreativeDependencies) {
    var xn: any = function (this: any, e: any): any { function t(this: any, e: any, n: any, r: any, i: any, o: any): any { var a: any, s: any, c: any; return l(this, t), s = this, c = p(c = t), (a = h(s, kn() ? Reflect.construct(c, [], p(s).constructor) : c.apply(s, void 0))).logger = n, a.container = e, a._makeSkip = r || he, a._skipOffset = i, a.video = null, a._video = o, a._ac = function (this: any): any { if (window.AbortController)
        return new AbortController; }(), a.adSkippableState = !1, an().forEach(function (this: any, e: any): any { a.on(e, n.bind(null, e)); }), n("new"), a; } return m(t, e), d(t, [{ key: "adRemainingTime", get: function (this: any): any { return this._ensureLoad(), this.video.duration - this.video.currentTime; } }, { key: "adDuration", get: function (this: any): any { return this._ensureLoad(), this.video.duration; } }, { key: "adVolume", get: function (this: any): any { return this._ensureLoad(), this.video.volume; }, set: function (this: any, e: any): any { if (this.logger("set adVolume %s", e), this._ensureLoad(), this.video.volume !== e) {
                var t: any = this.video.paused;
                this.video.volume = e, this.video.muted = !e, !t && this.video.paused && (this.logger("rollback ad volume"), this.video.volume = 0, this.video.muted = !0, this.video.play(), rn({ category: "autoplay", action: "mute-rollback", label: this._ac ? "ac" : "" })), this.emit(on.AdVolumeChange);
            } } }, { key: "_ensureLoad", value: function (this: any): any { if (!this.video) {
                var e: any = "<video> not loaded";
                throw this.logger(e), new Error(e);
            } } }, { key: "_forcePlaying", value: (n = a(b().mark(function e(this: any): any { var t: any, n: any, r: any, i: any = this; return b().wrap(function (this: any, e: any): any { for (;;)
                switch (e.prev = e.next) {
                    case 0: return t = this.video, (n = this.logger)("try to play"), e.prev = 1, e.next = 2, t.play();
                    case 2:
                        n("playing with volume"), e.next = 7;
                        break;
                    case 3: return e.prev = 3, e.catch(1), t.volume = 0, t.muted = !0, e.prev = 4, e.next = 5, t.play();
                    case 5:
                        this.emit("force-muted"), n("playing, but muted"), setTimeout(function (this: any): any { i.emit(on.AdVolumeChange); }), e.next = 7;
                        break;
                    case 6: throw e.prev = 6, r = e.catch(4), n(r), r;
                    case 7:
                    case "end": return e.stop();
                } }, e, this, [[1, 3], [4, 6]]); })), function (this: any): any { return n.apply(this, arguments); }) }, { key: "load", value: function (this: any, e: any): any { var t: any = this; return this.logger(".load(%o)", e), new Promise(e ? function (this: any, n: any, r: any): any { var i: any, o: any, a: any = null == (i = t._ac) ? void 0 : i.signal, s: any = a && t._video, c: any = !!s; c ? N(s, Tn, On) : s = tt(Tn, On), t._loadingVideo = s;
                if (t._hasStopped) { r(new Error('Ad stopped')); return; }
                t._cancelLoad = () => { if (!o) { o = true; r(new Error('Ad stopped')); } };
                const attach = (uri: string) => { if (!t._hasStopped) s.src = uri; };
                const failLoad = (error: any) => { if (o || t._hasStopped) return; o = true; t._cancelLoad = null; t.emit(on.AdError, error?.message || 'Media load failed', 401); r(error); t.stopAd(); };
                const viaBridge = !!Ot.isReady();
                if (viaBridge) Promise.resolve().then(() => Ot.request('bin', e.uri, !0)).then((response: any) => { if (!response?.data) throw new Error('Empty media response'); attach(response.data); }).catch(failLoad); var u: any = Date.now(); D(s, "loadedmetadata", function (this: any): any { o || (o = !0, t._cancelLoad = null, t.logger("video loaded after %sms.", Date.now() - u), t.video = s, n(), t.emit(on.AdLoaded)); }, a), D(s, "error", function (this: any): any {
                var e: any = s.error || new Error("Media playback failed");
                const loading = !o;
                o = !0; t._cancelLoad = null;
                t.logger("video error %o", e), t.emit(on.AdError, e.message, e.code === 4 ? 403 : e.code === 2 ? 401 : 405), t.emit("error.video.load", e.message);
                if (loading) r(e);
                t.stopAd();
            }, a), M(s, "durationchange", function (this: any): any { return t.emit(on.AdDurationChange); }, a); var l: any = N("div", {}, { className: wn.vk }); M(c ? l : s, "click", function (this: any): any { t.emit(on.AdClickThru, null, null, !0); }, a), t.emit("preload"); var f: any = c ? l : s; t.container.appendChild(f); if (!viaBridge) attach(e.uri); } : function (this: any, e: any, n: any): any { var r: any = "no playable <MediaFile>s."; t.emit(on.AdError, r, 403), n(new Error(r)), t.stopAd(); }); } }, { key: "startAd", value: function (this: any): any { var e: any = this; return this.logger("startAd()"), new Promise(function (this: any, t: any, n: any): any { if (e._hasPlayed || e._hasStopped)
                return n(new Error("already started or stopped")); e._cancelStart = () => n(new Error("Ad stopped")); D(e.video, "playing", function (this: any): any { e._hasPlayed = !0, e._cancelStart = null, e._skipButton(), e.emit(on.AdStarted), e.emit(on.AdImpression), t(); }, e._ac?.signal), new _n(e.video, function (this: any, name: any, ...args: any[]): any { e.emit(name, ...args); }, e._ac?.signal), D(e.video, "ended", function (this: any): any { e.stopAd(); }, e._ac?.signal), e._forcePlaying().then(null, function (this: any, t: any): any { if (e._hasStopped) return; e._cancelStart = null; e.emit(on.AdError, t.message, 400), e.emit("error.video.start", t.message), n(t), e.stopAd(); }); }); } }, { key: "stopAd", value: function (this: any): any { var e: any; return this.logger("stopAd()"), this._hasStopped || (this._hasStopped = !0, this._cancelLoad?.(), this._cancelStart?.(), this._cancelLoad = null, this._cancelStart = null, null == (e = this._ac) || e.abort("stop"), (() => { const video = this.video || this._loadingVideo; if (video) { try { video.pause(); video.removeAttribute('src'); video.load(); } catch (_) {} } this._loadingVideo = null; })(), this.container.innerHTML = "", this.emit(on.AdStopped), this.removeAllListeners()), Promise.resolve(); } }, { key: "pauseAd", value: function (this: any): any { var e: any = this; return this.logger("pauseAd()"), new Promise(function (this: any, t: any): any { if (e.video.paused)
                return t(); D(e.video, "pause", function (this: any): any { t(), e.emit(on.AdPaused); }), e.video.pause(); }); } }, { key: "resumeAd", value: function (this: any): any { var e: any = this; return this.logger(".resumeAd()"), new Promise(function (this: any, t: any, n: any): any { return e._hasPlayed ? e.video.paused ? (D(e.video, "play", function (this: any): any { t(), e.emit(on.AdPlaying); }), void e._forcePlaying().catch(He)) : t() : n(new Error("has not been started yet")); }); } }, { key: "_skipButton", value: function (this: any): any { var e: any = this; const offset = this._skipOffset;
        if (typeof offset !== 'number' || !Number.isFinite(offset) || offset < 0) return;
        const ready = () => {
            if (e._hasStopped || e.adSkippableState || !e._hasPlayed || !e.video || !Number.isFinite(e.video.currentTime) || e.video.currentTime < offset) return;
            e.adSkippableState = true; e.emit(on.AdSkippableStateChange);
        };
        const skip = () => {
            ready();
            if (!e.adSkippableState || e._hasStopped || e._skipped) return;
            e._skipped = true; e.emit(on.AdSkipped); e.stopAd();
        };
        M(e.video, 'timeupdate', ready, e._ac?.signal);
        this._makeSkip(this.container, offset, ready, skip, this);
        ready(); } }]); var n: any; }(A()), Tn: any = { display: "block", width: "100%", height: "100%", objectFit: "contain" }, On: any = { preload: "metadata", muted: !0, volume: 0 };
    return { VideoCreative: xn, videoStyle: Tn, videoDefaults: On };
}
export function createAdStaticCreative({ l, m, d, p, h, En, on, N, A }: StaticCreativeDependencies) {
    var Sn: any = function (this: any, e: any): any { function t(this: any, e: any, n: any): any { var r: any, i: any, o: any; return l(this, t), i = this, o = p(o = t), (r = h(i, En() ? Reflect.construct(o, [], p(i).constructor) : o.apply(i, void 0))).container = e, r.log = n, [on.AdLoaded, on.AdStarted, on.AdImpression, on.AdError, on.AdStopped].forEach(function (this: any, e: any): any { r.on(e, n.bind(null, e)); }), n("new"), r; } return m(t, e), d(t, [{ key: "adRemainingTime", get: function (this: any): any { return -1; } }, { key: "adDuration", get: function (this: any): any { return -1; } }, { key: "adVolume", get: function (this: any): any { return -1; }, set: function (this: any, e: any): any { } }, { key: "pauseAd", value: function (this: any): any { return Promise.resolve(); } }, { key: "resumeAd", value: function (this: any): any { return Promise.resolve(); } }, { key: "_createClickArea", value: function (this: any): any { var e: any = this; this.log("create click area"), this.container.appendChild(N("div", { width: "100%", height: "100%", opacity: 0, zIndex: 1, position: "absolute", top: 0, left: 0 }, { onclick: function (this: any): any { e.emit(on.AdClickThru, null, null, !0); } })); } }]); }(A());
    return Sn;
}
