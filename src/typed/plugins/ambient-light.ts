/** Low-resolution, double-buffered ambient lighting, scoped to the current player. */
import type { Plugin } from './registry';
export const AMBIENT_STORAGE_KEY = 'venom.ambient-light.v1';
export type AmbientSettingInstaller = (host: AmbientHost, enabled: boolean, change: (enabled: boolean) => void) => (enabled: boolean, unavailable?: boolean) => void;
export interface AmbientHost { wrapper: HTMLElement; videoElement: HTMLVideoElement; cp: {settings: unknown}; config?: {ambientLight?: boolean}; isAds?: boolean; isPlayAllowed?: boolean; errorScreenActive?: boolean; on?(event:string, listener:()=>void):unknown; off?(event:string, listener:()=>void):unknown; }
export function ambientGeometry(width: number, height: number, economy = false) {
  const short = Math.max(1, Math.min(width, height));
  const blur = Math.max(32, Math.min(120, Math.round(short * .16)));
  const spread = Math.max(32, Math.min(144, Math.round(short * .18)));
  const sampleWidth = economy ? 12 : 32;
  return {blur, spread, padding: spread + blur * 2, sampleWidth, sampleHeight:Math.max(1,Math.min(sampleWidth,Math.round(sampleWidth*height/Math.max(1,width))))};
}
export function ambientProfile(cores?: number, memory?: number, reducedMotion = false) {
  const economy = (typeof cores === 'number' && cores > 0 && cores <= 4) || (typeof memory === 'number' && memory > 0 && memory <= 2);
  return {economy, interval: economy || reducedMotion ? 1800 : 1000, fade: reducedMotion ? 0 : economy ? 1000 : 720};
}
/** Reduce the glow on light surfaces; do not amplify saturation or brightness. */
export function ambientOpacity(background: string | undefined): number | undefined {
  if (!background) return undefined;
  const match = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/i.exec(background);
  if (!match || (match[4] !== undefined && Number(match[4]) < .95)) return undefined;
  const light = (.2126 * Number(match[1]) + .7152 * Number(match[2]) + .0722 * Number(match[3])) / 255;
  return Math.max(.12, .40 - light * .28);
}
const clips = (value:string) => /^(hidden|clip|scroll|auto)$/.test(value);
/** Escape the immediate clipping containers, without adding a global overlay to the document. */
export function ambientMount(surface: HTMLElement, style: (el: HTMLElement)=>Pick<CSSStyleDeclaration,'overflowX'|'overflowY'>): {parent:HTMLElement; anchor:HTMLElement}|undefined {
  let anchor=surface, parent=surface.parentElement;
  for(let i=0;parent && i<4;i++) {
    if(parent===surface.ownerDocument.body || parent===surface.ownerDocument.documentElement)return undefined;
    const css=style(parent);
    if(!clips(css.overflowX)&&!clips(css.overflowY))return {parent,anchor};
    anchor=parent;parent=parent.parentElement;
  }
  return undefined;
}
// Several players can share a host. Restore its inline styles only when the last layer leaves.
const mounts = new WeakMap<HTMLElement, {refs:number; restore:()=>void}>();
function retainParent(parent:HTMLElement, css:CSSStyleDeclaration):()=>void {
  let entry=mounts.get(parent);
  if(!entry){
    const oldPosition=parent.style.position,oldIsolation=parent.style.isolation;
    const setPosition=css.position==='static',setIsolation=css.isolation!=='isolate';
    if(setPosition)parent.style.position='relative';if(setIsolation)parent.style.isolation='isolate';
    entry={refs:0,restore:()=>{if(setPosition&&parent.style.position==='relative')parent.style.position=oldPosition;if(setIsolation&&parent.style.isolation==='isolate')parent.style.isolation=oldIsolation;}};
    mounts.set(parent,entry);
  }
  entry.refs++;
  return ()=>{if(--entry!.refs===0){entry!.restore();mounts.delete(parent);}};
}
interface AmbientBuffer { canvas:HTMLCanvasElement; ctx:CanvasRenderingContext2D; }
export function createAmbientLightPlugin(installSetting: AmbientSettingInstaller): Plugin<AmbientHost> {
  return {id:'ambient-light', setup(host, scope) {
    const video=host.videoElement, surface=host.wrapper, doc=video.ownerDocument, win=doc.defaultView;
    if(!win)return;
    const frameVideo=video as HTMLVideoElement & {requestVideoFrameCallback?:(cb:(now:number)=>void)=>number;cancelVideoFrameCallback?:(id:number)=>void};
    const nav=win.navigator as (Navigator & {deviceMemory?:number})|undefined;
    const motion=win.matchMedia?.('(prefers-reduced-motion: reduce)');
    const profile=()=>ambientProfile(nav?.hardwareConcurrency,nav?.deviceMemory,!!motion?.matches);
    let enabled=host.config?.ambientLight===true;
    try {const saved=win.localStorage.getItem(AMBIENT_STORAGE_KEY);if(saved!==null)enabled=saved==='1';}catch(_){}
    let closed=false, unavailable=false, checked=false, dirty=true, last=-Infinity, front=-1;
    let timer:number|undefined, frame:number|undefined, epoch=0;
    let layer:HTMLDivElement|undefined, field:HTMLDivElement|undefined, buffers:AmbientBuffer[]=[];
    let mount:{parent:HTMLElement;anchor:HTMLElement}|undefined, restoreParent:(()=>void)|undefined;
    let lastWidth=0,lastHeight=0;
    let updateSetting:(enabled:boolean,unavailable?:boolean)=>void=()=>{};
    const style=(el:HTMLElement)=>win.getComputedStyle(el);
    const shouldHide=()=>doc.hidden||!!doc.fullscreenElement||!!(doc as Document & {webkitFullscreenElement?:Element}).webkitFullscreenElement||!!(video as HTMLVideoElement & {webkitDisplayingFullscreen?:boolean}).webkitDisplayingFullscreen||doc.pictureInPictureElement===video||host.errorScreenActive||host.isAds||host.isPlayAllowed===false||video.seeking||video.readyState<2||!video.videoWidth||!video.videoHeight||!surface.isConnected||!surface.offsetWidth||!surface.offsetHeight;
    const cancel=()=>{epoch++;if(timer!==undefined){win.clearTimeout(timer);timer=undefined;}if(frame!==undefined){frameVideo.cancelVideoFrameCallback?.(frame);frame=undefined;}};
    const hide=()=>{if(layer)layer.style.display='none';front=-1;};
    const release=()=>{layer?.remove();for(const b of buffers){b.canvas.width=0;b.canvas.height=0;}layer=undefined;field=undefined;buffers=[];restoreParent?.();restoreParent=undefined;mount=undefined;front=-1;checked=false;};
    const fail=()=>{unavailable=true;cancel();release();updateSetting(enabled,true);};
    const prepare=()=>{
      const target=ambientMount(surface,style);
      if(!target){release();return false;}
      if(!mount||mount.parent!==target.parent||mount.anchor!==target.anchor){
        release();mount=target;
        restoreParent=retainParent(target.parent,style(target.parent));
        layer=doc.createElement('div');layer.setAttribute('aria-hidden','true');layer.className='venom-ambient-light';
        // Clip the blur far from the frame, and fade its outer perimeter before that clip.
        Object.assign(layer.style,{position:'absolute',pointerEvents:'none',zIndex:'-1',display:'none',margin:'0',padding:'0',border:'0',maxWidth:'none',maxHeight:'none',overflow:'hidden',maskImage:'radial-gradient(ellipse farthest-corner at center, #000 38%, rgba(0,0,0,.8) 56%, transparent 85%)',webkitMaskImage:'radial-gradient(ellipse farthest-corner at center, #000 38%, rgba(0,0,0,.8) 56%, transparent 85%)'});
        field=doc.createElement('div');field.className='venom-ambient-field';
        Object.assign(field.style,{position:'absolute',pointerEvents:'none',margin:'0',padding:'0',border:'0'});
        layer.appendChild(field);
        for(let i=0;i<2;i++){
          const canvas=doc.createElement('canvas');canvas.className='venom-ambient-buffer';canvas.setAttribute('aria-hidden','true');
          Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',maxWidth:'none',maxHeight:'none',pointerEvents:'none',opacity:'0',margin:'0',padding:'0',border:'0'});
          const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');
          buffers.push({canvas,ctx});field.appendChild(canvas);
        }
        target.parent.insertBefore(layer,target.anchor);
      }
      return true;
    };
    const paint=()=>{
      const width=surface.offsetWidth,height=surface.offsetHeight;
      const layoutDirty=dirty||!layer||width!==lastWidth||height!==lastHeight||!mount?.parent.isConnected;
      if(layoutDirty&&!prepare())return;
      if(!layer||!field||!mount)return;
      const settings=profile();
      if(layoutDirty){
        const bounds=surface.getBoundingClientRect(), parentBounds=mount.parent.getBoundingClientRect();
        const geometry=ambientGeometry(width,height,settings.economy);
        for(const b of buffers)if(b.canvas.width!==geometry.sampleWidth||b.canvas.height!==geometry.sampleHeight){b.canvas.width=geometry.sampleWidth;b.canvas.height=geometry.sampleHeight;front=-1;}
        const {spread,blur,padding}=geometry;
        const xScale=parentBounds.width/Math.max(1,mount.parent.offsetWidth)||1,yScale=parentBounds.height/Math.max(1,mount.parent.offsetHeight)||1;
        // Avoid extending the horizontal scroll area beyond the viewport.
        const viewport=doc.documentElement.clientWidth;
        const leftPad=viewport>0?Math.max(0,Math.min(padding,bounds.left/xScale)):padding;
        const rightPad=viewport>0?Math.max(0,Math.min(padding,(viewport-bounds.right)/xScale)):padding;
        let opacity=.40;
        for(let el:HTMLElement|null=mount.parent;el;el=el.parentElement){const value=ambientOpacity(style(el).backgroundColor);if(value!==undefined){opacity=value;break;}}
        Object.assign(layer.style,{left:`${(bounds.left-parentBounds.left)/xScale+mount.parent.scrollLeft-mount.parent.clientLeft-leftPad}px`,top:`${(bounds.top-parentBounds.top)/yScale+mount.parent.scrollTop-mount.parent.clientTop-padding}px`,width:`${width+leftPad+rightPad}px`,height:`${height+padding*2}px`,opacity:String(opacity)});
        Object.assign(field.style,{left:`${leftPad-spread}px`,top:`${padding-spread}px`,width:`${width+spread*2}px`,height:`${height+spread*2}px`,filter:`blur(${blur}px)`});
        lastWidth=width;lastHeight=height;
      }
      const next=front===0?1:0, b=buffers[next];
      // Draw only a tiny frame. The previous buffer stays opaque underneath the new one.
      b.ctx.clearRect(0,0,b.canvas.width,b.canvas.height);
      b.ctx.drawImage(video,0,0,b.canvas.width,b.canvas.height);
      if(!checked){b.ctx.getImageData(0,0,1,1);checked=true;}
      const fade=front!==-1&&!dirty?settings.fade:0;
      for(let i=0;i<buffers.length;i++){
        const css=buffers[i].canvas.style;css.transition='none';css.zIndex=i===next?'1':'0';css.opacity=i===next&&fade?'0':i===next||i===front?'1':'0';
      }
      layer.style.display='block';
      if(fade){void b.canvas.getBoundingClientRect();b.canvas.style.transition=`opacity ${fade}ms linear`;b.canvas.style.opacity='1';}
      front=next;dirty=false;
    };
    const active=()=>!closed&&enabled&&!unavailable;
    const schedule=()=>{
      if(!active()||shouldHide()||video.paused||video.ended||timer!==undefined||frame!==undefined)return;
      const generation=epoch;
      // No callback on every decoded frame: wait for the next sampling slot, then request one frame.
      timer=win.setTimeout(()=>{
        if(generation!==epoch)return;timer=undefined;
        if(!active())return;
        if(shouldHide()){hide();return;}
        if(video.paused||video.ended)return;
        if(typeof frameVideo.requestVideoFrameCallback==='function'&&typeof frameVideo.cancelVideoFrameCallback==='function'){
          frame=frameVideo.requestVideoFrameCallback(now=>{if(generation!==epoch)return;frame=undefined;tick(now);});
        }else tick(win.performance.now());
      },Math.max(0,profile().interval-(win.performance.now()-last)));
    };
    const tick=(now:number)=>{
      if(!active())return;
      if(shouldHide()){hide();return;}
      try{paint();last=now;}catch(_){fail();return;}
      schedule();
    };
    const refresh=()=>{dirty=true;cancel();tick(win.performance.now());};
    const reset=()=>{cancel();release();unavailable=false;last=-Infinity;dirty=true;updateSetting(enabled,false);tick(win.performance.now());};
    const suspend=()=>{cancel();hide();dirty=true;};
    const visibility=()=>{if(doc.hidden)suspend();else refresh();};
    const change=(value:boolean)=>{enabled=value;unavailable=false;try{win.localStorage.setItem(AMBIENT_STORAGE_KEY,value?'1':'0');}catch(_){}reset();};
    const events=['play','playing','pause','ended','seeked','seeking','loadeddata','resize','enterpictureinpicture','leavepictureinpicture','webkitbeginfullscreen','webkitendfullscreen'];
    const adEvents=['AdStarted','AdImpression','errorScreenShown'];const resumeEvents=['AdStopped','AdError','AdSkipped','playing','errorScreenHidden'];
    const Resize=(win as Window & {ResizeObserver?:typeof ResizeObserver}).ResizeObserver;
    let observer:ResizeObserver|undefined;
    const dispose=()=>{if(closed)return;closed=true;cancel();release();observer?.disconnect();motion?.removeEventListener?.('change',refresh);win.removeEventListener('resize',refresh);events.forEach(event=>video.removeEventListener(event,refresh));video.removeEventListener('loadstart',reset);video.removeEventListener('emptied',reset);doc.removeEventListener('visibilitychange',visibility);doc.removeEventListener('fullscreenchange',refresh);doc.removeEventListener('webkitfullscreenchange',refresh);if(host.on&&host.off){adEvents.forEach(event=>host.off!(event,suspend));resumeEvents.forEach(event=>host.off!(event,refresh));}(updateSetting as typeof updateSetting & {dispose?:()=>void}).dispose?.();};
    scope?.defer(dispose);
    try {
      updateSetting=installSetting(host,enabled,change);
      events.forEach(event=>video.addEventListener(event,refresh));
      video.addEventListener('loadstart',reset);video.addEventListener('emptied',reset);
      doc.addEventListener('visibilitychange',visibility);doc.addEventListener('fullscreenchange',refresh);doc.addEventListener('webkitfullscreenchange',refresh);
      if(host.on&&host.off){adEvents.forEach(event=>host.on!(event,suspend));resumeEvents.forEach(event=>host.on!(event,refresh));}
      observer=Resize?new Resize(refresh):undefined;observer?.observe(surface);
      motion?.addEventListener?.('change',refresh);win.addEventListener('resize',refresh);if(enabled)refresh();
    } catch(error){dispose();throw error;}
    return dispose;
  }};
}

/** Register the built-in feature with the existing context-local lifecycle. */
export interface AmbientFeatureHost extends AmbientHost { use: (() => void) }
export interface AmbientFeatureRegistry {
  use(plugin: Plugin<AmbientHost>): void;
  dispose(): unknown;
}
export function registerAmbientLight(host: AmbientFeatureHost, createRegistry: (host: AmbientFeatureHost) => AmbientFeatureRegistry, installSetting: AmbientSettingInstaller, warn: (message: string, error: unknown) => void = (message, error) => console.warn(message, error)): void {
  try {
    const registry = createRegistry(host);
    registry.use(createAmbientLightPlugin(installSetting));
    host.use = function () { registry.dispose(); };
  } catch (error) {
    warn('Ambient Light unavailable', error);
  }
}
