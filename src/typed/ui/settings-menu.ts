/** Settings selection and persistence, preserving legacy order of callbacks. */
interface SettingsHost {
  hide(): unknown; message: {show(value: unknown): unknown};
  changeQuality(value: unknown): unknown; updateQuality(value: unknown): unknown;
  isSpeedRestricted(value: unknown): unknown; markSpeed(value: unknown): unknown; changeSpeed(value: unknown): unknown;
}
export function selectQuality(host: SettingsHost, value: unknown, restrict: (value: unknown)=>unknown, persist: (value: unknown)=>unknown): unknown {
  host.hide(); const restriction = restrict(value);
  if (restriction) return host.message.show(restriction);
  host.changeQuality(value); host.updateQuality(value); persist(value);
}
export function selectSpeed(host: SettingsHost, value: unknown, persist: (value: unknown)=>unknown): void {
  host.hide(); if (!host.isSpeedRestricted(value)) {host.markSpeed(value); host.changeSpeed(value); persist(value);}
}
interface QualityHost {qualities: unknown[]; currentQuality: unknown; mark(index: number, key: string, value: unknown): unknown; button: {setIcon(value: unknown): unknown}}
export function updateQuality(host: QualityHost, value: unknown, index?: number): void {
  if (index != null) value = host.qualities[index];
  else index = host.qualities.findIndex(item => item == value);
  host.currentQuality = value; host.mark(index,'quality',value); host.button.setIcon(value);
}
interface SpeedHost {nativeRows?:{has(key:string):boolean};dom: {speed: {list?: unknown}}; speeds: unknown[]; mark(index: number,key:string,value:unknown): unknown}
export function markSpeed(host: SpeedHost, value: unknown): void {if (host.dom.speed.list||host.nativeRows?.has("speed")) host.mark(host.speeds.findIndex(item=>item == value),'speed',value);}
