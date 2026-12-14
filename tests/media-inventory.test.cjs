const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const vm=require('node:vm');
const media=require('../tools/media-bundle.cjs');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
test('media inventory distinguishes real SDK modules from unrelated filenames',()=>{
 for(const name of ['C:\\project\\node_modules\\hls.js\\dist\\hls.mjs','/project/.build/vite-input/factories/hls/vendor--hls.mjs','/project/.build/vite-input/typed/vendor/dash-foo.mjs','/project/node_modules/dashjs/dist/dash.js'])assert.equal(media.classify(name),'legacy',name);
 assert.equal(media.classify('/project/node_modules/shaka-player/dist/shaka-player.compiled.js'),'shaka');
 assert.equal(media.classify('/project/node_modules/p2p-media-loader-core/index.js'),'p2p');
 assert.equal(media.classify('/project/integrations/shaka-provider.mts'),null);
});
test('emitted chunk inventory counts rendered records, not removed modules',()=>{
 const bundle={'entry.mjs':{type:'chunk',fileName:'entry.mjs',modules:{'/project/node_modules/hls.js/index.js':{renderedLength:0}}},'chunks/sdk.mjs':{type:'chunk',fileName:'chunks/sdk.mjs',modules:{'/project/node_modules/shaka-player/index.js':{renderedLength:100}}}};
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'venom-inventory-'));
 try {
  fs.mkdirSync(path.join(dir,'chunks'));fs.writeFileSync(path.join(dir,'entry.mjs'),'');fs.writeFileSync(path.join(dir,'chunks/sdk.mjs'),'');
  let asset;media.plugin('/project','shaka').generateBundle.call({emitFile(x){asset=x;}},{},bundle);
  assert.equal(asset.fileName,'media-build.json');fs.writeFileSync(path.join(dir,asset.fileName),asset.source);
  let result=media.readInventory(dir);assert.equal(result.cleanShakaBundle,true);assert.equal(result.renderedModuleRecords.legacy,0);
  bundle['entry.mjs'].modules['/project/node_modules/hls.js/index.js'].renderedLength=3;
  fs.writeFileSync(path.join(dir,asset.fileName),JSON.stringify(media.inventory('/project','shaka',bundle)));
  result=media.readInventory(dir);assert.equal(result.cleanShakaBundle,false);assert.equal(result.renderedModuleRecords.legacy,1);
  fs.unlinkSync(path.join(dir,'chunks/sdk.mjs'));assert.throws(()=>media.readInventory(dir),/does not match/);
 } finally{fs.rmSync(dir,{recursive:true,force:true});}
});
