import { isSymbolValueAlternate } from "../unwrapped/isSymbolValueAlternate.mjs";
export const requireSymbolAlternate = [function (value: unknown): unknown { if (!isSymbolValueAlternate(value)) throw new TypeError((value as string) + " is not a symbol"); return value; }][0];
