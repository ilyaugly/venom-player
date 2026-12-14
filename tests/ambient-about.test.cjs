const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const {pathToFileURL}=require('node:url');const {spawn}=require('node:child_process');
class El extends EventTarget{
 constructor(doc){super();this.ownerDocument=doc;this.children=[];this.style={};this.offsetWidth=640;this.offsetHeight=360;this.scrollLeft=this.scrollTop=this.clientLeft=this.clientTop=0;this.isConnected=true;this.classes=new Set();this.classList={add:n=>this.classes.add(n),remove:n=>this.classes.delete(n),contains:n=>this.classes.has(n)};}
 setAttribute(){} appendChild(el){return this.insertBefore(el,null);} insertBefore(el,anchor){const i=this.children.indexOf(anchor);this.children.splice(i<0?this.children.length:i,0,el);el.parentElement=this;return el;} remove(){const p=this.parentElement;if(p){p.children.splice(p.children.indexOf(this),1);this.parentElement=null;}}
 getBoundingClientRect(){return {width:this.offsetWidth,height:this.offsetHeight,left:0,top:0};}
}
function environment(){
 const doc=new EventTarget(),win=new EventTarget();let time=0,id=0,draws=0,reads=0,tainted=false;const frames=new Map(),timeouts=new Map();
 doc.defaultView=win;doc.hidden=false;win.performance={now:()=>time};win.localStorage={getItem:()=>null,setItem(){}};win.getComputedStyle=el=>({overflowX:el.clip?'hidden':'visible',overflowY:el.clip?'hidden':'visible',position:el.style.position||'static',isolation:el.style.isolation||'auto'});
 win.setTimeout=(cb,delay)=>{timeouts.set(++id,{cb,at:time+(delay||0)});return id;};win.clearTimeout=id=>timeouts.delete(id);
 doc.createElement=tag=>{const el=new El(doc);el.tag=tag;el.getContext=()=>({drawImage(){draws++;},clearRect(){},getImageData(){reads++;if(tainted)throw Error('SecurityError');},globalAlpha:1});return el;};
 doc.body=new El(doc);doc.documentElement=new El(doc);const parent=doc.createElement('div'),clip=doc.createElement('div'),surface=doc.createElement('div');doc.body.appendChild(parent);parent.appendChild(clip);clip.clip=true;clip.appendChild(surface);
 const video=doc.createElement('video');Object.assign(video,{paused:false,ended:false,seeking:false,readyState:4,videoWidth:640,videoHeight:360,requestVideoFrameCallback(cb){frames.set(++id,cb);return id;},cancelVideoFrameCallback(id){frames.delete(id);}});surface.appendChild(video);
 const host={wrapper:surface,videoElement:video,cp:{},config:{ambientLight:true}};
 return {doc,win,parent,clip,surface,video,host,frames,timeouts,advance(t){time=t;for(const [id,job] of [...timeouts])if(job.at<=t){timeouts.delete(id);job.cb();}const jobs=[...frames.values()];frames.clear();jobs.forEach(cb=>cb(t));},get draws(){return draws;},get reads(){return reads;},set tainted(v){tainted=v;},get layer(){return parent.children.find(x=>x.className==='venom-ambient-light');}};
}
for(const base of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(base,'typed',f+'.mjs')).href);
 test(`Ambient escapes clipping, throttles frames and reads pixels once (${base})`,async()=>{
  const {createAmbientLightPlugin,ambientMount}=await imp('plugins/ambient-light');const e=environment();let change;const dispose=createAmbientLightPlugin((_,enabled,cb)=>{assert.equal(enabled,true);change=cb;return()=>{};}).setup(e.host);assert.equal(ambientMount(e.surface,e.win.getComputedStyle).parent,e.parent);assert.ok(e.layer);assert.equal(e.layer.style.zIndex,'-1');assert.equal(e.parent.style.isolation,'isolate');assert.equal(e.draws,1);assert.equal(e.reads,1);assert.equal(e.frames.size,0);assert.equal(e.timeouts.size,1);e.advance(20);e.advance(999);assert.equal(e.draws,1);e.advance(1000);assert.equal(e.draws,2);assert.equal(e.timeouts.size,1);assert.equal(e.reads,1);e.video.paused=true;e.video.dispatchEvent(new Event('pause'));assert.equal(e.frames.size,0);assert.equal(e.timeouts.size,0);assert.equal(e.layer.style.display,'block');e.doc.hidden=true;e.doc.dispatchEvent(new Event('visibilitychange'));assert.equal(e.layer.style.display,'none');e.doc.hidden=false;e.doc.dispatchEvent(new Event('visibilitychange'));assert.equal(e.layer.style.display,'block');e.host.isAds=true;e.video.dispatchEvent(new Event('pause'));assert.equal(e.layer.style.display,'none');e.host.isAds=false;e.video.paused=false;e.video.dispatchEvent(new Event('playing'));assert.equal(e.layer.style.display,'block');change(false);assert.equal(e.layer,undefined);assert.equal(e.frames.size,0);change(true);assert.ok(e.layer);dispose();assert.equal(e.layer,undefined);assert.equal(e.frames.size,0);assert.notEqual(e.parent.style.isolation,'isolate');
 });
 test(`diffuse geometry, adaptive opacity and low-power profile (${base})`,async()=>{
  const {ambientGeometry,ambientOpacity,ambientProfile}=await imp('plugins/ambient-light');
  const g=ambientGeometry(1176,662);assert.equal(g.blur,106);assert.equal(g.spread,119);assert.equal(g.padding,331);assert.equal(g.sampleWidth,32);assert.equal(g.sampleHeight,18);
  assert.equal(ambientGeometry(640,360,true).sampleWidth,12);assert.equal(ambientGeometry(40,20).blur,32);assert.equal(ambientGeometry(3840,2160).blur,120);
  assert.ok(ambientOpacity('rgb(18, 18, 18)')>.37);assert.ok(ambientOpacity('rgb(255, 255, 255)')<=.121);assert.equal(ambientOpacity('rgba(0, 0, 0, 0)'),undefined);
  assert.deepEqual(ambientProfile(8,8),{economy:false,interval:1000,fade:720});assert.deepEqual(ambientProfile(4,8),{economy:true,interval:1800,fade:1000});assert.equal(ambientProfile(8,8,true).fade,0);
 });
 test(`two buffers alternate with one shared blur and no per-frame callbacks (${base})`,async()=>{
  const {createAmbientLightPlugin}=await imp('plugins/ambient-light');const e=environment();const dispose=createAmbientLightPlugin(()=>()=>{}).setup(e.host);
  const field=e.layer.children[0], [a,b]=field.children;assert.equal(field.children.length,2);assert.equal(a.width,32);assert.equal(b.height,18);assert.equal(field.style.filter,'blur(58px)');assert.equal(e.layer.style.opacity,'0.4');assert.match(e.layer.style.maskImage,/transparent 85%/);assert.equal(a.style.zIndex,'1');assert.equal(a.style.opacity,'1');assert.equal(b.style.opacity,'0');
  e.advance(999);assert.equal(e.draws,1);e.advance(1000);assert.equal(b.style.zIndex,'1');assert.equal(b.style.transition,'opacity 720ms linear');assert.equal(a.style.opacity,'1');e.advance(2000);assert.equal(a.style.zIndex,'1');assert.equal(a.style.transition,'opacity 720ms linear');assert.equal(e.draws,3);assert.equal(e.reads,1);
  e.doc.fullscreenElement=e.surface;e.doc.dispatchEvent(new Event('fullscreenchange'));assert.equal(e.layer.style.display,'none');assert.equal(e.timeouts.size,0);e.doc.fullscreenElement=null;e.doc.dispatchEvent(new Event('fullscreenchange'));assert.equal(e.layer.style.display,'block');assert.equal(a.style.transition,'none');
  e.doc.pictureInPictureElement=e.video;e.video.dispatchEvent(new Event('enterpictureinpicture'));assert.equal(e.layer.style.display,'none');e.doc.pictureInPictureElement=null;e.video.dispatchEvent(new Event('leavepictureinpicture'));assert.equal(e.layer.style.display,'block');dispose();assert.equal(e.timeouts.size,0);assert.equal(e.frames.size,0);assert.equal(a.width,0);assert.equal(b.width,0);
 });
 test(`low-power timer and fallback without video frame callback (${base})`,async()=>{
  const {createAmbientLightPlugin}=await imp('plugins/ambient-light');const e=environment();e.win.navigator={hardwareConcurrency:2};delete e.video.requestVideoFrameCallback;delete e.video.cancelVideoFrameCallback;
  const dispose=createAmbientLightPlugin(()=>()=>{}).setup(e.host);assert.equal(e.layer.children[0].children[0].width,12);e.advance(1799);assert.equal(e.draws,1);e.advance(1800);assert.equal(e.draws,2);assert.equal(e.frames.size,0);e.video.seeking=true;e.video.dispatchEvent(new Event('seeking'));assert.equal(e.layer.style.display,'none');assert.equal(e.timeouts.size,0);e.video.seeking=false;e.video.dispatchEvent(new Event('seeked'));assert.equal(e.layer.style.display,'block');dispose();assert.equal(e.timeouts.size,0);
 });
 test(`Ambient releases tainted canvas and recovers on new source (${base})`,async()=>{
  const {createAmbientLightPlugin}=await imp('plugins/ambient-light');const e=environment();e.tainted=true;const settings=[];const dispose=createAmbientLightPlugin(()=> (...args)=>settings.push(args)).setup(e.host);assert.equal(e.layer,undefined);assert.equal(e.frames.size,0);assert.deepEqual(settings.at(-1),[true,true]);e.tainted=false;e.video.dispatchEvent(new Event('loadstart'));assert.ok(e.layer);assert.deepEqual(settings.at(-1),[true,false]);assert.equal(e.reads,2);dispose();
 });
 test(`compact about panel with optimized logo and keyboard toggle (${base})`,async()=>{
  const {createAboutPanelClass}=await imp('ui/player-controls');const e=environment();let mounted;
  const g={tT(tag,props,...children){const el=e.doc.createElement(tag);if(props?.style)Object.assign(el.style,props.style);for(const child of children){if(child instanceof El)el.appendChild(child);else el.textContent=String(child);}return el;},WU(el){el.classList.remove('hidden');},SU(el){el.classList.add('hidden');return true;}};
  const Panel=createAboutPanelClass(g,{}, {A:{hidden:'hidden'}},{},()=>e.doc.createElement('button'),{rE:'v1beta'}, {A:x=>x});
  const panel=new Panel({wrapper:e.surface,AboutMenu:'about',mount(slot,el){assert.equal(slot,'about');mounted=el;}});assert.equal(mounted,panel.el);assert.equal(panel.el.style.width,undefined);assert.equal(panel.el.style.maxHeight,undefined);
  const inner=panel.el.children[0];assert.equal(inner.style.width,'min(18em, calc(100% - 24px))');assert.equal(inner.style.maxHeight,'calc(100% - 24px)');assert.equal(inner.children.length,2);
  const img=inner.children[0].children[0];assert.equal(img.tag,'img');assert.match(img.src,/^data:image\/webp;base64,/);const logo=Buffer.from(img.src.split(',')[1],'base64');assert.ok(logo.length<20000);assert.equal(logo.toString('ascii',8,12),'WEBP');
  assert.deepEqual(inner.children[1].children[0].children.map(x=>x.textContent),['Версия плеера','v1beta','Автор форка','ilyaugly']);
  panel.toggle();assert.ok(!panel.el.classList.contains('hidden'));panel.toggle();assert.ok(panel.el.classList.contains('hidden'));panel.show();panel.hide();panel.toggle();assert.ok(!panel.el.classList.contains('hidden'));
 });
 test(`KeyI respects input, modifiers and repeat (${base})`,async()=>{
  const {createPlayerKeysListener}=await imp('ui/player-actions');let toggles=0,prevented=0;
  const fn=createPlayerKeysListener({Ay:{rewind:[5,10]}},{e:()=>false});const host={ui:{},videoElement:{},cp:{aboutMenu:{toggle(){toggles++;}}},hasNode:t=>!!t.inside};
  const press=(over={})=>fn.call(host,{target:{nodeName:'BODY'},code:'KeyI',key:'i',shiftKey:false,preventDefault(){prevented++;},...over});
  press();press({target:{nodeName:'DIV',inside:true},key:'ш'});assert.equal(toggles,2);assert.equal(prevented,2);
  for(const options of [{repeat:true},{ctrlKey:true},{metaKey:true},{altKey:true},{defaultPrevented:true},{target:{nodeName:'INPUT',inside:true}},{target:{nodeName:'TEXTAREA',inside:true}},{target:{nodeName:'SELECT',inside:true}},{target:{nodeName:'DIV',inside:true,isContentEditable:true}},{target:{nodeName:'DIV',inside:false}}])press(options);
  assert.equal(toggles,2);assert.equal(prevented,2);host.cp={};press();assert.equal(toggles,2);
 });
}
test('About is not rendered in settings and built-in versions agree',()=>{
 const root=path.resolve(__dirname,'..');const source=fs.readFileSync(path.join(root,'src/typed/ui/settings-panel.ts'),'utf8');assert.doesNotMatch(source,/this\._make\("about"/);assert.doesNotMatch(source,/this\.dom\.fit\.el, this\.dom\.about\.el/);const versions=path.join(root,'src/standalone/theme-modules');for(const file of fs.readdirSync(versions).filter(x=>/^getTheme(?:Venom|Modern|Classic|Tuber|Metro|Simple)\.mts$|^getDefaultOptions\.mts$/.test(x))){const code=fs.readFileSync(path.join(versions,file),'utf8');assert.doesNotMatch(code,/"0\.3\.8"/);assert.match(code,/= "v1beta"/);}assert.equal(require('../package.json').version,'1.0.0-beta');
});
