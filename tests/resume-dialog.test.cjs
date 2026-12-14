const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
for(const root of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(root,'typed',f+'.mjs')).href);
 test(`native resume choice guards playback, clears progress only on restart (${root})`,async()=>{
  const {showContentResume,shouldTrackContentProgress}=await imp('ui/player-actions');const {playPause}=await imp('playback/controller');
  const make=()=>{const trace=[];let choose,dismiss;const host={resumeBookmark:173,videoElement:{duration:600,currentTime:173,paused:true},source:{live:false,_options:{time:173}},cp:{message:{resume(text,c,d){trace.push(text);choose=c;dismiss=d},hide(){trace.push('hide')}}},clearContentProgress(){trace.push('clear')},set time(value){trace.push(value);this.videoElement.currentTime=value},play(){trace.push('play')}};return {host,trace,choose:v=>choose(v),dismiss:()=>dismiss()};};
  const a=make();assert.equal(showContentResume(a.host,{},false,()=>a.trace.push('reset')),true);assert.equal(a.host.resumePending,true);assert.equal(shouldTrackContentProgress(a.host),false);playPause(a.host,'keyboard');assert.deepEqual(a.trace,['Вы остановились на 02:53.']);a.choose(false);assert.deepEqual(a.trace,['Вы остановились на 02:53.','play']);assert.equal(a.host.resumePending,false);
  const b=make();showContentResume(b.host,{},false,()=>b.trace.push('reset'));b.choose(true);assert.deepEqual(b.trace,['Вы остановились на 02:53.','clear','reset',0,'play']);assert.equal(b.host.source._options.time,0);
  const c=make();showContentResume(c.host,{},false,()=>{});c.dismiss();assert.equal(c.host.resumePending,false);assert.equal(c.host.videoElement.currentTime,173);assert.equal(c.trace.length,1);
  for(const [config,live] of [[{resumePrompt:false},false],[{doNotSaveProgress:true},false],[{},true]])assert.equal(showContentResume(make().host,config,live,()=>{}),false);
 });
}
