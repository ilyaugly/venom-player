'use strict';
const fs=require('node:fs');
const path=require('node:path');
// Only reviewed implementation modules may be removed; shared core and skin factories remain.
const manifests=Object.freeze([
 {id:'subtitle-style',files:['plugins/caption-model.ts','plugins/caption-renderer.ts','ui/caption-settings.ts','ui/caption-style.ts'],dependencies:[],minimal:true},
 {id:'ambient-light',files:['plugins/ambient-light.ts'],dependencies:[],minimal:true},
 {id:'playlist-search',files:['playlist/search.ts'],adapter:'plugins/excluded/playlist-search.ts',dependencies:[]},
 {id:'skip-intro',files:['playlist/skip-section.ts'],adapter:'plugins/excluded/skip-intro.ts',dependencies:[]},
 {id:'auto-next',files:['playlist/auto-next.ts'],adapter:'plugins/excluded/auto-next.ts',dependencies:[]},
 {id:'share',files:['ui/share-lifecycle.ts','ui/share-factory.ts'],adapter:'plugins/excluded/share.ts',dependencies:[]},
 {id:'notifications',files:['ui/notification-lifecycle.ts','ui/notification-factory.ts'],adapter:'plugins/excluded/notifications.ts',dependencies:[]},
 {id:'hotkeys',files:['ui/hotkey-lifecycle.ts'],adapter:'plugins/excluded/hotkeys.ts',dependencies:[],sharedFactories:true},
 {id:'chromecast',files:['ui/chromecast-control.ts'],adapter:'plugins/excluded/chromecast.ts',dependencies:[]},
 {id:'context-menu',files:['ui/context-menu-lifecycle.ts','ui/radial-menu-lifecycle.ts','ui/context-menu-factory.ts'],adapter:'plugins/excluded/context-menu.ts',dependencies:[]},
 {id:'audio-tracks',files:['ui/audio-dropdown-lifecycle.ts'],adapter:'plugins/excluded/audio-tracks.ts',dependencies:[],sharedFactories:true},
 {id:'playlist',files:['ui/playlist-lifecycle.ts'],adapter:'plugins/excluded/playlist.ts',dependencies:[],sharedFactories:true},
 {id:'volume',files:['ui/volume-factory.ts'],adapter:'plugins/excluded/volume.ts',dependencies:[],sharedFactories:true},
 {id:'timeline',files:['ui/timeline-factory.ts'],adapter:'plugins/excluded/timeline.ts',dependencies:[],sharedFactories:true},
 {id:'picture-in-picture',files:['ui/pip-factory.ts'],adapter:'plugins/excluded/picture-in-picture.ts',dependencies:[]},
 {id:'episode-navigation',files:['playlist/episode-navigation-ui.ts'],adapter:'plugins/excluded/episode-navigation.ts',dependencies:[],sharedFactories:true},
 {id:'quality',files:['ui/quality-badge.ts','ui/quality-radial.ts'],adapter:'plugins/excluded/quality.ts',dependencies:[],sharedFactories:true},
 {id:'playback-speed',files:['ui/speed-radial.ts'],adapter:'plugins/excluded/playback-speed.ts',dependencies:[],sharedFactories:true},
 {id:'fullscreen',files:['ui/fullscreen-factory.ts'],adapter:'plugins/excluded/fullscreen.ts',dependencies:[],sharedFactories:true},
 {id:'diagnostics',files:['ui/diagnostics-lifecycle.ts'],adapter:'plugins/excluded/diagnostics.ts',dependencies:[],sharedFactories:true}
]);
function profile(name=process.env.VENOM_PROFILE||'full'){
 const requested=name==='full'?[]:name==='minimal'?manifests.filter(m=>m.minimal).map(m=>m.id):name==='custom'?String(process.env.VENOM_EXCLUDE||'').split(',').map(s=>s.trim()).filter(Boolean):null;
 if(!requested)throw Error('Unknown VENOM_PROFILE: '+name);
 for(const id of requested)if(!manifests.some(m=>m.id===id))throw Error('Feature cannot be physically excluded: '+id);
 const excluded=[...new Set(requested)],removed=manifests.filter(m=>excluded.includes(m.id)),included=manifests.filter(m=>!excluded.includes(m.id));
 for(const m of included)for(const dep of m.dependencies)if(excluded.includes(dep))throw Error(m.id+' requires '+dep);
 return {name,included:included.map(m=>m.id),excluded,omittedFiles:removed.flatMap(m=>m.files),adapterFiles:removed.flatMap(m=>m.adapter?[m.adapter]:[]),retainedSharedFactories:removed.filter(m=>m.sharedFactories).map(m=>m.id)};
}
function replaceOnce(text,needle,replacement){if(text.split(needle).length!==2)throw Error('Unexpected feature source shape: '+needle);return text.replace(needle,replacement);}
function transform(name,text,p,ts){
 if(!p.excluded.length)return text;
 if(name==='plugins/feature-manager.ts')text=replaceOnce(text,'BUILD_EXCLUDED_FEATURES: readonly string[] = [];','BUILD_EXCLUDED_FEATURES: readonly string[] = '+JSON.stringify(p.excluded)+';');
 if(name==='plugins/optional-features.ts'){
  if(p.excluded.includes('ambient-light'))text=text.replace(/^import \{createAmbientLightPlugin[^\n]*\n/m,"import type {AmbientHost,AmbientSettingInstaller} from './ambient-light';\n").replace(/^  if\(id==='ambient-light'\)[^\n]*\n/m,'');
  if(p.excluded.includes('subtitle-style'))text=text.replace(/^import \{installCaptionStyle[^\n]*\n/m,'').replace(/^  if\(id==='subtitle-style'\)[^\n]*\n/m,'');
  text=replaceOnce(text,'= OPTIONAL_FEATURES;','= '+JSON.stringify( manifests.filter(m=>m.minimal&&!p.excluded.includes(m.id)).map(m=>m.id))+';');
 }
 const replacements=new Map(manifests.filter(m=>m.adapter&&p.excluded.includes(m.id)).flatMap(m=>m.files.map(f=>[f,m.adapter])));
 if(!replacements.size)return text;
 const ast=ts.createSourceFile(name,text,ts.ScriptTarget.Latest,true,ts.ScriptKind.TS),edits=[];
 for(const statement of ast.statements){
  if(!ts.isImportDeclaration(statement)&&!ts.isExportDeclaration(statement))continue;
  const spec=statement.moduleSpecifier;if(!spec||!ts.isStringLiteral(spec)||!spec.text.startsWith('.'))continue;
  const target=path.posix.normalize(path.posix.join(path.posix.dirname(name),spec.text)).replace(/(?:\.m?js|\.ts)?$/,'.ts');
  const adapter=replacements.get(target);if(!adapter)continue;
  let rel=path.posix.relative(path.posix.dirname(name),adapter).replace(/\.ts$/,'');if(!rel.startsWith('.'))rel='./'+rel;
  edits.push({start:spec.getStart(ast),end:spec.end,value:JSON.stringify(rel)});
 }
 for(const e of edits.reverse())text=text.slice(0,e.start)+e.value+text.slice(e.end);
 return text;
}
function writeReport(out,p){fs.writeFileSync(path.join(out,'feature-build.json'),JSON.stringify(p,null,2)+'\n');}
module.exports={manifests,profile,transform,writeReport};
