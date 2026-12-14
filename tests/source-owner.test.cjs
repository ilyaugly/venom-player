const {test}=require('node:test'), assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const gate=()=>{let resolve;const promise=new Promise(a=>resolve=a);return {promise,resolve};};
const tick=()=>new Promise(resolve=>setImmediate(resolve));
for(const root of ['dist','.build/vite-input']){
 const imp=file=>import(pathToFileURL(path.resolve(root,'typed',file+'.mjs')).href);
 test(`source owner serializes destroy and reattach, ignores stale events (${root})`,async()=>{
  const {startOwnedStream,destroy}=await imp('media/engine-lifecycle');const {getType}=await imp('media/engine-state');
  const host={video:{},_url:null,removeAllListeners(){},events:{QUALITY:'quality'},emit(){}};
  const attach=gate(),disposal=gate(),seen=[],trace=[];let stale;
  const first=(video,observe)=>{assert.equal(video,host.video);stale=observe;return {load:()=>attach.promise,destroy:()=>{trace.push('dispose');return disposal.promise;}};};
  const loading=startOwnedStream(host,{kind:'hls',url:'/one.m3u8'},first,e=>seen.push(e));const rejected=assert.rejects(loading,/отменён/);await tick();
  assert.equal(getType(host), 'shaka_hls');await assert.rejects(startOwnedStream(host,{kind:'dash',url:'/two.mpd'},first,()=>{}),/активен/);
  const closing=destroy(host,true);stale({type:'ready'});assert.deepEqual(seen,[]);assert.equal(host.streamEngine,undefined);
  const second=startOwnedStream(host,{kind:'dash',url:'/two.mpd'},(video,observe)=>({async load(){trace.push('load2');observe({type:'ready'});},async destroy(){trace.push('dispose2');}}),e=>seen.push(e));
  attach.resolve();await rejected;await tick();assert.deepEqual(trace,['dispose']);disposal.resolve();await closing;await second;
  assert.equal(getType(host),'shaka_dash');assert.equal(host._url,'/two.mpd');assert.deepEqual(seen,[{type:'ready'}]);await destroy(host);assert.deepEqual(trace,['dispose','load2','dispose2']);
 });
 test(`load failure, cancellation before factory and existing transport guard (${root})`,async()=>{
  const {startOwnedStream,destroy,deferredInit}=await imp('media/engine-lifecycle');let calls=0;const host={video:{},_url:null,removeAllListeners(){},events:{QUALITY:'quality'},emit(){},init(){calls++;}};
  const error=new Error('load failed'),factory=()=>({async load(){throw error;},async destroy(){calls++;}});
  host.hls={};await assert.rejects(startOwnedStream(host,{kind:'hls',url:'/one'},factory,()=>{}),/активен/);delete host.hls;
  const canceled=startOwnedStream(host,{kind:'hls',url:'/one'},()=>{throw Error('must not construct');},()=>{});destroy(host);await assert.rejects(canceled,/отменён/);
  await assert.rejects(startOwnedStream(host,{kind:'hls',url:'/one'},factory,()=>{}),e=>e===error);assert.equal(calls,1);assert.equal(host.streamEngine,undefined);assert.equal(host._url,null);
  await deferredInit(host);assert.equal(calls,2);
 });
 test(`original audio menu, duplicate labels, stable IDs, active selection and event mapping (${root})`,async()=>{
  const {createOwnedStreamObserver}=await imp('media/engine-state'),ops=await imp('media/audio-tracks'),{createPlayerMakeSoundtracks}=await imp('ui/player-actions');
  let audio=[{id:'a',label:'Русский'},{id:'b',label:'Русский'},{id:'c',label:'English'}],audioId='a';const trace=[];
  const tracks=()=>({audio,audioId,qualities:[],subtitles:[],quality:'auto',subtitleId:null});
  const host={_url:'/one',events:{AUDIO_LIST:'audioList',AUDIO_SWITCH:'audioSwitch',ERROR:'error'},audioBlacklist:[],audioOrder:[1,0,2],streamEngine:{getTracks:tracks,selectAudio(id){audioId=id;publish();}},isAudioBlocked(name){return ops.isAudioBlocked(this,name);},transformAudioList(names){ops.transformAudioList(this,names,n=>Array.from({length:n},(_,i)=>i));},audioIndexFromOriginal(index){return ops.audioIndexFromOriginal(this,index);},get originalAudio(){return ops.getOriginalAudio(this);},set audio(index){ops.setAudio(this,index);},emit(name,value){trace.push([name,value]);}};
  const observe=createOwnedStreamObserver(host),publish=()=>observe({type:'tracks',tracks:tracks()});
  publish();assert.deepEqual(host.audioList,['Русский','Русский (2)','English']);assert.deepEqual(host.streamAudioIds,['b','a','c']);assert.deepEqual(trace[1],['audioSwitch',1]);
  let menu;const panel={makeSound(list,change,active){menu={list,change,active};}};
  const make=createPlayerMakeSoundtracks({e:()=>false},()=>()=>{},{A:{getDefaultTrackIndex:()=>1}});
  make.call({source:host},host.audioList,panel);assert.equal(menu.active,1);menu.change(0);assert.equal(audioId,'b');assert.ok(trace.some(row=>row[0]==='audioSwitch'&&row[1]===0));
  const count=trace.filter(x=>x[0]==='audioList').length;audio.reverse();publish();assert.equal(trace.filter(x=>x[0]==='audioList').length,count);menu.change(1);assert.equal(audioId,'a');
  const old=menu.change;audio=audio.filter(x=>x.id!=='b');publish();assert.throws(()=>old(0),/недоступна/);
  observe({type:'live',live:true});assert.equal(host.live,true);observe({type:'error',error:{code:'123',message:'test',fatal:false}});observe({type:'error',error:{code:'456',message:'fatal',fatal:true}});assert.deepEqual(trace.filter(x=>x[0]==='error'),[['error',{by:'shaka',code:'456',message:'fatal',url:'/one'}]]);
 });
}
