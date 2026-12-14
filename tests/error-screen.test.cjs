const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
for(const root of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(root,'typed',f+'.mjs')).href);
 test(`distinct availability and actual errors, safe full diagnostic (${root})`,async()=>{
  const {normalizePlayerError,errorPresentation,formatErrorReport}=await imp('ui/error-details');
  const e=normalizePlayerError({by:'shaka',code:1001,message:'HTTP 403 https://user:pass@example.org/file.m3u8?token=secret#x',url:'https://example.org/a?auth=private'});
  assert.equal(e.kind,'network');assert.equal(e.code,'1001');assert.equal(e.message,'HTTP 403 https://example.org/file.m3u8');assert.equal(e.url,'https://example.org/a');
  assert.equal(normalizePlayerError({by:'shaka',code:4000}).kind,'manifest');assert.equal(normalizePlayerError({code:3}).kind,'decode');assert.equal(normalizePlayerError({code:4}).kind,'unsupported');
  assert.equal(normalizePlayerError({kind:'geo',code:'GEO_BLOCKED'}).kind,'geo');assert.notEqual(errorPresentation('geo').title,errorPresentation('unavailable').title);
  const report=formatErrorReport([e,normalizePlayerError({code:'INIT_ERROR',message:'test',stack:'stack at https://example.org/a.js?key=hidden'})],[['Скин','modern'],['Страница','https://example.org/watch?id=12']]);
  assert.match(report,/1001 \(shaka\)/);assert.match(report,/INIT_ERROR/);assert.match(report,/stack at https:\/\/example.org\/a.js/);assert.doesNotMatch(report,/secret|private|pass|hidden|\?id/);
 });
 test(`availability previews are separate native overlays (${root})`,async()=>{
  const {bindUiPreview}=await imp('ui/ui-preview');const records=[];let actions,cleanup;
  class Overlay{constructor(wrapper,controls,host){assert.equal(host,player);this.el={remove:()=>records.push('removed')};}add(info){records.push(info);return this}show(){}hide(){records.push('hide')}}
  const player={wrapper:{},videoElement:{currentTime:42},ui:{badNews:{constructor:Overlay},modals:{hide(){}},temporaryShow(){}},cp:{},set use(value){cleanup=value;}};
  bindUiPreview(player,a=>actions=a);actions.find(a=>a.id==='geo').run();actions.find(a=>a.id==='unavailable').run();assert.deepEqual(records,[{kind:'geo',code:'GEO_BLOCKED'},'hide','removed',{kind:'unavailable',code:'PLAYER_UNAVAILABLE'}]);assert.equal(player.videoElement.currentTime,42);cleanup();assert.equal(actions.length,0);
 });
}
