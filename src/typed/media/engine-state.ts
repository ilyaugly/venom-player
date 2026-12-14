import { initializeOwnedSource } from './source-selection';
/** Common quality and state operations for the existing streaming adapters. */
export interface EngineHost {
  streamEngine?: {getLiveEdge(): number | null};
  streamKind?: 'hls' | 'dash';
  video: {src: string; currentTime: number};
  hls?: {url?: string; currentLevel: number; liveSyncPosition?: number | null};
  dash?: {getSource(): string; setQualityFor(type: 'video', level: number): void};
  av1?: boolean; live?: boolean; _url?: string; _options: {time: number; quality: unknown}; hlsLoadStarted?: boolean; level: number;
}
export function getUrl(host: EngineHost): string { return host.hls?.url || host.dash?.getSource() || host._url || host.video.src; }
/** Live playback position exposed to the original player controls. */
export function getLiveEdge(host: Pick<EngineHost, 'hls' | 'streamEngine'>): number | null {
  const position = host.streamEngine ? host.streamEngine.getLiveEdge() : host.hls?.liveSyncPosition;
  return typeof position === 'number' && Number.isFinite(position) && position >= 0 ? position : null;
}
export function isLiveDash(host: EngineHost): EngineHost['dash'] | boolean | undefined { return host.live && host.dash; }
export function getType(host: EngineHost, nativeHls: string | undefined): string | undefined { return host.streamEngine && host.streamKind ? 'shaka_' + host.streamKind : host.dash ? 'dash_' + (host.av1 ? 'av' : 'vp') : host.hls ? 'hls.js' : nativeHls; }
export function getTime(host: EngineHost, autoStartLoad: () => boolean): number { return !host.hls || autoStartLoad() || host.hlsLoadStarted ? host.video.currentTime : host._options.time; }
export function setLevel(host: EngineHost, level: number): void { if (host.hls) host.hls.currentLevel = level; host.dash?.setQualityFor('video', level); }
export function qualityBy<T, Q>(host: EngineHost, levels: T[], describe: (level: T, index: number, levels: T[]) => Q, select: (requested: unknown, list: Q[]) => Q): {list: Q[]; active: Q; change(quality: Q): void} {
  const list = levels.map(describe);
  const active = select(host._options.quality, list);
  const change = function (quality: Q): void { host.level = list.findIndex(candidate => candidate == quality); };
  change(active);
  return {list, active, change};
}

/** Context-local segment bookkeeping. No transport or request decisions are made here. */
export interface SegmentInventoryRow { channel: unknown; type: unknown; level: unknown; nums: Set<unknown>; [key: string]: unknown }
export interface SegmentInventory {
  _state: SegmentInventoryRow[];
  snapshot(): unknown[];
  has(channel: unknown, type: unknown, level: unknown, num: unknown): boolean | undefined;
  hasChannel(channel: unknown): boolean;
  add(channel: unknown, type: unknown, level: unknown, num: unknown): void;
  remove(channel: unknown, type: unknown, level: unknown, num: unknown): void;
  _findNums(channel: unknown, type: unknown, level: unknown): Set<unknown> | undefined;
  eachBy(channel: unknown, callback: (type: unknown, level: unknown, num: unknown) => unknown): void;
}
export function createSegmentInventory(a: {A(ctor: any): any}, E: {A(value: unknown, count: number): any[]}, S: {qP(value: unknown, callback: (value: unknown) => unknown): unknown}, O: {A(value: unknown, excluded: string[]): unknown}, L: (...args: any[]) => any, g: {A(value: Set<unknown>): unknown[]}): new (rows?: any[]) => SegmentInventory {
  const P = ['nums'], C = ['nums'];
  function e(this: SegmentInventory, rows?: any[]) {
    if (rows === undefined) rows = [];
    this._state = rows.map(function (row): SegmentInventoryRow {
      if (Array.isArray(row)) {
        const parts = (0, E.A)(row, 4), channel = parts[0], type = parts[1], level = parts[2], values = parts[3], nums = new Set<unknown>();
        (0, S.qP)(values, function (value) { return nums.add(value); });
        return {channel, type, level, nums};
      }
      const nums = row.nums;
      return L(L({}, (0, O.A)(row, P)), {}, {nums: new Set(nums)});
    });
  }
  const t = e.prototype as SegmentInventory;
  t.snapshot = function () { return this._state.filter(function (row) { return row.nums.size; }).map(function (row) { const nums = row.nums; return L(L({}, (0, O.A)(row, C)), {}, {nums: (0, g.A)(nums)}); }); };
  t.has = function (channel, type, level, num) { const nums = this._findNums(channel, type, level); return nums == null ? undefined : nums.has(num); };
  t.hasChannel = function (channel) { return this._state.some(function (row) { return row.channel === channel; }); };
  t.add = function (channel, type, level, num) { let nums = this._findNums(channel, type, level); if (!nums) { nums = new Set(); this._state.push({channel, type, level, nums}); } nums.add(num); };
  t.remove = function (channel, type, level, num) { const nums = this._findNums(channel, type, level); if (nums != null) nums.delete(num); };
  t._findNums = function (channel, type, level) { const row = this._state.find(function (row) { return channel === row.channel && type === row.type && level === row.level; }); return row == null ? undefined : row.nums; };
  t.eachBy = function (channel, callback) { this._state.filter(function (row) { return channel === row.channel; }).forEach(function (row) { return (0, g.A)(row.nums).forEach(function (num) { return callback(row.type, row.level, num); }); }); };
  return (0, a.A)(e);
}
export interface PendingFragment { context: {frag: {type: unknown; level: unknown; sn: unknown}}; timer: unknown; callbacks: unknown; fromId: unknown }
export interface PendingFragmentIndex {
  _set: PendingFragment[];
  add(context: PendingFragment['context'], timer: unknown, callbacks: unknown, fromId: unknown): void;
  get(type: unknown, level: unknown, sn: unknown): PendingFragment | undefined;
  eject(type: unknown, level: unknown, sn: unknown): PendingFragment | undefined;
  destroy(): void;
}
export function createPendingFragmentIndex(a: {A(ctor: any): any}): new () => PendingFragmentIndex {
  function e(this: PendingFragmentIndex) { this._set = []; }
  const t = e.prototype as PendingFragmentIndex;
  t.add = function (context, timer, callbacks, fromId) { this._set.push({context, timer, callbacks, fromId}); };
  t.get = function (type, level, sn) { return this._set.find(function (row) { const frag = row.context.frag; return type === frag.type && level === frag.level && sn === frag.sn; }); };
  t.eject = function (type, level, sn) { const row = this.get(type, level, sn); if (row) { this._set = this._set.filter(function (entry) { return entry !== row; }); return row; } };
  t.destroy = function () { this._set = []; };
  return (0, a.A)(e);
}

/** Local byte counters, kept separate from transport and reporting decisions. */
export interface FlowCounterHost {
  totalDownloaded: Record<string, number>;
  downloaded: Record<string, number>;
  totalP2PUploaded: number;
  _emitStats(): void;
}
export function reportFlow(this: FlowCounterHost, bytes: number, transport = 'http'): void {
  if (transport == 'p2p-pre') transport = 'p2p';
  const kilobytes = Math.round(bytes / 1024);
  this.totalDownloaded[transport] += kilobytes;
  this.downloaded[transport] += kilobytes;
  this._emitStats();
}
export function reportUploaded(this: FlowCounterHost, bytes = 0): void {
  if (bytes) { this.totalP2PUploaded += Math.round(bytes / 1024); this._emitStats(); }
}
export function getP2pRatio(this: FlowCounterHost): number {
  const {http, p2p} = this.totalDownloaded;
  return +(p2p / (p2p + http) * 100).toFixed(2);
}

/** Local cache inventory queries and snapshot coalescing; no data transfer. */
export interface CacheSegmentKey { channel: unknown; type: unknown; level: unknown; sn: unknown }
export interface CacheInventoryHost {
  _pool: CacheSegmentKey[];
  _size: number;
  _snaphots: Map<unknown, Promise<unknown[]>>;
  _db: { state(channel: unknown): Promise<SegmentInventory> };
  memorySnapshot(inventory?: SegmentInventory, channel?: unknown): unknown[];
  clear(): void;
  removeAllListeners(): unknown;
}
export function cacheInMemory(this: CacheInventoryHost, key: CacheSegmentKey): boolean {
  const {channel, type, level, sn} = key;
  return this._pool.some(row => channel === row.channel && type === row.type && level === row.level && sn === row.sn);
}
export function cacheFromMemory(this: CacheInventoryHost, channel: unknown, type: unknown, level: unknown, sn: unknown, offset?: number): CacheSegmentKey | undefined {
  return (offset ? this._pool.slice(offset) : this._pool).find(row => channel === row.channel && type === row.type && level === row.level && sn === row.sn);
}
export function cacheHasChannel(this: CacheInventoryHost, channel: unknown): boolean {
  return this._pool.some(row => row.channel === channel);
}
export function createCacheSnapshot(serialize: (row: unknown) => unknown) {
  return function (this: CacheInventoryHost, channel: unknown = ''): Promise<unknown[]> | undefined {
    const host = this;
    if (this._snaphots.has(channel)) return this._snaphots.get(channel);
    // Promise.finally is provided by the original runtime/browser.
    const pending = this._db.state(channel).then(inventory => host.memorySnapshot(inventory, channel).map(serialize)) as Promise<unknown[]> & {finally(cb: () => unknown): Promise<unknown[]>};
    const result = pending.finally(() => host._snaphots.delete(channel));
    this._snaphots.set(channel, result);
    return result;
  };
}
export function createCacheMemorySnapshot(Inventory: new () => SegmentInventory) {
  return function (this: CacheInventoryHost, inventory: SegmentInventory = new Inventory(), channel: unknown = ''): unknown[] {
    const add = channel ? (row: CacheSegmentKey) => channel === row.channel && inventory.add(row.channel, row.type, row.level, row.sn) : (row: CacheSegmentKey) => inventory.add(row.channel, row.type, row.level, row.sn);
    this._pool.forEach(add);
    return inventory.snapshot();
  };
}
export function cacheClear(this: CacheInventoryHost): void { this._pool = []; this._size = 0; }
export function cacheDestroy(this: CacheInventoryHost): void { this.clear(); this.removeAllListeners(); }

/** Existing reporting payloads, with reporting itself injected by the caller. */
export interface MediaErrorStat { by: unknown; code: unknown; message: unknown; url?: string }
export interface FragmentStat { type: string; level: number; by: unknown; source: string; size: number; time: unknown; url: string; p2h?: number }
export interface MediaStatisticsHost {
  id: unknown; audioAll_?: unknown[]; getQuality(): unknown;
  events: {ERROR: string; FRAG_LOADED: string};
  on(event: string, handler: (payload: any) => void): unknown;
}
export function createMediaStatistics(report: (payload: Record<string, unknown>) => unknown) {
  return function (this: MediaStatisticsHost): void {
    const host = this;
    this.on(this.events.ERROR, function (event: MediaErrorStat) {
      const payload: Record<string, unknown> = {cat: event.by, hit: 'error', sub: event.code, label: event.message, video_id: host.id};
      if (event.url) { payload.description = event.url; payload.video_host = new URL(event.url).hostname; }
      report(payload);
    });
    this.on(this.events.FRAG_LOADED, function (event: FragmentStat) {
      const track = ['main', 'muxed', 'video'].includes(event.type) ? host.getQuality() : event.type === 'audio' ? (host.audioAll_?.[event.level] ?? event.level) : event.level;
      const payload: Record<string, unknown> = {cat: event.by, hit: 'load', sub: event.source, type: event.type, track, value: Math.round(event.size / 1024), time: event.time, video_id: host.id, video_host: new URL(event.url).hostname};
      if (event.p2h && event.source == 'p2h') { payload.sub = 'http_'; report(payload); payload.sub = 'p2p_'; payload.value = Math.round(event.p2h / 1024); report(payload); }
      else report(payload);
    });
  };
}

/** local storage adapters. Dynamic legacy constructor helpers are
 * injected at the boundary; the original cache and IndexedDB policies are retained. */
export interface StorageConstructorTools {
  a: { A(ctor: any, ...descriptors: any[]): any };
  s: { A(receiver: any, result?: any): any };
  c: { A(ctor: any): any };
  u: { A(ctor: any, base: any): void };
}
export interface LocalStorageOptions { db: { on: boolean; test: boolean; target: [number, number]; cleanMark: number; cleanCount: number } }
export interface LocalDatabaseAdapter { demand: Map<unknown, number>; readonly hasRichQuota: boolean; open(): void; state(channel?: unknown): Promise<SegmentInventory>; hasFrag(channel: unknown, type: unknown, level: unknown, sn: unknown): Promise<unknown>; getFrag(channel: unknown, type: unknown, level: unknown, sn: unknown): Promise<unknown>; saveFrag(channel: unknown, type: unknown, level: unknown, sn: unknown, data: unknown): Promise<unknown>; isWanted(channel: unknown): boolean; on(event: string, handler: (...args: any[]) => unknown): unknown; }
export interface LocalDatabaseClass { new(): LocalDatabaseAdapter; instance(): LocalDatabaseAdapter; estimate(): Promise<{usage: number; quota: number}>; readonly events: { REMOVED: string } }
export interface LocalCacheClass { new(limits: {tv: number; mobile: number; pc: number}, logLevel: unknown): CacheInventoryHost; instance(limits: {tv: number; mobile: number; pc: number}, logLevel: unknown): CacheInventoryHost; UPD: string; }
export function createLocalDatabaseClass(
  tools: StorageConstructorTools, U: { EU: any }, l: { lB: boolean }, V: { M1: (payload: any) => any }, W: {Ay: LocalStorageOptions},
  I: new () => SegmentInventory, E: { A(value: any, count: number): any[] }, ee: (payload: any) => any, J: () => boolean,
  G: (...args: any[]) => any, K: (...args: any[]) => any, Y: (...args: any[]) => any, X: () => void, onInstance: (db: LocalDatabaseAdapter) => void
): LocalDatabaseClass {
  const {a,s,c,u}=tools; let Z: any; const $ = 'frags';
  const ne = function (this: any, e: any) : any { return new Promise(function (this: any, t: any, n: any) : any { e.onsuccess = function (this: any, e: any) : any { return t(e.target.result); }, e.onerror = function (this: any, e: any) : any { return n(e.target.error); }; }); };
  return function (this: any, e: any) : any { function t(this: any) : any { var e: any, n: any, r: any, i: any; return n = this, r = t, i = ["db"], r = (0, c.A)(r), (e = (0, s.A)(n, J() ? Reflect.construct(r, i || [], (0, c.A)(n).constructor) : r.apply(n, i))).demand = new Map, !l.lB && window.indexedDB && t.estimate().then(function (this: any, t: any) : any { var n: any = t.usage, r: any = t.quota; n && (0, V.M1)({ cat: "db", hit: "use", sub: "init", value: n }), r && (e._lastQuotaMb = r / 1024 / 1024, W.Ay.db.on && e._lastQuotaMb > 50 && e.open()); }), e; } (0, u.A)(t, e), t.instance = function (this: any) : any { return Z || (Z = new (t as any), onInstance(Z), Z); }, t.estimate = function (this: any) : any { var e: any, t: any; return (null == (e = navigator.storage) || null == (t = e.estimate) ? void 0 : t.call(e)) || new (Promise as any)(function (this: any, e: any, t: any) : any { var n: any, r: any = function (this: any, t: any, n: any) : any { return e({ usage: t, quota: n }); }; null == (n = (navigator as any).webkitTemporaryStorage) || n.queryUsageAndQuota(r, t); var i: any = (window as any).webkitStorageInfo; null == i || i.queryUsageAndQuota(null == i ? void 0 : i.TEMPORARY, r, t); }); }; var n: any = t.prototype; return n.open = function (this: any) : any { var e: any = this; (0, V.M1)({ cat: "db", hit: "open", sub: "try" }); var t: any = indexedDB.open("frags db", 1); t.onerror = function (this: any) : any { return (0, V.M1)({ cat: "db", hit: "open", sub: "err", label: t.errorCode }); }, t.onsuccess = function (this: any) : any { e._db = t.result, e._db.onclose = function (this: any) : any { return e._db = null; }, (0, V.M1)({ cat: "db", hit: "open", sub: "ok" }), W.Ay.db.test && e.__test().catch(function (this: any, e: any) : any { return (0, V.M1)({ cat: "db", hit: "test", sub: "err", label: e }); }); }, t.onupgradeneeded = function (this: any) : any { e._db = t.result, e._db.createObjectStore($, { keyPath: ["c", "n", "t", "l"] }).createIndex("channel", "c"); }; }, n.state = function (this: any, e: any) : any { void 0 === e && (e = ""); try {
        var t: any = new I, n: any = function (this: any, e: any) : any { var n: any = (0, E.A)(e.primaryKey, 4), r: any = n[0], i: any = n[1], o: any = n[2], a: any = n[3]; t.add(r, o, a, i); };
        return G(e ? this._readKeys(n, "channel", e) : this._readKeys(n), function (this: any) : any { return t; });
    }
    catch (e: any) {
        return Promise.reject(e);
    } }, n._readKeys = function (this: any, e: any, t: any, n: any, r: any) : any { var i: any = this; if (void 0 === n && (n = null), !this._db)
        return Promise.resolve(); var o: any = 0, a: any = Date.now(); return new (Promise as any)(function (this: any, a: any) : any { var s: any = i._store($); t && (s = s.index(t)); var c: any = s.openKeyCursor(n, r); c.onsuccess = function (this: any) : any { var t: any = c.result; if (!t)
        return a(); e(t), o++, t.continue(); }; }).finally(function (this: any) : any { var e: any = { cat: "db", hit: "scan", sub: t ? "index" : "full", label: r, time: Date.now() - a, value: o }; t ? ee(e) : (0, V.M1)(e); }); }, n._getChannels = function (this: any) : any { try {
        var e: any = [];
        return G(this._readKeys(function (this: any, t: any) : any { return e.push(t.key); }, "channel", null, "nextunique"), function (this: any) : any { return e; });
    }
    catch (e: any) {
        return Promise.reject(e);
    } }, n.isWanted = function (this: any, e: any) : any { var t: any = this.demand.get(e); if (!this.hasRichQuota)
        return t > 1; var n: any = (0, E.A)(W.Ay.db.target, 2), r: any = n[0], i: any = n[1]; return r < t && t < i; }, n.saveFrag = function (this: any, e: any, t: any, n: any, r: any, i: any) : any { var o: any = this; return this._db ? (this._lastSaveChannel = e, new (Promise as any)(function (this: any, a: any, s: any) : any { var c: any = o._db.transaction($, "readwrite"), u: any = c.objectStore($).add({ c: e, t: t, l: n, n: r, d: i }); c.onerror = c.onabort = function (this: any) : any { return s(c.error); }, c.oncomplete = function (this: any) : any { return a(u.result); }, u.onerror = function (this: any) : any { return s(u.error); }; }).finally(function (this: any) : any { return o._clean(); })) : Promise.reject("not ready"); }, n.hasFrag = function (this: any, e: any, t: any, n: any, r: any) : any { if (!this._db)
        return Promise.resolve(); var i: any = this._store($), o: any = [e, r, t, n], a: any = i.getKey ? i.getKey(o) : i.openKeyCursor(o); return ne(a); }, n.getFrag = function (this: any, e: any, t: any, n: any, r: any) : any { return this._get($, [e, r, t, n]); }, n._get = function (this: any, e: any, t: any) : any { if (!this._db)
        return Promise.reject("not ready"); var n: any = this._store(e).get(t); return ne(n); }, n._store = function (this: any, e: any, t: any) : any { return this._db.transaction(e, t).objectStore(e); }, n._clean = function (this: any) : any { try {
        var e: any = this;
        if (!e._db || e._cleaning)
            return;
        return G(t.estimate(), function (this: any, n: any) : any { if (e._lastQuotaMb = n.quota / 1024 / 1024, ee({ cat: "db", hit: "use", sub: "raw", value: n.usage }), !(n.usage / n.quota < W.Ay.db.cleanMark)) {
            e._cleaning = !0;
            var r: any = Date.now();
            return G(e._getChannels(), function (this: any, n: any) : any { var i: any = Math.ceil((Date.now() - r) / 1e3); if (n.length > 1) {
                var o: any = n.indexOf(e._lastSaveChannel);
                o > -1 && n.splice(o, 1);
            } var a: any = e._db.transaction($, "readwrite"); a.oncomplete = a.onerror = a.onabort = function (this: any) : any { e._cleaning = !1, s.forEach(function (this: any, n: any) : any { var r: any = (0, E.A)(n, 4), i: any = r[0], o: any = r[1], a: any = r[2], s: any = r[3]; return e.emit((t as any).events.REMOVED, { channel: i, type: a, level: s, sn: o }); }), s = null, ee({ cat: "db", hit: "clean", label: i <= 1 ? "scan-ok" : "scan-long", time: Date.now() - r }); }; var s: any = [], c: any = W.Ay.db.cleanCount, u: any = a.objectStore($).index("channel").openCursor(n.shift()); u.onsuccess = function (this: any) : any { var e: any = u.result; c-- && e && (e.delete().onsuccess = function (this: any) : any { return s.push(e.primaryKey); }, e.continue()); }; });
        } });
    }
    catch (e: any) {
        return Promise.reject(e);
    } }, n.__test = function (this: any) : any { try {
        var e: any = !1, t: any = this, n: any = ["x", "x", 0, 0, 3];
        return K(Y(function (this: any) : any { return (e = t.saveFrag.apply(t, n)) && e.then ? e.then(X) : Promise.resolve(); var e: any; }, function (this: any) : any { e = !0; }), function (this: any, r: any) : any { var i: any = !1; return e ? r : K(Y(function (this: any) : any { return G(t.saveFrag.apply(t, n), function (this: any) : any { return i = !0, (0, V.M1)({ cat: "db", hit: "test", sub: "err", label: "DUPE" }); }); }, function (this: any, e: any) : any { if ("not ready" !== e) {
            if ("ConstraintError" !== e.name)
                throw e;
        }
        else
            i = !0; }), function (this: any, e: any) : any { return i ? e : G(t.hasFrag.apply(t, n), function (this: any, e: any) : any { var r: any = e ? "has" : "hasn't"; return G(t.getFrag.apply(t, n), function (this: any, e: any) : any { if (3 != e.d)
            throw "get fail"; (0, V.M1)({ cat: "db", hit: "test", sub: "ok", label: r }); }); }); }); });
    }
    catch (e: any) {
        return Promise.reject(e);
    } }, (0, a.A)(t, [{ key: "hasRichQuota", get: function (this: any) : any { return this._lastQuotaMb > 400; } }], [{ key: "events", get: function (this: any) : any { return { REMOVED: "removed" }; } }]); }(U.EU);
}
export function createLocalCacheClass(
  tools: StorageConstructorTools, q: any, l: {lB: boolean; Fr: boolean}, w: new (...args: any[]) => any, te: LocalDatabaseClass,
  oe: () => boolean, x: (data: any) => any, g: {A(value: any): any[]}, V: { M1(payload: any): any },
  N: (key: any) => any, S: any, B: any[], M: any, ie: (...args: any[]) => any, se: (row: any) => any,
  I: new () => SegmentInventory, onInstance: (cache: CacheInventoryHost) => void
): LocalCacheClass {
  const {a,s,c,u}=tools; let ae: any;
  return function (this: any, e: any) : any { function t(this: any, e: any, n: any) : any { var r: any, i: any, o: any, a: any; i = this, o = t, a = ["2st"], o = (0, c.A)(o), r = (0, s.A)(i, oe() ? Reflect.construct(o, a || [], (0, c.A)(i).constructor) : o.apply(i, a)); var u: any = e.tv, f: any = e.mobile, d: any = e.pc; return r.maxBufSize = l.lB ? u : l.Fr ? f : d, r.logger = new w("p2p:buf", n), r._pool = [], r._size = 0, r._snaphots = new Map, r._db = te.instance(), r._db.on(te.events.REMOVED, function (this: any, e: any) : any { return r.emit((t as any).UPD, e, !1); }), r; } (0, u.A)(t, e), t.instance = function (this: any, e: any, n: any) : any { return ae || (ae = new (t as any)(e, n), onInstance(ae), ae); }; var n: any = t.prototype; return n.addFrag = function (this: any, e: any, t: any, n: any, r: any) : any { var i: any = this, o: any = t.channel, a: any = t.type, s: any = t.level, c: any = t.sn; void 0 === n && (n = ""), void 0 === r && (r = !1), this.hasFragment(o, a, s, c).then(function (this: any, t: any) : any { if (t)
        return i.logger.warn("already has " + a + " " + s + " " + c); r && (e = x(e)); var u: any = e.byteLength; i._add({ channel: o, type: a, level: s, sn: c, data: e, size: u, fromPeerId: n, ok: !1 }); }); }, n._add = function (this: any, e: any) : any { var n: any = this; for (this._pool.push(e), this._size += e.size, this.logger.debug("add", e.type, e.level, e.sn), this.emit((t as any).UPD, e, !0); this._size > this.maxBufSize;)
        this._lost(this._pool.shift()); this._db.hasRichQuota && this._db.isWanted(e.channel) && this._db.saveFrag(e.channel, e.type, e.level, e.sn, e.data).then(function (this: any, e: any) : any { var t: any; return (t = n.logger).info.apply(t, ["saved to db"].concat((0, g.A)(e))); }).catch(function (this: any, e: any) : any { "not ready" !== e && "ConstraintError" !== e.name && (0, V.M1)({ cat: "db", hit: "save", sub: "err", label: e.name }); }); }, n._lost = function (this: any, e: any) : any { var n: any, r: any = this; this._size -= e.size, n = N(n = e), (0, S.TF)(B, function (this: any, e: any) : any { return (0, M.u)(n, e.key); }); var i: any = function (this: any) : any { r.emit((t as any).UPD, e, !1), r.logger.info("pop", e.type, e.level, e.sn); }; !this._db.hasRichQuota && this._db.isWanted(e.channel) ? this._db.saveFrag(e.channel, e.type, e.level, e.sn, e.data).then(function (this: any, e: any) : any { var t: any; return (t = r.logger).info.apply(t, ["saved to db"].concat((0, g.A)(e))); }).catch(function (this: any, e: any) : any { "ConstraintError" !== e.name && (i(), "not ready" !== e && (0, V.M1)({ cat: "db", hit: "save", sub: "err", label: e.name })); }) : this._db.hasFrag(e.channel, e.type, e.level, e.sn).then(function (this: any, e: any) : any { return e || i(); }).catch(i); }, n.rm = function (this: any, e: any, t: any, n: any, r: any) : any { var i: any = (0, S.TF)(this._pool, function (this: any, i: any) : any { return e === i.channel && t === i.type && n === i.level && r === i.sn; }); i && this._lost(i); }, n.hasFragment = function (this: any, e: any, t: any, n: any, r: any) : any { return this._fromMemory(e, t, n, r) ? Promise.resolve(!0) : this._db.hasFrag(e, t, n, r); }, n.inMemory = cacheInMemory, n.getFragment = function (this: any, e: any, t: any, n: any, r: any, i: any) : any { var o: any = this._fromMemory(e, t, n, r, i); return o ? Promise.resolve(ie(ie({}, o), {}, { source: "mem" })) : this._db.getFrag(e, t, n, r).then(function (this: any, e: any) : any { return { data: e.d, size: e.d.byteLength, source: "db" }; }).catch(function (this: any) : any { }); }, n._fromMemory = cacheFromMemory, n.hasChannel = cacheHasChannel, n.snapshot = createCacheSnapshot(se), n.memorySnapshot = createCacheMemorySnapshot(I), n.clear = cacheClear, n.destroy = cacheDestroy, (0, a.A)(t); }(q);
}

/** local binary data and timing helpers. No request or access policy. */
export function copyMediaBytes(data: any): any {
  if ('slice' in data) return data.slice(0);
  const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
  const copy = new Uint8Array(bytes.length);
  copy.set(bytes, 0);
  return copy.buffer;
}
export function splitMediaBytes(data: ArrayBuffer, size: number): Uint8Array[] {
  const chunks: Uint8Array[] = [];
  for (let offset = 0; offset < data.byteLength; offset += size) {
    chunks.push(new Uint8Array(data, offset, Math.min(size, data.byteLength - offset)));
  }
  return chunks;
}
export interface MediaChunkBuffer {
  buf: ArrayBuffer;
  sources: Set<unknown>;
  ini(size: number, chunkSize: number): void;
  set(data: ArrayBuffer, index: number, source: unknown): void;
  readonly chunks: number;
  readonly remSize: number;
  readonly hole: number;
  readonly holeI: number;
  end(data: ArrayBuffer): ArrayBuffer;
}
export function createMediaChunkBuffer(compatibleArray: (value: number[] | Uint32Array, method: 'reduce' | 'indexOf') => any): MediaChunkBuffer {
  const initial = new ArrayBuffer(0);
  let bytes = new Uint8Array(initial);
  let sizes: number[] | Uint32Array = [];
  let chunkSize = 0;
  return {
    buf: initial, sources: new Set<unknown>(),
    ini(size, unit) {
      this.buf = new ArrayBuffer(size);
      bytes = new Uint8Array(this.buf);
      sizes = new Uint32Array(Math.ceil(size / unit));
      chunkSize = unit;
    },
    set(data, index, source) {
      bytes.set(new Uint8Array(data), index * chunkSize);
      sizes[index] = data.byteLength;
      this.sources.add(source);
    },
    get chunks() { return sizes.length; },
    get remSize() { return compatibleArray(sizes, 'reduce').reduce((remaining: number, size: number) => remaining - size, this.buf.byteLength); },
    get hole() {
      let offset = 0;
      for (let i = 0; i < sizes.length; i++) {
        if (!sizes[i]) break;
        offset += sizes[i];
      }
      return offset;
    },
    get holeI() { const index = compatibleArray(sizes, 'indexOf').indexOf(0); return index < 0 ? sizes.length : index; },
    end(data) { bytes.set(new Uint8Array(data), this.buf.byteLength - data.byteLength); return this.buf; }
  };
}
export interface SegmentTiming { tRequest?: number; tHead?: number; tLoaded?: number; total?: number }
export function formatSegmentTiming(row: SegmentTiming = {}) {
  return {trequest: row.tRequest, tfirst: row.tHead, tload: row.tLoaded, loaded: row.total, total: row.total};
}
export function projectSegmentKey<T>(row: {channel: T; type: unknown; level: unknown; sn: unknown}) {
  return {channel: row.channel, type: row.type, level: row.level, sn: row.sn};
}

/** source engine composition. Existing HLS/DASH adapters are injected
 * without modifying their implementations or initialization policy. */
export interface SourceEngineEvents {
  ERROR: string; AUDIO_LIST: string; AUDIO_SWITCH: string; LEVEL_SWITCH: string;
  QUALITY_CHANGING: string; HLS_QUALITY_CHANGING: string; QUALITY: string;
  FRAG_LOADED: string; NO_ALT_AUDIO: string; fixEND: string;
}
export interface SourceEngineConstructor {
  new (duty: unknown, video: HTMLMediaElement, options: unknown, names: unknown, order: unknown, getQuality: unknown, id: unknown): any;
  readonly events: SourceEngineEvents;
}
export interface SourceEngineDependencies {
  classTools: { A(ctor: Function, descriptors?: any[], staticDescriptors?: any[]): any };
  prototypeHelper: { A(value: any): any }; constructorReturn: { A(self: any, value: any): any };
  inherits: { A(ctor: Function, parent: any): unknown }; reflectProbe: () => boolean;
  audioOps: typeof import('./audio-tracks'); fileOps: typeof import('./file-engine');
  lifecycleOps: typeof import('./engine-lifecycle');
  engineOps: Pick<typeof import('./engine-state'), 'qualityBy' | 'createMediaStatistics' | 'getUrl' | 'getLiveEdge' | 'isLiveDash' | 'getType' | 'getTime' | 'setLevel'>;
  sequence: Parameters<typeof import('./audio-tracks').transformAudioList>[2];
  selectFile: Parameters<typeof import('./file-engine').initFile>[3];
  describeQuality: (level: any, index: number, levels: any[]) => any;
  selectQuality: (requested: unknown, list: any[]) => any;
  nativeHls: string | undefined; autoStartLoad: () => boolean;
  report(payload: Record<string, unknown>): unknown;
  allowDasha?: () => boolean;
  createStream: import('./engine-lifecycle').OwnedStreamFactory;
}
interface OwnedSourceOptions {dasha?: string; dash?: string; hls?: string; file?: unknown; live?: boolean; cc?: import('./shaka-engine').ExternalSubtitle[]}
export function canUseOwnedSource(options: OwnedSourceOptions): boolean {
  return !!(options.dasha || options.dash || options.hls);
}
export function createSourceEngineClass(parent: any, deps: SourceEngineDependencies): SourceEngineConstructor {
  const {classTools, prototypeHelper, constructorReturn, inherits, reflectProbe, audioOps, fileOps, lifecycleOps, engineOps} = deps;
  function t(this: any, duty: unknown, video: HTMLMediaElement, options: unknown, names: unknown, order: unknown, getQuality: unknown, id: unknown) {
    const args = ['src'];
    const base = (0, prototypeHelper.A)(t);
    const host = (0, constructorReturn.A)(this, reflectProbe() ? Reflect.construct(base, args, (0, prototypeHelper.A)(this).constructor) : base.apply(this, args));
    host._duty = duty; host.id = id; host.video = video; host._options = options;
    host.streamOwnsSubtitles = !!deps.createStream && !!options && canUseOwnedSource(options as OwnedSourceOptions);
    host.audioNames = names; host.audioOrder = order; host.getQuality = getQuality;
    host.defaultAudio = -1; host.audioBlacklist = []; host.audioGroupsIds_ = new Set; host.ignoreLevels = false;
    return host;
  }
  (0, inherits.A)(t, parent);
  const proto = t.prototype;
  if (typeof deps.createStream !== 'function') throw new Error('Требуется фабрика Shaka');
  proto.getLiveEdge = function (this: Pick<EngineHost, 'hls' | 'streamEngine'>) { return engineOps.getLiveEdge(this); };
  proto.switchToDefaultAudio = function (this: any) { return audioOps.switchToDefaultAudio(this); };
  proto.nextAudio = function (this: any) { return audioOps.nextAudio(this); };
  proto.blockAudio = function (this: any, name: string) { return audioOps.blockAudio(this, name); };
  proto.isAudioBlocked = function (this: any, name: string) { return audioOps.isAudioBlocked(this, name); };
  proto.transformAudioList = function (this: any, tracks: string[]) { return audioOps.transformAudioList(this, tracks, deps.sequence); };
  proto.audioIndexToOriginal = function (this: any, index: number) { return audioOps.audioIndexToOriginal(this, index); };
  proto.audioIndexFromOriginal = function (this: any, index: number) { return audioOps.audioIndexFromOriginal(this, index); };
  proto.initFile = function (this: any, sources: import('./file-engine').FileSources, quality: unknown) { return fileOps.initFile(this, sources, quality, deps.selectFile); };
  proto.init = function (this: any) {
    return initializeOwnedSource(this, deps.createStream, () => createOwnedStreamObserver(this), deps.selectQuality, deps.allowDasha);
  };
  proto.deferredInit = function (this: any) { return lifecycleOps.deferredInit(this); };
  proto._qualityBy = function (this: any, levels: any[]) { return engineOps.qualityBy(this, levels, deps.describeQuality, deps.selectQuality); };
  proto.trackStats = engineOps.createMediaStatistics(deps.report);
  proto.destroy = function (this: any, removeListeners?: boolean) { return lifecycleOps.destroy(this, removeListeners); };
  return (0, classTools.A)(t, [
    {key: 'events', get: function (this: any) { return this.constructor.events; }},
    {key: 'url', get: function (this: any) { return engineOps.getUrl(this); }},
    {key: 'isLiveDash', get: function (this: any) { return engineOps.isLiveDash(this); }},
    {key: 'type', get: function (this: any) { return engineOps.getType(this, deps.nativeHls); }},
    {key: 'time', get: function (this: any) { return engineOps.getTime(this, function () { return deps.autoStartLoad(); }); }},
    {key: 'level', set: function (this: any, value: number) { return engineOps.setLevel(this, value); }},
    {key: 'originalAudio', get: function (this: any) { return audioOps.getOriginalAudio(this); }},
    {key: 'audio', set: function (this: any, value: number) { return audioOps.setAudio(this, value); }}
  ], [{key: 'events', get: function (): SourceEngineEvents {
    return {ERROR: 'error', AUDIO_LIST: 'audioList', AUDIO_SWITCH: 'audioSwitch', LEVEL_SWITCH: 'levelSwitch', QUALITY_CHANGING: 'qualityChanging', HLS_QUALITY_CHANGING: 'hlsQualityChanging', QUALITY: 'quality', FRAG_LOADED: 'fragLoaded', NO_ALT_AUDIO: 'noAltAudio', fixEND: 'dirty fix end'};
  }}]);
}

/** local diagnostic display and clock conversion; no transport policy. */
export interface SegmentBandwidthSample { buf: { buf: {byteLength: number} }; key: { type: string } }
export interface BandwidthChart { upd(type: string, kilobytesPerSecond: number): void }
export function reportSegmentBandwidth(sample: SegmentBandwidthSample, duration: number, chart: () => BandwidthChart | null | undefined): void {
  const bytes = sample.buf.buf.byteLength;
  if (bytes && duration) {
    const rate = bytes / duration;
    const target = chart();
    if (target != null) target.upd(sample.key.type, rate / 1000 | 0);
  }
}
export interface SegmentRequestTimes { trequest: number; tfirst: number; tload: number }
export interface SegmentRequestDates { requestStartDate?: Date; firstByteDate?: Date; requestEndDate?: Date }
export function applySegmentRequestDates(target: SegmentRequestDates, times: SegmentRequestTimes, now: () => number, monotonicNow: () => number): void {
  const toDate = (time: number) => new Date(now() - (monotonicNow() - time));
  target.requestStartDate = toDate(times.trequest);
  target.firstByteDate = toDate(times.tfirst);
  target.requestEndDate = toDate(times.tload);
}

/** Local buffer identity and allocation; matching policy is supplied by the existing caller. */
export interface MediaBufferEntry<K, B> { key: K; buf: B }
export function createMediaBufferLookup<Input, Key, Buffer>(entries: MediaBufferEntry<Key, Buffer>[], project: (input: Input) => Key, matches: (left: Key, right: Key) => boolean, allocate: () => Buffer): (input: Input) => Buffer {
  return function (input: Input) {
    const key = project(input);
    const entry = entries.find(function (item) { return matches(item.key, key); });
    if (entry) return entry.buf;
    const buf = allocate();
    entries.push({key, buf});
    return buf;
  };
}

/** Context-local transfer timing ledger. Request selection, retry policy and
 * scheduling remain with the existing caller. Preserve the legacy first-match
 * semantics, including recursive insertion of an unexpected response header. */
export interface TransferRequest { size?: number; [field: string]: unknown }
export type TransferStatus = 0 | 1 | 4 | 7;
export interface TransferTimingRow extends SegmentTiming {
  status: TransferStatus;
  req: TransferRequest;
  fromId: unknown;
  tRequest: number;
}
export interface SegmentTransferTimeline {
  _: TransferTimingRow[];
  add(request: TransferRequest, fromId: unknown): void;
  receiveHead(request: TransferRequest, fromId: unknown, statusCode: unknown, inserted?: boolean): void;
  complete(request: TransferRequest, fromId: unknown): ReturnType<typeof formatSegmentTiming>;
  getStats(request: TransferRequest, fromId: unknown): ReturnType<typeof formatSegmentTiming>;
  whoLoading(request: TransferRequest): unknown[];
  prune(cutoff: number): void;
}
export function createSegmentTransferTimeline(
  omit: (request: TransferRequest, excluded: string[]) => TransferRequest,
  matches: (left: TransferRequest, right: TransferRequest) => boolean,
  now: () => number
): SegmentTransferTimeline {
  const requested = 0, receiving = 1, missing = 4, completed = 7;
  const excluded = ['size'];
  return {
    _: [],
    add(request, fromId) {
      this._.push({status: requested, req: request, fromId, tRequest: now()});
    },
    receiveHead(request, fromId, statusCode, inserted) {
      const size = request.size;
      const key = omit(request, excluded);
      const row = this._.find(entry => fromId == entry.fromId && matches(key, entry.req));
      if (row) {
        row.tHead = now();
        row.total = size;
        row.status = 404 == statusCode ? missing : receiving;
      } else if (!inserted) {
        this.add(key, fromId);
        this.receiveHead(key, fromId, statusCode, true);
      }
    },
    complete(request, fromId) {
      const row = this._.find(entry => fromId == entry.fromId && matches(request, entry.req));
      if (!row) return formatSegmentTiming();
      row.tLoaded = now();
      row.status = completed;
      return formatSegmentTiming(row);
    },
    getStats(request, fromId) {
      const row = this._.find(entry => fromId == entry.fromId && matches(entry.req, request));
      return formatSegmentTiming(row);
    },
    whoLoading(request) {
      return this._.filter(entry => entry.status !== missing && entry.status !== completed && matches(entry.req, request)).map(entry => entry.fromId);
    },
    prune(cutoff) {
      this._ = this._.filter(entry => !(entry.status == missing && entry.tHead! < cutoff || entry.status == completed && entry.tLoaded! < cutoff));
    }
  };
}

/** Local observation ledger. The caller retains all source-selection decisions. */
export interface SegmentHistoryRow {
  level: string | number;
  sn: string | number;
  has: number;
  source?: string;
}
export function recordSegmentHistory<Key>(history: Map<Key, SegmentHistoryRow[]>, key: Key, level: string | number, sn: string | number, has: number): void {
  if (history.has(key)) {
    const rows = history.get(key)!;
    if (!rows.find(row => row.level == level && row.sn == sn)) {
      rows.push({level, sn, has});
      while (rows.length > 9) rows.shift();
    }
  } else {
    history.set(key, [{level, sn, has}]);
  }
}
export function updateSegmentHistorySource<Key>(history: Map<Key, SegmentHistoryRow[]>, key: Key, level: string | number, sn: string | number, source: string): void {
  const row = history.get(key)?.find(entry => entry.level == level && entry.sn == sn);
  if (row) row.source = source;
}

/** HTTP-only playback has no P2P channel provider. Keep explicit validation
 * for configured trackers and for invalid callback values. */
export function validateOptionalP2pChannel(config: { tracker?: unknown; ch?: unknown }): void {
  if (config.ch === undefined && !config.tracker) config.ch = () => '';
  if (typeof config.ch !== 'function') throw new Error('p2p.ch is not fn');
}

/** Forward the public engine track notification to the existing player event bus.
 * Called by the owning source observer, never by a media transport. */
export function publishStreamTrackEvent(host: {emit(event: string, value: unknown): unknown}, event: import('./engine-contract').EngineEvent): void {
  if (event.type === 'tracks') host.emit('streamTracks', event.tracks);
}

/** Adapt the owned source's events to the existing Venom event bus and audio mapping. */
export function createOwnedStreamObserver(host: {
  events: Pick<SourceEngineEvents, 'AUDIO_LIST' | 'AUDIO_SWITCH' | 'ERROR'>;
  audioList?: string[]; streamAudioIds?: (string | undefined)[]; live?: boolean; _url?: string;
  streamWarnings?: import('./engine-contract').EngineFailure[];
  streamP2PStats?: import('./engine-contract').StreamP2PStats;
  transformAudioList(names: string[]): unknown;
  emit(event: string, value: unknown): unknown;
}): import('./engine-contract').EngineObserver {
  let signature: string | undefined, active: number | undefined, revision = 0;
  return event => {
    if (event.type === 'live') { host.live = event.live; host.emit('streamLive', event.live); return; }
    if (event.type === 'p2p') { host.streamP2PStats = event.stats; host.emit('streamP2PStats', event.stats); return; }
    if (event.type === 'error') {
      if (event.error.fatal) host.emit(host.events.ERROR, {by:'shaka', code:event.error.code, message:event.error.message, url:host._url});
      else if (event.error.code === 'EXTERNAL_SUBTITLE') {
        (host.streamWarnings || (host.streamWarnings = [])).push(event.error);
        host.emit('streamWarning', event.error);
      }
      return;
    }
    if (event.type !== 'tracks') return;
    const currentRevision = ++revision;
    const {audio, audioId} = event.tracks;
    const next = JSON.stringify(audio.map(track => JSON.stringify([track.id, track.label])).sort());
    if (signature !== next) {
      signature = next;
      host.transformAudioList(audio.map(track => track.label));
      active = undefined;
      host.emit(host.events.AUDIO_LIST, host.audioList || []);
      if (currentRevision !== revision) return;
    }
    const index = audioId === null ? -1 : (host.streamAudioIds || []).indexOf(audioId);
    if (active !== index) { active = index; host.emit(host.events.AUDIO_SWITCH, index); }
    if (currentRevision === revision) publishStreamTrackEvent(host, event);
  };
}
