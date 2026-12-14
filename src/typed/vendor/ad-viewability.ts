/** Viewability metrics and observer/controller. The original ES5 class descriptor and iterator semantics are retained at the compatibility boundary. */
export function createViewMetrics(iframeContext: () => string, focus: () => boolean) {
    return function W(element: HTMLElement | null | undefined) {
        return { viewportWidth: Math.max(document.body.clientWidth, window.innerWidth) || -1,
            viewportHeight: Math.max(document.body.clientHeight, window.innerHeight) || -1,
            elementWidth: (element == null ? undefined : element.clientWidth) || -1,
            elementHeight: (element == null ? undefined : element.clientHeight) || -1,
            iframeContext: iframeContext(), focus: focus() };
    };
}
interface ViewabilityDependencies {
    l: any;
    d: any;
    m: any;
    p: any;
    h: any;
    Ee: any;
    W: (element: any) => object;
    Ae: string;
    ke: string;
    xe: string;
    Te: string;
    Oe: string;
}
export function createAdViewability({ l, d, m, p, h, Ee, W, Ae, ke, xe, Te, Oe }: ViewabilityDependencies) {
    function Se(this: any, e: any, t: any): any {
        (null == t || t > e.length) && (t = e.length);
        for (var n: any = 0, r: any = Array(t); n < t; n++)
            r[n] = e[n];
        return r;
    }
    var Pe: any = function (this: any): any {
        try {
            var e: any = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function (this: any): any { }));
        }
        catch (e: any) { }
        return (Pe = function (this: any): any { return !!e; })();
    };
    var Ce: any = function (this: any, e: any): any {
        function t(this: any, e: any): any {
            var n: any, r: any, i: any, o: any = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : je.criteria;
            if (l(this, t), r = this, i = p(i = t), n = h(r, Pe() ? Reflect.construct(i, [], p(r).constructor) : i.apply(r, void 0)), !e)
                throw "element not provided";
            return n.element = e, n.criteria = o, n.inView = !1, n.started = !1, n.notificationLevels = Array.from({ length: 101 }, function (this: any, e: any, t: any): any { return t / 100; }), -1 === n.notificationLevels.indexOf(n.criteria.inViewThreshold) && n.notificationLevels.push(n.criteria.inViewThreshold), n;
        }
        return m(t, e), d(t, [{ key: "start", value: function (this: any): any { this.observer = new window.IntersectionObserver(this.viewableChange.bind(this), { threshold: this.notificationLevels }), this.observer.observe(this.element); } }, { key: "dispose", value: function (this: any): any { this.observer && (this.observer.unobserve(this.element), this.observer.disconnect()); } }, { key: "unmeasureable", get: function (this: any): any { return !window.IntersectionObserver || this.usesPolyfill || !((e = this.element) && e.toString().indexOf("Element") > -1); var e: any; } }, { key: "viewable", get: function (this: any): any { return this.inView; } }, { key: "techniqueName", get: function (this: any): any { return "IntersectionObserver"; } }, { key: "usesPolyfill", get: function (this: any): any { return "number" == typeof (window.IntersectionObserver.prototype as any).THROTTLE_TIMEOUT; } }, { key: "viewableChange", value: function (this: any, e: any): any {
                    var t: any, n: any = function (this: any, e: any): any {
                        var t: any = "undefined" != typeof Symbol && e[Symbol.iterator] || e["@@iterator"];
                        if (!t) {
                            if (Array.isArray(e) || (t = function (this: any, e: any, t?: any): any {
                                if (e) {
                                    if ("string" == typeof e)
                                        return Se(e, t);
                                    var n: any = {}.toString.call(e).slice(8, -1);
                                    return "Object" === n && e.constructor && (n = e.constructor.name), "Map" === n || "Set" === n ? Array.from(e) : "Arguments" === n || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n) ? Se(e, t) : void 0;
                                }
                            }(e))) {
                                t && (e = t);
                                var n: any = 0, r: any = function (this: any): any { };
                                return { s: r, n: function (this: any): any { return n >= e.length ? { done: !0 } : { done: !1, value: e[n++] }; }, e: function (this: any, e: any): any { throw e; }, f: r };
                            }
                            throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
                        }
                        var i: any, o: any = !0, a: any = !1;
                        return { s: function (this: any): any { t = t.call(e); }, n: function (this: any): any { var e: any = t.next(); return o = e.done, e; }, e: function (this: any, e: any): any { a = !0, i = e; }, f: function (this: any): any {
                                try {
                                    o || null == t.return || t.return();
                                }
                                finally {
                                    if (a)
                                        throw i;
                                }
                            } };
                    }(e);
                    try {
                        for (n.s(); !(t = n.n()).done;) {
                            var r: any = t.value;
                            void 0 !== r.intersectionRatio && (this.percentViewable = r.intersectionRatio, r.intersectionRatio < this.criteria.inViewThreshold && this.started && (this.inView = !1, this.listeners.outView.forEach(function (this: any, e: any): any { return e(); })), r.intersectionRatio >= this.criteria.inViewThreshold && !this.inView && (this.started = !0, this.inView = !0, this.listeners.inView.forEach(function (this: any, e: any): any { return e(); })), this.listeners.changeView.forEach(function (this: any, e: any): any { return e(); }));
                        }
                    }
                    catch (e: any) {
                        n.e(e);
                    }
                    finally {
                        n.f();
                    }
                } }]);
    }(d(function e(this: any): any { l(this, e), this.listeners = { inView: [], outView: [], changeView: [] }, this.percentViewable = 0; }, [{ key: "onInView", value: function (this: any, e: any): any { return this.addCallback(e, "inView"); } }, { key: "onChangeView", value: function (this: any, e: any): any { return this.addCallback(e, "changeView"); } }, { key: "onOutView", value: function (this: any, e: any): any { return this.addCallback(e, "outView"); } }, { key: "addCallback", value: function (this: any, e: any, t: any): any {
                if ("function" == typeof e && this.listeners[t])
                    this.listeners[t].push(e);
                else if ("function" != typeof e)
                    throw "callback must be function";
                return this;
            } }, { key: "start", value: function (this: any): any { } }, { key: "dispose", value: function (this: any): any { } }, { key: "unmeasureable", get: function (this: any): any { return !1; } }, { key: "viewable", get: function (this: any): any { return !1; } }, { key: "techniqueName", get: function (this: any): any { return "BaseTechnique"; } }])), je: any = { autostart: !0, techniques: [Ce], criteria: { inViewThreshold: .5, timeInView: 2e3 } }, Le: any = d(function e(this: any, t: any, n: any): any { var r: any = this; l(this, e), this._listeners = { start: [], stop: [], change: [], complete: [], unmeasureable: [] }, this._element = t, this._strategy = Object.assign({}, je, n), this._criteriaMet = !1; var i: any = this._technique = this._strategy.techniques.map(function (this: any, e: any): any { return new e(r._element, r._strategy.criteria); }).find(function (this: any, e: any): any { return !e.unmeasureable; }); i && this._listenTo(i), this.unmeasureable ? setTimeout(function (this: any): any { return r._publish(xe, W(r._element)); }, 0) : this._strategy.autostart && this._technique.start(); }, [{ key: "start", value: function (this: any): any { this._technique.start(); } }, { key: "dispose", value: function (this: any): any { this._technique && this._technique.dispose(), this.timer && this.timer.dispose(), this._listeners = {}; } }, { key: "onViewableChange", value: function (this: any, e: any): any { return this._on(Ae, e); } }, { key: "onViewableComplete", value: function (this: any, e: any): any { return this._on(ke, e), this._criteriaMet && this._handle(ke), this; } }, { key: "onUnmeasureable", value: function (this: any, e: any): any { return this._on(xe, e), this.unmeasureable && this._handle(xe), this; } }, { key: "unmeasureable", get: function (this: any): any { return !this._technique || this._technique.unmeasureable; } }, { key: "_listenTo", value: function (this: any, e: any): any { e.onInView(this._handle.bind(this, Te)), e.onChangeView(this._handle.bind(this, Ae)), e.onOutView(this._handle.bind(this, Oe)); } }, { key: "_handle", value: function (this: any, e: any): any {
                var t: any, n: any, r: any, i: any, o: any;
                switch (e) {
                    case Te:
                        if (this._criteriaMet)
                            break;
                        this.timer = new Ee(this._strategy.criteria.timeInView), this.timer.elapsed(this._handle.bind(this, ke)), this.timer.start(), t = "start";
                        break;
                    case Ae:
                        t = e;
                        break;
                    case ke:
                        this._criteriaMet || (this._criteriaMet = !0, t = e);
                        break;
                    case Oe:
                        this._criteriaMet || (this.timer && (this.timer.stop(), delete this.timer), t = "stop");
                        break;
                    case xe: t = xe;
                }
                if (t) {
                    var a: any = (n = this._technique, r = this._element, i = (n = n || {}).percentViewable, o = n.viewable, Object.assign({ percentViewable: null == i ? -1 : i, technique: n.techniqueName || -1, viewable: null == o ? -1 : o }, W(r)));
                    this._publish(t, a);
                }
            } }, { key: "_publish", value: function (this: any, e: any, t: any): any { e in this._listeners && this._listeners[e].forEach(function (this: any, e: any): any { return e(t); }); } }, { key: "_on", value: function (this: any, e: any, t: any): any {
                if ("function" != typeof t)
                    throw "callback must be a function";
                return this._listeners[e].push(t), this;
            } }]);
    return { observerTechnique: Ce, strategy: je, controller: Le };
}
