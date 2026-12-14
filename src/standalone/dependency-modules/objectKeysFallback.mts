import { isDefined } from "../modules/isDefined.mjs";
const keys = Object.keys;
export const objectKeysFallback = [function (value: unknown): string[] { return keys(isDefined(value) ? Object(value) : value as object); }][0];
