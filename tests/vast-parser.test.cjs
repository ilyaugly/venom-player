const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{spawn}=require('node:child_process');
// Minimal DOM tree double: browser DOMParser is exercised separately by the smoke test.
class Element {
 constructor(tag,attributes={},children=[],text=''){this.tagName=this.localName=tag;this.attributes=Object.entries(attributes).map(([name,value])=>({name,value}));this.childNodes=children;this.childElementCount=children.length;this.textContent=text;}
 querySelectorAll(selector){const tags=selector.split(',');return this.childNodes.flatMap(c=>[...(tags.includes(c.tagName)?[c]:[]),...c.querySelectorAll(selector)]);}
 querySelector(selector){return this.querySelectorAll(selector)[0]??null;}
}
const el=(tag,attrs={},children=[],text='')=>new Element(tag,attrs,children,text);
const txt=(tag,text,attrs={})=>el(tag,attrs,[],text);
const vast=(...children)=>el('VAST',{version:'4.3'},children);
const ad=(id,content,sequence)=>el('Ad',sequence?{id,sequence}:{id},[content]);
const wrapper=(attrs={},url='https://example.test/inline')=>el('Wrapper',attrs,[txt('VASTAdTagURI',url)]);
const linear=(attrs={})=>el('InLine',{},[txt('AdTitle','test'),el('Creatives',{},[el('Creative',{adId:'creative-1'},[txt('UniversalAdId',' id-123 ',{idRegistry:'unknown'}),el('Linear',attrs,[txt('Duration','00:00:08.500'),el('TrackingEvents',{},[txt('Tracking',' https://example.test/progress ',{event:'progress',offset:'25%'})]),el('MediaFiles',{},[txt('MediaFile','https://example.test/ad.mp4',{width:'Infinity',height:'270'})])])])])]);
for(const base of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(base,'typed/vendor',f+'.mjs')).href);
 test(`VAST 4 parser reads metadata and skip offset, rejects malformed ads (${base})`,async()=>{
  const {createVastParser}=await imp('ad-vast-parser'),{createAdBasicTimeHelpers}=await imp('ad-babel-helpers'),{createVastModel}=await imp('ad-vast-model');
  global.Element=Element;global.DOMParser=class{parseFromString(root){return {documentElement:root,querySelector:selector=>root.querySelector(selector)};}};
  try{const p=createVastParser({typeOf:v=>typeof v,normalizeUrl:v=>String(v??'').trim(),duration:createAdBasicTimeHelpers().ge});
   const doc=p.parseVast(vast(ad('bad',wrapper({},'')),ad('empty',el('Other')),ad('w',wrapper({followAdditionalWrappers:'false'})),ad('ok',linear({skipoffset:'25%'}))),200);
   assert.equal(doc.ads.length,2);assert.equal(doc.ads[0].followAdditionalWrappers,false);assert.equal(doc.ads[0].allowMultipleAds,false);
   const c=doc.ads[1].creatives[0];assert.equal(c.duration,8.5);assert.equal(c.skipOffset,2.125);assert.equal(c.adID,'creative-1');assert.deepEqual(c.universalAdIds,[{idRegistry:'unknown',value:'id-123'}]);assert.equal(c.trackingEvents[0].offset,'25%');assert.equal(c.trackingEvents[0].uri,'https://example.test/progress');assert.equal(c.mediaFiles[0].width,undefined);
   assert.equal(p.parseVast(vast(ad('ok',linear({skipoffset:'125%'}))),200).ads[0].creatives[0].skipOffset,undefined);
   assert.equal(p.parseVast(vast(ad('ok',linear({skipoffset:'00:00:03.250'}))),200).ads[0].creatives[0].skipOffset,3.25);
   assert.throws(()=>p.parseVast(el('parsererror'),200));assert.throws(()=>p.parseVast(vast(ad('bad',wrapper({},''))),200));
   assert.equal(p.parseVast(vast(ad('w',wrapper({followAdditonalWrappers:'false'}))),200).ads[0].followAdditionalWrappers,false);
   const model=createVastModel({normalizeUrl:v=>String(v??'').trim(),mergeMissing:p.mergeMissing,cloneData:p.cloneData,parseVast:p.parseVast});
   const parent=doc.ads[0],child=doc.ads[1];parent.impressions=[{uri:'https://example.test/wrapper-impression'}];parent.creatives=[{type:'linear',trackingEvents:[{event:'start',uri:'https://example.test/wrapper-start'}]}];
   const merged=model.mergeWrapper(parent,child);assert.equal(merged.impressions[0].uri,'https://example.test/wrapper-impression');assert.equal(merged.creatives[0].trackingEvents.length,2);assert.equal(merged.creatives[0].skipOffset,2.125);
  }finally{delete global.Element;delete global.DOMParser;}
 });
 test(`Wrapper limits, policy and numeric pod order (${base})`,async()=>{
  const {createVastModel}=await imp('ad-vast-model'),{createVastResolver}=await imp('ad-vast-resolver');const clone=v=>JSON.parse(JSON.stringify(v));
  const m=createVastModel({normalizeUrl:v=>v,mergeMissing(){},cloneData:clone,parseVast:v=>v});
  assert.deepEqual(m.sequenced([{sequence:'10'},{sequence:'2'},{sequence:'1'},{sequence:-1}]).map(a=>a.sequence),['1','2','10']);
  const requests=[];let replies={};const w=(id,flags={})=>({id,type:'wrapper',vastAdTagURI:id,allowMultipleAds:false,followAdditionalWrappers:true,...flags}), i=(id,sequence)=>({id,type:'inline',sequence});
  const r=createVastResolver({request:async url=>{requests.push(url);return {data:clone(replies[url]??{version:'4.3',ads:[]}),status:200}},normalizeUrl:x=>x,parse:x=>x,adsFromResponse:r=>r.data.ads,mergeWrapper(){},isInline:m.isInline,sequenced:m.sequenced,standalone:m.standalone,spread:x=>[...x],iterate:x=>{const it=x[Symbol.iterator]();return {s(){},n:()=>it.next(),e:e=>{throw e},f(){}}},createModel:(ads,version)=>({ads,version})});
  replies={root:{version:'4.3',ads:[w('a',{followAdditionalWrappers:false})]},a:{ads:[w('b'),i('good')]},b:{ads:[i('bad')]}};
  assert.equal((await r.fetch('root')).ads[0].id,'good');assert.deepEqual(requests,['root','a']);
  requests.length=0;replies={root:{version:'4.3',ads:[w('a')]},a:{ads:[i('pod',1),i('standalone'),i('second')]}};assert.equal((await r.fetch('root')).ads[0].id,'standalone');
  requests.length=0;replies={root:{version:'4.3',ads:[w('a')]},a:{ads:[w('a')]}};await assert.rejects(r.fetch('root'),/no resolved ads/);assert.equal(requests.length,6);
  requests.length=0;await assert.rejects(r.fetch('root',{maxRedirects:-1}));assert.deepEqual(requests,['root']);
  requests.length=0;assert.deepEqual(await r.resolveWrapper(w('')),[]);assert.equal(requests.length,0);
 });
}
