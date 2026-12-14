import {registerNativeComponent,reserveNativeSlot} from './component-lifecycle';
import type {ReactiveValue} from '../state/reactive-value';

type Cleanup=()=>void;
/** Reuse the original skin's layout and factory without consuming its slot twice. */
function nativeMount(layout:any,slot:any,id:string,create:(skin:any,active:()=>boolean)=>Cleanup):Cleanup {
  const anchor=reserveNativeSlot(layout,slot);
  return registerNativeComponent(layout.wrapper,id,()=>{
    const nodes:HTMLElement[]=[];let active=true,cleanup:Cleanup|undefined;
    const skin=Object.create(layout);
    Object.defineProperty(skin,'mount',{value:(target:unknown,node:HTMLElement)=>{
      if(target!==slot||!anchor?.parentNode)return;
      anchor.parentNode.insertBefore(node,anchor);nodes.push(node);return node;
    }});
    const dispose=()=>{active=false;try{cleanup?.();}finally{for(const node of nodes.reverse())node.remove();}};
    try{cleanup=create(skin,()=>active);}catch(error){dispose();throw error;}
    return dispose;
  });
}

/** Media volume and preferences survive the removal of the skin's volume control. */
export function createVolumeLifecycle(layout:any,Volume:new (...args:any[])=>any,toggle:()=>unknown,change:(value:number)=>unknown,wheel:(delta:number)=>unknown,settings:any,visibility:(node:HTMLElement,visible:boolean)=>void){
  let current:any,muted:boolean|undefined,volume:number|undefined,visible=true;
  let binder:((instance:any)=>Cleanup)|undefined,binding:Cleanup|undefined;
  const facade={
    get button(){return current?.button;},get slider(){return current?.slider;},
    update(nextMuted:boolean,nextVolume:number){settings.setVolume(nextVolume);if(nextMuted!==muted)settings.set('.muted',nextMuted);muted=nextMuted;volume=nextVolume;current?.update(muted,volume);},
    setVisible(value:boolean){visible=value;if(current?.button)visibility(current.button,value);},
    bindMount(callback:(instance:any)=>Cleanup){binding?.();binder=callback;binding=current?binder(current):undefined;return ()=>{binding?.();binding=undefined;binder=undefined;};},
    destroy(){unregister();}
  };
  const unregister=nativeMount(layout,layout.Sound,'volume',(skin,active)=>{
    const cleanup=()=>{const old=current;current=undefined;try{binding?.();}finally{binding=undefined;old?.destroy?.();}};
    try{
      current=new Volume(skin,()=>{if(active())toggle();},(value:number)=>{if(active())change(value);},(delta:number)=>{if(active())wheel(delta);},false);
      if(muted!==undefined&&volume!==undefined)current.update(muted,volume);
      if(!visible)visibility(current.button,false);
      if(binder)binding=binder(current);
    }catch(error){cleanup();throw error;}
    return cleanup;
  });
  return facade;
}

interface Section {start:number;end:number;skip?:unknown;type?:string;title?:string}
/** The section tracker and last media state belong to the controller, not the timeline view. */
export function createTimelineLifecycle(layout:any,Timeline:new (...args:any[])=>any,BufferDisplay:new (...args:any[])=>any,change:(value:number)=>unknown,sections:Section[]|undefined,emit:(name:string)=>unknown,playing:{value:boolean},createReactiveValue:()=>ReactiveValue<Section|undefined>){
  let current:any,buffer:any,time:number|undefined,duration:number|undefined,ranges:Array<[number,number]>|undefined,visible=true,generation=0;
  const section$=createReactiveValue();
  section$.subscribe(next=>{if(next?.skip&&duration!==undefined&&duration-next.end<2)emit('endedSoon');});
  const updateSection=()=>{
    if(time===undefined||(!layout.Play?.ruclassic&&!playing.value))return;
    const now=time,next=(sections||[]).find(s=>s.start<=now&&now<s.end-(layout.Play?.ruclassic?0:2));
    if(section$.value===next)return;
    section$.value=next;
  };
  const timeline={
    section$,get el(){return current?.el;},get generation(){return generation;},
    get time(){return time;},set time(value:number|undefined){time=value;if(value!==undefined){if(current)current.time=value;updateSection();}},
    get duration(){return duration;},set duration(value:number|undefined){duration=value;if(current&&value!==undefined)current.duration=value;},
    show(){visible=true;current?.show();},hide(){visible=false;current?.hide();},
    update(value:number){current?.update(value);},showOverlay(){current?.showOverlay();},hideOverlay(){current?.hideOverlay();},updateOverlay(value:number){current?.updateOverlay(value);},
    cancelSeek(){current?.cancelSeek?.();},destroy(){unregister();section$.dispose();}
  };
  const buffered={update(value:Array<[number,number]>){ranges=value?.map(range=>[range[0],range[1]]);if(ranges)buffer?.update(ranges);}};
  const unregister=nativeMount(layout,layout.Timeline,'timeline',(skin,active)=>{
    generation++;
    const cleanup=()=>{generation++;const old=current;current=undefined;buffer=undefined;old?.destroy();};
    try{
      // Section notifications are emitted only by the stable tracker above.
      current=new Timeline(skin,(value:number)=>{if(active())change(value);},sections,()=>{},playing);
      buffer=new BufferDisplay(current.progress);
      if(duration!==undefined)current.duration=duration;
      if(time!==undefined)current.time=time;
      if(ranges)buffer.update(ranges);
      if(!visible)current.hide();
    }catch(error){cleanup();throw error;}
    return cleanup;
  });
  return {timeline,buffered};
}
