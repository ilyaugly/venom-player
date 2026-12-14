export const CAPTION_STYLE_KEY = 'vp.captionStyle.v1';
export const colors = ['#ffffff','#ffff00','#00ffff','#00ff00','#ff8080','#000000'] as const;
const fonts = ['sans-serif','serif','monospace'] as const;
const edges = ['shadow','outline','none'] as const;
export interface CaptionStyle { scale: number; font: typeof fonts[number]; color: typeof colors[number]; background: '#000000'|'#ffffff'; opacity: number; edge: typeof edges[number]; offset: number }
export const defaultCaptionStyle: CaptionStyle = {scale:100,font:'sans-serif',color:'#ffffff',background:'#000000',opacity:65,edge:'shadow',offset:0};
function choice<T>(value: unknown, values: readonly T[], fallback: T): T { return values.indexOf(value as T)>=0 ? value as T : fallback; }
export function normalizeCaptionStyle(input: unknown): CaptionStyle {
  const p = (input && typeof input === 'object' ? input : {}) as Partial<CaptionStyle>;
  return {scale:choice(p.scale,[50,75,100,125,150,175,200],100),font:choice(p.font,fonts,'sans-serif'),color:choice(p.color,colors,'#ffffff'),background:choice(p.background,['#000000','#ffffff'] as const,'#000000'),opacity:choice(p.opacity,[0,25,50,65,75,100],65),edge:choice(p.edge,edges,'shadow'),offset:choice(p.offset,[0,5,10,15,20],0)};
}
export function captionBackground(p: CaptionStyle): string {return `rgba(${p.background==='#ffffff'?'255,255,255':'0,0,0'},${p.opacity/100})`;}
export function captionShadow(p: CaptionStyle): string {const c=p.color==='#000000'?'#fff':'#000';return p.edge==='none'?'none':p.edge==='outline'?`-1px -1px 0 ${c},1px -1px 0 ${c},-1px 1px 0 ${c},1px 1px 0 ${c}`:`0 1px 2px ${c},0 2px 4px ${c}`;}
/** Clamp bottom-anchored cues to a safe line; do not move authored top/vertical cues. */
export function safeCaptionLine(line: number|'auto', snap: boolean, height: number, inset: number, fontPx: number): number|'auto' {
  if (!(height>0)) return line;
  if (!snap && typeof line==='number') return Math.min(line,Math.max(0,100-inset/height*100));
  if (line==='auto' || line<0) return (line==='auto'?-1:line)-Math.ceil(Math.max(0,inset-height*.05)/Math.max(1,fontPx*1.15));
  return line;
}
