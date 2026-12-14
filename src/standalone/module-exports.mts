// Export helpers recovered from the outer bundle. No module registry required.
export function hasOwn(object: unknown, key: PropertyKey) { return Object.prototype.hasOwnProperty.call(object, key); }
export function defineExports(exports: object, getters: Record<string, () => unknown>) {
  for (const key in getters) if (hasOwn(getters,key) && !hasOwn(exports,key)) {
    Object.defineProperty(exports,key,{enumerable:true,get:getters[key]});
  }
}
export function markModule(exports: object) {
  if (typeof Symbol !== 'undefined' && Symbol.toStringTag) Object.defineProperty(exports,Symbol.toStringTag,{value:'Module'});
  Object.defineProperty(exports,'__esModule',{value:true});
}
export function defaultGetter(value: any) {
  const getter=value && value.__esModule ? function(){return value.default;} : function(){return value;};
  defineExports(getter,{a:getter});
  return getter;
}
let stopPrototypes: unknown[] | undefined;
const getPrototype=Object.getPrototypeOf;
export function toNamespace(value: any, mode: number) {
  if (mode & 1) throw Error('Registry namespace mode is not used in standalone modules');
  if (mode & 8) return value;
  if (typeof value === 'object' && value) {
    if ((mode & 4) && value.__esModule) return value;
    if ((mode & 16) && typeof value.then === 'function') return value;
  }
  const namespace=Object.create(null);
  markModule(namespace);
  const getters: Record<string, () => unknown> = {};
  stopPrototypes=stopPrototypes || [null,getPrototype({}),getPrototype([]),getPrototype(getPrototype)];
  for (let current=(mode & 2) && value;
    (typeof current === 'object' || typeof current === 'function') && !~stopPrototypes.indexOf(current);
    current=getPrototype(current)) {
    Object.getOwnPropertyNames(current).forEach(function(key){getters[key]=function(){return value[key];};});
  }
  getters.default=function(){return value;};
  defineExports(namespace,getters);
  return namespace;
}
