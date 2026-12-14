const t = {};
var numeric = (function () { var exports = {};
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roundToStep = roundToStep;
exports.floorToStep = floorToStep;
exports.clamp = clamp;
exports.percentage = percentage;
exports.rgbToHsl = rgbToHsl;
/** Reconstructed numeric helpers; preserves legacy argument ordering. */
function roundToStep(value, step, max) {
    var rounded = Math.round(value / step) * step;
    return typeof max === 'number' ? Math.min(rounded, max) : rounded;
}
function floorToStep(value, step) {
    return Math.floor(value / step) * step;
}
function clamp(min, max, value) {
    return Math.max(min, Math.min(max, value));
}
function percentage(value) {
    return (100 * value).toFixed(1) + '%';
}
function rgbToHsl(red, green, blue) {
    red /= 255;
    green /= 255;
    blue /= 255;
    var min = Math.min(red, green, blue), max = Math.max(red, green, blue), delta = max - min;
    var hue = delta === 0 ? 0 : max === red ? (green - blue) / delta % 6 : max === green ? (blue - red) / delta + 2 : (red - green) / delta + 4;
    hue = Math.round(60 * hue);
    if (hue < 0)
        hue += 360;
    var lightness = (max + min) / 2;
    var saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));
    return { hue: hue, saturation: percentage(saturation), lightness: percentage(lightness) };
}

return exports; }());
    for (const [key, get] of Object.entries({ E1: function () { return numeric.percentage; }, PM: function () { return numeric.roundToStep; }, SU: function () { return numeric.rgbToHsl; }, Sv: function () { return numeric.clamp; }, q7: function () { return numeric.floorToStep; } })) Object.defineProperty(t, key, { enumerable: true, get });
export { t as playerNumericHelpers };
