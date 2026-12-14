const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const gate=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return {promise,resolve,reject}};
const tick=()=>new Promise(resolve=>setImmediate(resolve));
function host(options,video={}){return {video,_options:options,_url:null,events:{QUALITY:'quality'},removeAllListeners(){},emit(){},initFile(file,quality){return {file,quality}}};}
for(const root of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(root,'typed/media',f+'.mjs')).href);
 test(`ordered streaming fallback, disposal barrier and successful events (${root})`,async()=>{
  const {initializeOwnedSource}=await imp('source-selection'),{destroy}=await imp('engine-lifecycle');
  const h=host({dasha:'/av1',dash:'/dash',hls:'/hls',file:{720:'/mp4'},time:12,quality:720});const trace=[],seen=[],disposal=gate();let count=0;
  const loading=initializeOwnedSource(h,(_,emit)=>{const index=++count;return {async load(s){trace.push(['load',s.url,s.kind,s.startTime,s.initialQuality]);emit({type:'ready'});if(index<3)throw Error('failed');},async destroy(){trace.push(['destroy',index]);if(index===1)await disposal.promise;}};},()=>e=>seen.push(e),()=>720);
  await tick();assert.deepEqual(trace,[['load','/av1','dash',12,720],['destroy',1]]);assert.deepEqual(seen,[]);disposal.resolve();await loading;
  assert.deepEqual(trace,[['load','/av1','dash',12,720],['destroy',1],['load','/dash','dash',12,720],['destroy',2],['load','/hls','hls',12,720]]);assert.deepEqual(seen,[{type:'ready'}]);assert.equal(h._url,'/hls');assert.equal(h.streamOwnsSubtitles,true);await destroy(h);
 });
 test(`native fallback, codec skip and final error (${root})`,async()=>{
  const {initializeOwnedSource}=await imp('source-selection'),{canUseOwnedSource}=await imp('engine-state');const h=host({dasha:'/av1',dash:'/dash',hls:'/hls',file:{720:'/mp4'},quality:720,live:false});const trace=[],failure=Error('bad');const factory=()=>({async load(s){trace.push(s.url);throw failure},async destroy(){trace.push('destroy')}});
  assert.deepEqual(await initializeOwnedSource(h,factory,()=>()=>{},()=>720,()=>false),{file:{720:'/mp4'},quality:720});assert.deepEqual(trace,['/dash','destroy','/hls','destroy']);assert.equal(h.streamOwnsSubtitles,false);assert.equal(h.streamEngine,undefined);
  await assert.rejects(initializeOwnedSource(host({hls:'/hls'}),factory,()=>()=>{},()=>720),e=>e===failure);
  assert.equal(canUseOwnedSource({hls:'/hls',file:{720:'/mp4'},cc:[{name:'ru',url:'/ru.vtt'}]}),true);
 });
 test(`canceled fallback does not start another source (${root})`,async()=>{
  const {initializeOwnedSource}=await imp('source-selection'),{destroy}=await imp('engine-lifecycle');const h=host({dash:'/dash',hls:'/hls',file:{720:'/file'}}),loadingGate=gate();let count=0;
  const loading=initializeOwnedSource(h,()=>({load(){count++;return loadingGate.promise},async destroy(){}}),()=>()=>{},()=>720);const rejected=assert.rejects(loading,/отменён/);await tick();await assert.rejects(initializeOwnedSource(h,()=>{},()=>()=>{},()=>720),/активен/);await destroy(h);loadingGate.reject(Error('load interrupted'));await rejected;assert.equal(count,1);
 });
 test(`failed cleanup blocks next streaming and native attempts (${root})`,async()=>{
  const {initializeOwnedSource}=await imp('source-selection'),{startOwnedStream}=await imp('engine-lifecycle');const h=host({dash:'/dash',hls:'/hls',file:{720:'/file'}});let count=0;const failure=Error('destroy failed');const factory=()=>({async load(){count++;throw Error('load failed')},async destroy(){throw failure}});
  await assert.rejects(initializeOwnedSource(h,factory,()=>()=>{},()=>720),e=>e===failure);await assert.rejects(startOwnedStream(host({},h.video),{kind:'hls',url:'/other'},factory,()=>{}),e=>e===failure);assert.equal(count,1);
 });
 test(`another owner waits for disposal, and simultaneous attach is rejected (${root})`,async()=>{
  const {startOwnedStream,destroy}=await imp('engine-lifecycle');const video={},one=host({},video),two=host({},video),three=host({},video),disposal=gate(),trace=[];
  const factory=(_,emit)=>({async load(s){trace.push(s.url);emit({type:'ready'})},async destroy(){await disposal.promise;trace.push('destroy')}});
  await startOwnedStream(one,{kind:'dash',url:'/one'},factory,()=>{});await assert.rejects(startOwnedStream(two,{kind:'hls',url:'/two'},factory,()=>{}),/занят/);
  const closing=destroy(one),next=startOwnedStream(two,{kind:'hls',url:'/two'},factory,()=>{}),competing=assert.rejects(startOwnedStream(three,{kind:'hls',url:'/three'},factory,()=>{}),/занят/);await tick();assert.deepEqual(trace,['/one']);disposal.resolve();await closing;await next;await competing;assert.deepEqual(trace,['/one','destroy','/two']);await destroy(two);
 });
 test(`deferred restart canceled while waiting for disposal (${root})`,async()=>{
  const {startOwnedStream,destroy,deferredInit}=await imp('engine-lifecycle');const h=host({}),disposal=gate();let inits=0;h.sourceGeneration=1;h.init=()=>{inits++};await startOwnedStream(h,{kind:'hls',url:'/one'},()=>({async load(){},destroy:()=>disposal.promise}),()=>{});const closing=destroy(h),restart=deferredInit(h),rejection=assert.rejects(restart,/отменён/);destroy(h);disposal.resolve();await closing;await rejection;assert.equal(inits,0);
 });
}
