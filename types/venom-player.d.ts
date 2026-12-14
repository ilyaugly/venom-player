/** Public API of the recovered local fork, not upstream declarations. */
export type {Theme, CssVars, Subtitle, VideoSource, PlayerPlaylist, PlayerOptionsBase, PlayerOptions, Recommendation, NativeMediaEvent, PlayerEventMap, PlayerEventListener, PlayerPlugin, PlayerSettings, Player, CssPonyfill, PlayerStats, VenomPlayerApi} from '../src/typed/api/public-api';
export type {Episode, Season} from '../src/typed/playlist/playlist-model';
import type {VenomPlayerApi} from '../src/typed/api/public-api';
declare global { const VenomPlayer: VenomPlayerApi; }

export type {PluginScope} from "../src/typed/plugins/registry";

export type { UISlot, UIContribution, UIContributionStatus, UIMountContext, UIRegistration } from "../src/typed/ui/slot-manager";

export type {FeatureId,FeatureOptions,FeatureStatus,FeatureRegistration} from '../src/typed/plugins/feature-manager';

export type {PluginManifest,PluginDefinition} from '../src/typed/plugins/plugin-loader';
