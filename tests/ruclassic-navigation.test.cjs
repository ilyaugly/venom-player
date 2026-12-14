const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
for(const root of ['dist','.build/vite-input'])test(`Ruclassic episode navigation boundaries and click handler (${root})`,async()=>{
 const {createRuclassicEpisodeButton}=await import(pathToFileURL(path.resolve(root,'typed/ui/player-controls.mjs')).href);
 let result=[],stopped=0,locked=false;
 const doc={createElement(tag){assert.equal(tag,'button');return {setAttribute(k,v){this[k]=v},addEventListener(k,v){this.handler=v},closest(){return locked?{}:null}}}};
 const click=b=>b.handler({stopPropagation(){stopped++}}),change=e=>result.push(e.id),icon='<svg></svg>';
 const prev=createRuclassicEpisodeButton(doc,'prev',undefined,change,icon),next=createRuclassicEpisodeButton(doc,'next',{id:'ep2'},change,icon),blocked=createRuclassicEpisodeButton(doc,'next',{id:'ep3',blocked:true},change,icon);
 assert.equal(prev.disabled,true);assert.equal(prev.className,'playlist-prev');assert.equal(next.disabled,false);assert.equal(next['aria-label'],'Следующая серия');assert.equal(blocked.disabled,true);
 click(prev);click(next);click(blocked);locked=true;click(next);assert.deepEqual(result,['ep2']);assert.equal(stopped,4);
});
test('original episode nav geometry and distinct play / pause states',()=>{
 const css=fs.readFileSync('src/standalone/css-modules/themesRuclassicStylesCss.mts','utf8'),theme=fs.readFileSync('src/standalone/theme-modules/getThemeRuclassic.mts','utf8');
 const icons=JSON.parse(theme.split('const suppliedIcons = ')[1].split('\n};')[0]+'\n}');
 assert.match(icons.prev,/M37 14L19 32L37 50/);assert.match(icons.next,/m27 50 18-18-18-18/);assert.match(icons.playBig,/<rect/);assert.doesNotMatch(icons.pauseBig,/<rect/);assert.match(icons.pauseBig,/data-ruclassic-pause/);assert.doesNotMatch(css,/center_1Q6>\.iconMD_2O8::before/);assert.match(css,/\.center-right_KEQ button:disabled/);assert.match(css,/\.playlist-next::before/);assert.match(css,/\.center-right_KEQ button svg\{width:16px;height:16px/);
});

test('Ruclassic settings stays available on small players and uses no quality badge',()=>{
 const theme=fs.readFileSync('src/standalone/theme-modules/getThemeRuclassic.mts','utf8'),controls=fs.readFileSync('src/typed/ui/playback-controls.ts','utf8');
 assert.match(theme,/slot\('SettingsBtn',\{ruclassic:true\}\)/);assert.match(controls,/e\.SettingsBtn\.ruclassic \? "vp-ruclassic-settings-button" : Ee\.A\.hideOnMini/);
});
