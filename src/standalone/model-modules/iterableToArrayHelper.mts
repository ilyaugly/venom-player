    function r(e: Iterable<unknown> & ArrayLike<unknown> & {"@@iterator"?: unknown}) { if ("undefined" != typeof Symbol && null != e[Symbol.iterator] || null != e["@@iterator"])
        return Array.from(e); }
export const iterableToArrayHelper = Object.defineProperties({} as {readonly A: typeof r}, { A: { enumerable: true, get: function () { return r; } } });
