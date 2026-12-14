/** HTML, iframe and image creative controllers. Retains the original descriptor and asynchronous scheduling semantics. */
interface StaticFormatDependencies {
    l: any;
    m: any;
    d: any;
    p: any;
    h: any;
    a: any;
    b: any;
    P: any;
    N: any;
    on: any;
    Sn: any;
}
export function createAdStaticFormats({ l, m, d, p, h, a, b, P, N, on, Sn }: StaticFormatDependencies) {
    var Pn: any = function (this: any): any {
        try {
            var e: any = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function (this: any): any { }));
        }
        catch (e: any) { }
        return (Pn = function (this: any): any { return !!e; })();
    };
    var Cn: any = function (this: any, e: any): any {
        function t(this: any): any { return l(this, t), e = this, r = arguments, n = p(n = t), h(e, Pn() ? Reflect.construct(n, r || [], p(e).constructor) : n.apply(e, r)); var e: any, n: any, r: any; }
        return m(t, e), d(t, [{ key: "load", value: (r = a(b().mark(function e(this: any, t: any, n: any, r: any): any {
                    var i: any;
                    return b().wrap(function (this: any, e: any): any {
                        for (;;)
                            switch (e.prev = e.next) {
                                case 0:
                                    if (this.log("load(%o, %o, %o)", t, n, r), P(t)) {
                                        e.next = 1;
                                        break;
                                    }
                                    throw i = "invalid mediaFile link", this.log(i), new Error(i);
                                case 1: this._html = t, this._clickThrough = r, this.emit(on.AdLoaded);
                                case 2:
                                case "end": return e.stop();
                            }
                    }, e, this);
                })), function (this: any, e: any, t: any, n: any): any { return r.apply(this, arguments); }) }, { key: "startAd", value: (n = a(b().mark(function e(this: any): any {
                    var t: any;
                    return b().wrap(function (this: any, e: any): any {
                        for (;;)
                            switch (e.prev = e.next) {
                                case 0:
                                    if (this.log("startAd()"), this._html) {
                                        e.next = 1;
                                        break;
                                    }
                                    throw t = "Ad not loaded", this.log(t), new Error(t);
                                case 1: this.container.innerHTML = this._html, this._clickThrough && this._createClickArea(), this.emit(on.AdStarted), this.emit(on.AdImpression);
                                case 2:
                                case "end": return e.stop();
                            }
                    }, e, this);
                })), function (this: any): any { return n.apply(this, arguments); }) }, { key: "stopAd", value: function (this: any): any { this.stopped_ || (this.stopped_ = !0, this.log("stopAd()"), this.container.innerHTML = "", this.emit(on.AdStopped)); } }]);
        var n: any, r: any;
    }(Sn);
    var jn: any = function (this: any): any {
        try {
            var e: any = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function (this: any): any { }));
        }
        catch (e: any) { }
        return (jn = function (this: any): any { return !!e; })();
    };
    var Ln: any = function (this: any, e: any): any {
        function t(this: any): any { return l(this, t), e = this, r = arguments, n = p(n = t), h(e, jn() ? Reflect.construct(n, r || [], p(e).constructor) : n.apply(e, r)); var e: any, n: any, r: any; }
        return m(t, e), d(t, [{ key: "load", value: (n = a(b().mark(function e(this: any, t: any, n: any, r: any): any {
                    var i: any;
                    return b().wrap(function (this: any, e: any): any {
                        for (;;)
                            switch (e.prev = e.next) {
                                case 0:
                                    if (this.log("load(%o, %o, %o)", t, n, r), P(t)) {
                                        e.next = 1;
                                        break;
                                    }
                                    throw i = "invalid src", this.log(i), new Error(i);
                                case 1: this._frame = N("iframe", { width: "100%", height: "100%", border: "none" }, { src: t }, { frameborder: 0 }), this._clickThrough = r, this.emit(on.AdLoaded);
                                case 2:
                                case "end": return e.stop();
                            }
                    }, e, this);
                })), function (this: any, e: any, t: any, r: any): any { return n.apply(this, arguments); }) }, { key: "startAd", value: function (this: any): any {
                    var e: any = this;
                    this.log("startAd()");
                    var t: any = this._frame;
                    if (!t) {
                        var n: any = "Ad not loaded";
                        return this.log(n), Promise.reject(new Error(n));
                    }
                    var r: any = new Promise(function (this: any, n: any, r: any): any { t.onload = n, t.onerror = r, setTimeout(r, 3e3), e.container.appendChild(t); });
                    return new Promise(function (this: any, t: any, n: any): any { return r.then(function (this: any): any { t(), e.emit(on.AdStarted), e.emit(on.AdImpression), e._clickThrough && e._createClickArea(); }, function (this: any): any { e.emit(on.AdError), n(), e.stopAd(); }); });
                } }, { key: "stopAd", value: function (this: any): any {
                    if (!this.stopped_) {
                        this.stopped_ = !0, this.log("stopAd()");
                        var e: any = this._frame;
                        if (e) {
                            var t: any = e.parentNode;
                            t && t.removeChild(e);
                        }
                        this.emit(on.AdStopped);
                    }
                } }]);
        var n: any;
    }(Sn);
    var In: any = function (this: any): any {
        try {
            var e: any = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function (this: any): any { }));
        }
        catch (e: any) { }
        return (In = function (this: any): any { return !!e; })();
    };
    var Mn: any = function (this: any, e: any): any {
        function t(this: any): any { return l(this, t), e = this, r = arguments, n = p(n = t), h(e, In() ? Reflect.construct(n, r || [], p(e).constructor) : n.apply(e, r)); var e: any, n: any, r: any; }
        return m(t, e), d(t, [{ key: "load", value: (r = a(b().mark(function e(this: any, t: any, n: any, r: any): any {
                    var i: any, o: any = this;
                    return b().wrap(function (this: any, e: any): any {
                        for (;;)
                            switch (e.prev = e.next) {
                                case 0: return this.log("load(%o, %o, %o)", t, n, r), this._clickThrough = r, e.prev = 1, e.next = 2, this._load(t);
                                case 2:
                                    e.next = 4;
                                    break;
                                case 3: throw e.prev = 3, i = e.catch(1), setTimeout(function (this: any): any { o.stopAd(); }), this.emit(on.AdError, i), i;
                                case 4: this._loaded = !0, this.emit(on.AdLoaded);
                                case 5:
                                case "end": return e.stop();
                            }
                    }, e, this, [[1, 3]]);
                })), function (this: any, e: any, t: any, n: any): any { return r.apply(this, arguments); }) }, { key: "_load", value: function (this: any, e: any): any {
                    var t: any = this;
                    if (!P(e)) {
                        var n: any = "empty src";
                        throw this.log(n), new Error(n);
                    }
                    var r: any = N("img", { width: "100%", height: "100%", display: "none" }, { src: e });
                    return this._img = r, new Promise(function (this: any, e: any, n: any): any { r.onload = e, r.onerror = n, setTimeout(e, 1e3), t.container.appendChild(r); });
                } }, { key: "startAd", value: (n = a(b().mark(function e(this: any): any {
                    var t: any, n: any, r: any = this;
                    return b().wrap(function (this: any, e: any): any {
                        for (;;)
                            switch (e.prev = e.next) {
                                case 0:
                                    if (this.log("startAd()"), this._loaded) {
                                        e.next = 1;
                                        break;
                                    }
                                    throw t = "img not loaded yet", this.log(t), new Error(t);
                                case 1: (n = this._img).style.display = "block", this.emit(on.AdStarted), this.emit(on.AdImpression), this._clickThrough && (this.log("listen click"), n.onclick = function (this: any): any { r.emit(on.AdClickThru, null, null, !0); });
                                case 2:
                                case "end": return e.stop();
                            }
                    }, e, this);
                })), function (this: any): any { return n.apply(this, arguments); }) }, { key: "stopAd", value: function (this: any): any {
                    if (!this.stopped_) {
                        this.stopped_ = !0, this.log("stopAd()");
                        var e: any = this._img;
                        if (e) {
                            var t: any = e.parentNode;
                            t && t.removeChild(e);
                        }
                        this.emit(on.AdStopped);
                    }
                } }]);
        var n: any, r: any;
    }(Sn);
    return { HtmlCreative: Cn, IframeCreative: Ln, ImageCreative: Mn };
}
