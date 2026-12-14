import {registerNativeComponent,reserveNativeSlot} from './component-lifecycle';

/** A stable modal identity delegates to the currently mounted skin controller.
 * Playlist data and adjacency remain available when the visual selector is off. */
export function createPlaylistLifecycle(layout:any,selection:any,create:(layout:any,selection:any)=>any,PlaylistModel:new (selection:any)=>any){
  const model=selection.seasons?new PlaylistModel(selection):undefined;
  const anchors=new Map<unknown,Text>();
  for(const slot of [layout.Playlist,layout.PlaylistBtn]){
    const anchor=reserveNativeSlot(layout,slot);if(anchor)anchors.set(slot,anchor);
  }
  let current:any,first=true;
  const facade:any={hide:()=>current?.hide()??false,getNextPrevEpisodes:(episode:any)=>model?.getNextPrevEpisodes(episode)??[]};
  for(const key of ['el','dropdown','seasonCtrl','episodeCtrl'])Object.defineProperty(facade,key,{get:()=>current?.[key]});
  for(const key of ['show','slide'])Object.defineProperty(facade,key,{get:()=>{const instance=current;return instance?.[key]&&((...args:any[])=>{if(current===instance)return instance[key](...args);});}});
  registerNativeComponent(layout.wrapper,'playlist',()=>{
    let active=true;const nodes:HTMLElement[]=[];
    const skin=Object.create(layout);
    Object.defineProperty(skin,'mount',{value:(slot:unknown,node:HTMLElement)=>{
      const anchor=anchors.get(slot);if(!anchor?.parentNode)return;
      anchor.parentNode.insertBefore(node,anchor);nodes.push(node);return node;
    }});
    const dispose=()=>{
      active=false;const old=current;current=undefined;
      try{old?.hide();}finally{
        try{old?.dispose?.();}finally{for(const node of nodes.reverse())node.remove();}
      }
    };
    try{
      current=create(skin,{...selection,open:first&&selection.open,changeEpisode:(episode:any)=>{if(active)return selection.changeEpisode(episode);}});
      first=false;
      if(current)current.beforeShow=()=>{if(active)return facade.beforeShow?.();};
      for(const node of nodes)node.setAttribute('data-vp-playlist-component','');
    }catch(error){dispose();throw error;}
    return dispose;
  });
  return facade;
}
