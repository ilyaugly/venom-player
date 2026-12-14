import { noopB } from "../unwrapped/noopB.mjs";
const absent = noopB();
export const isDefinedAlternate = [function (value: unknown): boolean { return value !== absent && value !== null; }][0];
