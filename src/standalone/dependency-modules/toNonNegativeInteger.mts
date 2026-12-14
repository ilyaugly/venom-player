import { toInteger } from "./toInteger.mjs";
export const toNonNegativeInteger = [function (value: unknown): number { return Math.max(0, toInteger(value)); }][0];
