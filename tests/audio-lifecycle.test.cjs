const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
for(const root of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(root,'typed',f+'.mjs')).href);
 test(`audio slot caches tracks while disabled and rejects stale choices (${root})`,async()=>{
  const {createAudioDropdownLifecycle}=await imp('ui/audio-dropdown-lifecycle');
  const {activateNativeComponents,disposeNativeComponents}=await imp('ui/component-lifecycle');
  const children=[],root={ownerDocument:{createTextNode:()=>({})}},parent={insertBefore(node,anchor){children.splice(children.indexOf(anchor),0,node);node.parentNode=this;}};
  const layout={wrapper:root,AudioTracks:{},mount(slot,node){children.push(node);node.parentNode=parent;}};
  let mounted;const choices=[],created=[];
  const audio=createAudioDropdownLifecycle(layout,(snapshot,change)=>{
   const el={setAttribute(){},remove(){const i=children.indexOf(el);if(i>=0)children.splice(i,1);el.parentNode=null;}};
   const d={el,value:snapshot.selected,choose:change,close(){this.closed=true;},select(v,notify){assert.equal(notify,false);this.value=v;}};created.push(d);return d;
  },d=>mounted=d);
  audio.update(['ru','en'],'ru',v=>choices.push(v));assert.equal(created.length,0);
  const off=activateNativeComponents(root,'audio-tracks');const first=mounted;assert.equal(children.length,2);first.choose('en');audio.select('en');assert.equal(first.value,'en');
  off();assert.equal(children.length,1);assert.equal(mounted,undefined);first.choose('ru');
  audio.update(['ja','en'],'ja',v=>choices.push(v));audio.select('en');assert.equal(created.length,1);
  const off2=activateNativeComponents(root,'audio-tracks');assert.equal(mounted.value,'en');assert.notEqual(mounted,first);first.choose('ru');
  const second=mounted;audio.update(['de'],'de',v=>choices.push(v));second.choose('ja');assert.equal(mounted.value,'de');mounted.choose('de');
  audio.update([],'auto',()=>{});assert.equal(children.length,1);assert.equal(mounted,undefined);assert.deepEqual(choices,['en','de']);off2();disposeNativeComponents(root);
 });
}
