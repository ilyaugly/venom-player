const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
for(const root of ['dist','.build/vite-input'])test(`seventh theme registered without changing fallback (${root})`,async()=>{
 const {normalizeTheme}=await import(pathToFileURL(path.resolve(root,'typed/themes/theme-selection.mjs')).href);
 for(const name of ['modern','classic','metro','simple','tuber','venom','ruclassic'])assert.equal(normalizeTheme(name),name);
 assert.equal(normalizeTheme('unknown'),'venom');
 const {chunkIds,moduleIds}=await import(pathToFileURL(path.resolve(root,'module-metadata.mjs')).href);
 assert.ok(chunkIds['theme-ruclassic']);assert.ok(moduleIds['themes/ruclassic/interface']);
 assert.ok(fs.existsSync(path.join(root,'factories/theme-ruclassic/themes--ruclassic--interface.mjs')));
});
test('source SVG geometry and scoped styles; existing engine only',()=>{
 const theme=fs.readFileSync('src/standalone/theme-modules/getThemeRuclassic.mts','utf8');const css=fs.readFileSync('src/standalone/css-modules/themesRuclassicStylesCss.mts','utf8');
 assert.doesNotMatch(theme,/getThemeClassic|base\.icons/);assert.match(theme,/M16\.446 9\.158/);assert.match(theme,/slot\('SubtitleBtn'/);assert.match(theme,/slot\('SeekBack'/);
 assert.doesNotMatch(theme,/blob:|<iframe|<script/);assert.match(css,/\.vp-theme-ruclassic\s*\{/);assert.doesNotMatch(css,/:root\{/);assert.match(css,/#2aa1c2/);assert.match(css,/@container \(max-width:420px\)/);
});
