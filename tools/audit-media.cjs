'use strict';
// Inventory selected build inputs and installed dependency declarations, not production output.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const graph=require('./current-graph.json');
const rows=require('../src/standalone/dash-entry-modules/modules.json');
const {classify}=require('./media-bundle.cjs');
const pkg=require('../package.json');
const legacyTyped=graph.typedSources.filter(file=>/^(vendor\/(hls|dash)|media\/(hls|dash))/.test(file));
const groups=rows.filter(row=>['hls','dash','753'].includes(row.group)||row.key==='player/factory-8461').map(({group,key,file})=>({group,key,file}));
const legacyDependencies=Object.keys({...pkg.dependencies,...pkg.devDependencies}).filter(name=>name==='hls.js'||name==='dashjs');
const prepared=path.join(root,'.build/vite-input');
const available=fs.existsSync(path.join(prepared,'shaka-entry.mjs'));
const inputs=[];const retiredFiles=[];
function scan(folder){for(const entry of fs.readdirSync(folder,{withFileTypes:true})){
 const file=path.join(folder,entry.name);if(entry.isDirectory()){scan(file);continue;}
 const rel=path.relative(prepared,file).replace(/\\/g,'/');
 if(classify(rel)==='legacy')retiredFiles.push(rel);
 if(!rel.endsWith('.mjs'))continue;
 const lines=fs.readFileSync(file,'utf8').split(/\r?\n/);
 const references=lines.flatMap((line,index)=>/vendor--hls|factories\/(hls|dash|753)\/|loadChunk\(["'](?:hls|dash|753)["']\)|FLoaderWithAltAudioFix|WORKER_TYPED_SOURCES|WORKER_INLINE_SOURCE|player--factory-8461|from\s+["'](?:hls\.js|dashjs)["']/.test(line)?[index+1]:[]);
 if(references.length)inputs.push({file:rel,references});
}}
if(available)scan(prepared);
const report={scope:'Selected source graph and prepared Vite inputs; not a production bundle',legacyTypedCount:legacyTyped.length,legacyTyped,legacyGroups:groups,legacyDependencies,prepared:available,preparedReferences:inputs,retiredFiles,rollupTreeshake:false,cleanGraph:legacyTyped.length===0&&groups.length===0&&legacyDependencies.length===0&&available&&!inputs.length&&!retiredFiles.length,blockers:['Real SDK typecheck, production build and browser playback have not been verified in this environment.','External captions on live manifests are not supported by the current Shaka adapter.','Real P2P transfer and DRM licenses require separate validation.']};
if(require.main===module){
 try {
  const bundle=process.argv.includes('--bundle')?require('./media-bundle.cjs').readInventory(path.join(root,'dist-vite')):undefined;
  console.log(JSON.stringify(bundle?{...report,bundle}:report,null,2));
  if(process.argv.includes('--require-clean')&&(!report.cleanGraph||bundle&&!bundle.cleanShakaBundle))process.exitCode=1;
 } catch(error){console.error(error.message);process.exitCode=2;}
}
module.exports=report;
