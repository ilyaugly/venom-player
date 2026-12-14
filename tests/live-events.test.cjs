const {test}=require('node:test'), assert=require('node:assert/strict'), path=require('node:path'), {pathToFileURL}=require('node:url');
const fs=require('node:fs');let ts;try{ts=require('typescript')}catch{ts=require(path.join(require('node:child_process').execFileSync(process.platform==='win32'?'npm.cmd':'npm',['root','-g'],{encoding:'utf8',shell:process.platform==='win32'}).trim(),'typescript'))}
function adMethod(root,name,deps){
 const file=path.join(root,'factories/player/player--public-api.mjs'),tree=ts.createSourceFile(file,fs.readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.JS),found=[];
 const visit=node=>{if(ts.isBinaryExpression(node)&&node.operatorToken.kind===ts.SyntaxKind.EqualsToken&&ts.isPropertyAccessExpression(node.left)&&node.left.expression.getText(tree)==='n'&&node.left.name.text===name&&ts.isFunctionExpression(node.right))found.push(node.right.getText(tree));ts.forEachChild(node,visit)};visit(tree);assert.equal(found.length,1);return Function(...Object.keys(deps),'return ('+found[0]+');')(...Object.values(deps));
}
const gate=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return {promise,resolve,reject}};
const tick=()=>new Promise(resolve=>setImmediate(resolve));
for(const root of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(root,'typed',f+'.mjs')).href);
 test(`manifest changes publish Live once per transition (${root})`,async()=>{
  const {ShakaSource}=await imp('media/shaka-engine');let live=true,notify,unsubscribed=false;const events=[];
  const sdk={attach:async()=>{},load:async()=>{},destroy:async()=>{},subscribe:f=>{notify=f;return ()=>{unsubscribed=true}},getAudioTracks:()=>[],getVideoTracks:()=>[],getTextTracks:()=>[],isAbrEnabled:()=>true,isLive:()=>live,seekRange:()=>({start:100,end:160})};
  const source=new ShakaSource({},sdk,e=>events.push(e));await source.load({kind:'dash',url:'/live.mpd'});notify('manifest');live=false;notify('manifest');notify('manifest');notify('tracks');live=true;notify('tracks');assert.deepEqual(events.filter(e=>e.type==='live').map(e=>e.live),[true,false,true]);await source.destroy();assert.ok(unsubscribed);live=false;notify('manifest');assert.deepEqual(events.filter(e=>e.type==='live').map(e=>e.live),[true,false,true]);
 });
 test(`first TV deferred load coalesces and rejects cancellation before attach (${root})`,async()=>{
  const {deferredInit,destroy}=await imp('media/engine-lifecycle');let calls=0;const h={_url:null,streamOwnsSubtitles:true,events:{QUALITY:'quality'},removeAllListeners(){},emit(){throw Error('stale quality')},init(){calls++}};
  const first=deferredInit(h),second=deferredInit(h);assert.equal(first,second);const failed=assert.rejects(first,/отменён/);destroy(h);await failed;assert.equal(calls,0);
 });
 test(`first TV deferred load cancels while loading; new generation may start (${root})`,async()=>{
  const {deferredInit,destroy}=await imp('media/engine-lifecycle');let calls=0;const pending=gate(),trace=[];const h={_url:null,streamOwnsSubtitles:true,events:{QUALITY:'quality'},removeAllListeners(){},emit:(...args)=>trace.push(args),init(){this.sourceGeneration=(this.sourceGeneration||0)+1;calls++;return calls===1?pending.promise:{active:1080}}};
  const first=deferredInit(h),failed=assert.rejects(first,/отменён/);await tick();assert.equal(deferredInit(h),first);destroy(h);const next=deferredInit(h);assert.notEqual(first,next);await next;pending.resolve({active:720});await failed;assert.equal(calls,2);assert.deepEqual(trace,[['quality',{active:1080}]]);
 });
 test(`TV deferred load rejection is shared and retryable (${root})`,async()=>{
  const {deferredInit}=await imp('media/engine-lifecycle');let calls=0;const trace=[],h={_url:null,streamOwnsSubtitles:true,events:{QUALITY:'quality'},emit:(...a)=>trace.push(a),init(){calls++;if(calls===1)throw Error('load failed');return {active:720}}};
  const one=deferredInit(h);assert.equal(deferredInit(h),one);await assert.rejects(one,/load failed/);await deferredInit(h);assert.equal(calls,2);assert.deepEqual(trace,[['quality',{active:720}]]);
 });
 test(`deferred TV control binds Live and returns to VOD without recreating the panel (${root})`,async()=>{
  const {bindStreamLiveControls}=await imp('ui/player-actions'),{createOwnedStreamObserver}=await imp('media/engine-state');const trace=[],listeners=new Map();let range={start:100,end:160};const source={streamOwnsSubtitles:true,events:{AUDIO_LIST:'audioList',AUDIO_SWITCH:'audioSwitch',ERROR:'error'},on(n,fn){listeners.set(n,fn)},off(n,fn){assert.equal(listeners.get(n),fn);listeners.delete(n)},emit(n,v){listeners.get(n)?.(v)}};const panel={setStreamLiveMode:(layout,live,go)=>{assert.equal(layout,'theme');trace.push(['mode',live]);if(live)go()},setDuration:v=>trace.push(['duration',v]),setCurrentTime:v=>trace.push(['time',v]),updateLive:v=>trace.push(['edge',v])};const host={source,cp:panel,ui:{layout:'theme'},videoElement:{duration:Infinity,currentTime:145},toLive(){trace.push(['go'])}};const cleanup=bindStreamLiveControls(host),observe=createOwnedStreamObserver(source);source.streamEngine={getLiveWindow:()=>range};observe({type:'live',live:true});assert.deepEqual(trace.splice(0),[['mode',true],['go'],['duration',60],['time',45],['edge',true]]);range=null;host.videoElement.duration=180;observe({type:'live',live:false});assert.deepEqual(trace.splice(0),[['mode',false],['duration',180],['time',145]]);host.source={};observe({type:'live',live:true});assert.deepEqual(trace,[]);cleanup();assert.equal(listeners.size,0);
 });
 test(`Live to native file resets source classification and ignores VOD bookmark for explicit live (${root})`,async()=>{
  const {initializeOwnedSource}=await imp('media/source-selection'),{createOwnedStreamObserver}=await imp('media/engine-state');const trace=[];let notify;const host={_options:{hls:'/live',file:{720:'/file'},time:54,live:true},_url:null,live:true,video:{currentTime:140,paused:true,playbackRate:1,addEventListener(){},removeEventListener(){}},events:{QUALITY:'quality',ERROR:'error'},emit:(...a)=>trace.push(a),initFile(){return 'native'}};
  await initializeOwnedSource(host,(_video,emit)=>({async load(opts){assert.equal(opts.startTime,undefined);notify=emit;emit({type:'live',live:true})},getTracks(){return {audio:[],subtitles:[],qualities:[],quality:'auto',audioId:null,subtitleId:null}},async destroy(){}}),()=>createOwnedStreamObserver(host),()=>720);
  notify({type:'error',error:{fatal:true,code:'1',message:'fatal'}});await tick();await tick();assert.equal(host.live,false);assert.equal(host.streamEngine,undefined);assert.deepEqual(trace.filter(r=>r[0]==='streamLive'),[['streamLive',true],['streamLive',false]]);
 });
 test(`shared TV preroll and pending load never save ad progress (${root})`,async()=>{
  const {shouldTrackContentProgress}=await imp('ui/player-actions');const host={source:{streamOwnsSubtitles:true},videoElement:{duration:120,currentTime:20}};
  assert.equal(shouldTrackContentProgress(host),false);host.source.streamEngine={};host.source.sourcePending=1;assert.equal(shouldTrackContentProgress(host),false);delete host.source.sourcePending;host.isAds=true;assert.equal(shouldTrackContentProgress(host),false);host.isAds=false;host.source.live=true;assert.equal(shouldTrackContentProgress(host),false);host.source.live=false;assert.equal(shouldTrackContentProgress(host),true);host.videoElement.duration=Infinity;assert.equal(shouldTrackContentProgress(host),false);host.source={};assert.equal(shouldTrackContentProgress(host),true);
 });
 test(`original Live widget is mounted once and time display restores preferences (${root})`,async()=>{
  const {createControlPanelClass}=await imp('ui/player-controls'),{createTimeDisplayClass}=await imp('ui/playback-controls');const trace=[];
  const Q={A:{read:(k,d)=>k==='.isCountdown'?true:d}};const g={jD:el=>{el.hidden=true},WU:el=>{el.hidden=false}};const cls={A:value=>value};
  class Live{constructor(layout,go){assert.equal(layout,'theme');this.button={parentElement:{hidden:false}};this.go=go;trace.push('mount')}update(active){this.active=active}}
  const Time=createTimeDisplayClass(cls,Q,g,{}, {A:{}},{},String,{},'--');const remaining=Object.create(Time.prototype);remaining.el={};
  const args=Array(32).fill(undefined);args[1]=Live;args[6]=g;args[31]=cls;const Panel=createControlPanelClass(...args);const panel=Object.create(Panel.prototype);panel.remaining=remaining;
  panel.setStreamLiveMode('theme',true,()=>trace.push('go'));assert.equal(panel.live.button.parentElement.hidden,false);assert.equal(remaining.isCountdown,false);assert.equal(remaining.withTotal,false);panel.live.go();panel.updateLive(true);assert.equal(remaining.el.hidden,true);
  panel.setStreamLiveMode('theme',false,()=>{});assert.equal(panel.live.button.parentElement.hidden,true);assert.equal(remaining.el.hidden,false);assert.equal(remaining.isCountdown,true);assert.equal(remaining.withTotal,true);panel.setStreamLiveMode('theme',true,()=>{});assert.equal(panel.live.button.parentElement.hidden,false);assert.deepEqual(trace,['mount','go']);
 });
 test(`TV first VAST load rejects through existing roll handler, stale callbacks ignored (${root})`,async()=>{
  const lifecycleOps=await imp('media/engine-lifecycle'),trace=[];const hi={log(){},warn(){}};const load=adMethod(root,'loadVAST',{lifecycleOps,hi,b:{lB:true},Pi(){},Ti:'pre',xi:'unreliable'});
  const makeHost=()=>{const source={_url:null,streamOwnsSubtitles:true,destroy(){lifecycleOps.destroy(this)}};return {source,isAds:true,isPlayAllowed:true,videoElement:{paused:true,removeAttribute(){}},ui:{badNews:{hide(){}}},_makeRollName:()=>'',_linearStats(){},adMode(){trace.push('mode')}}};
  const host=makeHost(),failure=Error('VAST failed');load.call(host,{load(){throw failure}},'/ad',1,'pre',false,e=>trace.push(e));await tick();assert.deepEqual(trace.splice(0),[failure]);
  const pending=gate(),next=makeHost();load.call(next,{load:()=>pending.promise,startAd(){trace.push('start');return Promise.resolve()}},'/ad',1,'pre',false,e=>trace.push(e));await tick();next.source.destroy();pending.resolve();await tick();assert.deepEqual(trace,[]);
 });
 test(`TV first adEnd handles rejection and does not play replaced source (${root})`,async()=>{
  const trace=[],hi={warn:(...args)=>{if(args[0]==='content resume err')trace.push(args[1])}};const end=adMethod(root,'adEnd',{hi,b:{lB:true},Ti:'pre',Oi:'middle',Si:'download',ke:{Q:{}}});const pending=gate(),source={streamOwnsSubtitles:true,deferredInit:()=>pending.promise};const makeHost=()=>({source,isAds:true,isPlayedBeforeAds:true,counters:{impression:1},resumeAfterAd(){this.isAds=false},cp:{},play(){trace.push('play')}});
  const host=makeHost();end.call(host,false,'pre',true);host.source={};pending.resolve();await tick();assert.deepEqual(trace,[]);
  const failure=Error('first init failed'),second=makeHost();second.source={streamOwnsSubtitles:true,deferredInit:()=>Promise.reject(failure)};end.call(second,false,'pre',true);await tick();assert.deepEqual(trace,[failure]);
 });
}
