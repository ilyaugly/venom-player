const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
test('build and preview bypass Vite config bundling',()=>{
 const {scripts}=require('../package.json');
 for(const name of ['build:vite:prepared','preview:vite'])assert.match(scripts[name],/--config vite\.config\.mjs --configLoader native(?:\s|$)/);
});
test('native ESM config loads CJS inventory plugin from another cwd',()=>{
 const configUrl=pathToFileURL(path.join(root,'vite.config.mjs')).href;
 const script=`import config from ${JSON.stringify(configUrl)}; import assert from 'node:assert/strict'; const c=config({mode:'shaka'}); assert.equal(c.plugins[0].name,'venom-media-inventory'); let asset; c.plugins[0].generateBundle.call({emitFile(x){asset=x;}},{},{'entry.mjs':{type:'chunk',fileName:'entry.mjs',modules:{}}}); assert.equal(asset.fileName,'media-build.json'); assert.equal(JSON.parse(asset.source).mode,'shaka');`;
 const result=spawnSync(process.execPath,['--input-type=module','-e',script],{cwd:path.dirname(root),encoding:'utf8'});
 assert.equal(result.status,0,result.stderr);
});
