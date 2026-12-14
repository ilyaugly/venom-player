import {mountDiagnostics} from './diagnostics-lifecycle';
import {registerNativeComponent} from './component-lifecycle';
import {registerRadialControl} from './radial-lifecycle';
import {browserControlEnabled,markBrowserControl} from '../browser/control-features';
import {TechnicalInfoPanel,readKeyboardShortcuts,type InfoRow} from './technical-info';
import {renderQualityRadial} from './quality-radial';
import {renderSpeedRadial} from './speed-radial';
import type {ContextMenuConstructor,ContextMenuActions} from './playlist-controls';
import type {UIConstructor,RadialMenu} from './player-presentation';
type UIElementRenderer = { tT: (tag: unknown, props: Record<string, unknown> | null, ...children: unknown[]) => unknown };
type Styles = Record<string, string>;
type ClassTools = { A: (ctor: Function, ...descriptors: any[]) => any };
type PropertyTools = { A: (object: Record<string, unknown>, key: string, value: unknown) => any };
type CommonStyles = { A: Styles };
type Labels = { Q: Record<string, string> };
type BrowserFlags = { Fr?: boolean; lB?: boolean; mU?: boolean };
type Theme = { A4: Record<string, unknown> };
type Timing = { nF: (callback: (...args: any[]) => unknown, delay: number) => any };
type DomTools = { tT: (tag: unknown, props: Record<string, unknown> | null, ...children: unknown[]) => any; L$: (element: HTMLElement, className: string) => unknown; Yf: (element: HTMLElement, className: string) => unknown; lU: (element: HTMLElement, hidden: boolean) => unknown; VG: (element: HTMLElement) => unknown; WU: (element: HTMLElement) => unknown; SU: (element: HTMLElement, notify?: boolean) => any; };
export function createContextMenuClass(a: ClassTools, g: DomTools, b: BrowserFlags, Lt: Styles, Pt: Styles, Ee: CommonStyles, It: unknown, ke: Labels, V: { rE: string }, closeButton: (action: () => void) => HTMLElement): ContextMenuConstructor {
  function Menu(this:any,layout:any,actions:ContextMenuActions,brand?:boolean,info?:{wrapper:HTMLElement;read:()=>InfoRow[];beforeShow:()=>void;active?:()=>boolean}){
    let alive=true;
    const active=()=>alive&&(info?.active?.()??true);
    const hide=()=>this.hide();
    const doc=info?.wrapper.ownerDocument;
    const technicalAnchor=doc?.createTextNode(''),keyboardAnchor=doc?.createTextNode('');
    this.el=g.tT('div',{class:[Lt.menu,Pt.menu,Ee.A.hidden,layout.Play?.ruclassic&&'vp-ruclassic-context']},
      g.tT(It,{action:()=>{if(active())return actions.copyUrl(false,hide);}},ke.Q.copyUrl),
      g.tT(It,{action:()=>{if(active())return actions.copyUrl(true,hide);}},ke.Q.copyWithTime),
      actions.requestReport&&g.tT(It,{action:()=>{if(!active())return;if(layout.Play?.ruclassic)hide();return actions.requestReport?.();}},ke.Q.report),
      g.tT('div',{class:Pt.item+' '+Pt.last},brand===false?V.rE:'Venom player '+V.rE));
    const last=this.el.lastChild;
    if(technicalAnchor)this.el.insertBefore(technicalAnchor,last);
    if(keyboardAnchor)this.el.insertBefore(keyboardAnchor,last);
    layout.mount(layout.ContextMenu,this.el);
    const unregister:(()=>void)[]=[];
    const mountKeyboard=(anchor:Text)=>{
      const id='hotkeys',key='keyboardInfo';
      unregister.push(registerNativeComponent(info!.wrapper,id,()=>{
        let panel:TechnicalInfoPanel|undefined,row:HTMLElement|undefined;
        let enabled=true;
        const cleanup=()=>{enabled=false;row?.remove();panel?.destroy();if(this[key]===panel)this[key]=undefined;};
        try{
          const chrome={menu:Lt.menu,header:Lt.header,body:Lt.body,close:(action:()=>void)=>closeButton(action) as HTMLButtonElement};
          panel=new TechnicalInfoPanel(info!.wrapper,readKeyboardShortcuts,Ee.A.hidden,chrome,true);
          this[key]=panel;
          row=g.tT(It,{feature:id,action:()=>{if(!active()||!enabled)return;hide();info!.beforeShow();panel?.show();}},'Горячие клавиши');
          anchor.parentNode?.insertBefore(row!,anchor);
        }catch(error){cleanup();throw error;}
        return cleanup;
      }));
    };
    this.destroy=()=>{if(!alive)return;alive=false;for(const off of unregister.reverse())off();this.el.remove();};
    try{if(info&&technicalAnchor)unregister.push(mountDiagnostics(this,info,technicalAnchor,active,hide,{menu:Lt.menu,header:Lt.header,body:Lt.body,close:closeButton},Ee.A.hidden,(action:()=>void)=>g.tT(It,{feature:"diagnostics",action},"Техническая информация")));if(info&&keyboardAnchor&&!b.Fr&&!b.lB)mountKeyboard(keyboardAnchor);}catch(error){this.destroy();throw error;}
    this.isActive=active;
  }
  Menu.prototype.show=function(this:any,event:any){
    if(!this.isActive()||!browserControlEnabled(this.el.closest('.player_1JR'),'context-menu'))return;
    const el=this.el,parent=el.parentElement;if(!parent)return;
    event.preventDefault();const bounds=parent.getBoundingClientRect();g.WU(el);
    const x=b.mU?event.changedTouches[0].clientX:event.x,y=b.mU?event.changedTouches[0].clientY:event.y;
    let left=Math.min(x-bounds.left,bounds.width-el.clientWidth),top=Math.min(y-bounds.top,bounds.height-el.clientHeight);
    if(el.classList.contains('vp-ruclassic-context')){const inset=6;left=Math.max(inset,Math.min(x-bounds.left,bounds.width-el.offsetWidth-inset));top=Math.max(inset,Math.min(y-bounds.top,bounds.height-el.offsetHeight-inset));}
    el.style.left=left+'px';el.style.top=top+'px';
  };
  Menu.prototype.hide=function(this:any){return g.SU(this.el);};
  return a.A(Menu);
}

export function createRadialItem(g: any, mt: any, r: any, it: any): (...args: any[]) => HTMLElement {
  return function (this: any, e: any) { var t, n = e.action, i = e.icon, o = e.inIcon, a = e.arrow, s = e.hidden, c = e.children, u = e.btnRef, l = e.pos, f: { visibility?: string } = {}; s && (f.visibility = "hidden"); var d = (0, g.tT)("div", { class: [mt.item, (0, r.A)({}, mt[l], l)], style: f }, (0, g.tT)("button", { onClick: n, ref: function (this: any, e: any) { return t = e; }, class: [it.button, mt.radial, (0, r.A)({}, mt["arrow-" + a], a)] }, i), c); return i && o && (0, g.eU)(t, o), null == u || u(t), d; };
}

export function createRadialMenuClass(g: any, mt: any, Ee: any, it: any, Ae: any, gt: any, b: any, _t: any, yt: any, Q: any, r: any, V: any, bt: any, kt: any, xt: any, At: any, Ot: any, Tt: any, a: ClassTools): UIConstructor<RadialMenu> {
  var Qe: any, Ge: any;
  return function (this: any) { function e(this: any, e: any, t: any, n: any, r: any, i: any, o: any, a: any, s: any, c: any, registrations:(()=>void)[] = []) { var u = this;
    const qualityAnchor=e.wrapper.ownerDocument.createTextNode(''),rateAnchor=e.wrapper.ownerDocument.createTextNode('');
    this.qualityOptions=t;this.currentQuality=undefined;this.currentRate=1;
    this.dom = {}, this.el = e.RadialMenu = (0, g.tT)("div", { class: [mt.menu, Ee.A.hidden] }, (0, g.tT)("button", { onClick: n, class: [it.button, mt.radial] }, r.map((0, g.BG)(Ae.Kk.pause, Ae.Kk.play))), (0, g.tT)("div", { class: mt.list }, !c && (0, g.tT)(gt, { action: function (this: any) { return o(-i[0]); }, icon: Ae.Kk.timeSub, inIcon: i[0], pos: "left" }), !c && (0, g.tT)(gt, { action: function (this: any) { return o(i[1]); }, icon: Ae.Kk.timeAdd, inIcon: i[1], pos: "right" }), s && (0, g.tT)(gt, { action: s, icon: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 84 84\"><path d=\"M66 41c0-13-10.6-23.5-23.5-23.5C29.5 17.5 19 28 19 41c0 4 1 7.9 2.9 11.3L16.2 62c-.3.5-.3 1.1 0 1.6s.8.8 1.4.8h24.8c3.5 0 7-.8 10.2-2.3.8-.4 1.2-1.4.8-2.2s-1.4-1.2-2.2-.8c-2.7 1.3-5.8 2-8.8 2H20.5l4.7-8.1c.3-.5.3-1.2 0-1.7-1.9-3.2-2.9-6.8-2.9-10.5 0-11.2 9.1-20.2 20.3-20.2s20.3 9.1 20.3 20.2v.1s.1 2.7-.9 5.9c-.3.9.2 1.8 1.1 2.1s1.8-.2 2.1-1.1c.9-3.3.8-6.4.8-6.8\"/><path d=\"M61.8 51.3c-.8-.5-1.8-.3-2.3.5-.8 1.3-1.8 2.5-2.9 3.6-.6.6-.7 1.7 0 2.3.3.3.7.5 1.2.5.4 0 .8-.2 1.1-.5 1.3-1.3 2.4-2.7 3.4-4.2.5-.7.3-1.7-.5-2.2m-17.2-8.1c3.6-1.9 3.6-5.7 3.6-7.2 0-1.4-.6-3-1.7-4.1s-2.7-1.8-4.4-1.8c-4.1 0-6.3 3.4-6.3 5.9v1.1c0 .9.7 1.6 1.6 1.6S39 38 39 37.1V36c0-.7.8-2.6 3-2.6 1.1 0 1.7.4 2.1.8.5.5.8 1.2.8 1.7 0 2-.3 3.5-1.9 4.3-3.5 1.8-3.5 4.5-3.5 5.9v.1c0 .9.7 1.6 1.6 1.6s1.6-.7 1.6-1.6v-.1c.2-1 .2-2 1.9-2.9m-2.9 7c-1-.3-2 .3-2.2 1.3-.3 1 .3 2 1.3 2.2 1 .3 2-.3 2.2-1.3.2-.9-.3-1.9-1.3-2.2\"/></svg>", pos: "up" }), qualityAnchor, rateAnchor)), b.lB && (this.el.onmousemove = function (this: any, e: any) { u._move(e); });
    const clear=(prefix:string)=>{for(const key of Object.keys(this.dom))if(key.startsWith(prefix))delete this.dom[key];};
    this.refreshQuality=registerRadialControl(e.wrapper,'quality',qualityAnchor,active=>{
      const node=this._make(this.qualityOptions,active);if(this.currentQuality)this.updateQuality(...this.currentQuality);return node;
    },()=>clear('quality'));registrations.push(this.refreshQuality.dispose);
    const refreshRate=registerRadialControl(e.wrapper,'playback-speed',rateAnchor,active=>{
      const node=renderSpeedRadial(u,active,g,gt,b,mt,Ee,_t,it,a);this.updateRate(this.currentRate);return node;
    },()=>clear('rate'));registrations.push(refreshRate.dispose);
  } var t = e.prototype; return t.makeQuality = function (this: any, e: any) { this.qualityOptions=e;this.currentQuality=undefined;this.refreshQuality(); }, t._make = function (this: any, e: any, active:()=>boolean) { return renderQualityRadial.call(this,e,active,g,gt,yt,mt,Ee,Q,it,r,V); }, t.updateQuality = function (this: any, e: any, t: any) { this.currentQuality=[e,t];if(!this.dom.qualityButton)return;var n = this; this.qualityList.forEach(function (this: any, e: any) { n.dom["quality" + e].classList.remove(mt.active); }); var r = this.qualityList[t], i = this.dom["quality" + e] || this.dom["quality" + r]; i && i.classList.add(mt.active), this.dom.qualityButton.innerHTML = yt[e] || yt[r] || e || r; }, t.updateRate = function (this: any, e: any) { this.currentRate=e;if(!this.dom.rateButton)return;var t = this; _t.forEach(function (this: any, e: any) { return t.dom["rate" + e].classList.remove(mt.active); }); var n = this.dom["rate" + e] || this.dom.rate1; null == n || n.classList.add(mt.active), (0, g.eU)(this.dom.rateButton, e + "x"); }, t.hide = function (this: any) { return this.dom.qualityButton?.classList.remove(mt.active), this.dom.rateButton?.classList.remove(mt.active), (0, g.jD)(this.dom.rateList), (0, g.jD)(this.dom.qualityList), (0, g.SU)(this.el); }, t.show = function (this: any, e: any) { if(!browserControlEnabled(this.el.closest(".player_1JR"),"context-menu"))return; e.preventDefault(); var t = this.el, n = t.parentElement.getBoundingClientRect(); (0, g.WU)(t); var r = e.x - n.left, i = e.y - n.top; if (!b.lB) {
        var o = 1.5 * t.clientWidth, a = 1.5 * t.clientHeight;
        r = (0, bt.Sv)(o, n.width - o, r), i = (0, bt.Sv)(a, n.height - a, i);
    } t.style.left = r + kt, t.style.top = i + kt; }, t.showRateMenu = function (this: any) { (0, g.WU)(this.dom.rateList), (0, g.jD)(this.dom.qualityList), this.dom.rateButton?.classList.add(mt.active), this.dom.qualityButton?.classList.remove(mt.active); }, t.showQualityMenu = function (this: any) { (0, g.WU)(this.dom.qualityList), (0, g.jD)(this.dom.rateList), this.dom.qualityButton?.classList.add(mt.active), this.dom.rateButton?.classList.remove(mt.active); }, t._move = function (this: any, e: any) { if (b.lB && this.el) {
        var t = e.movementX, n = e.movementY, r = e.target, i = e.layerX, o = e.layerY;
        if ("BUTTON" == r.tagName) {
            Qe || (Qe = r.clientWidth - (xt(t) || xt(n)), Ge = Qe >> 1);
            var a = this.el.style;
            xt(t) > At && !n && !this._moveOut(t, i) ? a.left = Ot(a.left) - Tt(t) * Qe + kt : !t && xt(n) > At && !this._moveOut(n, o) && (a.top = Ot(a.top) - Tt(n) * Qe + kt);
        }
    } }, t._moveOut = function (this: any, e: any, t: any) { return (e > 0 && t > Ge || e < 0 && -t > Ge) && (this.hide(), !0); }, (0, a.A)(e, [{ key: "hidden", get: function (this: any) { return (0, g.dK)(this.el); } }]); }();
}

export function createContextMenuItem(g: UIElementRenderer, Pt: { item: string }) {
  return function (e: { action: unknown; children: unknown; feature?: import("../browser/control-features").BrowserFeatureId }) { var t = e.action, n = e.children; return (0, g.tT)("div", { class: Pt.item, role: "button", onClick: t, ref: (node:HTMLElement)=>{if(e.feature)markBrowserControl(node,e.feature);} }, n); };
}

