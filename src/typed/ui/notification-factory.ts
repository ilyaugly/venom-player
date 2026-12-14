import {browserControlEnabled} from '../browser/control-features';
import type {ActionNotifierConstructor} from './season-controls';
type ClassHelper = (ctor: Function, descriptors?: (PropertyDescriptor & { key: PropertyKey })[]) => unknown;
type Styles = Record<string, string>;
type Render = (tag: string | ((props: any) => HTMLElement), props: Record<string, unknown> | null, ...children: unknown[]) => HTMLElement;
type ElementAction = (element: HTMLElement) => unknown;
type ClassTools = { A: (ctor: Function, descriptors?: any[]) => any };
type PropertyTools = { A: (object: Record<string, unknown>, key: string, value: unknown) => any };
type Timing = { sg: (callback: (...args: any[]) => unknown, delay: number) => any };
type DomTools = { tT: (tag: unknown, props: Record<string, unknown> | null, ...children: unknown[]) => any; eU: (element: HTMLElement, text: unknown) => unknown };

interface TapAnimation { left: HTMLElement; right: HTMLElement; el: HTMLElement; play(side: 'left' | 'right'): void; }
interface TapLayout { TapAnimation: unknown; mount(slot: unknown, el: HTMLElement): unknown; }
export function createTapAnimationClass(defineClass: ClassHelper, render: Render, clear: ElementAction, styles: Styles) {
  function e(this: TapAnimation, layout: TapLayout) {
    this.left = render('div', { class: [styles.blink, styles.left] });
    this.right = render('div', { class: [styles.blink, styles.right] });
    this.el = render('div', null);
    layout.mount(layout.TapAnimation, this.el);
  }
  e.prototype.play = function (this: TapAnimation, side: 'left' | 'right') { clear(this.el); this.el.appendChild(this[side]); };
  return defineClass(e) as new (layout: TapLayout) => TapAnimation;
}

export function createActionNotifierClass(a: ClassTools, g: DomTools, r: PropertyTools, Ut: Styles, S: Timing, Ae: { Kk: Record<string, any> }, createReactiveValue: (value?: any) => any): ActionNotifierConstructor {
  return function (this:any) {
    function e(this:any,layout:any) {
      this.visible$=createReactiveValue(false);this.hint$=createReactiveValue("");this.active=true;
      this.el=g.tT('div',{class:[Ut.wrap,r.A({},Ut.up,layout.ActionNotifier.up)]},this.hint$);
      // Mount a stable anchor; keep the original conditional DOM behavior.
      this.anchor=layout.wrapper.ownerDocument.createTextNode('');layout.mount(layout.ActionNotifier,this.anchor);
      this.off=this.visible$.observe((visible:boolean)=>{if(visible)this.anchor.parentNode?.insertBefore(this.el,this.anchor);else this.el.remove();});
      this.hideLater=S.sg(()=>{if(this.active)this.visible$.value=false;},500);
    }
    e.prototype.show=function(this:any,hint:string,value:unknown){if(!this.active)return;const icon=hint in Ae.Kk,node=g.tT('div',{class:[Ut.fade,r.A({},Ut.icon,icon),r.A({},Ut.text,!icon)]},icon?Ae.Kk[hint]:hint);if(icon&&value)g.eU(node,value);this.hint$.value=node;this.visible$.value=true;this.hideLater();};
    e.prototype.destroy=function(this:any){this.active=false;this.hideLater.cancel?.();this.off();this.visible$.dispose();this.hint$.dispose();this.el.remove();this.anchor.remove();};
    return a.A(e);
  }();
}

export interface UiNotificationHost { wrapper: HTMLElement; _clearPrevNote?: () => void; }
export interface UiNotificationRenderer {
  tT(tag: string, props: {class: string}, content: unknown): HTMLElement;
  TF(element: HTMLElement): unknown;
}
export function createUINotify(g: UiNotificationRenderer, br: {alert: string; fadeOutTop: string}): (this: UiNotificationHost, message: unknown) => void {
  return function (this: UiNotificationHost, e: unknown) { if(!browserControlEnabled(this.wrapper,"notifications"))return; var t; null == (t = this._clearPrevNote) || t.call(this), this._clearPrevNote = function (e: HTMLElement, t: unknown) { var n = e.appendChild((0, g.tT)("div", { class: br.alert }, t)), r = setTimeout(function () { return n.classList.add(br.fadeOutTop); }, 3e3), i = setTimeout(function () { return (0, g.TF)(n); }, 3500); return function () { clearTimeout(r), clearTimeout(i), n.parentElement && (0, g.TF)(n); }; }(this.wrapper, e); };
}

export interface UiActionHost {
  wrapper?:HTMLElement;
  actionNotifier?: { show(action: string, value: unknown): unknown };
  tapAnimation?: { play(direction: 'left' | 'right'): unknown };
}
export function createUIShowAction(): (this: UiActionHost, action: string, value: unknown) => void {
  return function (this: UiActionHost, e: string, t: unknown) { if(!browserControlEnabled(this.wrapper,"notifications"))return; var n, r, i; null == (n = this.actionNotifier) || n.show(e, t), "timeSub" == e && (null == (r = this.tapAnimation) || r.play("left")), "timeAdd" == e && (null == (i = this.tapAnimation) || i.play("right")); };
}

