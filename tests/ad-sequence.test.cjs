const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),{pathToFileURL}=require('node:url'),{EventEmitter}=require('node:events');
for(const root of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(root,'typed/vendor',f+'.mjs')).href);
 test(`single sequenced creative is not discarded by a single-ad Wrapper (${root})`,async()=>{
  const {createVastResolver}=await imp('ad-vast-resolver');const requests=[];
  const r=createVastResolver({request:async url=>{requests.push(url);return {status:200,data:{ads:[{type:'inline',id:'only',sequence:1}]}};},normalizeUrl:x=>x,parse:x=>x,adsFromResponse:r=>r.data.ads,mergeWrapper(){},isInline:a=>a.type==='inline',sequenced:a=>a.filter(x=>x.sequence),standalone:a=>a.filter(x=>!x.sequence),spread:a=>a,iterate:a=>{const it=a[Symbol.iterator]();return {s(){},n:()=>it.next(),e:e=>{throw e},f(){}}},createModel:ads=>({ads})});
  const ads=await r.resolveWrapper({type:'wrapper',vastAdTagURI:'next',allowMultipleAds:false},5);assert.equal(ads[0].id,'only');assert.deepEqual(requests,['next']);
 });
 test(`network error retains useful detail but strips URL (${root})`,async()=>{
  const {createVastResolver}=await imp('ad-vast-resolver');let error=Object.assign(new Error('Network Error'),{response:{status:403}});const r=createVastResolver({request:async()=>{throw error;},normalizeUrl:x=>x});
  await assert.rejects(r.fetch('root'),e=>e.vastCode===300&&e.message.includes('HTTP 403'));
  error=new Error('Network Error https://example.test/secret?token=123');await assert.rejects(r.fetch('root'),e=>e.vastCode===300&&e.message.includes('Network Error')&&!e.message.includes('token'));
 });
 test(`public API preserves error code, message and diagnostic events (${root})`,()=>{
  const src=fs.readFileSync(path.join(root,'factories/player/player--public-api.mjs'),'utf8');const start=src.indexOf('n.setAdListeners = ')+ 'n.setAdListeners = '.length;const end=src.indexOf(', n.playDownloadRoll',start);assert.ok(end>start);
  const bind=Function('je','hi','return ('+src.slice(start,end)+')')(['AdError','AdStopped'],{log(){}});const inner=new EventEmitter(),outer=new EventEmitter(),events=[];for(const name of ['AdError','AdRequest','AdParsed','AdCreativeError','AdStopped'])outer.on(name,data=>events.push([name,data]));bind.call(outer,inner,'linear','tag');inner.emit('AdRequest');inner.emit('AdError','load timeout',402);inner.emit('AdCreativeError',Error('no file'),403);inner.emit('AdStopped');assert.deepEqual(events,[['AdRequest',{type:'linear',url:'tag'}],['AdError',{type:'linear',url:'tag',message:'load timeout',code:402}],['AdCreativeError',{type:'linear',url:'tag',message:'no file',code:403}],['AdStopped',{type:'linear',url:'tag'}]]);
 });
}
