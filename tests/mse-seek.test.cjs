const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
for(const root of ['dist','.build/vite-input']) {
 const imp=f=>import(pathToFileURL(path.resolve(root,'typed',f+'.mjs')).href);
 test(`MSE seek without src, zero, bounds and latest position (${root})`,async()=>{
  const {setTime,seekFraction,seekPlaybackClock}=await imp('playback/controller');
  const videoElement={src:'',duration:634,currentTime:22,paused:true},updates=[];
  const host={source:{live:false,streamEngine:{getLiveWindow:()=>null}},videoElement,cp:{setCurrentTime:t=>updates.push(t)},set time(t){setTime(this,t)},once(){throw Error('Stale retry must not be registered')}};
  const seek=f=>seekFraction(host,videoElement,f,()=>1,(t,i)=>Math.round(t/i)*i);
  seek(259/634);assert.equal(videoElement.currentTime,259);assert.equal(updates.at(-1),259);
  seek(0);assert.equal(videoElement.currentTime,0);setTime(host,999);assert.equal(videoElement.currentTime,634);
  seek(-1);assert.equal(videoElement.currentTime,0);seek(.5);assert.equal(videoElement.currentTime,317);
  seek(NaN);setTime(host,Infinity);assert.equal(videoElement.currentTime,317);
  seekFraction(host,videoElement,.25,()=>0,()=>{throw Error('invalid step')});assert.equal(videoElement.currentTime,158.5);
  seekPlaybackClock(host,videoElement,'00:00');assert.equal(videoElement.currentTime,0);
  seekPlaybackClock(host,videoElement,'4:19');assert.equal(videoElement.currentTime,259);
  host.source.sourcePending=1;seek(.5);assert.equal(videoElement.currentTime,259);delete host.source.sourcePending;
  host.isAds=true;host.isPlayAllowed=false;setTime(host,10);assert.equal(videoElement.currentTime,259);host.isPlayAllowed=true;setTime(host,20);assert.equal(videoElement.currentTime,20);host.isAds=false;
  host.source={live:false};videoElement.src='/sample.mp4';setTime(host,10);assert.equal(videoElement.currentTime,10);
 });
 test(`pointer click, drag, cancellation and cleanup commit actual seek (${root})`,async()=>{
  const {bindTimelinePointerSeek}=await imp('ui/playback-controls');const {setTime,seekFraction}=await imp('playback/controller');
  const doc=new EventTarget(),rail=new EventTarget();rail.ownerDocument=doc;rail.getBoundingClientRect=()=>({left:100,width:500});
  let captured;rail.setPointerCapture=id=>captured=id;rail.hasPointerCapture=id=>captured===id;rail.releasePointerCapture=()=>captured=undefined;
  const videoElement={src:'',duration:600,currentTime:22,paused:false};const player={source:{streamEngine:{},live:false},videoElement,set time(t){setTime(this,t)}};const seeks=[];
  const host={wrap:rail,isDragging:false,updateTooltip(){},update(){},endDrag(){this.isDragging=false},changeHandler(v){seeks.push(v);seekFraction(player,videoElement,v,()=>1,(t)=>Math.round(t));}};
  const emit=(target,type,x,extra={})=>{const event=new Event(type,{cancelable:true});Object.assign(event,{pointerId:1,isPrimary:true,button:0,pointerType:'mouse',clientX:x,...extra});target.dispatchEvent(event);};
  const dispose=bindTimelinePointerSeek(host);
  emit(rail,'pointermove',350);assert.equal(videoElement.currentTime,22);
  emit(rail,'pointerdown',350);emit(doc,'pointerup',350);assert.equal(videoElement.currentTime,300);assert.deepEqual(seeks,[.5]);
  emit(rail,'pointerdown',300);emit(rail,'pointermove',500);assert.equal(videoElement.currentTime,300);emit(doc,'pointerup',700);assert.equal(videoElement.currentTime,600);assert.equal(seeks.length,2);
  emit(rail,'pointerdown',200);emit(doc,'pointercancel',200);assert.equal(seeks.length,2);assert.equal(host.isDragging,false);
  emit(rail,'pointerdown',200,{button:2});emit(doc,'pointerup',200);assert.equal(seeks.length,2);
  emit(rail,'pointerdown',200);host.cancelSeek();emit(doc,'pointerup',200);assert.equal(seeks.length,2);assert.equal(host.isDragging,false);
  dispose();emit(rail,'pointerdown',200);emit(doc,'pointerup',200);assert.equal(seeks.length,2);
 });
 test(`Public API accepts explicit zero seconds (${root})`,()=>{
  const text=fs.readFileSync(path.join(root,'factories/player/player--public-api.mjs'),'utf8');assert.match(text,/if \(typeof t === "number"\)\s*return this\.time = t/);
 });
}
