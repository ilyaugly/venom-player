const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),vm=require('node:vm'),{pathToFileURL}=require('node:url');
async function progress(imp,initial={}){
 const {createProgressTrackerClass}=await imp('ui/player-presentation');
 const storage=new Map(Object.entries(initial)),writes=[],reads=[];function Base(){} Base.prototype.emit=function(){}; Base.prototype.on=function(){};
 const Tracker=createProgressTrackerClass({Ay:{triggerProgress:60,timeSearchParamName:'t',saveProgress:5}},{A:()=>Base},{A:(self,ret)=>ret||self},()=>false,{U$:{get:()=>null}},{A:{read:(k,d)=>{reads.push(k);return storage.get(k)??d},set:(k,v)=>{writes.push([k,v]);storage.set(k,v)},remove:k=>storage.delete(k),totalTime:0}},{A:(ctor,base)=>Object.setPrototypeOf(ctor.prototype,base.prototype)},{q7:()=>0},{A:x=>x},{EU:Base});
 return {Tracker,storage,writes,reads};
}
class Element{
 constructor(tag,attrs={},children=[],text=''){this.tagName=tag;this.localName=tag.split(':').pop();this.attributes=Object.entries(attrs).map(([name,value])=>({name,value}));this.childNodes=children;this.childElementCount=children.length;this.textContent=text;}
 querySelector(){return null;}
}
const el=(...args)=>new Element(...args);
for(const root of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(root,'typed',f+'.mjs')).href);
 test(`save on seek, periodic updates, pause flush and reload (${root})`,async()=>{
  const {Tracker,storage,writes}=await progress(imp,{'vp.episode':25});const p=new Tracker('episode',undefined,undefined,false,true);assert.equal(p.getCurrentTime(),25);
  p.update(0,600);p.flush();assert.deepEqual(writes,[]);p.update(25,600);p.update(26,600);p.flush();assert.equal(storage.get('vp.episode'),26);
  p.update(110,600,true);assert.equal(storage.get('vp.episode'),110);for(let n=111;n<=115;n++)p.update(n,600);assert.equal(storage.get('vp.episode'),115);
  p.update(119,600);p.flush();assert.equal(new Tracker('episode',undefined,undefined,false,true).getCurrentTime(),119);
  p.update(0,600,true);p.flush();assert.equal(storage.get('vp.episode'),0);p.update(3,600);p.flush();p.clear();assert.equal(storage.has('vp.episode'),false);p.update(5,600);assert.equal(storage.get('vp.episode'),5);
 });
 test(`progress disabled, invalid clocks and isolated IDs (${root})`,async()=>{
  const {Tracker,storage,writes}=await progress(imp,{'vp.episode':80});const p=new Tracker('episode',undefined,undefined,true,true);assert.equal(p.getCurrentTime(),0);p.update(12,600);p.flush();p.clear();assert.equal(storage.get('vp.episode'),80);
  const q=new Tracker('other');for(const t of [NaN,Infinity,-2,601.5])q.update(t,600);q.update(4,Infinity);q.flush();assert.deepEqual(writes,[]);q.update(3,600);q.flush();assert.equal(storage.get('vp.other'),3);assert.equal(storage.get('vp.episode'),80);
  const {progressContentId}=await imp('ui/player-actions');assert.equal(progressContentId({id:0,source:{hls:'a'}}),'0');assert.notEqual(progressContentId({source:{hls:'https://example.test/a'}}),progressContentId({source:{hls:'https://example.test/b'}}));assert.equal(progressContentId({}), '');
 });
 test(`lifecycle save ignores ad/live/pending clocks, clears only on ended (${root})`,async()=>{
  const {Tracker,storage}=await progress(imp);const {createPlayerMakeProgressTracker,createPlayerDestroy}=await imp('ui/player-actions');const events=new Map(),lifecycle=new Map();const oldWindow=global.window,oldDoc=global.document;global.window={};global.document={visibilityState:'hidden'};
  try{const host={source:{live:false,streamEngine:{}},videoElement:{currentTime:0,duration:100},on(n,f){events.set(n,f)},listen(target,n,f){lifecycle.set(n,f)},emit(){},removeAllListeners(){},_finalizer:{},isAds:false};createPlayerMakeProgressTracker(Tracker).call(host,'a',undefined,undefined,false,true);const tick=(t,n='timeupdate')=>{host.videoElement.currentTime=t;events.get(n)();};tick(12);tick(13);host.isAds=true;tick(1);events.get('pause')();assert.equal(storage.get('vp.a'),13);host.isAds=false;host.source.live=true;tick(100);host.source.live=false;host.source.sourcePending=1;tick(99);delete host.source.sourcePending;tick(15,'seeked');assert.equal(storage.get('vp.a'),15);tick(16);lifecycle.get('pagehide')();assert.equal(storage.get('vp.a'),16);tick(82);events.get('endedSoon')();assert.equal(storage.get('vp.a'),82);tick(83);createPlayerDestroy().call(host);assert.equal(storage.get('vp.a'),83);events.get('ended')();assert.equal(storage.has('vp.a'),false);
  }finally{if(oldWindow===undefined)delete global.window;else global.window=oldWindow;if(oldDoc===undefined)delete global.document;else global.document=oldDoc;}
 });
 test(`prefixed XML and empty versus malformed ad response (${root})`,async()=>{
  const {createVastParser}=await imp('vendor/ad-vast-parser');global.Element=Element;global.DOMParser=class{parseFromString(root){return {documentElement:root,querySelector:()=>null}}};
  try{const p=createVastParser({typeOf:v=>typeof v,normalizeUrl:v=>String(v??'').trim(),duration:()=>16});const node=el('v:VAST',{version:'4.2'},[el('v:Ad',{id:'1'},[el('v:InLine',{},[el('v:Creative',{},[el('v:Linear',{},[el('v:MediaFile',{type:'video/mp4',codec:'H.264'},[],'https://example.test/ad.mp4')])])])])]);const parsed=p.parseVast(node,200);assert.equal(parsed.ads[0].creatives[0].mediaFiles[0].codec,'H.264');assert.throws(()=>p.parseVast(el('VAST'),200),e=>e.vastCode===303&&e.message.includes('empty ad-server'));assert.throws(()=>p.parseVast(el('VAST',{},[el('Ad')]),200),e=>e.vastCode===101);assert.throws(()=>p.parseVast('',204),e=>e.vastCode===303&&e.message.includes('HTTP 204'));
  }finally{delete global.Element;delete global.DOMParser;}
 });
 test(`IAB descriptive H.264 accepted using MIME capability probe (${root})`,async()=>{
  const {createCreativeSelector}=await imp('vendor/ad-creative-selection');const probes=[];const select=createCreativeSelector({video:{canPlayType:t=>{probes.push(t);return t==='video/mp4'?'maybe':''}},trim:v=>typeof v==='string'?v.trim():'',scriptType:/javascript/i,imageType:/image\//,spread:x=>x,destructure:x=>x})({getBoundingClientRect:()=>({width:640,height:360})});const ad={creatives:[{type:'linear',mediaFiles:[{uri:'https://example.test/a.mp4',type:'video/mp4',codec:'H.264'}]}]};assert.equal(select(ad),2);assert.deepEqual(probes,['video/mp4']);
 });
}
