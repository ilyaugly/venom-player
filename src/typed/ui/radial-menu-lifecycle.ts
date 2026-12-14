import {registerNativeComponent,reserveNativeSlot} from './component-lifecycle';

/** TV's radial UI shares the existing context-menu feature gate. Keep its stream
 * choices and current rate outside the disposable menu instance. */
export function createRadialMenuLifecycle(host:any,Menu:any,initial:any,rewind:any,live:boolean,reactive:(value:boolean)=>any){
  const layout=host.layout,root=layout.wrapper,anchor=reserveNativeSlot(layout,layout.RadialMenu);
  let current:any,options=initial,quality:unknown[]|undefined;
  const facade:any={get el(){return current?.el;},get hidden(){return current?current.hidden:false;},hide:()=>current?.hide()??false,show:(event:Event)=>current?.show(event),makeQuality(value:any){options=value;quality=undefined;current?.makeQuality(value);},updateQuality(...value:unknown[]){quality=value;current?.updateQuality(...value);},updateRate(value:number){current?.updateRate(value);}};
  host.modals.add(facade,true);
  registerNativeComponent(root,'context-menu',()=>{
    const skin=Object.create(layout),registrations:(()=>void)[]=[];let active=true,offPlaying:(()=>void)|undefined,node:HTMLElement|undefined;
    const playing=reactive(host.playing$.value);
    Object.defineProperty(skin,'RadialMenu',{get:()=>layout.RadialMenu,set:(value:HTMLElement)=>{node=value;anchor?.parentNode?.insertBefore(value,anchor);}});
    const rate=()=>current?.updateRate(host.player.videoElement.playbackRate);
    const cleanup=()=>{active=false;host.player.off('ratechange',rate);offPlaying?.();playing.dispose();for(const dispose of registrations.reverse())dispose();if(node){node.onmousemove=null;node.remove();}current=undefined;};
    try{
      current=new Menu(skin,options,()=>{if(active)host.player.playPause('radial');},playing,rewind,(value:number)=>{if(active)host.player.shift(value);},(value:number)=>{if(active)host.player.videoElement.playbackRate=value;},host.player.communication.requestReport&&(()=>{if(active)host.player.communication.requestReport();}),live,registrations);
      if(quality)current.updateQuality(...quality);
      offPlaying=host.playing$.observe((value:boolean)=>{playing.value=value;});host.player.on('ratechange',rate);rate();
    }catch(error){cleanup();throw error;}
    return cleanup;
  });
  return facade;
}
