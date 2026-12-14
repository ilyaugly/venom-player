// Explicit lazy initialization. Importing this module does not touch browser state.
const contexts: any = new WeakMap();
export function getBrowserDetection(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    Object.defineProperty(state.value, "D", { enumerable: true, get: function (this: any): any { return g; } });
Object.defineProperty(state.value, "Fr", { enumerable: true, get: function (this: any): any { return a; } });
Object.defineProperty(state.value, "RX", { enumerable: true, get: function (this: any): any { return s; } });
Object.defineProperty(state.value, "UP", { enumerable: true, get: function (this: any): any { return l; } });
Object.defineProperty(state.value, "gm", { enumerable: true, get: function (this: any): any { return u; } });
Object.defineProperty(state.value, "lB", { enumerable: true, get: function (this: any): any { return o; } });
Object.defineProperty(state.value, "m1", { enumerable: true, get: function (this: any): any { return b; } });
Object.defineProperty(state.value, "mU", { enumerable: true, get: function (this: any): any { return c; } });
Object.defineProperty(state.value, "su", { enumerable: true, get: function (this: any): any { return f; } });
Object.defineProperty(state.value, "sv", { enumerable: true, get: function (this: any): any { return p; } });
Object.defineProperty(state.value, "ua", { enumerable: true, get: function (this: any): any { return r; } });
Object.defineProperty(state.value, "xE", { enumerable: true, get: function (this: any): any { return h; } });
    var r: any = navigator.userAgent.replace("Mozilla/5.0 ", "").replace("(KHTML, like Gecko) ", "").replace(/ (AppleWebKit|Safari)\/537\.36/g, ""), i: any = function (this: any, e?: any): any { return r.includes(e); }, o: any = ["TV", "NetCast", "Linux; U", "BRAVIA", "Andr0id"].some(i) && !i("Mobile") || i("Pristavka/") || i("MIBOX"), a: any = !o && (/Android|webOS|Phone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(r) || navigator.maxTouchPoints > 2 && /Macintosh/i.test(r)), s: any = o ? "tv" : a ? "mobile" : "pc", c: any = i("iPhone") && !i("Windows"), u: any = i("Firefox"), l: any = i("Edge"), f: any = a && i("OPR/"), d: any = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection, h: any = (d || {}).downlink, p: any = d && d.effectiveType || "", v: any = d && d.addEventListener;
    v && d.addEventListener("change", function (this: any): any { h = d.downlink, p = d.effectiveType || "", m.forEach(function (this: any, e?: any): any { e(p); }); });
    var m: any = [], g: any = function (this: any, e?: any): any { v && m.push(e); }, b: any = (navigator as any).deviceMemory;
    return state.value;
}
