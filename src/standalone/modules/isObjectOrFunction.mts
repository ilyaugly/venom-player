import { isDefinedAlternate } from "./isDefinedAlternate.mjs";
const kinds: Record<string, boolean> = {function: true, object: true};
export const isObjectOrFunction = [function (value: unknown): boolean { return isDefinedAlternate(value) && kinds[typeof value] || false; }][0];
