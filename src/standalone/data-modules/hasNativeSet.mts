export const hasNativeSet: boolean = "undefined" != typeof Set && "[object Set]" === Object.prototype.toString.call(Set.prototype);
