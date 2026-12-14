// Recovered utility; preserve anonymous function identity and argument count.
export const supportsObjectKeysPrimitiveAlternate = [function (): boolean {
  try { Object.keys("primitive"); return true; } catch { return false; }
}][0];
