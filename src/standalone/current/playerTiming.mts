import * as timing from "../../typed/utils/timing.ts";
const t = {};
    for (const [key, get] of Object.entries({ lQ: function () { return timing.noop; }, nF: function () { return timing.throttle; }, sg: function () { return timing.debounce; } })) Object.defineProperty(t, key, { enumerable: true, get });
export { t as playerTiming };
