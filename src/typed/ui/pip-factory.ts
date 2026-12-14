import {registerNativeComponent,reserveNativeSlot} from './component-lifecycle';
import {browserControlEnabled,markBrowserControl} from '../browser/control-features';
import type {UIConstructor,PictureInPicture} from './player-controls';
type ClassTools = { A: (ctor: Function, ...descriptors: any[]) => any };
export function createPictureInPictureClass(createReactiveValue: any, g: any, at: any, Ae: any, $e: any, ke: any, f: any, a: ClassTools): UIConstructor<PictureInPicture> {
  class Pip {
    static get isSupported(){return document.pictureInPictureEnabled;}
    readonly enabled$=createReactiveValue();
    private ready=false;private enteredByButton=false;private active=false;private generation=0;private unregister:()=>void;
    constructor(private layout:any,private video:HTMLVideoElement,threshold:number){
      const anchor=reserveNativeSlot(layout,layout.Pip);
      this.unregister=registerNativeComponent(layout.wrapper,"picture-in-picture",()=>{
        this.active=true;const generation=++this.generation;
        const state=createReactiveValue(this.inPicture);let button:HTMLElement|undefined,observer:IntersectionObserver|undefined;
        const onPicture=()=>{state.value=this.inPicture;};
        const sync=()=>{if(button&&anchor?.parentNode){if(this.enabled$.value)anchor.parentNode.insertBefore(button,anchor);else button.remove();}};
        const off=this.enabled$.observe(sync);
        const dispose=()=>{this.active=false;this.generation++;off();observer?.disconnect();this.video.removeEventListener("enterpictureinpicture",onPicture);this.video.removeEventListener("leavepictureinpicture",onPicture);state.dispose();if(button){button.onclick=null;button.remove();}this._leave();this.enteredByButton=false;};
        try{
          if(anchor){button=g.tT(at,{ref:(node:HTMLElement)=>markBrowserControl(node,"picture-in-picture"),onClick:()=>{if(this.generation===generation)this._toggle(true);}},state.map(g.BG(Ae.Kk.pipOut,Ae.Kk.pipIn)),g.tT($e,{position:"top-right"},state.map((value:any)=>value?ke.Q.pipOut:ke.Q.pipIn)));sync();}
          this.video.addEventListener("enterpictureinpicture",onPicture);this.video.addEventListener("leavepictureinpicture",onPicture);
          if(window.IntersectionObserver&&threshold>0&&threshold<=1){observer=new IntersectionObserver(entries=>{if(this.generation!==generation||!this.active)return;const entry=entries[0];if(entry.isIntersecting&&this.inPicture&&!this.enteredByButton)this._leave();else if(!entry.isIntersecting&&!this.inPicture&&!this.video.paused)this._enter();},{threshold});observer.observe(this.video);}
        }catch(error){dispose();throw error;}
        return dispose;
      });
    }
    get inPicture(){return this.video.ownerDocument.pictureInPictureElement===this.video;}
    videoReady(){this.ready=true;if(this.enabled$.value==null)this.enabled$.value=true;}
    enable(){this.enabled$.value=true;}
    disable(){this.enabled$.value=false;}
    _enter(){if(!this.active||!this.ready||!this.enabled$.value||!browserControlEnabled(this.layout.wrapper,"picture-in-picture"))return;const generation=this.generation;this.video.requestPictureInPicture()?.then(()=>{if(!this.active||this.generation!==generation)this._leave();}).catch(()=>{});}
    _leave(){if(this.inPicture)this.video.ownerDocument.exitPictureInPicture()?.catch(()=>{});}
    _toggle(byButton:boolean){if(!this.active||!browserControlEnabled(this.layout.wrapper,"picture-in-picture"))return;if(this.inPicture){this._leave();this.enteredByButton=false;}else{this._enter();if(byButton)this.enteredByButton=true;}}
    destroy(){this.unregister();this.enabled$.dispose();}
  }
  return Pip as unknown as UIConstructor<PictureInPicture>;
}

