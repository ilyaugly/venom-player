/** Compatibility exports for caption model tests and existing integrations. */
export * from '../plugins/caption-model';
import {CAPTION_STYLE_KEY,normalizeCaptionStyle} from '../plugins/caption-model';
import {installCaptionRenderer} from '../plugins/caption-renderer';
import {installCaptionSettings} from './caption-settings';
export function installCaptionStyle(wrapper:HTMLElement,video:HTMLVideoElement,panel:any,theme?:unknown,own?:(cleanup:()=>void)=>void):()=>void {
  if(!wrapper?.ownerDocument||!video?.textTracks||!panel?._make)return ()=>{};
  const doc=wrapper.ownerDocument;let prefs=normalizeCaptionStyle(null);
  try{prefs=normalizeCaptionStyle(JSON.parse(doc.defaultView!.localStorage.getItem(CAPTION_STYLE_KEY)||'null'));}catch(_){}
  const cleanups:(()=>void)[]=[];const defer=(fn:()=>void)=>cleanups.push(fn);
  const dispose=()=>{const errors:unknown[]=[];while(cleanups.length)try{cleanups.pop()!();}catch(e){errors.push(e);}if(errors.length)throw Object.assign(Error('Caption cleanup failed'),{errors});};
  own?.(dispose);
  try{const apply=installCaptionRenderer(wrapper,video,prefs,defer);installCaptionSettings(panel,doc,theme,prefs,apply,defer);return dispose;}catch(error){dispose();throw error;}
}
