import {registerNativeComponent,reserveNativeSlot} from './component-lifecycle';

/** Retain the native slot positions and modal identity across feature toggles. */
export function createShareLifecycle(layout:any,Panel:any,options:unknown,communication:any,parentModal:any,visibility:(node:HTMLElement,visible:boolean)=>void){
  const panelAnchor=reserveNativeSlot(layout,layout.Share),buttonAnchor=reserveNativeSlot(layout,layout.ShareBtn);
  let current:any,visible=true;
  const facade:any={parentModal,hide:()=>current?.hide()??false,toggle:()=>current?.toggle(),setVisible(value:boolean){visible=value;if(current?.button)visibility(current.button,value);}};
  Object.defineProperties(facade,{el:{get:()=>current?.el},button:{get:()=>current?.button}});
  registerNativeComponent(layout.wrapper,'share',()=>{
    const skin=Object.create(layout),nodes:HTMLElement[]=[];let active=true;
    Object.defineProperty(skin,'mount',{value:(slot:unknown,node:HTMLElement)=>{const anchor=slot===layout.Share?panelAnchor:slot===layout.ShareBtn?buttonAnchor:undefined;nodes.push(node);anchor?.parentNode?.insertBefore(node,anchor);return node;}});
    const cleanup=()=>{active=false;const old=current;current=undefined;try{old?.hide();}finally{for(const node of nodes.reverse())node.remove();}};
    try{
      const guarded=Object.create(communication);
      guarded.copyUrl=(...args:any[])=>{if(active)return communication.copyUrl(...args);};
      current=new Panel(skin,options,guarded,()=>active);
      current.makeButton(skin);current.parentModal=parentModal;current.beforeShow=()=>facade.beforeShow?.();
      if(!visible&&current.button)visibility(current.button,false);
    }catch(error){cleanup();throw error;}
    return cleanup;
  });
  return facade;
}

