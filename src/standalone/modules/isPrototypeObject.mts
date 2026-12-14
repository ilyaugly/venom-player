import { isObjectLike } from "./isObjectLike.mjs";
export const isPrototypeObject = [function (value: unknown): boolean { if (!isObjectLike(value)) return false; try { const candidate = value as {constructor?: {prototype?: unknown}}; return !!candidate.constructor && candidate.constructor.prototype === value; } catch { return false; } }][0];
