import { supportsObjectAssignAlternate as __venomDirect0 } from "../unwrapped/supportsObjectAssignAlternate.mjs";
import { objectAssignFallback as __venomDirect1 } from "./objectAssignFallback.mjs";
export const objectAssign = __venomDirect0() ? Object.assign : __venomDirect1;
