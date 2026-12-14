'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {link}=require('./independent-build.cjs');
const {publishBuild}=require('./publish-build.cjs');
const {transformTypedSource}=require('./context-typed.cjs');
const root=path.resolve(__dirname,'..');
const graph=require('./current-graph.json');
const profiles=require('./feature-profile.cjs');
const cssProfiles=require('./css-profile.cjs');
const cssAssets=require('./css-assets.cjs');
const {typedSources}=graph;
const overrides=new Map(Object.entries(graph.overrides).map(([key,file])=>[key,path.join(root,'src/standalone/current',file)]));
function build(out=path.join(root,'dist'),bundled=false,profile=profiles.profile()){
  const sources=[...typedSources.filter(name=>!profile.omittedFiles.includes(name)),...profile.adapterFiles];
  const css=cssProfiles.createCssProfile(profile,process.env.VENOM_CSS_MODE||'inline');
  const result=link(out,{bundled,overrides,typedSources:sources,transformModuleSource:css.transform,transformTypedSource:(name,text,ts)=>profiles.transform(name,transformTypedSource(name,text,ts),profile,ts)});
  profiles.writeReport(out,profile);
  const cssReport=css.report();
  cssProfiles.writeReport(out,cssReport);
  const assets=cssAssets.writeAssets(out,css);
  cssAssets.verifyAssets(out);
  return {...result,typedSources:sources.length,overriddenModules:overrides.size,hlsWorkerSerializationRecords:0,profile,css:{originalBytes:cssReport.originalBytes,outputBytes:cssReport.outputBytes,removedRanges:cssReport.removedRanges,mode:assets.mode,assets:assets.assets.length}};
}
function prepareVite(){
  const input=path.join(root,'.build/vite-input'),publicDir=path.join(root,'.build/vite-public');
  const result=build(input,true);
  fs.writeFileSync(path.join(input,'shaka-entry.mjs'),`import {loadVenomNative as loadCore} from './entry.mjs';
export function loadShakaProvider(){return import('../../integrations/shaka-provider.mts');}
export function loadVenomNative(options={}){
  if(options.mediaEngine!==undefined&&options.mediaEngine!=='shaka')return Promise.reject(new Error('Legacy media engine removed'));
  if(options.streamFactory!==undefined)return loadCore({...options,mediaEngine:'shaka'});
  return loadShakaProvider().then(({createShakaSource})=>loadCore({...options,mediaEngine:'shaka',streamFactory:createShakaSource}));
}
`);
  fs.rmSync(publicDir,{recursive:true,force:true});fs.mkdirSync(publicDir,{recursive:true});
  profiles.writeReport(publicDir,result.profile);
  fs.copyFileSync(path.join(input,'css-build.json'),path.join(publicDir,'css-build.json'));
  fs.copyFileSync(path.join(input,'css-assets.json'),path.join(publicDir,'css-assets.json'));
  fs.cpSync(path.join(input,'css'),path.join(publicDir,'css'),{recursive:true});
  fs.copyFileSync(path.join(root,'demo/index.html'),path.join(publicDir,'index.html'));
  return result;
}
if(require.main===module){
  console.log(JSON.stringify(process.argv.includes('--vite')?prepareVite():publishBuild(path.join(root,'dist'),stage=>build(stage))));
}
module.exports={build,prepareVite,typedSources,overrides};
