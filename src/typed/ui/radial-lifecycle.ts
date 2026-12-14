import {registerNativeComponent,reserveNativeSlot} from './component-lifecycle';

/** A radial item uses its original skin factory and keeps an invisible position marker.
 * Refresh invalidates old callbacks even when the feature remains enabled. */
export function registerRadialControl(root:HTMLElement,id:string,anchor:Text,render:(active:()=>boolean)=>HTMLElement,clear:()=>void){
  let refresh:()=>void=()=>{};
  const unregister=registerNativeComponent(root,id,()=>{
    let node:HTMLElement|undefined,revision=0,mounted=true;
    const remove=()=>{revision++;node?.remove();node=undefined;clear();};
    const mount=()=>{
      remove();const token=revision;
      try{node=render(()=>mounted&&token===revision);anchor.parentNode?.insertBefore(node,anchor);}catch(error){remove();throw error;}
    };
    try{mount();}catch(error){mounted=false;throw error;}
    refresh=mount;
    return ()=>{mounted=false;refresh=()=>{};remove();};
  });
  return Object.assign(()=>refresh(),{dispose:unregister});
}

export {createRadialMenuLifecycle} from './radial-menu-lifecycle';
