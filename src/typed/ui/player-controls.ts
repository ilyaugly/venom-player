import {createShareLifecycle} from './browser-lifecycle';
import {createVolumeLifecycle,createTimelineLifecycle} from './playback-lifecycle';
import {createAudioDropdownLifecycle} from './audio-dropdown-lifecycle';
import {mountEpisodeNavigation,flatNeighbours} from '../playlist/episode-navigation';
export {createRuclassicEpisodeButton} from '../playlist/episode-navigation';
import {mountSkipSection} from '../playlist/skip-section';
import { normalizePlayerError, errorPresentation, formatErrorReport, safeDiagnostic, availability } from "./error-details";
import type { ErrorInput, ErrorRecord } from "./error-details";
import { readTechnicalInfo } from "./technical-info";
import type { StreamP2PStats } from "../media/engine-contract";
/** Recovered UI constructors; dynamic legacy dependencies are retained at the composition boundary. */
export type UIConstructor<T = unknown> = new (...args: any[]) => T;
export interface ErrorOverlay { el: HTMLElement; errors: string[]; add(error?: string | ErrorInput): ErrorOverlay; show(): void; hide(): void; showDebugInfo(): void; clear(): void; }
export interface PlayerSurface { el: HTMLElement; showInitError(message: unknown, useOverlay: boolean, host?: unknown): void; }
export interface BufferDisplay { el: HTMLElement; update(ranges: TimeRanges): void; }
export interface FullscreenButton { button: HTMLElement; toggle(): unknown; update(active: boolean, emit?: (event: string) => void): void; hide(): void; show(): void; removeHandlers(): void; }
export interface PictureInPicture { enabled$: { value?: boolean }; readonly inPicture: Element | null; videoReady(): void; enable(): void; disable(): void; destroy(): void; }
export interface AboutPanel { el: HTMLElement; show(): void; hide(): void; toggle(): void; }
export interface AudioSettings { markSound(value: unknown): void; hide(): unknown; }
export interface ControlPanel { container: HTMLElement; setDuration(duration: number): void; setCurrentTime(time: number): void; updateLive(active: boolean): void; show(): void; hide(): void; errorMode(): void; usualMode(): void; destroy(): void; }
type ClassTools = { A: (ctor: Function, ...descriptors: any[]) => any };

export function createErrorOverlayClass(g: any, Oe: any, Ee: any, r: any, Ae: any, ke: any, o: any, _e: any, we: any, R: any, q: any, G: any, a: ClassTools, buttonStyles?: Record<string,string>): UIConstructor<ErrorOverlay> {
  class Overlay implements ErrorOverlay {
    readonly el: HTMLElement;
    readonly errors: string[] = [];
    private records: ErrorRecord[] = [];
    private title: HTMLElement;
    private summary: HTMLElement;
    private code: HTMLElement;
    private reason: HTMLElement;
    private icon: HTMLElement;
    private details: HTMLTextAreaElement;
    private detailButton: HTMLButtonElement;
    private copyButton: HTMLButtonElement;
    private feedback: HTMLElement;
    private visible = false;
    private expanded = false;
    private timestamp = '';
    private videoRoot: HTMLElement;
    private stopPlayback = (event: Event) => {
      const target = event.target as HTMLMediaElement | null;
      if (target && typeof target.pause === 'function') target.pause();
    };
    constructor(layout: any, private controls?: any, private host?: any) {
      this.videoRoot = layout.wrapper || layout;
      const doc = this.videoRoot.ownerDocument || document;
      const make = (tag:string, cls:string, text?:string) => {const node=doc.createElement(tag);node.className=cls;if(text)node.textContent=text;return node;};
      this.el=make('div', Oe.error+' '+Ee.A.hidden+' vp-error-overlay');
      this.el.setAttribute('role','alert');
      const inner=make('div',Oe.inner+' vp-error-inner');
      const panel=make('div',Oe.content+' vp-error-panel');
      this.icon=make('div','vp-error-icon');this.icon.setAttribute('aria-hidden','true');
      this.title=make('div',Oe.caption+' vp-error-title');
      this.summary=make('div','vp-error-description');
      this.code=make('div','vp-error-code');
      this.reason=make('div','vp-error-reason');
      const actions=make('div','vp-error-actions');
      const button=(label:string, primary=false)=>{const node=make('button',['vp-error-button',buttonStyles?.button,primary?buttonStyles?.primary:buttonStyles?.default,!buttonStyles && primary?'vp-error-primary':'',!buttonStyles?'vp-error-fallback':''].filter(Boolean).join(' '),label) as HTMLButtonElement;node.type='button';return node;};
      this.detailButton=button('Подробнее');this.detailButton.setAttribute('aria-expanded','false');
      this.copyButton=button('Копировать код ошибки',true);
      this.feedback=make('div','vp-error-feedback');this.feedback.setAttribute('aria-live','polite');
      this.details=make('textarea','vp-error-details') as HTMLTextAreaElement;this.details.readOnly=true;this.details.hidden=true;this.details.setAttribute('aria-label','Полный код диагностики');
      this.detailButton.onclick=()=>{if(this.expanded){this.expanded=false;this.details.hidden=true;this.detailButton.textContent='Подробнее';this.detailButton.setAttribute('aria-expanded','false');}else this.showDebugInfo();};
      this.copyButton.onclick=()=>{void this.copy();};
      actions.appendChild(this.detailButton);actions.appendChild(this.copyButton);
      [this.icon,this.title,this.summary,this.code,this.reason,actions,this.details,this.feedback].forEach(node=>panel.appendChild(node));
      inner.appendChild(panel);this.el.appendChild(inner);
      this.el.addEventListener('click',event=>event.stopPropagation());
      this.el.addEventListener('pointerdown',event=>event.stopPropagation());
      this.el.addEventListener('contextmenu',event=>{event.preventDefault();event.stopPropagation();});
      // The error surface must be above every layout slot, not inside BadNews.
      this.videoRoot.appendChild(this.el);
      this.refresh();
    }
    private report(): string {
      const video=this.host?.videoElement || this.videoRoot.querySelector('video');
      const win=this.videoRoot.ownerDocument.defaultView;
      const rows: Array<readonly [string,string]> = [['Версия','1'],['Дата (UTC)',this.timestamp || new Date().toISOString()],['Скин',String(this.host?.theme?.name || '—')]];
      if(video){rows.push(['Позиция',String(video.currentTime)],['Длительность',String(video.duration)],['readyState',String(video.readyState)],['networkState',String(video.networkState)],['MediaError',video.error?`${video.error.code}: ${video.error.message}`:'—']);
        try{rows.push(...readTechnicalInfo({videoElement:video,source:this.host?.source,isAds:this.host?.isAds}));}catch(_){}
      }
      if(this.controls?.settings)rows.push(['Качество',String(this.controls.settings.currentQuality ?? '—')]);
      try{rows.push(['Поддержка',String(we())]);}catch(_){}
      if(win)rows.push(['Браузер',win.navigator.userAgent],['Страница',safeDiagnostic(win.location.href)],['Онлайн',String(win.navigator.onLine)]);
      return formatErrorReport(this.records,rows);
    }
    private refresh(): void {
      const item=this.records[this.records.length-1] || normalizePlayerError();
      const presentation=errorPresentation(item.kind);
      this.title.textContent=presentation.title;this.summary.textContent=presentation.description;
      this.code.textContent=availability(item.kind)?'Код: '+item.code:`Код: ${item.code} · ${item.origin}`;
      this.reason.textContent=availability(item.kind)?'':item.message;
      this.el.classList.toggle('vp-availability',availability(item.kind));
      const geo=item.kind==='geo';
      this.el.classList.toggle('vp-geo-only',geo);
      if(geo){this.expanded=false;this.details.hidden=true;this.details.value='';this.detailButton.textContent='Подробнее';this.detailButton.setAttribute('aria-expanded','false');this.feedback.textContent='';}
      // Fixed internal paths only. No untrusted markup.
      const paths:Record<string,string>={globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',unavailable:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m9 9 6 6m0-6-6 6"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',error:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 3h.01"/>'};
      this.icon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+paths[presentation.icon]+'</svg>';
      if(this.expanded)this.details.value=this.report();
    }
    add(error?: string | ErrorInput): ErrorOverlay {
      const record=normalizePlayerError(error);const previous=this.records[this.records.length-1];
      if(!previous||previous.code!==record.code||previous.message!==record.message||previous.origin!==record.origin){this.records.push(record);this.errors.push(record.message);this.timestamp=new Date().toISOString();}
      this.refresh();return this;
    }
    clear(): void {this.hide();this.records=[];this.errors.length=0;this.timestamp='';this.expanded=false;this.details.hidden=true;this.detailButton.textContent='Подробнее';this.detailButton.setAttribute('aria-expanded','false');this.feedback.textContent='';this.refresh();}
    show(): void {
      if(this.visible||!this.records.length)return;
      this.visible=true;g.WU(this.el);this.el.classList.add('vp-error-active');
      this.videoRoot.classList.add('vp-error-lock');
      if(this.host)this.host.errorScreenActive=true;
      this.videoRoot.addEventListener('play',this.stopPlayback,true);
      this.videoRoot.addEventListener('playing',this.stopPlayback,true);
      const focus=this.videoRoot.ownerDocument.activeElement as HTMLElement | null;
      if(focus && this.videoRoot.contains(focus) && !this.el.contains(focus))focus.blur();
      this.videoRoot.querySelectorAll('video,audio').forEach(media=>{try{(media as HTMLMediaElement).pause();}catch(_){}});
      this.host?.emit?.('errorScreenShown');
    }
    hide(): void {
      if(!this.visible)return;
      this.visible=false;g.jD(this.el);this.el.classList.remove('vp-error-active');
      this.videoRoot.removeEventListener('play',this.stopPlayback,true);
      this.videoRoot.removeEventListener('playing',this.stopPlayback,true);
      if(!this.videoRoot.querySelector('.vp-error-active')){
        this.videoRoot.classList.remove('vp-error-lock');
        if(this.host)this.host.errorScreenActive=false;
        this.host?.emit?.('errorScreenHidden');
      }
    }
    showDebugInfo(): void {if(this.el.classList.contains('vp-geo-only'))return;this.expanded=true;this.details.hidden=false;this.details.value=this.report();this.detailButton.textContent='Скрыть подробности';this.detailButton.setAttribute('aria-expanded','true');}
    private async copy(): Promise<void> {
      if(this.el.classList.contains('vp-geo-only'))return;
      this.details.value=this.report();
      try {const clipboard=this.videoRoot.ownerDocument.defaultView?.navigator.clipboard;if(clipboard){await clipboard.writeText(this.details.value);this.feedback.textContent='Диагностика скопирована';return;}}catch(_){}
      this.showDebugInfo();this.details.focus();this.details.select();
      try {if(this.videoRoot.ownerDocument.execCommand('copy')){this.feedback.textContent='Диагностика скопирована';return;}}catch(_){}
      this.feedback.textContent='Текст выделен. Нажмите Ctrl+C для копирования.';
    }
  }
  return Overlay;
}

export function createPlayerSurfaceClass(g: any, m: any, r: any, b: any, S: any, y: any, f: any, Ee: any, observeIntersectionOnce: any, subscribeFullscreenChange: any, Se: any, a: ClassTools): UIConstructor<PlayerSurface> {
  return function (this: any) { function e(this: any, e: any, t: any, n: any, i: any, o: any) { var a = this; void 0 === e && (e = document.body), (0, g.gS)(e), this.el = (0, g.y4)({ class: ["player-paused", m.player, m.init, (0, r.A)({}, m.tv, b.lB)], onmouseleave: o.cb(function (this: any) { return a.el.classList.remove("user-active"); }) }), e.appendChild(this.el), this._sizing(o, e, t, n, i); } var t = e.prototype; return t._sizing = function (this: any, e: any, t: any, n: any, r: any, i: any) { var o = this; void 0 === i && (i = 340); var a = e.cb((0, S.nF)(function (this: any) { var e; (function (this: any, e: any, t: any, n: any, r?: any) { void 0 === n && (n = 320), void 0 === r && (r = 180); var i = e.style; i.width = "100%"; var o = e.offsetWidth; if (o < n && (i.width = n + y, e.scrollLeft = (n - o) / 2), "fill" === t)
        return i.height = "100%", void (e.offsetHeight < r && (i.height = r + y)); var a = function (this: any, e: any) { e || (e = ""); var t = e.split(":") || [], n = (0, f.A)(t, 2), r = n[0], i = n[1]; return isFinite(r) && isFinite(i) ? [r, i] : [16, 9]; }(t), s = (0, f.A)(a, 2), c = s[0], u = s[1], l = Math.max(r, o / c * u); i.height = l + y; })(t, n, r), (e = o.el).style.setProperty("--vp-vh", e.offsetHeight / 100 + "px"), e.style.setProperty("--vp-vw", e.offsetWidth / 100 + "px"), b.mU || o.el.classList.toggle(Ee.A.mini, t.offsetWidth < i); }, 300)), s = observeIntersectionOnce(t, a); s || a(), addEventListener("resize", a), b.mU || (e.use = subscribeFullscreenChange(a)), e.use = function (this: any) { null == s || s.disconnect(), removeEventListener("resize", a); }; }, t.showInitError = function (this: any, e: any, t: any, host: any) { new Se(this.el,undefined,host).add({phase:"init",code:e?.code ?? e?.name ?? "INIT_ERROR",by:"Инициализация",message:typeof e === "string" ? e : e?.message || String(e),stack:e?.stack}).show(); }, (0, a.A)(e); }();
}

export function createBufferDisplayClass(a: ClassTools, g: any, Zt: any, seekPreviewOps: any): UIConstructor<BufferDisplay> {
  return function (this: any) { function e(this: any, e: any) { this.el = (0, g.y4)(Zt.buffer), e.parentElement.insertBefore(this.el, e); } return e.prototype.update = function (this: any, e: any) { seekPreviewOps.updateBuffer(this.el, e, (g.gS), function (this: any) { return (0, g.y4)(Zt.bufferItem); }); }, (0, a.A)(e); }();
}

export function createCornerImageClass(a: ClassTools, g: any, loadImage: any, S: any): UIConstructor {
  return (0, a.A)(function (this: any, e: any, t: any) { void 0 === t && (t = {}); var n: any, r = t, i = r.src, o = r.width, a = void 0 === o ? "20%" : o, s = r.height, c = void 0 === s ? "15%" : s, u = r.margin, l = { width: a, height: c, margin: void 0 === u ? "3%" : u, top: 0, right: 0, position: "absolute", backgroundColor: "black", backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPositionX: "center" }; e.mount(e.LiveLogo, (0, g.tT)("div", { style: l, ref: function (this: any, e: any) { return n = e.style; } })), loadImage(i, function (this: any) { n.backgroundImage = "url(" + i + ")", n.backgroundColor = ""; }); var f = e.wrapper.getElementsByTagName("video")[0], d = function (this: any) { var e = f.clientWidth / 16 * 9; n.top = Math.max(0, (f.clientHeight - e) / 2) + "px"; }; window.addEventListener("resize", (0, S.nF)(d, 50)), d(); });
}

export {createFullscreenButtonClass} from './fullscreen-factory';

export {createPictureInPictureClass} from './pip-factory';

export function createAboutPanelClass(g: any, Lt: any, Ee: any, _ke: any, zn: any, V: any, a: ClassTools): UIConstructor<AboutPanel> {
  class Panel implements AboutPanel {
    readonly el: HTMLElement;
    private opened = false;
    beforeShow?: () => void;
    constructor(layout: any) {
      const doc = layout.wrapper.ownerDocument as Document;
      const list = doc.createElement('dl');
      Object.assign(list.style,{display:'grid',gridTemplateColumns:'minmax(0,1fr) auto',gap:'10px 12px',margin:'0',fontSize:'.8em',textAlign:'left',overflowWrap:'anywhere'});
      const rows = [['Версия плеера',String(V.rE)],['Автор форка','ilyaugly']];
      for (const [label,value] of rows) {
        const dt=doc.createElement('dt'),dd=doc.createElement('dd');
        dt.textContent=label;dt.style.color='var(--vp-color-muted, #aaa)';dd.style.margin='0';dd.style.textAlign='right';dd.textContent=value;
        list.appendChild(dt);list.appendChild(dd);
      }
      const logo=doc.createElement('img');
      logo.alt='Venom Player';logo.src='data:image/webp;base64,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';
      Object.assign(logo.style,{display:'block',width:'min(180px, 85%)',height:'auto',maxHeight:'90px',objectFit:'contain',margin:'0 auto'});
      this.el=(0,g.tT)('div',{class:[Lt.menu,Lt.about,Lt.center,Ee.A.hidden],style:{minWidth:'0'},onClick:(event:MouseEvent)=>{if(event.target===this.el)this.hide();}},
        (0,g.tT)('div',{class:Lt.inner,style:{width:'min(18em, calc(100% - 24px))',minWidth:'0',maxHeight:'calc(100% - 24px)',borderRadius:'var(--vp-border-radius, 8px)',overflow:'auto'}},
          (0,g.tT)('div',{class:Lt.header,style:{height:'auto',maxHeight:'none',padding:'18px 16px',gap:'8px'}},logo,(0,g.tT)('span',{class:Lt.text},'О плеере'),zn(()=>this.hide(),Lt.close)),
          (0,g.tT)('div',{class:Lt.body,style:{padding:'16px',minWidth:'0'}},list)));
      this.el.setAttribute('role','dialog');this.el.setAttribute('aria-label','О плеере');
      this.el.addEventListener('keydown',event=>{if(event.key==='Escape'){event.stopPropagation();this.hide();}});
      layout.mount(layout.AboutMenu,this.el);
    }
    show(): void { this.beforeShow?.(); (0,g.WU)(this.el); this.opened=true; }
    hide(): any { this.opened=false; return (0,g.SU)(this.el,true); }
    toggle(): void { if(this.opened)this.hide();else this.show(); }
  }
  return (0,a.A)(Panel);
}

/** Preserve actual dubbing titles; localize bare language tags only. */
export function formatRuclassicAudioLabel(value: string): string {
  const labels: Record<string, string> = {en:'Английский',ru:'Русский',ja:'Японский',jpn:'Японский',eng:'Английский',rus:'Русский',und:'Аудиодорожка',auto:'Авто'};
  return Object.prototype.hasOwnProperty.call(labels,value) ? labels[value] : value;
}
export function createAudioSettingsClass(c: any, s: any, lr: any, l: any, Q: any, bn: any, g: any, u: any, a: ClassTools, ur: any): UIConstructor<AudioSettings> {
  return function (this: any, e: any) { function t(this: any, e: any, n: any, r: any, i: any, o: any, a: any) { var u:any, l, f, d; return void 0 === e && (e = {}), l = this, f = t, d = [e, n, r, i, o, a], f = (0, c.A)(f), (u = (0, s.A)(l, lr() ? Reflect.construct(f, d || [], (0, c.A)(l).constructor) : f.apply(l, d))).layout = a, u.ruclassic = !!a?.AudioTracks?.ruclassic, u.audioDropdown = createAudioDropdownLifecycle(a,(snapshot,change)=>{const dropdown=new bn(snapshot.items,snapshot.selected,change,u.ruclassic?formatRuclassicAudioLabel:undefined,u.ruclassic);if(u.ruclassic)dropdown.el.classList.add("vp-ruclassic-audio");return dropdown;},dropdown=>{u._soundDD=dropdown;}), u; } (0, l.A)(t, e); var n = t.prototype; return n.markSound = function (this: any, e: any) { var t, n = this.ctrl, r = n.ls.sound.value[e]; const action=n.api.sound;n.api.sound=null;try{n.sound.value=r;}finally{n.api.sound=action;}this.audioDropdown.select(r); }, n.makeSound = function (this: any, e: any, t: any, n: any) { void 0 === e && (e = []), void 0 === n && (n = 0); var r = this.ctrl; if (r.api.sound=null, r.ls.sound.value = e, e.length) {
        var i = e[n] || "auto", o = function (this: any, n: any) { var r = e.findIndex(function (this: any, e: any) { return e === n; }); t(r), e.length > 1 && Q.A.set(".track", n); };
        r.sound.value = i, r.api.sound = o, this.audioDropdown.update(e,i,o);
    } else {r.sound.value = undefined; r.api.sound = undefined; this.audioDropdown.update([], "auto", ()=>{});} }, n.hide = function (this: any) { var e, n, r: any, i: any, o = null == (e = this._soundDD) ? void 0 : e.close(); return (n = t, r = this, "function" == typeof (i = (0, u.A)((0, c.A)(n.prototype), "hide", r)) ? function (this: any, e: any) { return i.apply(r, e); } : i)([]) || o; }, (0, a.A)(t); }(ur);
}

export function createControlPanelClass(Vt: any, Xt: any, ln: any, createPlaylistController: any, f: any, Sn: any, g: any, ht: any, at: any, Ae: any, $e: any, ke: any, tn: any, $n: any, b: any, Zn: any, kn: any, yn: any, Kn: any, fr: any, ur: any, tr: any, En: any, fn: any, cn: any, un: any, R: any, Q: any, it: any, r: any, Ee: any, a: ClassTools,createReactiveValue:any): UIConstructor<ControlPanel> {
  return function (this: any) { function e(this: any, e: any, t: any, n: any, i: any, o: any, a: any, s: any, c: any, u: any, l: any, d: any, h: any, p: any, v: any, m: any, y: any, _: any) { var w, A = this, k = _.sections, x = _.download, T = _.chromecast, O = _.ui, E = void 0 === O ? {} : O; if (this.container = this.constructor.makePanel(e), this.makeTitle(e, m, E.titleOnlyOnFullscreen), this.remaining = new Vt(e, h, s), h && (this.live = new Xt(e, h)), E.liveLogo && new ln(e, E.liveLogo), p) {
        this.playlist = createPlaylistController(e, p);
        var S = p.seasons ? this.playlist.getNextPrevEpisodes(p.current) : flatNeighbours(p.flat,p.current), P = (0, f.A)(S, 2), C = P[0], j = P[1];
        p.next = C, !1 !== E.prevNext && mountEpisodeNavigation(e,j,C,p.changeEpisode,Ae,Sn,g,ht);
    } void function (this: any, e: any, t: any, n: any) { e.Play && e.mount(e.Play, (0, g.tT)(at, { onClick: t, class: e.Play.ruclassic ? "vp-ruclassic-play" : undefined }, n.map((0, g.BG)(Ae.Kk.pause, Ae.Kk.play)), (0, g.tT)($e, { position: "top-left" }, n.map(function (this: any, e: any) { return e ? ke.Q.pause : ke.Q.play; })))); }(e, t, l), this.sound = createVolumeLifecycle(e,tn,i,o,a,Q.A,(node,visible)=>visible?g.WU(node):g.jD(node)), e.Fold && (this.fold = new $n(e, d)), !1 === E.share || 0 === (null == (w = E.share) ? void 0 : w.length) || b.lB || (this.share = createShareLifecycle(e,Zn,E.share,d,this.fold,(node,visible)=>visible?g.WU(node):g.jD(node))), T && kn(e, T), x && (this.download = new yn(e, x, function (this: any) { var e; return null == (e = A.fold) ? void 0 : e.hide(); }, function (this: any) { var e; return (e = A.message).confirm.apply(e, arguments); })), !1 !== E.about && (this.aboutMenu = new Kn(e)); var L = (k || []).filter(function (this: any, e: any) { return e.skip && e == (t = e.type, k.find(function (this: any, e: any) { return e.skip && e.type == t; })); var t: any; }); this.settings = e.AudioTracks ? new fr(v, c, u, L, this.aboutMenu, e) : new ur(v, c, u, L, this.aboutMenu, e), this.settings.makeButton(e, null == v ? void 0 : v.active), this.message = this.settings.message = new tr(this.container), En.isSupported && E.pip && (this.pip = new En(e, y, E.pip)), this.fullscreen = new fn(e, n, E.fullscreen, this.message, true), Object.assign(this,((parts)=>({timeLine:parts.timeline,buffered:parts.buffered}))(createTimelineLifecycle(e,cn,un,s,k,n,l,createReactiveValue))); var I = p && "slider" == e.Playlist.kind; mountSkipSection(e, this.timeLine.section$, function (this: any, e: any) { return s(null, e); }, I,g,R,Q,ke,it,r,b,Ae); } e.makePanel = function (this: any, e: any) { var t = (0, g.tT)("div", { class: [ht.controls, (0, r.A)((0, r.A)((0, r.A)((0, r.A)({}, ht.tv, b.lB), ht.mobileOverlay, b.Fr), ht.innerIndent, e.ControlsPanel.innerIndent), ht.gradient, e.ControlsPanel.gradient)] }); return e.mount(e.ControlsPanel, t), this.makeBlocks(e), t; }, e.makeBlocks = function (this: any, e: any) { var t, n = function (this: any, t: any, n: any) { return e.mount(e[t], (0, g.tT)("div", { class: n })); }; n("Top", ht.top), n("TopLeft", ht["top-left"]), n("TopRight", ht["top-right"]), n("NearCenter", ht.nearCenter), n("CenterRight", ht["center-right"]), n("BottomControls", ht.bottom), n("BottomInner", [ht["bottom-inner"], (0, r.A)({}, ht.bottomUp, null == (t = e.BottomInner) ? void 0 : t.up)]), n("BottomLeft", [ht["bottom-left"], (0, r.A)({}, ht.lower, e.BottomLeft.lower)]), n("BottomRight", [ht["bottom-right"], (0, r.A)({}, ht.lower, e.BottomRight.lower)]); }; var t = e.prototype; t.setStreamLiveMode = function (this: any, layout: any, live: boolean, goLive: () => void) {
        if (live && !this.live) this.live = new Xt(layout, goLive);
        const element = this.live?.button?.parentElement;
        if (element) live ? (0, g.WU)(element) : (0, g.jD)(element);
        this.remaining.setStreamLiveMode?.(live);
        if (!live) this.updateLive(false);
    }; return t.updateLive = function (this: any, e: any) { this.live && this.live.update(e), e ? (0, g.jD)(this.remaining.el) : (0, g.WU)(this.remaining.el); }, t.makeTitle = function (this: any, e: any, t: any, n: any) { t && e.Title && (this.titleEl = (0, g.tT)("div", { class: ht.title }, t), this.titleMode(n), e.mount(e.Title, this.titleEl)); }, t.titleMode = function (this: any, e: any) { this.titleEl && (e ? this.titleEl.classList.add(Ee.A.hidden) : this.titleEl.classList.remove(Ee.A.hidden)); }, t.setDuration = function (this: any, e: any) { this.duration = e, this.remaining.update(e, this.currentTime), this.timeLine.duration = e; }, t.setCurrentTime = function (this: any, e: any) { this.currentTime = e, this.remaining.update(this.duration, e), this.timeLine.time = e; }, t.hide = function (this: any) { (0, g.jD)(this.container); }, t.show = function (this: any) { (0, g.WU)(this.container); }, t.errorMode = function (this: any) { var e, t; this.share?.setVisible(false), this.sound.setVisible(false), this.show(); }, t.usualMode = function (this: any) { var e, t; this.share?.setVisible(true), this.sound.setVisible(true); }, t.destroy = function (this: any) { var e, t; null == (e = this.pip) || e.destroy(), delete this.pip, null == (t = this.fold) || t.destroy(), this.sound?.destroy(), this.timeLine.destroy(), this.fullscreen.removeHandlers(); }, (0, a.A)(e); }();
}

/** presentation-only advertising and segment diagnostics widgets. */
export interface AdVisual { el: HTMLElement; container: HTMLElement; destroy(): void }
export interface AdCountdownVisual extends AdVisual { update(position: number): void; scheduleTick(): void; pause(): void; remainingTime: number }
export interface AdProgressVisual extends AdVisual { update(fraction: number): void }
export interface AdRemainingVisual extends AdVisual { imp: number; maxImp: number; update(seconds: number): void }
export interface AdWaitVisual extends AdVisual { resume(): void; pause(): void }
export interface AdControlsVisual { dispose(): void; }
export interface SegmentLevelsVisual { el: HTMLElement; updatePeerCount(count: number): void; update(fragment: {type: string; level: number; sn: number}, source?: string): void; remotesHave(level: string, segment: number): void; remotesLost(level: string, segment: number): void; addDownload(id: string, bytes: number): void; updateDownload(id: string, remaining: number): void; removeDownload(id: string): void; completeDownload(id: string, delay?: number): void; destroy(): void; }
export function createAdVisualBase(a: any): UIConstructor<AdVisual> {
  return function (this: any) { function e(this: any) { } return e.prototype.destroy = function (this: any) { var e: any = this.el, t: any = this.container; e.parentNode === t && t.removeChild(e); }, (0, a.A)(e); }();
}

export function createAdCountdownVisual(c: any, s: any, Zr: any, g: any, Jr: any, $r: any, ke: any, l: any, u: any, a: any, Xr: any): UIConstructor<AdCountdownVisual> {
  return function (this: any, e: any) { function t(this: any, e: any, n: any) { var r: any, i: any, o: any, a: any, u: any = n.time, l: any = n.ready, f: any = n.skip; i = this, o = t, o = (0, c.A)(o), (r = (0, s.A)(i, Zr() ? Reflect.construct(o, [], (0, c.A)(i).constructor) : o.apply(i, a))).container = e, r.remainingTime = Math.ceil(u), r.offset = u, r.tickPassed = 0, r.ready = l, r.el = (0, g.tT)("div", { class: Jr.skip }, (0, g.tT)("div", { className: Jr.progress }, "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"32\" height=\"32\" viewBox=\"0 0 64 64\"><circle cx=\"32\" cy=\"32\" r=\"27.2\" class=\"venom-player-pie\"/><circle cx=\"32\" cy=\"32\" r=\"27.2\" class=\"venom-player-slice\"/></svg>"), (0, g.tT)("span", { ref: function (this: any, e: any) { return r.remainingEl = e; } }, $r(Math.ceil(u)))); var d: any = r.el.getElementsByClassName("venom-player-slice")[0]; return d && (d.style.animationDuration = u + "s"), e.appendChild(r.el), r.button = (0, g.tT)("button", { className: Jr.skip, onClick: f }, (0, g.tT)("span", null, ke.Q.skipAd), "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 15 15\"><path d=\"M13.4.2c-.5 0-1 .4-1 1v4.5L2.4.2q-.6-.45-1.2 0C.8.4.6.8.6 1.2v12.6c0 .4.2.8.6 1 .2.1.4.2.6.2s.4-.1.6-.2l10.1-5.6v4.6c0 .5.4 1 1 1 .5 0 1-.4 1-1V1.2c-.1-.5-.5-1-1.1-1M2.5 12.5V2.4l9.1 5z\"/></svg>"), r; } (0, l.A)(t, e); var n: any = t.prototype; return n.update = function (this: any, position: number) { if (this.el === this.button || !Number.isFinite(position) || position < 0) return; this.remainingTime = Math.max(0, Math.ceil(this.offset - position)); this.remainingEl.textContent = $r(this.remainingTime); if (position >= this.offset) { this.ready(); (0, g.HC)(this.el, this.button); this.el = this.button; } }, n.scheduleTick = function (this: any) { this.el?.classList.remove(Jr.paused); }, n.pause = function (this: any) { this.el?.classList.add(Jr.paused); }, n.destroy = function (this: any) { var e: any, n: any, r: any; clearTimeout(this.timer), (e = t, n = this, "function" == typeof (r = (0, u.A)((0, c.A)(e.prototype), "destroy", n)) ? function (this: any, e: any) { return r.apply(n, e); } : r)([]); }, (0, a.A)(t); }(Xr);
}

export function createAdProgressVisual(c: any, s: any, ti: any, g: any, b: any, l: any, a: any, Xr: any): UIConstructor<AdProgressVisual> {
  return function (this: any, e: any) { function t(this: any, e: any) { var n: any, r: any, i: any, o: any; return r = this, i = t, i = (0, c.A)(i), (n = (0, s.A)(r, ti() ? Reflect.construct(i, [], (0, c.A)(r).constructor) : i.apply(r, o))).container = e, n.el = (0, g.tT)("div", { style: { position: "absolute", height: (b.lB ? 8 : 4) + "px", bottom: 0, backgroundColor: "yellow", transition: "width .1s linear" } }), e.appendChild(n.el), n; } return (0, l.A)(t, e), t.prototype.update = function (this: any, e: any) { this.el.style.width = 100 * e + "%"; }, (0, a.A)(t); }(Xr);
}

export function createAdRemainingVisual(c: any, s: any, ri: any, g: any, Ye: any, Jr: any, r: any, b: any, ke: any, l: any, a: any, Xr: any): UIConstructor<AdRemainingVisual> {
  return function (this: any, e: any) { function t(this: any, e: any, n: any, i: any) { var o: any, a: any, u: any, l: any; return a = this, u = t, u = (0, c.A)(u), (o = (0, s.A)(a, ri() ? Reflect.construct(u, [], (0, c.A)(a).constructor) : u.apply(a, l))).container = e, o.imp = n, o.maxImp = i, o.el = (0, g.tT)("span", { class: Ye()(Jr.remaining, (0, r.A)({}, Jr.tv, b.lB)) }), e.appendChild(o.el), o; } return (0, l.A)(t, e), t.prototype.update = function (this: any, e: any) { var t: any = e > 1 ? Math.floor(e) : "", n: any = this.maxImp ? "/" + this.maxImp : ""; this.el.textContent = ke.Q.ad + " " + this.imp + n + " " + t; }, (0, a.A)(t); }(Xr);
}

export function createAdLongWaitVisual(V: any, c: any, s: any, oi: any, g: any, si: any, Ee: any, ke: any, l: any, u: any, a: any, Xr: any): UIConstructor<AdWaitVisual> {
  return function (this: any, e: any) { function t(this: any, e: any, n: any, r: any, i: any) { var o: any, a: any, u: any, l: any; return void 0 === r && (r = V.bR.toLongSkip), void 0 === i && (i = 1), a = this, u = t, u = (0, c.A)(u), (o = (0, s.A)(a, oi() ? Reflect.construct(u, [], (0, c.A)(a).constructor) : u.apply(a, l))).container = e, o.el = (0, g.tT)("button", { onClick: n, style: si, class: Ee.A.hidden }, ke.Q.skipAd), e.appendChild(o.el), o._wait = i * r * 1e3, o.resume(), o; } (0, l.A)(t, e); var n: any = t.prototype; return n.resume = function (this: any) { var e: any = this; this._started = Date.now(), this.timer = setTimeout(function (this: any) { return e.el.classList.remove(Ee.A.hidden); }, this._wait); }, n.pause = function (this: any) { clearTimeout(this.timer), this._wait -= Date.now() - this._started; }, n.destroy = function (this: any) { var e: any, n: any, r: any; clearTimeout(this.timer), (e = t, n = this, "function" == typeof (r = (0, u.A)((0, c.A)(e.prototype), "destroy", n)) ? function (this: any, e: any) { return r.apply(n, e); } : r)([]); }, (0, a.A)(t); }(Xr);
}

export function createAdControlsVisual(ci: any, ei: any, ni: any, ii: any, g: any, Ye: any, Jr: any, r: any, b: any, ze: any, canRequestFullscreen: any, fn: any, V: any, tn: any, bt: any, a: any): UIConstructor<AdControlsVisual> {
  return function (this: any) { function e(this: any, e: any, t: any, n: any, i: any, o: any, a: any, s: any, c: any, u: any) { var l: any = this; if (void 0 === a && (a = {}), this.container = e, this.adSubscriptions = [], this.toLongSkip = new ci(e, function (this: any) { return t.stopAd(); }, s, u), typeof a.time === "number" && Number.isFinite(a.time) && a.time >= 0) {
        this.skip = new ei(e, a), this.toLongSkip.destroy(), this._listen(t, "AdPaused", function (this: any) { return l.skip.pause(); });
        var f: any = function (this: any) { l.skip.scheduleTick(); };
        this._listen(t, "AdPlaying", f), this._listen(t, "AdVideoStart", f);
    }
    else
        this._listen(t, "AdPaused", function (this: any) { return l.toLongSkip.pause(); }), this._listen(t, "AdPlaying", function (this: any) { return l.toLongSkip.resume(); }); this.progress = new ni(e), this.remaining = new ii(e, c, u), this.right = (0, g.y4)(Ye()(Jr.right, (0, r.A)({}, Jr.tv, b.lB))); var d: any, h: any = (d = this.right, new ze.P(d, (0, g.tT)(ze.W.root, null, (0, g.tT)(ze.W.Sound, { vertical: !0 }), (0, g.tT)(ze.W.FullScreen, null)))); this._makeSound(t, n, h), canRequestFullscreen(i) && (this.fullscreen = new fn(h, o, V.Ay.ui.fullscreen)), e.appendChild(this.right), this.interval = setInterval(function (this: any) { return l._update(t); }, 200); } var t: any = e.prototype; return t._listen = function (this: any, emitter: any, name: string, handler: any) { emitter.on(name, handler); this.adSubscriptions.push(() => emitter.off(name, handler)); }, t._makeSound = function (this: any, e: any, t: any, n: any) { var r: any = t, i: any = new tn(n, function (this: any) { 0 === e.adVolume ? e.adVolume = 0 === r ? 1 : r : (r = e.adVolume, e.adVolume = 0); }, function (this: any, t: any) { return e.adVolume = t; }, function (this: any, t: any) { return e.adVolume = (0, bt.Sv)(0, 1, e.adVolume + t); }, !1); i.update(!1, t), this._listen(e, "AdVolumeChange", function (this: any) { return i.update(!1, e.adVolume); }); }, t._update = function (this: any, e: any) { const remaining = e.adRemainingTime, duration = e.adDuration; this.remaining.update(remaining); if (this.skip && Number.isFinite(duration) && duration > 0 && Number.isFinite(remaining) && remaining >= 0) this.skip.update(Math.max(0, duration - remaining)); var t: any = remaining > -1 && duration > 0 ? 1 - remaining / duration : 0; this.progress.update(t); }, t.dispose = function (this: any) { var e: any, t: any; this.adSubscriptions.splice(0).forEach((off:()=>void)=>off()), clearInterval(this.interval), null == (e = this.skip) || e.destroy(), this.toLongSkip.destroy(), this.progress.destroy(), this.remaining.destroy(), null == (t = this.fullscreen) || t.removeHandlers(), this.right.parentNode === this.container && this.container.removeChild(this.right); }, (0, a.A)(e); }();
}

export function createSegmentLevelsVisual(ge: any, Ae: any, xe: any, a: any): UIConstructor<SegmentLevelsVisual> {
  return function (this: any) { function e(this: any, e: any, t: any) { this.el = (0, ge.y4)(Ae.levels), e.appendChild(this.el), this.downloads = new Map, this.dom = { downloads: (0, ge.y4)(Ae.downloads), peerCount: (0, ge.y4)(Ae.count) }, (0, ge.BC)(e, [this.dom.downloads, this.dom.peerCount]), t && (this._truncated = new Map); } var t: any = e.prototype; return t._addFrags = function (this: any, e: any, t: any) { t = Math.max(t + 1, 20); for (var n: any = 0; n < t; n++)
        e.appendChild((0, ge.y4)(Ae.sn)); }, t.updatePeerCount = function (this: any, e: any) { this.dom.peerCount.textContent = e; }, t.update = function (this: any, e: any, t: any) { var n: any, r: any = e.type, i: any = e.level, o: any = e.sn; void 0 === t && (t = "http"), "p2p-pre" == t && (t = "p2p"), null == (n = this._getClassList(r + i, o)) || n.add(Ae[t]); }, t.remotesHave = function (this: any, e: any, t: any) { var n: any; null == (n = this._getClassList(e, t)) || n.add(Ae.available); }, t.remotesLost = function (this: any, e: any, t: any) { var n: any; null == (n = this._getClassList(e, t)) || n.remove(Ae.available); }, t._getClassList = function (this: any, e: any, t: any) { var n: any, r: any = this.dom[e] || xe(e); this.dom[e] || (this.dom[e] = r, this.el.appendChild(r)); var i: any = r.children, o: any = (null == (n = this._truncated) ? void 0 : n.get(i)) || 0; if (!(t <= o)) {
        if (t < i.length + o)
            return i[t - o].classList;
        this._addFrags(r, t - i.length - o);
        var a: any = i[t - o].classList;
        return this._shiftFrags(i, o), a;
    } }, t._shiftFrags = function (this: any, e: any, t: any) { var n: any = e.length - 600; if (this._truncated && n > 0) {
        for (var r: any = 0; r < n; r++)
            (0, ge.TF)(e[0]);
        this._truncated.set(e, t + n);
    } }, t.addDownload = function (this: any, e: any, t: any) { if (!this.downloads.has(e)) {
        var n: any = (0, ge.tT)("progress", { max: t });
        this.downloads.set(e, n), this.dom.downloads.appendChild((0, ge.tT)("div", { class: Ae.download }, e, n));
    } }, t.updateDownload = function (this: any, e: any, t: any) { var n: any = this.downloads.get(e); n && (n.value = n.max - t, t || this.completeDownload(e, 2e3)); }, t.removeDownload = function (this: any, e: any) { var t: any = this.downloads.get(e); t && (this.downloads.delete(e), this.dom.downloads.removeChild(t.parentElement)); }, t.completeDownload = function (this: any, e: any, t: any) { var n: any = this; void 0 === t && (t = 1e4), setTimeout(function (this: any) { return n.removeDownload(e); }, t); }, t.destroy = function (this: any) { (0, ge.TF)(this.el), (0, ge.TF)(this.dom.downloads), (0, ge.TF)(this.dom.peerCount), this._truncated && (this._truncated = null); }, (0, a.A)(e); }();
}

/** composition of the player surface, infrastructure and presentation-only ad controls. */
interface PresentationStyles {
  h: any;
  styleModule: unknown;
  defaultGetter: (module: any) => any;
  installStyle: typeof import('../themes/theme-loader').installSingletonStyle;
}
export interface PlayerSurfaceUiDependencies extends PresentationStyles {
  loadIcons: () => any; loadLocale: () => any; loadSharedStyles: () => any;
  g: any; r: any; o: any; timeLabel: any; capabilities: () => unknown[];
  R: any; q: any; G: any; a: ClassTools; m: any; b: any; S: any; y: any; f: any;
  observeIntersectionOnce: any; subscribeFullscreenChange: any;
  createErrorOverlayClass: typeof createErrorOverlayClass;
  buttonStyles?: Record<string,string>;
  createPlayerSurfaceClass: typeof createPlayerSurfaceClass;
}
export function createPlayerSurfaceUi(d: PlayerSurfaceUiDependencies) {
  const icons = d.loadIcons();
  const locale = d.loadLocale();
  const styles = d.installStyle(d.h, d.defaultGetter(d.styleModule));
  const sharedStyles = d.loadSharedStyles();
  const ErrorOverlay = d.createErrorOverlayClass(d.g, styles, sharedStyles, d.r, icons, locale, d.o, d.timeLabel, d.capabilities, d.R, d.q, d.G, d.a, d.buttonStyles);
  const PlayerSurface = d.createPlayerSurfaceClass(d.g, d.m, d.r, d.b, d.S, d.y, d.f, sharedStyles, d.observeIntersectionOnce, d.subscribeFullscreenChange, ErrorOverlay, d.a);
  return {icons, locale, sharedStyles, errorStyles: styles, ErrorOverlay, PlayerSurface};
}
export interface PlayerInfrastructureDependencies {
  a: ClassTools; g: any; copyTextToClipboard: any; J: any; q: any; V: any; ke: any; loadLayout: () => any;
  createCleanupManagerClass: typeof import('./settings-panel').createCleanupManagerClass;
  createCommunicationClass: typeof import('./player-presentation').createCommunicationClass;
  createModalManagerClass: typeof import('./modal-controls').createModalManagerClass;
}
export function createPlayerInfrastructureUi(d: PlayerInfrastructureDependencies): {CleanupManager: ReturnType<PlayerInfrastructureDependencies['createCleanupManagerClass']>; Communication: ReturnType<PlayerInfrastructureDependencies['createCommunicationClass']>; ModalManager: ReturnType<PlayerInfrastructureDependencies['createModalManagerClass']>; layout: any} {
  const disposeName = 'dispose';
  const disposeKey = (Symbol as unknown as Record<string, symbol | undefined>)[disposeName] || disposeName;
  const CleanupManager = d.createCleanupManagerClass(d.a, disposeKey, disposeName);
  const prototype = CleanupManager.prototype;
  prototype[disposeKey] = prototype[disposeName];
  const Communication = d.createCommunicationClass(d.copyTextToClipboard, d.J, d.q, d.V, d.ke, d.a);
  const ModalManager = d.createModalManagerClass(d.a.A, d.g.dK);
  const layout = d.loadLayout();
  return {CleanupManager, Communication, ModalManager, layout};
}
export interface AdPresentationDependencies extends PresentationStyles {
  a: ClassTools; c: any; s: any; g: any; r: any; b: any; ke: any; l: any; u: any; V: any; Ee: any; Ye: any;
  ze: any; canRequestFullscreen: any; fn: any; tn: any; bt: any;
  createCachedReflectProbe: typeof import('../api/public-api').createCachedReflectProbe;
  createAdVisualBase: typeof createAdVisualBase;
  createAdCountdownVisual: typeof createAdCountdownVisual;
  createAdProgressVisual: typeof createAdProgressVisual;
  createAdRemainingVisual: typeof createAdRemainingVisual;
  createAdLongWaitVisual: typeof createAdLongWaitVisual;
  createAdControlsVisual: typeof createAdControlsVisual;
}
export function createAdPresentation(d: AdPresentationDependencies): UIConstructor<AdControlsVisual> {
  const {a,c,s,g,r,b,ke,l,u,V,Ee,Ye,ze,canRequestFullscreen,fn,tn,bt} = d;
  const Base = d.createAdVisualBase(a);
  const styles = d.installStyle(d.h, d.defaultGetter(d.styleModule));
  const countdownProbe = d.createCachedReflectProbe();
  const countdownText = function (seconds: number) { return '' + ke.Q.skipAd + ke.Q.after + ' ' + seconds + ' ' + ke.Q.sec; };
  const Countdown = d.createAdCountdownVisual(c,s,countdownProbe,g,styles,countdownText,ke,l,u,a,Base);
  const Progress = d.createAdProgressVisual(c,s,d.createCachedReflectProbe(),g,b,l,a,Base);
  const Remaining = d.createAdRemainingVisual(c,s,d.createCachedReflectProbe(),g,Ye,styles,r,b,ke,l,a,Base);
  const waitProbe = d.createCachedReflectProbe();
  const shadow = '0 2px 8px 0 rgba(0, 0, 0, 0.4)';
  const waitStyles = {position:'absolute', color:'#000', cursor:'pointer', bottom:'18%', padding:'10px', 'font-size':'12px', 'background-color':'#fff', '-webkit-box-shadow':shadow, 'box-shadow':shadow};
  const Wait = d.createAdLongWaitVisual(V,c,s,waitProbe,g,waitStyles,Ee,ke,l,u,a,Base);
  return d.createAdControlsVisual(Wait,Countdown,Progress,Remaining,g,Ye,styles,r,b,ze,canRequestFullscreen,fn,V,tn,bt,a);
}

/** Reuse the original diagnostic counter style; aggregate SDK counters are not a fragment map. */
export function bindStreamP2PIndicator(source: {
  streamP2PStats?: StreamP2PStats;
  on(event: string, handler: () => void): unknown;
  off(event: string, handler: () => void): unknown;
}, container: HTMLElement): () => void {
  let element: HTMLElement | undefined;
  let closed = false;
  const clear = () => {element?.remove(); element = undefined;};
  const sync = () => {
    if (closed) return;
    const stats = source.streamP2PStats;
    if (!stats) {clear(); return;}
    if (!element) {
      element = container.ownerDocument.createElement('div');
      // stylesLevelsCss is already installed by the original media integration.
      element.className = 'count_37y';
      container.appendChild(element);
    }
    const mib = (bytes: number) => (bytes / 1048576).toFixed(2);
    element.textContent = `P2P: ${stats.peers} | ${stats.ratio}%`;
    element.title = `HTTP: ${mib(stats.httpBytes)} МиБ; P2P: ${mib(stats.p2pBytes)} МиБ; Раздача: ${mib(stats.uploadedBytes)} МиБ; Сегменты: ${stats.segments}; Ошибки: ${stats.segmentErrors}`;
  };
  source.on('streamP2PStats', sync);
  sync();
  return () => {if (closed) return; closed = true; source.off('streamP2PStats', sync); clear();};
}
