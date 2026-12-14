const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{pathToFileURL}=require('node:url');
const {build}=require('../tools/build-current.cjs'),{profile}=require('../tools/feature-profile.cjs');
test('excluded browser/playlist implementations resolve to inert adapters; episode model survives',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'venom-2951-')),old=process.env.VENOM_EXCLUDE;
 try{
  process.env.VENOM_EXCLUDE='chromecast,context-menu,audio-tracks,playlist,share';const p=profile('custom');build(dir,true,p);
  for(const name of p.omittedFiles)assert.ok(!fs.existsSync(path.join(dir,'typed',name.replace(/\.ts$/,'.mjs'))),name);
  const imp=name=>import(pathToFileURL(path.join(dir,'typed',name+'.mjs')).href);
  const {createChromecastControl}=await imp('ui/browser-controls');assert.doesNotThrow(()=>createChromecastControl()());
  const {createContextMenuLifecycle}=await imp('plugins/excluded/context-menu');assert.equal(createContextMenuLifecycle(),undefined);
  const {createRadialMenuLifecycle}=await imp('ui/radial-lifecycle');assert.equal(createRadialMenuLifecycle(),undefined);
  const {createAudioDropdownLifecycle}=await imp('plugins/excluded/audio-tracks');const audio=createAudioDropdownLifecycle();assert.doesNotThrow(()=>{audio.update(['en'],'en',()=>{throw Error('must not mount')});audio.select('en');});
  const {createPlaylistLifecycle}=await imp('plugins/excluded/playlist');let created=0;class Model{constructor(selection){assert.equal(selection.seasons.length,1);created++;}getNextPrevEpisodes(ep){return [ep.id+1,ep.id-1];}}
  const playlist=createPlaylistLifecycle(null,{seasons:[{}]},()=>{throw Error('must not mount')},Model);assert.deepEqual(playlist.getNextPrevEpisodes({id:2}),[3,1]);assert.equal(created,1);assert.equal(playlist.hide(),false);
  const {createShareTargets,createSharePanelClass}=await imp('ui/player-presentation');assert.deepEqual(createShareTargets(),[]);assert.doesNotThrow(()=>new (createSharePanelClass())());
  const {FeatureManager}=await imp('plugins/feature-manager');const manager=new FeatureManager();for(const id of p.excluded)assert.ok(!manager.available().includes(id));assert.ok(manager.available().includes('episode-navigation'));
 }finally{if(old===undefined)delete process.env.VENOM_EXCLUDE;else process.env.VENOM_EXCLUDE=old;fs.rmSync(dir,{recursive:true,force:true});}
});
