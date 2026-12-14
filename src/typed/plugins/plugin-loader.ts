import type {Plugin} from './registry';
/** Loaders are supplied by the embedding application (e.g. local import()). */
export const PLUGIN_API_VERSION=1;
export interface PluginManifest {id:string; apiVersion:1; version:string; dependencies?:readonly string[]}
export interface PluginDefinition<Player> {manifest:PluginManifest; load:()=>Promise<Plugin<Player>>}
interface PlanItem<Player> {id:string; dependencies:string[]; load:()=>Promise<Plugin<Player>>}
/** Validate the entire graph before executing any loader. Stable dependency-first order. */
export function resolvePlugins<Player>(definitions:readonly PluginDefinition<Player>[],active:readonly string[]=[]):PlanItem<Player>[] {
  const known=new Set(active),items=new Map<string,PlanItem<Player>>(),visiting=new Set<string>(),visited=new Set<string>(),result:PlanItem<Player>[]=[];
  for(const definition of definitions){
    const m=definition?.manifest;
    if(!m||typeof m.id!=='string'||!m.id.trim()||typeof m.version!=='string'||!m.version.trim()||m.apiVersion!==PLUGIN_API_VERSION||typeof definition.load!=='function'||(m.dependencies!==undefined&&!Array.isArray(m.dependencies)))throw Error('Invalid plugin manifest');
    if(known.has(m.id)||items.has(m.id))throw Error('Duplicate plugin: '+m.id);
    const dependencies=Array.from(new Set(m.dependencies||[]));
    if(dependencies.some(dep=>typeof dep!=='string'||!dep.trim()))throw Error('Invalid plugin dependency: '+m.id);
    items.set(m.id,{id:m.id,dependencies,load:definition.load});
  }
  function visit(id:string){
    if(known.has(id)||visited.has(id))return;
    if(visiting.has(id))throw Error('Circular plugin dependency: '+id);
    const item=items.get(id);if(!item)throw Error('Missing plugin dependency: '+id);
    visiting.add(id);item.dependencies.forEach(visit);visiting.delete(id);visited.add(id);result.push(item);
  }
  items.forEach(item=>visit(item.id));return result;
}
/** Owns dependency metadata; the existing registry still owns setup and cleanup. */
export class PluginLoader<Player> {
  private active=new Map<string,string[]>();
  private loading=false;
  private closed=false;
  constructor(private readonly mount:(plugin:Plugin<Player>)=>void,private readonly unmount:(id:string)=>boolean,private readonly report:(error:unknown)=>void){}
  list():string[]{return Array.from(this.active.keys());}
  private check(){if(this.closed)throw Error('Player destroyed');if(this.loading)throw Error('Plugin loading in progress');}
  private add(plugin:Plugin<Player>,dependencies:string[]){
    if(this.closed)throw Error('Player destroyed');
    const id=plugin?.id;if(typeof id!=='string'||!id.trim())throw Error('Invalid plugin');
    if(this.active.has(id))throw Error('Duplicate plugin: '+id);
    this.active.set(id,dependencies);
    try{this.mount(plugin);}catch(error){this.active.delete(id);throw error;}
  }
  use(plugin:Plugin<Player>){this.check();this.add(plugin,[]);}
  remove(id:string):boolean{
    this.check();
    this.active.forEach((deps,key)=>{if(deps.includes(id))throw Error('Plugin '+id+' is required by '+key);});
    return this.removeOwned(id);
  }
  private removeOwned(id:string):boolean{try{return this.unmount(id);}finally{this.active.delete(id);}}
  async load(definitions:readonly PluginDefinition<Player>[]):Promise<string[]>{
    this.check();const plan=resolvePlugins(definitions,this.list());this.loading=true;
    const mounted:string[]=[];
    try{
      for(const item of plan){
        const plugin=await item.load();if(this.closed)throw Error('Player destroyed');
        if(plugin?.id!==item.id)throw Error('Plugin ID does not match manifest: '+item.id);
        this.add(plugin,item.dependencies);mounted.push(item.id);
        if(this.closed)throw Error('Player destroyed');
      }
      return mounted;
    }catch(error){
      if(!this.closed)for(const id of mounted.reverse())try{this.removeOwned(id);}catch(cleanupError){this.report(cleanupError);}
      throw error;
    }finally{this.loading=false;}
  }
  dispose(){this.closed=true;this.active.clear();}
}
