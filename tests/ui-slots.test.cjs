const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
for(const root of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(root,'typed',f+'.mjs')).href);
 const contribution=(id,order=0,slot='controls.end')=>({id,slot,order,title:'Plugin settings',render(){throw Error('fake surface only')}});
 const fakeSurface=()=>{const nodes=[],disposed=[];return {nodes,disposed,mount(item,before){const element={id:item.id};nodes.splice(before?nodes.indexOf(before):nodes.length,0,element);return {element,dispose(){nodes.splice(nodes.indexOf(element),1);disposed.push(item.id);}};}};};
 test(`deferred mounting, stable ordering, duplicate IDs, instance isolation (${root})`,async()=>{
  const {UISlotManager}=await imp('ui/slot-manager');const one=new UISlotManager(),two=new UISlotManager(),first=fakeSurface(),second=fakeSurface();
  const remove=one.register(contribution('late',50));one.register(contribution('early',10));one.register(contribution('same',10));two.register(contribution('late'));
  assert.ok(one.list().every(x=>!x.mounted));assert.throws(()=>one.register(contribution('late')),/Duplicate/);assert.throws(()=>one.register(contribution('invalid',0,'nope')),/Invalid/);
  one.attach(first);two.attach(second);assert.deepEqual(first.nodes.map(x=>x.id),['early','same','late']);assert.deepEqual(second.nodes.map(x=>x.id),['late']);
  remove();remove();assert.deepEqual(first.nodes.map(x=>x.id),['early','same']);assert.equal(second.nodes.length,1);
  one.detach(first);assert.deepEqual(first.disposed,['late','same','early']);assert.ok(one.list().every(x=>!x.mounted));one.attach(first);one.dispose();assert.equal(first.nodes.length,0);assert.deepEqual(one.list(),[]);assert.throws(()=>one.register(contribution('closed')),/closed/);two.dispose();
 });
 test(`surface binding before and after facade, detach and renew (${root})`,async()=>{
  const {UISlotManager,bindUIManager,bindUISurface}=await imp('ui/slot-manager');const m=new UISlotManager(),core={},next={},s=fakeSurface(),s2=fakeSurface();m.register(contribution('control'));
  const removeSurface=bindUISurface(core,s),removeManager=bindUIManager(core,m);assert.equal(s.nodes.length,1);removeSurface();assert.equal(s.nodes.length,0);removeManager();
  const removeNext=bindUIManager(next,m);const removeNextSurface=bindUISurface(next,s2);assert.equal(s2.nodes.length,1);removeManager();assert.equal(s2.nodes.length,1);removeNextSurface();removeNext();assert.equal(s2.nodes.length,0);m.dispose();
 });
 test(`failed mount, unsupported slot and scope-owned rollback (${root})`,async()=>{
  const {UISlotManager}=await imp('ui/slot-manager');const {createPluginRegistryClass}=await imp('plugins/registry');const errors=[],m=new UISlotManager(e=>errors.push(e)),s=fakeSurface();
  const surface={mount(item,before){if(item.id==='broken')throw Error('broken render');if(item.id==='unsupported')return;return s.mount(item,before);}};
  m.register(contribution('broken'));m.register(contribution('unsupported'));m.attach(surface);assert.equal(errors.length,1);assert.ok(m.list().every(x=>!x.mounted));
  const Registry=createPluginRegistryClass(),plugins=new Registry({ui:m});
  assert.throws(()=>plugins.use({id:'rollback',setup(_,scope){scope.registerUI(contribution('good'));throw Error('setup failed');}}),/setup failed/);assert.equal(s.nodes.length,0);assert.ok(!m.list().some(x=>x.id==='good'));
  plugins.use({id:'owned',setup(_,scope){scope.registerUI(contribution('owned'));}});assert.equal(s.nodes.length,1);plugins.remove('owned');assert.equal(s.nodes.length,0);m.dispose();
 });
 test(`removing active settings restores main menu, generic extension visibility (${root})`,async()=>{
  const {registerSettingRow}=await imp('ui/settings-contributions');const {showSubMenu,showMainMenu}=await imp('ui/track-menu');const row={head:{},menu:{},el:{remove(){this.removed=true;}}},other={head:{},menu:{}};const panel={dom:{el:{insertBefore(){}},about:{},other},showMenu(){this.activeSubMenu=undefined;this.restored=true;}};
  const remove=registerSettingRow(panel,'plugin:test',row);const hidden=[],shown=[];showSubMenu(panel.dom,row.menu,x=>hidden.push(x),x=>shown.push(x));assert.ok(hidden.includes(other.menu));assert.ok(hidden.includes(row.head));assert.deepEqual(shown,[row.menu]);showMainMenu(panel.dom,x=>hidden.push(x),x=>shown.push(x));assert.ok(shown.includes(row.head));panel.activeSubMenu=row.menu;remove();remove();assert.equal(panel.dom['plugin:test'],undefined);assert.equal(panel.restored,true);assert.equal(row.el.removed,true);
 });
 test(`destroy during render cannot leave a mounted contribution (${root})`,async()=>{
  const {UISlotManager}=await imp('ui/slot-manager');const m=new UISlotManager();let disposed=0;m.attach({mount(){m.dispose();return {element:{},dispose(){disposed++;}};}});m.register(contribution('reentrant'));assert.equal(disposed,1);assert.deepEqual(m.list(),[]);
 });
}
