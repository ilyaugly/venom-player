declare let regeneratorRuntime: any;
import { regeneratorRuntimeFactory as __venomDirect0 } from "../venom-runtime-modules/regeneratorRuntimeFactory.mjs";
const contexts: any = new WeakMap();
export function installRegeneratorRuntime(this: any, context?: any): any {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    
    var r: any = (__venomDirect0 as any)(); state.value = r; try {
    regeneratorRuntime = r;
}
catch (e: any) {
    "object" == typeof globalThis ? Reflect.set(globalThis, "regeneratorRuntime", r) : Function("r", "regeneratorRuntime = r")(r);
}
    return state.value;
}
