// Recovered utility; preserve anonymous function identity and argument count.
export const requireFunction = [function (value: unknown): Function {
  if (typeof value !== "function") throw new TypeError((value as string) + " is not a function"); return value;
}][0];
