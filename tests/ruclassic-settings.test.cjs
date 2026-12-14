const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
for(const root of ['dist','.build/vite-input']){
 test(`Ruclassic reference labels and order without changing values (${root})`,async()=>{
  const {ruclassicSettingLabel:label,ruclassicQualityOrder:order}=await import(pathToFileURL(path.resolve(root,'typed/ui/settings-panel.mjs')).href);
  const fallback=v=>v==='auto'?'Авто':`${v}p`;
  assert.equal(label('quality',1080,fallback),'1080p FullHD');assert.equal(label('quality','720',fallback),'720p HD');assert.equal(label('quality',480,fallback),'480p');assert.equal(label('quality','auto',fallback),'Авто');
  assert.equal(label('speed',1,String),'Обычная');assert.equal(label('speed',1.5,String),'1.5');assert.equal(label('fit','contain',String),'100%');assert.equal(label('fit','cover',String),'cover');
  const list=['auto',360,480,720,1080];assert.deepEqual(list.slice().sort((a,b)=>order(a)-order(b)),[1080,720,480,360,'auto']);assert.deepEqual(list,['auto',360,480,720,1080]);
 });
}
test('original menu geometry and scoped settings styling',()=>{
 const s=fs.readFileSync('src/typed/ui/settings-panel.ts','utf8'),css=fs.readFileSync('src/standalone/css-modules/themesRuclassicStylesCss.mts','utf8');
 assert.match(s,/this\._layout\.ruclassic \? ruclassicArrow/);assert.match(s,/l\.ruclassic \? ruclassicBack/);assert.match(s,/l\.ruclassic \? ruclassicDot/);assert.match(s,/vp-ruclassic-empty-setting/);assert.match(s,/this\._layout\.ruclassic\) this\.dom\.el\.scrollTop=0/);
 assert.match(css,/\.vp-theme-ruclassic \.vp-ruclassic-settings/);assert.match(css,/padding:7px 15px/);assert.match(css,/color:#00adef/);assert.match(css,/background:#2b2b2b/);assert.match(css,/max-height:min\(320px/);assert.doesNotMatch(css,/backdrop-filter:/);
});
