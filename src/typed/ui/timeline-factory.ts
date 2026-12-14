import {markPlaybackControl,playbackControlEnabled} from '../playback/control-features';
import type {ClassTools,DomTools,Styles,SliderConstructor,TimelineConstructor} from './playback-controls';
/** Preview during drag; commit one seek on release, even outside the rail. */
export function bindTimelinePointerSeek(host: {
  wrap: HTMLElement; isDragging: boolean; cancelSeek?:()=>void;
  updateTooltip(fraction: number, dragging: boolean): void;
  update(fraction: number): void; endDrag(): void;
  changeHandler(fraction: number): unknown;
}): () => void {
  const rail = host.wrap;
  let pointer: number | undefined;
  const fraction = (event: PointerEvent) => {
    const rect = rail.getBoundingClientRect();
    return rect.width > 0 ? Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)) : NaN;
  };
  const preview = (event: PointerEvent, dragging: boolean) => {
    const value = fraction(event);
    if (!Number.isFinite(value)) return;
    host.updateTooltip(value, dragging);
    if (dragging) host.update(value);
  };
  const finish = (event?: PointerEvent, commit = false) => {
    if (pointer === undefined || event && event.pointerId !== pointer) return;
    const id = pointer; pointer = undefined;
    host.endDrag();
    if (rail.hasPointerCapture?.(id)) rail.releasePointerCapture(id);
    if (commit && event) {
      const value = fraction(event);
      if (Number.isFinite(value)) host.changeHandler(value);
    }
  };
  host.cancelSeek=()=>finish();
  const down = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0 || pointer !== undefined || !Number.isFinite(fraction(event))) return;
    event.preventDefault(); event.stopPropagation();
    pointer = event.pointerId; host.isDragging = true;
    try { rail.setPointerCapture?.(pointer); } catch (_) { /* document release also handles lost capture */ }
    preview(event, true);
  };
  const move = (event: PointerEvent) => {
    if (pointer === undefined) { if (event.pointerType === 'mouse') preview(event, false); return; }
    if (event.pointerId === pointer) { event.stopPropagation(); preview(event, true); }
  };
  const up = (event: PointerEvent) => { if (event.pointerId === pointer) { event.stopPropagation(); finish(event, true); } };
  const cancel = (event: PointerEvent) => finish(event);
  const stop = (event: Event) => event.stopPropagation();
  rail.addEventListener('pointerdown', down); rail.addEventListener('pointermove', move);
  rail.addEventListener('lostpointercapture', cancel); rail.addEventListener('click', stop);
  rail.addEventListener('touchstart', stop); rail.addEventListener('touchend', stop);
  rail.ownerDocument.addEventListener('pointerup', up, true); rail.ownerDocument.addEventListener('pointercancel', cancel, true);
  return () => {
    finish(); delete host.cancelSeek; rail.removeEventListener('pointerdown', down); rail.removeEventListener('pointermove', move);
    rail.removeEventListener('lostpointercapture', cancel); rail.removeEventListener('click', stop);
    rail.removeEventListener('touchstart', stop); rail.removeEventListener('touchend', stop);
    rail.ownerDocument.removeEventListener('pointerup', up, true); rail.ownerDocument.removeEventListener('pointercancel', cancel, true);
  };
}

export function createTimelineClass(Yt: SliderConstructor, a: ClassTools, c: { A: (value: any) => any }, s: { A: (self: any, value: any) => any }, nn: () => boolean, V: { Ay: {preview: any}; GP: {skip: (section: any) => any} }, createReactiveValue: (value?: any) => any, b: { lB?: boolean; Fr?: boolean }, loadImage: (url: string, success: () => void, failure?: (() => void) | null) => any, sn: (index: number) => string, l: { A: (ctor: any, parent: any) => unknown }, g: DomTools, Ze: Styles, r: { A: (...args: any[]) => any }, Ye: () => (...args: any[]) => string, Zt: Styles, Ee: { A: Styles }, S: { nF: (fn: (...args: any[]) => any, delay: number) => any }, observeIntersectionOnce: (element: HTMLElement, callback: () => void) => any, rn: (...args: any[]) => any, bt: { PM: (...args: any[]) => number; Sv: (min: number,max: number,value: number) => number; E1: (value: number) => string }, formatPlaybackTime: (time: number) => string, seekPreviewOps: typeof import("./seek-preview"), an: string, on: string): TimelineConstructor {
  return function (this: any, e: any) { function t(this: any, e: any, n: any, r: any, i: any, o: any) { var a: any, u, l, f; if (u = this, l = t, f = [e, null, (value:number)=>{if(playbackControlEnabled(e.wrapper,"timeline"))n(value);}], l = (0, c.A)(l), (a = (0, s.A)(u, nn() ? Reflect.construct(l, f || [], (0, c.A)(u).constructor) : l.apply(u, f)))._sections = r || [], a._ruclassic = !!e.Play?.ruclassic, a.section$ = createReactiveValue(), a.section$.subscribe(function (e: any) { e && e.skip && a._duration - e.end < 2 && i("endedSoon"); }), a._playing$ = o, !V.Ay.preview.src)
        return (0, s.A)(a, a._noPreview()); var d = b.Fr ? null : function () { return a._noPreview(); }; a.loaded=[],a.loading=new Set(),a._imageCleanups=new Set();a._loadPreviewImage(sn(0),function(){a._sprite0Available=true;},d);return a; } (0, l.A)(t, e); var n = t.prototype; return n.makeHtml = function (this: any, e: any) { this._tipTime$ = createReactiveValue(), this._mark$ = createReactiveValue(), this.preview = (0, g.tT)("span", { class: Ze.thumbnail }); var t = (0, g.tT)("span", { class: Ze.text }, this._mark$.map(function (e: any) { return e && V.GP.skip(e) || ""; }), (0, g.tT)(g.If, { rx: this._mark$ }, (0, g.tT)("br")), this._tipTime$); this.tooltip = (0, g.tT)("span", { class: [Ze.tooltip, Ze.timeLine, (0, r.A)((0, r.A)((0, r.A)({}, Ze.light, e.Timeline.tipLight), Ze.aboveBar, e.Timeline.tipUp), Ze.mobile, b.Fr)], role: "tooltip" }, this.preview, t), this.overlay = (0, g.y4)(Ye()(Zt.seekOverlay, Ee.A.hidden, (0, r.A)((0, r.A)((0, r.A)((0, r.A)({}, Zt.transparent, e.Timeline.tipLight), Zt.aboveBar, e.Timeline.tipUp), Zt.down, e.Timeline.tipDown), Zt.mobile, b.Fr))), this.el = (0, g.y4)(Ye()(Zt.range, Zt.timeline, Ze.hasTip, (0, r.A)((0, r.A)((0, r.A)((0, r.A)((0, r.A)((0, r.A)({}, Zt.dropBgInherit, e.Timeline.dropBgInherit), Zt.drop, e.Timeline.drop), Zt.handy, e.Timeline.handy), Zt.aboveControls, e.Timeline.up), Zt.belowControls, e.Timeline.down), Zt.widerClickArea, e.Timeline.wide)), [this.tooltip, this.overlay, this.wrap = (0, g.y4)(Zt.wrap, [(0, g.y4)(Zt.rail), this.progress = (0, g.y4)(Zt.progress), this.tempProgress = (0, g.y4)(Ye()(Zt.progress, Ee.A.hidden)), this._section = (0, g.y4)(Zt.section)])]), markPlaybackControl(this.el,"timeline"), e.mount(e.Timeline, this.el), e.Timeline.short && !b.Fr && this.listenResize(e.wrapper); }, n.addEventHandlers = function (this: any) { if (typeof this.wrap.ownerDocument.defaultView?.PointerEvent === "function") this._removeSeekHandlers = bindTimelinePointerSeek(this); else rn(t, "addEventHandlers", this, 3)([]); }, n._loadPreviewImage = function(this:any,url:string,success:()=>void,failure?:()=>void){
      if(this._destroyed)return;
      let cancel:any,settled=false;const finish=(callback?:()=>void)=>{settled=true;this._imageCleanups.delete(cancel);if(!this._destroyed)callback?.();};
      cancel=loadImage(url,()=>finish(success),()=>finish(failure));if(!settled&&typeof cancel==='function')this._imageCleanups.add(cancel);
    }, n._noPreview = function (this: any) { this.tooltip.classList.add(Ze.noPreview); }, n.listenResize = function (this: any, e: any) { var t = this, n = (0, S.nF)(function () { if(!t._destroyed)t.el.classList.toggle(Zt.aboveControls, e.offsetWidth < 600); }, 300), r = observeIntersectionOnce(this.el, n); r || n(), addEventListener("resize", n), this._removeListeners = function () { null == r || r.disconnect(), removeEventListener("resize", n); n.cancel?.(); }; }, n.onHover = function (this: any, e: any, n: any) { rn(t, "onHover", this, 3)([e, n]); var r = this.getHoveredValue(e); this.isDragging && this.update(r), this.updateTooltip(r, this.isDragging); }, n.endDrag = function (this: any) { rn(t, "endDrag", this, 3)([]), this._hideMark(); }, n.updateTooltip = function (this: any, e: any, t: any) { this.updateTooltipPosition(e), this.updatePreview(e); var n = this._duration * e, r = (0, bt.PM)(n, V.Ay.preview.interval, this._duration); this._tipTime$.value = formatPlaybackTime(r), this._mark$.value = this._sections.find(function (e: any) { return r > e.start && r < e.end; }), this._updateMark(r, t); }, n.updateTooltipPosition = function (this: any, e: any) { if (!b.Fr) {
        var n = seekPreviewOps.tooltipBounds(this.tooltip.clientWidth, this.el.clientWidth, e, bt.Sv);
        this.tooltip.style.left = (0, bt.E1)(n);
    } }, n.updatePreview = function (this: any, e: any) { if (this._sprite0Available && this._duration) {
        var frameInfo = seekPreviewOps.previewFrame(this._duration, e, V.Ay.preview);
        this._frame = frameInfo.frame;
        var a = frameInfo.sprite;
        this.updateThumb(sn(a));
    } }, n.updateThumb = function (this: any, e: any) { var t = this, n = 'url("' + e + '")'; this.preview.style.backgroundImage = n, this.previewLoaded() || (this._noPreview(), this.loading.has(e) || (this.loading.add(e), this._loadPreviewImage(e, function () { t.loaded.push(n), t.previewLoaded(), t.loading.delete(e); }, function () { t.loading.delete(e); }))); }, n.previewLoaded = function (this: any) { var e = this.preview, t = e.style; if (this.loaded.includes(t.backgroundImage)) {
        this.tooltip.classList.remove(Ze.noPreview);
        var geometry = seekPreviewOps.thumbnailStyle(this._frame, V.Ay.preview, e.clientWidth, e.clientHeight);
        t.backgroundPositionX = geometry.x, t.backgroundPositionY = geometry.y;
        return t.backgroundSize = geometry.size, !0;
    } }, n._addDivs = function (this: any) { var e = this; this._marked || !(this._duration>0) || (this._marked = !0, this._sections.forEach(function (t: any) { e._addDiv(t.start), e._addDiv(t.end); })); }, n._addDiv = function (this: any, e: any) { var t = e / this._duration; if (t) {
        var n = (0, g.y4)(Zt.div);
        n.style.left = (0, bt.E1)(t), this.wrap.appendChild(n);
    } }, n._updateMark = function (this: any, e: any, t: any) { if (!b.Fr) {
        var n = this._mark$.value;
        if (n) {
            var r = this._section, i = this._time, o = this._duration, a = n.start / o, s = n.end / o, c = (t ? e : i) / o;
            r.style.left = (0, bt.E1)(a), r.style.width = (0, bt.E1)(s - a), r.style.background = c < a ? an : c > s ? on : "linear-gradient(to right, " + on + " " + (0, bt.E1)((c - a) / (s - a)) + ", " + an + " 0)";
        }
        else
            this._hideMark();
    } }, n._hideMark = function (this: any) { this._section.style.background = "transparent"; }, n.showOverlay = function (this: any) { (0, g.WU)(this.overlay), this.tooltip.classList.add(Ze.visible), (0, g.WU)(this.tempProgress), (0, g.jD)(this.progress); }, n.hideOverlay = function (this: any) { (0, g.jD)(this.overlay), this.tooltip.classList.remove(Ze.visible), (0, g.jD)(this.tempProgress), (0, g.WU)(this.progress); }, n.updateOverlay = function (this: any, e: any) { this.overlay.style.width = (0, bt.E1)(e), this.updateTooltip(e, !0), this.tempProgress.style.width = (0, bt.E1)(e); }, n.show = function (this: any) { (0, g.WU)(this.el); }, n.hide = function (this: any) { (0, g.jD)(this.el); }, n.destroy = function (this: any) { if(this._destroyed)return;this._destroyed=true;this._removeSeekHandlers?.();this.el.onmousedown=this.el.onmousemove=this.el.onmouseup=this.el.onmouseleave=null;this.isDragging=false;for(const cancel of this._imageCleanups??[])cancel();this._imageCleanups?.clear();this.loading?.clear();var e; null == (e = this._removeListeners) || e.call(this), this.section$.dispose(), this._mark$.dispose(), this._tipTime$.dispose(); }, (0, a.A)(t, [{ key: "time", set: function (this: any, e: any) { this._time = e, this.update(e / this._duration), (this._ruclassic || this._playing$.value) && (this.section$.value = this._sections.find((t: any) => t.start <= e && e < t.end - (this._ruclassic ? 0 : 2))); } }, { key: "duration", set: function (this: any, e: any) { this._duration = e, this.update(this._time / e), this._addDivs(); } }]); }(Yt);
}

