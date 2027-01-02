import fs from 'node:fs';
import assert from 'node:assert/strict';
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const source=html.slice(html.lastIndexOf('<script>')+8,html.indexOf('async function tL('));
globalThis.window=globalThis;
globalThis.document={getElementById:()=>({textContent:''}),createElement:()=>({style:{},getContext:()=>({})}),documentElement:{style:{}}};
globalThis.localStorage={getItem:()=>null};globalThis.location={href:'https://localhost/'};
Function(html.match(/<script id="stock">([\s\S]*?)<\/script>/)[1])();
const {ry,mt,cE,Gb}=Function('return '+source+';return {ry,mt,cE,Gb};})();')();
const ctx=Gb({});
// Real auction recipe from 2 January 2027, plus historical recipe and non-pearl control.
const auction=ry('2027-01-02',{seed:'fixture82',pool:11});
const pearlLot=auction.pieces[1];
assert.equal(mt(pearlLot.r).ok?.base,'三石戒');
assert.equal(mt(pearlLot.r).ok?.gem,'珍珠');
assert.ok(pearlLot,'daily pool must contain the reproduced pearl lot');
assert.equal(mt(pearlLot.r).ok.cut,undefined,'pearl schema deliberately omits cut');
const make=(recipe,id)=>{
 const data=mt(recipe);
 assert.ok(data.ok,recipe);
 const model=cE(ctx,data.ok,id);
 assert.ok(model.o?.children.length>0,id);
 return model;
};
make(pearlLot.r,'auction-pearl');
for(const [i,lot] of auction.pieces.entries())if(i!==1)make(lot.r,'auction-lot'+i);
for(const [i,recipe] of ['戒指，三石戒，黄金，珍珠，7毫米，配钻石','戒指，三石戒，白金，圆形，蓝宝石，7毫米，配钻石','戒指，三石戒，白金，蛋面，月光石，7毫米，配钻石'].entries())make(recipe,'control'+i);
console.log('PASS auction pearl three-stone lot and historical/colored-stone controls');
