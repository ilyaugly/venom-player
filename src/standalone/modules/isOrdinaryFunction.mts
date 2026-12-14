import { noopB } from "../unwrapped/noopB.mjs";
const tag = Object.prototype.toString, functionTag = tag.call(noopB);
export const isOrdinaryFunction = [function (value: unknown): boolean { return typeof value === "function" && tag.call(value) === functionTag; }][0];
