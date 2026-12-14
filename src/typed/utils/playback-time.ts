function padTime(value: number): string {
  return isNaN(value) ? '00' : value.toString().padStart(2, '0');
}
export function formatPlaybackTime(value: number, preserveFalsy?: boolean): string | number {
  if (preserveFalsy && !value) return value;
  value = Math.floor(value);
  const hours = Math.floor(value / 3600);
  const minutes = Math.floor(value / 60) - 60 * hours;
  return (hours ? padTime(hours) + ':' : '') + padTime(minutes) + ':' + padTime(value % 60);
}
export function sumTimeRanges(ranges: Pick<TimeRanges, 'length' | 'start' | 'end'>): number {
  let total = 0;
  for (let index = 0; index < ranges.length; index++) total += ranges.end(index) - ranges.start(index);
  return total;
}
