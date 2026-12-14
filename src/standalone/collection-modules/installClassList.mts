
const contexts: any = new WeakMap();
export function installClassList(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    
    "document" in window.self && ((!("classList" in document.createElement("_")) || document.createElementNS && !("classList" in document.createElementNS("http://www.w3.org/2000/svg", "g"))) && function (this: any, e?: any): any {
    "use strict";
    if ("Element" in e) {
        var t: any = "classList", n: any = "prototype", r: any = e.Element[n], i: any = Object, o: any = (String as any)[n].trim || function (this: any): any { return this.replace(/^\s+|\s+$/g, ""); }, a: any = (Array as any)[n].indexOf || function (this: any, e?: any): any { for (var t = 0, n: any = this.length; t < n; t++)
            if (t in this && this[t] === e)
                return t; return -1; }, s: any = function (this: any, e?: any, t?: any): any { this.name = e, this.code = (DOMException as any)[e], this.message = t; }, c: any = function (this: any, e?: any, t?: any): any { if ("" === t)
            throw new s("SYNTAX_ERR", "An invalid or illegal string was specified"); if (/\s/.test(t))
            throw new s("INVALID_CHARACTER_ERR", "String contains an invalid character"); return a.call(e, t); }, u: any = function (this: any, e?: any): any { for (var t: any = o.call(e.getAttribute("class") || ""), n: any = t ? t.split(/\s+/) : [], r = 0, i: any = n.length; r < i; r++)
            this.push(n[r]); this._updateClassName = function (this: any): any { e.setAttribute("class", this.toString()); }; }, l: any = u[n] = [], f: any = function (this: any): any { return new u(this); };
        if (s[n] = (Error as any)[n], l.item = function (this: any, e?: any): any { return this[e] || null; }, l.contains = function (this: any, e?: any): any { return -1 !== c(this, e += ""); }, l.add = function (this: any): any { var e: any, t: any = arguments, n = 0, r: any = t.length, i: any = !1; do {
            -1 === c(this, e = t[n] + "") && (this.push(e), i = !0);
        } while (++n < r); i && this._updateClassName(); }, l.remove = function (this: any): any { var e: any, t: any, n: any = arguments, r = 0, i: any = n.length, o: any = !1; do {
            for (t = c(this, e = n[r] + ""); -1 !== t;)
                this.splice(t, 1), o = !0, t = c(this, e);
        } while (++r < i); o && this._updateClassName(); }, l.toggle = function (this: any, e?: any, t?: any): any { e += ""; var n: any = this.contains(e), r: any = n ? !0 !== t && "remove" : !1 !== t && "add"; return r && this[r](e), !0 === t || !1 === t ? t : !n; }, l.toString = function (this: any): any { return this.join(" "); }, i.defineProperty) {
            var d: any = { get: f, enumerable: !0, configurable: !0 };
            try {
                i.defineProperty(r, t, d);
            }
            catch (e: any) {
                void 0 !== e.number && -2146823252 !== e.number || (d.enumerable = !1, i.defineProperty(r, t, d));
            }
        }
        else
            i[n].__defineGetter__ && r.__defineGetter__(t, f);
    }
}(window.self), function (this: any): any {
    "use strict";
    var e: any = document.createElement("_");
    if (e.classList.add("c1", "c2"), !e.classList.contains("c2")) {
        var t: any = function (this: any, e?: any): any { var t: any = (DOMTokenList.prototype as any)[e]; (DOMTokenList.prototype as any)[e] = function (this: any, e?: any): any { var n: any, r: any = arguments.length; for (n = 0; n < r; n++)
            e = arguments[n], t.call(this, e); }; };
        t("add"), t("remove");
    }
    if (e.classList.toggle("c3", !1), e.classList.contains("c3")) {
        var n: any = DOMTokenList.prototype.toggle;
        DOMTokenList.prototype.toggle = function (this: any, e?: any, t?: any): any { return 1 in arguments && !this.contains(e) == !t ? t : n.call(this, e); };
    }
    e = null;
}());
    return state.value;
}
