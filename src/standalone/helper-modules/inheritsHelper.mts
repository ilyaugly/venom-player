const t = {};
let r = function (e: Function, t: Function): unknown { return r = (Object as {setPrototypeOf?: typeof Object.setPrototypeOf}).setPrototypeOf ? (Object.setPrototypeOf as unknown as {bind(): typeof r}).bind() : function (e: Function & {__proto__?: unknown}, t: Function) { return e.__proto__ = t, e; }, r(e, t); }
    function i(e: Function, t: Function | null) { if ("function" != typeof t && null !== t)
        throw new TypeError("Super expression must either be null or a function"); e.prototype = Object.create(t && t.prototype, { constructor: { value: e, writable: !0, configurable: !0 } }), Object.defineProperty(e, "prototype", { writable: !1 }), t && r(e, t); }
    Object.defineProperty(t, "A", { enumerable: true, get: function () { return i; } });
export { t as inheritsHelper };
