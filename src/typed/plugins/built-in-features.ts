import {activateNativeComponents,disposeNativeComponents} from '../ui/component-lifecycle';
import {BROWSER_FEATURE_IDS,setBrowserControl,bindBrowserControlGuard,type BrowserFeatureId} from '../browser/control-features';
import {bindFeatureSurface,type FeatureId} from './feature-manager';
import type {AmbientSettingInstaller} from './ambient-light';
import {optionalFeature,type OptionalHost} from './optional-features';
import type {Plugin} from './registry';
import {PLAYLIST_FEATURE_IDS,setPlaylistFeature,type PlaylistFeatureId} from '../playlist/feature-gate';
import {PLAYBACK_FEATURE_IDS,setPlaybackControl,bindPlaybackControlGuard,type PlaybackFeatureId} from '../playback/control-features';
interface Host extends OptionalHost { use:()=>void;config?:{ambientLight?:boolean;theme?:unknown} }
interface Registry {use(plugin:Plugin<Host>):void;remove(id:string):boolean;dispose():unknown[]}
/** Each native core owns its feature mounts via the same plugin lifecycle as external extensions. */
export function attachBuiltInFeatures(host:Host,createRegistry:(owner:Host)=>Registry,installSetting:AmbientSettingInstaller):void {
  const registry=createRegistry(host);
  // Native UI may already exist when the public manager attaches. Start disabled
  // and enable only the features selected by that manager.
  for(const id of PLAYLIST_FEATURE_IDS)setPlaylistFeature(host.wrapper,id,false);
  for(const id of PLAYBACK_FEATURE_IDS)setPlaybackControl(host,id,false);
  for(const id of BROWSER_FEATURE_IDS)setBrowserControl(host,id,false);
  const unguardBrowser=bindBrowserControlGuard(host.wrapper);
  const unguard=bindPlaybackControlGuard(host.wrapper);
  const detach=bindFeatureSurface(host,{mount(id:FeatureId){
    const plugin:Plugin<Host>=optionalFeature(id,installSetting) as Plugin<Host>|undefined ?? (BROWSER_FEATURE_IDS.includes(id as BrowserFeatureId)?{id,setup(owner,scope){const feature=id as BrowserFeatureId;scope.defer(()=>setBrowserControl(owner,feature,false));setBrowserControl(owner,feature,true);scope.defer(activateNativeComponents(owner.wrapper,feature));}}:PLAYBACK_FEATURE_IDS.includes(id as PlaybackFeatureId)?{id,setup(owner,scope){const feature=id as PlaybackFeatureId;scope.defer(()=>setPlaybackControl(owner,feature,false));setPlaybackControl(owner,feature,true);scope.defer(activateNativeComponents(owner.wrapper,feature));}}:{id,setup(owner,scope){const feature=id as PlaylistFeatureId;scope.defer(()=>setPlaylistFeature(owner.wrapper,feature,false));setPlaylistFeature(owner.wrapper,feature,true);scope.defer(activateNativeComponents(owner.wrapper,feature));}});
    registry.use(plugin);return ()=>{registry.remove(id);};
  }});
  host.use=()=>{try{detach();registry.dispose().forEach(error=>console.error('Venom feature cleanup failed',error));}finally{try{disposeNativeComponents(host.wrapper);}finally{unguard();unguardBrowser();}}};
}
