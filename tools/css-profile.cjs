'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const manifest=require('./css-ownership.json');
const {manifests}=require('./feature-profile.cjs');
const hash=text=>crypto.createHash('sha256').update(text).digest('hex');
const bytes=text=>Buffer.byteLength(text,'utf8');
const pattern=()=>/\.push\(\[(\d+),\s*("(?:[^"\\]|\\.)*")/g;
const byFile=new Map();
const known=new Set(manifests.map(m=>m.id));
if(manifest.version!==1)throw Error('Unsupported CSS ownership manifest');
for(const record of manifest.records){
 const map=byFile.get(record.file)||new Map();
 if(map.has(record.index))throw Error('Duplicate CSS record '+record.file);
 map.set(record.index,record);byFile.set(record.file,map);
 let end=0;
 for(const range of record.ranges){
  if(!Number.isInteger(range.start)||!Number.isInteger(range.end)||range.start<end||range.end<=range.start||!range.owners.length||range.owners.some(id=>!known.has(id)))throw Error('Invalid CSS ownership range '+record.file);
  end=range.end;
 }
}
function createCssProfile(profile, mode='inline'){
 if(!['inline','external'].includes(mode))throw Error('Unknown VENOM_CSS_MODE: '+mode);
 const excluded=new Set(profile.excluded),seen=new Set(),files=[],assets=[];
 const transform=(row,text)=>{
  if(!row.source.startsWith('../css-modules/'))return text;
  const file=path.basename(row.source),records=byFile.get(file)||new Map();let index=0,originalBytes=0,outputBytes=0;const removed=[],retainedShared=[];
  const result=text.replace(pattern(),(match,id,literal)=>{
   const css=JSON.parse(literal),position=index++,record=records.get(position);let output=css;
   if(record){
    if(Number(id)!==record.id||hash(css)!==record.sha256||record.ranges.at(-1).end>css.length)throw Error('CSS ownership is stale: '+file+' record '+(index-1)+'; review styles and regenerate tools/css-ownership.json');
    seen.add(file+':'+record.index);
    for(const range of record.ranges){
     if(range.owners.every(owner=>excluded.has(owner)))removed.push({record:record.id,selector:range.selector,owners:range.owners,bytes:bytes(css.slice(range.start,range.end))});
     else if(range.owners.some(owner=>excluded.has(owner)))retainedShared.push({record:record.id,selector:range.selector,owners:range.owners});
    }
    for(const range of [...record.ranges].reverse())if(range.owners.every(owner=>excluded.has(owner)))output=output.slice(0,range.start)+output.slice(range.end);
   }
   originalBytes+=bytes(css);outputBytes+=bytes(output);
   const digest=hash(output);
   assets.push({file,index:position,id:Number(id),group:row.group,module:row.file,exportName:row.export,path:'css/'+file.replace(/\.mts$/,'')+'-'+position+'-'+digest.slice(0,16)+'.css',sha256:digest,bytes:bytes(output),text:output});
   if(mode==='external')return match.slice(0,match.length-literal.length)+JSON.stringify('__venom_css_asset__:'+assets.at(-1).path);
   // Preserve the full build byte for byte, and keep CSS record IDs and locals intact.
   return output===css?match:match.slice(0,match.length-literal.length)+JSON.stringify(output);
  });
  if(!index)throw Error('No CSS records found: '+file);
  files.push({file,originalBytes,outputBytes,removed,retainedShared});
  return result;
 };
 function report(){
  for(const record of manifest.records)if(!seen.has(record.file+':'+record.index))throw Error('CSS ownership record was not linked: '+record.file+':'+record.index);
  const originalBytes=files.reduce((n,f)=>n+f.originalBytes,0),outputBytes=files.reduce((n,f)=>n+f.outputBytes,0);
  return {version:1,profile:profile.name,excluded:profile.excluded,scope:'CSS strings in linked standalone CSS modules, UTF-8 bytes before minification; shared CSS and ad styles retained',originalBytes,outputBytes,removedBytes:originalBytes-outputBytes,removedRanges:files.reduce((n,f)=>n+f.removed.length,0),files};
 }
 return {transform,report,assets,mode};
}
function writeReport(out,report){fs.writeFileSync(path.join(out,'css-build.json'),JSON.stringify(report,null,2)+'\n');}
module.exports={createCssProfile,writeReport};
