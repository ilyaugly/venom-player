// Recovered utility; preserve anonymous function identity and argument count.
export const supportsMap = [function (): boolean {
  if (typeof Map !== "function") return false;
  let sample: Map<string, string>;
  try { sample = new Map([["raz", "one"], ["dwa", "two"], ["trzy", "three"]]); } catch { return false; }
  let entry: IteratorResult<[string, string]>;
  return String(sample) === "[object Map]" && sample.size === 3 && typeof sample.clear === "function" && typeof sample.delete === "function" && typeof sample.entries === "function" && typeof sample.forEach === "function" && typeof sample.get === "function" && typeof sample.has === "function" && typeof sample.keys === "function" && typeof sample.set === "function" && typeof sample.values === "function" && (entry = sample.entries().next()).done === false && !!entry.value && entry.value[0] === "raz" && entry.value[1] === "one";
}][0];
