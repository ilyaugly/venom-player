const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{pathToFileURL}=require('node:url');
for(const root of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(root,'typed',f+'.mjs')).href);
 test(`rates are sampled once per interval, never by segment double count (${root})`,async()=>{
  const {ShakaP2PCounters}=await imp('media/shaka-engine');let now=0;const c=new ShakaP2PCounters(()=>now);
  c.download(1000,'http');c.download(2000,'p2p');c.upload(500);now=1000;
  let d=c.snapshot(true).diagnostics;assert.deepEqual([d.httpBps,d.p2pBps,d.uploadBps],[8000,16000,4000]);
  now=1500;c.download(2000,'http');assert.equal(c.snapshot(true).diagnostics.httpBps,8000);now=3000;assert.equal(c.snapshot(true).diagnostics.httpBps,8000);now=4000;assert.equal(c.snapshot(true).diagnostics.httpBps,0);
  assert.equal(c.snapshot().httpBytes,3000);assert.equal(c.snapshot().diagnostics,undefined);
 });
 test(`segment history bounded, safe, detached and aborts not errors (${root})`,async()=>{
  const {ShakaP2PCounters}=await imp('media/shaka-engine');const c=new ShakaP2PCounters();
  for(let i=0;i<50;i++)c.recordSegment('loaded',{segment:{startTime:i,endTime:i+1,url:'https://test/secret?token=private'},streamType:'main',downloadSource:i%2?'p2p':'http'});
  c.recordSegment('aborted',{segment:{startTime:50,endTime:51},streamType:'secondary'});c.recordSegment('error',{segment:{startTime:51,endTime:52},streamType:'main',downloadSource:'p2p'});
  c.networkError('tracker');c.networkError('peer');c.networkError('registration');let s=c.snapshot(true);assert.equal(s.segments,50);assert.equal(s.segmentErrors,1);assert.equal(s.diagnostics.recent.length,48);assert.equal(s.diagnostics.recent[0].start,4);assert.equal(s.diagnostics.recent.at(-2).transport,'unknown');assert.deepEqual([s.diagnostics.trackerErrors,s.diagnostics.peerErrors,s.diagnostics.registrationErrors],[1,1,1]);assert.ok(!JSON.stringify(s).includes('private'));s.diagnostics.recent[0].start=900;assert.equal(c.snapshot(true).diagnostics.recent[0].start,4);c.close();c.networkError('tracker');c.recordSegment('loaded',{segment:{startTime:1,endTime:2},streamType:'main'});s=c.snapshot(true);assert.equal(s.segments,50);assert.equal(s.diagnostics.trackerErrors,1);assert.equal(s.diagnostics.recent.length,0);
 });
 test(`bounded opt-in profile, no default policy change (${root})`,async()=>{
  const {shakaP2PProfile,validateShakaP2PConfig}=await imp('media/shaka-engine');assert.deepEqual(shakaP2PProfile(),{});const p=shakaP2PProfile('balanced');assert.equal(p.httpDownloadInitialTimeoutMs,0);assert.ok(p.highDemandTimeWindow<p.httpDownloadTimeWindow&&p.httpDownloadTimeWindow<p.p2pDownloadTimeWindow);assert.equal(p.segmentMemoryStorageLimit,128);assert.equal(p.p2pMaxPeers,16);assert.throws(()=>validateShakaP2PConfig({allowPeerSharing:true,swarmId:'x',trackers:['wss://example.test'],profile:'bad'}));
 });
}
