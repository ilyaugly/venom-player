const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
for(const root of ['dist','.build/vite-input']){
 const imp=file=>import(pathToFileURL(path.resolve(root,'typed',file+'.mjs')).href);
 test(`existing Venom quality and subtitle menus consume stream track events (${root})`,async()=>{
  const {createPlayerBindSourceToUi}=await imp('ui/player-actions');const {publishStreamTrackEvent}=await imp('media/engine-state');
  const handlers=new Map(),trace=[];let quality='auto',subtitleId=null;
  let qualities=[{id:'a',height:720,bitrate:100},{id:'b',height:720,bitrate:200},{id:'c',height:1080,bitrate:400},{id:'invalid',height:0}];
  let subtitles=[{id:'1',label:'Русский'},{id:'2',label:'Русский'},{id:'3',label:'Выкл.'}];
  const getTracks=()=>({qualities,audio:[],subtitles,quality,audioId:null,subtitleId});
  const source={on(event,fn){handlers.set(event,fn);return this;},once(){return this;},emit(event,value){handlers.get(event)?.(value);}};
  const publish=()=>publishStreamTrackEvent(source,{type:'tracks',tracks:getTracks()});
  const engine={getTracks,selectQuality(id){trace.push(['selectQuality',id]);quality=id;publish();},selectSubtitle(id){trace.push(['selectSubtitle',id]);subtitleId=id;publish();}};
  let qualityMenu,captionMenu,radialMenu;
  const panel={makeQuality(options){qualityMenu=options;trace.push(['qualityList',options.list,options.active]);},updateQuality(value){trace.push(['qualityMark',value]);},button:{setIcon(value){trace.push(['icon',value]);}},selectQuality(value){trace.push(['policy',value]);if(value!==1080)qualityMenu.change(value);},makeCC(labels,change){captionMenu=change;trace.push(['captions',labels]);},markCC(index){trace.push(['captionMark',index]);}};
  const radial={makeQuality(options){radialMenu=options;trace.push(['radialList',options.list]);},updateQuality(value){trace.push(['radialMark',value]);}};
  const events=Object.fromEntries(['ERROR','NO_ALT_AUDIO','AUDIO_LIST','AUDIO_SWITCH','QUALITY','HLS_QUALITY_CHANGING','QUALITY_CHANGING','LEVEL_SWITCH'].map(x=>[x,x]));
  const player={source,config:{source:{}},ui:{radialMenu:radial}};
  createPlayerBindSourceToUi({Ay:{ui:{}}},{events},()=>{}).call(player,panel,{});
  assert.deepEqual(trace,[]);source.streamEngine=engine;publish();
  assert.deepEqual(qualityMenu.list,['auto',720,1080]);assert.deepEqual(trace.find(x=>x[0]==='captions')[1],['Русский','Русский (2)','Выкл. (2)']);
  const count=trace.length;publish();assert.equal(trace.length,count);
  radialMenu.change(1080);assert.deepEqual(trace.at(-1),['policy',1080]);assert.equal(quality,'auto');
  radialMenu.change(720);assert.equal(quality,'b');assert.ok(trace.some(x=>x[0]==='qualityMark'&&x[1]===720));
  captionMenu('Русский (2)');assert.equal(subtitleId,'2');assert.deepEqual(trace.at(-1),['captionMark',1]);captionMenu('Выкл.');assert.equal(subtitleId,null);
  const old=captionMenu;subtitles=[{id:'1',label:'Русский'}];publish();assert.throws(()=>old('Русский (2)'),/недоступны/);
  qualities=[{id:'c',height:1080,bitrate:400}];quality='auto';publish();assert.deepEqual(qualityMenu.list,['auto',1080]);assert.throws(()=>qualityMenu.change(720),/недоступно/);
  const before=trace.length;publishStreamTrackEvent(source,{type:'ready'});assert.equal(trace.length,before);
 });
 test(`no conflicting external subtitles or native audio menu (${root})`,async()=>{
  const {createStreamMenuUpdater}=await imp('ui/track-menu'),{createPlayerBindNativeAudioToControls}=await imp('ui/player-actions');
  const tracks={qualities:[],audio:[],subtitles:[{id:'1',label:'Русский'}],quality:'auto',audioId:null,subtitleId:'1'};
  const engine={getTracks:()=>tracks};let qualityCalls=0;
  createStreamMenuUpdater(engine,{makeQuality(){qualityCalls++;},button:{setIcon(){}},makeCC(){throw Error('external captions overwritten');}},()=>undefined,'Выкл.',false)();assert.equal(qualityCalls,1);
  const player={source:{streamEngine:engine,transformAudioList(){throw Error('native audio overwritten');}},videoElement:{audioTracks:[{label:'ru'}]},cp:{settings:{}}};
  createPlayerBindNativeAudioToControls({}, {}, ()=>{}).call(player);
 });
}
