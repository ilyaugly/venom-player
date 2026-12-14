const {test}=require('node:test'), assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const tick=()=>new Promise(r=>setImmediate(r));
const fatal={type:'error',error:{code:'STREAM',message:'fatal',fatal:true}};
const tracks={qualities:[{id:'q',height:1080}],quality:'q',audio:[{id:'a',label:'Русский',language:'ru'}],audioId:'a',subtitles:[{id:'t',label:'English',language:'en'}],subtitleId:'t'};
function host(options){return {_options:options,_url:null,video:Object.assign(new EventTarget(),{currentTime:42,playbackRate:1,paused:true}),events:{QUALITY:'quality'},emitted:[],emit(...args){this.emitted.push(args)},initFile(file,quality){return {file,quality}},removeAllListeners(){}};}
for(const root of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(root,'typed',f+'.mjs')).href);
 test(`fallback carries current preferences and native menu reset (${root})`,async()=>{
  const {initializeOwnedSource}=await imp('media/source-selection'),{destroy}=await imp('media/engine-lifecycle');const h=host({dash:'/dash',hls:'/hls',file:{1080:'/mp4'},quality:720});const loads=[],emitters=[];const factory=(_,emit)=>{emitters.push(emit);return {async load(s){loads.push(s)},getTracks:()=>tracks,async destroy(){}}};
  await initializeOwnedSource(h,factory,()=>()=>{},()=>720);emitters[0](fatal);await tick();assert.equal(loads[1].preferences.quality,1080);assert.deepEqual(loads[1].preferences.audio,tracks.audio[0]);assert.deepEqual(loads[1].preferences.subtitle,tracks.subtitles[0]);assert.equal(h.streamAudioPreferenceEngine,h.streamEngine);emitters[1](fatal);await tick();assert.deepEqual(h.emitted,[['streamNative',undefined],['quality',{file:{1080:'/mp4'},quality:1080}]]);await destroy(h);
 });
 test(`ad preferences survive multiple releases and are consumed once (${root})`,async()=>{
  const {initializeOwnedSource}=await imp('media/source-selection'),{destroy,rememberOwnedAdPosition,deferredInit}=await imp('media/engine-lifecycle');const h=host({hls:'/hls'}),loads=[];h.init=()=>initializeOwnedSource(h,()=>({async load(s){loads.push(s)},getTracks:()=>tracks,async destroy(){}}),()=>()=>{},()=>720);await h.init();rememberOwnedAdPosition(h);await destroy(h);rememberOwnedAdPosition(h);await destroy(h);await deferredInit(h);assert.equal(loads[1].preferences.quality,1080);assert.equal(loads[1].startTime,42);assert.equal(h.streamAdPreferences,undefined);await destroy(h,true);
 });
 test(`track identity is checked, duplicate labels never guessed (${root})`,async()=>{
  const {matchStreamTrack,streamPreferences}=await imp('media/engine-contract');const old=tracks.audio[0];assert.equal(matchStreamTrack([{id:'a',label:'Other',language:'en'}],old),undefined);const replacement={...old,id:'b'};assert.equal(matchStreamTrack([replacement],old),replacement);assert.equal(matchStreamTrack([replacement,{...old,id:'c'}],old),undefined);assert.equal(matchStreamTrack([replacement,old],old),old);assert.equal(streamPreferences({...tracks,quality:'auto',subtitleId:null}).subtitle,null);
 });
 test(`SDK snapshot restores selections before first publication (${root})`,async()=>{
  const {ShakaSource}=await imp('media/shaka-engine');let abr=true;const audio=[{id:7,active:false,label:'Русский',language:'ru',roles:[]},{id:8,active:true,label:'English',language:'en',roles:[]}],text=[{id:9,active:true,label:'English',language:'en'}],video=[{active:true,width:1280,height:720,bandwidth:100},{active:false,width:1920,height:1080,bandwidth:200}];const events=[];
  const sdk={async attach(){},async load(){},async destroy(){},getAudioTracks:()=>audio,getVideoTracks:()=>video,getTextTracks:()=>text,selectAudioTrack(t){audio.forEach(v=>v.active=v===t)},selectVideoTrack(t){video.forEach(v=>v.active=v===t)},selectTextTrack(t){text.forEach(v=>v.active=v===t)},isAbrEnabled:()=>abr,setAbrEnabled(v){abr=v;return true},isLive:()=>false,seekRange:()=>({start:0,end:90}),subscribe(){return ()=>{}}};
  const source=new ShakaSource({},sdk,e=>events.push(e));await source.load({kind:'hls',url:'/hls',initialQuality:720,preferredSubtitle:'English',preferences:{quality:1080,audio:tracks.audio[0],subtitle:null}});assert.deepEqual(events.map(e=>e.type),['live','tracks','ready']);assert.equal(events[1].tracks.qualities.find(t=>t.id===events[1].tracks.quality).height,1080);assert.equal(events[1].tracks.audio.find(t=>t.id===events[1].tracks.audioId).label,'Русский');assert.equal(events[1].tracks.subtitleId,null);await source.destroy();
 });
 test(`renew transfers snapshot before asynchronous initialization, once (${root})`,async()=>{
  const {createPlayerRenew}=await imp('ui/player-actions'),{consumeRenewPreferences}=await imp('media/engine-lifecycle');const config={id:1};const h={source:{streamEngine:{getTracks:()=>tracks}},destroy(){this.source.streamEngine=undefined},constructor:function(c){this.config=c}};const next=createPlayerRenew().call(h,config);assert.equal(next.config,config);assert.equal(consumeRenewPreferences(next).quality,1080);assert.equal(consumeRenewPreferences(next),undefined);
 });
 test(`stale menu callbacks cannot select tracks or persist subtitle (${root})`,async()=>{
  const {createStreamMenuUpdater}=await imp('ui/track-menu');let current=true,quality,cc,radial,calls=0;const engine={getTracks:()=>tracks,selectQuality(){calls++},selectSubtitle(){calls++}};const panel={makeQuality(o){quality=o.change},button:{setIcon(){}},updateQuality(){},selectQuality(){calls++},makeCC(_,fn){cc=fn},markCC(){}};const menu={makeQuality(o){radial=o.change},updateQuality(){}};const update=createStreamMenuUpdater(engine,panel,()=>menu,'off',true,()=>calls++,()=>current);update();current=false;quality(1080);cc('English');radial(1080);update();assert.equal(calls,0);
 });
 test(`cancellation during deferred init suppresses stale quality (${root})`,async()=>{
  const {deferredInit,destroy}=await imp('media/engine-lifecycle');const h=host({});h.sourceGeneration=1;h.streamDisposal=Promise.resolve();let resolve;h.init=()=>{h.sourceGeneration++;return new Promise(r=>resolve=r)};const pending=deferredInit(h);const rejection=assert.rejects(pending,/отменён/);await tick();await destroy(h);resolve({active:720});await rejection;assert.deepEqual(h.emitted,[]);
 });
}
