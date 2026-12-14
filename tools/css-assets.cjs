'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
/** Export the profiled records without changing their original IDs, media or cascade. */
function writeAssets(out,css){
 const assets=css.assets.map(({text,...asset})=>{
  const target=path.join(out,asset.path);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,text,'utf8');return asset;
 });
 const manifest={version:1,mode:css.mode,assets};
 fs.writeFileSync(path.join(out,'css-assets.json'),JSON.stringify(manifest,null,2)+'\n');
 if(css.mode==='external'){
  // Rehydrate the same CssList records before any browser initializer consumes them.
  // This preserves the existing style loader's ordering, nonce, media and reference counting.
  const modules=new Map();
  for(const a of assets){const key=a.group+'/'+a.module;if(!modules.has(key))modules.set(key,{name:'css'+modules.size,exportName:a.exportName});}
  const imports=[...modules].map(([key,v])=>`import {${v.exportName} as ${v.name}} from ${JSON.stringify('./factories/'+key)};`).join('\n');
  const entries=assets.map(a=>[a.path,'sha256-'+Buffer.from(a.sha256,'hex').toString('base64'),a.bytes]);
  const loader=imports+`\nconst records=${JSON.stringify(entries)};
const lists=[${[...modules.values()].map(v=>v.name).join(',')}];
let loaded=false;
export async function hydrateCss(base){
 if(loaded)return;
 const prefix='__venom_css_asset__:';
 const expected=new Set(records.map(r=>prefix+r[0]));
 const targets=lists.flatMap(list=>list.filter(entry=>expected.has(entry[1])));
 if(new Set(targets.map(entry=>entry[1])).size!==expected.size)throw Error('CSS record mismatch');
 const text=await Promise.all(records.map(async ([file,integrity,size])=>{
  if(!size)return '';
  const response=await fetch(new URL(file,base),{integrity,credentials:'same-origin'});
  if(!response.ok)throw Error('CSS asset unavailable: '+file+' ('+response.status+')');
  return response.text();
 }));
 // Commit only after every request has succeeded; copied records retain media and IDs.
 const values=new Map(records.map((record,i)=>[prefix+record[0],text[i]]));
 for(const entry of targets)entry[1]=values.get(entry[1]);
 loaded=true;
}\n`;
  fs.writeFileSync(path.join(out,'css-assets.mjs'),loader);
  const entry=path.join(out,'entry.mjs'),source=fs.readFileSync(entry,'utf8');
  const needle="await preloadGroup('player', base);";
  if(source.split(needle).length!==2)throw Error('Unexpected CSS hydration entry point');
  // Allow a retry after a CSS network error, but not after partial core initialization.
  fs.writeFileSync(entry,"import {hydrateCss} from './css-assets.mjs';\n"+source.replace(needle,"try { await hydrateCss(base); } catch (error) { pending = undefined; throw error; }\n        "+needle));
 }
 return manifest;
}
function verifyAssets(out){
 const manifest=JSON.parse(fs.readFileSync(path.join(out,'css-assets.json'),'utf8'));
 if(manifest.version!==1||!['inline','external'].includes(manifest.mode)||!manifest.assets.length)throw Error('Invalid CSS asset manifest');
 const paths=new Set();
 for(const a of manifest.assets){
  if(!/^css\/[A-Za-z0-9_-]+\.css$/.test(a.path)||paths.has(a.path))throw Error('Invalid CSS asset path: '+a.path);
  paths.add(a.path);const data=fs.readFileSync(path.join(out,a.path));
  if(data.length!==a.bytes||crypto.createHash('sha256').update(data).digest('hex')!==a.sha256)throw Error('CSS asset mismatch: '+a.path);
 }
 return manifest;
}
module.exports={writeAssets,verifyAssets};
