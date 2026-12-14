// Recovered utility; preserve anonymous function identity and argument count.
export const supportsArrayFrom = [function (): boolean {
  const from = Array.from; if (typeof from !== "function") return false; const sample = ["raz", "dwa"]; const result = from(sample); return Boolean(result && result !== sample && result[1] === "dwa");
}][0];
