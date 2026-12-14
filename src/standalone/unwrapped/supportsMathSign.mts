// Recovered utility; preserve anonymous function identity and argument count.
export const supportsMathSign = [function (): boolean {
  const sign = Math.sign; return typeof sign === "function" && sign(10) === 1 && sign(-20) === -1;
}][0];
