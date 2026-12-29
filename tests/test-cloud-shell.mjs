import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const shell=fs.readFileSync('shell/index.html','utf8');
const game=fs.readFileSync('index.html','utf8');
const declaration=h=>JSON.parse(h.match(/<script id="aru-miniapp" type="application\/json">([\s\S]*?)<\/script>/)[1]);
assert.deepEqual(declaration(shell),declaration(game));
assert.equal(Number(shell.match(/const size=(\d+)/)[1]),Buffer.byteLength(game));
assert.ok(!shell.includes('外壳卡小样'));
const script=[...shell.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
const fixture='<html><head><script id="aru-miniapp" type="application/json">{}</script></head><body></body></html>';
async function run({html=fixture,lining,stale='navy',host=true,stream=true,failed=false,redirect=false}={}){
  let page=null,request=null;const root={dataset:{}},p={textContent:'0%',className:''};
  const doc={documentElement:root,querySelector:()=>p,getElementById:()=>({textContent:'#shellLoad{background:transparent}'}),open(){},write(h){page=h},close(){}};
  const data=new TextEncoder().encode(html),chunks=[data.subarray(0,17),data.subarray(17)];
  const room={whenReady:async()=>({state:{xiaoYinLouV1:lining?{lining}:null}}),getState:()=>({xiaoYinLouV1:lining?{lining}:null})};
  const ctx={document:doc,window:host?{PolarisRoom:room}:{},localStorage:{getItem:()=>JSON.stringify({lining:stale})},fetch:async(url,opts)=>{request={url,opts};return {ok:!failed,status:503,url:redirect?'https://example.org/index.html':url,body:stream?{getReader:()=>({read:async()=>chunks.length?{done:false,value:chunks.shift()}:{done:true}})}:null,text:async()=>html}},URL,TextDecoder,Date,setTimeout:()=>0};
  await vm.runInNewContext(script,ctx);
  return {page,p,root,request};
}
let r=await run({lining:'rose'});
assert.equal(r.root.dataset.v,'rose');assert.equal(r.p.textContent,'100%');assert.match(r.page,/<style>#shellLoad/);assert.match(r.page,/function|\(\)=>/);assert.equal(r.request.opts.cache,'no-store');
r=await run();assert.equal(r.root.dataset.v,undefined,'host without collection must not use stale browser state');
r=await run({host:false,stale:'pink',stream:false});assert.equal(r.root.dataset.v,'rose');assert.match(r.page,/<style>#shellLoad/);
r=await run({html:fixture.replace('<body>','<body><div id="bijoux-loading"></div>')});assert.ok(!r.page.includes('shellLoad'),'native loading layer must prevent duplicate');
r=await run({failed:true});assert.equal(r.page,null);assert.match(r.p.textContent,/HTTP 503/);
r=await run({redirect:true});assert.equal(r.page,null);assert.match(r.p.textContent,/游戏地址异常/);
r=await run({html:'not the game'});assert.equal(r.page,null);assert.match(r.p.textContent,/不是游戏页面/);
console.log('Cloud shell: exact tools, byte count, stream/fallback, saved/unknown liner, native-loader exclusion, network/URL errors passed');
