import { supportsObjectAssign as __venomDirect0 } from "../unwrapped/supportsObjectAssign.mjs";
import { objectAssignFallbackAlternate as __venomDirect1 } from "./objectAssignFallbackAlternate.mjs";
export const objectAssignAlternate = __venomDirect0() ? Object.assign : __venomDirect1;
