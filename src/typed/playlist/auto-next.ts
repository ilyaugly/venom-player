import {guardedAutoNext,playlistFeatureEnabled} from './feature-gate';
/** Uses the native skin markup and the existing VMAP post-roll scheduler. */
export function createUIMakeAutoNext(b:any,g:any,vr:any,ke:any,Ae:any):(this:any,...args:any[])=>any {
  return function(this:any,options:any={}){
    const ui=this,player=ui.player,root:HTMLElement=ui.wrapper,episode=options.next,change=options.changeEpisode;
    if(options.autoNext===false||!episode||b.Fr||typeof change!=='function')return;
    player.once('endedSoon',()=>{
      if(!playlistFeatureEnabled(root,'auto-next'))return;
      const remaining=player.remaining$,source=player.source,scope=ui._final.fork;
      const next=guardedAutoNext(root,()=>change(episode));
      const click=scope.cb((event:Event)=>{event.stopPropagation();scope.f;if((event.target as HTMLElement)?.tagName!=='BUTTON')next();});
      const panel=g.tT('div',{class:vr.wrap},g.tT('div',{class:vr.inner,onClick:click},g.tT('span',{class:vr.content},g.tT('span',{class:vr.title,title:episode.title},episode.title),g.tT('span',{class:vr.footnote},ke.Q.nextIn,g.tT('span',{class:vr.count},' ',remaining,' ',ke.Q.seconds))),g.tT('span',{class:vr.icon},Ae.Kk.nextBig,g.tT('button',{class:vr.cancel},ke.Q.cancel))));
      root.appendChild(panel);
      scope.use=()=>panel.remove();
      const disable=(event:Event)=>{const detail=(event as CustomEvent).detail;if(detail?.id==='auto-next'&&!detail.enabled)scope.f;};
      root.addEventListener('vp-playlist-feature',disable);scope.use=()=>root.removeEventListener('vp-playlist-feature',disable);
      remaining.subscribe(scope.cb((seconds:number)=>{if(seconds<1){scope.f;const schedule=player.vmapScheduler;if(schedule)schedule.deferAutoNext(next);else next();}}));
      source.on(source.events.fixEND,scope.cb(()=>{remaining.value=0;}));
    });
  };
}
