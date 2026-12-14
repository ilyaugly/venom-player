import { isDefinedAlternate } from "../modules/isDefinedAlternate.mjs";
export const requireDefinedAlternate = [function (value: unknown): unknown { if (!isDefinedAlternate(value)) throw new TypeError("Cannot use null or undefined"); return value; }][0];
