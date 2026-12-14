const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
function surface(){
 const children=[];const parent={insertBefore(node,before){assert.ok(children.includes(before));children.splice(children.indexOf(before),0,node);node.parentNode=this;}};
 const element=()=>({parentNode:null,remove(){if(this.parentNode){children.splice(children.indexOf(this),1);this.parentNode=null;}}});
 const anchor=element();children.push(anchor);anchor.parentNode=parent;return {root:{},anchor,children,element};
}
for(const dir of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(dir,'typed',f+'.mjs')).href);
 test(`radial slots restore state and invalidate replaced actions (${dir})`,async()=>{
  const {registerRadialControl}=await imp('ui/radial-lifecycle'),{activateNativeComponents}=await imp('ui/component-lifecycle');
  const s=surface(),views=[],actions=[];let value=1,clears=0;
  const refresh=registerRadialControl(s.root,'quality',s.anchor,active=>{const el=s.element(),snapshot=value;el.action=()=>{if(active())actions.push(snapshot);};views.push(el);return el;},()=>clears++);
  refresh();assert.equal(views.length,0);const off=activateNativeComponents(s.root,'quality');views[0].action();assert.equal(s.children.length,2);
  value=2;refresh();assert.equal(views[0].parentNode,null);views[0].action();views[1].action();off();views[1].action();assert.equal(s.children.length,1);
  value=3;const again=activateNativeComponents(s.root,'quality');views[2].action();assert.deepEqual(actions,[1,2,3]);again();assert.equal(s.children.length,1);assert.ok(clears>=3);
 });
 test(`radial render failure leaves no stale mounted component (${dir})`,async()=>{
  const {registerRadialControl}=await imp('ui/radial-lifecycle'),{activateNativeComponents}=await imp('ui/component-lifecycle');
  const s=surface();let fail=true,action;
  registerRadialControl(s.root,'playback-speed',s.anchor,active=>{action=active;if(fail)throw Error('render');return s.element();},()=>{});
  assert.throws(()=>activateNativeComponents(s.root,'playback-speed'),/render/);assert.equal(action(),false);assert.equal(s.children.length,1);
  fail=false;const off=activateNativeComponents(s.root,'playback-speed');assert.equal(action(),true);off();assert.equal(action(),false);assert.equal(s.children.length,1);
 });
}
