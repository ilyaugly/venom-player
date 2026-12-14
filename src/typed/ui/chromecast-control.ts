import {registerNativeComponent,reserveNativeSlot} from './component-lifecycle';
import {browserControlEnabled,markBrowserControl} from '../browser/control-features';
/** Context-local Chromecast button. SDK access is deferred until the original callback. */
interface CastSDK {
  requestSession(success: (session: { loadMedia(request: unknown, success: (value: unknown) => void, failure: (error: {code: unknown}) => void): void }) => void, failure: (...args: unknown[]) => void): void;
  media: { MediaInfo: new (url: string, mime: string) => unknown; LoadRequest: new (media: unknown) => unknown; DEFAULT_MEDIA_RECEIVER_APP_ID: string };
  SessionRequest: new (appId: string) => unknown;
  ApiConfig: new (request: unknown, session: (...args: unknown[]) => void, receiver: (availability: unknown) => void) => unknown;
  ReceiverAvailability: { AVAILABLE: unknown };
  initialize(config: unknown, success: (...args: unknown[]) => void, failure: (...args: unknown[]) => void): void;
}
interface CastRender { tT: (...args: any[]) => any; If: unknown }
interface CastMount { wrapper:HTMLElement; Chromecast: unknown; mount(slot: unknown, element: Node): void }
export function createChromecastControl(platform: {lB: unknown}, reactive: (value: boolean) => {value: boolean;observe(listener:(value:boolean)=>unknown):()=>void}, render: CastRender, button: unknown, styles: {toTv: unknown}, reporting: {M1: (entry: Record<string, unknown>) => unknown}, getCast: () => CastSDK) {
  let requested=false;
  const available = reactive(false);
  function log(event: string, ...args: unknown[]) { return console.log.apply(console, ["[venom:cast] " + event].concat(args as string[])); }
  function logger(event: string) { return function (...args: unknown[]) { return log.apply(undefined, [event, ...args]); }; }
  function onAvailable(ok: boolean) {

    if (ok) {
      const request = new (getCast().SessionRequest)(getCast().media.DEFAULT_MEDIA_RECEIVER_APP_ID);
      const config = new (getCast().ApiConfig)(request, logger("session"), function (value) { available.value = value === getCast().ReceiverAvailability.AVAILABLE; });
      getCast().initialize(config, logger("initOk"), logger("initErr"));
    }
  }
  return function mountCast(layout: CastMount, url: string) {
    if (platform.lB || !layout.Chromecast) return;
    const anchor=reserveNativeSlot(layout,layout.Chromecast);if(!anchor)return;
    registerNativeComponent(layout.wrapper,"chromecast",()=>{
    let active=true;
    if (!requested) {
      requested=true;
      (window as Window & {__onGCastApiAvailable?: (ok: boolean) => void}).__onGCastApiAvailable = onAvailable;
      document.head.appendChild((0, render.tT)("script", {src: "https://www.gstatic.com/cv/js/sender/v1/cast_sender.js"}));
    }
    const node:HTMLElement=(0, render.tT)(button, {ref:(node:HTMLElement)=>markBrowserControl(node,"chromecast"),onClick: function () {
      if(!active||!browserControlEnabled(layout.wrapper,"chromecast"))return;
      const type = url.includes(".m3u8") ? "hls" : url.includes(".mpd") ? "dash" : "";
      getCast().requestSession(function (session) {
        if(!active||!browserControlEnabled(layout.wrapper,"chromecast")||layout.wrapper?.isConnected===false)return;
        const mime = url.includes("m3u8") ? "application/vnd.apple.mpegurl" : "";
        const media = new (getCast().media.MediaInfo)(url, mime);
        const request = new (getCast().media.LoadRequest)(media);
        session.loadMedia(request, function (value) { log("loadOk", value); (0, reporting.M1)({cat: "g-cast", hit: "loadOk", type}); }, function (error) { log("loadErr", error); (0, reporting.M1)({cat: "g-cast", hit: "loadErr", sub: error.code, type}); });
      }, logger("reqSessionErr"));
    }, class: styles.toTv}, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M1 18v3h3c0-1.7-1.34-3-3-3m0-4v2c2.76 0 5 2.2 5 5h2c0-3.87-3.13-7-7-7"/><path d="M1 10v2c4.97 0 9 4 9 9h2c0-6.08-4.93-11-11-11"/><path d="M21 3H3c-1.1 0-2 .9-2 2v3h2V5h18v14h-7v2h7c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2"/></svg>');
    const update=(visible:boolean)=>{if(active&&visible)anchor.parentNode?.insertBefore(node,anchor);else node.remove();};
    const off=available.observe(update);update(available.value);
    return ()=>{active=false;off();node.remove();};
    });
  };
}

