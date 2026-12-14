import { normalizeTheme } from "../themes/theme-selection";
import {registerHotkeyListener} from './hotkey-lifecycle';
import {playbackControlEnabled} from '../playback/control-features';
import {browserControlEnabled} from '../browser/control-features';
import {attachPlayerUISurface} from './slot-surface';
/** Recovered ordinary playback UI actions and event bindings. */
import { refitRuclassicDropdowns } from "./playlist-controls";
import { bindUiPreview } from "./ui-preview";
import { bindStreamP2PIndicator } from "./player-controls";
import { createStreamMenuUpdater } from "./track-menu";
import { readOwnedPreferences, rememberRenewPreferences } from "../media/engine-lifecycle";
import { ownedLiveWindow, liveWindowTime, isOwnedLive, type PlaybackHost } from "../playback/controller";
export interface ClickActionHost { ui: { modals: { hide(): unknown }; radialMenu?: { hidden: boolean; show(event: Event): unknown } }; preventClick: boolean; playPause(reason: string): unknown }
export interface KeyboardActionHost { wrapper?:HTMLElement; errorScreenActive?: boolean; videoElement: { volume: number; muted: boolean; paused: boolean }; volume: number; source: { audioList?: string[]; nextAudio(): number }; ui: { showAction(action: string): unknown }; cp: { fullscreen: { toggle(): unknown }; aboutMenu?: { toggle(): void } }; hasNode(node: Node): boolean; shift(seconds: number): unknown; toggleMute(): unknown; playPause(reason: string): unknown }
export type PlayerKeyEvent = Pick<KeyboardEvent, "shiftKey" | "code" | "key" | "preventDefault"> & { target: Node } & Partial<Pick<KeyboardEvent, "repeat" | "ctrlKey" | "altKey" | "metaKey" | "defaultPrevented">>; 
export interface ReplayActionHost { cp: { playlist?: unknown }; _wasRecommended?: boolean; on(event: string, callback: () => void): unknown; play(): void }
export type PlayerAction = (this: any, ...args: any[]) => any;

export function createPlayerHandleClick(): (this: ClickActionHost, event: Event) => void {
  return function (this: ClickActionHost, e: Event) { var t; this.ui.modals.hide() || (null != (t = this.ui.radialMenu) && t.hidden && !this.preventClick ? this.ui.radialMenu!.show(e) : (this.playPause("area click"), this.preventClick = !1)); };
}

export function createPlayerTrackWaiting(playbackOps: { trackWaiting(host: PlaybackHost, platform: () => unknown): void }, b: { sv: unknown }): (this: PlaybackHost) => void {
  return function (this: PlaybackHost) { playbackOps.trackWaiting(this, function (this: unknown) { return b.sv; }); };
}

export function createPlayerMakeControls(dr: any, V: any, playbackOps: any): PlayerAction {
  return function (this: any, e: any, t: any, n: any, r: any, i: any) { var o = this, a = this.videoElement, s = this._finalizer, c = this.cp = new dr(this.ui.layout, s.cb(function (this: any) { return o.playPause("button click"); }), this.emit.bind(this), s.cb(function (this: any) { return o.toggleMute(); }), s.cb(function (this: any, e: any) { o.volume = e; }), s.cb(function (this: any, e: any) { o.volume = a.volume + e; }), s.cb(function (this: any, e: any, t: any) { return o.seek(e, t); }), { list: Array.isArray(i.speed) ? i.speed : i.theme === "ruclassic" && !n ? [.5,.75,1,1.25,1.5,2] : V.Ay.speed, change: function (this: any, e: any) { return playbackOps.changeSpeed(a, e); } }, { active: a.style.objectFit || "contain", list: ["contain", "cover"], change: function (this: any, e: any) { a.style.objectFit = e; } }, this.ui.playing$, this.communication, n && function (this: any) { return o.toLive(); }, r, e, t, a, i); this.bindToControls(c), this.bindSourceToUi(c.settings, c.timeLine), this.config?.theme === "ruclassic" && bindRuclassicControls(this), this.source.p2p && (this.source.p2p.uiSlot = c.container), [c.settings, c.share, c.playlist, c.message, c.aboutMenu, c.fold].forEach(function (this: any, e: any) { return o.ui.modals.add(e); }), this.use = [c.destroy, c]; this.use = attachPlayerUISurface(this,this.wrapper,this.ui.layout,c.settings,i.theme); };
}

/** Skin-only entry points to the original seek and subtitle APIs. */
export function bindRuclassicControls(host: any): void {
  const layout=host.ui.layout, settings=host.cp.settings, doc:Document=host.wrapper.ownerDocument;
  host.wrapper.querySelector?.(".top-left_2-x")?.classList.add("vp-ruclassic-playlist", "playlist", "ui");
  const closeOtherMenus=()=>{host.ui.modals.hide();host.ui.temporaryShow();};
  host.wrapper.addEventListener('venom-ruclassic-dropdown-open',closeOtherMenus);
  const bar = host.wrapper.querySelector('.bottom_dUl') as HTMLElement | null;
  const fitControls = () => {
    if (bar && bar.offsetHeight) {
      const distance = host.wrapper.getBoundingClientRect().bottom - bar.getBoundingClientRect().top + 3;
      host.wrapper.style.setProperty('--ruclassic-above-controls', Math.ceil(distance) + 'px');
    }
    refitRuclassicDropdowns(host.wrapper);
  };
  const resize = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(fitControls);
  resize?.observe(host.wrapper); if (bar) resize?.observe(bar);
  fitControls();
  host.use=()=>{host.wrapper.removeEventListener('venom-ruclassic-dropdown-open',closeOtherMenus);resize?.disconnect();};
  const mount=(name:string,label:string,action:()=>void)=>{
    const slot=layout[name];if(!slot)return undefined;
    const button=doc.createElement('button');button.type='button';button.className='button_1_n icon_3ze vp-ruclassic-'+name;
    button.setAttribute('aria-label',label);button.title=label;button.innerHTML=slot.icon;
    button.onclick=event=>{event.stopPropagation();if(!host.errorScreenActive&&!host.isAds&&!host.wrapper.classList.contains('vp-error-lock'))action();};
    layout.mount(slot,button);return button;
  };
  mount('SeekBack','Назад на 5 секунд',()=>host.shift(-5));
  mount('SeekForward','Вперёд на 5 секунд',()=>host.shift(5));
  const cc=mount('SubtitleBtn','Субтитры',()=>{
    if(!settings.dom.cc?.menu)return;
    if(settings.dom.el.classList.contains('hidden_1uh'))settings.toggle();
    else settings.showMenu();
    settings.showSubMenu(settings.dom.cc.menu);
  });
  if(host.cp.sound?.bindMount)host.use=host.cp.sound.bindMount((instance:any)=>{
    const rail:HTMLElement=instance.slider.el;let pointer:number|undefined;
    const apply=(event:PointerEvent)=>{const box=rail.getBoundingClientRect();if(box.width<=0)return;const value=Math.max(0,Math.min(1,(event.clientX-box.left)/box.width));host.volume=value;};
    const down=(event:PointerEvent)=>{if(event.pointerType==='mouse'||host.isAds||host.wrapper.classList.contains('vp-error-lock'))return;event.preventDefault();event.stopPropagation();pointer=event.pointerId;rail.setPointerCapture?.(pointer);apply(event);};
    const move=(event:PointerEvent)=>{if(event.pointerId===pointer&&!host.isAds&&!host.errorScreenActive&&!host.wrapper.classList.contains('vp-error-lock')){event.preventDefault();apply(event);}};
    const up=(event:PointerEvent)=>{if(event.pointerId===pointer)pointer=undefined;};
    rail.addEventListener('pointerdown',down);rail.addEventListener('pointermove',move);rail.addEventListener('pointerup',up);rail.addEventListener('pointercancel',up);rail.addEventListener('lostpointercapture',up);
    return ()=>{if(pointer!==undefined&&rail.hasPointerCapture?.(pointer))rail.releasePointerCapture(pointer);pointer=undefined;rail.removeEventListener('pointerdown',down);rail.removeEventListener('pointermove',move);rail.removeEventListener('pointerup',up);rail.removeEventListener('pointercancel',up);rail.removeEventListener('lostpointercapture',up);};
  });
  if(cc){const tracks=settings.ctrl.ls.cc;let active=true;
    const update=(list:unknown[])=>{if(!active)return;const hidden=!(list?.length>1);if(cc.hidden!==hidden)cc.hidden=hidden;};
    update(tracks.value);tracks.subscribe(update);host.use=()=>{active=false;};}
}

/** Synchronize the control panel with local media events. */
export interface ControlPanelBindings {
  setCurrentTime(time: number): void;
  setDuration(duration: number): void;
  updateLive(live: boolean): void;
  buffered: { update(ranges: TimeRanges): void };
  settings: { markSpeed(rate: number): void };
  sound: { update(muted: boolean, volume: number): void };
  pip?: { videoReady(): void };
  fullscreen: { toggle(): unknown };
}
export interface ControlBindingHost {
  videoElement: HTMLVideoElement;
  source: PlaybackHost['source'];
  duration: number;
  buffered: TimeRanges;
  on(event: string, handler: () => void): ControlBindingHost;
  once(event: string, handler: () => void): unknown;
  addMobileFriendlyProgress(panel: ControlPanelBindings): void;
}
/** Existing controls display the relative DVR window; media time stays absolute. */
export function updateOwnedLiveControls(host: ControlBindingHost, panel: ControlPanelBindings): boolean {
  const window = ownedLiveWindow(host.source);
  if (!window) {
    if (!isOwnedLive(host.source)) return false;
    panel.setDuration(0); panel.setCurrentTime(0); panel.updateLive(false);
    return true;
  }
  panel.setDuration(window.end - window.start);
  panel.setCurrentTime(liveWindowTime(window,host.videoElement.currentTime));
  panel.updateLive(host.videoElement.currentTime > window.end - 30);
  return true;
}
export function createPlayerBindToControls(b: { lB: unknown; Fr: unknown }): (this: ControlBindingHost, panel: ControlPanelBindings) => void {
  return function (this: ControlBindingHost, e: ControlPanelBindings) { var t = this, n = this.videoElement; this.on("timeupdate", function (this: unknown) { if (updateOwnedLiveControls(t,e)) return; e.setCurrentTime(n.currentTime); if (t.source.isLiveDash) e.setDuration(t.duration); else { const edge = t.source.getLiveEdge(); if (edge !== null) e.updateLive(n.currentTime > edge - 30); } }).on("durationchange", function (this: unknown) { if (updateOwnedLiveControls(t,e)) return; e.setDuration(t.duration), t.duration || n.addEventListener("timeupdate", function t(this: unknown) { n.duration && (e.setDuration(n.duration), n.removeEventListener("timeupdate", t)); }); }), this.on("progress", function (this: unknown) { return e.buffered.update(t.buffered); }).on("ratechange", function (this: unknown) { return e.settings.markSpeed(n.playbackRate); }).on("volumechange", function (this: unknown) { return e.sound.update(n.muted, n.volume); }), e.pip && this.once("loadedmetadata", function (this: unknown) { return e.pip!.videoReady(); }), e.sound.update(n.muted, n.volume), b.lB || b.Fr || (n.ondblclick = function (this: unknown) { if(browserControlEnabled(n.closest(".player_1JR"),"fullscreen"))return e.fullscreen.toggle(); }), b.lB || this.source.isLiveDash || this.addMobileFriendlyProgress(e); };
}

export function createPlayerMakeSoundtracks(zr: any, getWr: () => () => void, Q: any): PlayerAction {
  return function (this: any, e: any, t: any) { var n = this.source, r = e.findIndex(zr.e); if (n.streamEngine) {
        const active = n.audioIndexFromOriginal(n.originalAudio);
        const engine = n.streamEngine, ids: string[] = (n.streamAudioIds || []).slice();
        n.defaultAudio = r > -1 ? r : Q.A.getDefaultTrackIndex(e);
        const preferred = n.defaultAudio;
        const first = n.streamAudioPreferenceEngine !== engine && e.length > 0;
        if (first) n.streamAudioPreferenceEngine = engine;
        const result = t.makeSound(e, function (index: number) {
            const id = ids[index], current = (n.streamAudioIds || []).indexOf(id);
            if (n.streamEngine !== engine || id === undefined || current < 0) throw new Error('Аудиодорожка недоступна');
            n.audio = current;
        }, active);
        if (first && preferred >= 0 && preferred < e.length && preferred !== active) n.audio = preferred;
        return result;
    } if (r > -1)
        return n.defaultAudio = r, t.makeSound([e[r]], getWr()); n.defaultAudio = Q.A.getDefaultTrackIndex(e), t.makeSound(e, function (this: any, e: any) { return n.audio = e; }, n.defaultAudio); };
}

export function createPlayerBindNativeAudioToControls(Q: any, zr: any, getWr: () => () => void): PlayerAction {
  return function (this: any) { var e = this.videoElement.audioTracks, t = this.source, n = this.cp.settings; if (null != e && e.length && !t.hls && !t.dash && !t.streamEngine) {
        t.transformAudioList(Array.from(e, function (this: any, e: any) { return e.label; }));
        var r = t.audioList;
        if (r.filter(Boolean).length) {
            var i = t.audioIndexToOriginal(Q.A.getDefaultTrackIndex(r)), o = function (this: any, n: any) { return e[t.audioIndexToOriginal(n)].enabled = !0; }, a = r.find(zr.e);
            a ? n.makeSound([a], getWr()) : n.makeSound(r, o, i), r.length && e.length > 1 && o(i);
        }
    } };
}

export function createPlayerAddSubtitles(g: any, Q: any): PlayerAction {
  return function (this: any, e: any, t: any) { var n = this; e.forEach(function (this: any, e: any) { return n.videoElement.appendChild((0, g.tT)("track", { label: e.name, src: e.url })); }); var r = this.videoElement.textTracks; if (null != r && r.length) {
        var i = Array.from(r), o = function (this: any, e: any) { i.forEach(function (this: any, t: any) { return t.mode = t.label == e ? "showing" : "hidden"; }), Q.A.set(".cc", e); };
        t.makeCC(e.map(function (this: any, e: any) { return e.name; }), o), r.onchange = function (this: any) { var e = i.findIndex(function (this: any, e: any) { return "showing" === e.mode; }); t.markCC(e), n.source.hls && (n.source.hls.subtitleDisplay = e > -1); };
        var a = Q.A.get(".cc");
        a && o(a);
    } };
}

export function createPlayerUpdateQuality(): PlayerAction {
  return function (this: any, e: any, t: any) { var n, r; null == (n = this.ui.radialMenu) || n.updateQuality(e, t), null == (r = this.cp) || null == (r = r.settings) || r.updateQuality(e, t); };
}

export function createPlayerToggleMute(playbackOps: { toggleMute(host: PlaybackHost): void }): (this: PlaybackHost) => void {
  return function (this: PlaybackHost) { playbackOps.toggleMute(this); };
}

export function createPlayerKeysListener(V: { Ay: { rewind: readonly [number, number] } }, zr: { e(track: string): unknown }): (this: KeyboardActionHost, event: PlayerKeyEvent) => void {
  return function (this: KeyboardActionHost, e: PlayerKeyEvent) { if(this.errorScreenActive||!browserControlEnabled(this.wrapper,"hotkeys")||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||(e.target as HTMLElement).isContentEditable)return; var t = e.target.nodeName; if ("INPUT" !== t && "TEXTAREA" !== t && "SELECT" !== t && ("BODY" === t || this.hasNode(e.target))) {
        var n = this.ui, r = this.videoElement, i = e.shiftKey ? V.Ay.rewind[1] : V.Ay.rewind[0];
        switch (e.code || e.key) {
            case "KeyI":
            case "i":
            case "I":
                if (!e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && !e.defaultPrevented && t !== 'SELECT' && !(e.target as HTMLElement).isContentEditable && this.cp?.aboutMenu) {
                    e.preventDefault(); this.cp.aboutMenu.toggle();
                }
                break;
            case "ArrowUp":
                e.preventDefault(), this.volume = r.volume + .1, n.showAction("volumeUp");
                break;
            case "ArrowDown":
                e.preventDefault();
                var o = r.volume - .1;
                this.volume = o < .05 ? 0 : o, n.showAction(r.volume ? "volumeDown" : "volumeOff");
                break;
            case "ArrowRight":
                this.shift(i);
                break;
            case "ArrowLeft":
                this.shift(-i);
                break;
            case "KeyL":
                var a = this.source.audioList, s = void 0 === a ? [] : a;
                if (s.length < 2 || s.find(zr.e))
                    break;
                var c = this.source.nextAudio();
                n.showAction(s[c]);
                break;
            case "KeyM":
                this.toggleMute(), n.showAction(r.muted ? "volumeOff" : "volumeOn");
                break;
            case "KeyF":
                if(browserControlEnabled(this.wrapper,"fullscreen"))this.cp.fullscreen.toggle();
                break;
            case "Space": e.preventDefault(), this.playPause("key"), n.showAction(r.paused ? "pause" : "play");
        }
    } };
}

export function createPlayerHasNode(): (this: { wrapper: Node }, element: Node) => boolean {
  return function (this: { wrapper: Node }, e: Node) { for (var t = e; t.parentElement;) {
        if (t === this.wrapper)
            return !0;
        t = t.parentElement;
    } return !1; };
}

export function createPlayerAddMobileFriendlyProgress(b: any, V: any): PlayerAction {
  return function (this: any, e: any) { var t: boolean, n: boolean, r: DOMRect, i: number, o: number, a: number, generation:number|undefined, timeline=e.timeLine, s = this, c = function (this: any) { return Date.now() - a < 400; }, u = this.wrapper, l = "ontouchstart" in u; u[l ? "ontouchstart" : "onmousedown"] = function (this: any, e: any) { if (l && e.touches.length > 1)
        t = !1;
    else {
        t = !0, n = !0, a = Date.now(), r = u.getBoundingClientRect(), generation=playbackControlEnabled(u,"timeline")?timeline.generation:undefined;
        var s = l ? e.changedTouches[0] : e;
        i = s.clientX - r.left, o = s.clientY - r.top;
    } }, this.listen(u, l ? "touchmove" : "mousemove", function (this: any, a: any) { if (t && generation!==undefined && generation===e.timeLine.generation && playbackControlEnabled(u,"timeline")) {
        var f = l ? a.changedTouches[0] : a, d = Math.abs(f.clientX - r.left - i), h = Math.abs(f.clientY - r.top - o);
        if (n) {
            if (h > d)
                return void (t = !1);
            n = !1;
        }
        a.preventDefault(), l && s.ui.temporaryShow(), d > 30 && !c() && e.timeLine.showOverlay(), e.timeLine.updateOverlay((f.clientX - r.left) / u.clientWidth);
    } }), u[l ? "ontouchend" : "onmouseup"] = function (this: any, n: any) { if (t) {
        t = !1, e.timeLine.hideOverlay();
        var o = r ? r.left : 0, f = (l ? n.changedTouches[0] : n).clientX - o;
        if (b.mU && f == i && Date.now() > a + V.Ay.longPressTime)
            s.ui.contextMenu?.show(n);
        else if (generation!==undefined && generation===e.timeLine.generation && playbackControlEnabled(u,"timeline") && !(Math.abs(f - i) < 30 || (n.preventDefault(), c()))) {
            var d = f / u.clientWidth;
            s.seek(d), e.timeLine.update(d);
        }
    } }; };
}

export function createPlayerShowRecommendations(Nr: any): PlayerAction {
  return function (this: any, e: any) { var t, n = this; null != (t = this.config.playlist) && t.next || (new Nr(this.wrapper, e, function (this: any, e: any) { return n.emit("selectRecommendation", e); }), this._wasRecommended = !0); };
}

export function createPlayerAutoReplay(): (this: ReplayActionHost, enabled: boolean) => void {
  return function (this: ReplayActionHost, e: boolean) { var t = this; e && !this.cp.playlist && this.on("ended", function (this: any) { t._wasRecommended || setTimeout(function (this: any) { return t.play(); }); }); };
}

/** lifecycle, media element presentation and playback progress. */
export interface ListenerActionHost { use: () => void }
export interface DestroyActionHost { flushContentProgress?: () => void; pingTimer?: number; _deferredErrorTimer?: number; removeAllListeners(): unknown; _finalizer: { readonly f: unknown }; theme?: { styles: { unuse(): unknown } } }
export interface ProgressActionHost { resumeBookmark?: number; resumePending?: boolean; clearContentProgress?: () => void; flushContentProgress?: () => void; listen?(target: EventTarget, name: string, callback: EventListener): unknown; source?: {streamEngine?: unknown; live?: boolean; streamOwnsSubtitles?: boolean; sourcePending?: number; sourceGeneration?: number}; isAds?: boolean; videoElement: Pick<HTMLVideoElement, 'currentTime' | 'duration'> & Partial<Pick<HTMLVideoElement, 'ended' | 'seeking'>>; on(event: string, callback: () => unknown): unknown; emit(event: string, ...args: number[]): unknown }
export interface PlayedActionHost { videoElement: { played?: TimeRanges; duration: number }; on(event: string, callback: () => unknown): unknown; off(event: string, callback: () => unknown): unknown; emit(event: string): unknown }
export interface ProgressTrackerConstructor { new (id: string, time: number | undefined, track: unknown, doNotSave: boolean | undefined, ignoreUrl: boolean | undefined, seedCurrent?: boolean): { clear(): unknown; flush?(): unknown; update(time: number, duration: number, seeked?: boolean): unknown; on(event: string, callback: (progress: number) => unknown): unknown; getCurrentTime(): number; getResumeTime?(): number } }
export function createPlayerListen() {
  return function (this: ListenerActionHost, e: EventTarget, t: string, n: EventListenerOrEventListenerObject) { e.addEventListener(t, n), this.use = function () { e.removeEventListener(t, n); }; };
}

export function createPlayerDestroy() {
  return function (this: DestroyActionHost) { var e; this.flushContentProgress?.(); clearTimeout(this.pingTimer), this.removeAllListeners(), this._finalizer.f, clearTimeout(this._deferredErrorTimer), null == (e = this.theme) || e.styles.unuse(); };
}

export function createPlayerMakeVideoElement(Q: any, bt: any, g: any, V: any, b: any, Ce: string[], createReactiveValue: any, m: { video: string }, loadImage: any) {
  return function (this: any, e?: number, t?: boolean, n?: string, r?: string) { var i = this; void 0 === e && (e = 1), void 0 === t && (t = !1); var o = Q.A.read(".volume", e); this._lastMuted = Q.A.read(".muted", !1), this._lastVolume = (0, bt.Sv)(0, 1, o); var a = (0, g.tT)("video", { controls: !1, autoplay: !1, playsinline: !0, crossOrigin: !0, muted: this._lastMuted, volume: this._lastVolume }); V.Ay.preventExternalSilencing && this.on("volumechange", function () { a.volume < i._lastVolume && (i.volume = i._lastVolume), a.muted && !i._lastMuted && i.toggleMute(); }), b.Fr ? this.listenClicksOnMobile(a) : a.onclick = function (e: any) { return i.handleClick(e); }, Ce.forEach(function (e: any) { i.listen(a, e, function (t: any) { i.emit(e, t); }); }), this.on("error", function () { i.handleError(); }); var s = this.use = this.remaining$ = createReactiveValue(); this.on("timeupdate", function () { if (t && !isManagedVodContent(i)) return; !isOwnedLive(i.source) && shouldTrackContentProgress(i) && a.duration && (s.value = Math.floor(a.duration - a.currentTime), s.value < V.Ay.endedSoon && i.emit("endedSoon")); }), this.wrapper.appendChild((0, g.tT)("div", { class: m.video }, a)), this.videoElement = a, function (e: HTMLVideoElement, t: string | undefined, n: string | undefined) { var r = function () { return loadImage(n, function () { return e.poster = n!; }); }; t ? loadImage(t, function () { return e.poster = t!; }, n ? r : null) : n && r(); }(this.videoElement, n, r); };
}

/** Owned loads and their native-file fallback must not persist advertisement or Live time. */
export function isManagedContent(source: ProgressActionHost['source']): boolean {
  return !!(source?.streamOwnsSubtitles || source?.streamEngine || source?.sourceGeneration !== undefined);
}
export function isManagedVodContent(host: ProgressActionHost): boolean {
  const source = host.source;
  return isManagedContent(source) && source?.live === false && !host.isAds && source.sourcePending === undefined &&
    (!!source.streamEngine || !source.streamOwnsSubtitles && source.sourceGeneration !== undefined) &&
    Number.isFinite(host.videoElement.duration) && host.videoElement.duration > 0 && Number.isFinite(host.videoElement.currentTime);
}
export function shouldTrackContentProgress(host: ProgressActionHost): boolean {
  if (host.resumePending || host.isAds || host.source?.live || host.source?.sourcePending !== undefined) return false;
  if (!isManagedContent(host.source)) return true;
  return isManagedVodContent(host);
}

export function createPlayerMakeProgressTracker(Mr: ProgressTrackerConstructor) {
  return function (this: ProgressActionHost, id: string, time: number | undefined, track: unknown, disabled: boolean | undefined, ignoreUrl: boolean | undefined, seedCurrent?: boolean) {
    const host = this, tracker = seedCurrent ? new Mr(id, time, track, disabled, ignoreUrl, true) : new Mr(id, time, track, disabled, ignoreUrl);
    const video = this.videoElement;
    this.resumeBookmark = tracker.getResumeTime?.();
    this.clearContentProgress = () => tracker.clear();
    const update = () => { if (!video.ended && !video.seeking && shouldTrackContentProgress(host)) tracker.update(video.currentTime, video.duration); };
    const flush = () => { tracker.flush?.(); };
    const save = () => { update(); flush(); };
    this.flushContentProgress = flush;
    this.on('ended', () => { if (shouldTrackContentProgress(host)) tracker.clear(); });
    this.on('endedSoon', flush);
    this.on('timeupdate', update);
    this.on('seeked', () => { if (!video.ended && shouldTrackContentProgress(host)) tracker.update(video.currentTime, video.duration, true); flush(); });
    this.on('pause', save);
    if (typeof window !== 'undefined') this.listen?.(window, 'pagehide', save);
    if (typeof document !== 'undefined') this.listen?.(document, 'visibilitychange', () => { if (document.visibilityState === 'hidden') save(); });
    tracker.on('progress', () => host.emit('viewProgress', video.currentTime, video.duration));
    tracker.on('relativeProgress', e => host.emit('progress ' + e + '%'));
    return tracker.getCurrentTime();
  };
}


/** Prefer caller IDs; without one, avoid sharing the old vp.undefined bookmark across sources. */
export function progressContentId(config: any): string {
  const id = config.id ?? config.title;
  if (id !== undefined && id !== null && String(id).trim()) return String(id);
  const source = config.source || {};
  const url = [source.hls, source.dash, source.dasha, ...Object.keys(source.file || {}).sort().map(key => source.file[key])].find(value => typeof value === 'string' && value.trim());
  if (!url) return '';
  let hash = 2166136261;
  for (let i = 0; i < url.length; i++) hash = Math.imul(hash ^ url.charCodeAt(i), 16777619);
  return 'source-' + (hash >>> 0).toString(16) + '-' + url.length;
}

/** An explicitly live player starts tracking only after a confirmed VOD transition. */
export function bindDeferredVodProgress(host: any, config: any): void {
  const source = host.source;
  if (!isManagedContent(source)) return;
  let started = false;
  const start = () => {
    if (started || host.source !== source || !isManagedVodContent(host)) return;
    started = true;
    host.off('timeupdate', start);
    // Seed from the current media position, never seek to a stale VOD bookmark.
    host.makeProgressTracker(progressContentId(config), Math.floor(host.videoElement.currentTime), config.trackProgress, config.doNotSaveProgress, true, true);
  };
  host.on('timeupdate', start);
  start();
}

export function createPlayerTrackPlayed(sumTimeRanges: (ranges: TimeRanges) => number) {
  return function (this: PlayedActionHost, e?: number) { var t = this; void 0 === e && (e = 25); var n = function () { var r = t.videoElement, i = r.played, o = r.duration; if (!i)
        return t.off("timeupdate", n); !o || sumTimeRanges(i) / o * 100 < e || (t.emit("played " + e + "%"), t.off("timeupdate", n)); }; this.on("timeupdate", n); };
}

/** Show a saved-position choice in the player's existing native dialog. */
export function showContentResume(host: any, config: any, live: boolean, restartInitial: () => void): boolean {
  const position = host.resumeBookmark;
  const duration = host.videoElement.duration;
  if (config.resumePrompt === false || config.doNotSaveProgress || live || host.source?.live || !Number.isFinite(position) || position < 15 || (Number.isFinite(duration) && duration > 0 && position >= duration) || !host.videoElement.paused || !host.cp?.message?.resume) return false;
  const seconds = Math.floor(position);
  const pad = (value: number) => String(value).padStart(2, '0');
  const clock = (seconds >= 3600 ? pad(Math.floor(seconds / 3600)) + ':' : '') + pad(Math.floor(seconds % 3600 / 60)) + ':' + pad(seconds % 60);
  const dismiss = () => { host.resumePending = false; host.resumeBookmark = undefined; };
  host.resumePending = true;
  host.cp.message.resume('Вы остановились на ' + clock + '.', (restart: boolean) => {
    if (!host.resumePending) return;
    dismiss();
    if (restart) {
      host.clearContentProgress?.();
      restartInitial();
      // For deferred source initialization (TV preroll), the load has not started yet.
      if (host.source?._options) host.source._options.time = 0;
      host.time = 0;
    } else if (Math.abs(host.videoElement.currentTime - position) > 1) {
      host.time = position;
    }
    host.play();
  }, dismiss);
  host.use = () => { if (host.resumePending) { dismiss(); host.cp.message.hide(); } };
  return true;
}

/** remaining independent lifecycle and presentation methods. */
export function createPlayerInitialize(Sr: any, Be: any, b: any, Q: any, R: any, Fr: any, pe: any): PlayerAction {
  return function (this: any, e: any, t: any) { try {
        var n: any, r: any, i: any = this, o: any = e._fallFrom, a: any = e.source, s: any = e.title, c: any = e.id, u: any = e.live;
        i.makeVideoElement(e.volume, u, e.poster, e.defaultPoster), i.ui = new Sr(i.wrapper, i, i.theme, i._finalizer.fork), i.trackPlayed(), i.trackWaiting(), u || (r = i.makeProgressTracker(progressContentId(e), e.time, e.trackProgress, e.doNotSaveProgress, e.ignoreUrlTime)), o && (delete a.dasha, delete a[o], delete e._fallFrom);
        var l: any = i.initSource(a, r, e.quality, c);
        return null == (n = e.soundBlock) || n.split(",").forEach(function (this: any, e: any) { return i.source.blockAudio(e); }), i.source.live = u, Fr(l, function (this: any, n: any) { var o: any; if (e.live) bindDeferredVodProgress(i, e); if (isOwnedLive(i.source)) { u = true; r = undefined; } else if (isManagedContent(i.source) && i.source.live === false) { u = false; } i.ui.makeBugReport(e.reportUrl || (typeof e._uiPreview === "function" ? "about:blank" : undefined)), !e.reportUrl && i.ui.bugReport && typeof e._uiPreview === "function" && (i.ui.bugReport.send = (event: Event) => { event.preventDefault(); i.ui.notify("Тест: отправка отключена"); }), i.communication = new Be(i.ui, function (this: any) { return i.source.time; }), i.ui.bugReport && (i.communication.requestReport = function (this: any) { var t: any; i.ui.bugReport.showAndFill(i, null == (t = e.playlist) ? void 0 : t.current); }), i.makeControls(n, s, u, t, e), i.videoElement.playbackRate = Q.A.speed; var c: any = i.cp, l: any = i.source.audioList; l && i.makeSoundtracks(l, c.settings), Array.isArray(a.cc) && !i.source.streamOwnsSubtitles && i.addSubtitles(a.cc, c.settings), r && !i.source.hls && !i.source.streamOwnsSubtitles && (i.source.on(pe.events.QUALITY, function (this: any) { return i.time = r; }), i.time = r), setTimeout(function (this: any) { if (!updateOwnedLiveControls(i,c)) return c.setCurrentTime(isManagedContent(i.source) && r === undefined ? i.videoElement.currentTime || 0 : r); }), i.once("canplay", function (this: any) { return i.bindNativeAudioToControls(); }), b.lB || b.Fr || registerHotkeyListener(i.wrapper,i.wrapper.ownerDocument,(event)=>i.keysListener(event)), i.ui.build2(e.playlist, c, n, u, null == (o = e.ui) ? void 0 : o.about), i.autoReplay(e.replay), (0, R.Ex)(e.stats), i.initStats(), showContentResume(i, e, !!u, () => { r = 0; }), bindUiPreview(i, e._uiPreview), setTimeout(function (this: any) { return i.emit("ready"); }); });
    }
    catch (e: any) {
        return Promise.reject(e);
    } };
}

export function createPlayerMobileClicks(b: any, V: any, f: any): PlayerAction {
  var Lr: any, Ir: any;
  return function (this: any, e: any) { var t: any, n: any, r: any = this; b.mU && (e.ontouchstart = function (this: any, e: any) { return function (this: any, e: any) { Lr = e.touches[0].clientY, Ir = Date.now(); }(e); }), e[b.mU ? "ontouchend" : "onclick"] = function (this: any, i: any) { if (!function (this: any, e: any) { return b.mU && (e.touches.length || Lr != e.changedTouches[0].clientY || Date.now() > Ir + V.Ay.longPressTime); }(i) && (b.mU && i.preventDefault(), !r.ui.modals.hide())) {
        var o: any = Date.now() - t < 300;
        if (t = Date.now(), o) {
            if (!r.source.isLiveDash) {
                clearTimeout(n);
                var a: any = (b.mU ? i.changedTouches[0] : i).clientX, s: any = (0, f.A)(V.Ay.rewind, 1)[0];
                r.shift(a < e.offsetWidth / 2 ? -s : s);
            }
        }
        else {
            var c: any = r.ui.hidden ? function (this: any) { return r.ui.temporaryShow(); } : function (this: any) { return r.playPause("area click"); };
            n = setTimeout(c, 300);
        }
    } }; };
}

export function createPlayerBindSourceToUi(V: any, pe: any, kn: any, off: string = "Выкл.", persistSubtitle?: (label: string) => void): PlayerAction {
  return function (this: any, e: any, t: any) { var n: any, r: any = this, i: any = this.source; !1 === V.Ay.ui.timeline ? t.hide() : i.hls && (t.hide(), this.once("loadedmetadata", function (this: any) { return t.show(); })), i.on(pe.events.ERROR, function (this: any, t: any) { var o: any; r.ui.loading.hide(), r.ui.badNews.add(t); {
        r.deferSourceErrorUntilVideoBreak(), n = !0;
        var a: any = e.lowerQualityOnTV();
        a && (null == (o = r.ui.radialMenu) || o.updateQuality(a)), i.once(pe.events.FRAG_LOADED, function (this: any, e: any) { "video" !== e.type && "main" !== e.type || (r.ui.badNews.hide(), r.ui.badNews.clear?.()); });
    } }).once(pe.events.NO_ALT_AUDIO, function (this: any) { return kn(r.ui.layout, i.url); }).on(pe.events.AUDIO_LIST, function (this: any, t: any) { return r.makeSoundtracks(t, e); }).on(pe.events.AUDIO_SWITCH, function (this: any, t: any) { return e.markSound(t); }).on(pe.events.QUALITY, function (this: any, t: any) { var n: any; e.makeQuality(t), e.button.setIcon(t.active), null == (n = r.ui.radialMenu) || n.makeQuality(t); }).on(pe.events.HLS_QUALITY_CHANGING, function (this: any) { r.videoElement.paused || (r.ui.loading.show(), r.ui.skipPauseEvent = !0); }).on(pe.events.QUALITY_CHANGING, function (this: any) { return r.ui.badNews.hide(); }).on(pe.events.LEVEL_SWITCH, function (this: any, e: any) { r.updateQuality(null, e), r.ui.loading.hide(), r.ui.badNews.hide(), r.ui.badNews.clear?.(), n = !1, clearTimeout(r._deferredErrorTimer), r._deferredErrorTimer = undefined; }); let streamEngine: Parameters<typeof createStreamMenuUpdater>[0] | undefined, updateStreamMenus: (() => void) | undefined; const syncStreamMenus = () => { if (!i.streamEngine) return; if (streamEngine !== i.streamEngine) { const previous = streamEngine, engine = i.streamEngine; streamEngine = engine; if (previous && !engine.getTracks().subtitles.length) { e.makeCC([], () => {}); e.markCC(-1); } updateStreamMenus = createStreamMenuUpdater(engine, e, () => r.ui.radialMenu, i._options?.subtitleOffLabel || off, !!i.streamOwnsSubtitles || !r.config?.source?.cc?.length, persistSubtitle, () => i.streamEngine === engine); } updateStreamMenus?.(); }; i.on("streamTracks", syncStreamMenus); i.on("streamNative", () => { if (!streamEngine) return; streamEngine = undefined; updateStreamMenus = undefined; e.makeSound([], () => {}); e.makeCC([], () => {}); e.markCC(-1); if (Array.isArray(r.config?.source?.cc)) r.addSubtitles(r.config.source.cc, e); const generation = i.sourceGeneration; r.once("canplay", () => { if (i.sourceGeneration === generation && !i.streamEngine) r.bindNativeAudioToControls(); }); }); syncStreamMenus(); };
}

export function createPlayerDeferredError(): PlayerAction {
  return function (this: any) {
    const host=this;
    if (!host._deferredErrorBound) {
      host._deferredErrorBound=true;
      const stop=()=>{clearTimeout(host._deferredErrorTimer);host._deferredErrorTimer=undefined;};
      host._scheduleDeferredError=()=>{
        if(host._deferredErrorTimer!==undefined)return;
        if(host.isAds || host.videoElement.paused || !host.ui.badNews.errors?.length)return;
        const start=host.videoElement.currentTime;
        host._deferredErrorTimer=setTimeout(()=>{
          host._deferredErrorTimer=undefined;
          if(host.isAds || !host.ui.badNews.errors?.length)return;
          if(host.videoElement.currentTime===start)host.ui.badNews.show();
          else host.ui.badNews.clear();
          host._scheduleDeferredError();
        },1000);
      };
      host.on('pause',stop);host.on('play',host._scheduleDeferredError);
    }
    if(host.videoElement.paused && !host.isAds)host.ui.badNews.show();
    else host._scheduleDeferredError();
  };
}

export function createPlayerChangeEpisode(Hr: any, Q: any): PlayerAction {
  return function (this: any, e: any) { var t: any = !1 !== this.config.playlist.autoPlay, n: any = Hr(Hr({}, this.config), {}, { time: .01, ignoreUrlTime: !0, autoplay: t }), r: any = { id: e.id, season: e.season, episode: e.episode }; n.playlist = Object.assign({}, n.playlist, { open: !1, current: r }), Q.A.saveLast(n.playlist, r), this.emit("playlistItem", e); var i: any = this.renew(n); t && i.once("canplay", function (this: any) { return i.play(); }); };
}

export function createPlayerRecover(V: any, Hr: any): PlayerAction {
  return function (this: any) { var e: any = Date.now(), t: any = this.config.recovered, n: any = void 0 === t ? 0 : t; this.source.hls || this.source.dash || this.source.streamEngine || e - n < V.Ay.recoverThrottle || this.renew(Hr(Hr({}, this.config), {}, { recovered: e, time: this.videoElement.currentTime })); };
}

export function createPlayerRenew(): PlayerAction {
  return function (this: any, e: any) { var t: any; const preferences = this.source && readOwnedPreferences(this.source); this.destroy(); var n: any = new this.constructor(e); rememberRenewPreferences(n, preferences); return n.onRenew = this.onRenew, null == (t = this.onRenew) || t.call(this, n), n; };
}

export function createPlayerStats(R: any, Hr: any): PlayerAction {
  return function (this: any, e: any, t: any) { void 0 === t && (t = {}), (0, R.M1)(Hr({ hit: e }, t)); };
}

export function createPlayerInitStats(Hr: any): PlayerAction {
  return function (this: any) { var e: any = this; this.stats("init", { type: this.source.type, label: this.source.p2p ? "p2p" : "" }); var t: any = function (this: any) { return { time: e.videoElement.currentTime }; }; this.once("play", function (this: any) { return e.stats("play", t()); }), this.on("playing", function (this: any) { return e.stats("playing", t()); }), this.on("playBy", function (this: any, n: any) { return e.stats("playBy", Hr({ sub: n }, t())); }); var n: any = function (this: any, t: any) { return e.stats("error", { cat: "native", sub: t.code || t.name, label: t.message || "", time: e.videoElement.currentTime, video_id: e.config.id }); }; this.on("error", function (this: any) { var t: any = e.videoElement.error; t && n(t); }), this.ui.errorsBeforeBadNews.forEach(n); };
}

/** typed adapters for the existing playback controller. */
export type PlaybackControllerOps = Pick<typeof import('../playback/controller'),
  'play' | 'pause' | 'playPause' | 'pausePing' | 'shift' | 'toLive' |
  'setVolume' | 'setTime' | 'duration' | 'buffered' | 'preBuffer'>;
export interface PlaybackBindingHost extends PlaybackHost {
  wrapper: HTMLElement;
  _finalizer: { use: unknown };
}
export function createPlaybackPlay(ops: PlaybackControllerOps, platform: { lB: boolean }, fullscreen: (element: HTMLElement | null) => unknown) {
  return function (this: PlaybackHost): void { ops.play(this, function () { return platform.lB; }, fullscreen); };
}
export function createPlaybackPause(ops: PlaybackControllerOps) {
  return function (this: PlaybackHost): void { ops.pause(this); };
}
export function createPlaybackPlayPause(ops: PlaybackControllerOps) {
  return function (this: PlaybackHost, reason: unknown): void { ops.playPause(this, reason); };
}
export function createPlaybackPausePing(ops: PlaybackControllerOps, settings: { Ay: { pausePing: number } }) {
  return function (this: PlaybackHost): void { ops.pausePing(this, function () { return settings.Ay.pausePing; }); };
}
export function createPlaybackShift(ops: PlaybackControllerOps) {
  return function (this: PlaybackHost, seconds: number): void { ops.shift(this, seconds); };
}
export function createPlaybackToLive(ops: PlaybackControllerOps) {
  return function (this: PlaybackHost): void { ops.toLive(this); };
}
export function createPlaybackPropertyDescriptors(
  ops: PlaybackControllerOps,
  applyCssVars: (values: unknown, element: HTMLElement) => unknown,
  clamp: (min: number, max: number, value: number) => number
) {
  return [
    { key: 'cssVars', set: function (this: PlaybackBindingHost, value: unknown): void { applyCssVars(value, this.wrapper); } },
    { key: 'volume', set: function (this: PlaybackHost, value: number): void { ops.setVolume(this, value, function (min, max, value) { return clamp(min, max, value); }); } },
    { key: 'time', set: function (this: PlaybackHost, value: number): void { ops.setTime(this, value); } },
    { key: 'duration', get: function (this: PlaybackHost): number { return ops.duration(this); } },
    { key: 'buffered', get: function (this: PlaybackHost): number[][] { return ops.buffered(this); } },
    { key: 'preBuffer', get: function (this: PlaybackHost): number { return ops.preBuffer(this); } },
    { key: 'use', set: function (this: PlaybackBindingHost, value: unknown): void { this._finalizer.use = value; } }
  ];
}

/** Update the original panel on manifest transitions or a newly loaded owned candidate. */
export function bindStreamLiveControls(host: any): () => void {
  const source = host.source, panel = host.cp;
  if (!source || !panel?.setStreamLiveMode || !source.on) return () => {};
  const update = (live: boolean) => {
    if (host.source !== source || host.cp !== panel) return;
    panel.setStreamLiveMode(host.ui.layout, live, () => host.toLive());
    if (live) updateOwnedLiveControls(host,panel);
    else {
      const media = host.videoElement;
      panel.setDuration(Number.isFinite(media.duration) ? media.duration : 0);
      panel.setCurrentTime(Number.isFinite(media.currentTime) ? media.currentTime : 0);
    }
  };
  source.on('streamLive',update);
  if (source.streamEngine) update(!!source.live);
  return () => source.off?.('streamLive',update);
}

/** Add an optional feature after the original controls are fully mounted. */
export function withPlayerControlsFeature(makeControls: PlayerAction, setup: (host: any) => void, debugP2P = false): PlayerAction {
  return function (this: any, ...args: any[]) { const result = makeControls.apply(this, args); setup(this); if (this.source?.streamOwnsSubtitles || this.source?.streamEngine) this.use = bindStreamLiveControls(this); if (debugP2P) this.use = bindStreamP2PIndicator(this.source, this.cp.container); return result; };
}

/** compose the base player once, keeping the legacy source and debug methods injected. */
export interface BasePlayerCompositionDependencies {
  a: { A(ctor: any, descriptors: ReturnType<typeof createPlaybackPropertyDescriptors>): any };
  l: { A(ctor: any, base: any): unknown };
  Sr: any;
  Be: any;
  b: any;
  Q: any;
  R: any;
  Fr: any;
  pe: any;
  bt: any;
  g: any;
  V: any;
  Ce: any;
  createReactiveValue: any;
  m: any;
  loadImage: any;
  f: any;
  dr: any;
  playbackOps: PlaybackControllerOps & typeof import("../playback/controller");
  kn: any;
  zr: any;
  requestElementFullscreen: (element: HTMLElement | null) => unknown;
  Mr: any;
  sumTimeRanges: any;
  Hr: any;
  Nr: any;
}
export interface BasePlayerLegacyActions {
  initSource: PlayerAction;
  handleError: PlayerAction;
  seek: PlayerAction;
}
export function createBasePlayerClass(base: any, t: any, deps: BasePlayerCompositionDependencies, legacy: BasePlayerLegacyActions, getWr: () => () => void, setupFeatures: (host: any) => void): any {
  const { a, l, Sr, Be, b, Q, R, Fr, pe, bt, g, V, Ce, createReactiveValue, m, loadImage, f, dr, playbackOps, kn, zr, requestElementFullscreen, Mr, sumTimeRanges, Hr, Nr } = deps;
  (0, l.A)(t, base);
  const n = t.prototype;
  return n.init = createPlayerInitialize(Sr, Be, b, Q, R, Fr, pe),
    n.listen = createPlayerListen(),
    n.destroy = createPlayerDestroy(),
    n.initSource = legacy.initSource,
    n.makeVideoElement = createPlayerMakeVideoElement(Q, bt, g, V, b, Ce, createReactiveValue, m, loadImage),
    n.handleError = legacy.handleError,
    n.handleClick = createPlayerHandleClick(),
    n.listenClicksOnMobile = createPlayerMobileClicks(b, V, f),
    n.trackWaiting = createPlayerTrackWaiting(playbackOps, b),
    n.makeControls = withPlayerControlsFeature(createPlayerMakeControls(dr, V, playbackOps), setupFeatures, !!b.U$?.has("p2p")),
    n.bindToControls = createPlayerBindToControls(b),
    n.bindSourceToUi = createPlayerBindSourceToUi(V, pe, kn, "Выкл.", label => Q.A.set(".cc", label)),
    n.deferSourceErrorUntilVideoBreak = createPlayerDeferredError(),
    n.makeSoundtracks = createPlayerMakeSoundtracks(zr, getWr, Q),
    n.bindNativeAudioToControls = createPlayerBindNativeAudioToControls(Q, zr, getWr),
    n.addSubtitles = createPlayerAddSubtitles(g, Q),
    n.updateQuality = createPlayerUpdateQuality(),
    n.play = createPlaybackPlay(playbackOps, b, requestElementFullscreen),
    n.pause = createPlaybackPause(playbackOps),
    n.playPause = createPlaybackPlayPause(playbackOps),
    n.pausePing = createPlaybackPausePing(playbackOps, V),
    n.toggleMute = createPlayerToggleMute(playbackOps),
    n.seek = legacy.seek,
    n.shift = createPlaybackShift(playbackOps),
    n.toLive = createPlaybackToLive(playbackOps),
    n.keysListener = createPlayerKeysListener(V, zr),
    n.hasNode = createPlayerHasNode(),
    n.makeProgressTracker = createPlayerMakeProgressTracker(Mr),
    n.trackPlayed = createPlayerTrackPlayed(sumTimeRanges),
    n.addMobileFriendlyProgress = createPlayerAddMobileFriendlyProgress(b, V),
    n.changeEpisode = createPlayerChangeEpisode(Hr, Q),
    n.recover = createPlayerRecover(V, Hr),
    n.renew = createPlayerRenew(),
    n.showRecommendations = createPlayerShowRecommendations(Nr),
    n.autoReplay = createPlayerAutoReplay(),
    n.stats = createPlayerStats(R, Hr),
    n.initStats = createPlayerInitStats(Hr),
    (0, a.A)(t, createPlaybackPropertyDescriptors(playbackOps, function (values: unknown, element: HTMLElement) { return (0, g.f)(values, element); }, function (min: number, max: number, value: number) { return (0, bt.Sv)(min, max, value); }));
}

/** Surface and configuration preparation; the caller retains its original content gate. */
export interface PlayerSurfaceOptions {
  container?: HTMLElement; aspectRatio?: unknown; minWidth?: unknown; mini?: unknown;
  text?: unknown; translations?: unknown; playlist?: any; qualityMinWidth?: unknown; qbw?: unknown; theme?: unknown;
}
export interface PlayerSurfaceHost {
  _finalizer: unknown; wrapper: HTMLElement; config: PlayerSurfaceOptions; preventClick?: boolean;
  changeEpisode(episode: unknown): unknown;
}
export interface PlayerSurfaceDependencies {
  Pe: new (container: HTMLElement | undefined, aspectRatio: unknown, minWidth: unknown, mini: unknown, finalizer: unknown) => { el: HTMLElement; showInitError(error: unknown, ready: unknown): unknown };
  ke: { h(text: unknown, translations: unknown): unknown };
  V: { Bb(options: PlayerSurfaceOptions, playlist: any): unknown; Ay: { copyFrom(options: PlayerSurfaceOptions): unknown; p2p: unknown } };
  Z: { X$(value: unknown): unknown }; Hr: (...args: any[]) => any;
  b: { lB: boolean };
  ge: { config?: unknown; opts?: unknown; o?: unknown }; m: { init: string };
  Ae: { EQ(theme: unknown): any };
}
export function preparePlayerSurface(n: PlayerSurfaceHost, e: PlayerSurfaceOptions, deps: PlayerSurfaceDependencies) {
  const {Pe, ke, V, Z, Hr, b, ge, m, Ae} = deps;
  const a = new Pe(e.container, e.aspectRatio, e.minWidth, e.mini, n._finalizer);
  n.wrapper = a.el;
  if (normalizeTheme(e.theme) === "ruclassic") n.wrapper.classList.add("vp-theme-ruclassic");
  (0, ke.h)(e.text, e.translations);
  n.config = e;
  const ready = (typeof e.playlist === 'string' ? fetch(e.playlist).then(function (response) { return response.json(); }) : Promise.resolve(e.playlist)).then(function (t) {
    if (t) { e.playlist = t; (0, V.Bb)(e, t); t.changeEpisode = function (episode: unknown) { return n.changeEpisode(episode); }; }
    V.Ay.copyFrom(e);
    (0, Z.X$)(Hr(Hr({}, e.qualityMinWidth), e.qbw));
    if (b.lB) n.preventClick = true;
    ge.config = V.Ay; ge.opts = e; ge.o = e;
    n.wrapper.classList.remove(m.init);
    return (0, Ae.EQ)(e.theme);
  });
  return {surface: a, ready};
}
