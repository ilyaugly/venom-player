// Recovered utility; preserve anonymous function identity and argument count.
export const supportsObjectAssignAlternate = [function (): boolean {
  const assign = Object.assign; if (typeof assign !== "function") return false; const sample: {foo: string; bar?: string; trzy?: string} = {foo: "raz"}; assign(sample, {bar: "dwa"}, {trzy: "trzy"}); return sample.foo + sample.bar + sample.trzy === "razdwatrzy";
}][0];
