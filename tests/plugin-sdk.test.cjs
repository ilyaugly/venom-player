const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{execFileSync}=require('node:child_process'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
const sdk=()=>import(pathToFileURL(path.join(root,'sdk/index.js')).href);
test('SDK declarations and runtime constants are current',async()=>{
 execFileSync(process.execPath,['tools/build-plugin-sdk.cjs','--check'],{cwd:root});
 const s=await sdk();assert.equal(s.PLUGIN_API_VERSION,1);assert.equal(s.UI_SLOTS.length,7);assert.equal(s.FEATURE_IDS.length,20);assert.equal(new Set(s.FEATURE_IDS).size,20);assert.ok(Object.isFrozen(s.UI_SLOTS));assert.ok(Object.isFrozen(s.FEATURE_IDS));
 const plugin={id:'identity',setup(){}};assert.equal(s.definePlugin(plugin),plugin);const def={manifest:{id:plugin.id,apiVersion:s.PLUGIN_API_VERSION,version:'1.0.0'},load:async()=>plugin};assert.equal(s.defineLazyPlugin(def),def);
 const declarations=fs.readFileSync(path.join(root,'sdk/index.d.ts'),'utf8');assert.ok(!/\bimport\s*\(/.test(declarations));assert.ok(!declarations.includes('../src/'));
});
for(const build of ['dist','.build/vite-input'])test(`public SDK integration (${build})`,async()=>{
 const s=await sdk(),imp=f=>import(pathToFileURL(path.join(root,build,'typed',f+'.mjs')).href);
 const {createPublicPlayer}=await imp('api/public-api'),{createPluginRegistryClass}=await imp('plugins/registry'),{bindUISurface,UI_SLOTS}=await imp('ui/slot-manager'),{FEATURE_IDS}=await imp('plugins/feature-manager'),{PLUGIN_API_VERSION}=await imp('plugins/plugin-loader');
 assert.deepEqual(s.FEATURE_IDS,FEATURE_IDS);assert.deepEqual(s.UI_SLOTS,UI_SLOTS);assert.equal(s.PLUGIN_API_VERSION,PLUGIN_API_VERSION);
 const Registry=createPluginRegistryClass();let cleanup=0,mount=0,unmount=0,pause=0;const core={pause(){pause++},destroy(){}};
 const player=createPublicPlayer(core,p=>new Registry(p),()=>null,e=>{throw e});
 const detach=bindUISurface(core,{mount(){mount++;return {element:{},dispose(){unmount++}}}});
 const plug=s.definePlugin({id:'sdk-demo',setup(p,scope){scope.defer(()=>cleanup++);scope.registerUI({id:'sdk-demo.button',slot:'controls.end',render(){return {}}});p.pause();}});
 const lazy=s.defineLazyPlugin({manifest:{id:plug.id,version:'1.0.0',apiVersion:s.PLUGIN_API_VERSION},load:async()=>plug});
 assert.deepEqual(await player.loadPlugins([lazy]),[plug.id]);assert.equal(pause,1);assert.equal(mount,1);assert.equal(player.ui.list()[0].mounted,true);assert.equal(player.removePlugin(plug.id),true);assert.equal(cleanup,1);assert.equal(unmount,1);assert.deepEqual(player.ui.list(),[]);
 player.usePlugin(plug);player.destroy();assert.equal(cleanup,2);assert.equal(unmount,2);detach();
});
