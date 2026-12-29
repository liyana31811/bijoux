import fs from 'node:fs';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const source=html.slice(html.lastIndexOf('<script>')+8,html.indexOf('async function tL('));
const wish=html.slice(html.indexOf('function wishRead(reply){'),html.indexOf('function bh(p,_)'));
globalThis.window=globalThis;globalThis.document={getElementById:()=>({textContent:''}),createElement:()=>({style:{},getContext:()=>({})}),documentElement:{style:{}}};globalThis.localStorage={getItem:()=>null};globalThis.location={href:'https://localhost/'};
Function(html.match(/<script id="stock">([\s\S]*?)<\/script>/)[1])();
const A=Function('return '+source+';'+
'let V=[],wishBusy=false,wishUncertain=false,wishMode=true,wishEpoch=1,ai="forge",Ko="write";const replies=[],messages=[],calls=[];const R={aru:true,ask:async p=>{calls.push(p);return replies.shift()},peek:async()=>{},wishCommit:async(item,known)=>{V.push(item);return {status:"saved",id:item.id}}};const wishRender=()=>{},tt=(id,msg)=>messages.push(msg),wishInstructions=()=>"test wish",auctionPick=null,wishArrive=()=>{};'+wish+
';return {stock,Sr,xn,Ot,Gb,cE,wishRead,wishItem,wishAlternatives,wishSelection,wishRequest,replies,messages,calls,V};})();')();
A.stock();const ctx=A.Gb({});
const recipe=(base,gem,cut='椭圆',mm=7)=>'戒指，'+base+'，白金，四爪，'+cut+'，'+gem+'，'+mm+'毫米，配钻石，名字：春晓，留言：亲爱的，你好。';
const wrap=r=>JSON.stringify({recipe:r,from:'赠予人',sign:'Belle'});
for(const base of ['花冠围镶','递减钻肩'])for(const g of ['帕帕拉恰','钻石','粉碧玺','海蓝宝','蓝宝石','祖母绿','月光石','冰种飘花']){
 const raw=recipe(base,g,['月光石','冰种飘花'].includes(g)?'蛋面':'椭圆');
 const parsed=A.Sr(raw);assert.ok(parsed.ok,base+' '+g+': '+parsed.err);assert.equal(parsed.ok.gem,g);
 const geom=A.cE(ctx,parsed.ok,base+g);assert.ok(geom.o,base+' '+g+' geometry');
 assert.equal(A.Sr(A.xn(parsed.ok)).ok.gem,g);
}
console.log('PASS 16 compatible native geometry and parser roundtrips, including padparadscha');
const invalid=recipe('递减钻肩','帕帕拉恰','水滴',12);
const parsed=A.wishRead(wrap(invalid));assert.ok(parsed.err);
const options=A.wishAlternatives(parsed.raw);console.log('options',options);assert.equal(options.length,3);
for(const r of options){const p=A.Sr(r).ok;assert.ok(p);assert.equal(p.gem,'帕帕拉恰');assert.equal(p.type,'ring');assert.equal(p.name,'春晓');assert.equal(p.note,'亲爱的，你好。');assert.ok(A.cE(ctx,p,'test'+r).o);}
A.replies.push(wrap(invalid),'{"choice":2}');
await A.wishRequest();assert.equal(A.calls.length,2);assert.match(A.calls[1],/BIJOUX_WISH_REPAIR/);assert.equal(A.V.length,1);assert.equal(A.V[0].r,options[1]);assert.equal(A.V[0].f,'赠予人');assert.equal(A.V[0].y,'Belle');console.log('PASS wish retries exactly once, AI choice #2 saved with original sender and note');
A.replies.push(wrap(recipe('花冠围镶','帕帕拉恰')));await A.wishRequest();assert.equal(A.calls.length,3);assert.equal(A.V.length,2);console.log('PASS valid gift uses only one request');
const badName=recipe('递减钻肩','帕帕拉恰').replace('春晓','春，晓');assert.ok(A.wishRead(wrap(badName)).err);assert.ok(A.wishAlternatives(A.wishRead(wrap(badName)).raw).length);console.log('PASS invalid name delimiter can recover with valid candidates');
