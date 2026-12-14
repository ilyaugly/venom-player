// Recovered utility; preserve anonymous function identity and argument count.
export const supportsNumberIsNaN = [function (): boolean {
  const check = Number.isNaN; return typeof check === "function" && !check({}) && check(NaN) && !check(34);
}][0];
