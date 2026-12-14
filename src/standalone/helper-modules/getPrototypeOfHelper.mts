const t = {};
let r = function (e: object): unknown { return r = (Object as {setPrototypeOf?: typeof Object.setPrototypeOf}).setPrototypeOf ? (Object.getPrototypeOf as unknown as {bind(): typeof r}).bind() : function (e: object & {__proto__?: unknown}) { return e.__proto__ || Object.getPrototypeOf(e); }, r(e); };
    Object.defineProperty(t, "A", { enumerable: true, get: function () { return r; } });
export { t as getPrototypeOfHelper };
