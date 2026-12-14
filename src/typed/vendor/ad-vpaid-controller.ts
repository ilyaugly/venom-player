/** VPAID controller: original lifecycle, API descriptors and event scheduling. Frame style is obtained lazily from the host. */
interface VpaidDependencies {
    l: any;
    p: any;
    h: any;
    Fe: any;
    A: any;
    on: any;
    we: any;
    an: any;
    m: any;
    d: any;
    a: any;
    b: any;
    jt: any;
    N: any;
    $e: any;
    tt: any;
    D: any;
    fn: any;
    O: any;
    Lt: any;
    Ot: any;
    Et: any;
    ye: any;
    ve: any;
    M: any;
    R: any;
    getFrameStyle: () => any;
}
export function createVpaidController({ l, p, h, Fe, A, on, we, an, m, d, a, b, jt, N, $e, tt, D, fn, O, Lt, Ot, Et, ye, ve, M, R, getFrameStyle }: VpaidDependencies) {
    var dn: any = function (this: any): any {
        try {
            var e: any = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function (this: any): any { }));
        }
        catch (e: any) { }
        return (dn = function (this: any): any { return !!e; })();
    };
    var hn: any = "Ad not loaded yet.", pn: any = function (this: any, e: any): any {
        function t(this: any, e: any, n: any, r: any, i: any): any { var o: any, a: any, s: any; return l(this, t), a = this, s = p(s = t), (o = h(a, dn() ? Reflect.construct(s, [], p(a).constructor) : s.apply(a, void 0))).setMaxListeners(1e3), o.container = e, o.logger = n, o._noFrame = r, o.api = null, o.iframe = null, o.slot_ = null, o.videoSlot_ = Fe && i || null, o._bus = new (A()), o.isStopped = !1, [on.AdError, on.AdStopped].forEach(function (this: any, e: any): any { o._bus.once(e, function (this: any, t: any): any { n(e + " from advertiser"), "AdStopped" != e && o.emit(e, t), o.stopAd(!1); }); }), we(o._bus, o, an(), [on.AdLoaded, on.AdStarted, on.AdError, on.AdStopped, on.MRC_VIEW, on.MRC_UNMEASUREABLE]), an().forEach(function (this: any, e: any): any { o.on(e, n.bind(null, "emit %s", e)); }), n("new"), o; }
        return m(t, e), d(t, [{ key: "load", value: (r = a(b().mark(function e(this: any, t: any, n: any): any {
                    var r: any, i: any, o: any = this;
                    return b().wrap(function (this: any, e: any): any {
                        for (;;)
                            switch (e.prev = e.next) {
                                case 0: return "string" == typeof n && (n = n.trim()), this.logger(".load(%o, %o)", t, n), r = this._video(), this._noFrame && t.uri.startsWith(jt + "/npm/cdn4script") && !(window as Window & { getVPAIDAd?: unknown }).getVPAIDAd || (this.iframe = N("iframe", getFrameStyle(), { src: "about:blank" }, { allow: "autoplay", referrerpolicy: "unsafe-url", allowtransparency: "true" }), this.container.appendChild(this.iframe)), e.next = 1, $e(r);
                                case 1:
                                    if (this.canAutoPlay = e.sent, this.logger("videoSlotCanAutoPlay = %s", this.canAutoPlay), !(i = this.iframe)) {
                                        e.next = 3;
                                        break;
                                    }
                                    if (i.contentWindow) {
                                        e.next = 2;
                                        break;
                                    }
                                    throw this._error("no iframe.contentWindow");
                                case 2: (a = i.contentWindow.document).open(), a.close(), a.documentElement.style.cssText = "height:100%", a.body.style.cssText = "background:transparent;height:100%;margin:0;overflow:hidden";
                                case 3: return this.videoSlot_ = r, i ? this.slot_ = i.contentWindow.document.body : (this.slot_ = N("div", getFrameStyle()), this.container.appendChild(this.slot_)), this.logger("\nvideoSlot: %o\n slot: %o\n iframe: %o\n videoWrap:%o", this.videoSlot_, this.slot_, i, this.videoWrap), e.abrupt("return", new Promise(function (this: any, e: any, r: any): any { return o._loadJs(t, n, e, r); }));
                                case 4:
                                case "end": return e.stop();
                            }
                        var a: any;
                    }, e, this);
                })), function (this: any, e: any, t: any): any { return r.apply(this, arguments); }) }, { key: "_video", value: function (this: any): any {
                    var e: any = this.videoSlot_;
                    if (e)
                        return e;
                    var t: any = tt({ backgroundColor: "rgb(0, 0, 0)", position: "absolute", width: "100%", height: "100%", top: "0", left: "0" }), n: any = this.videoWrap = N("div", { display: "none" });
                    return n.appendChild(t), this.container.appendChild(n), D(t, "playing", function (this: any): any { n.style.display = "block"; }), t;
                } }, { key: "_loadJs", value: function (this: any, e: any, t: any, n: any, r: any): any {
                    var i: any, o: any, a: any, s: any, c: any = this, u: any = function (this: any): any {
                        if (fn)
                            try {
                                var e: any = fn.getItem("vpaid.js path");
                                if (e)
                                    return JSON.parse(e);
                            }
                            catch (e: any) { }
                    }() || O(e.uri), l: any = Date.now(), f: any = (i = u, a = function (this: any): any { r(c._error("load fail MediaFile " + u)); }, (s = Lt(o = function (this: any): any { c._jsLoaded(n, r, l, e.bitrate, t); }, function (this: any): any {
                        if (!Ot.isReady())
                            return a();
                        Ot.request("txt", i, !0).then(function (this: any, e: any): any { var t: any = Lt(null, a); t.innerText = e.data, s.parentElement.appendChild(t), o(); }).catch(a);
                    })).type = "application/javascript", s.src = i, i.startsWith(jt) && (s.crossOrigin = "anonymous"), s);
                    this.logger("script: %o", f), this.emit("preload"), (this.iframe ? this.iframe.contentWindow : window).document.head.appendChild(f);
                } }, { key: "_jsLoaded", value: function (this: any, e: any, t: any, n: any, r: any, i: any): any {
                    var o: any = this, a: any = Date.now() - n;
                    this.logger("js loaded %sms", a), this.emit("JSLoaded", a);
                    var s: any = this.iframe, c: any = (s ? s.contentWindow : window).getVPAIDAd;
                    if ("function" != typeof c)
                        return t(this._error("getVPAIDAd() not found"));
                    var u: any = c();
                    s || delete (window as Window & { getVPAIDAd?: unknown }).getVPAIDAd;
                    var l: any = u.handshakeVersion("2.0");
                    if (!/^[12](\.\d+)*$/.test(l))
                        return t(this._error("VPAID " + l + " is not supported."));
                    this.vpaid = u, u.reuse && u.reuse(Et);
                    var f: any = this._listenSize(s || this.slot_), d: any = this._bus;
                    null == console.groupCollapsed || console.groupCollapsed("subs to vpaid.js"), an().forEach(function (this: any, e: any): any { u.subscribe(d.emit.bind(d, e), e); }), null == console.groupEnd || console.groupEnd(), this.once(on.AdError, t), ye(d, ["AdLoaded", "AdImpression", "AdStarted", "AdVideoStart"]).then(function (this: any): any { o.api = u, e(), o.emit(on.AdLoaded); }), ye(d, ["AdStarted", "AdImpression", "AdVideoStart", "AdVideoFirstQuartile"]).then(function (this: any): any { o.emit(on.AdStarted); }), d.on(on.AdVideoComplete, function (this: any): any { var e: any = function (this: any): any { var e: any; ye(d, ["AdImpression", "AdVideoStart"]).then(function (this: any): any { e = !0; }), ve(1500).then(function (this: any): any { return !e && o.stopAd(); }); }; d.once("AdPaused", e), ye(d, ["AdImpression", "AdVideoStart", "AdError", "AdStopped"]).then(function (this: any): any { d.off("AdPaused", e); }); }), this.emit("initAdCalled"), u.initAd(f.width, f.height, "normal", r, { AdParameters: i }, { slot: this.slot_, videoSlot: this.videoSlot_, videoSlotCanAutoPlay: this.canAutoPlay });
                } }, { key: "_listenSize", value: function (this: any, e: any): any {
                    var t: any, n: any = this, r: any = window, i: any = 0, o: any = e.getBoundingClientRect(), a: any = { width: o.width, height: o.height }, s: any = function (this: any): any {
                        var t: any = Date.now();
                        if (!(t - i < 100) && n.api) {
                            i = t;
                            var r: any = e.getBoundingClientRect(), o: any = r.width, s: any = r.height;
                            a.width === o && a.height === s || (a.width = o, a.height = s, n.resizeAd(o, s, "normal"));
                        }
                    };
                    null == (t = e.contentWindow) || t.addEventListener("resize", s, !1), M(r, "scroll", s), M(r, "resize", s);
                    var c: any = setInterval(s, 250);
                    return this._removeSizeListeners = function (this: any): any { clearInterval(c), R(r, "scroll", s), R(r, "resize", s), R(e.contentWindow, "resize", s); }, a;
                } }, { key: "_error", value: function (this: any, e: any): any { var t: any = this; return this.emit(on.AdError, e), ve(1).then(function (this: any): any { t.stopAd(!1); }), new Error(e); } }, { key: "startAd", value: function (this: any): any {
                    for (var e: any = this, t: any = arguments.length, n: any = new Array(t), r: any = 0; r < t; r++)
                        n[r] = arguments[r];
                    return new Promise(function (this: any, t: any, r: any): any { e._bus.once(on.AdError, r), e._asyncApi.apply(e, ["startAd", on.AdStarted].concat(n)).then(t); });
                } }, { key: "stopAd", value: (n = a(b().mark(function e(this: any, t: any): any {
                    var n: any = this;
                    return b().wrap(function (this: any, e: any): any {
                        for (;;)
                            switch (e.prev = e.next) {
                                case 0:
                                    if (!this.isStopped) {
                                        e.next = 1;
                                        break;
                                    }
                                    return e.abrupt("return");
                                case 1:
                                    if (this.isStopped = !0, this.logger(".stopAd()"), !this.vpaid || !1 === t) {
                                        e.next = 2;
                                        break;
                                    }
                                    return e.next = 2, new Promise(function (this: any, e: any): any {
                                        n._bus.once("AdStopped", e);
                                        try {
                                            n.vpaid.stopAd();
                                        }
                                        catch (e: any) { }
                                        ve(500).then(e);
                                    });
                                case 2: this._cleanup(), this.emit(on.AdStopped);
                                case 3:
                                case "end": return e.stop();
                            }
                    }, e, this);
                })), function (this: any, e: any): any { return n.apply(this, arguments); }) }, { key: "_cleanup", value: function (this: any): any { var e: any, t: any, n: any, r: any, i: any = this; this._isClean || (this._isClean = !0, this.logger("cleanup"), null == (e = this._removeSizeListeners) || e.call(this), this._removeSizeListeners = null, null == (t = this.iframe) || t.remove(), this.iframe = null, this.vpaid = null, this.api = null, null == (n = this.videoWrap) || n.remove(), null == (r = this.slot_) || r.remove(), this.slot_ = null, setTimeout(function (this: any): any { i._bus.removeAllListeners(); }, 1e3)); } }, { key: "adVolume", set: function (this: any, e: any): any { this.logger("set adVolume to %s", e), this.videoSlot_ && (this.videoSlot_.volume = e), this._callApi("setAdVolume", e); } }, { key: "_callApi", value: function (this: any, e: any): any {
                    if (this.api) {
                        var t: any;
                        this.logger("%s()", e);
                        for (var n: any = arguments.length, r: any = new Array(n > 1 ? n - 1 : 0), i: any = 1; i < n; i++)
                            r[i - 1] = arguments[i];
                        return (t = this.api)[e].apply(t, r);
                    }
                    if ("getAdVolume" == e)
                        return 0;
                    if ("getAdDuration" == e || "getAdRemainingTime" == e)
                        return -2;
                    throw this.logger("%s() fail: %s", e, hn), new Error(hn + " Get " + e + " later");
                } }, { key: "_asyncApi", value: function (this: any, e: any, t: any): any {
                    for (var n: any = this, r: any = arguments.length, i: any = new Array(r > 2 ? r - 2 : 0), o: any = 2; o < r; o++)
                        i[o - 2] = arguments[o];
                    return this.api ? (this.logger("%s()", e), new Promise(function (this: any, r: any): any { var o: any; n.once(t, r), (o = n.api)[e].apply(o, i); })) : (this.logger("%s() fail: %s", e, hn), Promise.reject(new Error(hn)));
                } }]);
        var n: any, r: any;
    }(A());
    function vn(this: any, e: any, t: any): any { gn(e, { get: function (this: any): any { return this._callApi(t); } }); }
    function mn(this: any, e: any, t: any): any {
        gn(e, { value: function (this: any): any {
                for (var n: any = arguments.length, r: any = new Array(n), i: any = 0; i < n; i++)
                    r[i] = arguments[i];
                return this._asyncApi.apply(this, [e, t].concat(r));
            } });
    }
    function gn(this: any, e: any, t: any): any { t.enumerable = !1, t.configurable = !0, "value" in t && (t.writable = !0), Object.defineProperty(pn.prototype, e, t); }
    vn("adLinear", "getAdLinear"), vn("adWidth", "getAdWidth"), vn("adHeight", "getAdHeight"), vn("adExpanded", "getAdExpanded"), vn("adSkippableState", "getAdSkippableState"), vn("adRemainingTime", "getAdRemainingTime"), vn("adDuration", "getAdDuration"), vn("adVolume", "getAdVolume"), vn("adCompanions", "getAdCompanions"), vn("adIcons", "getAdIcons"), mn("resizeAd", on.AdSizeChange), mn("pauseAd", on.AdPaused), mn("resumeAd", on.AdPlaying), mn("expandAd", on.AdExpandedChange), mn("collapseAd", on.AdExpandedChange), mn("skipAd", on.AdSkipped);
    return pn;
}
