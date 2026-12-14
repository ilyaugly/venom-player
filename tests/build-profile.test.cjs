const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),os=require('node:os'),{pathToFileURL}=require('node:url');
const {profile,manifests}=require('../tools/feature-profile.cjs');
const {inventory}=require('../tools/feature-bundle.cjs');
const {build}=require('../tools/build-current.cjs');
test('custom graph physically removes implementations, not merely runtime controls',async()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'venom-295-')),old=process.env.VENOM_EXCLUDE;
 try{
  const all=manifests.map(m=>m.id);process.env.VENOM_EXCLUDE=all.join(',');const p=profile('custom'),out=path.join(temp,'custom');build(out,true,p);
  assert.equal(p.omittedFiles.length,28);assert.equal(p.adapterFiles.length,18);
  for(const name of p.omittedFiles)assert.ok(!fs.existsSync(path.join(out,'typed',name.replace(/\.ts$/,'.mjs'))),name);
  for(const name of p.adapterFiles)assert.ok(fs.existsSync(path.join(out,'typed',name.replace(/\.ts$/,'.mjs'))),name);
  const {FeatureManager}=await import(pathToFileURL(path.join(out,'typed/plugins/feature-manager.mjs')).href),manager=new FeatureManager(),mounted=[];
  manager.attach({mount(id){mounted.push(id);return()=>{};}});
  assert.equal(manager.available().length,0);assert.equal(mounted.length,0);
  for(const id of all){assert.ok(!mounted.includes(id));assert.throws(()=>manager.enable(id),/Unknown feature/);}manager.dispose();
  const imp=name=>import(pathToFileURL(path.join(out,'typed',name+'.mjs')).href);
  const search=await imp('ui/playlist-search');assert.equal(search.PLAYLIST_SEARCH_THRESHOLD,Infinity);assert.equal(search.addDropdownSearch(),undefined);
  const browser=await imp('ui/browser-lifecycle');assert.equal(browser.createShareLifecycle(),undefined);
  const {createUIMakeAutoNext}=await imp('playlist/../ui/player-presentation');assert.doesNotThrow(()=>createUIMakeAutoNext()());
 }finally{if(old===undefined)delete process.env.VENOM_EXCLUDE;else process.env.VENOM_EXCLUDE=old;fs.rmSync(temp,{recursive:true,force:true});}
});
test('only selected custom features are omitted and unsupported IDs fail',()=>{
 const old=process.env.VENOM_EXCLUDE;try{process.env.VENOM_EXCLUDE='playlist-search,playlist-search,hotkeys';const p=profile('custom');assert.deepEqual(p.excluded,['playlist-search','hotkeys']);assert.deepEqual(p.omittedFiles,['playlist/search.ts','ui/hotkey-lifecycle.ts']);assert.equal(profile('minimal').excluded.length,2);assert.equal(profile('full').excluded.length,0);process.env.VENOM_EXCLUDE='unknown-feature';assert.throws(()=>profile('custom'),/cannot be physically excluded/);}finally{if(old===undefined)delete process.env.VENOM_EXCLUDE;else process.env.VENOM_EXCLUDE=old;}
});
test('Rollup inventory detects excluded implementation and unintended disabled adapter',()=>{
 const root=path.resolve('.'),old=process.env.VENOM_EXCLUDE;try{process.env.VENOM_EXCLUDE='playlist-search';const p=profile('custom');const bundle=source=>({entry:{type:'chunk',fileName:'entry.mjs',modules:{[path.join(root,'.build/vite-input/typed',source)]:{renderedLength:42}}}});assert.throws(()=>inventory(root,p,bundle('playlist/search.mjs')),/reappeared/);assert.throws(()=>inventory(root,p,bundle('plugins/excluded/hotkeys.mjs')),/Disabled adapter/);const good=inventory(root,p,bundle('plugins/excluded/playlist-search.mjs'));assert.equal(good.features.find(x=>x.id==='playlist-search').adapter.rendered[0].renderedLength,42);}finally{if(old===undefined)delete process.env.VENOM_EXCLUDE;else process.env.VENOM_EXCLUDE=old;}
});
