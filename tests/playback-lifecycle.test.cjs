const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
function surface(){
 const children=[];const parent={insertBefore(node,before){assert.ok(children.includes(before));children.splice(children.indexOf(before),0,node);node.parentNode=this;}};
 const element=()=>({parentNode:null,remove(){if(this.parentNode){children.splice(children.indexOf(this),1);this.parentNode=null;}}});
 const root={ownerDocument:{createTextNode:element}};const layout={wrapper:root,Sound:{},Timeline:{},Play:{ruclassic:true},mount(slot,node){children.push(node);node.parentNode=parent;}};return {layout,root,children,element};
}
for(const dir of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(dir,'typed',f+'.mjs')).href);
 test(`volume state, preferences, mount bindings and stale actions (${dir})`,async()=>{
  const {createVolumeLifecycle}=await imp('ui/playback-lifecycle'),{activateNativeComponents}=await imp('ui/component-lifecycle');
  const s=surface(),saved=[],actions=[],instances=[],bindings=[];
  class Volume{constructor(skin,toggle,change,wheel,save){assert.equal(save,false);this.button=s.element();skin.mount(skin.Sound,this.button);this.slider={};this.toggle=toggle;this.change=change;this.wheel=wheel;instances.push(this);}update(...state){this.state=state;}destroy(){this.destroyed=true;}}
  const facade=createVolumeLifecycle(s.layout,Volume,()=>actions.push('toggle'),v=>actions.push(v),v=>actions.push(v),{setVolume:v=>saved.push(v),set:(k,v)=>saved.push([k,v])},(n,v)=>n.visible=v);
  facade.bindMount(instance=>{bindings.push(instance);return ()=>bindings.push('off');});facade.update(true,.4);facade.setVisible(false);assert.equal(instances.length,0);
  const off=activateNativeComponents(s.root,'volume'),first=instances[0];assert.deepEqual(first.state,[true,.4]);assert.equal(first.button.visible,false);first.change(.2);off();assert.equal(first.destroyed,true);assert.equal(first.button.parentNode,null);first.toggle();first.wheel(.3);assert.deepEqual(actions,[.2]);
  facade.update(false,.7);facade.setVisible(true);const again=activateNativeComponents(s.root,'volume');assert.deepEqual(instances[1].state,[false,.7]);assert.deepEqual(saved,[.4,['.muted',true],.7,['.muted',false]]);assert.deepEqual(bindings,[first,'off',instances[1]]);again();facade.destroy();
 });
 test(`timeline restores media state, buffer and independent sections (${dir})`,async()=>{
  const {createTimelineLifecycle}=await imp('ui/playback-lifecycle'),{activateNativeComponents}=await imp('ui/component-lifecycle'),{createReactiveValueForContext}=await imp('state/reactive-value');
  const s=surface(),instances=[],buffers=[],seeks=[],events=[];const section={start:8,end:10,skip:true};
  class Timeline{constructor(skin,seek,sections,emit){this.el=s.element();this.progress={};skin.mount(skin.Timeline,this.el);this.seek=seek;this.emit=emit;instances.push(this);}hide(){this.hidden=true;}show(){this.hidden=false;}destroy(){this.destroyed=true;}}
  class Buffer{constructor(){buffers.push(this);}update(ranges){this.ranges=ranges;}}
  const {timeline,buffered}=createTimelineLifecycle(s.layout,Timeline,Buffer,v=>seeks.push(v),[section],e=>events.push(e),{value:true},createReactiveValueForContext());
  timeline.duration=10;timeline.time=8;timeline.hide();buffered.update([[0,25]]);assert.equal(timeline.section$.value,section);assert.deepEqual(events,['endedSoon']);assert.equal(instances.length,0);
  const off=activateNativeComponents(s.root,'timeline'),first=instances[0],gen=timeline.generation;assert.equal(first.time,8);assert.equal(first.duration,10);assert.equal(first.hidden,true);assert.deepEqual(buffers[0].ranges,[[0,25]]);first.seek(.2);off();assert.ok(timeline.generation!==gen);assert.equal(first.destroyed,true);assert.equal(first.el.parentNode,null);first.seek(.5);assert.deepEqual(seeks,[.2]);
  timeline.time=9;buffered.update([[0,50]]);const again=activateNativeComponents(s.root,'timeline');assert.deepEqual(events,['endedSoon']);assert.equal(instances[1].time,9);assert.deepEqual(buffers[1].ranges,[[0,50]]);timeline.show();assert.equal(instances[1].hidden,false);again();timeline.destroy();
 });
}
