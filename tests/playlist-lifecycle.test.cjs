const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
function surface(){
 const children=[];const parent={children,insertBefore(node,before){const i=children.indexOf(before);assert.ok(i>=0);node.remove();children.splice(children.indexOf(before),0,node);node.parentNode=this;}};
 const element=()=>({parentNode:null,attrs:new Set(),setAttribute(name){this.attrs.add(name);},remove(){if(this.parentNode){const i=children.indexOf(this);if(i>=0)children.splice(i,1);this.parentNode=null;}}});
 const doc={createTextNode:element};parent.ownerDocument=doc;const root={ownerDocument:doc};const add=node=>{children.push(node);node.parentNode=parent;return node;};return {root,parent,element,add,children};
}
for(const root of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(root,'typed',f+'.mjs')).href);
 test(`independent playlist mount and model, stale actions (${root})`,async()=>{
  const {createPlaylistLifecycle}=await imp('ui/playlist-lifecycle'),{activateNativeComponents,disposeNativeComponents}=await imp('ui/component-lifecycle'),{createPlaylistModelClass}=await imp('playlist/playlist-model');
  const s=surface(),layout={wrapper:s.root,Playlist:{kind:'side'},PlaylistBtn:{},mount(slot,node){assert.ok(slot);return s.add(node);}};
  const changes=[],instances=[];let disposed=0,hidden=0,modal=0;
  const first={id:1,episode:1},second={id:2,episode:2};const selection={seasons:[{season:1,episodes:[first,second]}],current:first,open:true,changeEpisode:episode=>changes.push(episode.id)};
  const facade=createPlaylistLifecycle(layout,selection,(skin,p)=>{const el=s.element(),button=s.element();skin.mount(skin.Playlist,el);skin.mount(skin.PlaylistBtn,button);const instance={el,choose:()=>p.changeEpisode(second),show(){this.beforeShow?.();},hide(){hidden++;return true;},dispose(){disposed++;},open:p.open};instances.push(instance);return instance;},createPlaylistModelClass());
  facade.beforeShow=()=>modal++;assert.equal(facade.getNextPrevEpisodes(first)[0],second);assert.equal(s.children.length,2);assert.equal(facade.el,undefined);
  const off=activateNativeComponents(s.root,'playlist');assert.equal(s.children.length,4);const old=instances[0],oldShow=facade.show;assert.equal(old.open,true);facade.show();old.choose();assert.deepEqual(changes,[2]);assert.equal(modal,1);off();assert.equal(s.children.length,2);assert.equal(facade.el,undefined);old.choose();oldShow();assert.deepEqual(changes,[2]);assert.equal(modal,1);assert.equal(disposed,1);
  const again=activateNativeComponents(s.root,'playlist');assert.equal(instances[1].open,false);assert.notEqual(facade.el,old.el);assert.equal(s.children.length,4);facade.show();assert.equal(modal,2);again();assert.equal(hidden,2);assert.equal(disposed,2);disposeNativeComponents(s.root);
 });
 test(`settings rows rebuild from current state, preserve order and close old menu (${root})`,async()=>{
  const {registerNativeSettingsRows,nativeSettingFeature}=await imp('ui/settings-row-lifecycle'),{activateNativeComponents,disposeNativeComponents}=await imp('ui/component-lifecycle');
  const s=surface(),before=s.add(s.element()),quality=s.add(s.element()),after=s.add(s.element()),created=[];let closed=0;
  const panel={dom:{el:s.parent,quality:{el:quality}},ctrl:{ls:{quality:{value:[720,1080]}},quality:{value:720},api:{quality:()=>{}}},showMenu(){closed++;this.activeSubMenu=undefined;},_make(key,items,value,change,title,sync){assert.equal(sync,false);const row={el:s.element(),menu:{},head:{classList:{add(){}}},items,value,change};created.push(row);this.dom[key]=row;return row;}};
  const rows=registerNativeSettingsRows(s.root,panel);assert.equal(nativeSettingFeature('constructor'),undefined);assert.equal(rows.has('quality'),true);assert.equal(rows.has('sound'),false);assert.equal(s.children.length,3);assert.equal(quality.parentNode,null);
  const callback=()=>{};rows.update('quality',[480,720],480,callback);assert.equal(created.length,0);const off=activateNativeComponents(s.root,'quality');const first=panel.dom.quality;assert.deepEqual(first.items,[480,720]);assert.equal(first.value,480);assert.equal(first.change,callback);assert.equal(s.children[0],before);assert.equal(s.children[1],first.el);assert.equal(s.children.at(-1),after);
  panel.activeSubMenu=first.menu;off();assert.equal(closed,1);assert.equal(first.el.parentNode,null);assert.equal(s.children.length,3);rows.update('quality',[1080],1080,callback);const again=activateNativeComponents(s.root,'quality');assert.equal(panel.dom.quality.value,1080);assert.notEqual(panel.dom.quality,first);again();disposeNativeComponents(s.root);
 });
}
