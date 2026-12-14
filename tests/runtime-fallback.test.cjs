const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const gate=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return {promise,resolve,reject}};
const fatal=(message='fatal')=>({type:'error',error:{code:'STREAM',message,fatal:true}});
function host(options){const video=Object.assign(new EventTarget(),{currentTime:42,playbackRate:1.5,paused:false,plays:0,play(){this.plays++;return Promise.resolve()}});return {video,_options:options,_url:null,events:{QUALITY:'quality'},emitted:[],removeAllListeners(){},emit(...args){this.emitted.push(args)},initFile(file,quality){this.video.currentTime=0;return {file,quality}}};}
for(const root of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(root,'typed/media',f+'.mjs')).href);
 test(`runtime fallback restores position and suppresses duplicate failures (${root})`,async()=>{
  const {initializeOwnedSource}=await imp('source-selection'),{destroy}=await imp('engine-lifecycle');const h=host({dash:'/dash',hls:'/hls'}),seen=[],trace=[],emitters=[],disposal=gate();let count=0;
  await initializeOwnedSource(h,(_,emit)=>{let i=++count;emitters.push(emit);return {async load(s){trace.push([s.url,s.startTime]);emit({type:'ready'})},async destroy(){trace.push(['destroy',i]);if(i===1)await disposal.promise}}},()=>e=>seen.push(e),()=>720);
  emitters[0](fatal());emitters[0](fatal());await tick();assert.deepEqual(trace,[['/dash',undefined],['destroy',1]]);assert.ok(h.sourcePending!==undefined);disposal.resolve();await tick();assert.deepEqual(trace,[['/dash',undefined],['destroy',1],['/hls',42]]);assert.equal(h.video.plays,1);assert.equal(h.video.playbackRate,1.5);assert.equal(h.sourcePending,undefined);assert.deepEqual(seen,[{type:'ready'},{type:'ready'}]);emitters[0](fatal());emitters[1](fatal('last'));assert.equal(seen.at(-1).error.message,'last');await destroy(h);
 });
 test(`live fallback does not reuse absolute VOD position, paused content stays paused (${root})`,async()=>{
  const {initializeOwnedSource}=await imp('source-selection'),{destroy}=await imp('engine-lifecycle');const h=host({dash:'/dash',hls:'/hls',live:true}),sources=[],emitters=[];h.live=true;h.video.paused=true;
  await initializeOwnedSource(h,(_,emit)=>{emitters.push(emit);return {async load(s){sources.push(s)},async destroy(){}}},()=>()=>{},()=>720);emitters[0](fatal());await tick();assert.equal(sources[1].startTime,undefined);assert.equal(h.video.plays,0);await destroy(h);
 });
 test(`startup fatal event rejects candidate even when load resolves (${root})`,async()=>{
  const {initializeOwnedSource}=await imp('source-selection'),{destroy}=await imp('engine-lifecycle');const h=host({dash:'/dash',hls:'/hls'}),trace=[],seen=[];await initializeOwnedSource(h,(_,emit)=>({async load(s){trace.push(s.url);if(s.url==='/dash')emit(fatal());else emit({type:'ready'})},async destroy(){trace.push('destroy')}}),()=>e=>seen.push(e),()=>720);assert.deepEqual(trace,['/dash','destroy','/hls']);assert.deepEqual(seen,[{type:'ready'}]);await destroy(h);
 });
 test(`runtime fallback to MP4 seeks only after metadata (${root})`,async()=>{
  const {initializeOwnedSource}=await imp('source-selection'),{destroy}=await imp('engine-lifecycle');const h=host({hls:'/hls',file:{720:'/mp4'},quality:720});let emit;await initializeOwnedSource(h,(_,e)=>{emit=e;return {async load(){},async destroy(){}}},()=>()=>{},()=>720);emit(fatal());await tick();assert.equal(h.video.currentTime,0);assert.equal(h.video.plays,0);assert.deepEqual(h.emitted,[['quality',{file:{720:'/mp4'},quality:720}]]);h.video.dispatchEvent(new Event('loadedmetadata'));assert.equal(h.video.currentTime,42);assert.equal(h.video.plays,1);assert.equal(h.cancelNativeResume,undefined);await destroy(h);
 });
 test(`native resume canceled by destroy (${root})`,async()=>{
  const {initializeOwnedSource}=await imp('source-selection'),{destroy}=await imp('engine-lifecycle');const h=host({hls:'/hls',file:{720:'/mp4'}});let emit;await initializeOwnedSource(h,(_,e)=>{emit=e;return {async load(){},async destroy(){}}},()=>()=>{},()=>720);emit(fatal());await tick();await destroy(h);h.video.dispatchEvent(new Event('loadedmetadata'));assert.equal(h.video.currentTime,0);assert.equal(h.video.plays,0);
 });
 test(`canceled runtime recovery cannot start replacement (${root})`,async()=>{
  const {initializeOwnedSource}=await imp('source-selection'),{destroy}=await imp('engine-lifecycle');const h=host({dash:'/dash',hls:'/hls'}),disposal=gate();let emit,count=0;await initializeOwnedSource(h,(_,e)=>{count++;emit=e;return {async load(){},destroy:()=>disposal.promise}},()=>()=>{},()=>720);emit(fatal());await tick();const closing=destroy(h);disposal.resolve();await closing;await tick();assert.equal(count,1);assert.equal(h.sourcePending,undefined);
 });
 test(`VAST loading waits for disposal, cancellation and rejection block handoff (${root})`,async()=>{
  const {afterSourceDisposal}=await imp('engine-lifecycle');const h={},disposal=gate();let calls=0;assert.equal(afterSourceDisposal(h,()=>++calls),1);h.sourceGeneration=1;h.streamDisposal=disposal.promise;const ready=afterSourceDisposal(h,()=>++calls);assert.equal(calls,1);disposal.resolve();assert.equal(await ready,2);const gate2=gate();h.streamDisposal=gate2.promise;const cancelled=assert.rejects(afterSourceDisposal(h,()=>++calls),/отменён/);h.sourceGeneration++;gate2.resolve();await cancelled;h.streamDisposal=Promise.reject(Error('destroy failed'));await assert.rejects(afterSourceDisposal(h,()=>++calls),/destroy failed/);assert.equal(calls,2);
 });
 test(`ad roll stores content position across repeated destroys and consumes it on restart (${root})`,async()=>{
  const {initializeOwnedSource}=await imp('source-selection'),{destroy,deferredInit,rememberOwnedAdPosition}=await imp('engine-lifecycle');const h=host({hls:'/hls',time:4}),positions=[];h.init=()=>initializeOwnedSource(h,()=>({async load(s){positions.push(s.startTime)},async destroy(){}}),()=>()=>{},()=>720);await h.init();rememberOwnedAdPosition(h);assert.equal(h.streamAdResumeTime,42);await destroy(h);h.video.currentTime=2;rememberOwnedAdPosition(h);await destroy(h);assert.equal(h.streamAdResumeTime,42);await deferredInit(h);assert.deepEqual(positions,[4,42]);assert.equal(h.streamAdResumeTime,undefined);h.live=true;rememberOwnedAdPosition(h);assert.equal(h.streamAdResumeTime,undefined);await destroy(h,true);
 });
 test(`ad restart with native fallback restores only content time (${root})`,async()=>{
  const {initializeOwnedSource}=await imp('source-selection'),{destroy}=await imp('engine-lifecycle');const h=host({hls:'/hls',file:{720:'/mp4'}});h.streamAdResumeTime=77;await initializeOwnedSource(h,()=>({async load(){throw Error('load failed')},async destroy(){}}),()=>()=>{},()=>720);assert.equal(h.video.currentTime,0);h.video.dispatchEvent(new Event('loadedmetadata'));assert.equal(h.video.currentTime,77);assert.equal(h.video.plays,0);await destroy(h);
 });

}
