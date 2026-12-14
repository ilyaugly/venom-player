import {definePlugin, defineLazyPlugin, PLUGIN_API_VERSION, FEATURE_IDS, UI_SLOTS} from '../sdk/index.js';
import type {Player, PlayerPlugin, PluginManifest, FeatureId, UISlot, PlayerOptions, UIMountContext} from '../sdk/index.js';
import type {Player as CorePlayer, PlayerPlugin as CorePlugin} from '../types/venom-player.js';
import example from '../sdk/examples/pause-control.mjs';
declare const player: Player;
declare const corePlayer: CorePlayer;
const toCore: CorePlayer = player;
const fromCore: Player = corePlayer;
const plugin: PlayerPlugin = definePlugin({id:'typed-sdk',setup(p,scope){
  p.on('viewProgress',(time,duration)=>{const ratio:number=time/duration;void ratio;});
  scope.registerUI({id:'typed-sdk.settings',slot:'settings',title:'SDK',render(ctx:UIMountContext){const el=ctx.document.createElement('div');ctx.defer(()=>el.remove());return el;}});
  scope.listen(document,'click',()=>{});
  scope.defer(()=>{});
}});
const toCorePlugin: CorePlugin = plugin;
const manifest: PluginManifest = {id:example.id,version:'1.0.0',apiVersion:PLUGIN_API_VERSION,dependencies:[]};
const result: Promise<string[]> = player.loadPlugins([defineLazyPlugin({manifest,load:async()=>example})]);
const options: PlayerOptions={publicPath:'/player/',features:{'subtitle-style':false}};
const ids: readonly FeatureId[]=FEATURE_IDS;
const slots: readonly UISlot[]=UI_SLOTS;
player.usePlugin(plugin);player.removePlugin(plugin.id);
// @ts-expect-error unknown feature
player.features.enable('not-a-feature');
// @ts-expect-error invalid UI slot
const wrongSlot: UISlot='not-a-slot';
// @ts-expect-error incompatible API version
const bad: PluginManifest={id:'bad',version:'1',apiVersion:2};
// @ts-expect-error asynchronous setup is unsupported
const asyncPlugin=definePlugin({id:'async',async setup(){}});
// @ts-expect-error invalid render result
player.ui.register({id:'bad',slot:'overlay',render:()=>42});
void [toCore,fromCore,toCorePlugin,result,options,ids,slots];

const canonicalSkin: import('../sdk/index.js').Theme = 'ruclassic';
void canonicalSkin;
