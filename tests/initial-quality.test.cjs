const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
function fixture(live=false){
 let abr=true,notify;const trace=[],video=[{active:true,width:1280,height:720,bandwidth:1000},{active:false,width:1920,height:1080,bandwidth:2000}],text=[{id:1,active:false,label:'Русский',language:'ru'}];
 const sdk={async attach(){},async load(){trace.push('load');},async destroy(){trace.push('destroy');},getAudioTracks:()=>[],getVideoTracks:()=>video,getTextTracks:()=>text,selectAudioTrack(){},selectVideoTrack(t){video.forEach(v=>v.active=v===t);notify('tracks');},selectTextTrack(t){text.forEach(v=>v.active=v===t);notify('tracks');},isAbrEnabled:()=>abr,setAbrEnabled(v){abr=v;notify('tracks');return true;},isLive:()=>live,seekRange:()=>({start:0,end:90}),subscribe(fn){notify=fn;return ()=>{};},async addTextTrack(url,language,kind,mime,codec,label){trace.push([url,language,kind,mime,codec,label]);if(url==='/bad.vtt')throw Error('missing');const track={id:text.length+1,active:false,label,language};text.push(track);notify('tracks');return track;}};
 return {sdk,trace,text};
}
for(const root of ['dist','.build/vite-input']){
 const imp=file=>import(pathToFileURL(path.resolve(root,'typed',file+'.mjs')).href);
 test(`initial quality policy and external subtitles share the first track snapshot (${root})`,async()=>{
  const {ShakaSource}=await imp('media/shaka-engine');const {createStreamMenuUpdater}=await imp('ui/track-menu');const f=fixture(),events=[];
  const source=new ShakaSource({},f.sdk,e=>events.push(e));
  await source.load({kind:'dash',url:'/manifest.mpd',initialQuality:1080,chooseInitialQuality(requested,heights){assert.equal(requested,1080);assert.deepEqual(heights,[720,1080]);return 720;},externalSubtitles:[{name:'Русский',url:'/ru.vtt',language:'ru',mimeType:'text/vtt'},{name:'Broken',url:'/bad.vtt'},{name:'English',url:'/en.vtt',language:'en'}],preferredSubtitle:'Русский (2)'});
  assert.deepEqual(events.map(x=>x.type),['live','tracks','ready','error']);assert.equal(events[3].error.code,'EXTERNAL_SUBTITLE');assert.equal(events[3].error.fatal,false);
  const tracks=events[1].tracks;assert.equal(tracks.quality,tracks.qualities[0].id);assert.equal(tracks.subtitleId,'text:2');assert.equal(tracks.subtitles.length,3);assert.deepEqual(f.trace[1],['/ru.vtt','ru','subtitle','text/vtt',undefined,'Русский']);
  let menu,marked,active;const persisted=[];
  const update=createStreamMenuUpdater(source,{makeQuality(o){active=o.active;},button:{setIcon(){}},updateQuality(){},makeCC(labels,cb){assert.deepEqual(labels,['Русский','Русский (2)','English']);menu=cb;},markCC(i){marked=i;}},()=>undefined,'Выкл.',true,label=>persisted.push(label));
  update();assert.equal(active,720);assert.equal(marked,1);menu('English');update();assert.equal(source.getTracks().subtitleId,'text:3');assert.equal(marked,2);menu('Выкл.');update();assert.equal(marked,-1);assert.deepEqual(persisted,['English','Выкл.']);await source.destroy();
 });
 test(`live external restriction and Shaka routing (${root})`,async()=>{
  const {ShakaSource}=await imp('media/shaka-engine');const {canUseOwnedSource,createOwnedStreamObserver}=await imp('media/engine-state');const f=fixture(true),events=[];const cc=[{name:'Русский',url:'/ru.vtt'}];
  assert.equal(canUseOwnedSource({hls:'/live.m3u8',live:true,cc}),true);assert.equal(canUseOwnedSource({hls:'/vod.m3u8',cc}),true);assert.equal(canUseOwnedSource({hls:'/one',dash:'/two'}),true);assert.equal(canUseOwnedSource({hls:'/one',file:{720:'/file'}}),true);
  const source=new ShakaSource({},f.sdk,e=>events.push(e));await source.load({kind:'hls',url:'/live.m3u8',externalSubtitles:cc,initialQuality:'auto'});assert.deepEqual(f.trace,['load']);assert.equal(events[0].live,true);assert.equal(events[1].tracks.subtitles.length,1);assert.equal(events[3].error.fatal,false);const warnings=[];const owner={events:{ERROR:'error'},emit:(...args)=>warnings.push(args)};createOwnedStreamObserver(owner)(events[3]);assert.equal(owner.streamWarnings[0],events[3].error);assert.deepEqual(warnings,[['streamWarning',events[3].error]]);await source.destroy();
 });
 test(`cancellation during external subtitle loading (${root})`,async()=>{
  const {ShakaSource}=await imp('media/shaka-engine');const f=fixture(),events=[];let entered,resolve;const gate=new Promise(r=>entered=r);f.sdk.addTextTrack=()=>{entered();return new Promise(r=>resolve=r);};
  const source=new ShakaSource({},f.sdk,e=>events.push(e));const loading=source.load({kind:'hls',url:'/one',externalSubtitles:[{name:'Russian',url:'/ru.vtt'},{name:'English',url:'/en.vtt'}]});const rejection=assert.rejects(loading,/закрыт/);await gate;await source.destroy();resolve();await rejection;assert.deepEqual(events,[]);assert.deepEqual(f.trace,['load','destroy']);
 });
}
