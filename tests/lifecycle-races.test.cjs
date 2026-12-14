const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
for(const root of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(root,'typed',f+'.mjs')).href);
 test(`destruction during native mount cleans late resources and stops remaining factories (${root})`,async()=>{
  const {registerNativeComponent,activateNativeComponents,disposeNativeComponents}=await imp('ui/component-lifecycle');const host={},events=[];
  registerNativeComponent(host,'test',()=>{events.push('first');disposeNativeComponents(host);return()=>events.push('cleanup');});
  registerNativeComponent(host,'test',()=>{events.push('second');return()=>{};});
  const off=activateNativeComponents(host,'test');off();assert.deepEqual(events,['first','cleanup']);
 });
 test(`unregister during native mount releases its returned cleanup (${root})`,async()=>{
  const {registerNativeComponent,activateNativeComponents,disposeNativeComponents}=await imp('ui/component-lifecycle');const host={};let cleanup=0;let remove;
  remove=registerNativeComponent(host,'test',()=>{remove();return()=>cleanup++;});const off=activateNativeComponents(host,'test');off();disposeNativeComponents(host);assert.equal(cleanup,1);
 });
 test(`stale activation cleanup cannot remove a new activation (${root})`,async()=>{
  const {registerNativeComponent,activateNativeComponents,disposeNativeComponents}=await imp('ui/component-lifecycle');const host={},events=[];let remounted,once=true;
  registerNativeComponent(host,'test',()=>{events.push('mount');return()=>{events.push('cleanup');if(once){once=false;remounted=activateNativeComponents(host,'test');}};});
  const off=activateNativeComponents(host,'test');off();off();assert.deepEqual(events,['mount','cleanup','mount']);remounted();disposeNativeComponents(host);assert.deepEqual(events,['mount','cleanup','mount','cleanup']);
 });
 test(`repeated renewal ignores stale core callbacks and callbacks after destroy (${root})`,async()=>{
  const {createPublicPlayer}=await imp('api/public-api');const {createPluginRegistryClass}=await imp('plugins/registry');const Registry=createPluginRegistryClass(),events=[];
  const core=n=>({play(){events.push('play '+n);},destroy(){events.push('destroy '+n);}});const a=core('a'),b=core('b'),c=core('c'),d=core('d');
  const player=createPublicPlayer(a,p=>new Registry(p),()=>null,e=>{throw e});player.onRenew=()=>events.push('renew');const stale=a.onRenew;a.onRenew(b);b.onRenew(c);stale(d);player.play();player.destroy();c.onRenew(d);assert.deepEqual(events,['renew','renew','play c','destroy c']);
 });
}
