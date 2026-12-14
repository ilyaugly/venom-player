/** Legacy menu callbacks and visibility ordering. DOM construction remains in the core. */
interface SoundHost { hide(): unknown; markSound(index: number, name: unknown): unknown }
export function selectSound(host: SoundHost, tracks: unknown[], selected: unknown, change: (index: number)=>unknown, persist: (name: unknown)=>unknown): void {
  const index = tracks.findIndex(track => track === selected);
  change(index); host.hide(); host.markSound(index, selected);
  if (tracks.length > 1) persist(selected);
}
export function selectCaption(host: {hide(): unknown}, selected: unknown, change: (value: unknown)=>unknown): void {
  change(selected); host.hide();
}
interface MenuItem { head?: unknown; menu?: unknown }
interface MenuDom { header?: unknown; [key:string]: unknown }
type Visibility = (element: unknown)=>unknown;
function menuItems(dom:MenuDom): MenuItem[] {
  return Object.keys(dom).filter(key=>key!=='header'&&key!=='el').map(key=>dom[key]).filter((item):item is MenuItem=>!!item&&typeof item==='object'&&('head' in item||'menu' in item));
}
export function showSubMenu(dom: MenuDom, selected: unknown, hide: Visibility, show: Visibility): void {
  hide(dom.header); for (const item of menuItems(dom)) {hide(item.head);if(item.menu!==selected)hide(item.menu);} show(selected);
}
export function showMainMenu(dom: MenuDom, hide: Visibility, show: Visibility): void {
  for(const item of menuItems(dom))hide(item.menu);show(dom.header);for(const item of menuItems(dom))show(item.head);
}

/** Project public streaming track descriptors into the existing Venom settings.
 * Resolution labels stay numeric so the existing quality rules and icons still apply. */
import type { EngineTracks } from '../media/engine-contract';
import {qualityHeight, streamQualityChoices, streamQualityId, streamSubtitleLabels} from '../media/engine-contract';
export {streamQualityChoices, streamQualityId, streamSubtitleLabels} from '../media/engine-contract';
type StreamMenusEngine = Pick<import('../media/engine-contract').MediaEngine, 'getTracks' | 'selectQuality' | 'selectSubtitle'>;
type QualityChoice = number | 'auto';
interface QualityMenu { list: QualityChoice[]; active: QualityChoice; change(value: QualityChoice): void }
interface StreamMenuPanel {
  makeQuality(options: QualityMenu): void;
  updateQuality(value: QualityChoice): void;
  selectQuality(value: QualityChoice): unknown;
  makeCC(labels: string[], change: (value: string) => void): void;
  markCC(index: number): void;
  button: {setIcon(value: QualityChoice): void};
}
interface StreamRadialMenu { makeQuality(options: QualityMenu): void; updateQuality(value: QualityChoice): void }
function streamActiveQuality(tracks: EngineTracks): QualityChoice {
  const track = tracks.qualities.find(track => track.id === tracks.quality);
  return track ? qualityHeight(track) ?? 'auto' : 'auto';
}
/** The returned updater can be called for each track snapshot. Unchanged menus are
 * not rebuilt during ABR adaptation or selection events. */
export function createStreamMenuUpdater(engine: StreamMenusEngine, panel: StreamMenuPanel, radial: () => StreamRadialMenu | undefined, off: string, manageSubtitles = true, persistSubtitle?: (label: string) => void, isCurrent: () => boolean = () => true): () => void {
  let qualitySignature: string | undefined, subtitleSignature: string | undefined;
  let activeQuality: QualityChoice | undefined, activeSubtitle: string | null | undefined;
  let radialMenu: StreamRadialMenu | undefined;
  return () => {
    if (!isCurrent()) return;
    const tracks = engine.getTracks(), list = streamQualityChoices(tracks), active = streamActiveQuality(tracks);
    const qualityKey = JSON.stringify(list), currentRadial = radial();
    const choice: QualityMenu = {list,active,change: value => { if (!isCurrent()) return; engine.selectQuality(streamQualityId(engine.getTracks(),value)); }};
    if (qualityKey !== qualitySignature) {
      panel.makeQuality(choice); panel.button.setIcon(active);
    } else if (active !== activeQuality && list.length) panel.updateQuality(active);
    // Radial selection goes through the original settings policy, including quality restrictions.
    if (currentRadial && (qualityKey !== qualitySignature || currentRadial !== radialMenu)) currentRadial.makeQuality({...choice,change:value=>{if (isCurrent()) panel.selectQuality(value);}});
    else if (currentRadial && active !== activeQuality && list.length) currentRadial.updateQuality(active);
    qualitySignature = qualityKey; activeQuality = active; radialMenu = currentRadial;
    if (!manageSubtitles) return;
    const subtitles = streamSubtitleLabels(tracks,off), subtitleKey = JSON.stringify(subtitles);
    if (subtitleKey !== subtitleSignature && (subtitles.length || subtitleSignature !== undefined)) {
      panel.makeCC(subtitles.map(track=>track.label), value=>{
        if (!isCurrent()) return;
        if (value === off) engine.selectSubtitle(null);
        else {
          const id = subtitles.find(track=>track.label===value)?.id;
          if (id === undefined || !engine.getTracks().subtitles.some(track=>track.id===id)) throw new Error('Субтитры недоступны');
          engine.selectSubtitle(id);
        }
        persistSubtitle?.(value);
      });
      panel.markCC(subtitles.findIndex(track=>track.id===tracks.subtitleId));
    } else if (activeSubtitle !== tracks.subtitleId && subtitleSignature !== undefined) panel.markCC(subtitles.findIndex(track=>track.id===tracks.subtitleId));
    // Do not create an empty caption menu before the first track arrives.
    if (subtitles.length || subtitleSignature !== undefined) subtitleSignature = subtitleKey;
    activeSubtitle = tracks.subtitleId;
  };
}
