// Linked only in the non-bundled graph. Bundled mode retains static local imports.
interface GroupMarkerModule { default: Record<string, unknown> }
declare const loaders: Record<string, () => Promise<GroupMarkerModule>>;
const localBase = new URL('./', import.meta.url).href;
function loadGroupModule(name: string, publicPath: string): Promise<GroupMarkerModule> {
  const base = new URL('factories/' + name + '/', publicPath);
  return publicPath === localBase ? loaders[name]() : import(new URL('index.mjs', base).href);
}
