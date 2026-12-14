const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
for(const root of ['dist','.build/vite-input']){
 const imp=rel=>import(pathToFileURL(path.resolve(root,'typed',rel+'.mjs')).href);
 test(`Ruclassic time display updates once per displayed second (${root})`,async()=>{
  const {createTimeDisplayClass}=await imp('ui/playback-controls');const Time=createTimeDisplayClass({A:x=>x},{A:{}},{},{},{A:{}},{},String,{},'--');
  const time=Object.create(Time.prototype);time.ruclassic=true;time.withTotal=true;let writes=0,label='';time.el={get textContent(){return label},set textContent(v){writes++;label=v}};
  for(let i=0;i<30;i++)time.update(2900,317+i/100);assert.equal(writes,1);assert.equal(label,'0:05:17 / 00:48:20');time.update(2900,318);assert.equal(writes,2);assert.equal(label,'0:05:18 / 00:48:20');time.update(Infinity,Infinity);assert.equal(label,'0:00:00 / 00:00:00');
 });
 test(`Ruclassic CC visibility reacts to track list, not DOM mutation (${root})`,async()=>{
  const {bindRuclassicControls}=await imp('ui/player-actions');let value=['off'],subscriber;const tracks={get value(){return value},set value(v){value=v;subscriber(v)},subscribe(fn){subscriber=fn}};let writes=0,hidden=false;const button={setAttribute(){},get hidden(){return hidden},set hidden(v){writes++;hidden=v}};const cleanup=[];const host={ui:{layout:{SubtitleBtn:{icon:''},mount(){}}},cp:{settings:{ctrl:{ls:{cc:tracks}}}},wrapper:{querySelector(){return null},querySelectorAll(){return []},addEventListener(){},removeEventListener(){},ownerDocument:{createElement(){return button}}},set use(cb){cleanup.push(cb)}};
  bindRuclassicControls(host);assert.equal(hidden,true);assert.equal(writes,1);tracks.value=['off'];assert.equal(writes,1);tracks.value=['off','Русский'];assert.equal(hidden,false);assert.equal(writes,2);cleanup.forEach(fn=>fn());tracks.value=['off'];assert.equal(writes,2);
 });
}
test('scoped Ruclassic reference geometry, responsive menu and no live backdrop filter',()=>{
 const css=fs.readFileSync('src/standalone/css-modules/themesRuclassicStylesCss.mts','utf8');assert.match(css,/--ruclassic-play-width:67px/);assert.match(css,/--ruclassic-bar-height:32px/);assert.match(css,/height:45px/);assert.match(css,/width:65px/);assert.match(css,/\.menu_1Lr\.overlay_2WR\{margin:0/);assert.match(css,/time_pkH\.hideOnMini_wxn\{display:inline-block!important/);assert.doesNotMatch(css,/backdrop-filter:/);
});
