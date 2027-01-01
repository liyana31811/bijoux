import fs from 'node:fs';
import assert from 'node:assert/strict';
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const source=html.slice(html.lastIndexOf('<script>')+8,html.indexOf('async function tL('));
globalThis.window=globalThis;globalThis.document={getElementById:()=>({textContent:''}),createElement:()=>({style:{},getContext:()=>({})}),documentElement:{style:{}}};globalThis.localStorage={getItem:()=>null};globalThis.location={href:'https://localhost/'};
Function(html.match(/<script id="stock">([\s\S]*?)<\/script>/)[1])();
const {ry,mt,styleOf,Zi,Bn,auctionAbsoluteFloor,auctionLuxuryFloor}=Function('return '+source+';return {ry,mt,styleOf,Zi,Bn,auctionAbsoluteFloor,auctionLuxuryFloor};})();')();
const prominent=p=>styleOf(p).family==='花型'&&!(styleOf(p).id==='motif'&&!p.gem&&p.charms?.length)&&!(styleOf(p).id==='motif'&&p.charms?.length&&!/四叶草|山茶|小花|花朵/.test(p.gem||''));
let oldCounts=0,newCounts=0,changed=0,legacyCount=0;
for(let i=0;i<14;i++){const day=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
 for(const seed of ['','test1','test2']){
  const b=ry(day,{seed,pool:10}),a=ry(day,{seed,pool:11});
  assert.equal(a?.pieces.length,6);assert.equal(a.theme,b.theme);
  const before=b.pieces.map(x=>mt(x.r).ok),after=a.pieces.map(x=>mt(x.r).ok);
  const bc=before.filter(prominent).length,ac=after.filter(prominent).length;oldCounts+=bc;newCounts+=ac;
  assert.ok(ac<=1,'at most one prominent flower '+day+' '+seed+': '+ac);
  assert.equal(new Set(after.map(Bn)).size,6);
  a.pieces.forEach((lot,j)=>{const p=after[j],o=before[j];assert.equal(p.type,o.type);assert.equal(lot.name,b.pieces[j].name);assert.equal(lot.top,b.pieces[j].top);
   if(lot.r!==b.pieces[j].r){changed++;assert.ok(prominent(o));assert.ok(!prominent(p));assert.equal(p.metal,o.metal);assert.ok(Zi(p)>=Math.max(auctionAbsoluteFloor,Math.min(Zi(o),Math.max(auctionLuxuryFloor[o.type]||auctionAbsoluteFloor,lot.top?5000:0))));}
  });
  assert.deepEqual(ry(day,{seed,pool:11}),a,'same day same salt deterministic');legacyCount+=b.pieces.length;
 }
}
console.log({oldCounts,newCounts,changed,legacyCount});
assert.ok(changed>0&&newCounts<oldCounts);
