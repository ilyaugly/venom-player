import { supportsObjectKeysPrimitive as __venomDirect0 } from "../unwrapped/supportsObjectKeysPrimitive.mjs";
import { objectKeysFallbackAlternate as __venomDirect1 } from "./objectKeysFallbackAlternate.mjs";
export const objectKeysAlternate = __venomDirect0() ? Object.keys : __venomDirect1;
