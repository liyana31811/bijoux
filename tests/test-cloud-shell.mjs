import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const shell=fs.readFileSync('shell/index.html','utf8');
const game=fs.readFileSync('index.html','utf8');
const declaration=h=>JSON.parse(h.match(/<script id="aru-miniapp" type="application\/json">([\s\S]*?)<\/script>/)[1]);
assert.deepEqual(declaration(shell),declaration(game));
const fullManifest=JSON.parse(fs.readFileSync('manifest.json','utf8')),cloudManifest=JSON.parse(fs.readFileSync('shell/manifest.json','utf8'));
for(const key of ['iconSymbol','iconMaterial','iconScale','iconShowsNote','iconShowsTitle','style'])assert.equal(cloudManifest[key],fullManifest[key]);
const nativeStyle=game.match(/<style id="bijoux-loading-style">([\s\S]*?)<\/style>/)[1];
const bg=nativeStyle.match(/--bijoux-loading-bg:([^;}]+)/)[1],ink=nativeStyle.match(/#bijoux-loading\{[^}]*color:(#[0-9a-fA-F]{6});/)[1];
assert.ok(shell.includes('background:'+bg));assert.ok(shell.includes('color:'+ink));
const label='<div id="bijoux-loading" role="status"><b>Loading...</b></div>';
assert.ok(shell.includes(label));assert.ok(game.includes(label));assert.equal(shell.match(/<style id="bijoux-loading-style">([\s\S]*?)<\/style>/)[1],nativeStyle);
assert.match(nativeStyle,/html:not\(\[data-first-frame\]\)\{background:var\(--bijoux-loading-bg\)\}/);assert.match(nativeStyle,/#bijoux-loading\{[^}]*background:var\(--bijoux-loading-bg\)/);
assert.match(nativeStyle,/font:400 34px\/1.6 "Pinyon Script"/);
assert.match(nativeStyle,/animation:shellB 2.4s ease-in-out infinite/);assert.match(nativeStyle,/opacity:\.65/);assert.match(nativeStyle,/transform:translateY\(-5dvh\)/);assert.match(game,/--loading-pulse-delay/);assert.match(shell,/__bijouxLoadingPulse=/);assert.match(nativeStyle,/src:url\(data:font\/woff2;base64,/);assert.match(nativeStyle,/SIL OPEN FONT LICENSE/);
assert.doesNotMatch(shell,/id="shellLoad"|__GAME_SIZE__|外壳卡小样|100%<\/p>/);
const script=[...shell.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
const fixture='<html><head><script id="aru-miniapp" type="application/json">{}</script></head><body><div id="bijoux-loading"></div></body></html>';
async function run({html=fixture,failed=false,redirect=false,lining="rose",legacy=false,fresh=false}={}){
  let page=null,request=null,hostReady=false;const message={hidden:true,textContent:''};
  const doc={documentElement:{dataset:{}},getElementById:id=>id==='shellError'?message:null,open(){},write(h){page=h},close(){}};
  const state={xiaoYinLouV1:fresh?null:legacy?{}:{lining}};const room={getState:()=>state,whenReady:async()=>{hostReady=true;return state}};
  const window={PolarisRoom:room};
  const ctx={document:doc,window,fetch:async(url,opts)=>{request={url,opts};return {ok:!failed,status:503,url:redirect?'https://example.org/index.html':url,text:async()=>html}},URL,Date,setTimeout:()=>0,clearTimeout:()=>{}};
  await vm.runInNewContext(script,ctx);
  return {page,message,request,window,hostReady};
}
let r=await run();assert.equal(r.page,fixture);assert.equal(r.window.__bijouxShellLoaded,undefined);assert.equal(r.window.__bijouxLoadingLining,"rose");assert.equal(r.hostReady,true);assert.equal(r.message.hidden,true);assert.equal(r.request.opts.cache,'no-store');
for(const v of ["wine","green","navy","violet","rose","moon","champ"]){r=await run({lining:v});assert.equal(r.window.__bijouxLoadingLining,v);assert.ok(shell.includes("html[data-v="+v+"]"));}
r=await run({lining:"pink"});assert.equal(r.window.__bijouxLoadingLining,"rose");r=await run({fresh:true});assert.equal(r.window.__bijouxLoadingLining,"wine");r=await run({legacy:true});assert.equal(r.window.__bijouxLoadingLining,"violet");
r=await run({failed:true});assert.equal(r.page,null);assert.match(r.message.textContent,/HTTP 503/);assert.equal(r.message.hidden,false);
r=await run({redirect:true});assert.equal(r.page,null);assert.match(r.message.textContent,/游戏地址异常/);
r=await run({html:'not the game'});assert.equal(r.page,null);assert.match(r.message.textContent,/不是游戏页面/);
console.log('Cloud shell: identical Loading label/style, no percentage, canonical tools/icon, exact HTML handoff and errors passed');
