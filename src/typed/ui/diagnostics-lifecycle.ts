import {registerNativeComponent} from './component-lifecycle';
import {TechnicalInfoPanel,type InfoRow} from './technical-info';
/** The optional diagnostic menu owns its panel, row and cleanup; keyboard help is separate. */
export function mountDiagnostics(host:{technicalInfo?:TechnicalInfoPanel}, info:{wrapper:HTMLElement;read:()=>InfoRow[];beforeShow:()=>void}, anchor:Text, active:()=>boolean, hide:()=>unknown, chrome:{menu:string;header:string;body:string;close:(action:()=>void)=>HTMLElement}, hiddenClass:string, renderRow:(action:()=>void)=>HTMLElement):()=>void {
  return registerNativeComponent(info.wrapper,'diagnostics',()=>{
    let panel:TechnicalInfoPanel|undefined,row:HTMLElement|undefined,enabled=true;
    const cleanup=()=>{enabled=false;row?.remove();panel?.destroy();if(host.technicalInfo===panel)host.technicalInfo=undefined;};
    try{
      panel=new TechnicalInfoPanel(info.wrapper,info.read,hiddenClass,{...chrome,close:action=>chrome.close(action) as HTMLButtonElement});
      host.technicalInfo=panel;
      row=renderRow(()=>{if(!active()||!enabled)return;hide();info.beforeShow();panel?.show();});
      anchor.parentNode?.insertBefore(row,anchor);
    }catch(error){cleanup();throw error;}
    return cleanup;
  });
}
