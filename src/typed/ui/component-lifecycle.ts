/** Native slots keep their position; feature instances own all rendered nodes. */
export type ComponentCleanup = () => void;
export type ComponentFactory = () => ComponentCleanup;
interface Entry { factory:ComponentFactory; cleanup?:ComponentCleanup; mounting:boolean }
interface Group { entries:Set<Entry>; activation?:object; disposed:boolean }
const surfaces = new WeakMap<HTMLElement,Map<string,Group>>();
function groups(root:HTMLElement){let map=surfaces.get(root);if(!map){map=new Map();surfaces.set(root,map);}return map;}
function group(root:HTMLElement,id:string){const map=groups(root);let value=map.get(id);if(!value){value={entries:new Set(),disposed:false};map.set(id,value);}return value;}
function stop(entry:Entry){const cleanup=entry.cleanup;entry.cleanup=undefined;cleanup?.();}
function start(g:Group,entry:Entry){
  const activation=g.activation;
  if(!activation||g.disposed||!g.entries.has(entry)||entry.cleanup||entry.mounting)return;
  entry.mounting=true;
  try{
    const cleanup=entry.factory();
    if(typeof cleanup!=='function')throw TypeError('Component factory must return cleanup');
    if(!g.disposed&&g.activation===activation&&g.entries.has(entry))entry.cleanup=cleanup;
    else cleanup();
  }finally{entry.mounting=false;}
  if(g.activation!==activation)start(g,entry);
}
function stopGroup(g:Group){
  g.activation=undefined;
  // Detach ownership before running user cleanup: reentrant activation must not
  // have its newly installed resources removed by an older activation.
  const cleanups=Array.from(g.entries).reverse().map(entry=>{const cleanup=entry.cleanup;entry.cleanup=undefined;return cleanup;});
  const errors:unknown[]=[];for(const cleanup of cleanups)try{cleanup?.();}catch(error){errors.push(error);}
  if(errors.length)throw Object.assign(Error('Component cleanup failed'),{errors});
}
export function registerNativeComponent(root:HTMLElement,id:string,factory:ComponentFactory):ComponentCleanup {
  const g=group(root,id),entry:Entry={factory,mounting:false};g.entries.add(entry);
  try{start(g,entry);}catch(error){g.entries.delete(entry);throw error;}
  return ()=>{if(g.entries.delete(entry))stop(entry);};
}
export function activateNativeComponents(root:HTMLElement,id:string):ComponentCleanup {
  const g=group(root,id);if(g.activation)throw Error('Component group already active: '+id);
  const activation={};g.activation=activation;
  try{for(const entry of Array.from(g.entries)){if(g.activation!==activation)break;start(g,entry);}}
  catch(error){if(g.activation===activation)try{stopGroup(g);}catch(cleanupError){console.error(cleanupError);}throw error;}
  return ()=>{if(g.activation===activation)stopGroup(g);};
}
export function disposeNativeComponents(root:HTMLElement):void {
  const map=surfaces.get(root);if(!map)return;
  // Mark every group before invoking any callback; disposal can be reentrant.
  const list=Array.from(map.values());for(const g of list)g.disposed=true;
  surfaces.delete(root);const errors:unknown[]=[];
  for(const g of list.reverse())try{stopGroup(g);}catch(error){errors.push(error);}finally{g.entries.clear();}
  if(errors.length)throw Object.assign(Error('Native components cleanup failed'),{errors});
}
interface SlotLayout {wrapper:HTMLElement;mount(slot:unknown,node:Node):unknown}
/** Text anchors do not affect flex/grid geometry and survive component removal. */
export function reserveNativeSlot(layout:SlotLayout,slot:unknown):Text|undefined {
  if(!slot)return undefined;
  const anchor=layout.wrapper.ownerDocument.createTextNode('');layout.mount(slot,anchor);return anchor.parentNode?anchor:undefined;
}
export function registerNativeSlot(layout:SlotLayout,id:string,slot:unknown,render:(active:()=>boolean)=>HTMLElement):Text|undefined {
  const anchor=reserveNativeSlot(layout,slot);if(!anchor)return;
  registerNativeComponent(layout.wrapper,id,()=>{let active=true;const node=render(()=>active);try{anchor.parentNode?.insertBefore(node,anchor);}catch(error){active=false;node.remove();throw error;}return ()=>{active=false;node.remove();};});return anchor;
}
