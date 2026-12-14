/** Native control availability is independent of the media engine and public API. */
export const PLAYBACK_FEATURE_IDS = ['volume','timeline','quality','audio-tracks','playback-speed'] as const;
export type PlaybackFeatureId = typeof PLAYBACK_FEATURE_IDS[number];
const attribute = (id:PlaybackFeatureId) => 'data-vp-disable-'+id;
export function playbackControlEnabled(root:HTMLElement,id:PlaybackFeatureId):boolean {return !root.hasAttribute(attribute(id));}
export function markPlaybackControl<T extends HTMLElement>(node:T,id:PlaybackFeatureId):T {
  node.setAttribute('data-vp-playback-control',id);return node;
}
interface NativePanel {dom?:Record<string,any>;activeSubMenu?:HTMLElement;showMenu?():void;_soundDD?:{close():unknown}}
interface PlaybackControlHost {wrapper:HTMLElement;cp:{settings:unknown;timeLine?:{cancelSeek?():void};sound?:{slider?:{cancelDrag?():void}}};ui?:{radialMenu?:{hide():unknown}}}
const menuKey:Partial<Record<PlaybackFeatureId,string>>={quality:'quality','audio-tracks':'sound','playback-speed':'speed'};
const inputEvents=['click','dblclick','pointerdown','mousedown','touchstart','wheel','keydown'] as const;
/** Install once per native core. Hidden controls cannot receive stale synthetic UI actions. */
export function bindPlaybackControlGuard(root:HTMLElement):()=>void {
  const guard=(event:Event)=>{
    const target=event.target as Element|null;
    const marker=target?.closest?.('[data-vp-playback-control]');
    const id=marker?.getAttribute('data-vp-playback-control') as PlaybackFeatureId|undefined;
    if(id&&PLAYBACK_FEATURE_IDS.includes(id)&&!playbackControlEnabled(root,id)){
      event.preventDefault();event.stopImmediatePropagation();
    }
  };
  for(const name of inputEvents)root.addEventListener(name,guard,{capture:true,passive:false});
  return ()=>{for(const name of inputEvents)root.removeEventListener(name,guard,true);};
}
export function setPlaybackControl(host:PlaybackControlHost,id:PlaybackFeatureId,enabled:boolean):void {
  const root=host.wrapper;
  if(playbackControlEnabled(root,id)===enabled)return;
  if(enabled){root.removeAttribute(attribute(id));return;}
  root.setAttribute(attribute(id),'');
  const panel=host.cp.settings as NativePanel;
  const key=menuKey[id],row=key&&panel?.dom?.[key];
  if(row?.menu&&panel.activeSubMenu===row.menu)panel.showMenu?.();
  if(id==='audio-tracks')panel?._soundDD?.close();
  if(id==='quality'||id==='playback-speed')host.ui?.radialMenu?.hide();
  if(id==='timeline')host.cp.timeLine?.cancelSeek?.();
  if(id==='volume')host.cp.sound?.slider?.cancelDrag?.();
  const active=root.ownerDocument.activeElement as HTMLElement|null;
  if(active?.closest(`[data-vp-playback-control="${id}"]`))active.blur();
}
