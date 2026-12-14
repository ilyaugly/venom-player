import {registerNativeComponent,reserveNativeSlot} from './component-lifecycle';
import {browserControlEnabled,markBrowserControl} from '../browser/control-features';
import type {UIConstructor,FullscreenButton} from './player-controls';
type ClassTools={A:(ctor:Function,...descriptors:any[])=>any};
export function createFullscreenButtonClass(createReactiveValue: any, getFullscreenElement: any, g: any, it: any, Ae: any, $e: any, ke: any, b: any, dn: any, subscribeFullscreenChange: any, exitDocumentFullscreen: any, requestElementFullscreen: any, V: any, a: ClassTools): UIConstructor<FullscreenButton> {
  return function (this: any) { function e(this: any, e: any, t: any, n: any, r: any, managed=false) {
    const o=this, state=this.is$=createReactiveValue(getFullscreenElement());
    this.wrapper=e.wrapper;this.msg=r;this.playerEmit=t;this._buttonVisible=true;
    const render=(active:()=>boolean,view:any)=>g.tT("button", {class:it.button+" "+it.icon,onClick:()=>{if(active()&&(!managed||browserControlEnabled(o.wrapper,"fullscreen")))o.toggle();},ref:(node:HTMLElement)=>o.button=markBrowserControl(node,"fullscreen")},view.map(g.BG(Ae.Kk.fullScreenLeave,Ae.Kk.fullScreenEnter)),g.tT($e,{position:"top-right"},view.map((value:any)=>value?ke.Q.fullscreenExit:ke.Q.fullscreenEnter)));
    let unregister:()=>void=()=>{};
    if(managed){
      const anchor=reserveNativeSlot(e,e.FullScreen);
      if(anchor)unregister=registerNativeComponent(e.wrapper,"fullscreen",()=>{
        let active=true;const view=createReactiveValue(state.value),off=state.observe((value:any)=>{view.value=value;});let node:HTMLElement|undefined;
        const dispose=()=>{active=false;off();view.dispose();if(node){node.onclick=null;node.remove();}o.button=undefined;};
        try{node=render(()=>active,view);anchor.parentNode?.insertBefore(node!,anchor);if(!o._buttonVisible)g.jD(node);}catch(error){dispose();throw error;}
        return dispose;
      });
    }else e.mount(e.FullScreen,render(()=>true,state));
    let timer:ReturnType<typeof setTimeout>|undefined;
    const handshake=(event:MessageEvent)=>{if(event.data?.event==="externalFullScreen!"){clearTimeout(timer);removeEventListener("message",handshake);}};
    this.external=!("external"!=n||b.lB||b.gm||b.UP||b.su);
    if(this.external){timer=setTimeout(()=>{o.external=false;removeEventListener("message",handshake);},99);addEventListener("message",handshake);dn("externalFullScreen?");}
    const offFullscreen=subscribeFullscreenChange(()=>o.onChange(t));
    const message=(event:MessageEvent)=>{if(event.data?.event==="fullScreen")o.update(event.data.enter,t);};
    addEventListener("message",message);
    this.removeHandlers=()=>{try{unregister();}finally{clearTimeout(timer);removeEventListener("message",handshake);offFullscreen();removeEventListener("message",message);state.dispose();}};
    if(!this.external)this.onChange();
  } var t = e.prototype; return t.toggle = function (this: any) { if (this.external)
        return this.playerEmit("toggleFullScreen"), dn("toggleFullScreen"); if (getFullscreenElement())
        return exitDocumentFullscreen(); var e = this.wrapper, t = this.msg, n = e.parentNode; this._styleWidthBeforeFS = n.style.width, this._styleHeightBeforeFS = n.style.height; var r, i, o = requestElementFullscreen(n, function (this: any) { var e = document, n = e.fullscreenEnabled, r = (e as any).featurePolicy, i = t && b.Fr && !1 === n && r; i && i.allowedFeatures().includes("fullscreen") && t.show(ke.Q.fullscreenTg); }); b.Fr && V.Ay.autoLandscape && (null == (r = screen.orientation as any) || null == (i = r.lock) || i.call(r, "landscape")), o || requestElementFullscreen(e.getElementsByTagName("video")[0]); }, t.onChange = function (this: any, e: any) { var t = getFullscreenElement(); if (this.update(t, e), t !== this.wrapper.parentNode || innerWidth == t.clientWidth && t.clientHeight) {
        if (!t && this._sizeHacked) {
            var n = this.wrapper.parentNode;
            n.style.width = this._styleWidthBeforeFS, n.style.height = this._styleHeightBeforeFS, this._sizeHacked = !1;
        }
    }
    else
        console.warn("bad :fullscreen styles!"), t.style.width = "100%", t.style.height = "100%", this._sizeHacked = !0; }, t.update = function (this: any, e: any, t: any) { this.is$.value = e, this.wrapper.classList.toggle("player-fullscreen", !!e), t && t(e ? "fullscreenEnter" : "fullscreenExit"); }, t.hide = function (this: any) { this._buttonVisible=false; (0, g.jD)(this.button); }, t.show = function (this: any) { this._buttonVisible=true; (0, g.WU)(this.button); }, (0, a.A)(e); }();
}

