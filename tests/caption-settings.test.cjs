const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
for(const root of ['dist','.build/vite-input']){
 const load=()=>import(pathToFileURL(path.resolve(root,'typed/ui/caption-style.mjs')).href);
 test(`caption preferences validate and sanitize stored values (${root})`,async()=>{
  const {normalizeCaptionStyle,defaultCaptionStyle,captionBackground,captionShadow}=await load();
  assert.deepEqual(normalizeCaptionStyle({scale:-100,font:'bad',color:'red;}',background:'bad',opacity:500,edge:'bad',offset:99}),defaultCaptionStyle);
  const prefs=normalizeCaptionStyle({scale:150,font:'serif',color:'#ffff00',background:'#ffffff',opacity:25,edge:'outline',offset:10});
  assert.equal(prefs.scale,150);assert.equal(prefs.font,'serif');assert.equal(prefs.offset,10);assert.equal(captionBackground(prefs),'rgba(255,255,255,0.25)');assert.match(captionShadow(prefs),/-1px -1px/);
 });
 test(`safe caption line honors original placement and bottom clearance (${root})`,async()=>{
  const {safeCaptionLine}=await load();assert.equal(safeCaptionLine('auto',true,400,20,20),-1);assert.equal(safeCaptionLine('auto',true,400,80,20),-4);assert.equal(safeCaptionLine(-2,true,400,80,20),-5);
  assert.equal(safeCaptionLine(2,true,400,80,20),2);assert.equal(safeCaptionLine(10,false,400,80,20),10);assert.equal(safeCaptionLine(98,false,400,80,20),80);assert.equal(safeCaptionLine('auto',true,0,20,10),'auto');
 });
}
