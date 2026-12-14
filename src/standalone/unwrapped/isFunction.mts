// Recovered utility; preserve anonymous function identity and argument count.
export const isFunction = [function (value: unknown): value is Function {
  return typeof value === "function";
}][0];
