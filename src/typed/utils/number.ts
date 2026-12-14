/** Reconstructed numeric helpers; preserves legacy argument ordering. */
export function roundToStep(value: number, step: number, max?: number): number {
  const rounded = Math.round(value / step) * step;
  return typeof max === 'number' ? Math.min(rounded, max) : rounded;
}
export function floorToStep(value: number, step: number): number {
  return Math.floor(value / step) * step;
}
export function clamp(min: number, max: number, value: number): number {
  return Math.max(min, Math.min(max, value));
}
export function percentage(value: number): string {
  return (100 * value).toFixed(1) + '%';
}
export function rgbToHsl(red: number, green: number, blue: number) {
  red /= 255; green /= 255; blue /= 255;
  const min = Math.min(red, green, blue), max = Math.max(red, green, blue), delta = max - min;
  let hue = delta === 0 ? 0 : max === red ? (green - blue) / delta % 6 : max === green ? (blue - red) / delta + 2 : (red - green) / delta + 4;
  hue = Math.round(60 * hue);
  if (hue < 0) hue += 360;
  const lightness = (max + min) / 2;
  const saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));
  return { hue, saturation: percentage(saturation), lightness: percentage(lightness) };
}
