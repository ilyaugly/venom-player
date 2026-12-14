const t = {};
var timing = (function () { var exports = {};
"use strict";
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.debounce = debounce;
exports.throttle = throttle;
exports.noop = noop;
/** The legacy throttle includes a debounced trailing invocation. */
function debounce(callback, delay) {
    var timer;
    var wrapped = function () {
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            args[_i] = arguments[_i];
        }
        clearTimeout(timer);
        timer = setTimeout.apply(void 0, __spreadArray([callback, delay], args, false));
    };
    wrapped.cancel = function () { clearTimeout(timer); };
    return wrapped;
}
function throttle(callback, delay) {
    var last = 0;
    var trailing = debounce(invoke, delay);
    function invoke() {
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            args[_i] = arguments[_i];
        }
        var now = Date.now();
        if (last + delay < now) {
            last = now;
            callback.apply(undefined, args);
        }
        else
            trailing.apply(undefined, args);
    }
    invoke.cancel = trailing.cancel;
    return invoke;
}
function noop() { }

return exports; }());
    for (const [key, get] of Object.entries({ lQ: function () { return timing.noop; }, nF: function () { return timing.throttle; }, sg: function () { return timing.debounce; } })) Object.defineProperty(t, key, { enumerable: true, get });
export { t as playerTiming };
