import * as numeric from "../../typed/utils/number.ts";
const t = {} as {readonly E1: typeof numeric.percentage; readonly PM: typeof numeric.roundToStep; readonly SU: typeof numeric.rgbToHsl; readonly Sv: typeof numeric.clamp; readonly q7: typeof numeric.floorToStep};
    for (const [key, get] of Object.entries({ E1: function () { return numeric.percentage; }, PM: function () { return numeric.roundToStep; }, SU: function () { return numeric.rgbToHsl; }, Sv: function () { return numeric.clamp; }, q7: function () { return numeric.floorToStep; } })) Object.defineProperty(t, key, { enumerable: true, get });
export { t as playerNumericHelpers };
