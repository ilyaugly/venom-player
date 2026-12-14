import {registerNativeComponent} from './component-lifecycle';
import type {PlaybackFeatureId} from '../playback/control-features';
const features:Record<string,PlaybackFeatureId>={quality:'quality',sound:'audio-tracks',speed:'playback-speed'};
export const nativeSettingFeature=(key:string):PlaybackFeatureId|undefined=>Object.prototype.hasOwnProperty.call(features,key)?features[key]:undefined;

/** Media settings live in ctrl; the skin-specific rows are disposable views.
 * Dynamic track updates write state even while no view is mounted. */
export function registerNativeSettingsRows(root:HTMLElement,panel:any){
  const target:HTMLElement=panel.dom.el;
  const updates=new Map<string,(items:any[],value:any,change:any)=>void>();
  for(const key of Object.keys(features)){
    const initial=panel.dom[key];if(!initial?.el?.parentNode)continue;
    const anchor=target.ownerDocument.createTextNode('');target.insertBefore(anchor,initial.el);
    initial.el.remove();panel.dom[key]={};
    let mounted=false;
    const remove=()=>{const row=panel.dom[key];if(row?.menu&&panel.activeSubMenu===row.menu)panel.showMenu();row?.el?.remove();panel.dom[key]={};};
    const render=()=>{
      remove();
      const ctrl=panel.ctrl;
      try{
        const row=panel._make(key,ctrl.ls[key].value,ctrl[key].value,ctrl.api[key],undefined,false);
        target.insertBefore(row.el,anchor);
        if(panel.activeSubMenu)row.head?.classList.add('hidden_1uh');
      }catch(error){remove();throw error;}
    };
    updates.set(key,(items,value,change)=>{
      const ctrl=panel.ctrl;
      ctrl.ls[key].value=items??[];ctrl.api[key]=null;ctrl[key].value=value;ctrl.api[key]=change;
      if(mounted)render();
    });
    registerNativeComponent(root,features[key],()=>{
      mounted=true;try{render();}catch(error){mounted=false;throw error;}
      return ()=>{mounted=false;remove();};
    });
  }
  return {has:(key:string)=>updates.has(key),update(key:string,items:any[],value:any,change:any){const update=updates.get(key);if(!update)return false;update(items,value,change);return true;}};
}
