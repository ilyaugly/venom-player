import type { ContextOptions, ModuleContext } from './module-context.mjs';
import type { VenomPlayerApi } from '../../typed/api/public-api.js';

// The linker supplies these bindings from the ordered graph, without a registry.
declare const createModuleContext: (options: ContextOptions) => ModuleContext;
declare const preloadGroup: (name: string, publicPath: string) => Promise<void>;
declare const chunkIds: Record<string, string>;
declare function initializeEntry(context: ModuleContext): VenomPlayerApi;

export type NativeLoadOptions = {
  publicPath?: string | URL;
  nonce?: string;
  doc?: Pick<Document, 'baseURI'> | null;
  mediaEngine?: 'shaka';
  streamFactory?: ContextOptions['streamFactory'];
};
let pending: { base: string; streamFactory?: ContextOptions['streamFactory']; promise: Promise<VenomPlayerApi> } | undefined;
export function loadVenomNative({publicPath = new URL('./', import.meta.url).href, nonce, doc = globalThis.document, mediaEngine = 'shaka', streamFactory}: NativeLoadOptions = {}): Promise<VenomPlayerApi> {
  if (mediaEngine !== 'shaka') return Promise.reject(new Error('Legacy media engine removed'));
  if (typeof streamFactory !== 'function') return Promise.reject(new Error('Shaka stream factory required'));
  const url = new URL(publicPath, doc?.baseURI || import.meta.url);
  if (!url.pathname.endsWith('/')) url.pathname += '/';
  url.search = '';
  url.hash = '';
  const base = url.href;
  if (pending) {
    if (pending.base !== base) return Promise.reject(new Error('Native Venom already initialized from another path'));
    if (pending.streamFactory !== streamFactory) return Promise.reject(new Error('Native Venom already initialized with another media engine factory'));
    return pending.promise;
  }
  const promise = (async () => {
    await preloadGroup('player', base);
    const context = createModuleContext({publicPath: base, nonce, loadGroup: preloadGroup, chunkIds, streamFactory});
    return initializeEntry(context);
  })();
  pending = {base, streamFactory, promise};
  return promise;
}
