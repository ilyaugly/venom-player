/** Geometry and state of the existing slider controls, with legacy edge cases preserved. */
interface SliderHost {
  el: Pick<HTMLElement, 'getBoundingClientRect' | 'clientHeight' | 'clientWidth'>;
  isVertical: boolean;
  isDragging: boolean;
  progress: {style: Pick<CSSStyleDeclaration, 'height' | 'width'>};
  changeHandler: (value: number) => unknown;
  step(value: number): number;
  change(event: PointerPosition, callback: (value: number) => unknown): void;
  getHoveredValue(event: PointerPosition): number;
}
interface PointerPosition {clientX: number; clientY: number}
export function onHover(host: SliderHost, event: PointerPosition, start = false): void {
  if (start) host.isDragging = true;
  if (host.isDragging) host.change(event, host.changeHandler);
}
export function endDrag(host: SliderHost): void {host.isDragging = false;}
export function change(host: SliderHost, event: PointerPosition, callback: (value: number) => unknown = value => value): void {
  callback(host.getHoveredValue(event));
}
export function hoveredValue(host: SliderHost, event: PointerPosition): number {
  const element = host.el, vertical = host.isVertical, rect = element.getBoundingClientRect();
  const fraction = (vertical ? event.clientY - rect.top : event.clientX - rect.left) / (vertical ? element.clientHeight : element.clientWidth);
  return host.step(vertical ? 1 - fraction : fraction);
}
export function step(value: number): number {return value > 1 ? 1 : value;}
export function update(host: SliderHost, value: number): void {host.progress.style[host.isVertical ? 'height' : 'width'] = 100 * value + '%';}
