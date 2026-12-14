const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url'),{EventEmitter}=require('node:events');
for(const root of ['dist','.build/vite-input']) {
 const imp=f=>import(pathToFileURL(path.resolve(root,'typed/vendor',f+'.mjs')).href);
 test(`skip at actual media time, including zero and fractional offsets (${root})`,async()=>{
  const {createAdVideoCreative}=await imp('ad-playback-creatives');
  const {VideoCreative}=createAdVideoCreative({m(){},d(ctor,desc){for(const x of desc) if(x.value) ctor.prototype[x.key]=x.value;return ctor;},a:()=>()=>{},b:()=>({mark:x=>x}),A:()=>function(){},M:(target,event,fn)=>target.addEventListener(event,fn),on:{AdSkippableStateChange:'ready',AdSkipped:'skip'}});
  for(const offset of [0,2.125]){const e=new EventEmitter();const video=new EventTarget();video.currentTime=0;let handlers,stops=0,skips=0,ready=0;Object.assign(e,{_skipOffset:offset,_hasPlayed:true,video,_makeSkip:(c,t,r,s)=>{handlers={r,s};assert.equal(t,offset)},stopAd(){stops++;this._hasStopped=true;}});e.on('ready',()=>ready++);e.on('skip',()=>skips++);VideoCreative.prototype._skipButton.call(e);if(offset){handlers.r();handlers.s();assert.equal(skips,0);video.currentTime=2.124;video.dispatchEvent(new Event('timeupdate'));assert.equal(ready,0);video.currentTime=2.125;video.dispatchEvent(new Event('timeupdate'));}assert.equal(ready,1);handlers.s();handlers.s();assert.equal(skips,1);assert.equal(stops,1);}
 });
 test(`stopped media load rejects and late bridge response cannot attach (${root})`,async()=>{
  const {createAdVideoCreative}=await imp('ad-playback-creatives');
  const {createAdDomHelpers}=await imp('ad-dom-media');const {M,D}=createAdDomHelpers(true);let resolveBridge;
  const media=new EventTarget();let cleared=0;Object.assign(media,{src:'',pause(){},removeAttribute(){this.src='';cleared++},load(){}});
  const on={AdError:'errorAd',AdStopped:'stopped',AdLoaded:'loaded'};
  const {VideoCreative}=createAdVideoCreative({m(){},d(ctor,desc){for(const x of desc) if(x.value) ctor.prototype[x.key]=x.value;return ctor;},a:()=>()=>{},b:()=>({mark:x=>x}),A:()=>function(){},M,D,tt:()=>media,N:()=>new EventTarget(),wn:{},Ot:{isReady:()=>true,request:()=>new Promise(r=>resolveBridge=r)},on});
  const e=new EventEmitter();Object.assign(e,{logger(){},container:{appendChild(){},innerHTML:''},_ac:new AbortController(),stopAd:VideoCreative.prototype.stopAd});let stopped=0;e.on('stopped',()=>stopped++);
  const pending=VideoCreative.prototype.load.call(e,{uri:'ad.mp4'});const failure=assert.rejects(pending,/Ad stopped/);await Promise.resolve();await e.stopAd();await failure;resolveBridge({data:'late.mp4'});await new Promise(r=>setImmediate(r));assert.equal(media.src,'');assert.equal(cleared,1);assert.equal(stopped,1);
 });
 test(`network bridge timeout and bounded credential retry (${root})`,async()=>{
  const {createAdNetworkTransport}=await imp('ad-network-transport');let bridge=true,requests=[];
  const t=createAdNetworkTransport({Ot:{isReady:()=>bridge,request:()=>new Promise(()=>{})},Tt:()=>({get:async(url,opts)=>{requests.push(opts);if(opts.withCredentials)throw new Error('Network Error');return {status:200,data:'ok'}}}),ve:()=>Promise.resolve(),N(){}});
  await assert.rejects(t.St('https://example.test/ad',15,true),e=>e.code==='ETIMEDOUT');bridge=false;assert.equal((await t.St('https://example.test/ad',100,true)).data,'ok');assert.equal(requests.length,2);assert.equal(requests[1].withCredentials,false);assert.ok(requests[1].timeout<=requests[0].timeout);
 });
 test(`missing and unsupported MediaFile does not throw (${root})`,async()=>{
  const {createCreativeSelector}=await imp('ad-creative-selection');const select=createCreativeSelector({video:{canPlayType:t=>t==='video/mp4'?'probably':''},trim:v=>typeof v==='string'?v.trim():'',scriptType:/javascript/i,imageType:/image\//,spread:x=>x,destructure:x=>x})({getBoundingClientRect:()=>({width:640,height:360})});
  for(const files of [undefined,null,[],[null],[{type:'video/unsupported',uri:'ad'}],[{type:'application/javascript',uri:'ad'}]])assert.equal(select({creatives:[{type:'linear',mediaFiles:files}]}),0);
  const good={creatives:[{type:'linear',mediaFiles:[{type:'video/mp4',uri:'video.mp4',width:640}]}]};assert.equal(select(good),2);assert.equal(good.creatives[0].mediaFiles[0].uri,'video.mp4');
 });
 test(`default ad skip UI is frame-driven and removes stale button (${root})`,async()=>{
  const {createAdControls}=await imp('ad-controls-queue');const events=new EventEmitter();let removed=0,ready=0,skipped=0,appended=0;const button={classList:{add(){}},remove(){removed++},onclick:null};const {he}=createAdControls(()=>button,{HM:'1',iv:'2',cL:'3',vu:'4'});he({appendChild(){appended++}},2.125,()=>ready++,()=>skipped++,events);events.emit('AdStarted');assert.equal(appended,1);events.emit('vast.position',2);assert.equal(button.onclick,null);events.emit('vast.position',2.125);assert.equal(ready,1);const click=button.onclick;click();click();assert.equal(skipped,1);assert.equal(removed,1);assert.equal(events.listenerCount('vast.position'),0);
 });
}
