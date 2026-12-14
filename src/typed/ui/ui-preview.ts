import {browserControlEnabled} from '../browser/control-features';
import {playbackControlEnabled,type PlaybackFeatureId} from '../playback/control-features';
/** Opt-in interface inspector used by the local demo, not a public playback API.
 * Actions open existing components. Error previews are separate native overlays:
 * no media errors, network requests or tracking events are injected. */
export interface UiPreviewAction { id: string; label: string; group: string; run(): void }
export function bindUiPreview(host: any, publish: unknown): void {
  if (typeof publish !== 'function') return;
  const ui=host.ui, cp=host.cp;
  if (!ui || !cp) return;
  const actions: UiPreviewAction[]=[];
  let transient: (()=>void) | undefined, disposed=false;
  const clear=()=>{ const cleanup=transient; transient=undefined; cleanup?.(); };
  const reset=()=>{clear();ui.modals.hide();};
  const add=(id:string,label:string,group:string,run:()=>void,available=true)=>{
    if (!available) return;
    actions.push({id,label,group,run:()=>{if(disposed || host.adDestroyed || host.isAds)return;reset();ui.temporaryShow();run();}});
  };
  const openDropdown=(dd: any)=>{
    const select=dd?.el?.querySelector('select');
    if(select){if(typeof select.showPicker==='function')select.showPicker();else select.focus();}
    else dd?.el?.firstElementChild?.click();
  };
  const settings=cp.settings;
  const openSettings=()=>settings.toggle();
  const controls:Record<string,PlaybackFeatureId>={quality:"quality",sound:"audio-tracks",speed:"playback-speed"};
  const availableControl=(key:string)=>!controls[key]||playbackControlEnabled(host.wrapper,controls[key]);
  add('settings','Настройки','Меню',openSettings,!!settings?.toggle);
  for(const [key,label] of [['quality','Качество'],['speed','Скорость'],['sound','Аудиодорожки'],['cc','Субтитры'],['fit','Размер видео'],['skip','Автопропуск'],['ambient','Подсветка']]){
    const row=settings?.dom?.[key];
    // Query dynamically: streaming tracks can be replaced after ready.
    if(key==='sound' && settings?._soundDD){
      add(key,label,'Меню',()=>{if(availableControl(key))openDropdown(settings._soundDD);});
    } else add(key,label,'Меню',()=>{if(!availableControl(key))return;openSettings();const item=settings.dom[key];if(item?.menu && item?.list?.children.length)settings.showSubMenu(item.menu);},!!row?.menu && !!row?.list?.children.length);
  }
  add('caption-style','Оформление субтитров','Меню',()=>{if(settings.dom.captionStyle){openSettings();settings.dom.captionStyle.head.click();}} ,!!settings?.dom?.captionStyle);
  add('share','Поделиться','Меню',()=>{if(browserControlEnabled(host.wrapper,'share'))cp.share.toggle();},!!cp.share?.toggle);
  add('fold','Дополнительное меню','Меню',()=>cp.fold.toggle(),!!cp.fold?.toggle);
  add('context','Контекстное меню','Меню',()=>{const r=host.wrapper.getBoundingClientRect();const event=new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:r.left+16,clientY:r.top+16});ui.contextMenu.show(event);},!!ui.contextMenu?.show);
  add('technical','Техническая информация','Меню',()=>ui.contextMenu.technicalInfo.show(),!!ui.contextMenu?.technicalInfo);
  add('shortcuts','Горячие клавиши','Меню',()=>ui.contextMenu.keyboardInfo.show(),!!ui.contextMenu?.keyboardInfo);
  add('playlist','Список серий','Меню',()=>{if(cp.playlist.show)cp.playlist.show();else openDropdown(cp.playlist.episodeCtrl || cp.playlist.dropdown);},!!cp.playlist && (!!cp.playlist.show || !!cp.playlist.episodeCtrl || !!cp.playlist.dropdown));
  add('seasons','Сезоны','Меню',()=>openDropdown(cp.playlist.seasonCtrl),!!cp.playlist?.seasonCtrl);
  add('playlist-scroll','Листать серии','Меню',()=>cp.playlist.slide(1),!!cp.playlist?.slide && !cp.playlist?.show);
  add('report','Сообщить об ошибке','Меню',()=>host.communication.requestReport(),!!host.communication?.requestReport);
  add('resume','Продолжить просмотр','Окна',()=>cp.message.resume('Вы остановились на 02:53.',()=>{},()=>{}),!!cp.message?.resume);
  add('message','Сообщение','Окна',()=>cp.message.show('Не удалось выполнить действие.'),!!cp.message?.show);
  add('confirm','Подтверждение','Окна',()=>cp.message.confirm('Подтверждение','Продолжить действие?',()=>{}),!!cp.message?.confirm);
  add('notice','Уведомление','Окна',()=>{ui.notify('Ссылка скопирована');transient=()=>ui._clearPrevNote?.();},!!ui.notify);
  add('loading','Загрузка','Окна',()=>{ui.loading.show();const timer=setTimeout(()=>{ui.loading.hide();transient=undefined;},3000);transient=()=>{clearTimeout(timer);ui.loading.hide();};},!!ui.loading?.show);
  for(const [key,label,value] of [['timeSub','Перемотка назад',10],['timeAdd','Перемотка вперёд',10],['volumeUp','Громкость +',0],['volumeDown','Громкость −',0],['volumeOff','Без звука',0],['volumeOn','Звук включён',0],['pause','Пауза',0],['play','Воспроизведение',0]] as [string,string,number][]){
    add(key,label,'Индикация',()=>ui.showAction(key,value||undefined),!!ui.actionNotifier || (!!ui.tapAnimation && key.startsWith('time')));
  }
  add('play-toggle','Play / Pause','Управление',()=>host.playPause('button click'),!!host.playPause);
  add('mute-toggle','Вкл. / Выкл. звук','Управление',()=>host.toggleMute(),!!host.toggleMute);
  add('fullscreen','Полноэкранный режим','Управление',()=>{if(browserControlEnabled(host.wrapper,'fullscreen'))cp.fullscreen.toggle();},!!cp.fullscreen?.toggle);
  add('pip','Картинка в картинке','Управление',()=>{if(browserControlEnabled(host.wrapper,'picture-in-picture'))cp.pip._toggle?.(true);},!!cp.pip?._toggle);
  for(const [id,label,text] of [
    ['network','Ошибка сети','[TEST] Не удалось загрузить видео (NETWORK_ERROR).'],
    ['manifest','Ошибка потока','[TEST] Не удалось прочитать манифест (MANIFEST_ERROR).'],
    ['decode','Ошибка декодирования','[TEST] Ошибка декодирования видео (MEDIA_ERROR).'],
    ['unsupported','Формат не поддерживается','[TEST] Формат видео не поддерживается (UNSUPPORTED).'],
    ['system','Системная ошибка','[TEST] Не удалось инициализировать плеер (INIT_ERROR).'],
    ['vast','Ошибка VAST 303','[TEST] VAST 303: рекламный сервер не вернул объявление.']
  ]){
    add(id,label,'Ошибки (имитация)',()=>{const overlay=new ui.badNews.constructor(host.wrapper,undefined,host);overlay.add(text).show();transient=()=>{overlay.hide();overlay.el.remove();};},!!ui.badNews);
  }
  for (const [kind,label,code] of [['geo','Геоблокировка','GEO_BLOCKED'],['unavailable','Плеер недоступен','PLAYER_UNAVAILABLE']] as const) {
    add(kind,label,'Заглушки',()=>{const overlay=new ui.badNews.constructor(host.wrapper,undefined,host);overlay.add({kind,code}).show();transient=()=>{overlay.hide();overlay.el.remove();};},!!ui.badNews);
  }
  actions.push({id:'close',label:'Закрыть окна',group:'Управление',run:()=>{if(!disposed&&!host.isAds)reset();}});
  host.use=()=>{disposed=true;clear();publish([]);};
  publish(actions);
}
