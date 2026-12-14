import {playlistFeatureEnabled} from './feature-gate';
import {registerNativeComponent,reserveNativeSlot} from '../ui/component-lifecycle';
import type {ReactiveValue} from '../state/reactive-value';
interface Section {type:string;title?:string;end:number;skip?:boolean}
/** A new button and section subscription are created only while the feature is active. */
export function mountSkipSection(e:any,t:ReactiveValue<Section|undefined>,n:(end:number)=>void,i:any,g:any,R:any,Q:any,ke:any,it:any,r:any,b:any,Ae:any) {
  const root:HTMLElement=e.wrapper,anchor=reserveNativeSlot(e,e.SkipSection);
  if(!anchor)return;
  const ruclassic=!!e.Play?.ruclassic;
  registerNativeComponent(root,'skip-intro',()=>{
    const label=root.ownerDocument.createElement('span');
    const button:HTMLButtonElement=(0,g.tT)('button',{class:['vp-feature-skip',it.skip,ruclassic&&'vp-ruclassic-skip',(0,r.A)((0,r.A)({},it.tv,b.lB),it.up,i)],type:'button'},label,(0,g.tT)('span',{class:it.skipIcon},Ae.Kk.skip));
    let closed=false;
    const click=(event:MouseEvent)=>{
      if(ruclassic){event.stopPropagation();if(root.classList.contains('vp-error-lock'))return;}
      const section=t.value;if(closed||!playlistFeatureEnabled(root,'skip-intro')||!section?.skip)return;
      n(section.end);(0,R.M1)({cat:'skip',hit:'click',sub:section.type});
    };
    const update=(section:Section|undefined,automatic:boolean)=>{
      if(closed)return;
      if(!section?.skip){button.remove();return;}
      label.textContent=ke.Q.skip+' '+(ruclassic&&section.type==='intro'&&(!section.title||section.title==='Заставка')?'заставку':section.title||ke.Q[section.type]);
      if(!button.parentNode)anchor.parentNode?.insertBefore(button,anchor);
      if(automatic){(0,R.M1)({cat:'skip',hit:'show',sub:section.type});if(Q.A.skip.includes(section.type))n(section.end);}
    };
    button.addEventListener('click',click);
    const unsubscribe=t.observe(section=>update(section,true));
    try{update(t.value,false);}catch(error){unsubscribe();button.removeEventListener('click',click);button.remove();throw error;}
    return ()=>{closed=true;unsubscribe();button.removeEventListener('click',click);button.remove();};
  });
}
