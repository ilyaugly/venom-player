function r<T>(value: T): Extract<T, unknown[]> | undefined { if (Array.isArray(value)) return value as Extract<T, unknown[]>; }
export const arrayWithoutHolesHelper = Object.defineProperties({} as {readonly A: typeof r}, {A: {enumerable: true, get: function () { return r; }}});
