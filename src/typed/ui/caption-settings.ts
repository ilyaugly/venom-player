import {registerSettingRow} from './settings-contributions';
import {normalizeTheme} from '../themes/theme-selection';
import {CAPTION_STYLE_KEY,colors,defaultCaptionStyle,captionBackground,captionShadow,type CaptionStyle} from '../plugins/caption-model';
import {syncCaptionStyleLink} from './caption-link';
export {syncCaptionStyleLink} from './caption-link';
export function installCaptionSettings(panel:any,doc:Document,theme:unknown,initial:CaptionStyle,apply:(value:CaptionStyle)=>void,defer:(cleanup:()=>void)=>void):void {
  const win=doc.defaultView!;let prefs=initial;
  const label='Оформление субтитров';
  const row=panel._make(label,{show:()=>openMain()},'');
  row.el.appendChild(panel.makeSubMenu(row,label,[],null,()=>{},(v:string)=>v));
  delete panel.dom[label];row.menu.classList.add('vp-caption-settings');row.menu.firstElementChild.appendChild(doc.createTextNode(label));
  row.list.hidden=true;
  const form=doc.createElement('div');form.className='vp-caption-form';row.menu.appendChild(form);
  const preview=doc.createElement('div');preview.className='vp-caption-preview';const sample=doc.createElement('span');sample.textContent='Пример субтитров';preview.appendChild(sample);form.appendChild(preview);
  const fields=doc.createElement('div');fields.className='vp-caption-fields';form.appendChild(fields);
  const pages=doc.createElement('div');pages.className='vp-caption-pages';form.appendChild(pages);
  const header=row.menu.firstElementChild as HTMLElement;
  let selectedPage: HTMLElement|undefined, previousScroll=0, previousFocus:HTMLElement|undefined;
  const scroller=panel.dom.el as HTMLElement;
  scroller.setAttribute('data-vp-caption-theme',normalizeTheme(theme));
  defer(()=>{scroller.removeAttribute('data-vp-caption-theme');panel.dom.cc?.menu?.querySelector('.vp-caption-link')?.remove();});
  row.menu.classList.add('vp-caption-page');
  row.head.classList.add('vp-caption-entry');
  const animate=(el:HTMLElement)=>{if(!win.matchMedia('(prefers-reduced-motion: reduce)').matches && el.animate)el.animate([{opacity:0,transform:'translateX(5px)'},{opacity:1,transform:'translateX(0)'}],{duration:130,easing:'cubic-bezier(.2,.65,.3,1)'});};
  const back=()=>{if(!selectedPage)return false;selectedPage.hidden=true;selectedPage=undefined;fields.hidden=false;header.hidden=false;scroller.scrollTop=previousScroll;animate(fields);previousFocus?.focus({preventScroll:true});return true;};
  const openMain=()=>{back();panel.showSubMenu(row.menu);scroller.scrollTop=0;};
  // The actual menu owns scrolling; no nested scroll containers or fixed-height submenu.
  const stop=(e:Event)=>e.stopPropagation();
  row.menu.addEventListener('wheel',stop,{passive:true});row.menu.addEventListener('touchstart',stop,{passive:true});row.menu.addEventListener('touchmove',stop,{passive:true});
  row.menu.addEventListener('keydown',(e:KeyboardEvent)=>{if(e.key==='Escape'&&back()){e.preventDefault();e.stopPropagation();}else if(e.key!=='Escape')e.stopPropagation();});
  const refreshers: (()=>void)[]=[];
  const refresh=()=>{sample.style.fontFamily=prefs.font;sample.style.fontSize=Math.max(11,16*prefs.scale/100)+'px';sample.style.color=prefs.color;sample.style.backgroundColor=captionBackground(prefs);sample.style.textShadow=captionShadow(prefs);refreshers.forEach(fn=>fn());apply(prefs);};
  const save=()=>{try{win.localStorage.setItem(CAPTION_STYLE_KEY,JSON.stringify(prefs));}catch(_){}refresh();};
  function select<K extends keyof CaptionStyle>(title:string,key:K,options:readonly (readonly [CaptionStyle[K],string])[]){
    const item=panel._make(title,{show:()=>{previousScroll=scroller.scrollTop;previousFocus=item.head;fields.hidden=true;header.hidden=true;page.hidden=false;selectedPage=page;scroller.scrollTop=0;animate(page);page.querySelector<HTMLElement>('[aria-checked="true"]')?.focus({preventScroll:true});}},'');
    delete panel.dom[title];item.el.classList.add('vp-caption-field');item.head.tabIndex=0;item.head.setAttribute('role','button');item.head.setAttribute('aria-label',title);item.head.setAttribute('aria-haspopup','true');item.head.addEventListener('keydown',(e:KeyboardEvent)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();item.head.click();}});fields.appendChild(item.el);
    const page=panel.makeSubMenu(item,title,options.map(([value])=>value),prefs[key],(value:CaptionStyle[K])=>{prefs={...prefs,[key]:value};save();back();},(value:CaptionStyle[K])=>options.find(([v])=>v===value)?.[1]||String(value)) as HTMLElement;
    page.classList.remove('hidden_1uh');page.classList.add('vp-caption-choice');page.hidden=true;pages.appendChild(page);
    const backHead=page.firstElementChild as HTMLElement;backHead.appendChild(doc.createTextNode(title));backHead.tabIndex=0;backHead.setAttribute('role','button');backHead.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();back();},true);backHead.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();back();}});
    const choices=Array.from(item.list.children) as HTMLElement[];item.list.setAttribute('role','radiogroup');item.list.setAttribute('aria-label',title);
    choices.forEach((choice,i)=>{choice.tabIndex=0;choice.setAttribute('role','radio');choice.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choice.click();}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();choices[(i+(e.key==='ArrowDown'?1:choices.length-1))%choices.length].focus();}});});
    refreshers.push(()=>{item.value.textContent=options.find(([v])=>v===prefs[key])?.[1]||'';choices.forEach((choice,i)=>{const checked=options[i][0]===prefs[key];choice.classList.toggle('active_2WE',checked);choice.setAttribute('aria-checked',String(checked));});});
  }
  select('Размер текста','scale',[50,75,100,125,150,175,200].map(n=>[n,n+'%'] as const));
  select('Шрифт','font',[['sans-serif','Без засечек'],['serif','С засечками'],['monospace','Моноширинный']]);
  select('Цвет текста','color',colors.map((c,i)=>[c,['Белый','Жёлтый','Голубой','Зелёный','Красный','Чёрный'][i]] as const));
  select('Цвет фона','background',[['#000000','Чёрный'],['#ffffff','Белый']]);
  select('Непрозрачность фона','opacity',[0,25,50,65,75,100].map(n=>[n,n+'%'] as const));
  select('Контур текста','edge',[['shadow','Тень'],['outline','Обводка'],['none','Нет']]);
  select('Поднять субтитры','offset',[0,5,10,15,20].map(n=>[n,n+'%'] as const));
  const reset=doc.createElement('button');reset.type='button';reset.className='vp-caption-reset';reset.textContent='Сбросить настройки';reset.onclick=()=>{prefs={...defaultCaptionStyle};save();};fields.appendChild(reset);
  const removeSetting=registerSettingRow(panel,'captionStyle',row);
  defer(removeSetting);syncCaptionStyleLink(panel);refresh();
}
