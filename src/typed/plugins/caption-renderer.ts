import {captionBackground,captionShadow,safeCaptionLine,type CaptionStyle} from './caption-model';
type NativeCue = VTTCue;
interface SavedCue {line: number|'auto'; snap: boolean}
let nextId=0;
export function installCaptionRenderer(wrapper: HTMLElement, video: HTMLVideoElement, initial: CaptionStyle, defer: (cleanup:()=>void)=>void) {
  const doc=wrapper.ownerDocument, win=doc.defaultView!;
  let prefs=initial;
  const id='vp-caption-'+(++nextId), style=doc.createElement('style'); video.setAttribute('data-vp-caption',id); doc.head.appendChild(style);
  const originals=new WeakMap<NativeCue,SavedCue>(), changed=new Set<NativeCue>(), tracks=new Set<TextTrack>();
  let lowerTimer: ReturnType<typeof setTimeout>|undefined, frame=0, lastActive=false, requestedActive=false, disposed=false;
  const bottomSelectors='.bottom_dUl,.controls_11s > .bottom-left_3xB,.controls_11s > .bottom-right_14K,.slider_2Hh,.timeline_3iH,.vp-theme-ruclassic .center-right_KEQ,.vp-ruclassic-play';
  const active=()=>wrapper.classList.contains('user-active')||wrapper.classList.contains('player-paused')||!!wrapper.querySelector('.menu_1Lr:not(.hidden_1uh):not(.animate-hide),.playlist-group.is-open');
  const restore=(cue:NativeCue)=>{const saved=originals.get(cue);if(saved){try{if(cue.line!==saved.line){cue.line=saved.line;const track=cue.track;if(track){track.removeCue(cue);track.addCue(cue);}}}catch(_){}originals.delete(cue);}changed.delete(cue);};
  const update=()=>{
    frame=0;if(disposed)return;
    const h=video.clientHeight||wrapper.clientHeight, w=video.clientWidth||wrapper.clientWidth;
    if(!h||!w)return;
    const font=Math.max(11,Math.round(h*.045*prefs.scale/100));
    const scoped=`video[data-vp-caption="${id}"]::cue{font-family:${prefs.font};font-size:${font}px;color:${prefs.color};background-color:${captionBackground(prefs)};text-shadow:${captionShadow(prefs)};}`;
    if(style.textContent!==scoped)style.textContent=scoped;
    let inset=h*.05;
    if(lastActive){const root=wrapper.getBoundingClientRect();for(const element of Array.from(wrapper.querySelectorAll<HTMLElement>(bottomSelectors))){
      if(!element.offsetHeight||element.closest('.hidden_1uh')||getComputedStyle(element).display==='none')continue;
      // Offset geometry excludes the in-flight translate transform.
      let top=0, node:HTMLElement|null=element;while(node&&node!==wrapper){top+=node.offsetTop;node=node.offsetParent as HTMLElement|null;}
      if(node!==wrapper) top=element.getBoundingClientRect().top-root.top;
      if(top>=h*.48)inset=Math.max(inset,h-top+8);
    }}
    inset=Math.min(h*.45,inset+h*prefs.offset/100);
    // Native captions and Shaka's native text displayer share the same TextTrackList.
    const seen=new Set<NativeCue>();
    for(const track of Array.from(video.textTracks)){
      if(track.mode!=='showing'||(track.kind!=='subtitles'&&track.kind!=='captions'))continue;
      for(const cue of Array.from(track.activeCues||[])){
        const v=cue as NativeCue;if(!('line' in v)||v.vertical||v.region)continue;seen.add(v);
        let saved=originals.get(v);if(!saved){saved={line:v.line,snap:v.snapToLines};originals.set(v,saved);}
        const line=safeCaptionLine(saved.line,saved.snap,h,inset,font);
        try{
          if(v.line!==line){
            v.line=line;
            // Chromium caches an already displayed cue box. Reinsert the same cue
            // (not a clone) only when its placement changes, keeping SDK ownership.
            if(v.track===track){track.removeCue(v);track.addCue(v);}
          }
          changed.add(v);
        }catch(_){}
      }
    }
    changed.forEach(cue=>{if(!seen.has(cue))restore(cue);});
  };
  const schedule=()=>{if(!frame&&!disposed)frame=win.requestAnimationFrame(update);};
  const activity=()=>{const next=active();if(next===requestedActive)return;requestedActive=next;clearTimeout(lowerTimer);if(next){lastActive=true;schedule();}else if(lastActive){lowerTimer=setTimeout(()=>{lastActive=active();schedule();},165);}else schedule();};
  const syncTracks=()=>{const current=new Set(Array.from(video.textTracks));tracks.forEach(track=>{if(!current.has(track)){track.removeEventListener('cuechange',schedule);tracks.delete(track);}});current.forEach(track=>{if(!tracks.has(track)){tracks.add(track);track.addEventListener('cuechange',schedule);}});schedule();};
  const trackEvents=['addtrack','removetrack','change'];
  const videoEvents=['loadedmetadata','resize','seeked','emptied'];
  let observer:MutationObserver|undefined,resize:ResizeObserver|undefined;
  defer(()=>{disposed=true;clearTimeout(lowerTimer);if(frame)win.cancelAnimationFrame(frame);observer?.disconnect();resize?.disconnect();trackEvents.forEach(name=>video.textTracks.removeEventListener(name,syncTracks));tracks.forEach(track=>track.removeEventListener('cuechange',schedule));videoEvents.forEach(name=>video.removeEventListener(name,schedule));doc.removeEventListener('fullscreenchange',schedule);win.removeEventListener('resize',schedule);changed.forEach(restore);style.remove();if(video.getAttribute('data-vp-caption')===id)video.removeAttribute('data-vp-caption');});
  trackEvents.forEach(name=>video.textTracks.addEventListener(name,syncTracks));
  videoEvents.forEach(name=>video.addEventListener(name,schedule));
  observer=typeof MutationObserver==='undefined'?undefined:new MutationObserver(activity);observer?.observe(wrapper,{attributes:true,attributeFilter:['class'],subtree:true});
  resize=typeof ResizeObserver==='undefined'?undefined:new ResizeObserver(schedule);resize?.observe(wrapper);resize?.observe(video);wrapper.querySelectorAll(bottomSelectors).forEach(el=>resize?.observe(el));
  doc.addEventListener('fullscreenchange',schedule);win.addEventListener('resize',schedule);
  lastActive=requestedActive=active();syncTracks();
  return (next:CaptionStyle)=>{prefs=next;schedule();};
}
