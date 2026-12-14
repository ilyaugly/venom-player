import {PluginLoader,type PluginDefinition} from '../plugins/plugin-loader';
import {FeatureManager,bindFeatureManager,type FeatureOptions,type FeatureRegistration} from '../plugins/feature-manager';
import {UISlotManager,bindUIManager,type UIRegistration} from '../ui/slot-manager';
/** Reconstructed facade. Core construction, renewal and settings projection stay injected. */
import type { ThemeName } from '../themes/theme-selection';
import type { Episode, Season } from '../playlist/playlist-model';
import type { VmapConfig } from '../vendor/ad-vmap';
import type { Plugin } from '../plugins/registry';

export type Theme = ThemeName;
export type CssVars = Record<string, string | number>;
export interface Subtitle { name: string; url: string }
export interface VideoSource {
  file?: Record<string, string>;
  dasha?: string;
  hls?: string;
  dash?: string;
  audio?: { names?: string[]; order?: number[] };
  cc?: Subtitle[];
  [option: string]: unknown;
}
export interface PlayerPlaylist {
  current: Episode;
  id?: string | number;
  flat?: Episode[];
  ignoreLast?: boolean;
  seasons?: Season[];
  next?: Episode;
  autoPlay?: boolean;
  autoNext?: boolean;
  open?: boolean;
  [option: string]: unknown;
}
export interface PlayerOptionsBase {
  container?: HTMLElement;
  source?: VideoSource;
  theme?: Theme;
  title?: string;
  id?: string | number;
  poster?: string;
  defaultPoster?: string;
  cssVars?: CssVars;
  autoLandscape?: boolean;
  pip?: boolean | number;
  live?: boolean;
  autoplay?: boolean;
  ambientLight?: boolean;
  features?: FeatureOptions;
  ads?: {vmap?: VmapConfig; [option: string]: unknown};
  replay?: boolean;
  blocked?: boolean;
  /** Explicit publisher-provided access state; never inferred from HTTP 403. */
  availability?: "geo" | "unavailable";
  volume?: number;
  time?: number;
  quality?: number | string;
  speed?: number[];
  trackProgress?: number;
  endedSoon?: number;
  timeSearchParamName?: string;
  rewind?: number[];
  reportUrl?: string;
  download?: string;
  soundBlock?: string;
  doNotSaveProgress?: boolean;
  /** Show the native resume choice for a stored position (default true). */
  resumePrompt?: boolean;
  ignoreUrlTime?: boolean;
  playlist?: PlayerPlaylist | string;
  ui?: { titleOnlyOnFullscreen?: boolean; [option: string]: unknown };
  [option: string]: unknown;
}
export interface PlayerOptions extends PlayerOptionsBase { publicPath: string }
export interface Recommendation {
  id: string | number;
  name: string;
  poster?: string;
  genre: {name: string}[];
}
export type NativeMediaEvent = 'abort'|'canplay'|'canplaythrough'|'durationchange'|'emptied'|'ended'|'error'|'loadeddata'|'loadedmetadata'|'loadstart'|'pause'|'play'|'playing'|'progress'|'ratechange'|'seeked'|'seeking'|'stalled'|'suspend'|'timeupdate'|'volumechange'|'waiting';
export type PlayerEventMap = Record<NativeMediaEvent, [event: Event]> & {
  ready: [];
  start: [];
  endedSoon: [];
  middleRoll: [];
  'vast.reqErr': [];
  viewProgress: [time: number, duration: number];
  playlistItem: [episode: Episode];
  selectRecommendation: [id: string | number];
  playBy: [reason: unknown];
} & Record<`progress ${number}%` | `played ${number}%`, []>;
// Unknown legacy/custom event names retain the permissive callback signature.
export type PlayerEventListener<K extends string> = K extends keyof PlayerEventMap ? (...args: PlayerEventMap[K]) => void : (...args: any[]) => void;
export type PlayerPlugin = Plugin<Player>;
export interface PlayerSettings {
  ctrl: Record<string, unknown> & {api: Record<string, unknown>};
  set message(value: unknown);
}
export interface Player {
  readonly ui: UIRegistration;
  readonly features: FeatureRegistration;
  usePlugin(plugin: PlayerPlugin): this;
  loadPlugins(definitions: readonly PluginDefinition<Player>[]): Promise<string[]>;
  listPlugins(): string[];
  removePlugin(id: string): boolean;
  play(): void;
  pause(): void;
  seek(seconds: number): number | void;
  destroy(): void;
  on<K extends string>(event: K, callback: PlayerEventListener<K>): this;
  once<K extends string>(event: K, callback: PlayerEventListener<K>): this;
  off<K extends string>(event: K, callback: PlayerEventListener<K>): this;
  onRenew?: (player: Player) => void;
  readonly _settings: PlayerSettings | null | undefined;
  set cssVars(value: CssVars);
  titleMode(onlyOnFullscreen: boolean): void;
  showRecommendations(items: Recommendation[]): void;
}
export interface CssPonyfill {
  (options?: Record<string, unknown>): void;
  reset(): void;
}
export interface PlayerStats {
  (data: Record<string, unknown>): void;
  readonly online: boolean;
}
export interface VenomPlayerApi {
  readonly version: string;
  readonly isMobile: boolean;
  make(options: PlayerOptions): Player;
  cssVars: CssPonyfill;
  stats: PlayerStats;
}
interface CorePlayer {
  play(): void;
  pause(): void;
  seek(relative: null, seconds: number): number | void;
  destroy(): void;
  cssVars: CssVars;
  cp?: {settings?: unknown; titleMode(mode: boolean): unknown} | null;
  showRecommendations(items: Recommendation[]): unknown;
  onRenew?: (replacement: CorePlayer) => void;
  on(event: string, callback: (...args: any[]) => void): unknown;
  once(event: string, callback: (...args: any[]) => void): unknown;
  off(event: string, callback: (...args: any[]) => void): unknown;
}
interface Registry {
  use(plugin: PlayerPlugin): void;
  remove(id: string): boolean;
  dispose(): unknown[];
}
export function createPublicPlayer(core: CorePlayer,
  createRegistry: (player: Player) => Registry,
  projectSettings: (settings: unknown) => PlayerSettings | null | undefined,
  logCleanupError: (error: unknown) => void, featureOptions?:FeatureOptions): Player {
  let current = core;
  let registry: Registry | undefined;
  let destroyed = false;
  const ui = new UISlotManager(logCleanupError);
  let unbindUI = bindUIManager(core,ui);
  const features=new FeatureManager(featureOptions,logCleanupError);
  let unbindFeatures=bindFeatureManager(core,features);
  // Match upstream property order, accessors, enumerability and return values.
  const api = {
    play: function () { return current.play(); },
    pause: function () { return current.pause(); },
    seek: function (seconds: number) { return current.seek(null, seconds); },
    destroy: function () {
      if (destroyed) return;
      destroyed = true;
      loader.dispose();
      if (registry) registry.dispose().forEach(logCleanupError);
      unbindFeatures(); features.dispose();
      unbindUI(); ui.dispose();
      return current.destroy();
    },
    get _settings() { return projectSettings(current.cp?.settings); },
    set cssVars(value: CssVars) { current.cssVars = value; },
    titleMode: function (mode: boolean) { current.cp?.titleMode(mode); },
    showRecommendations: function (items: Recommendation[]) { current.showRecommendations(items); },
  } as Player;
  const loader=new PluginLoader<Player>(plugin=>{if(!registry)registry=createRegistry(api);registry.use(plugin);},id=>registry?registry.remove(id):false,logCleanupError);
  Object.defineProperties(api, {
    features: {value: Object.freeze({available:features.available.bind(features),list:features.list.bind(features),enable:features.enable.bind(features),disable:features.disable.bind(features)})},
    ui: {value: Object.freeze({register: ui.register.bind(ui),list: ui.list.bind(ui)})},
    usePlugin: {value: function (plugin: PlayerPlugin) {
      if (destroyed) throw new Error('Player destroyed');
      loader.use(plugin);
      return api;
    }},
    removePlugin: {value: function (id: string) { return destroyed?false:loader.remove(id); }},
    loadPlugins: {value:loader.load.bind(loader)},
    listPlugins: {value:loader.list.bind(loader)},
  });
  const bindRenew = (owner:CorePlayer) => {
    owner.onRenew = function (replacement) {
      if(destroyed || current!==owner || replacement===owner)return;
      unbindFeatures(); unbindUI(); current = replacement;
      bindRenew(replacement);
      unbindFeatures=bindFeatureManager(replacement,features);
      unbindUI = bindUIManager(replacement,ui);
      api.onRenew?.call(api, api);
    };
  };
  bindRenew(current);
  (['on','once','off'] as const).forEach(method => {
    api[method] = function (event: string, callback: (...args: any[]) => void) {
      current[method](event, callback);
      return api;
    } as Player[typeof method];
  });
  return api;
}

/** shared implementations of the repeated transpiler helpers in Public API.
 * Wrappers remain context-local and retain their original signatures and lazy caches. */
export function legacyOwnKeys(value: object, enumerableOnly: boolean): (string | symbol)[] {
  const keys: (string | symbol)[] = Object.keys(value);
  if (Object.getOwnPropertySymbols) {
    let symbols = Object.getOwnPropertySymbols(value);
    if (enumerableOnly) symbols = symbols.filter(key => Object.getOwnPropertyDescriptor(value, key)!.enumerable!);
    keys.push.apply(keys, symbols);
  }
  return keys;
}
export function legacySpread(target: any, args: IArguments, ownKeys: (value: object, enumerableOnly?: boolean) => (string | symbol)[], propertyHelper: { A(target: any, key: string | symbol, value: any): unknown }): any {
  for (let index = 1; index < args.length; index++) {
    const source = args[index] != null ? args[index] : {};
    if (index % 2) ownKeys(Object(source), true).forEach(key => { (0, propertyHelper.A)(target, key, source[key]); });
    else if (Object.getOwnPropertyDescriptors) Object.defineProperties(target, Object.getOwnPropertyDescriptors(source));
    else ownKeys(Object(source)).forEach(key => { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)!); });
  }
  return target;
}
export function probeReflectConstruct(): boolean | undefined {
  try { return !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () {})); }
  catch { return undefined; }
}

/** Shared continuation used by the legacy synchronous/asynchronous adapters. */
export function continueLegacyValue(e: any, t?: (value: any) => any, n?: unknown): any {
  return n ? t ? t(e) : e : (e && e.then || (e = Promise.resolve(e)), t ? e.then(t) : e);
}

/** A context-local, synchronous legacy thenable. Not a native Promise: a pending
 * continuation is a single slot, and settled callbacks execute synchronously. */
export interface LegacyThenable {
  s?: number;
  v?: any;
  o?: (value: LegacyThenable) => void;
  then(fulfilled?: ((value: any) => any) | null, rejected?: ((reason: any) => any) | null): LegacyThenable;
}
export function createLegacyThenableRuntime(): {
  Thenable: new () => LegacyThenable;
  settle(target: LegacyThenable, state: number, value: any): void;
} {
  function settle(target: LegacyThenable, state: number, value: any): void {
    if (!target.s) {
      if (value instanceof e) {
        if (!value.s) return void (value.o = settle.bind(null, target, state));
        if (1 & state) state = value.s;
        value = value.v;
      }
      if (value && value.then) return void value.then(settle.bind(null, target, state), settle.bind(null, target, 2));
      target.s = state;
      target.v = value;
      const continuation = target.o;
      if (continuation) continuation(target);
    }
  }
  // Retain original constructor name and enumerable prototype method.
  const e = function e() {} as unknown as new () => LegacyThenable;
  e.prototype.then = function (this: LegacyThenable, fulfilled?: ((value: any) => any) | null, rejected?: ((reason: any) => any) | null) {
    const next = new e(), state = this.s;
    if (state) {
      const handler = 1 & state ? fulfilled : rejected;
      if (handler) {
        try { settle(next, 1, handler(this.v)); }
        catch (error) { settle(next, 2, error); }
        return next;
      }
      return this;
    }
    this.o = function (value: LegacyThenable) {
      try {
        const result = value.v;
        if (1 & value.s!) settle(next, 1, fulfilled ? fulfilled(result) : result);
        else if (rejected) settle(next, 1, rejected(result));
        else settle(next, 2, result);
      } catch (error) { settle(next, 2, error); }
    };
    return next;
  };
  return {Thenable: e, settle};
}

/** A context-local event registry. The original inheritance helpers remain injected. */
export type ScopeListener = (...args: any[]) => any;
export interface ScopedSubscription {
  on(event: string | symbol, listener: ScopeListener): ScopedSubscription;
  once(event: string | symbol, listener: ScopeListener): ScopedSubscription;
  offAll(): void;
}
export interface ScopedEmitter {
  _scopes: Map<unknown, [string | symbol, ScopeListener][]>;
  scope(key: unknown): ScopedSubscription;
  _toScope(key: unknown, event: string | symbol, listener: ScopeListener): void;
  on(event: string | symbol, listener: ScopeListener): unknown;
  once(event: string | symbol, listener: ScopeListener): unknown;
  off(event: string | symbol, listener: ScopeListener): unknown;
  removeAllListeners(event?: string | symbol): unknown;
}
type LegacyClassHelper = { A: (...args: any[]) => any };
export function createScopedEventEmitter(e: any, a: LegacyClassHelper, s: LegacyClassHelper, c: LegacyClassHelper, u: LegacyClassHelper, E: LegacyClassHelper, F: LegacyClassHelper, H: () => boolean): new (name: unknown) => ScopedEmitter {
  function t(this: ScopedEmitter, e: unknown) {
    const r = this, o = [e], i = (0, c.A)(t);
    const n = (0, s.A)(r, H() ? Reflect.construct(i, o || [], (0, c.A)(r).constructor) : i.apply(r, o));
    n._scopes = new Map();
    return n;
  }
  (0, u.A)(t, e);
  const n = t.prototype;
  n.scope = function (this: ScopedEmitter, e: unknown): ScopedSubscription {
    const t = this;
    return {
      on: function (n, r) { t._toScope(e, n, r); t.on(n, r); return this; },
      once: function (n, r) { t._toScope(e, n, r); t.once(n, r); return this; },
      offAll: function () {
        const n = t._scopes.get(e) || [];
        while (n.length) {
          const r = n.pop(), i = (0, E.A)(r, 2), o = i[0], a = i[1];
          t.off(o, a);
        }
        t._scopes.delete(e);
      }
    };
  };
  n._toScope = function (this: ScopedEmitter, e: unknown, t: string | symbol, n: ScopeListener) {
    const r = this._scopes.get(e);
    if (r) r.push([t, n]); else this._scopes.set(e, [[t, n]]);
  };
  n.removeAllListeners = function (this: ScopedEmitter, e?: string | symbol) {
    this._scopes.clear();
    const r = this, i = (0, F.A)((0, c.A)(t.prototype), "removeAllListeners", r);
    return (typeof i === "function" ? function (e: unknown[]) { return i.apply(r, e); } : i)([e]);
  };
  return (0, a.A)(t);
}

/** Convert a legacy method result or synchronous throw to a native promise. */
export function wrapLegacyPromise<Receiver, Args extends unknown[], Result>(e: (this: Receiver, ...args: Args) => Result) {
  return function (this: Receiver, ...args: Args): Promise<Awaited<Result>> {
    try { return Promise.resolve(e.apply(this, args)); }
    catch (error) { return Promise.reject(error); }
  };
}
/** Preserve the original undefined default and nullish short-circuit. */
export function readLegacyPath(e: any, t: PropertyKey[] = []): any {
  return t.reduce<any>(function (e, t) { return e == null ? undefined : e[t]; }, e);
}
/** Keep an independent mutable array for each player context. */
export function createNativeMediaEvents(): (keyof HTMLMediaElementEventMap)[] {
  return ["abort", "canplay", "canplaythrough", "durationchange", "emptied", "ended", "error", "loadeddata", "loadedmetadata", "loadstart", "pause", "play", "playing", "progress", "ratechange", "seeked", "seeking", "stalled", "suspend", "timeupdate", "volumechange", "waiting"];
}

/** Per-call-site lazy inheritance capability cache. */
export function createCachedReflectProbe(probe: () => boolean | undefined = probeReflectConstruct): () => boolean {
  let cached: boolean | undefined;
  return () => { if (cached === undefined) cached = !!probe(); return cached; };
}
/** Preserve the original lazy Object.assign selection and ES5 fallback. */
export function createLegacyAssign(): (...args: any[]) => any {
  let assign: ((...args: any[]) => any) | undefined;
  return function (...args: any[]) {
    if (!assign) assign = Object.assign ? Object.assign.bind(undefined) : function (target: any, ...sources: any[]) {
      for (const source of sources) for (const key in source) if (({}).hasOwnProperty.call(source, key)) target[key] = source[key];
      return target;
    };
    return assign.apply(null, args);
  };
}

/** Resolve a legacy superclass property, optionally binding the argument-array call. */
export function createLegacySuperAccess(getPrototype: (target: any) => any, getProperty: (target: any, key: PropertyKey, receiver: any) => any) {
  return function (target: any, key: PropertyKey, receiver: any, flags: number): any {
    const value = getProperty(getPrototype(1 & flags ? target.prototype : target), key, receiver);
    return 2 & flags && typeof value === 'function' ? function (args: any[]) { return value.apply(receiver, args); } : value;
  };
}

/** Preserve the legacy settings facade, including a fresh ctrl/API view per read. */
export interface LegacySettingsSource {
  ctrl: Record<string, unknown>;
  message: { show: unknown };
}
export function createSettingsProjection(spread: (...values: any[]) => any): (settings: unknown) => PlayerSettings | null | undefined {
  return function (settings: unknown) {
    // The historical facade returns any falsy input unchanged.
    if (!settings) return settings as null | undefined;
    const source = settings as LegacySettingsSource;
    return { ctrl: spread(spread({}, source.ctrl), {}, { api: {} }),
      set message(value: unknown) { source.message = { show: value }; } };
  };
}

/** Legacy continuations deliberately do not normalize synchronous values into promises. */
export function legacyThenValue<T, R>(value: T | PromiseLike<T>, fulfilled: (value: T) => R): R | PromiseLike<R> {
  const thenable = value as PromiseLike<T>;
  return value && thenable.then ? thenable.then(fulfilled) : fulfilled(value as T);
}
export function legacyInvokeThen<T, R>(invoke: () => T | PromiseLike<T>, fulfilled: (value: T) => R): R | PromiseLike<R> {
  return legacyThenValue(invoke(), fulfilled);
}
export function legacyCatchValue<T, R>(invoke: () => T | PromiseLike<T>, rejected: (reason: unknown) => R): T | R | PromiseLike<T | R> {
  let value: T | PromiseLike<T>;
  try { value = invoke(); }
  catch (error) { return rejected(error); }
  const thenable = value as PromiseLike<T>;
  return value && thenable.then ? thenable.then(undefined, rejected) : value;
}

/** Keep existing errors intact; name only newly constructed errors. */
export function normalizeNamedError(value: unknown, name: string): Error {
  if (value instanceof Error) return value;
  const error = new Error(value as string | undefined);
  error.name = name;
  return error;
}
