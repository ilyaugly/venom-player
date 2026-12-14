import {registerNativeSlot} from '../ui/component-lifecycle';
/** Native Ruclassic episode navigation; unavailable neighbours stay disabled. */
export function createRuclassicEpisodeButton(doc: Document, direction: 'prev'|'next', episode: any, change: (episode: any) => unknown, icon: string): HTMLButtonElement {
  const button = doc.createElement('button');
  button.type = 'button';
  button.className = 'playlist-' + direction;
  button.title = direction === 'prev' ? 'Предыдущая серия' : 'Следующая серия';
  button.setAttribute('aria-label', button.title);
  button.disabled = !episode || !!episode.blocked;
  button.innerHTML = icon;
  button.addEventListener('click', event => { event.stopPropagation(); if (!button.disabled && !button.closest(".vp-error-lock,[data-vp-disable-episode-navigation]")) change(episode); });
  return button;
}

export function mountEpisodeNavigation(e:any,t:any,n:any,r:any,Ae:any,Sn:any,g:any,ht:any):void { if (e.Play?.ruclassic) {
          const prev = registerNativeSlot(e,"episode-navigation",e.Prev,active=>createRuclassicEpisodeButton(e.wrapper.ownerDocument, "prev", t, (episode:any)=>{if(active())r(episode);}, Ae.Kk.prev));
          registerNativeSlot(e,"episode-navigation",e.Next,active=>createRuclassicEpisodeButton(e.wrapper.ownerDocument, "next", n, (episode:any)=>{if(active())r(episode);}, Ae.Kk.next));
          prev?.parentElement?.classList.add("playlist-nav", "ui");
        } else { t && registerNativeSlot(e,"episode-navigation",e.Prev,active=>Sn("prev", t, (episode:any)=>{if(active())r(episode);})), n && registerNativeSlot(e,"episode-navigation",e.Next,active=>Sn("next", n, (episode:any)=>{if(active())r(episode);})), registerNativeSlot(e,"episode-navigation",e.Spacer,()=>(0, g.tT)("div", { class: ht.spacer })); } }
