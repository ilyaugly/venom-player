declare const hasOwnProperty: typeof Object.prototype.hasOwnProperty;
import { isNotNullish } from "../unwrapped/isNotNullish.mjs";
const kinds = {object: true, function: true, undefined: true};
export const isObjectLike = [function (value: unknown): boolean { return !!isNotNullish(value) && hasOwnProperty.call(kinds, typeof value); }][0];
