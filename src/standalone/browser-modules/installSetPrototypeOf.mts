// Explicit lazy initialization. Importing this module does not touch browser state.
const contexts: any = new WeakMap();
export function installSetPrototypeOf(this: any, context: any) {
    if (contexts.has(context)) return contexts.get(context).value;
    const state: any = { value: {} };
    contexts.set(context, state);
    Object.setPrototypeOf || (Reflect.set(Object.prototype, "setPrototypeOf", function (this: any, e: any, t: any) { if (e.__proto__)
    return Reflect.set(Object(e), "__proto__", t, e), e; var n: any = function (this: any) { for (var t in e)
    Object.defineProperty(this, t, { value: e[t] }); }; return n.prototype = t, new n; }));
    return state.value;
}
