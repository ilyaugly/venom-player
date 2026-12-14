import type { OwnedStreamFactory } from "../../typed/media/engine-lifecycle.js";

/** Runtime state for the named initializers. There is no factory registry or evaluator. */
export interface ModuleContext {
  globalObject: typeof globalThis;
  publicPath: string;
  nonce?: string;
  streamFactory?: OwnedStreamFactory;
  loadChunk(key: string): Promise<void[]>;
}
export interface ContextOptions {
  publicPath: string;
  nonce?: string;
  streamFactory?: OwnedStreamFactory;
  loadGroup(key: string, publicPath: string, nonce?: string): Promise<unknown> | unknown;
  chunkIds?: Record<string, string>;
  /** Accepted for compatibility with callers of the former context. Not used. */
  moduleIds?: Record<string, number>;
  host?: typeof globalThis;
}
interface ChunkFailure extends Error { type: unknown; request: unknown; cause: unknown }
export function createModuleContext({publicPath, nonce, loadGroup, chunkIds = {}, host = globalThis, streamFactory}: ContextOptions): ModuleContext {
  const installed = new Map<string, 0 | Promise<void>>([['player', 0]]);
  const context: ModuleContext = {globalObject: host, publicPath, nonce, loadChunk};
  if (streamFactory !== undefined) context.streamFactory = streamFactory;
  function loadChunk(key: string): Promise<void[]> {
    const state = installed.get(key);
    if (state === 0) return Promise.all([]);
    if (state) return Promise.all([state]);
    const known = Object.hasOwn(chunkIds, key);
    const pending = Promise.resolve().then(() => {
      if (!known) throw Error('Unknown chunk ' + key);
      return loadGroup(key, context.publicPath, context.nonce);
    }).then(() => { installed.set(key, 0); }, (cause: unknown) => {
      installed.delete(key);
      const details = cause as {type?: unknown; request?: unknown} | null | undefined;
      const error = Error('Loading chunk ' + (chunkIds[key] ?? key) + ' failed.') as ChunkFailure;
      error.name = 'ChunkLoadError';
      error.type = details?.type || 'error';
      error.request = details?.request || context.publicPath + 'factories/' + key + '/index.mjs';
      error.cause = cause;
      throw error;
    });
    installed.set(key, pending);
    return Promise.all([pending]);
  }
  return context;
}
