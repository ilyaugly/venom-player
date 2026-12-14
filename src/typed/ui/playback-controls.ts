import {updateQualityBadge} from './quality-badge';
/** Playback UI factories extracted from Venom Public API; legacy constructor behavior retained. */
export interface PlaybackLayout { mount(slot: unknown, element: HTMLElement): unknown; Remaining: any; Sound: any; Timeline: any; SettingsBtn: any; wrapper: HTMLElement; }
export interface TimeDisplay { update(duration: number, time: number): void; toggleTime(): void; }
export interface Slider { update(value: number): void; step(value: number): number; endDrag(): void; getHoveredValue(event: MouseEvent): number; }
export interface Timeline extends Slider { time: number; duration: number; show(): void; hide(): void; destroy(): void; updateOverlay(value: number): void; }
export type TimeDisplayConstructor = new (layout: PlaybackLayout, live: boolean, seek: (time: string | null) => unknown) => TimeDisplay;
export type SliderConstructor = new (layout: PlaybackLayout, parent: HTMLElement | null, change: (value: number) => unknown, vertical?: boolean) => Slider;
export type VolumeDisplayConstructor = new (layout: PlaybackLayout, toggle: () => unknown, change: (value: number) => unknown, wheel: (delta: number) => unknown, save?: boolean) => {update(muted: boolean, volume: number): void};
export type TimelineConstructor = new (layout: PlaybackLayout, change: (value: number) => unknown, sections: Array<{start: number; end: number; skip?: unknown}>, emit: (name: string) => unknown, playing: {value: boolean}) => Timeline;
export type QualityBadgeConstructor = new (layout: PlaybackLayout, onClick: () => unknown) => {setIcon(height: number): void};
export type Styles = Record<string, string>;
export type ClassTools = { A: (ctor: Function, ...descriptors: any[]) => any };
export type DomTools = { tT: (...args: any[]) => any; y4: (...args: any[]) => any; If: unknown; l_: (...args: any[]) => any; WU: (el: any) => any; jD: (el: any) => any; HC: (oldEl: any, newEl: any) => any; };
export function createTimeDisplayClass(a: ClassTools, Q: { A: any }, g: DomTools, ht: Styles, Ee: { A: Styles }, r: { A: (...args: any[]) => any }, formatPlaybackTime: (time: number) => string, timeDisplayOps: typeof import("./time-display"), qt: string): TimeDisplayConstructor {
  return function (this: any) { function e(this: any, e: any, t: any, n: any) { var i = this; this.ruclassic = !!e.Remaining.ruclassic, this.isCountdown = !t && Q.A.read(".isCountdown", !1), this.withTotal = !t && Q.A.read(".withTotal", !0), this.el = (0, g.tT)("span", { class: [ht.time, Ee.A.hideOnMini, (0, r.A)({}, ht.muted, e.Remaining.muted)], onclick: function () { i._smartClick ? (clearTimeout(i._smartClick), i._smartClick = null, n(prompt("Введите время", formatPlaybackTime(i.currentTime)))) : i._smartClick = setTimeout(function () { i._smartClick = null, (i.streamLiveMode ?? t) || i.toggleTime(); }, 200); } }), e.mount(e.Remaining, this.el); } var t = e.prototype; t.setStreamLiveMode = function (this: any, live: boolean) {
    if (this.streamLiveMode === live) return;
    this.streamLiveMode = live;
    this.isCountdown = !live && Q.A.read(".isCountdown", !1);
    this.withTotal = !live && Q.A.read(".withTotal", !0);
  }; return t.update = function (this: any, e: any, t: any) { if (this.ruclassic && !this.streamLiveMode) {
      const format=(value:number,padHours=false)=>{const seconds=Number.isFinite(value)?Math.max(0,Math.floor(value)):0;return String(Math.floor(seconds/3600)).padStart(padHours?2:1,"0")+":"+String(Math.floor(seconds%3600/60)).padStart(2,"0")+":"+String(seconds%60).padStart(2,"0");};
      this.duration=e;this.currentTime=t;
      const label=this.isCountdown?"-"+format(e-t):format(t)+(this.withTotal&&e?" / "+format(e,true):"");if(this.el.textContent!==label)this.el.textContent=label;return;
    } return timeDisplayOps.updateTime(this, e, t, formatPlaybackTime, qt); }, t.toggleTime = function (this: any) { return timeDisplayOps.toggleTime(this, function (e: any, t: any) { return Q.A.set(e, t); }); }, (0, a.A)(e); }();
}

export function createSliderClass(a: ClassTools, sliderOps: typeof import("./slider")): SliderConstructor {
  return function (this: any) { function e(this: any, e: any, t: any, n: any, r: any) { void 0 === r && (r = !1), this.changeHandler = n, this.isVertical = r, this.makeHtml(e, t), this.addEventHandlers(); } var t = e.prototype; return t.makeHtml = function (this: any, e: any, t: any) { this.el = document.createElement("div"), this.progress = document.createElement("div"); }, t.addEventHandlers = function (this: any) { var e = this, t = this.el; t.onmousedown = function (t: any) { return e.onHover(t, !0); }, t.onmousemove = function (t: any) { return e.onHover(t); }, t.onmouseup = t.onmouseleave = function () { return e.endDrag(); }; }, t.onHover = function (this: any, e: any, t: any) { return sliderOps.onHover(this, e, t); }, t.endDrag = function (this: any) { return sliderOps.endDrag(this); }, t.change = function (this: any, e: any, t: any) { return sliderOps.change(this, e, t); }, t.getHoveredValue = function (this: any, e: any) { return sliderOps.hoveredValue(this, e); }, t.step = function (e: any) { return sliderOps.step(e); }, t.update = function (this: any, e: any) { return sliderOps.update(this, e); }, (0, a.A)(e); }();
}

export {createVolumeSliderClass,createVolumeDisplayClass} from './volume-factory';
export {createTimelineClass,bindTimelinePointerSeek} from './timeline-factory';

export function createQualityBadgeClass(a: ClassTools, g: DomTools, it: Styles, Ee: { A: Styles }, Ae: { Kk: Record<string, any> }, $e: unknown, ke: { Q: Record<string, string> }): QualityBadgeConstructor {
  return function (this: any) { function e(this: any, e: any, t: any) { var n = (0, g.tT)("button", { class: [it.button, it.icon, e.SettingsBtn.ruclassic ? "vp-ruclassic-settings-button" : Ee.A.hideOnMini], onClick: t }, Ae.Kk.settings, (0, g.tT)($e, { position: e.SettingsBtn.tip || "top" }, ke.Q.settings), this.label = (0, g.tT)("span", null)); e.mount(e.SettingsBtn, n), this._badge = e.SettingsBtn.badge; } return e.prototype.setIcon = function (this: any, e: 4000 | 1080 | 720) { updateQualityBadge.call(this,e,g,it); }, (0, a.A)(e); }();
}
