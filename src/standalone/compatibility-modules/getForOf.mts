import { isArgumentsObject as __venomDirect0 } from "../modules/isArgumentsObject.mjs";
import { requireFunction as __venomDirect1 } from "../unwrapped/requireFunction.mjs";
import { isStringValue as __venomDirect2 } from "../modules/isStringValue.mjs";
import { getIterator as __venomDirect3 } from "./getIterator.mjs";
const contexts: any = new WeakMap();
export function getForOf(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    
    var r: any = __venomDirect0, i: any = __venomDirect1, o: any = __venomDirect2, a: any = __venomDirect3(context), s: any = Array.isArray, c: any = Function.prototype.call, u: any = Array.prototype.some;
    state.value = function (this: any, e?: any, t?: any): any { var n: any, l: any, f: any, d: any, h: any, p: any, v: any, m: any, g: any = arguments[2]; if (s(e) || r(e) ? n = "array" : o(e) ? n = "string" : e = a(e), i(t), f = function (this: any): any { d = !0; }, "array" !== n)
        if ("string" !== n)
            for (l = e.next(); !l.done;) {
                if (c.call(t, g, l.value, f), d)
                    return;
                l = e.next();
            }
        else
            for (p = e.length, h = 0; h < p && (v = e[h], h + 1 < p && (m = v.charCodeAt(0)) >= 55296 && m <= 56319 && (v += e[++h]), c.call(t, g, v, f), !d); ++h)
                ;
    else
        u.call(e, function (this: any, e?: any): any { return c.call(t, g, e, f), d; }); };
    return state.value;
}
