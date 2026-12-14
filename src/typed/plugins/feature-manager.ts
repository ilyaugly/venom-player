/** Built-in features are configured on the public player, but mounted on its current core. */
import {PLAYLIST_FEATURE_IDS} from '../playlist/feature-gate';
import {PLAYBACK_FEATURE_IDS} from '../playback/control-features';
import {BROWSER_FEATURE_IDS} from '../browser/control-features';
import {AVAILABLE_OPTIONAL_FEATURES,OPTIONAL_FEATURES} from './optional-features';
export const FEATURE_IDS = ['subtitle-style','ambient-light',...PLAYLIST_FEATURE_IDS,...PLAYBACK_FEATURE_IDS,...BROWSER_FEATURE_IDS] as const;
export const BUILD_EXCLUDED_FEATURES: readonly string[] = [];
export type FeatureId = typeof FEATURE_IDS[number];
export type FeatureOptions = Partial<Record<FeatureId,boolean>>;
export interface FeatureStatus { id: FeatureId; enabled: boolean; state: 'disabled'|'pending'|'active'|'error' }
export interface FeatureRegistration { available():FeatureId[]; list(): FeatureStatus[]; enable(id:FeatureId):void; disable(id:FeatureId):void }
export interface FeatureSurface { mount(id:FeatureId):()=>void }
interface Entry { enabled:boolean; cleanup?:()=>void; failed:boolean; mounting:boolean }
export class FeatureManager implements FeatureRegistration {
  private entries=new Map<FeatureId,Entry>();
  private surface?:FeatureSurface;
  private closed=false;
  constructor(options:FeatureOptions={}, private readonly report:(error:unknown)=>void=console.error){
    for(const id of this.available())this.entries.set(id,{enabled:options?.[id]!==false,failed:false,mounting:false});
  }
  available():FeatureId[]{return FEATURE_IDS.filter(id=>!BUILD_EXCLUDED_FEATURES.includes(id)&&(!OPTIONAL_FEATURES.some(x=>x===id)||AVAILABLE_OPTIONAL_FEATURES.includes(id)));}
  private entry(id:FeatureId):Entry{const e=this.entries.get(id);if(!e)throw Error('Unknown feature: '+id);return e;}
  list():FeatureStatus[]{return Array.from(this.entries,([id,e])=>({id,enabled:e.enabled,state:!e.enabled?'disabled':e.cleanup?'active':e.failed?'error':'pending'}));}
  private disposeOne(cleanup:()=>void){try{cleanup();}catch(error){this.report(error);}}
  private mount(id:FeatureId,e:Entry){
    const surface=this.surface;if(this.closed||!surface||!e.enabled||e.cleanup||e.mounting)return;
    e.failed=false;e.mounting=true;
    try{const cleanup=surface.mount(id);if(typeof cleanup!=='function')throw TypeError('Feature mount must return cleanup');if(this.surface===surface&&!this.closed&&e.enabled)e.cleanup=cleanup;else this.disposeOne(cleanup);}
    catch(error){if(this.surface===surface&&e.enabled)e.failed=true;this.report(error);}
    finally{e.mounting=false;}
    if(this.surface!==surface)this.mount(id,e);
  }
  private unmount(e:Entry){const cleanup=e.cleanup;e.cleanup=undefined;e.failed=false;if(cleanup)this.disposeOne(cleanup);}
  enable(id:FeatureId){if(this.closed)throw Error('Feature manager is closed');const e=this.entry(id);e.enabled=true;this.mount(id,e);}
  disable(id:FeatureId){if(this.closed)throw Error('Feature manager is closed');const e=this.entry(id);e.enabled=false;this.unmount(e);}
  attach(surface:FeatureSurface){if(this.closed||this.surface===surface)return;this.detach();this.surface=surface;this.entries.forEach((e,id)=>this.mount(id,e));}
  detach(surface?:FeatureSurface){if(surface&&surface!==this.surface)return;this.surface=undefined;Array.from(this.entries.values()).reverse().forEach(e=>this.unmount(e));}
  dispose(){if(this.closed)return;this.closed=true;this.detach();this.entries.clear();}
}
interface Binding { manager?:FeatureManager; surface?:FeatureSurface }
const bindings=new WeakMap<object,Binding>();
function get(core:object):Binding{let b=bindings.get(core);if(!b){b={};bindings.set(core,b);}return b;}
export function bindFeatureManager(core:object,manager:FeatureManager):()=>void{
  const b=get(core);b.manager=manager;if(b.surface)manager.attach(b.surface);
  return ()=>{if(b.manager===manager){if(b.surface)manager.detach(b.surface);delete b.manager;}};
}
export function bindFeatureSurface(core:object,surface:FeatureSurface):()=>void{
  const b=get(core);b.surface=surface;b.manager?.attach(surface);
  return ()=>{if(b.surface===surface){b.manager?.detach(surface);delete b.surface;}};
}
