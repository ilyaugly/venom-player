const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {publishBuild}=require('../tools/publish-build.cjs');
function fixture(t) {
  const parent=fs.mkdtempSync(path.join(os.tmpdir(),'venom-publish-'));
  t.after(()=>fs.rmSync(parent,{recursive:true,force:true}));
  const dest=path.join(parent,'dist');fs.mkdirSync(dest);
  fs.writeFileSync(path.join(dest,'entry.mjs'),'old');
  fs.writeFileSync(path.join(dest,'obsolete.txt'),'old');
  return {parent,dest};
}
function stage(dir){fs.mkdirSync(dir);fs.writeFileSync(path.join(dir,'entry.mjs'),'new');fs.writeFileSync(path.join(dir,'index.html'),'new');}
test('publishing a successful build replaces only old output',t=>{
  const {parent,dest}=fixture(t);
  assert.equal(publishBuild(dest,dir=>{assert.equal(path.basename(dir),'dist');stage(dir);return 42;}),42);
  assert.equal(fs.readFileSync(path.join(dest,'entry.mjs'),'utf8'),'new');
  assert.equal(fs.existsSync(path.join(dest,'obsolete.txt')),false);
  assert.deepEqual(fs.readdirSync(parent),['dist']);
});
test('failed generation preserves the last usable build',t=>{
  const {parent,dest}=fixture(t);
  assert.throws(()=>publishBuild(dest,dir=>{stage(dir);throw Error('compile failure');}),/compile failure/);
  assert.equal(fs.readFileSync(path.join(dest,'entry.mjs'),'utf8'),'old');
  assert.deepEqual(fs.readdirSync(parent),['dist']);
});
test('missing or rejected output is never published',t=>{
  const {dest}=fixture(t);
  assert.throws(()=>publishBuild(dest,dir=>{fs.mkdirSync(dir);}));
  assert.throws(()=>publishBuild(dest,stage,{validate(){throw Error('verification failure');}}),/verification failure/);
  assert.equal(fs.readFileSync(path.join(dest,'entry.mjs'),'utf8'),'old');
});
