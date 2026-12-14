const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
class Element {
 constructor(tag,attrs={},children=[],text=''){this.tagName=this.localName=tag;this.attributes=Object.entries(attrs).map(([name,value])=>({name,value}));this.childNodes=children;this.childElementCount=children.length;this.textContent=text;}
 querySelectorAll(selector){const tags=selector.split(',');return this.childNodes.flatMap(c=>[...(tags.includes(c.tagName)?[c]:[]),...c.querySelectorAll(selector)]);}
 querySelector(selector){return this.querySelectorAll(selector)[0]??null;}
}
const el=(...args)=>new Element(...args),txt=(tag,text,attrs={})=>el(tag,attrs,[],text),vast=(...children)=>el('VAST',{version:'4.3'},children);
for(const root of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(root,'typed/vendor',f+'.mjs')).href);
 test(`direct root errors and separate interactive resources (${root})`,async()=>{
  const {createVastParser}=await imp('ad-vast-parser');global.Element=Element;global.DOMParser=class{parseFromString(root){return {documentElement:root,querySelector:s=>root.querySelector(s)};}};
  try {const p=createVastParser({typeOf:v=>typeof v,normalizeUrl:v=>String(v??'').trim(),duration:()=>8});
   assert.throws(()=>p.parseVast(vast(txt('Error',' https://test.example/noad?[ERRORCODE] '),txt('Error',' ')),200),e=>e.vastCode===303&&e.rootErrors.length===1&&e.rootErrors[0]==='https://test.example/noad?[ERRORCODE]');
   const media=el('MediaFiles',{},[txt('MediaFile','https://test.example/ad.mp4',{type:'video/mp4',codec:'avc1.42E01E'}),txt('InteractiveCreativeFile','https://test.example/simid.html',{apiFramework:'SIMID',type:'text/html',variableDuration:'true'})]);
   const creative=el('Creative',{},[el('Linear',{},[media])]);const doc=p.parseVast(vast(el('Ad',{},[el('InLine',{},[txt('Error','https://test.example/aderror'),el('Creatives',{},[creative])])])),200);
   const c=doc.ads[0].creatives[0];assert.equal(c.mediaFiles.length,1);assert.equal(c.mediaFiles[0].codec,'avc1.42E01E');assert.deepEqual(c.interactiveCreativeFiles,[{uri:'https://test.example/simid.html',type:'text/html',apiFramework:'SIMID',variableDuration:true}]);
  }finally{delete global.Element;delete global.DOMParser;}
 });
 test(`root and nested no-ad beacons deduplicated (${root})`,async()=>{
  const {createVastResolver}=await imp('ad-vast-resolver');const reports=[];let nested=false;const parse=x=>{if(x==='empty')throw Object.assign(Error('no ads'),{vastCode:303,rootErrors:['root-error','root-error']});return x;};
  const r=createVastResolver({request:async url=>({data:nested&&url==='root'?{ads:[{type:'wrapper',vastAdTagURI:'nested',errors:['parent','root-error']}]}:'empty'}),normalizeUrl:x=>x,parse,adsFromResponse:r=>parse(r.data).ads,mergeWrapper(){},isInline:a=>a.type==='inline',sequenced:()=>[],standalone:a=>a,spread:x=>x,iterate:x=>{const it=x[Symbol.iterator]();return {s(){},n:()=>it.next(),e:e=>{throw e},f(){}}},createModel:ads=>({ads}),reportError:(u,c)=>reports.push([u,c])});
  await assert.rejects(r.fetch('root'),e=>e.vastCode===303);assert.deepEqual(reports,[[['root-error'],303]]);reports.length=0;nested=true;await assert.rejects(r.fetch('root'),e=>e.vastCode===303);assert.deepEqual(reports,[[['parent','root-error'],303]]);
 });
 test(`video preferred to VPAID, unsupported codecs and frameworks excluded (${root})`,async()=>{
  const {createCreativeSelector}=await imp('ad-creative-selection');const probes=[];const select=createCreativeSelector({video:{canPlayType:t=>{probes.push(t);return t.includes('badcodec')?'':'probably';}},trim:v=>typeof v==='string'?v.trim():'',scriptType:/javascript/i,imageType:/image\//,spread:x=>x,destructure:x=>x})({getBoundingClientRect:()=>({width:640,height:360})});
  const mp4=(uri,width,height,extra={})=>({uri,width,height,type:'video/mp4',...extra});const files=[{uri:'https://test.example/legacy.js',type:'application/javascript',apiFramework:'VPAID',width:640,height:360},mp4('bad.mp4',640,360,{codec:'badcodec'}),mp4('javascript:bad',640,360),mp4('simid.mp4',640,360,{apiFramework:'SIMID'}),mp4('unknown.mp4',undefined,undefined),mp4('large.mp4',1920,1080),mp4('best.mp4',640,360,{codec:'avc1.42E01E'})];const ad={creatives:[{type:'linear',mediaFiles:files}]};assert.equal(select(ad),2);assert.equal(ad.creatives[0].mediaFiles[0].uri,'best.mp4');assert.ok(probes.includes('video/mp4; codecs="avc1.42E01E"'));assert.ok(!('playability' in files[0]));
  const legacy={creatives:[{type:'linear',mediaFiles:[files[0]]}]};assert.equal(select(legacy),1);assert.equal(legacy.creatives[0].mediaFiles[0].apiFramework,'VPAID');
 });
}
