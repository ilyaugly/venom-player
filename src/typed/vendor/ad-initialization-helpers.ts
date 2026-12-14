/** Independent lazy feature probe; each call creates a separate cache for one controller. */
export function createAdReflectProbe(): () => boolean {
    let cached: boolean | undefined;
    return function (): boolean {
        if (cached !== undefined) return cached;
        let supported: boolean | undefined;
        try {
            supported = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () {}));
        } catch (_error) { /* Original fallback for missing or incompatible Reflect. */ }
        cached = !!supported;
        return cached;
    };
}

/** Configure the existing CSS loader in its original evaluation order. */
interface StyleModule { Ay: any; }
interface StyleOptions {
    styleTagTransform?: unknown;
    setAttributes?: unknown;
    insert?: unknown;
    domAPI?: unknown;
    insertStyleElement?: unknown;
}
interface StyleDependencies {
    ae: () => unknown;
    ne: () => unknown;
    ee: () => (target: string, ...args: any[]) => unknown;
    Z: () => unknown;
    ie: () => unknown;
    K: () => (styles: any, options: StyleOptions) => unknown;
}
export function initializeAdStyles(options: StyleOptions, css: StyleModule, { ae, ne, ee, Z, ie, K }: StyleDependencies): void {
    options.styleTagTransform = ae();
    options.setAttributes = ne();
    options.insert = ee().bind(null, "head");
    options.domAPI = Z();
    options.insertStyleElement = ie();
    K()(css.Ay, options);
    css.Ay && css.Ay.locals && css.Ay.locals;
}
