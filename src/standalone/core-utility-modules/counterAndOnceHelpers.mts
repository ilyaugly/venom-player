import { slicedToArrayHelper as __venomDirect0 } from "../helper-modules/slicedToArrayHelper.mjs";
import { toConsumableArrayHelper as __venomDirect1 } from "../helper-modules/toConsumableArrayHelper.mjs";
import { createClassHelper as __venomDirect2 } from "../helper-modules/createClassHelper.mjs";
const t: any = {};
for (const [key, get] of Object.entries({ Kg: function (this: any) { return a; }, nq: function (this: any) { return s; } })) Object.defineProperty(t, key, { enumerable: true, get });
    var r: any = __venomDirect0, i: any = __venomDirect1, o: any = __venomDirect2, a: any = function (this: any) { function e(this: any, e: any) { this.current = 0, this.callbacks_ = []; var t: any = this; setTimeout(function n(this: any) { setTimeout(n, e); for (var o = 0, a: any = (0, i.A)(t.callbacks_); o < a.length; o++) {
        var s: any = (0, r.A)(a[o], 2), c: any = s[0], u: any = s[1];
        t.current > c && u(t.current);
    } t.current = 0; }, e); } var t: any = e.prototype; return t.inc = function (this: any) { this.current++; }, t.threshold = function (this: any, e: any, t: any) { return this.callbacks_.push([e, t]), this; }, (0, o.A)(e); }();
    function s(this: any, e: any) { return function (this: any) { if (e) {
        var t: any = e.apply(void 0, arguments);
        return e = void 0, t;
    } }; }
export { t as counterAndOnceHelpers };
