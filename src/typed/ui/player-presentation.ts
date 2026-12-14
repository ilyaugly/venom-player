import {createRadialItem,createRadialMenuClass,createContextMenuItem} from './context-menu-factory';
import {createUINotify,createUIShowAction} from './notification-factory';
import {createSharePanelClass,createShareTargets} from './share-factory';
import {registerNotificationLifecycle} from './browser-lifecycle';
import {createContextMenuLifecycle} from './context-menu-lifecycle';
import {createRadialMenuLifecycle} from './radial-lifecycle';
import {readTechnicalInfo} from './technical-info';
/** Recovered player presentation and local progress components. */
export type UIConstructor<T = unknown> = new (...args: any[]) => T;
export interface RadialMenu { el: HTMLElement; readonly hidden: boolean; makeQuality(options: unknown): void; updateQuality(value: number, index: number): void; updateRate(rate: number): void; hide(): void; show(event: MouseEvent): void; }
export interface SharePanel { el: HTMLElement; makeButton(layout: unknown): void; hide(): boolean; toggle(): void; }
export interface ProgressTracker { getResumeTime(): number; getCurrentTime(): number; update(time: number, duration: number, seeked?: boolean): void; flush(): void; clear(): void; }
type ClassTools = { A: (ctor: Function, ...descriptors: any[]) => any };

export {createRadialItem,createRadialMenuClass,createContextMenuItem} from './context-menu-factory';

export {createSharePanelClass,createShareTargets} from './share-factory';

/** Reactive media visibility and loading contracts shared by the UI controller. */
export interface UiEventSubscription {
  on(event: string, callback: () => void): UiEventSubscription;
}
export interface UiPlayingHost {
  player: UiEventSubscription;
  playing$: { value: boolean; subscribe(callback: (playing: boolean) => unknown): unknown };
  skipPauseEvent?: boolean;
  wrapper: Pick<HTMLElement, 'classList'>;
}
export function createUISubscribeToPlaying(): (this: UiPlayingHost) => void {
  return function (this: UiPlayingHost) { var e = this; this.player.on("playing", function () { e.playing$.value = !0; }), this.player.on("pause", function () { e.skipPauseEvent ? e.skipPauseEvent = !1 : e.playing$.value = !1; }), this.playing$.subscribe(function (t: boolean) { return e.wrapper.classList.toggle("player-paused", !t); }); };
}

export function createUIBuild2(createReactiveValue: any, g: any, lt: any, r: any, ht: any, it: any, Ae: any, $e: any, ke: any, b: any, Nt: any, Ht: any, Se: any): (this: any, ...args: any[]) => any {
  return function (this: any, e: any, t: any, n: any, i: any, o: any) { var a, s = this, c = this.layout, u = this._final, l = u.use = createReactiveValue(!0); (function (this: any, e: any, t: any, n: any, i: any) { e.PlayBig && e.mount(e.PlayBig, (0, g.tT)(g.If, { rx: n }, (0, g.tT)("div", { class: lt.playWrapper }, (0, g.tT)("div", { class: (0, r.A)((0, r.A)((0, r.A)({}, ht.up, e.PlayBig.up), ht["center-left"], e.PlayBig.left), ht.center, e.PlayBig.center) }, (0, g.tT)("button", { onClick: t, class: [it.button, it.iconMD, (0, r.A)((0, r.A)({}, it.bgFillCircle, e.PlayBig.bg), it.iconStart, e.PlayBig.left)] }, i.map((0, g.BG)(Ae.Kk.pauseBig, Ae.Kk.playBig)), (0, g.tT)($e, { position: "right", pre: !0 }, i.map(function (this: any, e: any) { return e ? ke.Q.pause : ke.Q.play; }))))))); })(c, u.cb(function (this: any) { return s.player.playPause("button click"); }), l, this.playing$), this.makeAutoNext(e), registerNotificationLifecycle(this,Nt,Ht,!!b.Fr,!b.lB&&!!c.ActionNotifier,l), this.loading.hide(), this.badNews = new Se(c, t, this.player), this.errorsBeforeBadNews.forEach(function (this: any, e: any) { return s.badNews.add(e); }), this.errorsBeforeBadNews.length && this.badNews.show(), b.lB ? this.makeRadialMenu(n, i) : c.ContextMenu && this.makeContextMenu(o); };
}

export interface UiPlaybackError { code?: string | number; message?: string; }
export interface UiErrorHost {
  badNews?: { add(message: UiPlaybackError): { show(): unknown } };
  errorsBeforeBadNews: UiPlaybackError[];
}
export function createUIError(): (this: UiErrorHost, error: UiPlaybackError | null | undefined) => void {
  return function (this: UiErrorHost, e: UiPlaybackError | null | undefined) { e && (this.badNews ? this.badNews.add(e).show() : this.errorsBeforeBadNews.push(e)); };
}

export {createUINotify,createUIShowAction} from './notification-factory';
export type {UiNotificationHost,UiNotificationRenderer,UiActionHost} from './notification-factory';

/** DOM state contract shared by the UI controller and theme selectors. */
export const playerUiActivityClasses = { active: 'user-active', loading: 'loading' } as const;
export interface PlayerUiActivityHost {
  wrapper: Pick<HTMLElement, 'classList'> & Partial<Pick<HTMLElement, 'querySelector'>>;
  _activeTimer?: ReturnType<typeof setTimeout>;
  /** Set by hide(); unset until the first hide (legacy timestamp comparison). */
  _lastActivityEnd: number;
  _final: { cb(callback: () => void): () => void };
  modals: { visible: boolean };
  radialMenu?: { hide(): unknown };
  temporaryShow(): void;
  hide(): void;
}
export interface PlayerUiActivityPlatform { lB: boolean; Fr: boolean; }
export interface PlayerUiActivitySettings { Ay: { delayControlsTimeout: number }; }

export function createUITemporaryShow(b: PlayerUiActivityPlatform, Pr: string, V: PlayerUiActivitySettings): (this: PlayerUiActivityHost) => void {
  return function (this: PlayerUiActivityHost) { var e = this; b.lB && Date.now() - this._lastActivityEnd < 500 || (this.wrapper.classList.add(Pr), clearTimeout(this._activeTimer), this._activeTimer = setTimeout(this._final.cb(function (this: any) { if (e.modals.visible || e.wrapper.querySelector?.(".playlist-group.is-open"))
        return e.temporaryShow(); e.hide(); }), V.Ay.delayControlsTimeout)); };
}

export function createUIHide(Pr: string): (this: PlayerUiActivityHost) => void {
  return function (this: PlayerUiActivityHost) { var e; clearTimeout(this._activeTimer), this._lastActivityEnd = Date.now(), this.wrapper.classList.remove(Pr), null == (e = this.radialMenu) || e.hide(); };
}

export interface UiLoadingIndicator { show(): unknown; hide(): unknown; }
export interface UiLoadingHost<Layout> {
  player: UiEventSubscription;
  wrapper: Pick<HTMLElement, 'classList'>;
  layout: Layout;
  loading?: UiLoadingIndicator;
  notify(message: string): unknown;
}
export interface UiConnectionStatus { sv: string; xE?: string; }
export function createUIMakeLoading<Layout>(Ve: new (layout: Layout) => UiLoadingIndicator, Cr: string, b: UiConnectionStatus): (this: UiLoadingHost<Layout>) => void {
  return function (this: UiLoadingHost<Layout>) { var e = this, t = new Ve(this.layout), n = function () { e.wrapper.classList.remove(Cr), t.hide(); }; this.player.on("waiting", function () { e.wrapper.classList.add(Cr), t.show(), /slow|[23]g/i.test(b.sv) && e.notify(b.sv + " " + (b.xE || "")); }).on("playing", n).on("canplay", n).on("seeked", n), this.loading = t; };
}

export function createUIMakeContextMenu(Mt: any): (this: any, ...args: any[]) => any {
  return function (this: any, e: any) {
    this.contextMenu=createContextMenuLifecycle(this,Mt,e,()=>readTechnicalInfo(this.player));
  };
}

export {createUIMakeAutoNext} from '../playlist/auto-next';

export function createUIMakeRadialMenu(wt:any,V:any,reactive:any): (this:any,...args:any[])=>any {
  return function(this:any,options:any={},live:boolean=false){this.radialMenu=createRadialMenuLifecycle(this,wt,options,V.Ay.rewind,live,reactive);};
}

export function createProgressTrackerClass(V: any, c: any, s: any, jr: () => boolean, q: any, Q: any, l: any, bt: any, a: ClassTools, X: any): UIConstructor<ProgressTracker> {
  const position = (value: unknown): number | undefined => typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.floor(value) : undefined;
  return function (this: any, e: any) {
    function t(this: any, id: any, initial: any, interval: any, disabled: any, ignoreUrl: any, seedCurrent?: boolean) {
      const base = (0, c.A)(t), self = (0, s.A)(this, jr() ? Reflect.construct(base, ['pt'], (0, c.A)(this).constructor) : base.apply(this, ['pt']));
      self.doNotSaveProgress = !!disabled || id === undefined || id === null || id === '';
      self.id = id; self.key = 'vp.' + id;
      const urlTime = position(+q.U$.get(V.Ay.timeSearchParamName));
      const stored = seedCurrent || self.doNotSaveProgress ? 0 : position(Q.A.read(self.key, 0)) ?? 0;
      self.last = seedCurrent ? position(initial) ?? 0 : (!ignoreUrl && urlTime) || position(initial) || stored;
      self.resumeTime = !seedCurrent && !self.doNotSaveProgress && !(!ignoreUrl && urlTime) && !(position(initial) || 0) ? stored : 0;
      self.lastEmit = self.lastSaved = self.lastSeek = self.last;
      self.interval = interval ?? V.Ay.triggerProgress; self.dirty = false; self.observed = false;
      return self;
    }
    (0, l.A)(t, e); const n = t.prototype;
    n.getCurrentTime = function (this: any) { return this.last; };
    n.getResumeTime = function (this: any) { return this.resumeTime; };
    n.flush = function (this: any) {
      if (!this.doNotSaveProgress && this.dirty) {
        Q.A.set(this.key, this.last); this.lastSaved = this.last; this.dirty = false;
      }
    };
    n.update = function (this: any, time: number, duration: number, seeked = false) {
      const value = position(time);
      if (value === undefined || !Number.isFinite(duration) || duration <= 0 || time > duration + 1) return;
      // Do not overwrite a restored bookmark with an initial unloaded/zero media clock.
      if (!seeked && !this.observed && value === 0 && this.last > 0) return;
      this.observed = true;
      const delta = Math.abs(value - this.last);
      if (!delta) return;
      this.last = value; this.dirty = true;
      // Persistence is independent of analytics and remains active after a seek.
      if (delta > 4 || Math.abs(value - this.lastSaved) >= (V.Ay.saveProgress || 5)) this.flush();
      if (delta > 4) { this.lastSeek = value; return; }
      Q.A.totalTime += delta;
      if (Math.abs(value - this.lastSeek) >= 60 && Math.abs(value - this.lastEmit) > this.interval) {
        this.lastEmit = value; this.emit('progress');
        const percent = time / duration * 100;
        this.emit('relativeProgress', (0, bt.q7)(percent, 25)); this.emit('relativeProgress', (0, bt.q7)(percent, 33));
      }
    };
    n.clear = function (this: any) {
      if (!this.doNotSaveProgress) Q.A.remove(this.key);
      this.last = this.lastSaved = this.lastEmit = this.lastSeek = 0; this.dirty = false; this.observed = false;
    };
    (0, a.A)(t); return t as unknown as UIConstructor<ProgressTracker>;
  }(X.EU);
}

export function createRecommendationsClass(a: ClassTools, g: any, Br: any, r: any, b: any, zn: any): UIConstructor {
  return (0, a.A)(function (this: any, e: any, t: any, n: any) { var i = function (this: any, e: any) { return function (this: any, t: any) { t.preventDefault(), n(e); }; }, o = (0, g.tT)("div", { class: [Br.recommendations, (0, r.A)({}, Br.tv, b.lB)] }, (0, g.tT)("div", { class: Br.inner }, t.map(function (this: any, e: any) { var t = e.id, n = e.name, r = e.poster, o = e.genre; return (0, g.tT)("div", { class: Br.item }, (0, g.tT)("a", { href: "#", class: Br.thumbnail, onClick: i(t) }, (0, g.tT)("div", { class: Br.thumb, style: { backgroundImage: "url(" + r + ")" } })), (0, g.tT)("a", { href: "#", class: Br.title, onClick: i(t) }, n), (0, g.tT)("div", { class: Br.genre }, o.map(function (this: any, e: any) { return e.name; }).slice(0, 2).join(", "))); })), zn(function (this: any) { return (0, g.jD)(o); })); e.appendChild(o); });
}

/** stateless UI primitives. */
type UIElementRenderer = { tT: (tag: unknown, props: Record<string, unknown> | null, ...children: unknown[]) => unknown };
export function createCloseControl(g: UIElementRenderer, at: unknown, it: { close: string }, tt: string) {
  return function (e: { onClick: unknown }) { var t = e.onClick; return (0, g.tT)(at, { class: it.close, onClick: t }, tt); };
}

export function createOutlinedFieldLabel(g: UIElementRenderer, Ar: Record<string, string>) {
  return function (e: { outlined?: boolean; children: unknown }) { var t = e.outlined, n = e.children; return [(0, g.tT)("div", { class: Ar.label }, n), t && (0, g.tT)("fieldset", { "aria-hidden": "true", class: Ar.notchedOutline }, (0, g.tT)("legend", { class: Ar.notchedOutlineLegend }, (0, g.tT)("span", null, n)))]; };
}

/** remaining independent lifecycle and presentation methods. */
export interface PlayerCommunication { readonly time: number; requestReport: (() => void) | null; copyUrl(withTime: boolean, callback?: () => void): void }
export interface PlaybackTimeLabelVideo { currentTime: number; played?: TimeRanges }
export function createPlaybackTimeLabel(formatPlaybackTime: (seconds: number, preserveFalsy?: boolean) => string | number, sumTimeRanges: (ranges: TimeRanges) => number, Q: { A: { totalTime?: number } }): (video: PlaybackTimeLabelVideo) => string {
  return function (this: unknown, e: PlaybackTimeLabelVideo) { var t = e.played ? " /played " + formatPlaybackTime(sumTimeRanges(e.played), !0) : "", n = Q.A.totalTime, r = n ? " /total " + formatPlaybackTime(n) : ""; return e.currentTime + t + r; };
}

export function createCommunicationClass(copyTextToClipboard: any, J: any, q: any, V: any, ke: any, a: any): UIConstructor<PlayerCommunication> {
  return function (this: any) { function e(this: any, e: any, t: any) { this.ui = e, this._getTime = t, this.requestReport = null; } return e.prototype.copyUrl = function (this: any, e: any, t: any) { var n: any = this; copyTextToClipboard(e ? (0, J.Y9)((0, q.bt)(), V.Ay.timeSearchParamName, this.time) : (0, q.bt)(), function (this: any) { n.ui.notify(ke.Q.copied), null == t || t(); }); }, (0, a.A)(e, [{ key: "time", get: function (this: any) { return Math.floor(this._getTime()); } }]); }();
}

export function createTooltipRenderer(g: any, Ye: any, Ze: any, r: any, Ee: any, b: any, Ae: any, We: any): (props: any) => HTMLElement {
  return function (this: any, e: any) { return (0, g.tT)("span", { class: Ye()(Ze.tooltip, Ze[e.position], (0, r.A)((0, r.A)((0, r.A)((0, r.A)({}, Ee.A.hidden, b.lB), Ze.pre, e.pre), Ze.light, Ae.Mc.simple), Ze.sizeSm, Ae.Mc.simple)) }, (0, g.tT)("span", We({ class: Ze.text }, e.textProps), e.children)); };
}

export function createIconButtonRenderer(et: any, ot: any, g: any, We: any, it: any): (props: any) => HTMLButtonElement {
  return function (this: any, e: any) { var t: any = e.class, n: any = e.onClick, r: any = e.children, i: any = (0, et.A)(e, ot); return (0, g.tT)("button", We({ class: [it.button, it.icon, t], onClick: n }, i), r); };
}

export function createUIMakeBugReport(xr: any): (this: any, ...args: any[]) => any {
  return function (this: any, e: any) { e && (this.bugReport = new xr(this, e), this.modals.add(this.bugReport)); };
}

/** complete UI controller; original access-state renderer remains supplied by its caller. */
export interface PlayerUIController { readonly hidden: boolean; wrapper: HTMLElement; layout: unknown; player: unknown; notify(message: unknown): void; hide(): void; temporaryShow(): void; }
export function createUIControllerClass(Ne: any, ze: any, b: any, createReactiveValue: any, createUISubscribeToPlaying: typeof import("./player-presentation").createUISubscribeToPlaying, createUIBuild2: any, g: any, lt: any, r: any, ht: any, it: any, Ae: any, $e: any, ke: any, Nt: any, Ht: any, Se: any, createUIError: typeof import("./player-presentation").createUIError, createUINotify: typeof import("./player-presentation").createUINotify, br: any, createUIShowAction: typeof import("./player-presentation").createUIShowAction, createUITemporaryShow: typeof import("./player-presentation").createUITemporaryShow, Pr: string, V: PlayerUiActivitySettings, createUIHide: typeof import("./player-presentation").createUIHide, createUIMakeLoading: typeof import("./player-presentation").createUIMakeLoading, Ve: any, Cr: string, createUIMakeBugReport: any, xr: any, createUIMakeContextMenu: any, Mt: any, createUIMakeAutoNext: any, vr: any, createUIMakeRadialMenu: any, wt: any, a: any, makeBlockedPanel: any, getActiveClass: () => string): UIConstructor<PlayerUIController> {
  return function (this: any) { function e(this: any, e: any, t: any, n: any, r: any) { var i: any = this; this._final = r, this.errorsBeforeBadNews = [], this.modals = new Ne, this.wrapper = e, this.player = t, this.layout = new ze.P(e, n.layout), r.use = function (this: any) { return i.layout.destroy(); }, this.layout.onError = r.cb(function (this: any, e: any) { i.notify(e); }), this.makeLoading(), b.Fr || (e.onmousemove = r.cb(function (this: any) { i.temporaryShow(); })), this.playing$ = r.use = createReactiveValue(!t.videoElement.paused), this._subscribeToPlaying(); } e.makeBlockedPanel = makeBlockedPanel; var t: any = e.prototype; return t._subscribeToPlaying = createUISubscribeToPlaying(), t.build2 = createUIBuild2(createReactiveValue, g, lt, r, ht, it, Ae, $e, ke, b, Nt, Ht, Se), t.error = createUIError(), t.notify = createUINotify(g, br), t.showAction = createUIShowAction(), t.temporaryShow = createUITemporaryShow(b, Pr, V), t.hide = createUIHide(Pr), t.makeLoading = createUIMakeLoading(Ve, Cr, b), t.makeBugReport = createUIMakeBugReport(xr), t.makeContextMenu = createUIMakeContextMenu(Mt), t.makeAutoNext = createUIMakeAutoNext(b, g, vr, ke, Ae), t.makeRadialMenu = createUIMakeRadialMenu(wt, V, createReactiveValue), (0, a.A)(e, [{ key: "hidden", get: function (this: any) { return this.playing$.value && !this.wrapper.classList.contains(getActiveClass()); } }]); }();
}


export function createLoadingArtwork(g: any, He: any) {
  return { spinner: "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"40\" height=\"40\" viewBox=\"0 0 50 50\"><path d=\"M25.251 6.461c-10.318 0-18.683 8.365-18.683 18.683h4.068c0-8.071 6.543-14.615 14.615-14.615z\"><animateTransform attributeName=\"transform\" attributeType=\"xml\" dur=\"0.6s\" from=\"0 25 25\" repeatCount=\"indefinite\" to=\"360 25 25\" type=\"rotate\"/></path></svg>", triangle: [(0, g.tT)("div", { class: He.circle + " " + He.circle1 }), (0, g.tT)("div", { class: He.circle + " " + He.circle2 }), (0, g.tT)("div", { class: He.circle + " " + He.circle3 })], blobs: [(0, g.tT)("div", { class: He.blob }), (0, g.tT)("div", { class: He.blob })] };
}

/** existing report dialog, without changing its submission or data collection. */
export interface BugReportDialog { show(): void; hide(): boolean; showAndFill(player: unknown, episode?: {season?: number; episode?: number}): void; }
export function createBugReportDialogClass(g: any, Lt: any, Ee: any, ke: any, zn: any, Ar: any, r: any, it: any, createOutlinedFieldLabel: any, b: any, _e: any, H: any, de: any, yr: any, a: any, q: any, kr: any, V: any, R: any, we: any): UIConstructor<BugReportDialog> {
var xr: any = function (this: any) { function e(this: any, e: any, t: any) { var n: any = this; this._data = {}, this.url = t, this.ui = e; var i: any = e.layout.BugReport.outlined; this.el = e.layout.BugReport = (0, g.tT)("div", { class: [Lt.menu, Lt.bug, Lt.center, Ee.A.hidden], onClick: function (this: any, e: any) { e.target == n.el && n.hide(); } }, (0, g.tT)("div", { class: Lt.inner }, (0, g.tT)("div", { class: Lt.header }, (0, g.tT)("span", { class: Lt.text }, ke.Q.report), zn(function (this: any) { return n.hide(); }, Lt.close)), (0, g.tT)("div", { class: Lt.body }, (0, g.tT)("form", { onSubmit: function (this: any, e: any) { return n.send(e); }, noValidate: !0 }, (0, g.tT)("div", { class: Ar.control }, (0, g.tT)("div", { class: [Ar.control, (0, r.A)({}, Ar.outlined, i)] }, (0, g.tT)("input", { type: "email", required: !0, class: Ar.input, onInput: Er, ref: function (this: any, e: any) { return n.email = e; } }), (0, g.tT)(Or, { outlined: i }, ke.Q.email)), (0, g.tT)("p", { class: Ar.errorText, ref: function (this: any, e: any) { return n.error = e; } })), (0, g.tT)("div", { class: [Ar.control, (0, r.A)({}, Ar.outlined, i)] }, (0, g.tT)("textarea", { rows: 3, class: Ar.input, onInput: Er, ref: function (this: any, e: any) { return n.message = e; } }), (0, g.tT)(Or, { outlined: i }, ke.Q.describeProblem)), (0, g.tT)("div", { class: Ar.control }, (0, g.tT)("button", { class: [it.button, it.block, it.primary], type: "submit" }, ke.Q.submit)))))); } var t: any = e.prototype; return t.show = function (this: any) { var e: any; null == (e = this.beforeShow) || e.call(this), (0, g.WU)(this.el), this.email.focus(); }, t.hide = function (this: any) { return (0, g.SU)(this.el, !0); }, t.showAndFill = function (this: any, e: any, t: any) { var n: any = void 0 === t ? {} : t, r: any = n.season, i: any = n.episode; this.show(), this.fillFrom(e, r, i); }, t.send = function (this: any, e: any) { var t: any = this; e.preventDefault(); var n: any = this.email; if (n.checkValidity && !n.checkValidity())
        return this.error.textContent = ke && ke.Q && ke.Q.invalidEmail || "Введите корректный адрес электронной почты.", n.parentElement.classList.add(Ar.error), void n.focus(); var r: any = new FormData; r.append("email", n.value), r.append("message", this.message.value), r.append("data", JSON.stringify(this.data)), fetch(this.url, { mode: "no-cors", method: "POST", body: r }).then(function (this: any) { t.ui.notify(ke.Q.sent), t.message.value = "", t.message.parentElement.classList.remove(Ar.filled); }), this.hide(); }, t.fillFrom = function (this: any, e: any, t: any, n: any) { var r: any, i: any, o: any, a: any = this._data, s: any = e.videoElement, c: any = s.src, u: any = s.error; u && (a.mediaErr = u.code + ": " + u.message), a.sourceErr = e.ui.badNews.errors; var l: any = null == (r = e.source.hls) ? void 0 : r.bandwidthEstimate, f: any = l ? " bwe " + Tr(l / 8 / 1e3) + " kB/s" : "", d: any = b.xE ? " " + b.xE : ""; Object.assign(a, { src: e.source.type + " " + (null == (i = e.cp) ? void 0 : i.settings.currentQuality), time: _e(e.videoElement), episode: null == n ? null : t + ":" + n, waiting: e.waitings + " buf: " + Tr(e.preBuffer) + f + " " + b.sv + d, droppedFrames: H(e.videoElement), theme: e.theme.name }), de || (a.src += " " + c), Object.assign(a, null == (o = e.source.p2p) ? void 0 : o.info), (0, yr.Z)(a.loaded), (0, yr.Z)(a); }, (0, a.A)(e, [{ key: "data", get: function (this: any) { var e: any = (0, q.bt)(), t: any = location.href; return function (this: any, e: any) { for (var t: any = 1; t < arguments.length; t++) {
                var n: any = null != arguments[t] ? arguments[t] : {};
                t % 2 ? kr(Object(n), !0).forEach(function (this: any, t: any) { (0, r.A)(e, t, n[t]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : kr(Object(n)).forEach(function (this: any, t: any) { Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t)!); });
            // @ts-expect-error Legacy spread reads extra operands through arguments.
            } return e; }({ v: V.rE + "  sid: " + R.dZ, top: e == t ? void 0 : e, url: t, os: navigator.platform, ua: b.ua, can: we() + "", imps: (window as any).__imps }, this._data); } }]); }(), Tr: any = function (this: any, e: any) { return e ? e.toFixed(2) : 0; }, Or: any = createOutlinedFieldLabel(g, Ar);
    function Er(this: any, e: any) { var t: any = e.target, n: any = t.value, r: any = t.parentNode.classList; r.remove(Ar.error), r.toggle(Ar.filled, n); }
return xr;
}

/** existing download dialog presentation; all URL actions and metadata
 * resolution remain delegated to the original host callbacks. */
export interface DownloadDialog { onConfirmed?: () => unknown; startLoad(onError: (message: string) => unknown, audioLabels: Record<string,string>): unknown; }
export function createDownloadDialogClass(a: any, g: any, r: any, o: any, it: any, Ze: any, Ae: any, $e: any, ke: any, vn: any, Y: any, bn: any, _n: (url: any, newWindow?: boolean) => unknown): new (layout: any, url: string, onAction: () => unknown, confirm: (...args: any[]) => unknown) => DownloadDialog {
  return function (this: any) : any { function e(this: any, e: any, t: any, n: any, i: any) : any { var o: any, a: any = this; this._url = t, this._confirm = i; var s: any = null == (o = e.Download) ? void 0 : o.tip; e.mount(e.Download, (0, g.tT)("button", { class: [it.button, it.icon, (0, r.A)({}, Ze.hasTip, s)], onClick: function (this: any) : any { return a._action(n); } }, Ae.Kk.download, s && (0, g.tT)($e, { position: s }, ke.Q.download))); } var t: any = e.prototype; return t._action = function (this: any, e: any) : any { e(), this.onConfirmed ? this._confirm(ke.Q.download, ke.Q.downloadConfirm, this.onConfirmed) : _n(this._url, !0); }, t.startLoad = function (this: any, e: any, t: any) : any { try {
        var n: any = this;
        return function (this: any, e: any, r: any) : any { try {
            var i: any = (u = new URL(n._url), l = u.searchParams, (f = l.get("m")) ? (a = (0, Y.vn)(f), s = function (this: any, e: any) : any { var r: any = "_", i: any = new bn((0, o.A)(e.v.keys()), r, function (this: any, e: any) : any { l.set("video", e); }, function (this: any, t: any) : any { return t == r ? ke.Q.quality : e.v.get(t); }), a: any = new Map, s: any = (0, o.A)(e.a).filter(function (this: any, e: any, n: any) : any { var r: any = t[n] || e; return a.set(e, r), "delete" != r; }), c: any = new bn(s, r, function (this: any, e: any) : any { l.set("audio", e); }, function (this: any, e: any) : any { return e == r ? ke.Q.sound : a.get(e); }), f: any = (0, g.tT)("div", { class: [vn.list, vn.mh40] }, i.el, c.el); n._confirm(ke.Q.download, f, function (this: any) : any { _n(u); }); }, c ? s ? s(a) : a : (a && a.then || (a = Promise.resolve(a)), s ? a.then(s) : a)) : _n(u));
        }
        catch (e: any) {
            return r(e);
        } var a: any, s: any, c: any, u: any, l: any, f: any; return i && i.then ? i.then(void 0, r) : i; }(0, function (this: any, t: any) : any { e(ke.Q.download + " " + t); });
    }
    catch (e: any) {
        return Promise.reject(e);
    } }, (0, a.A)(e); }();
}

/** context-local composition of ordinary player UI controls.
 * Style factories remain lazy and are installed in the original sequence.
 * Legacy DOM/class helpers are injected at the boundary; no module-level state. */
export interface ControlUiDependencies {
  modules: { tooltipAnchor: unknown; tooltip: unknown; iconRenderer: unknown; buttons: unknown; surface: unknown; time: unknown; radial: unknown; numeric: any; contextItems: unknown; panels: unknown; tap: unknown; notifier: unknown; live: unknown; slider: unknown };
  defaultGetter: (module: any) => any;
  installStyle: typeof import('../themes/theme-loader').installSingletonStyle;
  h: any; g: any; r: any; Ee: any; b: any; Ae: any; We: any; Q: any; V: any;
  a: any; c: any; s: any; l: any; u: any; S: any; ke: any;
  createReactiveValue: (value?: any) => any;
  formatPlaybackTime: (time: number) => string;
  timeDisplayOps: typeof import('./time-display');
  sliderOps: typeof import('./slider');
  volumeDisplayOps: typeof import('./volume-display');
  createCachedReflectProbe: typeof import('../api/public-api').createCachedReflectProbe;
  createTooltipRenderer: typeof import('./player-presentation').createTooltipRenderer;
  createIconButtonRenderer: typeof import('./player-presentation').createIconButtonRenderer;
  createCloseControl: typeof import('./player-presentation').createCloseControl;
  createRadialItem: typeof import('./player-presentation').createRadialItem;
  createRadialMenuClass: typeof import('./player-presentation').createRadialMenuClass;
  createContextMenuItem: typeof import('./player-presentation').createContextMenuItem;
  createContextMenuClass: typeof import('./playlist-controls').createContextMenuClass;
  createTapAnimationClass: typeof import('./modal-controls').createTapAnimationClass;
  createActionNotifierClass: typeof import('./season-controls').createActionNotifierClass;
  createTimeDisplayClass: typeof import('./playback-controls').createTimeDisplayClass;
  createLiveIndicatorClass: typeof import('./season-controls').createLiveIndicatorClass;
  createSliderClass: typeof import('./playback-controls').createSliderClass;
  createVolumeSliderClass: typeof import('./playback-controls').createVolumeSliderClass;
  createVolumeDisplayClass: typeof import('./playback-controls').createVolumeDisplayClass;
}
export interface ControlUi {
  tooltipAnchor: any; tooltipStyles: Record<string, string>; closeIcon: string;
  buttonStyles: Record<string, string>; surfaceStyles: Record<string, string>;
  timeStyles: Record<string, string>; numericHelpers: any; panelStyles: Record<string, string>;
  sliderStyles: Record<string, string>;
  Tooltip: ReturnType<ControlUiDependencies['createTooltipRenderer']>;
  IconButton: ReturnType<ControlUiDependencies['createIconButtonRenderer']>;
  CloseButton: ReturnType<ControlUiDependencies['createCloseControl']>;
  RadialMenu: ReturnType<ControlUiDependencies['createRadialMenuClass']>;
  ContextMenu: ReturnType<ControlUiDependencies['createContextMenuClass']>;
  TapAnimation: ReturnType<ControlUiDependencies['createTapAnimationClass']>;
  ActionNotifier: ReturnType<ControlUiDependencies['createActionNotifierClass']>;
  TimeDisplay: ReturnType<ControlUiDependencies['createTimeDisplayClass']>;
  LiveIndicator: ReturnType<ControlUiDependencies['createLiveIndicatorClass']>;
  Slider: ReturnType<ControlUiDependencies['createSliderClass']>;
  VolumeDisplay: ReturnType<ControlUiDependencies['createVolumeDisplayClass']>;
}
export function createControlUi(deps: ControlUiDependencies): ControlUi {
  const {modules, defaultGetter, installStyle, h, g, r, Ee, b, Ae, We, Q, V, a, c, s, l, u, S, ke, createReactiveValue, formatPlaybackTime, timeDisplayOps, sliderOps, volumeDisplayOps, createCachedReflectProbe,
    createTooltipRenderer, createIconButtonRenderer, createCloseControl, createRadialItem, createRadialMenuClass, createContextMenuItem, createContextMenuClass, createTapAnimationClass, createActionNotifierClass, createTimeDisplayClass, createLiveIndicatorClass, createSliderClass, createVolumeSliderClass, createVolumeDisplayClass} = deps;
  const tooltipAnchor = defaultGetter(modules.tooltipAnchor);
  const tooltipStyles = installStyle(h, defaultGetter(modules.tooltip));
  const Tooltip = createTooltipRenderer(g, tooltipAnchor, tooltipStyles, r, Ee, b, Ae, function (this: any) { return We.apply(this, arguments); });
  const iconRenderer = modules.iconRenderer;
  const closeIcon = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path d=\"M23.7 13.5c.3-.3.3-.9 0-1.2s-.9-.3-1.2 0L18 16.8l-4.5-4.5c-.3-.3-.9-.3-1.2 0s-.3.9 0 1.2l4.5 4.5-4.5 4.5c-.3.3-.3.9 0 1.2s.9.3 1.2 0l4.5-4.5 4.5 4.5c.3.3.9.3 1.2 0s.3-.9 0-1.2L19.2 18z\"/></svg>";
  const buttonStyles = installStyle(h, defaultGetter(modules.buttons));
  const IconButton = createIconButtonRenderer(iconRenderer, ["class", "onClick", "children"], g, function (this: any) { return We.apply(this, arguments); }, buttonStyles);
  // The recovered generic style loader's string dictionary does not model individual CSS module keys.
  const CloseButton = createCloseControl(g, IconButton, buttonStyles as Record<"close", string>, closeIcon);
  const surfaceStyles = installStyle(h, defaultGetter(modules.surface));
  const timeStyles = installStyle(h, defaultGetter(modules.time));
  const radialStyles = installStyle(h, defaultGetter(modules.radial));
  const radialItem = createRadialItem(g, radialStyles, r, buttonStyles);
  const numericHelpers = modules.numeric;
  const RadialMenu = createRadialMenuClass(g, radialStyles, Ee, buttonStyles, Ae, radialItem, b, [.5, 1, 2], {480: "SD", 720: "HD", 1080: "FHD", 4e3: "4K"}, Q, r, V, numericHelpers, "px", Math.abs, 9, parseInt, Math.sign, a);
  const contextItemStyles = installStyle(h, defaultGetter(modules.contextItems));
  const panelStyles = installStyle(h, defaultGetter(modules.panels));
  const contextItem = createContextMenuItem(g, contextItemStyles as Record<"item", string>);
  const ContextMenu = createContextMenuClass(a, g, b, panelStyles, contextItemStyles, Ee, contextItem, ke, V, action=>CloseButton({onClick:action}) as HTMLElement);
  const tapStyles = installStyle(h, defaultGetter(modules.tap));
  const TapAnimation = createTapAnimationClass(a.A, g.tT, g.gS, tapStyles);
  const notifierStyles = installStyle(h, defaultGetter(modules.notifier));
  const ActionNotifier = createActionNotifierClass(a, g, r, notifierStyles, S, Ae, createReactiveValue);
  const TimeDisplay = createTimeDisplayClass(a, Q, g, timeStyles, Ee, r, formatPlaybackTime, timeDisplayOps, "&nbsp;".repeat(10));
  const liveStyles = installStyle(h, defaultGetter(modules.live));
  const LiveIndicator = createLiveIndicatorClass(a, g, liveStyles, buttonStyles, ke);
  const Slider = createSliderClass(a, sliderOps);
  const sliderStyles = installStyle(h, defaultGetter(modules.slider));
  const reflectProbe = createCachedReflectProbe();
  const VolumeSlider = createVolumeSliderClass(Slider, a, c, s, function () { return reflectProbe(); }, l, u, g, sliderStyles, r, Ee, b);
  const VolumeDisplay = createVolumeDisplayClass(a, S, g, sliderStyles, buttonStyles, Tooltip, Ae, VolumeSlider, volumeDisplayOps, Q, ke);
  return {tooltipAnchor, tooltipStyles, Tooltip, closeIcon, buttonStyles, IconButton, CloseButton, surfaceStyles, timeStyles, numericHelpers, RadialMenu, panelStyles, ContextMenu, TapAnimation, ActionNotifier, TimeDisplay, LiveIndicator, Slider, sliderStyles, VolumeDisplay};
}

/** context-local composition of settings, dialogs and control panels.
 * Preserve constructor identity, CSS install ordering and existing legacy semantics. */
export interface PanelUiDependencies {
  modules: { submenu: unknown; autoNext: unknown; notify: unknown; reportHelper: any; report: unknown };
  defaultGetter: (module: any) => any;
  installStyle: typeof import('../themes/theme-loader').installSingletonStyle;
  trackMenuOps: typeof import('./track-menu');
  settingsMenuOps: typeof import('./settings-menu');
  legacyHelpers: Pick<typeof import('../api/public-api'), 'legacyOwnKeys' | 'legacySpread' | 'createCachedReflectProbe'>;
  g: any; Lt: any; Ee: any; ke: any; zn: any; V: any; a: any; at: any; $e: any; Ae: any; r: any; b: any; it: any; q: any; h: any; createReactiveValue: any; Q: any; st: any; o: any; Z: any; c: any; s: any; l: any; bn: any; u: any; Vt: any; Xt: any; ln: any; createPlaylistController: any; f: any; Sn: any; ht: any; tn: any; kn: any; yn: any; En: any; fn: any; cn: any; un: any; R: any;
  createAboutPanelClass: typeof import('./player-controls').createAboutPanelClass;
  createShareTargets: typeof import('./player-presentation').createShareTargets;
  createSharePanelClass: typeof import('./player-presentation').createSharePanelClass;
  createFoldMenuClass: typeof import('./settings-panel').createFoldMenuClass;
  createFoldMenuContent: typeof import('./playlist-controls').createFoldMenuContent;
  createMessageDialogClass: typeof import('./modal-controls').createMessageDialogClass;
  createQualityBadgeClass: typeof import('./playback-controls').createQualityBadgeClass;
  createSettingsPanelClass: typeof import('./settings-panel').createSettingsPanelClass;
  createAudioSettingsClass: typeof import('./player-controls').createAudioSettingsClass;
  createControlPanelClass: typeof import('./player-controls').createControlPanelClass;
}
export interface PanelUi {
  AboutPanel: ReturnType<PanelUiDependencies['createAboutPanelClass']>;
  SharePanel: ReturnType<PanelUiDependencies['createSharePanelClass']>;
  MessageDialog: ReturnType<PanelUiDependencies['createMessageDialogClass']>['Dialog'];
  confirmationContent: ReturnType<PanelUiDependencies['createMessageDialogClass']>['confirmationContent'];
  SettingsPanel: ReturnType<PanelUiDependencies['createSettingsPanelClass']>;
  AudioSettings: ReturnType<PanelUiDependencies['createAudioSettingsClass']>;
  ControlPanel: ReturnType<PanelUiDependencies['createControlPanelClass']>;
  submenuStyles: Record<string, string>; autoNextStyles: Record<string, string>;
  notifyStyles: Record<string, string>; reportHelper: any; reportStyles: Record<string, string>;
}
export function createPanelUi(deps: PanelUiDependencies): PanelUi {
  const {g, Lt, Ee, ke, zn, V, a, at, $e, Ae, r, b, it, q, h, createReactiveValue, Q, st, o, Z, c, s, l, bn, u, Vt, Xt, ln, createPlaylistController, f, Sn, ht, tn, kn, yn, En, fn, cn, un, R, createAboutPanelClass, createShareTargets, createSharePanelClass, createFoldMenuClass, createFoldMenuContent, createMessageDialogClass, createQualityBadgeClass, createSettingsPanelClass, createAudioSettingsClass, createControlPanelClass, defaultGetter, installStyle, trackMenuOps, settingsMenuOps, legacyHelpers, modules} = deps;
  const AboutPanel = createAboutPanelClass(g, Lt, Ee, ke, zn, V, a);
  const shareTargets = createShareTargets();
  const SharePanel = createSharePanelClass(shareTargets, g, at, Ee, $e, ke, Ae, Lt, r, b, it, q, a);
  // Initialize the pure renderer before the constructor captures it.
  const foldMenuContent = createFoldMenuContent(g, Lt, it, Ee, r);
  const FoldMenu = createFoldMenuClass(a, g, foldMenuContent, at, it, Lt);
  const messageDialog = createMessageDialogClass(a.A, g.tT, g.WU, g.SU, zn, Lt, Ee.A, it, ke.Q);
  const MessageDialog = messageDialog.Dialog, confirmationContent = messageDialog.confirmationContent;
  const qualityBadge = createQualityBadgeClass(a, g, it, Ee, Ae, $e, ke);
  const submenuStyles = installStyle(h, defaultGetter(modules.submenu));
  function ownKeys(value: any, enumerableOnly: any) { return legacyHelpers.legacyOwnKeys(value, enumerableOnly); }
  function spread(value: any) { return legacyHelpers.legacySpread(value, arguments, ownKeys, r); }
  const SettingsPanel = createSettingsPanelClass(a, createReactiveValue, Q, g, submenuStyles, Ee, r, b, ke, st, V, Ae, spread, o, trackMenuOps, settingsMenuOps, Z, qualityBadge);
  const reflectProbe = legacyHelpers.createCachedReflectProbe();
  const AudioSettings = createAudioSettingsClass(c, s, function () { return reflectProbe(); }, l, Q, bn, g, u, a, SettingsPanel);
  const ControlPanel = createControlPanelClass(Vt, Xt, ln, createPlaylistController, f, Sn, g, ht, at, Ae, $e, ke, tn, FoldMenu, b, SharePanel, kn, yn, AboutPanel, AudioSettings, SettingsPanel, MessageDialog, En, fn, cn, un, R, Q, it, r, Ee, a,createReactiveValue);
  const autoNextStyles = installStyle(h, defaultGetter(modules.autoNext));
  const notifyStyles = installStyle(h, defaultGetter(modules.notify));
  const reportHelper = modules.reportHelper;
  const reportStyles = installStyle(h, defaultGetter(modules.report));
  return {AboutPanel, SharePanel, MessageDialog, confirmationContent, SettingsPanel, AudioSettings, ControlPanel, submenuStyles, autoNextStyles, notifyStyles, reportHelper, reportStyles};
}

/** independent loading, timeline and progress composition. */
interface UiStyleDependencies {
  h: any;
  styleModule: unknown;
  defaultGetter: (module: any) => any;
  installStyle: typeof import('../themes/theme-loader').installSingletonStyle;
}
export interface LoadingUiDependencies extends UiStyleDependencies {
  a: ClassTools; g: any; r: any;
  createLoadingArtwork: typeof createLoadingArtwork;
  createLoadingIndicatorClass: typeof import('./modal-controls').createLoadingIndicatorClass;
}
export function createLoadingUi(deps: LoadingUiDependencies): ReturnType<LoadingUiDependencies['createLoadingIndicatorClass']> {
  const {a, g, r, h, styleModule, defaultGetter, installStyle, createLoadingArtwork, createLoadingIndicatorClass} = deps;
  const styles = installStyle(h, defaultGetter(styleModule));
  const artwork = createLoadingArtwork(g, styles);
  return createLoadingIndicatorClass(a.A, g.tT, r.A, g.WU, g.jD, styles, artwork);
}
type TimelineFactory = typeof import('./playback-controls').createTimelineClass;
type TimelineArgs = Parameters<TimelineFactory>;
export interface TimelineUiDependencies {
  Yt: TimelineArgs[0]; a: TimelineArgs[1]; c: TimelineArgs[2]; s: TimelineArgs[3];
  V: TimelineArgs[5]; createReactiveValue: TimelineArgs[6]; b: TimelineArgs[7]; loadImage: TimelineArgs[8];
  l: TimelineArgs[10]; g: TimelineArgs[11]; Ze: TimelineArgs[12]; r: TimelineArgs[13]; Ye: TimelineArgs[14];
  Zt: TimelineArgs[15]; Ee: TimelineArgs[16]; S: TimelineArgs[17]; observeIntersectionOnce: TimelineArgs[18];
  u: { A: (...args: any[]) => any }; bt: TimelineArgs[20]; formatPlaybackTime: TimelineArgs[21];
  seekPreviewOps: TimelineArgs[22];
  legacyHelpers: Pick<typeof import('../api/public-api'), 'createCachedReflectProbe' | 'createLegacySuperAccess'>;
  createTimelineClass: TimelineFactory;
  createBufferDisplayClass: typeof import('./player-controls').createBufferDisplayClass;
  createCornerImageClass: typeof import('./player-controls').createCornerImageClass;
}
export function createTimelineUi(deps: TimelineUiDependencies) {
  const {Yt, a, c, s, V, createReactiveValue, b, loadImage, l, g, Ze, r, Ye, Zt, Ee, S, observeIntersectionOnce, u, bt, formatPlaybackTime, seekPreviewOps, legacyHelpers, createTimelineClass, createBufferDisplayClass, createCornerImageClass} = deps;
  const probe = legacyHelpers.createCachedReflectProbe();
  const superAccess = legacyHelpers.createLegacySuperAccess(c.A, u.A);
  function spriteUrl(index: number) { return seekPreviewOps.spriteUrl(index, V.Ay.preview); }
  const Timeline = createTimelineClass(Yt, a, c, s, function () { return probe(); }, V, createReactiveValue, b, loadImage, spriteUrl, l, g, Ze, r, Ye, Zt, Ee, S, observeIntersectionOnce, superAccess, bt, formatPlaybackTime, seekPreviewOps, 'var(--vp-background-color-slider-rail)', 'var(--vp-color-primary)');
  const BufferDisplay = createBufferDisplayClass(a, g, Zt, seekPreviewOps);
  const CornerImage = createCornerImageClass(a, g, loadImage, S);
  return {Timeline, BufferDisplay, CornerImage};
}
export interface ProgressUiDependencies extends UiStyleDependencies {
  V: any; c: any; s: any; q: any; Q: any; l: any; bt: any; a: ClassTools; X: any; g: any; r: any; b: any; zn: any;
  createCachedReflectProbe: typeof import('../api/public-api').createCachedReflectProbe;
  createProgressTrackerClass: typeof createProgressTrackerClass;
  createRecommendationsClass: typeof createRecommendationsClass;
}
export function createProgressUi(deps: ProgressUiDependencies) {
  const {V, c, s, q, Q, l, bt, a, X, g, r, b, zn, h, styleModule, defaultGetter, installStyle, createCachedReflectProbe, createProgressTrackerClass, createRecommendationsClass} = deps;
  const probe = createCachedReflectProbe();
  const ProgressTracker = createProgressTrackerClass(V, c, s, function () { return probe(); }, q, Q, l, bt, a, X);
  const styles = installStyle(h, defaultGetter(styleModule));
  const Recommendations = createRecommendationsClass(a, g, styles, r, b, zn);
  return {ProgressTracker, Recommendations};
}

/** compose browser UI with the original constructor and style order.
 * SDK lookup and user actions stay injected and are never invoked by this factory. */
type FullscreenArgs = Parameters<typeof import('./player-controls').createFullscreenButtonClass>;
type DropdownArgs = Parameters<typeof import('./playlist-controls').createDropdownClass>;
type DownloadArgs = Parameters<typeof createDownloadDialogClass>;
type CastArgs = Parameters<typeof import('./browser-controls').createChromecastControl>;
type PipArgs = Parameters<typeof import('./player-controls').createPictureInPictureClass>;
export interface BrowserUiDependencies extends UiStyleDependencies {
  createReactiveValue: CastArgs[1]; getFullscreenElement: FullscreenArgs[1];
  g: DropdownArgs[1] & CastArgs[2]; it: DropdownArgs[8] & CastArgs[4]; Ae: DropdownArgs[7];
  $e: FullscreenArgs[5]; ke: DropdownArgs[6]; b: DropdownArgs[3] & CastArgs[0];
  notifyFullscreen: FullscreenArgs[8]; subscribeFullscreenChange: FullscreenArgs[9];
  exitDocumentFullscreen: FullscreenArgs[10]; requestElementFullscreen: FullscreenArgs[11];
  V: FullscreenArgs[12]; a: FullscreenArgs[13] & DropdownArgs[0]; r: DropdownArgs[2];
  Ee: DropdownArgs[5]; spread: DropdownArgs[9]; o: DownloadArgs[3]; Ze: DownloadArgs[5];
  Y: DownloadArgs[10]; download: DownloadArgs[12]; at: CastArgs[3]; R: CastArgs[5]; getCast: CastArgs[6]; f: PipArgs[6];
  createFullscreenButtonClass: typeof import('./player-controls').createFullscreenButtonClass;
  createDropdownClass: typeof import('./playlist-controls').createDropdownClass;
  createDownloadDialogClass: typeof createDownloadDialogClass;
  createChromecastControl: typeof import('./browser-controls').createChromecastControl;
  createPictureInPictureClass: typeof import('./player-controls').createPictureInPictureClass;
}
export interface BrowserUi {
  Fullscreen: ReturnType<BrowserUiDependencies['createFullscreenButtonClass']>;
  dropdownStyles: Record<string, string>;
  Dropdown: ReturnType<BrowserUiDependencies['createDropdownClass']>;
  Download: ReturnType<BrowserUiDependencies['createDownloadDialogClass']>;
  Chromecast: ReturnType<BrowserUiDependencies['createChromecastControl']>;
  PictureInPicture: ReturnType<BrowserUiDependencies['createPictureInPictureClass']>;
}
export function createBrowserUi(deps: BrowserUiDependencies): BrowserUi {
  const {createReactiveValue, getFullscreenElement, g, it, Ae, $e, ke, b, notifyFullscreen, subscribeFullscreenChange, exitDocumentFullscreen, requestElementFullscreen, V, a, r, Ee, spread, o, Ze, Y, download, at, R, getCast, f, h, styleModule, defaultGetter, installStyle, createFullscreenButtonClass, createDropdownClass, createDownloadDialogClass, createChromecastControl, createPictureInPictureClass} = deps;
  const Fullscreen = createFullscreenButtonClass(createReactiveValue, getFullscreenElement, g, it, Ae, $e, ke, b, notifyFullscreen, subscribeFullscreenChange, exitDocumentFullscreen, requestElementFullscreen, V, a);
  const dropdownStyles = installStyle(h, defaultGetter(styleModule));
  const Dropdown = createDropdownClass(a, g, r, b, dropdownStyles, Ee, ke, Ae, it, spread);
  const Download = createDownloadDialogClass(a, g, r, o, it, Ze, Ae, $e, ke, dropdownStyles, Y, Dropdown, download);
  const Chromecast = createChromecastControl(b, createReactiveValue, g, at, it, R, getCast);
  const PictureInPicture = createPictureInPictureClass(createReactiveValue, g, at, Ae, $e, ke, f, a);
  return {Fullscreen, dropdownStyles, Dropdown, Download, Chromecast, PictureInPicture};
}

type PlaylistUiDependencies = import("./playlist-controls").PlaylistUiDependencies;

/** Assemble the playback UI in its original dependency order, once per player context.
 * UI factories stay independent; transport, advertising and blocked-panel callbacks stay outside this composition. */
export interface PlayerUiAssemblyDependencies {
  controlModules: ControlUiDependencies["modules"];
  defaultGetter: ControlUiDependencies["defaultGetter"];
  installStyle: ControlUiDependencies["installStyle"];
  h: ControlUiDependencies["h"];
  g: ControlUiDependencies["g"];
  r: ControlUiDependencies["r"];
  Ee: ControlUiDependencies["Ee"];
  b: ControlUiDependencies["b"];
  Ae: ControlUiDependencies["Ae"];
  We: ControlUiDependencies["We"];
  Q: ControlUiDependencies["Q"];
  V: ControlUiDependencies["V"];
  a: ControlUiDependencies["a"];
  c: ControlUiDependencies["c"];
  s: ControlUiDependencies["s"];
  l: ControlUiDependencies["l"];
  u: ControlUiDependencies["u"];
  S: ControlUiDependencies["S"];
  ke: ControlUiDependencies["ke"];
  createReactiveValue: ControlUiDependencies["createReactiveValue"];
  formatPlaybackTime: ControlUiDependencies["formatPlaybackTime"];
  timeDisplayOps: ControlUiDependencies["timeDisplayOps"];
  sliderOps: ControlUiDependencies["sliderOps"];
  volumeDisplayOps: ControlUiDependencies["volumeDisplayOps"];
  createCachedReflectProbe: ControlUiDependencies["createCachedReflectProbe"];
  createContextMenuClass: ControlUiDependencies["createContextMenuClass"];
  createTapAnimationClass: ControlUiDependencies["createTapAnimationClass"];
  createActionNotifierClass: ControlUiDependencies["createActionNotifierClass"];
  createTimeDisplayClass: ControlUiDependencies["createTimeDisplayClass"];
  createLiveIndicatorClass: ControlUiDependencies["createLiveIndicatorClass"];
  createSliderClass: ControlUiDependencies["createSliderClass"];
  createVolumeSliderClass: ControlUiDependencies["createVolumeSliderClass"];
  createVolumeDisplayClass: ControlUiDependencies["createVolumeDisplayClass"];
  loadImage: TimelineUiDependencies["loadImage"];
  observeIntersectionOnce: TimelineUiDependencies["observeIntersectionOnce"];
  seekPreviewOps: TimelineUiDependencies["seekPreviewOps"];
  legacyHelpers: TimelineUiDependencies["legacyHelpers"] & PanelUiDependencies["legacyHelpers"];
  createTimelineClass: TimelineUiDependencies["createTimelineClass"];
  createBufferDisplayClass: TimelineUiDependencies["createBufferDisplayClass"];
  createCornerImageClass: TimelineUiDependencies["createCornerImageClass"];
  getFullscreenElement: BrowserUiDependencies["getFullscreenElement"];
  notifyFullscreen: BrowserUiDependencies["notifyFullscreen"];
  subscribeFullscreenChange: BrowserUiDependencies["subscribeFullscreenChange"];
  exitDocumentFullscreen: BrowserUiDependencies["exitDocumentFullscreen"];
  requestElementFullscreen: BrowserUiDependencies["requestElementFullscreen"];
  spread: BrowserUiDependencies["spread"];
  o: BrowserUiDependencies["o"];
  Y: BrowserUiDependencies["Y"];
  download: BrowserUiDependencies["download"];
  R: BrowserUiDependencies["R"];
  getCast: BrowserUiDependencies["getCast"];
  f: BrowserUiDependencies["f"];
  browserStyle: BrowserUiDependencies["styleModule"];
  createFullscreenButtonClass: BrowserUiDependencies["createFullscreenButtonClass"];
  createDropdownClass: BrowserUiDependencies["createDropdownClass"];
  createChromecastControl: BrowserUiDependencies["createChromecastControl"];
  createPictureInPictureClass: BrowserUiDependencies["createPictureInPictureClass"];
  createModel: PlaylistUiDependencies["createModel"];
  probe: PlaylistUiDependencies["probe"];
  createSeasonSliderClass: PlaylistUiDependencies["createSeasonSliderClass"];
  createSeasonListClass: PlaylistUiDependencies["createSeasonListClass"];
  createSeasonDropdownClass: PlaylistUiDependencies["createSeasonDropdownClass"];
  installSliderStyles: PlaylistUiDependencies["installSliderStyles"];
  installListStyles: PlaylistUiDependencies["installListStyles"];
  q: PanelUiDependencies["q"];
  Z: PanelUiDependencies["Z"];
  createAboutPanelClass: PanelUiDependencies["createAboutPanelClass"];
  createFoldMenuClass: PanelUiDependencies["createFoldMenuClass"];
  createFoldMenuContent: PanelUiDependencies["createFoldMenuContent"];
  createMessageDialogClass: PanelUiDependencies["createMessageDialogClass"];
  createQualityBadgeClass: PanelUiDependencies["createQualityBadgeClass"];
  createSettingsPanelClass: PanelUiDependencies["createSettingsPanelClass"];
  createAudioSettingsClass: PanelUiDependencies["createAudioSettingsClass"];
  createControlPanelClass: PanelUiDependencies["createControlPanelClass"];
  trackMenuOps: PanelUiDependencies["trackMenuOps"];
  settingsMenuOps: PanelUiDependencies["settingsMenuOps"];
  panelModules: PanelUiDependencies["modules"];
  createPlaylistUi: typeof import("./playlist-controls").createPlaylistUi;
}
export interface PlayerUiAssemblyFactories {
  controls: typeof createControlUi;
  timeline: typeof createTimelineUi;
  browser: typeof createBrowserUi;
  panels: typeof createPanelUi;
}
export function assemblePlayerUi(deps: PlayerUiAssemblyDependencies, factories: PlayerUiAssemblyFactories = {
  controls: createControlUi, timeline: createTimelineUi, browser: createBrowserUi, panels: createPanelUi
}) {
  const controls = factories.controls({
    modules: deps.controlModules,
    defaultGetter: deps.defaultGetter,
    installStyle: deps.installStyle,
    h: deps.h,
    g: deps.g,
    r: deps.r,
    Ee: deps.Ee,
    b: deps.b,
    Ae: deps.Ae,
    We: deps.We,
    Q: deps.Q,
    V: deps.V,
    a: deps.a,
    c: deps.c,
    s: deps.s,
    l: deps.l,
    u: deps.u,
    S: deps.S,
    ke: deps.ke,
    createReactiveValue: deps.createReactiveValue,
    formatPlaybackTime: deps.formatPlaybackTime,
    timeDisplayOps: deps.timeDisplayOps,
    sliderOps: deps.sliderOps,
    volumeDisplayOps: deps.volumeDisplayOps,
    createCachedReflectProbe: deps.createCachedReflectProbe,
    createTooltipRenderer: createTooltipRenderer,
    createIconButtonRenderer: createIconButtonRenderer,
    createCloseControl: createCloseControl,
    createRadialItem: createRadialItem,
    createRadialMenuClass: createRadialMenuClass,
    createContextMenuItem: createContextMenuItem,
    createContextMenuClass: deps.createContextMenuClass,
    createTapAnimationClass: deps.createTapAnimationClass,
    createActionNotifierClass: deps.createActionNotifierClass,
    createTimeDisplayClass: deps.createTimeDisplayClass,
    createLiveIndicatorClass: deps.createLiveIndicatorClass,
    createSliderClass: deps.createSliderClass,
    createVolumeSliderClass: deps.createVolumeSliderClass,
    createVolumeDisplayClass: deps.createVolumeDisplayClass
  });
  const timeline = factories.timeline({
    Yt: controls.Slider,
    a: deps.a,
    c: deps.c,
    s: deps.s,
    V: deps.V,
    createReactiveValue: deps.createReactiveValue,
    b: deps.b,
    loadImage: deps.loadImage,
    l: deps.l,
    g: deps.g,
    Ze: controls.tooltipStyles,
    r: deps.r,
    Ye: controls.tooltipAnchor,
    Zt: controls.sliderStyles,
    Ee: deps.Ee,
    S: deps.S,
    observeIntersectionOnce: deps.observeIntersectionOnce,
    u: deps.u,
    bt: controls.numericHelpers,
    formatPlaybackTime: deps.formatPlaybackTime,
    seekPreviewOps: deps.seekPreviewOps,
    legacyHelpers: deps.legacyHelpers,
    createTimelineClass: deps.createTimelineClass,
    createBufferDisplayClass: deps.createBufferDisplayClass,
    createCornerImageClass: deps.createCornerImageClass
  });
  const browser = factories.browser({
    createReactiveValue: deps.createReactiveValue,
    getFullscreenElement: deps.getFullscreenElement,
    g: deps.g,
    it: controls.buttonStyles as BrowserUiDependencies["it"],
    Ae: deps.Ae,
    $e: controls.Tooltip,
    ke: deps.ke,
    b: deps.b,
    notifyFullscreen: deps.notifyFullscreen,
    subscribeFullscreenChange: deps.subscribeFullscreenChange,
    exitDocumentFullscreen: deps.exitDocumentFullscreen,
    requestElementFullscreen: deps.requestElementFullscreen,
    V: deps.V,
    a: deps.a,
    r: deps.r,
    Ee: deps.Ee,
    spread: deps.spread,
    o: deps.o,
    Ze: controls.tooltipStyles,
    Y: deps.Y,
    download: deps.download,
    at: controls.IconButton,
    R: deps.R,
    getCast: deps.getCast,
    f: deps.f,
    h: deps.h,
    styleModule: deps.browserStyle,
    defaultGetter: deps.defaultGetter,
    installStyle: deps.installStyle,
    createFullscreenButtonClass: deps.createFullscreenButtonClass,
    createDropdownClass: deps.createDropdownClass,
    createDownloadDialogClass: createDownloadDialogClass,
    createChromecastControl: deps.createChromecastControl,
    createPictureInPictureClass: deps.createPictureInPictureClass
  });
  const playlist = deps.createPlaylistUi({
    createModel: deps.createModel,
    a: deps.a,
    g: deps.g,
    r: deps.r,
    c: deps.c,
    s: deps.s,
    l: deps.l,
    o: deps.o,
    probe: deps.probe,
    createSeasonSliderClass: deps.createSeasonSliderClass,
    createSeasonListClass: deps.createSeasonListClass,
    createSeasonDropdownClass: deps.createSeasonDropdownClass,
    installSliderStyles: deps.installSliderStyles,
    installListStyles: deps.installListStyles,
    Ee: deps.Ee,
    Ye: controls.tooltipAnchor,
    it: controls.buttonStyles,
    S: deps.S,
    ke: deps.ke,
    observeIntersectionOnce: deps.observeIntersectionOnce,
    Lt: controls.panelStyles,
    tt: controls.closeIcon,
    b: deps.b,
    bn: browser.Dropdown,
    vn: browser.dropdownStyles,
    at: controls.IconButton,
    $e: controls.Tooltip,
    Ze: controls.tooltipStyles,
    Ae: deps.Ae,
    loadImage: deps.loadImage
  });
  const panels = factories.panels({
    g: deps.g,
    Lt: controls.panelStyles,
    Ee: deps.Ee,
    ke: deps.ke,
    zn: playlist.closeButton,
    V: deps.V,
    a: deps.a,
    at: controls.IconButton,
    $e: controls.Tooltip,
    Ae: deps.Ae,
    r: deps.r,
    b: deps.b,
    it: controls.buttonStyles,
    q: deps.q,
    h: deps.h,
    createReactiveValue: deps.createReactiveValue,
    Q: deps.Q,
    st: controls.CloseButton,
    o: deps.o,
    Z: deps.Z,
    c: deps.c,
    s: deps.s,
    l: deps.l,
    bn: browser.Dropdown,
    u: deps.u,
    Vt: controls.TimeDisplay,
    Xt: controls.LiveIndicator,
    ln: timeline.CornerImage,
    createPlaylistController: playlist.controller,
    f: deps.f,
    Sn: playlist.navigationButton,
    ht: controls.timeStyles,
    tn: controls.VolumeDisplay,
    kn: browser.Chromecast,
    yn: browser.Download,
    En: browser.PictureInPicture,
    fn: browser.Fullscreen,
    cn: timeline.Timeline,
    un: timeline.BufferDisplay,
    R: deps.R,
    createAboutPanelClass: deps.createAboutPanelClass,
    createShareTargets: createShareTargets,
    createSharePanelClass: createSharePanelClass,
    createFoldMenuClass: deps.createFoldMenuClass,
    createFoldMenuContent: deps.createFoldMenuContent,
    createMessageDialogClass: deps.createMessageDialogClass,
    createQualityBadgeClass: deps.createQualityBadgeClass,
    createSettingsPanelClass: deps.createSettingsPanelClass,
    createAudioSettingsClass: deps.createAudioSettingsClass,
    createControlPanelClass: deps.createControlPanelClass,
    defaultGetter: deps.defaultGetter,
    installStyle: deps.installStyle,
    trackMenuOps: deps.trackMenuOps,
    settingsMenuOps: deps.settingsMenuOps,
    legacyHelpers: deps.legacyHelpers,
    modules: deps.panelModules
  });
  return {controls, timeline, browser, playlist, panels};
}
