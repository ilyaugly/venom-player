'use strict';
// Maintainer-only: regenerate reviewed rule ranges after editing skin CSS.
// PostCSS is supplied by Vite's development dependencies. Build itself uses no parser dependency.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const postcss=require('postcss');
const dir=path.resolve(__dirname,'../src/standalone/css-modules');
const whole={stylesAlertCss:['notifications'],stylesBlinkCss:['notifications'],stylesCenterOverlayCss:['notifications'],stylesEpisodeSliderCss:['playlist'],stylesSeasonListCss:['playlist'],stylesPopupCss:['auto-next'],stylesCenterMenuCss:['context-menu'],stylesMenuCss:['context-menu']};
function owners(file,selector){
 // Shared selectors are retained unless every alternative requires the same feature(s).
 // These rules are scoped to the listed source modules, not arbitrary plugin CSS.
 const base=file==='stylesBaseThemeCss', cin=file==='themesRuclassicStylesCss';
 if((base||file.startsWith('themes'))&&/vp-caption|data-vp-caption-theme/.test(selector)&&!selector.includes('.dropdown_2c1'))return ['subtitle-style'];
 if(base&&/vp-search/.test(selector)&&!selector.includes(':not(.vp-search-force-open)')&&!selector.includes('data-vp-disable-'))return ['playlist-search'];
 if((base||cin||file==='stylesSliderCss')&&/\.timeline_3iH\b/.test(selector))return ['timeline'];
 if((base||cin||file==='stylesSliderCss')&&/\.sound_Hhk\b|\.vertical_3kz\b/.test(selector))return ['volume'];
 if(file==='stylesButtonGroupCss'){
  if(/\.toTv_1V2\b/.test(selector))return ['chromecast'];
  if(/\.quality_25l\b/.test(selector))return ['quality'];
  if(/\.skip_ktB\b|\.skipIcon_3Di\b/.test(selector))return ['skip-intro'];
 }
 if(file==='stylesMenuIconCss'&&selector.startsWith('.share_2zs'))return ['share'];
 if(cin){
  if(selector.includes('.vp-ruclassic-audio'))return ['audio-tracks'];
  if(selector.includes('.vp-ruclassic-context')&&!selector.includes(':has(:is('))return ['context-menu'];
  if(selector.includes('.share_2zs')&&!selector.includes(':has(:is(')&&!selector.includes('.bottom_dUl'))return ['share'];
  if(selector.includes('.alert_1aL'))return ['notifications'];
  if(selector.includes('.vp-ruclassic-skip')&&!selector.includes(':not(.vp-ruclassic-skip)'))return ['skip-intro'];
  if(selector.includes('.playlist-nav')&&selector.includes('.playlist-next'))return ['episode-navigation'];
  if(selector.includes('.venom-keyboard-info'))return ['hotkeys'];
  if(/\.venom-(?:technical-info|info-header|info-body|info-table)\b/.test(selector)&&!selector.includes('.controls_11s')&&!selector.includes(':has(:is('))return ['diagnostics','hotkeys'];
  // The Ruclassic audio dropdown reuses playlist markup; keep it if either is present.
  if(/\.playlist-(?:group|title|dropdown)\b|\.vp-ruclassic-season-list\b/.test(selector)&&!selector.includes(':has(')&&!selector.includes('.bottom_dUl')&&!selector.includes('.share_2zs'))return ['playlist','audio-tracks'];
 }
 // Seek thumbnails are also used by episode navigation, so these styles are shared.
 if(file==='stylesTooltipCss'&&selector.includes('.preview-container_4y2'))return ['timeline','episode-navigation'];
 return null;
}
const manifest={version:1,records:[]};
for(const filename of fs.readdirSync(dir).filter(f=>f.endsWith('.mts')).sort()){
 const file=filename.slice(0,-4),source=fs.readFileSync(path.join(dir,filename),'utf8');let index=0;
 for(const m of source.matchAll(/\.push\(\[(\d+),\s*("(?:[^"\\]|\\.)*")/g)){
  const css=JSON.parse(m[2]),ranges=[]; const tree=postcss.parse(css);
  if(whole[file])ranges.push({start:0,end:css.length,owners:whole[file],selector:'<entire record>'});
  else tree.walkRules(rule=>{if(rule.parent.type==='atrule'&&/keyframes$/i.test(rule.parent.name))return;const own=owners(file,rule.selector);if(own)ranges.push({start:rule.source.start.offset,end:rule.source.end.offset,owners:own,selector:rule.selector});});
  if(ranges.length)manifest.records.push({file:filename,index,id:Number(m[1]),sha256:crypto.createHash('sha256').update(css).digest('hex'),ranges});index++;
 }
}
fs.writeFileSync(path.join(__dirname,'css-ownership.json'),JSON.stringify(manifest,null,2)+'\n');
console.log('Reviewed CSS records:',manifest.records.length,'ranges:',manifest.records.reduce((n,r)=>n+r.ranges.length,0));
