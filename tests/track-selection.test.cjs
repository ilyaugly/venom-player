const {test}=require('node:test');const assert=require('node:assert/strict');const path=require('node:path');const {pathToFileURL}=require('node:url');
const roots=['dist','.build/vite-input'];
function fixture(){
 let abr=true, live=true, notify;const trace=[];const audio=[{active:true,language:'ru',label:'Озвучка',roles:['main'],codecs:'aac',channelsCount:2},{active:false,language:'ru',label:'Озвучка',roles:['main'],codecs:'aac',channelsCount:6}];
 const video=[{active:true,width:1280,height:720,bandwidth:2e6,codecs:'avc1'},{active:false,width:1920,height:1080,bandwidth:4e6,codecs:'avc1'}], text=[{id:11,active:false,label:'Русский',language:'ru'}];
 const sdk={attach:async el=>trace.push(['attach',el]),load:async(...args)=>trace.push(['load',...args]),destroy:async()=>trace.push(['destroy']),getAudioTracks:()=>audio.map(x=>({...x})),getVideoTracks:()=>video.map(x=>({...x})),getTextTracks:()=>text.map(x=>({...x})),selectAudioTrack(t){trace.push(['audio',t.channelsCount]);audio.forEach(x=>x.active=x.channelsCount===t.channelsCount);},selectVideoTrack(t,clear){trace.push(['video',t.height,clear]);video.forEach(x=>x.active=x.height===t.height);},selectTextTrack(t){trace.push(['text',t?.id??null]);text.forEach(x=>x.active=x.id===t?.id);},isAbrEnabled:()=>abr,setAbrEnabled(v){abr=v;return true;},isLive:()=>live,seekRange:()=>({start:60,end:120}),subscribe(fn){notify=fn;return ()=>trace.push(['unsubscribe']);}};
 return {sdk,trace,audio,video,text,emit:(...args)=>notify(...args),setLive:v=>live=v};
}
for(const root of roots){
 const imp=file=>import(pathToFileURL(path.resolve(root,'typed/media',file+'.mjs')).href);
 test(`Shaka source track selection and existing Venom audio/live boundary (${root})`,async()=>{
  const {ShakaSource}=await imp('shaka-engine');const audioOps=await imp('audio-tracks');const {getLiveEdge}=await imp('engine-state');const f=fixture(),el={},events=[];
  const streamEngine=new ShakaSource(el,f.sdk,e=>events.push(e));await streamEngine.load({kind:'hls',url:'/local.m3u8',startTime:25});
  assert.deepEqual(f.trace.slice(0,2),[['attach',el],['load','/local.m3u8',25,'application/vnd.apple.mpegurl']]);assert.deepEqual(events.map(x=>x.type),['live','tracks','ready']);
  const tracks=streamEngine.getTracks();assert.equal(tracks.audio.length,2);assert.notEqual(tracks.audio[0].id,tracks.audio[1].id);assert.equal(tracks.quality,'auto');
  // Duplicate visible names must still resolve to distinct stable IDs after reordering.
  const host={streamEngine,audioBlacklist:[],audioOrder:[1,0],isAudioBlocked:()=>false,audioIndexToOriginal(i){return audioOps.audioIndexToOriginal(this,i);}};
  audioOps.transformAudioList(host,tracks.audio.map(x=>x.label),n=>Array.from({length:n},(_,i)=>i));
  assert.equal(audioOps.audioIndexFromOriginal(host,0),1);f.audio.reverse();audioOps.setAudio(host,0);assert.deepEqual(f.trace.at(-1),['audio',6]);assert.equal(audioOps.getOriginalAudio(host),0);assert.equal(audioOps.audioIndexFromOriginal(host,0),0);
  streamEngine.selectQuality(tracks.qualities[1].id);assert.deepEqual(f.trace.at(-1),['video',1080,false]);assert.equal(streamEngine.getTracks().quality,tracks.qualities[1].id);streamEngine.selectQuality('auto');assert.equal(streamEngine.getTracks().quality,'auto');
  streamEngine.selectSubtitle('text:11');assert.equal(streamEngine.getTracks().subtitleId,'text:11');streamEngine.selectSubtitle(null);assert.equal(streamEngine.getTracks().subtitleId,null);
  assert.equal(getLiveEdge({streamEngine}),120);f.setLive(false);assert.equal(getLiveEdge({streamEngine,hls:{liveSyncPosition:99}}),null);
  f.emit('error',{code:123,severity:1});assert.equal(events.at(-1).error.fatal,false);const count=events.length;
  await streamEngine.destroy();await streamEngine.destroy();f.emit('tracks');assert.equal(events.length,count);assert.deepEqual(f.trace.slice(-2),[['unsubscribe'],['destroy']]);assert.equal(streamEngine.getTracks().audio.length,0);
 });
 test(`asynchronous attach cancellation and failed DASH load cleanup (${root})`,async()=>{
  const {ShakaSource}=await imp('shaka-engine');const f=fixture();let resolve;f.sdk.attach=()=>new Promise(r=>resolve=r);const events=[];
  const source=new ShakaSource({},f.sdk,e=>events.push(e));const loading=source.load({kind:'dash',url:'/local.mpd'});const failed=assert.rejects(loading,/закрыт/);await source.destroy();resolve();await failed;assert.deepEqual(f.trace,[['unsubscribe'],['destroy']]);assert.deepEqual(events,[]);
  const other=fixture(),error=new Error('load failed');other.sdk.load=async(...args)=>{other.trace.push(['load',...args]);throw error;};const second=new ShakaSource({},other.sdk,e=>events.push(e));await assert.rejects(second.load({kind:'dash',url:'/local.mpd'}),e=>e===error);assert.deepEqual(other.trace.slice(-3),[['load','/local.mpd',undefined,'application/dash+xml'],['unsubscribe'],['destroy']]);assert.deepEqual(events,[]);
 });
}
