import {registerNativeComponent,reserveNativeSlot} from './component-lifecycle';

/** Stable preview/modal identity; the native skin owns the actual menu position. */
export function createContextMenuLifecycle(host:any,Menu:any,about:unknown,read:()=>any){
  const layout=host.layout,root:HTMLElement=host.wrapper;
  const anchor=reserveNativeSlot(layout,layout.ContextMenu);
  let current:any;
  const facade:any={show:(event:Event)=>current?.show(event),hide:()=>current?.hide()??false};
  Object.defineProperty(facade,'el',{get:()=>current?.el});
  for(const key of ['technicalInfo','keyboardInfo']){
    const panel={show:()=>current?.[key]?.show(),hide:()=>current?.[key]?.hide()??false};
    Object.defineProperty(panel,'el',{get:()=>current?.[key]?.el});
    Object.defineProperty(facade,key,{get:()=>current?.[key]??panel});
  }
  host.modals.add(facade,true);
  for(const key of ['technicalInfo','keyboardInfo']){
    const panel={hide:()=>current?.[key]?.hide()??false};
    Object.defineProperty(panel,'el',{get:()=>current?.[key]?.el});
    host.modals.add(panel,true);
  }
  registerNativeComponent(root,'context-menu',()=>{
    const skin=Object.create(layout);
    Object.defineProperty(skin,'mount',{value:(_slot:unknown,node:HTMLElement)=>anchor?.parentNode?.insertBefore(node,anchor)});
    let active=true;
    const show=(event:MouseEvent)=>{
      if(!active)return;
      if(host.player.errorScreenActive){event.preventDefault();return;}
      if(root.classList.contains('vp-theme-ruclassic'))host.modals.hide();
      else{current?.technicalInfo?.hide();current?.keyboardInfo?.hide();}
      current?.show(event);
    };
    const cleanup=()=>{active=false;root.removeEventListener('contextmenu',show);const old=current;current=undefined;old?.destroy();};
    try{
      current=new Menu(skin,host.player.communication,about,{wrapper:root,read,beforeShow:()=>host.modals.hide(),active:()=>active});
      root.addEventListener('contextmenu',show);
    }catch(error){cleanup();throw error;}
    return cleanup;
  });
  return facade;
}

export {registerHotkeyListener} from './hotkey-lifecycle';
