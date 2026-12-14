import {registerNativeComponent,reserveNativeSlot} from './component-lifecycle';

/** Notification resources are owned by the feature instead of the player finalizer. */
export function registerNotificationLifecycle(host:any,Tap:any,Notifier:any,allowTap:boolean,allowNotifier:boolean,playVisible:{value:boolean}){
  const layout=host.layout,root=layout.wrapper;
  const tapAnchor=allowTap?reserveNativeSlot(layout,layout.TapAnimation):undefined;
  const noteAnchor=allowNotifier?reserveNativeSlot(layout,layout.ActionNotifier):undefined;
  registerNativeComponent(root,'notifications',()=>{
    const skin=Object.create(layout),nodes:Node[]=[];let active=true,off:(()=>void)|undefined;
    Object.defineProperty(skin,'mount',{value:(slot:unknown,node:Node)=>{const anchor=slot===layout.TapAnimation?tapAnchor:slot===layout.ActionNotifier?noteAnchor:undefined;nodes.push(node);anchor?.parentNode?.insertBefore(node,anchor);return node;}});
    const cleanup=()=>{active=false;host._clearPrevNote?.();host._clearPrevNote=undefined;off?.();host.actionNotifier?.destroy();host.actionNotifier=undefined;host.tapAnimation=undefined;playVisible.value=true;for(const node of nodes)node.parentNode?.removeChild(node);};
    try{
      if(tapAnchor){const tap=new Tap(skin);host.tapAnimation={play:(side:unknown)=>{if(active)tap.play(side);}};}
      if(noteAnchor){const notifier=new Notifier(skin);host.actionNotifier=notifier;if(layout.PlayBig?.center)off=notifier.visible$.observe((value:boolean)=>{playVisible.value=!value;});}
    }catch(error){cleanup();throw error;}
    return cleanup;
  });
}
