/** Compatibility markers are not a factory registry. The linker supplies literal imports. */
interface GroupModule { default: Record<string, unknown> }
declare const loaders: Record<string, () => Promise<GroupModule>>;
declare function loadGroupModule(name: string, publicPath: string): Promise<GroupModule>;

export async function preloadGroup(name: string, publicPath: string): Promise<void> {
  if (!Object.hasOwn(loaders, name)) throw Error('Unknown factory group ' + name);
  const mod = await loadGroupModule(name, publicPath);
  const values = mod.default;
  if (Object.keys(values).length !== 0 || Object.values(values).some(value => typeof value !== 'function')) throw Error('Invalid factory group ' + name);
}
