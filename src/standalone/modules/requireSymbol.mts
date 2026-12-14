import { isSymbolValue } from "../unwrapped/isSymbolValue.mjs";
export const requireSymbol = [function (value: unknown): unknown { if (!isSymbolValue(value)) throw new TypeError((value as string) + " is not a symbol"); return value; }][0];
