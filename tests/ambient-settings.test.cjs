const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
for(const root of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(root,'typed',f+'.mjs')).href);
 test(`ambient reuses native setting row and submenu (${root})`,async()=>{
  const {attachAmbientSetting}=await imp('ui/settings-panel');const {showMainMenu}=await imp('ui/track-menu');
  const calls=[];let change,update;
  const list=[0,1].map(()=>({classList:{toggle:(key,flag)=>calls.push([key,flag])}}));
  const row={head:{},menu:{},value:{},list:{children:list},el:{appendChild(node){calls.push('append')}}};
  const panel={dom:{about:{},el:{insertBefore(){calls.push('insert')}}},_make(key,external,value){assert.equal(key,'ambientLight');assert.equal(value,'Вкл.');this.dom[key]=row;return row;},makeSubMenu(item,key,values,active,cb){assert.equal(item,row);assert.deepEqual(values,['Вкл.','Выкл.']);assert.equal(active,'Вкл.');change=cb;return row.menu;},showMenu(){calls.push('main')}};
  update=attachAmbientSetting(panel,true,enabled=>{calls.push(enabled);update(enabled)}, {},{active:'active'}, {}, {},{Q:{on:'Вкл.',off:'Выкл.'}});
  assert.equal(panel.dom.ambient,row);assert.equal(panel.dom.ambientLight,undefined);assert.equal(row.value.textContent,'Вкл.');change('Выкл.');assert.equal(row.value.textContent,'Выкл.');assert.ok(calls.includes(false));update(true,true);assert.equal(row.value.textContent,'Недоступно');
  const dom=Object.assign({header:{},ambient:row,about:{}},Object.fromEntries(['skip','quality','sound','speed','cc','fit'].map(k=>[k,{}])));const hidden=[];showMainMenu(dom,e=>hidden.push(e),()=>{});assert.ok(hidden.includes(row.menu));
 });
 test(`preview uses real dialog/error classes without altering content or ads (${root})`,async()=>{
  const {bindUiPreview}=await imp('ui/ui-preview');const trace=[];let cleanup,actions;
  class Overlay{constructor(wrapper){assert.equal(wrapper,host.wrapper);this.el={remove:()=>trace.push('remove')};}add(text){trace.push(text);return this;}show(){trace.push('show');}hide(){trace.push('hide');}}
  const host={wrapper:{},videoElement:{currentTime:42},ui:{modals:{hide(){trace.push('modals')}},temporaryShow(){},badNews:new Object(),notify(){}},cp:{message:{resume(text,choose){trace.push(text);choose(true)}}},set use(value){cleanup=value;}};
  host.ui.badNews.constructor=Overlay;bindUiPreview(host,a=>actions=a);const action=id=>actions.find(x=>x.id===id);
  const network=action('network'),resume=action('resume'),close=action('close');network.run();assert.ok(trace.some(x=>x.includes('NETWORK_ERROR')));assert.ok(trace.includes('show'));resume.run();assert.ok(trace.includes('remove'));assert.ok(trace.includes('Вы остановились на 02:53.'));assert.equal(host.videoElement.currentTime,42);host.isAds=true;const length=trace.length;network.run();assert.equal(trace.length,length);host.isAds=false;network.run();close.run();assert.equal(trace.at(-2),'remove');cleanup();assert.equal(actions.length,0);const final=trace.length;network.run();assert.equal(trace.length,final);
 });
}
