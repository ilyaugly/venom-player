/** Official Shaka SDK and optional official P2P plugin; no Shaka UI or DRM overrides. */
import shaka from 'shaka-player';
import {ShakaP2PEngine} from 'p2p-media-loader-shaka';
import {ShakaSource, ShakaP2PCounters, validateShakaP2PConfig, shakaDrmServers, shakaP2PProfile} from '../src/typed/media/shaka-engine.js';
import type {ShakaPort, ShakaP2PConfig, ShakaSourceOptions, ShakaDrmConfig} from '../src/typed/media/shaka-engine.js';
import type {EngineObserver} from '../src/typed/media/engine-contract.js';

type Audio = ReturnType<shaka.Player['getAudioTracks']>[number];
type Video = ReturnType<shaka.Player['getVideoTracks']>[number];
type Text = ReturnType<shaka.Player['getTextTracks']>[number];
let pluginsRegistered = false;
export function createShakaSource(video: HTMLVideoElement, emit: EngineObserver) {
  return createSource(video, emit);
}
/** Caller must explicitly authorize each candidate, including fallback; never reuse legacy swarm IDs. */
export function createShakaP2PFactory(resolve: (source: ShakaSourceOptions) => ShakaP2PConfig | undefined) {
  return (video: HTMLVideoElement, emit: EngineObserver, source: ShakaSourceOptions) => createSource(video,emit,resolve(source));
}
/** Resolve DRM per exact candidate, using the application's authorized license servers. */
export function createShakaDrmFactory(resolve: (source: ShakaSourceOptions) => ShakaDrmConfig) {
  return (video: HTMLVideoElement, emit: EngineObserver, source: ShakaSourceOptions) => createSource(video,emit,undefined,resolve(source));
}
function createSource(video: HTMLVideoElement, emit: EngineObserver, requested?: ShakaP2PConfig, drm?: ShakaDrmConfig) {
  const servers = drm === undefined ? undefined : shakaDrmServers(drm);
  shaka.polyfill.installAll();
  if (!shaka.Player.isBrowserSupported()) throw new Error('Shaka не поддерживается браузером');
  if (requested) validateShakaP2PConfig(requested);
  const config = requested && typeof RTCPeerConnection !== 'undefined' ? {
    ...requested, trackers:[...requested.trackers], iceServers:requested.iceServers?.map(server => ({...server,urls:Array.isArray(server.urls) ? [...server.urls] : server.urls}))
  } : undefined;
  if (config && !pluginsRegistered) {
    ShakaP2PEngine.registerPlugins(shaka);
    pluginsRegistered = true;
  }
  const player = new shaka.Player();
  const counters = config ? new ShakaP2PCounters() : undefined;
  let p2p: ShakaP2PEngine | undefined;
  let disposed = false;
  const port: ShakaPort<Audio,Video,Text> = {
    async attach(element) {
      if (servers && !player.configure({drm:{servers}})) throw new Error('Shaka отклонил конфигурацию DRM');
      await player.attach(element);
      if (disposed || !config || !counters) return;
      p2p = new ShakaP2PEngine({core:{...shakaP2PProfile(config.profile),swarmId:config.swarmId,announceTrackers:[...config.trackers],rtcConfig:{iceServers:[...(config.iceServers || [])]}}},shaka);
      p2p.addEventListener('onChunkDownloaded',(bytes,transport) => counters.download(bytes,transport));
      p2p.addEventListener('onChunkUploaded',bytes => counters.upload(bytes));
      p2p.addEventListener('onPeerConnect',peer => counters.peer(true,peer.peerId,peer.infoHash));
      p2p.addEventListener('onPeerClose',peer => counters.peer(false,peer.peerId,peer.infoHash));
      p2p.addEventListener('onSegmentLoaded',details => counters.recordSegment('loaded',details));
      p2p.addEventListener('onSegmentError',details => counters.recordSegment('error',details));
      p2p.addEventListener('onSegmentAbort',details => counters.recordSegment('aborted',details));
      p2p.addEventListener('onTrackerError',() => counters.networkError('tracker'));
      p2p.addEventListener('onPeerError',() => counters.networkError('peer'));
      p2p.addEventListener('onPeerConnectError',() => counters.networkError('peer'));
      p2p.addEventListener('onStreamRegistrationError',() => counters.networkError('registration'));
      p2p.bindShakaPlayer(player);
    },
    load: (url,time,mime) => player.load(url,time,mime),
    async destroy() {
      disposed = true;
      counters?.close();
      try {p2p?.destroy();} finally {p2p = undefined; await player.destroy();}
    },
    getP2PStats: () => p2p ? counters?.snapshot(true) : undefined,
    getVersion: () => shaka.Player.version,
    getStats: () => player.getStats(),
    getManifestType: () => player.getManifestType(),
    getAudioTracks: () => player.getAudioTracks(),
    getVideoTracks: () => player.getVideoTracks(),
    getTextTracks: () => player.getTextTracks(),
    selectAudioTrack: track => player.selectAudioTrack(track),
    selectVideoTrack: (track,clearBuffer,safeMargin) => player.selectVideoTrack(track,clearBuffer,safeMargin),
    selectTextTrack: track => player.selectTextTrack(track),
    addTextTrack: (uri, language, kind, mimeType, codec, label) => player.addTextTrackAsync(uri, language, kind, mimeType, codec, label),
    isAbrEnabled: () => player.getConfiguration().abr.enabled,
    setAbrEnabled: enabled => player.configure('abr.enabled',enabled),
    isLive: () => player.isLive(), seekRange: () => player.seekRange(),
    subscribe(notify) {
      const events = ['trackschanged','audiotrackschanged','adaptation','variantchanged','textchanged','abrstatuschanged'];
      const tracks = () => notify('tracks');
      const error = (event: Event) => notify('error',(event as CustomEvent<unknown>).detail);
      events.forEach(event => player.addEventListener(event,tracks));
      const manifest = () => notify('manifest');
      player.addEventListener('manifestupdated',manifest);
      player.addEventListener('error',error);
      const timer = config ? setInterval(() => notify('p2p'),1000) : undefined;
      return () => {if (timer !== undefined) clearInterval(timer);events.forEach(event=>player.removeEventListener(event,tracks));player.removeEventListener('error',error);player.removeEventListener('manifestupdated',manifest);};
    }
  };
  return new ShakaSource(video,port,emit);
}
