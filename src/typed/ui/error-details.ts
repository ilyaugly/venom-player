/** Player-local error classification and copyable diagnostic reports. */
export type Availability = 'geo' | 'unavailable' | 'blocked';
export interface ErrorInput { code?: string | number; message?: string; by?: string; name?: string; stack?: string; url?: string; kind?: Availability; phase?: "init"; }
export interface ErrorRecord { code: string; message: string; origin: string; kind: string; stack?: string; url?: string; }
export const availability = (value: unknown): value is Availability => value === 'geo' || value === 'unavailable' || value === 'blocked';
/** Do not expose signed media URLs, URL credentials, query parameters or fragments in copied reports. */
export function safeDiagnostic(value: unknown): string {
  return String(value ?? '').replace(/https?:\/\/[^\s<>"']+/gi, raw => {
    try {const u=new URL(raw);return u.origin + u.pathname;} catch (_) {return '[URL]';}
  }).replace(/\b(Bearer\s+)[^\s,;]+/gi,'$1[скрыто]');
}
export function normalizePlayerError(input?: string | ErrorInput): ErrorRecord {
  const item=typeof input==='string'?{message:input}:input||{};
  const message=safeDiagnostic(item.message || (availability(item.kind)?errorPresentation(item.kind).description:'Неизвестная ошибка'));
  const code=String(item.code ?? (/\b(VAST\s+\d+|NETWORK_ERROR|MANIFEST_ERROR|MEDIA_ERROR|UNSUPPORTED|INIT_ERROR)\b/i.exec(message)?.[0]) ?? item.name ?? 'UNKNOWN');
  const origin=safeDiagnostic(item.by || (code.startsWith('VAST')?'VAST':'Player'));
  const shakaCategory=origin.toLowerCase()==='shaka' && /^\d{4}$/.test(code) ? Math.floor(Number(code)/1000) : 0;
  const kind=availability(item.kind)?item.kind: item.phase==='init'?'init': /VAST/i.test(origin+' '+code)?'ad': (shakaCategory===4 || /MANIFEST/i.test(code+' '+message))?'manifest': shakaCategory===1 || /NETWORK/i.test(code+' '+message)||code==='2'?'network': shakaCategory===3 || /DECODE|MEDIA_ERROR/i.test(code+' '+message)||code==='3'?'decode': /UNSUPPORTED|не поддерживается/i.test(code+' '+message)||code==='4'?'unsupported': /INIT|themeLoadFailed|themeWrongVersion|инициализировать/i.test(code+' '+message)?'init':'unknown';
  return {code:safeDiagnostic(code),message,origin,kind,...(item.stack?{stack:safeDiagnostic(item.stack)}:{}),...(item.url?{url:safeDiagnostic(item.url)}:{})};
}
export function errorPresentation(kind:string): {title:string;description:string;icon:string} {
  switch(kind){
    case 'geo':return {title:'Видео недоступно в вашем регионе',description:'Просмотр этого видео ограничен для текущего региона.',icon:'globe'};
    case 'unavailable':return {title:'Плеер недоступен',description:'Воспроизведение сейчас недоступно. Попробуйте позже или обратитесь к администрации сайта.',icon:'unavailable'};
    case 'blocked':return {title:'Просмотр ограничен',description:'Доступ к этому видео ограничен.',icon:'lock'};
    case 'network':return {title:'Ошибка соединения',description:'Не удалось получить данные видео. Проверьте подключение к интернету.',icon:'error'};
    case 'manifest':return {title:'Ошибка загрузки потока',description:'Не удалось прочитать или загрузить данные потока.',icon:'error'};
    case 'decode':return {title:'Ошибка декодирования',description:'Браузер не смог обработать видеоданные.',icon:'error'};
    case 'unsupported':return {title:'Формат не поддерживается',description:'Этот источник не поддерживается текущим браузером или плеером.',icon:'error'};
    case 'init':return {title:'Не удалось запустить плеер',description:'Произошла ошибка инициализации.',icon:'error'};
    case 'ad':return {title:'Ошибка рекламы',description:'Не удалось загрузить или воспроизвести рекламу.',icon:'error'};
    default:return {title:'Ошибка воспроизведения',description:'Не удалось продолжить воспроизведение.',icon:'error'};
  }
}
export function formatErrorReport(errors: ErrorRecord[], rows: ReadonlyArray<readonly [string,string]>): string {
  return ['Venom Player — диагностика',...rows.map(([key,value])=>`${key}: ${safeDiagnostic(value)}`),'',...errors.map((error,index)=>[`${index+1}. ${error.code} (${error.origin})`,error.message,error.url?'Источник: '+error.url:'',error.stack].filter(Boolean).join('\n'))].join('\n');
}
