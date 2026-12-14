/** UI contributions live on the public player; mounts live on a particular core surface. */
export const UI_SLOTS = ['controls.start','controls.end','top.start','top.end','aboveControls','overlay','settings'] as const;
export type UISlot = typeof UI_SLOTS[number];
export interface UIMountContext { document: Document; theme: string; slot: UISlot; defer(cleanup:()=>void): void }
export interface UIContribution {
  id: string;
  slot: UISlot;
  order?: number;
  /** Required for settings pages. The skin supplies the entry and back navigation. */
  title?: string;
  render(context: UIMountContext): HTMLElement;
}
export interface UIContributionStatus { id: string; slot: UISlot; mounted: boolean }
export interface UIRegistration { register(contribution: UIContribution): ()=>void; list(): UIContributionStatus[] }
export interface UIMount { element: HTMLElement; dispose(): void }
export interface UISurface { mount(contribution: UIContribution, before?: HTMLElement): UIMount | undefined }
interface Entry { contribution: UIContribution; mount?: UIMount; mounting?: boolean }
export class UISlotManager implements UIRegistration {
  private entries = new Map<string,Entry>();
  private surface?: UISurface;
  private closed = false;
  constructor(private readonly report: (error:unknown)=>void = console.error) {}
  private sorted(): Entry[] { return Array.from(this.entries.values()).sort((a,b)=>(a.contribution.order??0)-(b.contribution.order??0)); }
  list(): UIContributionStatus[] { return this.sorted().map(e=>({id:e.contribution.id,slot:e.contribution.slot,mounted:!!e.mount})); }
  private mount(entry:Entry): void {
    const surface=this.surface;
    if (!surface || entry.mount || entry.mounting || this.entries.get(entry.contribution.id)!==entry) return;
    const sorted=this.sorted(), next=sorted.slice(sorted.indexOf(entry)+1).find(e=>e.contribution.slot===entry.contribution.slot && e.mount);
    entry.mounting=true;
    try {
      const mount=surface.mount(entry.contribution,next?.mount?.element);
      if(this.surface===surface && this.entries.get(entry.contribution.id)===entry) entry.mount=mount;
      else if(mount)try{mount.dispose();}catch(error){this.report(error);}
    } finally {entry.mounting=false;}
    if(this.surface!==surface) this.mount(entry);
  }
  register(contribution:UIContribution): ()=>void {
    if(this.closed) throw Error('UI registry is closed');
    if(!contribution || typeof contribution.id!=='string' || !/^[a-zA-Z0-9][a-zA-Z0-9._:-]*$/.test(contribution.id) || !UI_SLOTS.includes(contribution.slot) || typeof contribution.render!=='function' || (contribution.order!==undefined&&!Number.isFinite(contribution.order)) || (contribution.slot==='settings' && (typeof contribution.title!=='string'||!contribution.title.trim()))) throw TypeError('Invalid UI contribution');
    const item={...contribution}, id=item.id;
    if(this.entries.has(id)) throw Error('Duplicate UI contribution: '+id);
    const entry:Entry={contribution:item};this.entries.set(id,entry);
    try{this.mount(entry);}catch(error){if(this.entries.get(id)===entry)this.entries.delete(id);throw error;}
    return ()=>{if(this.entries.get(id)!==entry)return;this.entries.delete(id);this.unmount(entry);};
  }
  private unmount(entry:Entry): void { const mount=entry.mount;entry.mount=undefined;if(mount)try{mount.dispose();}catch(error){this.report(error);} }
  attach(surface:UISurface): void {
    if(this.closed || this.surface===surface)return;
    this.detach();this.surface=surface;
    for(const entry of this.sorted())try{this.mount(entry);}catch(error){this.report(error);}
  }
  detach(surface?:UISurface): void {
    if(surface&&this.surface!==surface)return;
    this.surface=undefined;this.sorted().reverse().forEach(e=>this.unmount(e));
  }
  dispose(): void {if(this.closed)return;this.closed=true;this.detach();this.entries.clear();}
}
interface CoreBinding { manager?: UISlotManager; surface?: UISurface }
const bindings=new WeakMap<object,CoreBinding>();
function binding(core:object): CoreBinding {let b=bindings.get(core);if(!b){b={};bindings.set(core,b);}return b;}
/** Either side can arrive first: public facade or asynchronously created controls. */
export function bindUIManager(core:object,manager:UISlotManager): ()=>void {
  const b=binding(core);b.manager=manager;if(b.surface)manager.attach(b.surface);
  return ()=>{if(b.manager===manager){if(b.surface)manager.detach(b.surface);delete b.manager;}};
}
export function bindUISurface(core:object,surface:UISurface): ()=>void {
  const b=binding(core);b.surface=surface;b.manager?.attach(surface);
  return ()=>{if(b.surface===surface){b.manager?.detach(surface);delete b.surface;}};
}
