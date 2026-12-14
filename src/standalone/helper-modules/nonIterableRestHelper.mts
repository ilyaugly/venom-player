const t = {} as {readonly A: typeof r};
function r(): never { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
    Object.defineProperty(t, "A", { enumerable: true, get: function () { return r; } });
export { t as nonIterableRestHelper };
