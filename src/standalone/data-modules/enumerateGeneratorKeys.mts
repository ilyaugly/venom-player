const enumerateGeneratorKeys = [function (e: unknown) { var t = Object(e), n: string[] = []; for (var r in t)
    n.unshift(r); return function e(): {value?: string; done?: boolean} & Function { for (; n.length;)
    if ((r = n.pop()!) in t)
        return (e as typeof e & {value?: string; done?: boolean}).value = r, (e as typeof e & {done?: boolean}).done = !1, e; return (e as typeof e & {done?: boolean}).done = !0, e; }; }][0] as unknown as ((e: unknown) => Function) & {__esModule: boolean; default: unknown};
enumerateGeneratorKeys.__esModule = !0;
enumerateGeneratorKeys.default = enumerateGeneratorKeys;
export { enumerateGeneratorKeys };
