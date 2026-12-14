import { supportsObjectKeysPrimitiveAlternate as __venomDirect0 } from "../unwrapped/supportsObjectKeysPrimitiveAlternate.mjs";
import { objectKeysFallback as __venomDirect1 } from "./objectKeysFallback.mjs";
export const objectKeys = __venomDirect0() ? Object.keys : __venomDirect1;
