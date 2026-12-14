const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
for(const root of ['dist','.build/vite-input']){
 const load=()=>import(pathToFileURL(path.resolve(root,'typed/plugins/registry.mjs')).href);
 test(`owned resources and plugin inspection (${root})`,async()=>{
  const {createPluginRegistryClass}=await load();const Registry=createPluginRegistryClass();const owner={};const registry=new Registry(owner),target=new EventTarget(),calls=[];let count=0;
  registry.use({id:'first',setup(p,scope){assert.equal(p,owner);scope.defer(()=>calls.push('first'));scope.listen(target,'ping',()=>count++);return()=>calls.push('last');}});
  assert.deepEqual(registry.list(),['first']);assert.equal(registry.has('first'),true);target.dispatchEvent(new Event('ping'));assert.equal(count,1);
  assert.equal(registry.remove('first'),true);target.dispatchEvent(new Event('ping'));assert.equal(count,1);assert.deepEqual(calls,['last','first']);assert.deepEqual(registry.list(),[]);
 });
 test(`rollback and independent cleanup failures (${root})`,async()=>{
  const {createPluginRegistryClass}=await load();const Registry=createPluginRegistryClass();const registry=new Registry({}),calls=[];
  assert.throws(()=>registry.use({id:'broken',setup(_,scope){scope.defer(()=>calls.push('rollback'));throw Error('setup failed');}}),/setup failed/);assert.equal(registry.has('broken'),false);assert.deepEqual(calls,['rollback']);
  registry.use({id:'a',setup(_,scope){scope.defer(()=>calls.push('a'));}});registry.use({id:'b',setup(_,scope){scope.defer(()=>calls.push('b'));scope.defer(()=>{throw Error('cleanup failed');});}});
  const errors=registry.dispose();assert.equal(errors.length,1);assert.match(errors[0].message,/cleanup failed/);assert.deepEqual(calls,['rollback','b','a']);assert.deepEqual(registry.dispose(),[]);
 });
 test(`legacy setup and reentrant removal (${root})`,async()=>{
  const {createPluginRegistryClass}=await load();const Registry=createPluginRegistryClass();const registry=new Registry({}),calls=[];
  registry.use({id:'legacy',setup(){return()=>calls.push('legacy');}});registry.remove('legacy');
  registry.use({id:'reentrant',setup(_,scope){scope.defer(()=>calls.push('early'));registry.remove('reentrant');return()=>calls.push('late');}});
  assert.deepEqual(calls,['legacy','early','late']);assert.equal(registry.has('reentrant'),false);
 });
}
