/** Native browser controls: availability is local to each player, not the document. */
export const BROWSER_FEATURE_IDS = ['fullscreen','picture-in-picture','chromecast','hotkeys','context-menu','diagnostics','notifications','share'] as const;
export type BrowserFeatureId = typeof BROWSER_FEATURE_IDS[number];
const attribute=(id:BrowserFeatureId)=>'data-vp-disable-'+id;
export function browserControlEnabled(root:Pick<HTMLElement,'hasAttribute'>|null|undefined,id:BrowserFeatureId):boolean {return !root?.hasAttribute(attribute(id));}
export function markBrowserControl<T extends HTMLElement>(node:T,id:BrowserFeatureId):T {node.setAttribute('data-vp-browser-control',id);return node;}
interface Modal {hide():unknown;el?:HTMLElement}
interface BrowserHost {wrapper:HTMLElement;cp:{settings?:unknown;fullscreen?:{button?:HTMLElement};share?:Modal & {button?:HTMLElement};pip?:{}};ui?:{contextMenu?:Modal & {technicalInfo?:Modal;keyboardInfo?:Modal};radialMenu?:Modal;_clearPrevNote?:()=>void;actionNotifier?:{visible$?:{value:boolean}}}}
export function bindBrowserControlGuard(root:HTMLElement):()=>void {
 const events=['click','dblclick','pointerdown','mousedown','touchstart','keydown'] as const;
 const guard=(event:Event)=>{const marker=(event.target as Element|null)?.closest?.('[data-vp-browser-control]');const id=marker?.getAttribute('data-vp-browser-control') as BrowserFeatureId;if(BROWSER_FEATURE_IDS.includes(id)&&!browserControlEnabled(root,id)){event.preventDefault();event.stopImmediatePropagation();}};
 for(const name of events)root.addEventListener(name,guard,{capture:true,passive:false});
 return ()=>{for(const name of events)root.removeEventListener(name,guard,true);};
}
export function setBrowserControl(host:BrowserHost,id:BrowserFeatureId,enabled:boolean):void {
 const root=host.wrapper,ui=host.ui,cp=host.cp;
 if(browserControlEnabled(root,id)===enabled)return;
 if(enabled){root.removeAttribute(attribute(id));return;}
 root.setAttribute(attribute(id),'');
 switch(id){
  case 'context-menu':ui?.contextMenu?.hide();ui?.radialMenu?.hide();ui?.contextMenu?.keyboardInfo?.hide();ui?.contextMenu?.technicalInfo?.hide();break;
  case 'diagnostics':ui?.contextMenu?.technicalInfo?.hide();break;
  case 'hotkeys':ui?.contextMenu?.keyboardInfo?.hide();break;
  case 'share':cp.share?.hide();break;
  case 'notifications':ui?._clearPrevNote?.();if(ui?.actionNotifier?.visible$)ui.actionNotifier.visible$.value=false;break;
 }
 const active=root.ownerDocument.activeElement as HTMLElement|null;
 if(active?.closest(`[data-vp-browser-control="${id}"]`))active.blur();
}
