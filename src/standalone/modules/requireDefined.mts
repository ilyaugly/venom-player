import { isDefined } from "../modules/isDefined.mjs";
export const requireDefined = [function (value: unknown): unknown { if (!isDefined(value)) throw new TypeError("Cannot use null or undefined"); return value; }][0];
