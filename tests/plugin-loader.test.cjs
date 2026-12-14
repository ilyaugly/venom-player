const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),os=require('node:os'),{pathToFileURL}=require('node:url');
const definition=(id,dependencies=[],load=async()=>({id,setup(){}}))=>({manifest:{id,version:'1.0.0',apiVersion:1,dependencies},load});
for(const root of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(root,'typed',f+'.mjs')).href);
 test(`graph validation before load (${root})`,async()=>{
  const {resolvePlugins}=await imp('plugins/plugin-loader');let loaded=0;const def=(id,deps)=>definition(id,deps,async()=>{loaded++;});
  assert.deepEqual(resolvePlugins([def('c',['b']),def('b',['a']),def('a',[])]).map(x=>x.id),['a','b','c']);
  assert.throws(()=>resolvePlugins([def('a',['b'])]),/Missing/);assert.throws(()=>resolvePlugins([def('a',['b']),def('b',['a'])]),/Circular/);assert.throws(()=>resolvePlugins([def('a',[]),def('a',[])]),/Duplicate/);assert.throws(()=>resolvePlugins([{...def('a',[]),manifest:{id:'a',version:'1',apiVersion:2}}]),/Invalid/);assert.equal(loaded,0);
 });
 test(`public loader ordering, cleanup, rollback (${root})`,async()=>{
  const {createPublicPlayer}=await imp('api/public-api'),{createPluginRegistryClass}=await imp('plugins/registry');const Registry=createPluginRegistryClass(),events=[];const core={destroy(){events.push('destroy')}};
  const player=createPublicPlayer(core,p=>new Registry(p),()=>null,e=>{throw e});
  const def=(id,deps)=>definition(id,deps,async()=>({id,setup(p,scope){assert.equal(p,player);events.push('mount '+id);scope.defer(()=>events.push('remove '+id));}}));
  player.usePlugin({id:'manual',setup(){}});
  assert.deepEqual(await player.loadPlugins([def('b',['a']),def('a',['manual'])]),['a','b']);assert.deepEqual(player.listPlugins(),['manual','a','b']);assert.throws(()=>player.removePlugin('a'),/required/);player.removePlugin('b');player.removePlugin('a');
  await assert.rejects(player.loadPlugins([def('x',[]),definition('y',['x'],async()=>{throw Error('load failed');})]),/load failed/);assert.deepEqual(player.listPlugins(),['manual']);
  await assert.rejects(player.loadPlugins([definition('z',[],async()=>({id:'wrong',setup(){}}))]),/does not match/);player.destroy();assert.deepEqual(player.listPlugins(),[]);assert.deepEqual(events,['mount a','mount b','remove b','remove a','mount x','remove x','destroy']);
 });
 test(`no late activation after destroy (${root})`,async()=>{
  const {PluginLoader}=await imp('plugins/plugin-loader');let mounted=0,resolve;const loader=new PluginLoader(()=>mounted++,()=>true,()=>{});const pending=loader.load([definition('a',[],()=>new Promise(r=>resolve=r))]);await assert.rejects(loader.load([]),/in progress/);loader.dispose();resolve({id:'a',setup(){}});await assert.rejects(pending,/destroyed/);assert.equal(mounted,0);
 });
}
test('physically excluded files and public availability for all build profiles',async()=>{
 const {build}=require('../tools/build-current.cjs'),{profile}=require('../tools/feature-profile.cjs');const temp=fs.mkdtempSync(path.join(os.tmpdir(),'venom-profile-'));const old=process.env.VENOM_EXCLUDE;
 try{
  const variants=[['full',[]],['minimal',['subtitle-style','ambient-light']],['custom',['ambient-light']],['custom',['subtitle-style']]];
  for(const [i,[name,excluded]] of variants.entries()){
   process.env.VENOM_EXCLUDE=excluded.join(',');const out=path.join(temp,String(i)),p=profile(name);build(out,true,p);
   for(const manifest of require('../tools/feature-profile.cjs').manifests)for(const file of manifest.files)assert.equal(fs.existsSync(path.join(out,'typed',file.replace(/\.ts$/,'.mjs'))),!excluded.includes(manifest.id));
   const {FeatureManager}=await import(pathToFileURL(path.join(out,'typed/plugins/feature-manager.mjs')).href);const manager=new FeatureManager();assert.equal(manager.available().length,20-excluded.length);const mounted=[];manager.attach({mount(id){mounted.push(id);return()=>{};}});for(const id of excluded){assert.ok(!mounted.includes(id));assert.throws(()=>manager.enable(id),/Unknown feature/);}manager.dispose();
  }
  process.env.VENOM_EXCLUDE='unknown-feature';assert.throws(()=>profile('custom'),/cannot be physically excluded/);assert.throws(()=>profile('bad'),/Unknown/);
 }finally{if(old===undefined)delete process.env.VENOM_EXCLUDE;else process.env.VENOM_EXCLUDE=old;fs.rmSync(temp,{recursive:true,force:true});}
});
