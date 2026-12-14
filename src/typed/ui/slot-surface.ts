import {normalizeTheme} from '../themes/theme-selection';
import {bindUISurface,type UIContribution,type UISlot,type UISurface,type UIMount} from './slot-manager';
import {registerSettingRow} from './settings-contributions';
const groupNames:Partial<Record<UISlot,string>>={'controls.start':'BottomLeft','controls.end':'BottomRight','top.start':'TopLeft','top.end':'TopRight','aboveControls':'CenterRight'};
interface Layout { getMounted(name:string): HTMLElement|undefined }
/** No selector heuristics: use the same mounted layout groups as the skin. */
export function createUISurface(wrapper:HTMLElement,layout:Layout,panel:any,theme:string): UISurface {
  return {mount(contribution:UIContribution,before?:HTMLElement):UIMount|undefined {
    const {id,slot}=contribution,doc=wrapper.ownerDocument;
    const group=groupNames[slot];
    const target=slot==='overlay'?wrapper:slot==='settings'?panel?.dom?.el:group?layout.getMounted?.(group):undefined;
    if(!target||!wrapper.contains(target))return undefined;
    const cleanups:(()=>void)[]=[];let closed=false;
    const defer=(fn:()=>void)=>{if(typeof fn!=='function')throw TypeError('Invalid UI cleanup');if(closed)fn();else cleanups.push(fn);};
    const dispose=()=>{if(closed)return;closed=true;const errors:unknown[]=[];while(cleanups.length)try{cleanups.pop()!();}catch(error){errors.push(error);}if(errors.length)throw Object.assign(Error('UI cleanup failed: '+id),{errors});};
    try{
      const node=contribution.render({document:doc,theme:normalizeTheme(theme),slot,defer});
      if(!node||node.nodeType!==1||node.ownerDocument!==doc||node.parentNode)throw TypeError('UI render must return a new detached element from the player document');
      node.setAttribute('data-vp-ui-component',id);defer(()=>node.remove());
      if(slot==='settings'){
        const key='plugin:'+id;
        if(panel.dom[key])throw Error('Duplicate settings key: '+key);
        const row=panel._make(key,{show:()=>panel.showSubMenu(row.menu)},'',undefined,contribution.title);
        delete panel.dom[key];
        row.el.appendChild(panel.makeSubMenu(row,key,[],null,()=>{},(v:string)=>v,contribution.title));
        row.list.hidden=true;row.menu.appendChild(node);
        row.menu.addEventListener('wheel',(event:Event)=>event.stopPropagation(),{passive:true});
        row.menu.addEventListener('touchmove',(event:Event)=>event.stopPropagation(),{passive:true});
        row.head.tabIndex=0;row.head.setAttribute('role','button');row.head.addEventListener('keydown',(event:KeyboardEvent)=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();row.head.click();}});
        defer(registerSettingRow(panel,key,row,before));
        return {element:row.el,dispose};
      }
      target.insertBefore(node,before?.parentNode===target?before:null);
      return {element:node,dispose};
    }catch(error){try{dispose();}catch(cleanupError){console.error(cleanupError);}throw error;}
  }};
}
export function attachPlayerUISurface(core:object,wrapper:HTMLElement,layout:Layout,panel:any,theme:string):()=>void {
  return bindUISurface(core,createUISurface(wrapper,layout,panel,theme));
}
