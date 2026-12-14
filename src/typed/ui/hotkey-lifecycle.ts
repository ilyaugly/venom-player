import {registerNativeComponent} from './component-lifecycle';

/** The document listener belongs to the feature, not the player lifetime. */
export function registerHotkeyListener(root:HTMLElement,doc:Document,listener:(event:KeyboardEvent)=>void){
  return registerNativeComponent(root,'hotkeys',()=>{
    let active=true;
    const handle=(event:KeyboardEvent)=>{if(active)listener(event);};
    doc.addEventListener('keydown',handle);
    return ()=>{active=false;doc.removeEventListener('keydown',handle);};
  });
}
