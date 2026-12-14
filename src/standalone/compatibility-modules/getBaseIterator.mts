import { clearArrayLike as __venomDirect0 } from "../dependency-modules/clearArrayLike.mjs";
import { objectAssignAlternate as __venomDirect1 } from "../dependency-modules/objectAssignAlternate.mjs";
import { requireFunction as __venomDirect2 } from "../unwrapped/requireFunction.mjs";
import { requireDefinedAlternate as __venomDirect3 } from "../dependency-modules/requireDefinedAlternate.mjs";
import { createPropertyDescriptor as __venomDirect4 } from "../data-modules/createPropertyDescriptor.mjs";
import { getDescriptorCopy as __venomDirect5 } from "./getDescriptorCopy.mjs";
import { getSymbol as __venomDirect6 } from "./getSymbol.mjs";
const contexts: any = new WeakMap();
export function getBaseIterator(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    
    var r: any, i: any = __venomDirect0, o: any = __venomDirect1, a: any = __venomDirect2, s: any = __venomDirect3, c: any = __venomDirect4, u: any = __venomDirect5(context), l: any = __venomDirect6(context), f: any = Object.defineProperty, d: any = Object.defineProperties;
    state.value = r = function (this: any, e?: any, t?: any): any { if (!(this instanceof r))
        throw new TypeError("Constructor requires 'new'"); d(this, { __list__: c("w", s(e)), __context__: c("w", t), __nextIndex__: c("w", 0) }), t && (a(t.on), t.on("_add", this._onAdd), t.on("_delete", this._onDelete), t.on("_clear", this._onClear)); }, delete r.prototype.constructor, d(r.prototype, o({ _next: c(function (this: any): any { var e: any; if (this.__list__)
            return this.__redo__ && void 0 !== (e = this.__redo__.shift()) ? e : this.__nextIndex__ < this.__list__.length ? this.__nextIndex__++ : void this._unBind(); }), next: c(function (this: any): any { return this._createResult(this._next()); }), _createResult: c(function (this: any, e?: any): any { return void 0 === e ? { done: !0, value: void 0 } : { done: !1, value: this._resolve(e) }; }), _resolve: c(function (this: any, e?: any): any { return this.__list__[e]; }), _unBind: c(function (this: any): any { this.__list__ = null, delete this.__redo__, this.__context__ && (this.__context__.off("_add", this._onAdd), this.__context__.off("_delete", this._onDelete), this.__context__.off("_clear", this._onClear), this.__context__ = null); }), toString: c(function (this: any): any { return "[object " + (this[l.toStringTag] || "Object") + "]"; }) }, u({ _onAdd: c(function (this: any, e?: any): any { e >= this.__nextIndex__ || (++this.__nextIndex__, this.__redo__ ? (this.__redo__.forEach(function (this: any, t?: any, n?: any): any { t >= e && (this.__redo__[n] = ++t); }, this), this.__redo__.push(e)) : f(this, "__redo__", c("c", [e]))); }), _onDelete: c(function (this: any, e?: any): any { var t: any; e >= this.__nextIndex__ || (--this.__nextIndex__, this.__redo__ && (-1 !== (t = this.__redo__.indexOf(e)) && this.__redo__.splice(t, 1), this.__redo__.forEach(function (this: any, t?: any, n?: any): any { t > e && (this.__redo__[n] = --t); }, this))); }), _onClear: c(function (this: any): any { this.__redo__ && i.call(this.__redo__), this.__nextIndex__ = 0; }) }))), f(r.prototype, l.iterator, c(function (this: any): any { return this; }));
    return state.value;
}
