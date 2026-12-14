const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
for(const root of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(root,'typed',f+'.mjs')).href);
 const wrapper=()=>Object.assign(new EventTarget(),{attrs:new Set(),hasAttribute(n){return this.attrs.has(n)},setAttribute(n){this.attrs.add(n)},removeAttribute(n){this.attrs.delete(n)},querySelectorAll(){return []}});
 test(`independent playlist feature flags and renewal (${root})`,async()=>{
  const {FeatureManager}=await imp('plugins/feature-manager'),{PLAYLIST_FEATURE_IDS,setPlaylistFeature,playlistFeatureEnabled}=await imp('playlist/feature-gate');const a=wrapper(),b=wrapper(),m=new FeatureManager({'playlist-search':false});
  const surface=w=>{for(const id of PLAYLIST_FEATURE_IDS)setPlaylistFeature(w,id,false);return {mount(id){if(!PLAYLIST_FEATURE_IDS.includes(id))return()=>{};setPlaylistFeature(w,id,true);return()=>setPlaylistFeature(w,id,false)}}};
  m.attach(surface(a));assert.equal(playlistFeatureEnabled(a,'playlist-search'),false);assert.equal(playlistFeatureEnabled(a,'episode-navigation'),true);m.disable('episode-navigation');m.enable('playlist-search');assert.equal(playlistFeatureEnabled(a,'playlist-search'),true);m.attach(surface(b));assert.equal(playlistFeatureEnabled(b,'episode-navigation'),false);assert.equal(playlistFeatureEnabled(b,'playlist-search'),true);assert.equal(playlistFeatureEnabled(a,'playlist-search'),false);m.dispose();assert.equal(playlistFeatureEnabled(b,'playlist-search'),false);
 });
 test(`deferred auto-next is canceled across toggles and exactly once (${root})`,async()=>{
  const {guardedAutoNext,setPlaylistFeature}=await imp('playlist/feature-gate');const a=wrapper(),b=wrapper();let count=0;const deferred=guardedAutoNext(a,()=>count++);setPlaylistFeature(a,'auto-next',false);setPlaylistFeature(a,'auto-next',true);deferred();assert.equal(count,0);const next=guardedAutoNext(b,()=>count++);next();next();assert.equal(count,1);
 });
 test(`native flat neighbours and search compatibility (${root})`,async()=>{
  const {flatNeighbours}=await imp('playlist/episode-navigation'),{playlistMatch}=await imp('playlist/search'),legacy=await imp('ui/playlist-search');const items=[{id:1},{id:2},{id:3,blocked:true}];assert.deepEqual(flatNeighbours(items,items[0]),[items[1],undefined]);assert.deepEqual(flatNeighbours(items,items[1]),[items[2],items[0]]);assert.equal(playlistMatch,legacy.playlistMatch);assert.equal(playlistMatch('Серия 12','12'),true);assert.equal(playlistMatch('Серия 2','12'),false);
 });
}
