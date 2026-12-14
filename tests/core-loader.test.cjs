const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{pathToFileURL}=require('node:url');
const {spawnSync}=require('node:child_process');
const rootDir=path.resolve(__dirname,'..');
for(const root of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(root,f+'.mjs')).href);
 test(`core loader requires Shaka and rejects legacy before initialization (${root})`,async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'venom243-'));
  try{
   const entry=fs.readFileSync(path.join(root,'entry.mjs'),'utf8').replace(/import \{ (\w+) as initialize(\d+) \} from [^;]+;/g,(_m,_name,index)=>`import { initialize${index} } from './initializers.mjs';`);
   fs.writeFileSync(path.join(dir,'entry.mjs'),entry);
   fs.writeFileSync(path.join(dir,'initializers.mjs'),Array.from({length:21},(_,i)=>`export function initialize${i}(context){${i===20?'return {make(){return context.streamFactory},context};':''}}`).join('\n'));
   fs.copyFileSync(path.join(root,'module-context.mjs'),path.join(dir,'module-context.mjs'));
   fs.writeFileSync(path.join(dir,'groups.mjs'),'export async function preloadGroup(){}');fs.writeFileSync(path.join(dir,'module-metadata.mjs'),'export const chunkIds={};');
   const {loadVenomNative}=await import(pathToFileURL(path.join(dir,'entry.mjs')).href);
   const opts={publicPath:'https://example.test/player/',doc:null}; const factory=()=>({});
   await assert.rejects(loadVenomNative(opts),/Shaka stream factory required/);
   await assert.rejects(loadVenomNative({...opts,mediaEngine:'legacy',streamFactory:factory}),/Legacy media engine removed/);
   const config={...opts,streamFactory:factory};const first=loadVenomNative(config);
   assert.equal(loadVenomNative(config),first);const api=await first;assert.equal(api.make(),factory);assert.equal(api.context.streamFactory,factory);
   await assert.rejects(loadVenomNative({...config,streamFactory:()=>({})}),/another media engine factory/);
   await assert.rejects(loadVenomNative({...config,publicPath:'https://example.test/other/'}),/another path/);
  }finally{fs.rmSync(dir,{recursive:true,force:true});}
 });
 test(`original source class uses Shaka for mixed sources and HTML5 for native file (${root})`,async()=>{
  const engine=await imp('typed/media/engine-state'),audio=await imp('typed/media/audio-tracks'),file=await imp('typed/media/file-engine'),lifecycle=await imp('typed/media/engine-lifecycle');
  const calls=[];const factory=(video,emit,source)=>{calls.push(['factory',video,source.kind,source.url]);return {load:async s=>{calls.push(['load',s.externalSubtitles]);emit({type:'live',live:false})},destroy:async()=>{},getTracks:()=>({audio:[],quality:[],subtitles:[]}),getLiveEdge:()=>null}};
  function Base(){};
  const make=createStream=>engine.createSourceEngineClass(Base,{classTools:{A(ctor,rows,statics){for(const [target,descs] of [[ctor.prototype,rows],[ctor,statics]])for(const {key,...descriptor} of descs)Object.defineProperty(target,key,{configurable:true,...descriptor});return ctor;}},prototypeHelper:{A:Object.getPrototypeOf},constructorReturn:{A:(self,val)=>val&&(typeof val==='object'||typeof val==='function')?val:self},inherits:{A(ctor,base){ctor.prototype=Object.create(base.prototype,{constructor:{value:ctor,writable:true,configurable:true}});Object.setPrototypeOf(ctor,base);}},reflectProbe:()=>false,audioOps:audio,fileOps:file,lifecycleOps:lifecycle,engineOps:engine,sequence:n=>Array.from({length:n},(_,i)=>i),selectFile(sources){return {src:sources[720],list:['720'],active:'720'}},describeQuality(){},selectQuality(){},autoStartLoad:()=>true,report(){},createStream});
  assert.throws(()=>make(undefined),/Требуется фабрика Shaka/);
  const C=make(factory),video=Object.assign(new EventTarget(),{currentTime:0,paused:true,playbackRate:1});
  const create=(options)=>{const s=new C({},video,options,undefined,undefined,()=>0,'id');s.emit=()=>{};s.removeAllListeners=()=>{};return s;};
  const captions=[{name:'ru',url:'/ru.vtt'}],source=create({hls:'/sample.m3u8',file:{720:'/sample.mp4'},cc:captions});
  assert.equal(source.streamOwnsSubtitles,true);assert.equal(source.initHls,undefined);assert.equal(source.initDash,undefined);await source.init();assert.deepEqual(calls,[['factory',video,'hls','/sample.m3u8'],['load',captions]]);assert.equal(source.type,'shaka_hls');await lifecycle.stopOwnedStream(source);
  const direct=create({file:{720:'/sample.mp4'},quality:720});assert.equal(direct.streamOwnsSubtitles,false);const q=await direct.init();assert.equal(q.active,'720');assert.equal(video.src,'/sample.mp4');assert.equal(calls.length,2);
 });
 test(`compiled Public API has no legacy engine import (${root})`,()=>{
  const source=fs.readFileSync(path.join(root,'factories/player/player--public-api.mjs'),'utf8');assert.match(source,/createSourceEngineClass\(X\.EU, \{[^\n]*createStream: n\.streamFactory/);assert.doesNotMatch(source,/loadChunk\(["'](?:753|dash|hls)["']\)|initHlsMap|getMediaIntegrations|\.initDash\(/);
  for(const name of ['753','dash','hls'])assert.equal(fs.existsSync(path.join(root,'factories',name)),false);
  assert.ok(!fs.existsSync(path.join(root,'factories/player/player--factory-8461.mjs')));
 });
}
test('default production entry is Shaka and forwards custom factory without importing SDK',async()=>{
 const {default:config}=await import(pathToFileURL(path.resolve('vite.config.mjs')).href);for(const mode of ['production','shaka'])assert.ok(config({mode}).build.lib.entry.endsWith('/shaka-entry.mjs'));
 const source=fs.readFileSync('.build/vite-input/shaka-entry.mjs','utf8');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'venom243-provider-'));
 try{
  fs.writeFileSync(path.join(dir,'entry.mjs'),'export function loadVenomNative(options){return Promise.resolve(options)}');
  fs.writeFileSync(path.join(dir,'provider.mjs'),'export function createShakaSource(){}');
  fs.writeFileSync(path.join(dir,'shaka-entry.mjs'),source.replace('../../integrations/shaka-provider.mts','./provider.mjs'));
  const {loadVenomNative,loadShakaProvider}=await import(pathToFileURL(path.join(dir,'shaka-entry.mjs')).href);const defaultOptions=await loadVenomNative();assert.equal(defaultOptions.mediaEngine,'shaka');assert.equal(defaultOptions.streamFactory,(await loadShakaProvider()).createShakaSource);
  const custom=()=>{};assert.equal((await loadVenomNative({streamFactory:custom})).streamFactory,custom);
  await assert.rejects(loadVenomNative({mediaEngine:'legacy'}),/Legacy media engine removed/);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('actual prepared source graph and package contain no retired transport',()=>{
 const result=spawnSync(process.execPath,['tools/audit-media.cjs','--require-clean'],{cwd:rootDir,encoding:'utf8'});assert.equal(result.status,0,result.stderr);const report=JSON.parse(result.stdout);assert.equal(report.cleanGraph,true);assert.equal(report.legacyTypedCount,0);assert.deepEqual(report.legacyGroups,[]);assert.deepEqual(report.legacyDependencies,[]);assert.deepEqual(report.preparedReferences,[]);
 const pkg=require('../package.json');assert.deepEqual(Object.keys(pkg.dependencies).sort(),['p2p-media-loader-shaka','shaka-player']);assert.equal(pkg.scripts.build,'npm run build:vite:shaka');assert.ok(!fs.existsSync(path.join(rootDir,'original')));assert.ok(!fs.existsSync(path.join(rootDir,'src/standalone/current/getHls.mts')));
});
