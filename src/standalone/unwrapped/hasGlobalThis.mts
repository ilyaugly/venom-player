// Recovered utility; preserve anonymous function identity and argument count.
export const hasGlobalThis = [function (): boolean {
  return typeof globalThis === "object" && !!globalThis && globalThis.Array === Array;
}][0];
