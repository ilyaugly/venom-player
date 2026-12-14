const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const optOut={'volume':false,'timeline':false,'quality':false,'audio-tracks':false,'playback-speed':false,'playlist':false,'playlist-search':false,'episode-navigation':false,'skip-intro':false,'auto-next':false,'fullscreen':false,'picture-in-picture':false,'chromecast':false,'hotkeys':false,'context-menu':false,'diagnostics':false,'notifications':false,'share':false};
for(const root of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(root,'typed',f+'.mjs')).href);
 test(`default, opt-out, renewal, isolation (${root})`,async()=>{
  const {FeatureManager,bindFeatureManager,bindFeatureSurface}=await imp('plugins/feature-manager');const first={},next={},events=[],surface=n=>({mount(id){events.push('mount '+n+' '+id);return()=>events.push('remove '+n+' '+id);}});const m=new FeatureManager({'ambient-light':false,...optOut}),other=new FeatureManager(optOut);
  const unbind=bindFeatureManager(first,m),detach=bindFeatureSurface(first,surface(1));assert.deepEqual(m.list().slice(0,2).map(x=>x.state),['active','disabled']);assert.deepEqual(other.list().slice(0,2).map(x=>x.state),['pending','pending']);m.disable('subtitle-style');m.enable('ambient-light');m.enable('ambient-light');assert.deepEqual(m.list().slice(0,2).map(x=>x.state),['disabled','active']);detach();unbind();const detach2=bindFeatureSurface(next,surface(2));bindFeatureManager(next,m);assert.deepEqual(m.list().slice(0,2).map(x=>x.state),['disabled','active']);m.dispose();detach2();assert.deepEqual(events,['mount 1 subtitle-style','remove 1 subtitle-style','mount 1 ambient-light','remove 1 ambient-light','mount 2 ambient-light','remove 2 ambient-light']);assert.throws(()=>m.enable('ambient-light'),/closed/);
 });
 test(`independent failure, retry, cleanup error (${root})`,async()=>{
  const {FeatureManager}=await imp('plugins/feature-manager');const errors=[];const m=new FeatureManager(optOut,e=>errors.push(e.message));let fail=true;let removed=0;m.attach({mount(id){if(id==='subtitle-style'&&fail)throw Error('initialization');return()=>{removed++;if(id==='subtitle-style')throw Error('cleanup');};}});assert.deepEqual(m.list().slice(0,2).map(x=>x.state),['error','active']);fail=false;m.enable('subtitle-style');assert.deepEqual(m.list().slice(0,2).map(x=>x.state),['active','active']);m.dispose();assert.equal(removed,2);assert.deepEqual(errors,['initialization','cleanup']);
 });
 test(`disabling or destroying during mount releases resource (${root})`,async()=>{
  const {FeatureManager}=await imp('plugins/feature-manager');const m=new FeatureManager({'ambient-light':false,...optOut});let removed=0;m.attach({mount(id){m.disable(id);return()=>removed++;}});assert.equal(removed,1);assert.deepEqual(m.list().slice(0,2).map(x=>x.state),['disabled','disabled']);m.attach({mount(){m.dispose();return()=>removed++;}});m.enable('subtitle-style');assert.equal(removed,2);assert.deepEqual(m.list(),[]);
 });
 test(`caption model standalone, old exports remain compatible (${root})`,async()=>{
  const model=await imp('plugins/caption-model'),old=await imp('ui/caption-style');assert.equal(old.normalizeCaptionStyle,model.normalizeCaptionStyle);assert.deepEqual(model.normalizeCaptionStyle({scale:999,opacity:25}),{...model.defaultCaptionStyle,opacity:25});
 });
}
