const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
for(const dir of ['dist','.build/vite-input']){
 const imp=f=>import(pathToFileURL(path.resolve(dir,'typed',f+'.mjs')).href);
 test(`Chromecast is scoped to its feature and invalidates pending requests (${dir})`,async()=>{
  const {createChromecastControl}=await imp('ui/browser-controls'),{createReactiveValueForContext}=await imp('state/reactive-value'),{activateNativeComponents}=await imp('ui/component-lifecycle');
  const children=[],scripts=[],requests=[];let receiver,loads=0;
  const parent={insertBefore(n){n.remove();children.push(n);n.parentNode=this;}};
  const node=()=>({parentNode:null,setAttribute(){},remove(){const i=children.indexOf(this);if(i>=0)children.splice(i,1);this.parentNode=null;}});
  const doc={head:{appendChild(n){scripts.push(n);}},createTextNode:node};global.document=doc;global.window={};
  const root={ownerDocument:doc,hasAttribute:()=>false,isConnected:true},layout={wrapper:root,Chromecast:{},mount(_slot,n){parent.insertBefore(n);}};
  const sdk={SessionRequest:class{},ApiConfig:class{constructor(_r,_s,cb){receiver=cb;}},media:{DEFAULT_MEDIA_RECEIVER_APP_ID:'x',MediaInfo:class{},LoadRequest:class{}},ReceiverAvailability:{AVAILABLE:1},initialize(){},requestSession(cb){requests.push(cb);}};
  try{
   const mount=createChromecastControl({lB:false},createReactiveValueForContext(),{tT(_tag,props){const n=node();n.onclick=props.onClick;props.ref?.(n);return n;}},'button',{}, {M1(){}},()=>sdk);
   mount(layout,'video.m3u8');assert.equal(scripts.length,0);assert.equal(children.length,1);
   const off=activateNativeComponents(root,'chromecast');assert.equal(scripts.length,1);window.__onGCastApiAvailable(true);receiver(1);assert.equal(children.length,2);
   const stale=children[1];stale.onclick();assert.equal(requests.length,1);off();assert.equal(children.length,1);
   activateNativeComponents(root,'chromecast');assert.equal(scripts.length,1);assert.equal(children.length,2);stale.onclick();assert.equal(requests.length,1);
   requests[0]({loadMedia(){loads++;}});assert.equal(loads,0);children[1].onclick();requests[1]({loadMedia(){loads++;}});assert.equal(loads,1);
  }finally{delete global.document;delete global.window;}
 });
}
