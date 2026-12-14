const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
for(const root of ['dist','.build/vite-input'])test(`original Venom live controls use the source contract (${root})`,async()=>{
 const imp=file=>import(pathToFileURL(path.resolve(root,'typed',file+'.mjs')).href);
 const {getLiveEdge}=await imp('media/engine-state');
 const {toLive}=await imp('playback/controller');
 const {createPlayerBindToControls}=await imp('ui/player-actions');
 for(const value of [undefined,null,NaN,Infinity,-1,'90'])assert.equal(getLiveEdge({hls:{liveSyncPosition:value}}),null);
 assert.equal(getLiveEdge({}),null);assert.equal(getLiveEdge({hls:{liveSyncPosition:0}}),0);
 let edge=null;const video={currentTime:42,duration:200,muted:false,volume:1,playbackRate:1};
 const source={getLiveEdge:()=>edge,get hls(){throw Error('UI must not read HLS');}};
 const events=new Map(),live=[];const panel={setCurrentTime(){},setDuration(){},updateLive:v=>live.push(v),sound:{update(){}},settings:{markSpeed(){}},buffered:{update(){}},fullscreen:{toggle(){}}};
 const host={source,videoElement:video,on(name,fn){events.set(name,fn);return this;},once(){},addMobileFriendlyProgress(){}};
 createPlayerBindToControls({lB:false,Fr:false}).call(host,panel);
 events.get('timeupdate')();assert.deepEqual(live,[]);toLive(host);assert.equal(video.currentTime,42);
 edge=100;events.get('timeupdate')();assert.deepEqual(live,[false]);toLive(host);assert.equal(video.currentTime,100);events.get('timeupdate')();assert.deepEqual(live,[false,true]);
 for(const value of [null,NaN,Infinity,-1]){edge=value;toLive(host);assert.equal(video.currentTime,100);}
 edge=0;toLive(host);assert.equal(video.currentTime,0);
});
