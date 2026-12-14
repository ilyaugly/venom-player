// Recovered utility; preserve anonymous function identity and argument count.
export const isSymbolValueAlternate = [function (value: unknown): boolean {
  if (!value) return false; if (typeof value === "symbol") return true; const candidate = value as {constructor?: {name?: string; toStringTag?: PropertyKey}} & Record<PropertyKey, unknown>; return !!candidate.constructor && candidate.constructor.name === "Symbol" && candidate[candidate.constructor.toStringTag as PropertyKey] === "Symbol";
}][0];
