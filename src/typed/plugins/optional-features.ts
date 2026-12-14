import {createAmbientLightPlugin,type AmbientHost,type AmbientSettingInstaller} from './ambient-light';
import {installCaptionStyle} from '../ui/caption-style';
import type {Plugin} from './registry';
export interface OptionalHost extends AmbientHost {config?:{ambientLight?:boolean;theme?:unknown}}
export const OPTIONAL_FEATURES = ['subtitle-style','ambient-light'] as const;
export const AVAILABLE_OPTIONAL_FEATURES: readonly string[] = OPTIONAL_FEATURES;
export function optionalFeature(id:string,installSetting:AmbientSettingInstaller):Plugin<OptionalHost>|undefined {
  if(id==='ambient-light')return createAmbientLightPlugin(installSetting);
  if(id==='subtitle-style')return {id,setup(owner,scope){installCaptionStyle(owner.wrapper,owner.videoElement,owner.cp.settings,owner.config?.theme,scope.defer);}};
  return undefined;
}
