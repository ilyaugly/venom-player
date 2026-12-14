/** Runtime gates for native skin components; no global player state. */
export const PLAYLIST_FEATURE_IDS = ['playlist-search','episode-navigation','skip-intro','auto-next','playlist'] as const;
export type PlaylistFeatureId = typeof PLAYLIST_FEATURE_IDS[number];
const revisions = new WeakMap<HTMLElement,Partial<Record<PlaylistFeatureId,number>>>();
const attr=(id:PlaylistFeatureId)=>'data-vp-disable-'+id;
export function playlistFeatureEnabled(root:HTMLElement,id:PlaylistFeatureId):boolean { return !root.hasAttribute(attr(id)); }
export function playlistFeatureRevision(root:HTMLElement,id:PlaylistFeatureId):number {return revisions.get(root)?.[id]||0;}
export function setPlaylistFeature(root:HTMLElement,id:PlaylistFeatureId,enabled:boolean):void {
  if(playlistFeatureEnabled(root,id)===enabled)return;
  let values=revisions.get(root);if(!values){values={};revisions.set(root,values);}values[id]=(values[id]||0)+1;
  if(enabled)root.removeAttribute(attr(id));else root.setAttribute(attr(id),'');
  if(!enabled&&id==='playlist-search')for(const input of Array.from(root.querySelectorAll<HTMLInputElement>('.vp-search input'))){if(input.value){input.value='';input.dispatchEvent(new Event('input',{bubbles:false}));}if(input===root.ownerDocument.activeElement)input.blur();}
  root.dispatchEvent(new CustomEvent('vp-playlist-feature',{detail:{id,enabled}}));
}
export function guardedAutoNext(root:HTMLElement,action:()=>void):()=>void {
  const revision=playlistFeatureRevision(root,'auto-next');let called=false;
  return ()=>{if(called||!playlistFeatureEnabled(root,'auto-next')||revision!==playlistFeatureRevision(root,'auto-next'))return;called=true;action();};
}
