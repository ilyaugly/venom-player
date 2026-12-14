import {registerNativeComponent,reserveNativeSlot} from './component-lifecycle';
import type {Dropdown,ItemId} from './playlist-controls';
import {markPlaybackControl} from '../playback/control-features';
interface Layout {wrapper:HTMLElement;AudioTracks:unknown;mount(slot:unknown,node:Node):unknown}
interface Snapshot {items:ItemId[];selected:ItemId;change:(value:ItemId)=>void}
/** Dedicated audio slot owns only its current dropdown. Media settings API remains independent. */
export function createAudioDropdownLifecycle(layout:Layout,create:(snapshot:Snapshot,change:(value:ItemId)=>void)=>Dropdown,onMount:(dropdown:Dropdown|undefined)=>void){
  const anchor=reserveNativeSlot(layout,layout.AudioTracks);
  let snapshot:Snapshot|undefined, sync:()=>void=()=>{}, mark:(value:ItemId)=>void=()=>{};
  if(anchor)registerNativeComponent(layout.wrapper,'audio-tracks',()=>{
    let dropdown:Dropdown|undefined, generation=0, active=true;
    const remove=()=>{generation++;const previous=dropdown;dropdown=undefined;previous?.close();previous?.el.remove();onMount(undefined);};
    const render=()=>{
      remove();const current=snapshot;if(!current?.items.length)return;
      const token=generation;
      const node=create(current,value=>{if(active&&token===generation&&snapshot===current)current.change(value);});
      try{markPlaybackControl(node.el,'audio-tracks');anchor.parentNode?.insertBefore(node.el,anchor);dropdown=node;onMount(node);}catch(error){node.el.remove();throw error;}
    };
    sync=render;mark=value=>dropdown?.select(value,false);
    try{render();}catch(error){active=false;sync=()=>{};mark=()=>{};remove();throw error;}
    return ()=>{active=false;sync=()=>{};mark=()=>{};remove();};
  });
  return {update(items:ItemId[],selected:ItemId,change:(value:ItemId)=>void){snapshot={items:items.slice(),selected,change};sync();},select(value:ItemId){if(snapshot)snapshot.selected=value;mark(value);}};
}
