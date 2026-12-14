/** View logic reconstructed from the legacy remaining-time control. */
interface TimeDisplay {
  duration: number;
  currentTime: number;
  isCountdown: boolean;
  withTotal: boolean;
  el: {innerHTML: string; textContent: string | null};
  update(duration: number, time: number): void;
}
export function updateTime(host: TimeDisplay, duration: number, time: number, format: (time: number) => string, placeholder: string): void {
  host.duration = duration;
  host.currentTime = time;
  if (host.isCountdown) {
    const remaining = duration - time;
    host.el.innerHTML = remaining ? '-' + format(remaining) : placeholder;
  } else if (host.withTotal && duration) {
    const total = format(duration);
    host.el.textContent = time ? format(time) + ' / ' + total : total;
  } else {
    host.el.innerHTML = time ? format(time) : placeholder;
  }
}
export function toggleTime(host: TimeDisplay, persist: (key: string, value: boolean) => unknown): void {
  if (host.isCountdown) host.isCountdown = false;
  else if (host.withTotal) { host.withTotal = false; host.isCountdown = true; }
  else host.withTotal = true;
  host.update(host.duration, host.currentTime);
  persist('.isCountdown', host.isCountdown);
  persist('.withTotal', host.withTotal);
}
