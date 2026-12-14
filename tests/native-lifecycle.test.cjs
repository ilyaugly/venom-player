const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
for(const root of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(root,'typed',f+'.mjs')).href);
 test(`native component groups mount only while enabled, isolated and remountable (${root})`,async()=>{
  const {registerNativeComponent,activateNativeComponents,disposeNativeComponents}=await imp('ui/component-lifecycle');const a={},b={},events=[];
  const factory=id=>()=>{events.push('mount '+id);return()=>events.push('remove '+id);};
  registerNativeComponent(a,'skip',factory('a'));registerNativeComponent(b,'skip',factory('b'));assert.deepEqual(events,[]);
  const deactivate=activateNativeComponents(a,'skip');const unregister=registerNativeComponent(a,'skip',factory('late'));unregister();deactivate();
  const next=activateNativeComponents(a,'skip');deactivate();disposeNativeComponents(a);next();disposeNativeComponents(b);
  assert.deepEqual(events,['mount a','mount late','remove late','remove a','mount a','remove a']);
 });
 test(`activation rollback and retry (${root})`,async()=>{
  const {registerNativeComponent,activateNativeComponents,disposeNativeComponents}=await imp('ui/component-lifecycle');const a={},events=[];
  registerNativeComponent(a,'nav',()=>{events.push('mount');return()=>events.push('remove');});let fail=true;registerNativeComponent(a,'nav',()=>{if(fail)throw Error('factory failed');return()=>events.push('second remove');});
  assert.throws(()=>activateNativeComponents(a,'nav'),/factory failed/);assert.deepEqual(events,['mount','remove']);fail=false;const off=activateNativeComponents(a,'nav');off();disposeNativeComponents(a);assert.deepEqual(events,['mount','remove','mount','second remove','remove']);
 });
 test(`reactive observers individually unsubscribe and dispose (${root})`,async()=>{
  const {createReactiveValueForContext}=await imp('state/reactive-value');const value=createReactiveValueForContext()(0),events=[];value.subscribe(v=>events.push('legacy '+v));let offB;const offA=value.observe(v=>{events.push('a '+v);offB();});offB=value.observe(v=>events.push('b '+v));value.value=1;offA();value.value=2;const offC=value.observe(v=>events.push('c '+v));value.dispose();value.value=3;offC();assert.deepEqual(events,['legacy 1','a 1','legacy 2']);
 });
}
