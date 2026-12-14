import {registerNativeComponent,type ComponentCleanup} from '../ui/component-lifecycle';
/** Local playlist filtering. Existing selection handlers and blocked states are retained. */
export const PLAYLIST_SEARCH_THRESHOLD = 10;
export const playlistMatch = (text:string, query:string):boolean => {
  const normalize=(s:string)=>s.toLocaleLowerCase().replace(/ё/g,'е').trim();
  const q=normalize(query), t=normalize(text);
  if(!q)return true;
  if(/^\d+$/.test(q))return (t.match(/\d+/g)||[]).some(n=>n.startsWith(q));
  return q.split(/\s+/).every(word=>t.includes(word));
};
function searchBox(doc:Document,label:string,change:()=>void){
  const el=doc.createElement('div');el.className='vp-search';
  const input=doc.createElement('input');input.type='search';input.placeholder=label;input.setAttribute('aria-label',label);input.autocomplete='off';input.spellcheck=false;el.appendChild(input);
  const stop=(e:Event)=>e.stopPropagation();
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){if(input.value){input.value='';change();e.stopPropagation();e.preventDefault();}}else e.stopPropagation();};
  const events=['click','mousedown','touchstart','touchmove','wheel','keyup'];
  input.addEventListener('input',change);
  for(const name of events)el.addEventListener(name,stop,{passive:true});
  el.addEventListener('keydown',key);
  return {el,input,dispose(){input.removeEventListener('input',change);for(const name of events)el.removeEventListener(name,stop);el.removeEventListener('keydown',key);input.blur();el.remove();}};
}
function emptyMessage(doc:Document){const e=doc.createElement('div');e.className='vp-search-empty';e.textContent='Ничего не найдено';e.hidden=true;e.setAttribute('role','status');return e;}
function mountSearch(root:HTMLElement|undefined,factory:()=>ComponentCleanup):ComponentCleanup {
  return root?registerNativeComponent(root,'playlist-search',factory):factory();
}
function clear(items:HTMLElement[]){for(const item of items)item.classList.remove('vp-search-hidden','vp-search-season-match');}
export function addDropdownSearch(list:HTMLElement,label:string,items:()=>HTMLElement[],root?:HTMLElement){
  if(items().length<PLAYLIST_SEARCH_THRESHOLD)return undefined;
  let reset:()=>void=()=>{};
  const dispose=mountSearch(root,()=>{
    const empty=emptyMessage(list.ownerDocument);
    const apply=()=>{let count=0;for(const item of items()){const match=playlistMatch(item.textContent||'',input.value);item.classList.toggle('vp-search-hidden',!match);if(match)count++;}empty.hidden=count!==0;list.scrollTop=0;};
    const {el,input,dispose:destroy}=searchBox(list.ownerDocument,label,apply);list.prepend(el);list.append(empty);
    const wheel=(e:Event)=>e.stopPropagation();list.addEventListener('wheel',wheel,{passive:true});
    reset=()=>{input.value='';apply();};
    return ()=>{reset=()=>{};destroy();list.removeEventListener('wheel',wheel);clear(items());empty.remove();};
  });
  return {reset:()=>reset(),dispose};
}
/** Slider keeps the existing navigation and back-to-seasons tile. */
export function addSliderSearch(list:HTMLElement,items:()=>HTMLElement[],isBack:(e:HTMLElement)=>boolean,label:string,update:()=>void,root?:HTMLElement){
  const parent=list.parentElement;if(!parent)return undefined;
  let currentLabel=label,refresh:()=>void=()=>{};
  const dispose=mountSearch(root,()=>{
    const empty=emptyMessage(list.ownerDocument);
    const filtered=new Set<HTMLElement>();
    const clearFiltered=()=>{clear(Array.from(filtered));filtered.clear();};
    const apply=()=>{clearFiltered();let count=0;for(const item of items()){if(isBack(item))continue;const content=item.firstElementChild||item;const title=Array.from(content.childNodes).filter(node=>node.nodeType===3).map(node=>node.textContent).join(' ').trim()||item.textContent||'';const match=playlistMatch(title,input.value);item.classList.toggle('vp-search-hidden',!match);if(match)count++;else filtered.add(item);}empty.hidden=count!==0;list.scrollLeft=0;update();};
    const {el,input,dispose:destroy}=searchBox(list.ownerDocument,currentLabel,apply);el.classList.add('vp-search-slider');parent.insertBefore(el,list);
    refresh=()=>{input.value='';input.placeholder=currentLabel;input.setAttribute('aria-label',currentLabel);el.hidden=items().filter(e=>!isBack(e)).length<PLAYLIST_SEARCH_THRESHOLD;list.append(empty);apply();};
    refresh();
    return ()=>{refresh=()=>{};destroy();empty.remove();clearFiltered();clear(items());update();};
  });
  return {refresh(nextLabel:string){currentLabel=nextLabel;refresh();},dispose};
}
/** Side-panel layouts can search seasons and episodes independently. */
export function addSidePlaylistSearch(list:HTMLElement,seasonClass:string,episodeClass:string,_openedClass:string,seasonLabel:string,episodeLabel:string,root?:HTMLElement){
  const seasons=Array.from(list.children).filter(e=>e.classList.contains(seasonClass)) as HTMLElement[];
  const episodes=(s:HTMLElement)=>Array.from(s.getElementsByClassName(episodeClass)) as HTMLElement[];
  const maxEpisodes=Math.max(0,...seasons.map(s=>episodes(s).length));
  if(seasons.length<PLAYLIST_SEARCH_THRESHOLD&&maxEpisodes<PLAYLIST_SEARCH_THRESHOLD)return;
  return mountSearch(root,()=>{
    const doc=list.ownerDocument, container=doc.createElement('div');container.className='vp-search-side';
    const empty=emptyMessage(doc);let seasonInput:HTMLInputElement|undefined,episodeInput:HTMLInputElement|undefined;
    const cleanups:ComponentCleanup[]=[];
    const apply=()=>{const sq=seasonInput?.value||'',eq=episodeInput?.value||'';let count=0;for(const s of seasons){const match=playlistMatch(s.firstElementChild?.textContent||'',sq);let found=0;for(const e of episodes(s)){const ok=playlistMatch(e.textContent||'',eq);e.classList.toggle('vp-search-hidden',!ok);if(ok)found++;}const visible=match&&(!eq||found>0);s.classList.toggle('vp-search-hidden',!visible);s.classList.toggle('vp-search-season-match',!!eq&&visible);if(visible)count++;}empty.hidden=count!==0;};
    if(seasons.length>=PLAYLIST_SEARCH_THRESHOLD){const search=searchBox(doc,seasonLabel,apply);seasonInput=search.input;container.append(search.el);cleanups.push(search.dispose);}
    if(maxEpisodes>=PLAYLIST_SEARCH_THRESHOLD){const search=searchBox(doc,episodeLabel,apply);episodeInput=search.input;container.append(search.el);cleanups.push(search.dispose);}
    list.parentElement?.insertBefore(container,list);list.append(empty);
    return ()=>{for(const cleanup of cleanups)cleanup();container.remove();empty.remove();clear(seasons);for(const s of seasons)clear(episodes(s));};
  });
}
