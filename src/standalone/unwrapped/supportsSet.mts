// Recovered utility; preserve anonymous function identity and argument count.
export const supportsSet = [function (): boolean {
  if (typeof Set !== "function") return false;
  const sample = new Set(["raz", "dwa", "trzy"]);
  let entry: IteratorResult<string>;
  return String(sample) === "[object Set]" && sample.size === 3 && typeof sample.add === "function" && typeof sample.clear === "function" && typeof sample.delete === "function" && typeof sample.entries === "function" && typeof sample.forEach === "function" && typeof sample.has === "function" && typeof sample.keys === "function" && typeof sample.values === "function" && (entry = sample.values().next()).done === false && entry.value === "raz";
}][0];
