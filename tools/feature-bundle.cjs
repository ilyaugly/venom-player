'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {manifests}=require('./feature-profile.cjs');
// Verify module identities from Rollup, not guesses based on strings in the bundle.
function inventory(root,profile,bundle){
 const input=path.resolve(root,'.build/vite-input/typed');
 const records=new Map();
 for(const chunk of Object.values(bundle))if(chunk.type==='chunk')for(const [id,info] of Object.entries(chunk.modules)){
  const relative=path.relative(input,id).split(path.sep).join('/');
  if(relative.startsWith('../')||path.isAbsolute(relative)||!relative.endsWith('.mjs'))continue;
  const source=relative.replace(/\.mjs$/,'.ts');
  const list=records.get(source)||[];list.push({chunk:chunk.fileName,renderedLength:info.renderedLength});records.set(source,list);
 }
 const features=manifests.map(m=>({id:m.id,excluded:profile.excluded.includes(m.id),sharedFactories:!!m.sharedFactories,files:m.files.map(source=>({source,rendered:records.get(source)||[]})),adapter:m.adapter?{source:m.adapter,rendered:records.get(m.adapter)||[]}:undefined}));
 for(const feature of features){
  if(feature.excluded&&feature.files.some(file=>file.rendered.length))throw Error('Excluded feature reappeared in Rollup graph: '+feature.id);
  if(!feature.excluded&&feature.adapter?.rendered.length)throw Error('Disabled adapter present for enabled feature: '+feature.id);
 }
 return {scope:'Rollup chunk.modules (not compressed byte size)',profile:profile.name,excluded:profile.excluded,features};
}
function plugin(root){return {name:'venom-feature-inventory',generateBundle(_options,bundle){const profile=JSON.parse(fs.readFileSync(path.join(root,'.build/vite-input/feature-build.json'),'utf8'));this.emitFile({type:'asset',fileName:'feature-bundle.json',source:JSON.stringify(inventory(root,profile,bundle),null,2)+'\n'});}};}
module.exports={inventory,plugin};
