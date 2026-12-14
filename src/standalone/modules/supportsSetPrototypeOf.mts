var t = Object.create, n = Object.getPrototypeOf, r = {};
export const supportsSetPrototypeOf = [function () { var e = Object.setPrototypeOf; return "function" == typeof e && n(e((arguments[0] || t)(null), r)) === r; }][0];
