import {browserControlEnabled,markBrowserControl} from '../browser/control-features';
import type {ShakaDiagnostics} from '../media/shaka-engine';
import type {StreamP2PStats} from '../media/engine-contract';

export interface TechnicalInfoHost {
  videoElement: HTMLVideoElement;
  isAds?: boolean;
  source?: {streamEngine?: {getDiagnostics?(): ShakaDiagnostics}; streamKind?: 'hls' | 'dash'; sourcePending?: number; live?: boolean; streamP2PStats?: StreamP2PStats};
}
export type InfoRow = readonly [string, string];
const unknown = 'Нет данных';
const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0;
const positive = (n: unknown): n is number => finite(n) && n > 0;
const rate = (n: unknown) => positive(n) ? `${(n / 1000).toFixed(0)} кбит/с` : unknown;
const size = (n: unknown) => finite(n) ? `${(n / 1048576).toFixed(2)} МиБ` : unknown;
const resolution = (w: unknown,h: unknown) => positive(w) && positive(h) ? `${w} × ${h}` : unknown;
const seconds = (n: unknown) => finite(n) ? `${n.toFixed(1)} с` : unknown;
function nativeFormat(url: string): string {
  // The actual current media URL is used only for the suffix; never display signed URLs.
  let pathname: string;
  try { pathname = new URL(url).pathname; } catch (_) { return unknown; }
  const match = /\.(mp4|m4v|webm|ogv|ogg|mov|m3u8|mpd)$/i.exec(pathname);
  if (!match) return unknown;
  const ext = match[1].toLowerCase();
  return ({m3u8:'HLS',mpd:'MPEG-DASH',m4v:'MP4',ogv:'Ogg',ogg:'Ogg',mp4:'MP4',webm:'WebM',mov:'MOV'} as Record<string,string>)[ext] + ' (по URL)';
}
function bufferedAhead(video: HTMLVideoElement): number | undefined {
  if (!finite(video.currentTime)) return undefined;
  for (let i=0; i<video.buffered.length; i++) {
    if (video.buffered.start(i)<=video.currentTime && video.currentTime<=video.buffered.end(i)) return video.buffered.end(i)-video.currentTime;
  }
  return video.readyState > 0 ? 0 : undefined;
}
export function readTechnicalInfo(host: TechnicalInfoHost): InfoRow[] {
  const video = host.videoElement, source = host.source;
  const ad = !!host.isAds;
  const engine = ad ? undefined : source?.streamEngine;
  const pending = !ad && source?.sourcePending !== undefined;
  let diagnostics: ShakaDiagnostics | undefined;
  try { diagnostics = engine?.getDiagnostics?.(); } catch (_) { /* SDK may be disposing */ }
  const ready = !pending && !!engine && diagnostics?.state === 'ready';
  const native = !ad && !engine && !pending && !!video.currentSrc && video.readyState > 0 && !/^blob:/i.test(video.currentSrc);
  const manifest = ready ? diagnostics?.manifestType?.toLowerCase() : undefined;
  const kind = manifest || (ready ? source?.streamKind : undefined);
  const protocol = kind === 'hls' ? 'HLS' : kind === 'dash' ? 'MPEG-DASH' : kind || (native ? nativeFormat(video.currentSrc) : unknown);
  const activeVideo = ready ? diagnostics?.video : undefined;
  const activeAudio = ready ? diagnostics?.audio : undefined;
  const mediaReady = !ad && !pending && (ready || native) && video.readyState > 0;
  const frameStats = mediaReady ? video.getVideoPlaybackQuality?.() : undefined;
  const p2p = ready ? diagnostics?.p2p ?? source?.streamP2PStats : undefined;
  const live = ready ? diagnostics?.live : native ? (video.duration === Infinity || source?.live === true) : undefined;
  const engineName = engine ? diagnostics ? ['Shaka Player',diagnostics.version].filter(Boolean).join(' ') : 'Потоковый адаптер' : native ? 'HTML5 Video' : unknown;
  return [
    ['Медиадвижок',engineName],
    ['Формат потока',protocol],
    ['Состояние',ad ? 'Реклама' : pending || engine && !ready ? 'Загрузка / смена источника' : video.error ? 'Ошибка' : !mediaReady ? 'Ожидание данных' : video.ended ? 'Завершено' : video.paused ? 'Пауза' : video.readyState < 3 ? 'Буферизация' : 'Воспроизведение'],
    ['Режим',live === undefined ? unknown : live ? 'LIVE / IPTV' : 'VOD'],
    ['Размер видео',mediaReady ? resolution(video.videoWidth,video.videoHeight) : unknown],
    ['Выбранное качество',resolution(activeVideo?.width,activeVideo?.height)],
    ['ABR',ready && typeof diagnostics?.abr === 'boolean' ? diagnostics.abr ? 'Авто' : 'Вручную' : native ? 'Не применяется' : unknown],
    ['Видео / кодек',activeVideo?.codecs || unknown],
    ['Частота кадров',positive(activeVideo?.frameRate) ? `${activeVideo.frameRate} FPS` : unknown],
    ['Аудио',activeAudio ? [activeAudio.label,activeAudio.language].filter(Boolean).join(' / ') || unknown : unknown],
    ['Аудиокодек',activeAudio?.codecs || unknown],
    ['Субтитры',ready ? diagnostics?.subtitle ? [diagnostics.subtitle.label,diagnostics.subtitle.language].filter(Boolean).join(' / ') || 'Включены' : 'Выключены' : native ? Array.from(video.textTracks || []).filter(t=>t.mode==='showing').map(t=>t.label || t.language || 'Включены').join(', ') || 'Выключены' : unknown],
    ['Битрейт потока',rate(ready ? diagnostics?.stats?.streamBandwidth : undefined)],
    ['Оценка пропускной способности',rate(ready ? diagnostics?.stats?.estimatedBandwidth : undefined)],
    ['Буфер впереди',seconds(mediaReady ? bufferedAhead(video) : undefined)],
    ['Скорость',mediaReady && positive(video.playbackRate) ? `${video.playbackRate}×` : unknown],
    ['Пропущенные / всего кадров',finite(frameStats?.droppedVideoFrames) && finite(frameStats?.totalVideoFrames) ? `${frameStats.droppedVideoFrames} / ${frameStats.totalVideoFrames}` : unknown],
    ['P2P',p2p ? `${p2p.peers} пиров · ${p2p.ratio}%` : ready ? 'Нет активной P2P-статистики' : native ? 'Не применяется' : unknown],
    ['HTTP / P2P / раздача',p2p ? `${size(p2p.httpBytes)} / ${size(p2p.p2pBytes)} / ${size(p2p.uploadedBytes)}` : unknown],
    ...(p2p?.diagnostics ? [
      ['P2P скорость HTTP / P2P / отдача', [p2p.diagnostics.httpBps,p2p.diagnostics.p2pBps,p2p.diagnostics.uploadBps].map(n=>`${Math.round(n/1000)} кбит/с`).join(' / ')] as InfoRow,
      ['P2P ошибки трекера / пира / регистрации', `${p2p.diagnostics.trackerErrors} / ${p2p.diagnostics.peerErrors} / ${p2p.diagnostics.registrationErrors}`] as InfoRow,
      ['P2P сегменты / ошибки', `${p2p.segments} / ${p2p.segmentErrors}`] as InfoRow
    ] : [])
  ];
}

/** Only shortcuts implemented by the desktop keyboard handler. Hidden shortcuts are excluded. */
export function readKeyboardShortcuts(): InfoRow[] {
  return [['Пробел','Воспроизведение / пауза'],['M','Выключить / включить звук'],['F','Полноэкранный режим'],['←','Перемотка назад'],['→','Перемотка вперёд'],['Shift + ←','Перемотка назад (увеличенный шаг)'],['Shift + →','Перемотка вперёд (увеличенный шаг)'],['↑','Увеличить громкость'],['↓','Уменьшить громкость'],['L','Следующая аудиодорожка (если доступна)']];
}

/** A player-local modal, using the original theme tokens and modal visibility convention. */
export class TechnicalInfoPanel {
  readonly el: HTMLElement;
  private readonly table: HTMLElement;
  private readonly close: HTMLButtonElement;
  private timer?: ReturnType<typeof setInterval>;
  private disposed = false;
  constructor(private readonly wrapper: HTMLElement, private readonly read: () => InfoRow[], private readonly hiddenClass: string, chrome: {menu: string; header: string; body: string; close: (action: () => void) => HTMLButtonElement}, private readonly keyboard=false) {
    const doc = wrapper.ownerDocument;
    this.el = markBrowserControl(doc.createElement('section'),keyboard?'hotkeys':'diagnostics');
    this.el.className = `${chrome.menu} venom-technical-info ${hiddenClass}`;
    this.el.setAttribute('role','dialog');
    const heading=keyboard?'Горячие клавиши':'Техническая информация';
    this.el.setAttribute('aria-label',heading);
    if(keyboard)this.el.classList.add('venom-keyboard-info');
    // Only geometry is local; surface, typography, radius, shadow and close
    // control are inherited from the active skin's existing menu.
    Object.assign(this.el.style,{position:'absolute',top:'var(--vp-inner-indent, .5rem)',left:'var(--vp-inner-indent, .5rem)',width:'min(30em, calc(100% - 1rem))',maxHeight:'calc(100% - 1rem)',boxSizing:'border-box',overflow:'auto',zIndex:'100',pointerEvents:'auto',color:'var(--vp-color-text)',textAlign:'left',userSelect:'text'});
    const header = doc.createElement('div'); header.className=chrome.header;
    Object.assign(header.style,{position:'relative',display:'flex',alignItems:'center',paddingInlineStart:'.75em',paddingInlineEnd:'var(--vp-button-icon-size, 2.25em)',whiteSpace:'normal',height:'auto',minHeight:'2.5em'});
    const title = doc.createElement('span'); title.textContent=heading;
    header.classList.add('venom-info-header');
    this.close = chrome.close(()=>{this.hide();}); this.close.setAttribute('aria-label','Закрыть');
    header.appendChild(title); header.appendChild(this.close); this.el.appendChild(header);
    const body=doc.createElement('div'); body.className=chrome.body+' venom-info-body'; body.style.padding='.625em .75em'; body.style.boxSizing='border-box';
    this.table = doc.createElement('dl'); this.table.className='venom-info-table'; Object.assign(this.table.style,{display:'grid',gridTemplateColumns:'minmax(0, 1fr) minmax(0, 1fr)',gap:'.25em .75em',margin:'0',overflowWrap:'anywhere',fontSize:'.875em',lineHeight:'1.4'}); body.appendChild(this.table); this.el.appendChild(body);
    this.el.addEventListener('click',event=>event.stopPropagation());
    this.el.addEventListener('pointerdown',event=>event.stopPropagation());
    this.el.addEventListener('contextmenu',event=>{event.preventDefault();event.stopPropagation();});
    this.el.addEventListener('keydown',event=>{event.stopPropagation();if(event.key==='Escape'){event.preventDefault();this.hide();}});
    wrapper.appendChild(this.el);
  }
  private refresh(): void {
    let rows: InfoRow[];
    try { rows=this.read(); } catch (_) { rows=[['Состояние','Нет данных']]; }
    const doc=this.wrapper.ownerDocument;
    if(this.keyboard){
      this.table.textContent='';
      this.table.style.gridTemplateColumns='max-content minmax(0,1fr)';
      this.table.style.alignItems='center';this.table.style.gap='.55em .85em';
      rows.forEach(([keys,label])=>{
        const dt=doc.createElement('dt'),dd=doc.createElement('dd');dd.style.margin='0';dd.textContent=label;
        dt.style.display='flex';dt.style.alignItems='center';dt.style.gap='.25em';
        keys.split(' + ').forEach((key,i)=>{
          if(i)dt.appendChild(doc.createTextNode('+'));
          const cap=doc.createElement('kbd');cap.textContent=key;
          Object.assign(cap.style,{font:'inherit',fontWeight:'500',display:'inline-flex',justifyContent:'center',alignItems:'center',minWidth:'1.85em',padding:'.15em .4em',boxSizing:'border-box',border:'1px solid var(--vp-color-muted,#888)',borderBottomWidth:'3px',borderRadius:'var(--vp-border-radius,.2em)',background:'var(--vp-background-color-item,#333)',color:'var(--vp-color-text,#fff)',whiteSpace:'nowrap'});
          dt.appendChild(cap);
        });
        this.table.appendChild(dt);this.table.appendChild(dd);
      });
      return;
    }
    // Reuse text nodes while open to preserve selection and avoid layout churn.
    if (this.table.children.length !== rows.length*2) {
      while(this.table.firstChild) this.table.removeChild(this.table.firstChild);
      rows.forEach(()=>{const dt=doc.createElement('dt'),dd=doc.createElement('dd');dt.style.color='var(--vp-color-muted)';dd.style.margin='0';this.table.appendChild(dt);this.table.appendChild(dd);});
    }
    rows.forEach(([label,value],i)=>{const a=this.table.children[i*2],b=this.table.children[i*2+1];if(a.textContent!==label)a.textContent=label;if(b.textContent!==value)b.textContent=value;});
  }
  show(): void {
    if(this.disposed||!browserControlEnabled(this.wrapper,'context-menu')||!browserControlEnabled(this.wrapper,this.keyboard?'hotkeys':'diagnostics'))return;
    this.refresh();this.el.classList.remove(this.hiddenClass);this.el.scrollTop=0;this.close.focus({preventScroll:true});
    if(!this.keyboard&&this.timer===undefined)this.timer=setInterval(()=>this.refresh(),1000);
  }
  hide(): boolean {
    const visible=!this.el.classList.contains(this.hiddenClass);
    this.el.classList.add(this.hiddenClass);
    if(this.timer!==undefined){clearInterval(this.timer);this.timer=undefined;}
    return visible;
  }
  destroy(): void {if(this.disposed)return;this.disposed=true;this.hide();this.el.remove();}
}
