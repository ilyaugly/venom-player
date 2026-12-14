/** Audio track mapping shared by native, HLS and DASH adapters. Reconstructed, not upstream source. */
export interface HlsAudioTrack { id: number; name: string; groupId: string; }
export interface HlsAudio { audioTrack: number; audioTracks: HlsAudioTrack[]; audioTrackController: { audioGroupId: string }; }
export interface DashAudio { getCurrentTrackFor(type: 'audio'): unknown; getTracksFor(type: 'audio'): unknown[]; setCurrentTrack(track: unknown): void; }
export interface AudioHost {
  streamEngine?: Pick<import('./engine-contract').MediaEngine, 'getTracks' | 'selectAudio'>;
  /** Stable IDs in the last published menu order. */
  streamAudioIds?: (string | undefined)[];
  audio: number; originalAudio: number; defaultAudio: number; audioBlacklist: string[];
  audioNames?: string[]; audioOrder?: number[]; audioAll_?: string[]; audioList: string[];
  audioGroupsIds_: Set<string>; hls?: HlsAudio; dash?: DashAudio;
  audioIndexFromOriginal(index: number): number; audioIndexToOriginal(index: number): number;
  isAudioBlocked(name: string): boolean;
}
function normalizeName(name: string): string { return name.replace(/\s+/g, '').toLowerCase(); }
export function switchToDefaultAudio(host: AudioHost): void { if (host.defaultAudio > -1) host.audio = host.defaultAudio; }
export function nextAudio(host: AudioHost): void {
  const next = 1 + host.audioIndexFromOriginal(host.originalAudio);
  host.audio = next < host.audioList.length ? next : 0;
}
export function blockAudio(host: AudioHost, name: string): void { host.audioBlacklist.push(normalizeName(name)); }
export function isAudioBlocked(host: AudioHost, name: string): boolean { return host.audioBlacklist.includes(normalizeName(name)); }
export function transformAudioList(host: AudioHost, tracks: string[], sequence: (length: number) => number[]): void {
  const names = host.audioNames, order = host.audioOrder;
  const all = names?.length === tracks.length ? names : tracks;
  const indices = order?.length === all.length ? order : sequence(all.length);
  const sorted: string[] = [];
  for (let index = 0; index < all.length; index++) sorted[indices[index]] = all[index];
  host.audioAll_ = all;
  host.audioList = sorted.filter(name => !host.isAudioBlocked(name));
  if (host.streamEngine) {
    const audio = host.streamEngine.getTracks().audio;
    if (audio.length !== tracks.length) { host.streamAudioIds = []; return; }
    const sortedIds: (string | undefined)[] = [];
    for (let index = 0; index < all.length; index++) sortedIds[indices[index]] = audio[index].id;
    host.streamAudioIds = sortedIds.filter((_id, index) => !host.isAudioBlocked(sorted[index]));
    // The existing menu selects by label; distinct tracks need distinct labels.
    const used = new Set<string>();
    host.audioList = host.audioList.map(name => {
      let label = name, suffix = 2;
      while (used.has(label)) label = `${name} (${suffix++})`;
      used.add(label);
      return label;
    });
  }
}
export function audioIndexToOriginal(host: AudioHost, index: number): number {
  if (host.streamEngine) {
    const id = host.streamAudioIds?.[index];
    return host.streamEngine.getTracks().audio.findIndex(track => track.id === id);
  }
  const name = host.audioList?.[index];
  if (host.hls && host.audioGroupsIds_.size > 1) {
    const group = host.hls.audioTrackController.audioGroupId;
    const track = host.hls.audioTracks.find(track => track.groupId == group && track.name == name);
    if (track) return track.id;
  }
  return host.audioAll_ && host.audioList ? host.audioAll_.findIndex(track => track === name) : index;
}
export function audioIndexFromOriginal(host: AudioHost, index: number): number {
  if (host.streamEngine) {
    const id = host.streamEngine.getTracks().audio[index]?.id;
    return id === undefined ? -1 : (host.streamAudioIds || []).findIndex(candidate => candidate === id);
  }
  if (!host.audioAll_ || !host.audioList) return index;
  if (host.hls && host.audioGroupsIds_.size > 1) {
    const name = host.hls.audioTracks[index].name;
    const found = host.audioList.findIndex(track => track === name);
    if (~found) return found;
    index %= host.audioAll_.length;
  }
  return host.audioList.findIndex(name => name === host.audioAll_![index]);
}
export function getOriginalAudio(host: AudioHost): number {
  if (host.streamEngine) {
    const tracks = host.streamEngine.getTracks();
    return tracks.audio.findIndex(track => track.id === tracks.audioId);
  }
  if (host.hls) return host.hls.audioTrack;
  const track = host.dash!.getCurrentTrackFor('audio');
  return host.dash!.getTracksFor('audio').findIndex(candidate => candidate === track);
}
export function setAudio(host: AudioHost, index: number): void {
  if (host.streamEngine) {
    const id = host.streamAudioIds?.[index];
    if (id === undefined || !host.streamEngine.getTracks().audio.some(track => track.id === id)) throw new Error('Аудиодорожка недоступна');
    host.streamEngine.selectAudio(id);
    return;
  }
  index = host.audioIndexToOriginal(index);
  if (host.hls) host.hls.audioTrack = index;
  const dash = host.dash;
  if (dash != null) dash.setCurrentTrack(host.dash?.getTracksFor('audio')[index]);
}

/** Compatibility adapter for the HLS alternate-audio startup ordering.
 * The underlying loader remains responsible for all network requests. */
export interface AltAudioFragmentContext { frag: { type: string }; }
export type AltAudioSuccess = (response: unknown, stats: unknown, context: AltAudioFragmentContext) => unknown;
export interface AltAudioCallbacks { onSuccess: AltAudioSuccess; }
export interface AltAudioUnderlyingLoader {
  abort(): unknown;
  load(context: unknown, config: unknown, callbacks: AltAudioCallbacks): unknown;
}
export interface AltAudioOrderingConfig {
  loader: new (config: AltAudioOrderingConfig) => AltAudioUnderlyingLoader;
  __needAtFirstParseAudio?: boolean;
  __deferredMain?: (() => unknown) | null;
}
export interface AltAudioLoader {
  _conf?: AltAudioOrderingConfig;
  xhrLoader: AltAudioUnderlyingLoader;
  destroy(): void;
  abort(): void;
  load(context: unknown, config: unknown, callbacks: AltAudioCallbacks): void;
  _nowOrDeferToFix(callback: AltAudioSuccess, response: unknown, stats: unknown, context: AltAudioFragmentContext): void;
}
export interface AltAudioLoaderConstructor {
  new (config: AltAudioOrderingConfig): AltAudioLoader;
  prototype: AltAudioLoader;
}
export function createAltAudioLoaderClass(finalize: (ctor: AltAudioLoaderConstructor) => AltAudioLoaderConstructor): AltAudioLoaderConstructor {
  // Keep the original constructor/prototype shape (assigned methods are enumerable).
  function e(this: AltAudioLoader, config: AltAudioOrderingConfig) {
    this._conf = config;
    this.xhrLoader = new config.loader(config);
  }
  const ctor = e as unknown as AltAudioLoaderConstructor;
  const methods = ctor.prototype;
  methods.destroy = function () {
    this.abort();
    delete this._conf!.__deferredMain;
    delete this._conf;
  };
  methods.abort = function () { this.xhrLoader.abort(); };
  methods.load = function (context, config, callbacks) {
    const owner = this;
    const onSuccess = callbacks.onSuccess;
    callbacks.onSuccess = function (response, stats, fragment) {
      owner._nowOrDeferToFix(onSuccess, response, stats, fragment);
    };
    this.xhrLoader.load(context, config, callbacks);
  };
  methods._nowOrDeferToFix = function (callback, response, stats, context) {
    const config = this._conf;
    if (config && config.__needAtFirstParseAudio && context.frag.type === 'main') {
      config.__deferredMain = function () { return callback(response, stats, context); };
    } else {
      callback(response, stats, context);
    }
  };
  return finalize(ctor);
}
export function beginAltAudioOrdering(config: AltAudioOrderingConfig): void {
  config.__needAtFirstParseAudio = true;
  config.__deferredMain = null;
}
export function finishAltAudioOrdering(config: AltAudioOrderingConfig): void {
  const deferred = config.__deferredMain;
  if (deferred != null) deferred.call(config);
  delete config.__needAtFirstParseAudio;
  delete config.__deferredMain;
}
