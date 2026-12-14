import type { Player, PlayerOptions } from '../types/venom-player';
const options: PlayerOptions = { publicPath: '/dist/', container: document.body, theme: 'modern', source: { file: { 270: '/examples/sample.mp4' } } };
const player: Player = VenomPlayer.make(options);
player.on('ready', () => player.play());
player.seek(3);
player.cssVars = { 'color-primary': '#2283DC' };

player.usePlugin({id: 'example', setup(p) { const callback = () => {}; p.on('ready', callback); return () => { p.off('ready', callback); }; }});
player.removePlugin('example');

player.on('viewProgress', (time, duration) => { const progress: number = time / duration; void progress; });
player.once('playlistItem', item => { const season: number | undefined = item.season; void season; });
player.on('play', event => { const native: Event = event; void native; });
player.on('progress 50%', () => {});
player.on('custom', (value: string) => { void value; });
player.titleMode(true);
player.showRecommendations([{id:1,name:'Test',genre:[{name:'Drama'}]}]);
VenomPlayer.cssVars({watch:true});
VenomPlayer.cssVars.reset();
const online: boolean = VenomPlayer.stats.online;
void online;
VenomPlayer.stats({hit:'test'});
// @ts-expect-error seek expects seconds, not a string
player.seek('3');
// @ts-expect-error progress payload is numeric
player.on('viewProgress', (time: string) => { void time; });
// @ts-expect-error native media event is Event, not number
player.on('play', (event: number) => { void event; });
// @ts-expect-error upstream recommendation renderer requires genre array
player.showRecommendations([{id:1,name:'Test'}]);
// @ts-expect-error boolean title mode
player.titleMode('fullscreen');

const seriesOptions: PlayerOptions = { publicPath: "/dist/", playlist: {id:"series",current:{season:1,episode:"2"},seasons:[{season:1,episodes:[{episode:"2",id:"ep2",source:{hls:"/video/master.m3u8"}}]}]}};
void seriesOptions;

player.usePlugin({id:'ui-example',setup(p,scope){
  scope.registerUI({id:'example-button',slot:'controls.end',order:10,render(ctx){
    const button=ctx.document.createElement('button');
    button.onclick=()=>p.pause();ctx.defer(()=>{button.onclick=null;});return button;
  }});
}});
const mounted: boolean|undefined = player.ui.list()[0]?.mounted;
void mounted;
// @ts-expect-error invalid slot
player.ui.register({id:'invalid',slot:'arbitrary',render:()=>document.createElement('div')});

player.features.disable("subtitle-style");
player.features.enable("ambient-light");
const featureStates = player.features.list();
const featureOptions: PlayerOptions = {...options, features: {"subtitle-style": false}};
// typed local lazy plugin definitions and build capabilities.
const compiledFeatures = player.features.available();
const pluginIds: Promise<string[]> = player.loadPlugins([{manifest:{id:'typed-lazy',apiVersion:1,version:'1.0.0',dependencies:[]},load:async()=>({id:'typed-lazy',setup(p,scope){scope.defer(()=>{});p.pause();}})}]);
const activePluginIds: string[] = player.listPlugins();
void compiledFeatures;void pluginIds;void activePluginIds;
