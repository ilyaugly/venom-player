const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {createCssProfile}=require('../tools/css-profile.cjs');
const {writeAssets,verifyAssets}=require('../tools/css-assets.cjs');
const {manifests,profile}=require('../tools/feature-profile.cjs');
const root=path.join(__dirname,'..'),rows=require('../src/standalone/dash-entry-modules/modules.json').filter(r=>r.source.startsWith('../css-modules/'));
const pattern=/\.push\(\[(\d+),\s*("(?:[^"\\]|\\.)*")/g;
function make(mode,excluded=[]){const css=createCssProfile({...profile('full'),excluded},mode),output={};for(const row of rows){const source=fs.readFileSync(path.resolve(root,'src/standalone/dash-entry-modules',row.source),'utf8');output[row.file]=css.transform(row,source);}return {css,output,report:css.report()};}
test('external records exactly match profiled inline CSS and preserve IDs',()=>{
 for(const excluded of [[],manifests.map(m=>m.id),['playlist','volume']]){
  const inline=make('inline',excluded),external=make('external',excluded);
  assert.deepEqual(external.css.assets,inline.css.assets);assert.deepEqual(external.report,inline.report);
  for(const [name,source] of Object.entries(external.output)){
   assert.deepEqual([...source.matchAll(pattern)].map(m=>m[1]),[...inline.output[name].matchAll(pattern)].map(m=>m[1]));
   assert.ok([...source.matchAll(pattern)].every(m=>JSON.parse(m[2]).startsWith('__venom_css_asset__:css/')));
  }
  assert.equal(external.css.assets.reduce((n,a)=>n+a.bytes,0),external.report.outputBytes);
 }
});
test('emitted CSS assets are verified and corruption rejected',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'venom-css-'));try{
  const {css}=make('inline',['subtitle-style']);const manifest=writeAssets(dir,css);assert.deepEqual(verifyAssets(dir),manifest);
  assert.equal(new Set(manifest.assets.map(a=>a.file)).size,33);fs.appendFileSync(path.join(dir,manifest.assets[0].path),'broken');assert.throws(()=>verifyAssets(dir),/CSS asset mismatch/);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('optional notification factory is present only in enabled graph',()=>{
 const full=require('../tools/current-graph.json').typedSources;assert.ok(full.includes('ui/notification-factory.ts'));
 const prev=process.env.VENOM_EXCLUDE;try{process.env.VENOM_EXCLUDE='notifications';const p=profile('custom');assert.ok(p.omittedFiles.includes('ui/notification-factory.ts'));assert.ok(!p.retainedSharedFactories.includes('notifications'));}finally{if(prev===undefined)delete process.env.VENOM_EXCLUDE;else process.env.VENOM_EXCLUDE=prev;}
});
test('external CSS loads atomically, retries and restores imported copies',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'venom-external-')),oldMode=process.env.VENOM_CSS_MODE,originalFetch=global.fetch;
 try{
  const {build}=require('../tools/build-current.cjs'),{pathToFileURL}=require('node:url');
  process.env.VENOM_CSS_MODE='external';build(dir,true,profile('full'));
  const manifest=verifyAssets(dir),loader=await import(pathToFileURL(path.join(dir,'css-assets.mjs')).href);
  const listModules=await Promise.all(rows.map(async r=>(await import(pathToFileURL(path.join(dir,'factories',r.group,r.file)).href))[r.export]));
  const expected=new Map(manifest.assets.map(a=>['__venom_css_asset__:'+a.path,fs.readFileSync(path.join(dir,a.path),'utf8')]));
  const before=listModules.map(list=>list.map(e=>[...e]));
  assert.ok(before.flat().filter(e=>expected.has(e[1])).length>manifest.assets.length,'imported CSS copies must be tested');
  let fail=true,calls=0;
  global.fetch=async (url,options)=>{calls++;const name=url.pathname.slice(1);const a=manifest.assets.find(a=>a.path===name);assert.ok(a);assert.equal(options.integrity,'sha256-'+Buffer.from(a.sha256,'hex').toString('base64'));if(fail&&name===manifest.assets[0].path)return new Response('',{status:404});return new Response(expected.get('__venom_css_asset__:'+name));};
  await assert.rejects(loader.hydrateCss('https://example.test/'),/CSS asset unavailable/);
  assert.deepEqual(listModules.map(list=>list.map(e=>[...e])),before);
  fail=false;await loader.hydrateCss('https://example.test/');
  assert.deepEqual(listModules.map(list=>list.map(e=>[...e])),before.map(list=>list.map(e=>{e[1]=expected.get(e[1])??e[1];return e;})));
  const count=calls;await loader.hydrateCss('https://example.test/');assert.equal(calls,count);
 }finally{global.fetch=originalFetch;if(oldMode===undefined)delete process.env.VENOM_CSS_MODE;else process.env.VENOM_CSS_MODE=oldMode;fs.rmSync(dir,{recursive:true,force:true});}
});
