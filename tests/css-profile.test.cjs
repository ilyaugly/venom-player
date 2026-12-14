const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createCssProfile}=require('../tools/css-profile.cjs');
const {manifests,profile}=require('../tools/feature-profile.cjs');
const dir=path.join(__dirname,'../src/standalone/css-modules');
const pattern=/\.push\(\[(\d+),\s*("(?:[^"\\]|\\.)*")/g;
function run(excluded){
 const pass=createCssProfile({...profile('full'),name:excluded.length?'custom':'full',excluded});const input={},output={};
 for(const name of fs.readdirSync(dir).filter(n=>n.endsWith('.mts'))){input[name]=fs.readFileSync(path.join(dir,name),'utf8');output[name]=pass.transform({source:'../css-modules/'+name},input[name]);}
 const report=pass.report();return {input,output,report};
}
const css=(source)=>[...source.matchAll(pattern)].map(m=>JSON.parse(m[2])).join('\n');
test('full CSS is byte-identical; record IDs and locals retained',()=>{
 const {input,output,report}=run([]);assert.deepEqual(output,input);assert.equal(report.removedBytes,0);assert.equal(report.removedRanges,0);
 const custom=run(manifests.map(m=>m.id));assert.ok(custom.report.removedBytes>0);
 for(const name of Object.keys(input)){
  const ids=s=>[...s.matchAll(pattern)].map(m=>m[1]);assert.deepEqual(ids(custom.output[name]),ids(input[name]),name);
  assert.equal(custom.output[name].match(/\.locals\s*=\s*\{[^}]*\}/m)?.[0],input[name].match(/\.locals\s*=\s*\{[^}]*\}/m)?.[0],name);
 }
 assert.equal(custom.report.removedBytes,custom.report.files.flatMap(f=>f.removed).reduce((n,r)=>n+r.bytes,0));
});
test('individual ownership, shared audio/playlist and diagnostics/shortcuts styles',()=>{
 const captions=run(['subtitle-style']);assert.ok(!css(captions.output['themesClassicStylesCss.mts']).includes('data-vp-caption-theme'));assert.ok(css(captions.output['stylesBaseThemeCss.mts']).includes('.vp-search input'));
 const playlist=run(['playlist']);assert.ok(css(playlist.output['themesRuclassicStylesCss.mts']).includes('button.playlist-title'));assert.equal(css(playlist.output['stylesSeasonListCss.mts']),'');
 const both=run(['playlist','audio-tracks']);assert.ok(!css(both.output['themesRuclassicStylesCss.mts']).includes('button.playlist-title'));
 const diagnostic=run(['diagnostics']);assert.ok(css(diagnostic.output['themesRuclassicStylesCss.mts']).includes('.venom-info-table'));
 const noInfo=run(['diagnostics','hotkeys']);assert.ok(!css(noInfo.output['themesRuclassicStylesCss.mts']).includes('.venom-info-table'));
});
test('shared settings, navigation, ad controls and disabled guards retained',()=>{
 const {output}=run(manifests.map(m=>m.id));const cin=css(output['themesRuclassicStylesCss.mts']),base=css(output['stylesBaseThemeCss.mts']);
 assert.ok(cin.includes('button:not(.vp-ruclassic-skip)'));assert.ok(cin.includes('.vp-resume-dialog'));assert.ok(cin.includes('.vp-error-panel'));assert.ok(cin.includes('.panel_6i_ .skip_c5y'));assert.ok(base.includes('data-vp-disable-volume'));assert.ok(base.includes('.dropdown_2c1 .menu_2sa'));assert.ok(css(output['stylesRemainingTimeCss.mts']).includes('.skip_c5y'));
});
test('fail closed on changed CSS or omitted ownership record',()=>{
 const p=createCssProfile({...profile('full'),excluded:['subtitle-style']});const name='themesClassicStylesCss.mts';let original=fs.readFileSync(path.join(dir,name),'utf8');assert.throws(()=>p.transform({source:'../css-modules/'+name},original.replace('data-vp-caption-theme','data-vp-caption-other')),/ownership is stale/);assert.throws(()=>p.report(),/was not linked/);
});
