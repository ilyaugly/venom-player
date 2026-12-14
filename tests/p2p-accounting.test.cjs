const {test}=require('node:test'), assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
for(const root of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(root,'typed',f+'.mjs')).href);
 test(`bytes are counted once and ratio is finite (${root})`,async()=>{
  const {ShakaP2PCounters}=await imp('media/shaka-engine');const c=new ShakaP2PCounters();assert.equal(c.snapshot().ratio,0);c.download(100,'http');c.download(300,'p2p');c.download(200,'unknown');c.download(-5,'http');c.download(NaN,'p2p');c.upload(50);c.segment(true);c.segment(false);assert.deepEqual(c.snapshot(),{httpBytes:100,p2pBytes:300,uploadedBytes:50,peers:0,segments:1,segmentErrors:1,ratio:75});const snap=c.snapshot();c.download(50,'http');assert.equal(snap.httpBytes,100);
 });
 test(`unique swarm connections and late events after close (${root})`,async()=>{
  const {ShakaP2PCounters}=await imp('media/shaka-engine');const c=new ShakaP2PCounters();c.peer(true,'a','one');c.peer(true,'a','one');c.peer(true,'a','two');assert.equal(c.snapshot().peers,2);c.peer(false,'a','one');assert.equal(c.snapshot().peers,1);c.peer(false,'unknown','two');assert.equal(c.snapshot().peers,1);c.close();c.peer(true,'b','one');c.download(20,'http');c.upload(30);c.segment(true);assert.deepEqual(c.snapshot(),{httpBytes:0,p2pBytes:0,uploadedBytes:0,peers:0,segments:0,segmentErrors:0,ratio:0});
 });
 test(`sharing is explicitly authorized and trackers validated (${root})`,async()=>{
  const {validateShakaP2PConfig}=await imp('media/shaka-engine');const cfg={allowPeerSharing:true,swarmId:'asset-version',trackers:['wss://tracker.example/announce']};assert.doesNotThrow(()=>validateShakaP2PConfig(cfg));for(const patch of [{allowPeerSharing:false},{swarmId:' '},{trackers:[]},{trackers:['ws://tracker.example']},{trackers:['https://tracker.example']},{trackers:['wss://user:pass@tracker.example']},{trackers:['invalid']}])assert.throws(()=>validateShakaP2PConfig({...cfg,...patch}));
 });
 test(`stats published only after ready and never after destroy (${root})`,async()=>{
  const {ShakaSource,ShakaP2PCounters}=await imp('media/shaka-engine');const c=new ShakaP2PCounters(),events=[];let notify,unsub=0;const sdk={async attach(){c.download(2,'http');notify('p2p')},async load(){c.download(8,'p2p');notify('p2p')},async destroy(){c.close()},getAudioTracks:()=>[],getVideoTracks:()=>[],getTextTracks:()=>[],isAbrEnabled:()=>true,isLive:()=>false,subscribe(fn){notify=fn;return()=>unsub++},getP2PStats:()=>c.snapshot()};const s=new ShakaSource({},sdk,e=>events.push(e));await s.load({kind:'hls',url:'/hls'});assert.deepEqual(events.map(e=>e.type),['live','tracks','ready','p2p']);assert.equal(events[3].stats.ratio,80);c.upload(5);notify('p2p');assert.equal(events[4].stats.uploadedBytes,5);await s.destroy();notify('p2p');assert.equal(unsub,1);assert.equal(events.length,5);
 });
 test(`factory receives exact source, stats clear at handoff (${root})`,async()=>{
  const {startOwnedStream,stopOwnedStream}=await imp('media/engine-lifecycle'),{createOwnedStreamObserver}=await imp('media/engine-state');const h={video:{},_url:null,events:{},emit(){},transformAudioList(){}};let notify;const source={kind:'dash',url:'/dash'},stats={httpBytes:10,p2pBytes:0,uploadedBytes:0,peers:0,segments:1,segmentErrors:0,ratio:0};await startOwnedStream(h,source,(_,emit,s)=>{assert.equal(s,source);notify=emit;return{async load(){emit({type:'p2p',stats})},async destroy(){}}},createOwnedStreamObserver(h));assert.equal(h.streamP2PStats,stats);await stopOwnedStream(h);assert.equal(h.streamP2PStats,undefined);notify({type:'p2p',stats});assert.equal(h.streamP2PStats,undefined);
 });
}
