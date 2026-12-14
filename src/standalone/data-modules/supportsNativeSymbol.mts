const supportedTypes: Record<string, boolean> = {object: true, symbol: true};
export const supportsNativeSymbol = [function (): boolean {
  if (typeof Symbol !== "function") return false;
  const sample = Symbol("test symbol");
  try { String(sample); } catch { return false; }
  return !!supportedTypes[typeof Symbol.iterator] && !!supportedTypes[typeof Symbol.toPrimitive] && !!supportedTypes[typeof Symbol.toStringTag];
}][0];
