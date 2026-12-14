export const hasNativeMap: boolean = "undefined" != typeof Map && "[object Map]" === Object.prototype.toString.call(new Map);
