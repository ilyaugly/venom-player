/** Context-local module cache and ESM namespace compatibility for the recovered ad entry. */
export type AdModuleId = string | number;
export interface AdModuleRecord { id: AdModuleId; exports: any; }
type Getter = () => any;
export interface AdModuleLoader {
    (id: AdModuleId): any;
    n(value: any): Getter & { readonly a?: any };
    d(target: object, getters: Record<string, Getter>): void;
    o(target: object, key: PropertyKey): boolean;
    r(target: object): void;
    nc: undefined;
}
export type AdModuleDispatch = (id: AdModuleId, module: AdModuleRecord, require: AdModuleLoader) => unknown;

/** Retain the original cache-before-dispatch semantics, including failed initializers. */
export function createAdModuleLoader(dispatch: AdModuleDispatch): AdModuleLoader {
    const cache: Record<string, AdModuleRecord> = {};
    function n(r: AdModuleId): any {
        const existing = cache[r];
        if (existing !== undefined) return existing.exports;
        const record = cache[r] = { id: r, exports: {} };
        dispatch(r, record, n as AdModuleLoader);
        return record.exports;
    }
    n.n = function (e: any) {
        const t = e && e.__esModule ? function () { return e.default; } : function () { return e; };
        n.d(t, { a: t });
        return t;
    };
    n.d = function (e: object, t: Record<string, Getter>): void {
        for (const r in t) {
            if (n.o(t, r) && !n.o(e, r)) Object.defineProperty(e, r, { enumerable: true, get: t[r] });
        }
    };
    n.o = function (e: object, t: PropertyKey): boolean {
        return Object.prototype.hasOwnProperty.call(e, t);
    };
    n.r = function (e: object): void {
        if (typeof Symbol !== 'undefined' && Symbol.toStringTag) Object.defineProperty(e, Symbol.toStringTag, { value: 'Module' });
        Object.defineProperty(e, '__esModule', { value: true });
    };
    n.nc = undefined;
    return n as AdModuleLoader;
}

/** Register live exports before dependency initialization; do not eagerly read getters. */
export function initializeAdNamespace(loader: AdModuleLoader, target: object, events: Getter, player: Getter): void {
    loader.r(target);
    loader.d(target, { EVENTS: events, default: player });
}
