const t = {} as {readonly A: typeof r};
function r<T>(value: ArrayLike<T>, count?: number | null): T[] {
  if (count == null || count > value.length) count = value.length;
  const result = Array<T>(count);
  for (let index = 0; index < count; index++) result[index] = value[index];
  return result;
}
Object.defineProperty(t, "A", {enumerable: true, get: function () { return r; }});
export {t as arrayLikeToArrayHelper};
