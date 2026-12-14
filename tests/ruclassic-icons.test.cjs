const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
test('Ruclassic has its own icon map and separate play slot',()=>{
 const s=fs.readFileSync('src/standalone/theme-modules/getThemeRuclassic.mts','utf8');
 assert.doesNotMatch(s,/getThemeClassic|base\.icons|base\.version/);
 const icons=JSON.parse(s.split('const suppliedIcons = ')[1].split('\n};')[0]+'\n}');
 for(const name of ['play','pause','playBig','pauseBig','settings','volumeOn','volumeOff','volumeUp','volumeDown','timeAdd','timeSub','skip','fullScreenEnter','fullScreenLeave','pipIn','pipOut','nextBig','next','prev','share','download'])assert.match(icons[name],/<svg/);
 assert.match(s,/slot\('Play',\{ruclassic:true\}\),slot\('Timeline'/);
 assert.match(s,/slot\('BottomLeft',null,slot\('Live'/);
});
test('original settings order and optional caption row are skin-specific',()=>{
 const s=fs.readFileSync('src/typed/ui/settings-panel.ts','utf8');
 assert.match(s,/a\.Settings\.ruclassic \? this\.dom\.fit\.el : this\.dom\.speed\.el/);
 assert.match(s,/this\._layout\.ruclassic && e === "cc" && i\.fit\.el/);
});
