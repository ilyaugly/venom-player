const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
for(const root of ['dist','.build/vite-input']) {
 const imp=f=>import(pathToFileURL(path.resolve(root,'typed',f+'.mjs')).href);
 test(`LIVE label is passive and independent of playback position (${root})`,async()=>{
  const {createLiveIndicatorClass}=await imp('ui/season-controls');let mounted,clicks=0;
  const dom={tT(tag,props,...children){const classes=new Set((props.class||'').split(' '));const el={tag,props,children,attrs:{},classList:{toggle(name,on){on?classes.add(name):classes.delete(name);},contains:name=>classes.has(name)},setAttribute(k,v){this.attrs[k]=v;}};props.ref?.(el);return el;}};
  const Live=createLiveIndicatorClass({A:x=>x},dom,{main:'outer',button:'btn',live:'active',inner:'label'},{button:'base'},{Q:{online:'Онлайн',goLive:'К прямому эфиру'}});
  const indicator=new Live({Live:'live',mount(slot,el){assert.equal(slot,'live');mounted=el;}},()=>clicks++);
  const button=mounted.children[0];assert.equal(button.children.length,1);assert.deepEqual(button.children[0].children,['LIVE']);assert.ok(button.classList.contains('active'));
  indicator.update(false);assert.ok(button.classList.contains('active'));assert.deepEqual(button.children[0].children,['LIVE']);assert.equal(button.tag,'span');assert.equal(button.props.onClick,undefined);assert.equal(button.props.title,undefined);assert.equal(button.props['aria-label'],'LIVE');assert.equal(clicks,0);indicator.update(true);assert.ok(button.classList.contains('active'));
 });
 test(`manual quality preserves two segments, avoids redundant selection and keeps short buffer (${root})`,async()=>{
  const {ShakaSource}=await imp('media/shaka-engine');let abr=true,maxSegmentDuration=4,ranges=[[0,40]],fail=false;const calls=[];
  const tracks=[{active:true,width:640,height:360,bandwidth:5e5},{active:false,width:1280,height:720,bandwidth:2e6}];
  const video={currentTime:10,playbackRate:1,buffered:{get length(){return ranges.length},start:i=>ranges[i][0],end:i=>ranges[i][1]}};
  const sdk={attach:async()=>{},load:async()=>{},destroy:async()=>{},getAudioTracks:()=>[],getTextTracks:()=>[],getVideoTracks:()=>tracks.map(t=>({...t})),selectVideoTrack(t,clear,margin){calls.push([t.height,clear,margin]);if(fail)throw Error('switch failed');tracks.forEach(x=>x.active=x.height===t.height)},isAbrEnabled:()=>abr,setAbrEnabled(v){abr=v;return true},isLive:()=>false,seekRange:()=>({start:0,end:100}),getStats:()=>({maxSegmentDuration}),subscribe:()=>()=>{}};
  const source=new ShakaSource(video,sdk,()=>{});await source.load({kind:'hls',url:'/sample.m3u8'});const [lo,hi]=source.getTracks().qualities.map(t=>t.id);
  source.selectQuality(hi);assert.deepEqual(calls,[[720,true,8]]);assert.equal(abr,false);source.selectQuality(hi);assert.equal(calls.length,1);
  ranges=[[0,13],[25,70]];source.selectQuality(lo);assert.deepEqual(calls.at(-1),[360,false,0]);
  maxSegmentDuration=NaN;ranges=[[0,40]];source.selectQuality(hi);assert.deepEqual(calls.at(-1),[720,false,0]);
  maxSegmentDuration=4;video.playbackRate=2;source.selectQuality(lo);assert.deepEqual(calls.at(-1),[360,true,16]);
  source.selectQuality('auto');fail=true;assert.throws(()=>source.selectQuality(hi),/switch failed/);assert.equal(abr,true);await source.destroy();
 });
}
