const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
for(const dir of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(dir,'typed',f+'.mjs')).href);
 test(`hotkeys are registered only during feature lifetime (${dir})`,async()=>{
  const {registerHotkeyListener}=await imp('ui/context-menu-lifecycle'),{activateNativeComponents,disposeNativeComponents}=await imp('ui/component-lifecycle');
  const root={},doc=new EventTarget(),calls=[];let old;
  const add=doc.addEventListener.bind(doc);doc.addEventListener=(name,fn)=>{old=fn;add(name,fn);};
  const fire=()=>doc.dispatchEvent(new Event('keydown'));
  registerHotkeyListener(root,doc,()=>calls.push('key'));fire();assert.equal(calls.length,0);
  const off=activateNativeComponents(root,'hotkeys');fire();assert.equal(calls.length,1);const stale=old;off();fire();stale(new Event('keydown'));assert.equal(calls.length,1);
  activateNativeComponents(root,'hotkeys');fire();assert.equal(calls.length,2);disposeNativeComponents(root);fire();old(new Event('keydown'));assert.equal(calls.length,2);
 });
}
