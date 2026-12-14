import { supportsNumberIsNaN as __venomDirect0 } from "../unwrapped/supportsNumberIsNaN.mjs";
import { isNaNValue as __venomDirect1 } from "../unwrapped/isNaNValue.mjs";
export const numberIsNaN = __venomDirect0() ? Number.isNaN : __venomDirect1;
