const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url'),{EventEmitter}=require('node:events');
const NS='http://www.iab.net/videosuite/vmap';
const el=(localName,attrs={},children=[],textContent='',namespaceURI=NS)=>({localName,namespaceURI,children,textContent,getAttribute:k=>attrs[k]??null,hasAttribute:k=>k in attrs});
const ad=(id,offset,url,attrs={},sourceAttrs={})=>el('AdBreak',{breakId:id,timeOffset:offset,breakType:'linear',...attrs},[el('AdSource',sourceAttrs,[el('AdTagURI',{templateType:'vast3'},[],url)])]);
const doc=(nodes,rootAttrs={version:'1.0'})=>({parseFromString:()=>({documentElement:el('VMAP',rootAttrs,nodes),getElementsByTagName:()=>[]})});
for(const root of ['dist','.build/vite-input']){
 const imp=()=>import(pathToFileURL(path.resolve(root,'typed/vendor/ad-vmap.mjs')).href);
 test(`VMAP namespace, relative URI and unsupported entries (${root})`,async()=>{
  const {parseVmap,parseVmapOffset}=await imp();const cfg={xml:'<xml/>',baseUrl:'https://example.test/ads/schedule.xml'};
  const rows=parseVmap(cfg,doc([ad('pre','start','a.xml'),ad('mid','00:01:02.5','/mid.xml'),ad('percent','50%','p.xml'),ad('post','end','post.xml'),ad('invalid','110%','no.xml'),ad('repeat','start','no.xml',{repeatAfter:'00:00:10'}),ad('nonlinear','start','no.xml',{breakType:'nonlinear'}),ad('bad-url','start','javascript:alert(1)'),ad('no-redirect','start','no.xml',{}, {followRedirects:'false'})]));
  assert.deepEqual(rows.map(x=>[x.id,x.offset,x.url]),[['pre',{kind:'start'},'https://example.test/ads/a.xml'],['mid',{kind:'seconds',value:62.5},'https://example.test/mid.xml'],['percent',{kind:'percent',value:50},'https://example.test/ads/p.xml'],['post',{kind:'end'},'https://example.test/ads/post.xml']]);
  assert.deepEqual(parseVmapOffset('0%'),{kind:'start'});assert.deepEqual(parseVmapOffset('100%'),{kind:'end'});assert.equal(parseVmapOffset('00:60:00'),undefined);assert.equal(parseVmapOffset('#2'),undefined);
  assert.throws(()=>parseVmap(cfg,doc([],{version:'2.0'})),/expected VMAP/);assert.throws(()=>parseVmap({...cfg,xml:'<!DOCTYPE x>'},doc([])),/invalid XML/);
 });
 test(`chronological VOD breaks are consumed once (${root})`,async()=>{
  const {VmapSchedule}=await imp();const list=new VmapSchedule([{id:'pct',offset:{kind:'percent',value:50},url:'pct'},{id:'early',offset:{kind:'seconds',value:2},url:'early'},{id:'pre',offset:{kind:'start'},url:'pre'},{id:'post',offset:{kind:'end'},url:'post'},{id:'later',offset:{kind:'seconds',value:6},url:'later'}]);
  assert.equal(list.take('pre').id,'pre');assert.equal(list.take('pre'),undefined);assert.equal(list.take('middle',1,10),undefined);assert.equal(list.take('middle',8,10).id,'early');assert.equal(list.take('middle',8,10).id,'pct');assert.equal(list.take('middle',8,10).id,'later');assert.equal(list.take('middle',1,10),undefined);assert.equal(list.take('middle',8,10),undefined);assert.equal(list.take('post').id,'post');assert.equal(list.take('post'),undefined);
 });
 test(`existing VAST cycle handles pre, multiple midrolls and post without replay (${root})`,async()=>{
  const {bindVmap}=await imp();const host=new EventEmitter(),trace=[];const v={duration:8,currentTime:0,paused:true,ended:false,seeking:false};Object.assign(host,{videoElement:v,source:{live:false},ads:{},isAds:false,suppressAd:()=>false,adMode(phase){trace.push('pause:'+phase);v.paused=true;},playAd(){this.isAds=true;trace.push(this.ads.rolls.urls[0]);},play(){trace.push('resume');v.paused=false;}});
  const schedule=bindVmap(host,[{id:'p',offset:{kind:'start'},url:'pre'},{id:'m1',offset:{kind:'seconds',value:2},url:'mid1'},{id:'m2',offset:{kind:'percent',value:50},url:'mid2'},{id:'end',offset:{kind:'end'},url:'post'}]);
  const end=phase=>{host.isAds=false;assert.equal(schedule.finish(phase),true);};host.adOnPlay();end('pre');v.currentTime=5;v.seeking=true;host.emit('timeupdate');assert.deepEqual(trace,['pause:pre','pre','resume']);v.seeking=false;host.emit('timeupdate');end('middle');end('middle');v.currentTime=1;host.emit('timeupdate');v.currentTime=5;host.emit('timeupdate');v.currentTime=8;v.ended=true;v.paused=true;host.emit('ended');end('post');assert.deepEqual(trace,['pause:pre','pre','resume','pause:middle','mid1','pause:middle','mid2','resume','pause:post','post']);host.emit('ended');assert.equal(trace.length,10);schedule.destroy();assert.equal(host.listenerCount('timeupdate'),0);assert.equal(host.listenerCount('playing'),0);assert.equal(host.listenerCount('ended'),0);assert.equal(schedule.finish('post'),false);
 });
 test(`no VMAP midroll on live/paused content and destroy prevents pending breaks (${root})`,async()=>{
  const {bindVmap}=await imp();const host=new EventEmitter(),v={duration:8,currentTime:4,paused:true,ended:false,seeking:false};let calls=0;Object.assign(host,{videoElement:v,source:{live:false},ads:{},suppressAd:()=>false,adMode(){calls++},playAd(){},play(){}});const sched=bindVmap(host,[{id:'x',offset:{kind:'seconds',value:2},url:'x'}]);host.emit('timeupdate');v.paused=false;host.source.live=true;host.emit('playing');assert.equal(calls,0);sched.destroy();host.source.live=false;host.emit('timeupdate');assert.equal(calls,0);
 });
}
