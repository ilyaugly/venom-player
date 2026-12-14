const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {spawn,spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');

test('root redirects to production directory, preserving relative assets and query', {timeout:10000}, async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'venom246-http-'));
 fs.copyFileSync(path.join(root,'serve.cjs'),path.join(dir,'serve.cjs'));
 fs.mkdirSync(path.join(dir,'dist-vite/chunks'),{recursive:true});
 fs.copyFileSync(path.join(root,'.build/vite-public/index.html'),path.join(dir,'dist-vite/index.html'));
 for(const [name,body] of [['entry.mjs',"export const provider=()=>import('./chunks/sdk.mjs');"],['chunks/sdk.mjs','export const sdk=true;'],['sample.mp4','0123456789']])fs.writeFileSync(path.join(dir,'dist-vite',name),body);
 const server=spawn(process.execPath,['serve.cjs'],{cwd:dir,env:{...process.env,PORT:'0'},stdio:['ignore','pipe','inherit']});
 try{
  const base=await new Promise((resolve,reject)=>{server.stdout.once('data',d=>resolve(d.toString().trim()));server.once('error',reject);server.once('exit',c=>reject(Error(`server exited ${c}`)));});
  for(const name of ['','dist-vite']){
   const redirect=await fetch(base+name+'?stream=hls&theme=classic',{redirect:'manual'});
   assert.equal(redirect.status,302);assert.equal(redirect.headers.get('location'),'/dist-vite/?stream=hls&theme=classic');
  }
  const page=await fetch(base+'?stream=hls&theme=classic');assert.equal(page.status,200);assert.equal(page.url,base+'dist-vite/?stream=hls&theme=classic');
  const html=await page.text();const spec=html.match(/import\('([^']+)'\)/)[1];assert.equal(spec,'./entry.mjs');
  const entry=await fetch(new URL(spec,page.url));assert.equal(entry.status,200);assert.match(entry.headers.get('content-type'),/javascript/);
  const chunkSpec=(await entry.text()).match(/import\('([^']+)'\)/)[1];const chunk=await fetch(new URL(chunkSpec,entry.url));assert.equal(chunk.status,200);assert.match(await chunk.text(),/sdk=true/);
  const media=await fetch(new URL('./sample.mp4',page.url),{headers:{Range:'bytes=0-3'}});assert.equal(media.status,206);assert.equal(await media.text(),'0123');
  assert.equal((await fetch(new URL('./missing.mjs',page.url))).status,404);
 } finally {server.kill();await new Promise(resolve=>server.once('close',resolve));fs.rmSync(dir,{recursive:true,force:true});}
});

test('demo contains one Apple stream and seven skins, without fixture media',()=>{
 const html=fs.readFileSync(path.join(root,'.build/vite-public/index.html'),'utf8');
 assert.equal(html,fs.readFileSync(path.join(root,'demo/index.html'),'utf8'));
 assert.deepEqual([...html.matchAll(/<option value="([^"]+)"/g)].map(x=>x[1]),['ruclassic','venom','classic','modern','metro','simple','tuber']);
 assert.match(html,/https:\/\/devstreaming-cdn\.apple\.com\/videos\/streaming\/examples\/bipbop_adv_example_hevc\/master\.m3u8/);
 assert.equal((html.match(/<select\b/g)||[]).length,1);
 assert.doesNotMatch(html,/fixtures|test-streams|<section|id="mode"/);
 for(const name of ['sample.mp4','fixtures'])assert.equal(fs.existsSync(path.join(root,'.build/vite-public',name)),false);
});
