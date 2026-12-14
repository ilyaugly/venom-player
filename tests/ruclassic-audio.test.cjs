const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
for(const root of ['dist','.build/vite-input'])test(`Ruclassic audio labels preserve source values (${root})`,async()=>{
 const {formatRuclassicAudioLabel}=await import(pathToFileURL(path.resolve(root,'typed/ui/player-controls.mjs')).href);
 assert.equal(formatRuclassicAudioLabel('en'),'Английский');assert.equal(formatRuclassicAudioLabel('und'),'Аудиодорожка');assert.equal(formatRuclassicAudioLabel('LostFilm (Проф. многоголосый)'),'LostFilm (Проф. многоголосый)');assert.equal(formatRuclassicAudioLabel('ja'),'Японский');
});
test('native playlist and opaque settings are limited to Ruclassic',()=>{
 const css=fs.readFileSync('src/standalone/css-modules/themesRuclassicStylesCss.mts','utf8'),theme=fs.readFileSync('src/standalone/theme-modules/getThemeRuclassic.mts','utf8');
 assert.match(theme,/slot\('Playlist',\{kind:'dropdown',ruclassic:true\}\),slot\('AudioTracks',\{ruclassic:true\}\)/);
 assert.match(css,/\.vp-ruclassic-settings\{background:#1a1a1a/);assert.doesNotMatch(css,/rgba\(26,26,26,\.8\)|rgba\(43,43,43,\.8\)/);
 assert.match(css,/\.playlist-dropdown button\.is-active\{background:var\(--ruclassic-menu-hover\)/);assert.match(css,/\.playlist-group\.is-open \.playlist-dropdown\{visibility:visible;top:37px/);assert.match(css,/padding:7px 25px 7px 11px/);assert.match(css,/\.vp-ruclassic-season-list>\.playlist-group\{flex:0 0 auto/);
});
