import { isDefinedAlternate } from "../modules/isDefinedAlternate.mjs";
const keys = Object.keys;
export const objectKeysFallbackAlternate = [function (value: unknown): string[] { return keys(isDefinedAlternate(value) ? Object(value) : value as object); }][0];
