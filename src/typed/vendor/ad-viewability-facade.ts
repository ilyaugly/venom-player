/** Original viewability event facade and local media capability sample helpers. */
interface ViewabilityFacadeDependencies {
    A: any;
    y: any;
    l: any;
    p: any;
    h: any;
    m: any;
    d: any;
    Le: any;
    a: any;
    b: any;
}
export function createViewabilityFacade({ A, y, l, p, h, m, d, Le, a, b }: ViewabilityFacadeDependencies): any {
    var Ie: any = function (this: any): any {
        try {
            var e: any = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function (this: any): any { }));
        }
        catch (e: any) { }
        return (Ie = function (this: any): any { return !!e; })();
    };
    var Me: any = y(), Re: any = function (this: any, e: any): any {
        function t(this: any, e: any, n: any): any { var r: any, i: any, o: any; return l(this, t), i = this, o = p(o = t), (r = h(i, Ie() ? Reflect.construct(o, [], p(i).constructor) : o.apply(i, void 0)))._container = e, r._vars = { unmeasurable: null, vblt: null, wasViewableCompleted: !1 }, r._ready = new Promise(function (this: any, e: any): any { r._vars.readyResolver = e; }), r._measure(!!n), r._logger(), r; }
        return m(t, e), d(t, [{ key: "_logger", value: function (this: any): any { var e: any = this; this.once("unmeasureable", function (this: any): any { Me("unmeasureable %o", e._container); }), this.once("complete", function (this: any): any { Me("complete %o", e._container); }), this.on("change", function (this: any, t: any): any { Me("change %o, metrics: %o", e._container, t); }); } }, { key: "_measure", value: function (this: any, e: any): any { var t: any = this, n: any = { autostart: e }; this.vv = new Le(this._container, n).onViewableChange(function (this: any, e: any): any { var n: any = Math.min(Math.round(100 * e.percentViewable), 100), r: any = [Math.min(e.elementWidth, e.viewportWidth), Math.min(e.elementHeight, e.viewportHeight)]; t._vars.vblt = n, t._vars.readyResolver(), t.emit("change", { viewability: n, viewport: r }); }).onViewableComplete(function (this: any): any { t._vars.wasViewableCompleted = !0, t._vars.readyResolver(), t.emit("complete"); }).onUnmeasureable(function (this: any): any { t._vars.unmeasurable = !0, t._vars.readyResolver(), t.emit("unmeasureable"); }), Me("measure %o", this._container, n); } }, { key: "start", value: function (this: any): any {
                    if (!this._vars.unmeasurable)
                        try {
                            this.vv.start();
                        }
                        catch (e: any) { }
                } }, { key: "dispose", value: function (this: any): any { this.removeAllListeners(), this.vv.dispose(); } }, { key: "unmeasurable", get: function (this: any): any { return this._vars.unmeasurable; } }, { key: "viewability", get: function (this: any): any { return this.unmeasurable ? null : this._vars.vblt; } }, { key: "ready", get: function (this: any): any { return this._ready; } }, { key: "awaitForVisibleIfPossible", value: (n = a(b().mark(function e(this: any): any {
                    var t: any, n: any = this, r: any = arguments;
                    return b().wrap(function (this: any, e: any): any {
                        for (;;)
                            switch (e.prev = e.next) {
                                case 0: return t = r.length > 0 && void 0 !== r[0] ? r[0] : 1, e.next = 1, this.ready;
                                case 1:
                                    if (!this.unmeasurable) {
                                        e.next = 2;
                                        break;
                                    }
                                    return e.abrupt("return");
                                case 2:
                                    if (!(this.viewability > t)) {
                                        e.next = 3;
                                        break;
                                    }
                                    return e.abrupt("return", this.viewability);
                                case 3: return e.abrupt("return", new Promise(function (this: any, e: any): any { var r: any = n; n.on("change", function n(this: any, i: any): any { var o: any = i.viewability; o > t && (e(o), r.off("change", n)); }); }));
                                case 4:
                                case "end": return e.stop();
                            }
                    }, e, this);
                })), function (this: any): any { return n.apply(this, arguments); }) }]);
        var n: any;
    }(A());
    return Re;
}
export function createMediaSampleAppender(N: any, Ne: boolean, ze: boolean): (element: any) => void {
    function Ge(this: any, e: any): any { Ne || ze || Xe(e, "video/webm", "data:video/webm;base64,GkXfo0AgQoaBAUL3gQFC8oEEQvOBCEKCQAR3ZWJtQoeBAkKFgQIYU4BnQI0VSalmQCgq17FAAw9CQE2AQAZ3aGFtbXlXQUAGd2hhbW15RIlACECPQAAAAAAAFlSua0AxrkAu14EBY8WBAZyBACK1nEADdW5khkAFVl9WUDglhohAA1ZQOIOBAeBABrCBCLqBCB9DtnVAIueBAKNAHIEAAIAwAQCdASoIAAgAAUAmJaQAA3AA/vz0AAA="), Xe(e, "video/mp4", "data:video/mp4;base64,AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAAIZnJlZQAAAyFtZGF03gIATGF2YzU4LjExLjEwMQBCQY2QGNkBjgAAAqAGBf//nNxF6b3m2Ui3lizYINkj7u94MjY0IC0gY29yZSAxNTUgLSBILjI2NC9NUEVHLTQgQVZDIGNvZGVjIC0gQ29weWxlZnQgMjAwMy0yMDE4IC0gaHR0cDovL3d3dy52aWRlb2xhbi5vcmcveDI2NC5odG1sIC0gb3B0aW9uczogY2FiYWM9MSByZWY9MyBkZWJsb2NrPTE6MDowIGFuYWx5c2U9MHgzOjB4MTEzIG1lPWhleCBzdWJtZT03IHBzeT0xIHBzeV9yZD0xLjAwOjAuMDAgbWl4ZWRfcmVmPTEgbWVfcmFuZ2U9MTYgY2hyb21hX21lPTEgdHJlbGxpcz0xIDh4OGRjdD0xIGNxbT0wIGRlYWR6b25lPTIxLDExIGZhc3RfcHNraXA9MSBjaHJvbWFfcXBfb2Zmc2V0PS0yIHRocmVhZHM9MSBsb29rYWhlYWRfdGhyZWFkcz0xIHNsaWNlZF90aHJlYWRzPTAgbnI9MCBkZWNpbWF0ZT0xIGludGVybGFjZWQ9MCBibHVyYXlfY29tcGF0PTAgY29uc3RyYWluZWRfaW50cmE9MCBiZnJhbWVzPTMgYl9weXJhbWlkPTIgYl9hZGFwdD0xIGJfYmlhcz0wIGRpcmVjdD0xIHdlaWdodGI9MSBvcGVuX2dvcD0wIHdlaWdodHA9MiBrZXlpbnQ9MjUwIGtleWludF9taW49MjMgc2NlbmVjdXQ9NDAgaW50cmFfcmVmcmVzaD0wIHJjX2xvb2thaGVhZD00MCByYz1jcmYgbWJ0cmVlPTEgY3JmPTIzLjAgcWNvbXA9MC42MCBxcG1pbj0wIHFwbWF4PTY5IHFwc3RlcD00IGlwX3JhdGlvPTEuNDAgYXE9MToxLjAwAIAAAAATZYiEAN/UwLmKbUOy/HPe7/dRHyFBbGyBAgQI2QIECBHAIUHabIECBGyBAgRwAAAAC0GaIWNg+FEV/7OAIUHYbIECBAjZAgQIEcAhQdo8iQIELEEJAgQscAAABW1tb292AAAAbG12aGQAAAAAAAAAAAAAAAAAAAPoAAAAaAABAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAACS3RyYWsAAABcdGtoZAAAAAMAAAAAAAAAAAAAAAEAAAAAAAAAVAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAABMtEAAIAAAAAACRlZHRzAAAAHGVsc3QAAAAAAAAAAQAAAFQAAAAAAAEAAAAAAcNtZGlhAAAAIG1kaGQAAAAAAAAAAAAAAAAAAF3AAAAH0lXEAAAAAAAtaGRscgAAAAAAAAAAdmlkZQAAAAAAAAAAAAAAAFZpZGVvSGFuZGxlcgAAAAFubWluZgAAABR2bWhkAAAAAQAAAAAAAAAAAAAAJGRpbmYAAAAcZHJlZgAAAAAAAAABAAAADHVybCAAAAABAAABLnN0YmwAAACqc3RzZAAAAAAAAAABAAAAmmF2YzEAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAABAACAEgAAABIAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAY//8AAAA0YXZjQwFkAAr/4QAbZ2QACqzZX54j/wFAAQsQAAA+kAALuADxIllgAQAGaOvjyyLAAAAAEHBhc3AAAAFAAAABCwAAABhzdHRzAAAAAAAAAAEAAAACAAAD6QAAABRzdHNzAAAAAAAAAAEAAAABAAAAHHN0c2MAAAAAAAAAAQAAAAEAAAABAAAAAQAAABxzdHN6AAAAAAAAAAAAAAACAAACuwAAAA8AAAAYc3RjbwAAAAAAAAACAAAASQAAAx4AAAJNdHJhawAAAFx0a2hkAAAAAwAAAAAAAAAAAAAAAgAAAAAAAABoAAAAAAAAAAAAAAABAQAAAAABAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAJGVkdHMAAAAcZWxzdAAAAAAAAAABAAAAUAAABAAAAQAAAAABxW1kaWEAAAAgbWRoZAAAAAAAAAAAAAAAAAAArEQAABHISrMAAAAAAC1oZGxyAAAAAAAAAABzb3VuAAAAAAAAAAAAAAAAU291bmRIYW5kbGVyAAAAAXBtaW5mAAAAEHNtaGQAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAATRzdGJsAAAAanN0c2QAAAAAAAAAAQAAAFptcDRhAAAAAAAAAAEAAAAAAAAAAAACABAAAAAArEQAAAAAADZlc2RzAAAAAAOAgIAlAAIABICAgBdAFQAAAAAAF+oAABfqBYCAgAUSEFblAAaAgIABAgAAACBzdHRzAAAAAAAAAAIAAAAEAAAEAAAAAAEAAAHIAAAAKHN0c2MAAAAAAAAAAgAAAAEAAAABAAAAAQAAAAIAAAACAAAAAQAAAChzdHN6AAAAAAAAAAAAAAAFAAAAGQAAAA4AAAAMAAAADgAAAA4AAAAcc3RjbwAAAAAAAAADAAAAMAAAAwQAAAMtAAAAGnNncGQBAAAAcm9sbAAAAAIAAAAB//8AAAAcc2JncAAAAAByb2xsAAAAAQAAAAUAAAABAAAAYXVkdGEAAABZbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAbWRpcmFwcGwAAAAAAAAAAAAAAAAsaWxzdAAAACSpdG9vAAAAHGRhdGEAAAABAAAAAExhdmY1OC45LjEwMA=="); }
    function Xe(this: any, e: any, t: any, n: any): any { e.appendChild(N("source", {}, { type: t, src: n })); }
    return Ge;
}
