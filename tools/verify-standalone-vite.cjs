// Run only after an actual Vite build, not after preparation of the input graph.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
  const out=path.resolve(__dirname,'../dist-vite'),entry=path.join(out,'entry.mjs');
  for(const name of ['entry.mjs','entry.mjs.map','index.html'])assert.ok(fs.existsSync(path.join(out,name)),name);
  assert.ok(fs.readdirSync(path.join(out,'chunks')).some(f=>f.endsWith('.mjs')));
  assert.equal(fs.existsSync(path.join(out,'factories')),false);
  const api=await import(pathToFileURL(entry).href);
  assert.equal(typeof api.loadVenomNative,'function');
  require('./css-assets.cjs').verifyAssets(out);
  const inventory=require('./media-bundle.cjs').readInventory(out);
  if(process.argv.includes('--shaka')) {assert.equal(typeof api.loadShakaProvider,'function');assert.equal(inventory.mode,'shaka');assert.ok(inventory.hasShaka,'Shaka SDK not found in rendered modules');assert.ok(inventory.cleanShakaBundle,'Legacy transport found in production output');}
  const features=JSON.parse(fs.readFileSync(path.join(out,'feature-bundle.json'),'utf8'));
  const profile=JSON.parse(fs.readFileSync(path.join(out,'feature-build.json'),'utf8'));
  assert.deepEqual(features.excluded,profile.excluded);
  for(const feature of features.features)if(feature.excluded)assert.ok(feature.files.every(file=>!file.rendered.length),feature.id);
  console.log('Rendered media module records:',JSON.stringify(inventory.renderedModuleRecords));
  console.log('Vite output and exported loader verified; browser playback not tested');
})().catch(error=>{console.error(error);process.exitCode=1;});
