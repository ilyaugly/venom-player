import { numberSign } from "./numberSign.mjs";
export const toInteger = [function (value: unknown): number { return isNaN(value as number) ? 0 : 0 !== (value = Number(value)) && isFinite(value as number) ? numberSign(value as number) * Math.floor(Math.abs(value as number)) : value as number; }][0];
