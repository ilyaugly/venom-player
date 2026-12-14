import { noopA } from "../unwrapped/noopA.mjs";
const absent = noopA();
export const isDefined = [function (value: unknown): boolean { return value !== absent && value !== null; }][0];
