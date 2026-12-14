import { hasGlobalThis as __venomDirect0 } from "../unwrapped/hasGlobalThis.mjs";
import { globalObject as __venomDirect1 } from "../model-modules/globalObject.mjs";
const resolvedGlobal = __venomDirect0() ? globalThis : __venomDirect1;
export { resolvedGlobal as resolveGlobalObject };
