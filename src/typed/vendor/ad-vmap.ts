/** VMAP 1.0 linear scheduling. Content time, never wall-clock time. */
import { expandTrackingMacros } from "./ad-iteration-tracking";
export type VmapOffset = { kind: 'start' | 'end' } | {kind: 'seconds' | 'percent'; value: number};
export type VmapTrackingEvent = 'breakStart'|'breakEnd'|'error';
export interface VmapBreak { id: string; offset: VmapOffset; url: string; repeatAfter?: number; allowMultipleAds?: boolean; inlineXml?: string; tracking?: {event:VmapTrackingEvent;url:string}[] }
const MAX_REPETITIONS = 100;
const MAX_ADS_PER_BREAK = 10;
function httpUrl(value:string, base:string): string | undefined {
  try { const u=new URL(value,base); if (/^https?:$/.test(u.protocol)&&!u.username&&!u.password) return u.href; } catch (_) {} 
}
/** Materialize embedded linear VAST without fetching a data/blob URL. Resolve standard URI fields against the VMAP document. */
export function serializeEmbeddedVast(node:Element, base:string): string {
  const copy=node.cloneNode(true) as Element;
  const fields='VASTAdTagURI,MediaFile,Impression,Error,Tracking,ClickThrough,ClickTracking,CustomClick';
  Array.prototype.forEach.call(copy.querySelectorAll(fields),(el:Element)=>{
    const text=el.textContent?.trim(); if(!text)return;
    const url=httpUrl(text,base); if(!url)throw new Error('VMAP: invalid embedded URI'); el.textContent=url;
  });
  return new XMLSerializer().serializeToString(copy);
}
export interface VmapConfig { xml: string; baseUrl: string }
const NS = 'http://www.iab.net/videosuite/vmap';
export function parseVmapOffset(text: string): VmapOffset | undefined {
  const value = text.trim();
  if (value === 'start' || value === 'end') return {kind:value};
  const percent = /^(\d+(?:\.\d+)?)%$/.exec(value);
  if (percent && Number(percent[1]) <= 100) { const n=Number(percent[1]); return n===0?{kind:'start'}:n===100?{kind:'end'}:{kind:'percent',value:n}; }
  const time = /^(\d{2,}):([0-5]\d):([0-5]\d(?:\.\d+)?)$/.exec(value);
  if (!time) return;
  const seconds = Number(time[1])*3600+Number(time[2])*60+Number(time[3]);
  if (Number.isFinite(seconds)) return {kind:'seconds',value:seconds};
}
function children(node: Element, localName: string): Element[] {
  return Array.prototype.filter.call(node.children,(child:Element)=>child.localName===localName && child.namespaceURI===NS);
}
export function parseVmap(config: VmapConfig, parser = new DOMParser(), serialize = serializeEmbeddedVast): VmapBreak[] {
  if (typeof config.xml !== 'string' || config.xml.length > 1024*1024 || /<!DOCTYPE|<!ENTITY/i.test(config.xml)) throw new Error('VMAP: invalid XML');
  const doc = parser.parseFromString(config.xml,'application/xml');
  const root = doc.documentElement;
  if (!root || doc.getElementsByTagName('parsererror').length || root.localName!=='VMAP' || root.namespaceURI!==NS || root.getAttribute('version')!=='1.0') throw new Error('VMAP: expected VMAP 1.0');
  return children(root,'AdBreak').slice(0,100).reduce((result:VmapBreak[],node,index)=>{
    const offset=parseVmapOffset(node.getAttribute('timeOffset') || '');
    const type=(node.getAttribute('breakType') || '').split(/[,\s]+/);
    if (!offset || type.indexOf('linear')<0) return result;
    const repeatText=node.getAttribute('repeatAfter');
    const repeat=repeatText ? parseVmapOffset(repeatText) : undefined;
    if (repeatText && (!repeat || repeat.kind!=='seconds'||repeat.value<=0||offset.kind==='start'||offset.kind==='end')) return result;
    const source=children(node,'AdSource')[0];
    if (!source || source.getAttribute('followRedirects')==='false') return result;
    const tag=children(source,'AdTagURI')[0], data=children(source,'VASTAdData')[0];
    if (!!tag===!!data) return result;
    let url:string|undefined, inlineXml:string|undefined;
    if(tag){
      const template=tag.getAttribute('templateType');
      if(template && !/^vast(?:[1-4](?:\.\d+)?)?$/i.test(template))return result;
      if(tag.textContent?.trim())url=httpUrl(tag.textContent.trim(),config.baseUrl);
    }else if(data){
      const vast=Array.prototype.find.call(data.children,(el:Element)=>el.localName==='VAST'&&!el.namespaceURI) as Element|undefined;
      if(!vast)return result;
      try{inlineXml=serialize(vast,config.baseUrl);url=httpUrl(config.baseUrl,config.baseUrl);}catch(_){return result;}
    }
    if(!url)return result;
    const item:VmapBreak={id:node.getAttribute('breakId')||String(index+1),offset,url};
    if(inlineXml)item.inlineXml=inlineXml;
    if(repeat?.kind==='seconds')item.repeatAfter=repeat.value;
    if(source.getAttribute('allowMultipleAds')==='true')item.allowMultipleAds=true;
    const tracking=children(node,'TrackingEvents')[0];
    if(tracking)item.tracking=children(tracking,'Tracking').reduce((out:NonNullable<VmapBreak['tracking']>,el)=>{
      const event=el.getAttribute('event'),url=el.textContent?.trim()&&httpUrl(el.textContent.trim(),config.baseUrl);
      if(url&&(event==='breakStart'||event==='breakEnd'||event==='error'))out.push({event,url});return out;
    },[]);
    result.push(item);
    return result;
  },[]);
}
export type VmapPhase = 'pre'|'middle'|'post';
/** Each scheduled occurrence is consumed once, even after backward seeks. */
export class VmapSchedule {
  private entries: {item:VmapBreak; count:number; index:number; firstAt?:number}[];
  constructor(breaks: readonly VmapBreak[]) { this.entries=breaks.map((item,index)=>({item,count:0,index})); }
  take(phase:VmapPhase, time=0, duration=0): VmapBreak | undefined {
    const eligible=this.entries.filter(entry=>entry.count===0||(!!entry.item.repeatAfter&&entry.count<MAX_REPETITIONS)).map(entry=>{
      const o=entry.item.offset;
      const first=entry.firstAt??(o.kind==='start'?0:o.kind==='end'?Infinity:o.kind==='seconds'?o.value:o.kind==='percent'&&Number.isFinite(duration)&&duration>0?duration*o.value/100:NaN);
      const at=first+entry.count*(entry.item.repeatAfter||0);
      return {entry,first,at,phase:o.kind==='start'||at===0?'pre':o.kind==='end'?'post':'middle'};
    }).filter(e=>e.phase===phase && (phase!=='middle'||(Number.isFinite(e.at)&&e.at<=time&&(!Number.isFinite(duration)||e.at<duration))));
    eligible.sort((a,b)=>a.at-b.at||a.entry.index-b.entry.index);
    const next=eligible[0]; if (!next) return;
    next.entry.firstAt=next.first;next.entry.count++;return next.entry.item;
  }
}

interface VmapHost {
  videoElement: {currentTime:number;duration:number;paused:boolean;ended:boolean;seeking:boolean};
  source?: {live?:boolean}; isAds?: boolean; adOnPlay?: (()=>void)|null;
  on(name:string,handler:()=>void):unknown; off(name:string,handler:()=>void):unknown;
  adMode(phase:VmapPhase):void; play():void;
  ads:{rolls?:unknown;vast?:Record<string,any>}; playAd(type:null,autoplay?:boolean):void;
  suppressAd(phase:VmapPhase):boolean;
}
/** VOD only. Uses the existing ad player and its adEnd callback. */
export function bindVmap(host:VmapHost, breaks:readonly VmapBreak[], send:(url:string)=>void = url=>{void fetch(url,{mode:'no-cors',credentials:'omit',keepalive:true}).catch(()=>{});}) {
  const schedule=new VmapSchedule(breaks); let active:VmapPhase|undefined, current:VmapBreak|undefined, closed=false, resume=false, failed=false, postComplete=false;
  let nextEpisode: (()=>void)|undefined;
  const completePost=()=>{postComplete=true;const next=nextEpisode;nextEpisode=undefined;if(!closed)next?.();};
  const track=(event:VmapTrackingEvent,code?:number)=>{for(const t of current?.tracking||[]){if(t.event!==event)continue;try{send(expandTrackingMacros(t.url.replace(/(?:\[|%5B)ERROR_CODE(?:\]|%5D)/gi,'[ERRORCODE]'),code));}catch(_){} }};
  const begin=(phase:VmapPhase,item:VmapBreak)=>{
    active=phase; current=item; failed=false; host.adMode(phase);
    const limit=item.allowMultipleAds?MAX_ADS_PER_BREAK:1;
    const vast={...host.ads.vast,vast:{...host.ads.vast?.vast,inlineXml:item.inlineXml,maxAds:limit}};
    host.ads.rolls={type:phase,urls:[item.url],maxImpressions:limit,vast}; track('breakStart');host.playAd(null,false);
  };
  const live=()=>host.source?.live===true || host.videoElement.duration===Infinity;
  const pre=()=>{host.adOnPlay=null;if(closed||live()||host.isAds||host.suppressAd('pre'))return;const item=schedule.take('pre',0,host.videoElement.duration);if(item){resume=true;begin('pre',item);}};
  const middle=()=>{const v=host.videoElement;if(closed||active||host.isAds||live()||v.paused||v.ended||v.seeking||host.suppressAd('middle'))return;const item=schedule.take('middle',v.currentTime,v.duration);if(item){resume=true;begin('middle',item);}};
  const post=()=>{if(closed||active||host.isAds||postComplete)return;if(live()||host.suppressAd('post')){completePost();return;}const item=schedule.take('post');if(item){resume=false;begin('post',item);}else completePost();};
  host.adOnPlay=pre;host.on('timeupdate',middle);host.on('playing',middle);host.on('ended',post);
  return {
    deferAutoNext(callback:()=>void){if(closed)return;if(postComplete||live())callback();else nextEpisode=callback;},
    fail(code=900){if(!closed&&active&&!failed){failed=true;track('error',code);}},
    finish(phase:string):boolean {
      if(closed||!active||phase!==active)return false;
      track('breakEnd');current=undefined;const v=host.videoElement;const item=schedule.take(active,v.currentTime,v.duration);
      if(item){begin(active,item);return true;}
      active=undefined;if(phase==='post')completePost();else if(resume&&!live()){resume=false;host.play();}return true;
    },
    destroy(){closed=true;nextEpisode=undefined;active=undefined;current=undefined;if(host.adOnPlay===pre)host.adOnPlay=null;host.off('timeupdate',middle);host.off('playing',middle);host.off('ended',post);}
  };
}
