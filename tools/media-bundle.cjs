'use strict';
// Inventory Rollup's rendered modules, not a byte-pattern scan of minified JS.
const path = require('node:path');
const fs = require('node:fs');
function classify(id) {
  const name = id.replace(/\\/g,'/');
  if (/(?:^|\/)node_modules\/(?:hls\.js|dashjs)(?:\/|$)/.test(name) || /(?:^|\/)(?:typed\/(?:vendor|media)\/(?:hls|dash)[^/]*|factories\/(?:hls|dash|753)\/)/.test(name) || /(?:^|\/)factories\/player\/player--factory-8461\.mjs$/.test(name)) return 'legacy';
  if (/(?:^|\/)node_modules\/shaka-player(?:\/|$)/.test(name)) return 'shaka';
  if (/(?:^|\/)node_modules\/p2p-media-loader-[^/]+(?:\/|$)/.test(name)) return 'p2p';
  return null;
}
function inventory(root, mode, bundle) {
  const chunks = Object.values(bundle).filter(x=>x.type==='chunk').map(chunk=>({
    file:chunk.fileName,
    modules:Object.entries(chunk.modules).flatMap(([id,info])=>{
      const kind=classify(id);
      if(!kind)return [];
      return [{id:path.isAbsolute(id)?path.relative(root,id).replace(/\\/g,'/'):id.replace(/\\/g,'/'),kind,renderedLength:info.renderedLength}];
    }).sort((a,b)=>a.id.localeCompare(b.id))
  })).sort((a,b)=>a.file.localeCompare(b.file));
  return {scope:'Rollup chunk.modules inventory; renderedLength is not compressed bundle size',mode,chunks};
}
function plugin(root, mode) {
  return {name:'venom-media-inventory',generateBundle(_options,bundle){
    this.emitFile({type:'asset',fileName:'media-build.json',source:JSON.stringify(inventory(root,mode,bundle),null,2)+'\n'});
  }};
}
function readInventory(dir) {
  const report=JSON.parse(fs.readFileSync(path.join(dir,'media-build.json'),'utf8'));
  if(!Array.isArray(report.chunks)||!report.chunks.length)throw Error('Missing chunk inventory');
  const files=[];
  function scan(folder){for(const entry of fs.readdirSync(folder,{withFileTypes:true})){const file=path.join(folder,entry.name);if(entry.isDirectory())scan(file);else if(/\.m?js$/.test(entry.name))files.push(path.relative(dir,file).replace(/\\/g,'/'));}}
  scan(dir);
  const listed=report.chunks.map(c=>c.file);
  if(new Set(listed).size!==listed.length||!listed.includes('entry.mjs')||JSON.stringify([...listed].sort())!==JSON.stringify(files.sort()))throw Error('Chunk inventory does not match output files');
  const modules=report.chunks.flatMap(c=>c.modules);
  if(modules.some(m=>!m||typeof m.id!=='string'||!['legacy','shaka','p2p'].includes(m.kind)||!Number.isFinite(m.renderedLength)||m.renderedLength<0))throw Error('Invalid rendered module record');
  const counts=Object.fromEntries(['legacy','shaka','p2p'].map(kind=>[kind,modules.filter(m=>m.kind===kind&&m.renderedLength>0).length]));
  return {...report,renderedModuleRecords:counts,hasShaka:counts.shaka>0,legacyFree:counts.legacy===0,cleanShakaBundle:report.mode==='shaka'&&counts.shaka>0&&counts.legacy===0};
}
module.exports={classify,inventory,plugin,readInventory};
