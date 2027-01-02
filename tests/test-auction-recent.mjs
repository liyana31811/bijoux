import fs from 'node:fs';
import assert from 'node:assert/strict';
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const source=html.slice(html.lastIndexOf('<script>')+8,html.indexOf('async function tL('));
globalThis.window=globalThis;globalThis.document={getElementById:()=>({textContent:''}),createElement:()=>({style:{},getContext:()=>({})}),documentElement:{style:{}}};globalThis.localStorage={getItem:()=>null};globalThis.location={href:'https://localhost/'};
Function(html.match(/<script id="stock">([\s\S]*?)<\/script>/)[1])();
const {ry,mt,Zi,Bn,auctionLook,auctionLookRows,auctionCleanRecent,auctionRecentInput,auctionRecentScore,auctionAbsoluteFloor,auctionLuxuryFloor,cE,Gb}=Function('return '+source+';return {ry,mt,Zi,Bn,auctionLook,auctionLookRows,auctionCleanRecent,auctionRecentInput,auctionRecentScore,auctionAbsoluteFloor,auctionLuxuryFloor,cE,Gb};})();')();
const ctx=Gb({});
let count=0,changed=0,oldRepeat=0,newRepeat=0,baseSpecial=0,newSpecial=0;
for(const seed of ['','fixture82','test1','test2','test3','test4']){
 const prev=ry('2027-01-02',{seed,pool:11});
 let pinned={d:'2027-01-02',seed,pool:11,n:1,t:[]};
 assert.deepEqual(auctionRecentInput('2027-01-03',pinned),[{d:'2027-01-02',looks:auctionLookRows(prev.pieces)}],'pre-upgrade prior day reconstructs');
 for(let i=3;i<=12;i++){
  const day=new Date(Date.UTC(2027,0,i)).toISOString().slice(0,10),recent=auctionRecentInput(day,pinned);
  const old=ry(day,{seed,pool:11}),next=ry(day,{seed,pool:12,recent});
  assert.equal(next.theme,old.theme);
  assert.equal(next.pieces.length,6);
  assert.equal(new Set(next.pieces.map(x=>Bn(mt(x.r).ok))).size,6);
  assert.equal(recent.length,Math.min(i-2,3));
  const special=k=>k.some(x=>x==='flower'||x==='pearl-strand');
  const repeat=p=>{const keys=auctionLook(p);return recent.some(x=>x.looks.some(k=>keys.some(y=>['flower','pearl-strand'].includes(y)&&k.includes(y))))};
  for(const [j,lot] of next.pieces.entries()){
   const a=mt(lot.r).ok,b=mt(old.pieces[j].r).ok;
   assert.ok(a);assert.equal(a.type,b.type);assert.equal(a.metal,b.metal);assert.equal(lot.name,old.pieces[j].name);assert.equal(lot.top,old.pieces[j].top);
   oldRepeat+=auctionRecentScore(b,recent);newRepeat+=auctionRecentScore(a,recent);
   baseSpecial+=repeat(b);newSpecial+=repeat(a);
   if(lot.r!==old.pieces[j].r){changed++;assert.ok(Zi(a)>=Math.max(auctionAbsoluteFloor,Math.min(Zi(b),Math.max(auctionLuxuryFloor[b.type]||auctionAbsoluteFloor,lot.top?5000:0))));assert.ok(cE(ctx,a,'recent-'+seed+'-'+day+'-'+j).o.children.length>0);}
   count++;
  }
  pinned={d:day,seed,pool:12,n:1,t:[0],recent,looks:auctionLookRows(next.pieces)};
  const restored=JSON.parse(JSON.stringify(pinned));
  assert.deepEqual(ry(day,{seed,pool:12,recent:auctionRecentInput(day,restored)}),next,'saved day must not reroll after purchase/reopen');
 }
}
console.log({count,changed,oldRepeat,newRepeat,baseSpecial,newSpecial});
assert.ok(changed>0&&newRepeat<oldRepeat*.85&&newSpecial<baseSpecial*.5);
assert.ok(html.includes('O.pool===12?{recent:auctionCleanRecent(O.recent,O.d),looks:auctionCleanLook(O.looks)}'));
assert.ok(html.includes('R.day={...R.day,d:A.day,t:[p.lot]}'));
assert.ok(html.includes('(_>="2027-01-03"?12:_>="2027-01-02"?11'));
