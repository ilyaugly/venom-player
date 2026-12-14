const sample = "razdwatrzy" as string & { contains?: (value: string) => boolean };
export const supportsStringContainsAlternate = [function (): boolean { return typeof sample.contains === "function" && sample.contains("dwa") === true && sample.contains("foo") === false; }][0];
