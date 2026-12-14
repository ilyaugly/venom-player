const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
for(const root of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(root,'typed',f+'.mjs')).href);
 test(`blocked playback operations and keyboard are inert (${root})`,async()=>{
  const {play,playPause,setTime,shift,toLive}=await imp('playback/controller');
  const {createPlayerKeysListener}=await imp('ui/player-actions');
  const host={errorScreenActive:true}; // no video or controls: any accidental access throws
  play(host,()=>false,()=>{});playPause(host,'key');setTime(host,12);shift(host,10);toLive(host);
  const key=createPlayerKeysListener({Ay:{rewind:[5,20]}},{e:()=>false});
  for(const code of ['Space','KeyM','KeyF','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyL','KeyI'])key.call(host,{code,target:{nodeName:'BODY'}});
 });
 test(`keyboard help lists real bindings and no hidden shortcuts (${root})`,async()=>{
  const {readKeyboardShortcuts}=await imp('ui/technical-info');const rows=readKeyboardShortcuts();
  assert.deepEqual(rows.map(([key])=>key),['Пробел','M','F','←','→','Shift + ←','Shift + →','↑','↓','L']);
  assert.match(Object.fromEntries(rows).M,/звук/);assert.ok(rows.every(([k])=>k!=='I'&&k!=='K'));
 });
}
