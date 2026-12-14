/** Timeline sprite geometry. Keep rounding and boundary behavior of the recovered player. */
export interface PreviewConfig {firstNum: number; pad: number; src: string; interval: number; spriteSize: number; rowSize: number; width: number; height: number}
export function spriteUrl(index: number, config: Pick<PreviewConfig, 'firstNum'|'pad'|'src'>): string {
  return config.src.replace('${spriteNum}', ('' + (index + config.firstNum)).padStart(config.pad, '0'));
}
export function previewFrame(duration: number, fraction: number, config: Pick<PreviewConfig, 'interval'|'spriteSize'>): {frame: number; sprite: number} {
  const frames = duration / config.interval, sprites = frames / config.spriteSize;
  return {frame: Math.round(frames * fraction), sprite: Math.floor(sprites * fraction)};
}
export function thumbnailStyle(frame: number, config: Pick<PreviewConfig, 'spriteSize'|'rowSize'|'width'|'height'>, clientWidth: number, clientHeight: number) {
  const {spriteSize, rowSize, width, height} = config;
  const index = Math.min(frame % spriteSize, spriteSize - 1), col = index % rowSize, row = Math.floor(index / rowSize);
  const scaleX = clientWidth / width, scaleY = clientHeight / height;
  return {x: col * -width * scaleX + 'px', y: row * -height * scaleY + 'px', size: width * rowSize * scaleX + 'px ' + height * (spriteSize / rowSize) * scaleY + 'px'};
}
export function tooltipBounds(tooltipWidth: number, timelineWidth: number, fraction: number, clamp: (min: number,max: number,value: number)=>number): number {
  const half = tooltipWidth / timelineWidth / 2;
  return clamp(half, 1 - half, fraction);
}
export function updateBuffer(element: Pick<HTMLElement,'childElementCount'|'children'|'appendChild'>, ranges: Array<[number,number]>, clear: (element: unknown)=>unknown, create: ()=>HTMLElement): void {
  if (element.childElementCount != ranges.length) {clear(element); ranges.forEach(()=>{element.appendChild(create());});}
  ranges.forEach((range,index)=>{const style = (element.children[index] as HTMLElement).style; style.left = range[0] + '%'; style.right = range[1] + '%';});
}
