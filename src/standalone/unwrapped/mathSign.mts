// Recovered utility; preserve anonymous function identity and argument count.
export const mathSign = [function (value: unknown): number {
  const number = Number(value); return isNaN(number) || number === 0 ? number : number > 0 ? 1 : -1;
}][0];
