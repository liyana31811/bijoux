import fs from 'node:fs';
import assert from 'node:assert/strict';
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const source=html.slice(html.lastIndexOf('<script>')+8,html.indexOf('async function tL('));
globalThis.window=globalThis;globalThis.document={getElementById:()=>({textContent:''}),createElement:()=>({style:{},getContext:()=>({})}),documentElement:{style:{}}};globalThis.localStorage={getItem:()=>null};globalThis.location={href:'https://localhost/'};
Function(html.match(/<script id="stock">([\s\S]*?)<\/script>/)[1])();
const {mt,xn,Dy,Iy,Ot,STK,Kt,craftChoicesOK,autoStyleFit,sizeProposal,styleGap,Ng,styleFamily,Bn,grain,Gb,cE,choiceAnchor}=Function('return '+source+';return {mt,xn,Dy,Iy,Ot,STK,Kt,craftChoicesOK,autoStyleFit,sizeProposal,styleGap,Ng,styleFamily,Bn,grain,Gb,cE,choiceAnchor};})();')();


const ctx=Gb({});
for(const gem of ["桂林鸡血玉","冰种飘花","帝王绿","羊脂白","紫罗兰"]){
const p=grain(mt("手镯，玉镯，"+gem+"，名字：梅信").ok,"fixture");
const chosen={type:"手镯",base:"玉镯",family:"经典",tone:"玉石",hue:"红",focus:"价值连城"};
const prior=[p],had=new Set([Bn(p)]);
const polished=Dy(p,chosen,{prior,had,anchor:p,rnd:()=>.1});
assert.ok(polished.ok, "whole jade must polish into bead bangle");
assert.equal(polished.ok.type,"bracelet");assert.equal(polished.ok.base,"珠串");assert.equal(polished.ok.gem,p.gem);assert.equal(polished.ok.grain,p.grain);
const bead=polished.ok;assert.ok(cE(ctx,bead,"bead-"+gem)?.o);const pb=Dy(bead,chosen,{prior:[p,bead],had:new Set([Bn(p),Bn(bead)]),anchor:{...p,mm:bead.mm}});
assert.ok(pb.ok,"bead diameter should be adjustable");assert.equal(pb.ok.type,bead.type);assert.equal(pb.ok.base,bead.base);assert.equal(pb.ok.gem,p.gem);assert.notEqual(pb.ok.mm,bead.mm);assert.ok(Math.abs(pb.ok.mm-bead.mm)<=1.5);
for(const [type,wanted] of [["项链","necklace"],["耳坠","earrings"],["戒指","ring"],["手链","chain"]]){
 const preferences=["手镯","项链","耳坠","戒指","手链"].filter(x=>x!==type);
 const result=Iy(p,chosen,preferences,{prior,had,anchor:p});
 assert.ok(result.ok, "remount failed: "+type);assert.equal(result.ok.type,wanted);assert.equal(result.ok.gem,p.gem);assert.equal(result.ok.grain,p.grain);assert.equal(result.ok.name,p.name);
 assert.ok(cE(ctx,result.ok,"remount-"+gem+type)?.o);
 console.log("PASS remount",gem,type,result.ok.base,result.ok.mm);
}
console.log("PASS same-type beads",bead.mm,"->",pb.ok.mm);

}

const ring=grain(mt("戒指，椭圆花丝圈，玫瑰金，蛋面，春带彩，6.5毫米，名字：紫香").ok,"ring-fixture");
const ringChoice={type:"戒指",base:"椭圆花丝圈",cut:"蛋面",tone:"玫瑰金",family:"花型",hue:"紫",mood:"东方"};
const a=choiceAnchor({anchor:xn(ring)},ring,{styleOriginMm:6.5});
assert.equal(a.mm,6.5);assert.equal(a.gem,ring.gem);
assert.equal(choiceAnchor({anchor:xn(ring)},ring,{styleOriginMm:7}).mm,7);
assert.equal(choiceAnchor({anchor:xn(ring)},ring).mm,6.5);
assert.equal((html.match(/choiceAnchor\(drawTrail,p,te\)/g)||[]).length,2,"both UI operations must supply draft explicitly");
const ro={prior:[ring],had:new Set([Bn(ring)]),anchor:a};
const polishedRing=Dy(ring,ringChoice,ro);
assert.ok(polishedRing.ok,"ring polishing should use a same-type setting when original fixed selection exhausts candidates");
assert.equal(polishedRing.ok.type,"ring");assert.equal(polishedRing.ok.gem,ring.gem);assert.equal(polishedRing.ok.grain,ring.grain);assert.ok(cE(ctx,polishedRing.ok,"ring-polish").o);
const castRing=Iy(ring,ringChoice,["戒指"],ro);
assert.ok(castRing.ok);assert.notEqual(castRing.ok.type,"ring");assert.equal(castRing.ok.gem,ring.gem);assert.equal(castRing.ok.grain,ring.grain);assert.ok(cE(ctx,castRing.ok,"ring-cast").o);
console.log("PASS common craft anchor, polished and remounted purple jade filigree ring");

const otherBeads=[6,7,8,9,10].map(mm=>mt("手镯，珠串，黄金，紫罗兰，"+mm+"毫米，名字：旧测试").ok);
let wholeCount=0;
for(const [gem,record] of Object.entries(Ot).filter(([g,v])=>v.whole||v.jade)){
 const src=mt("手镯，玉镯，"+gem+"，名字：新测试").ok;
 if(!src||src.base!=="玉镯"||src.gem!==gem)continue;
 wholeCount++;
 const p=grain(src,"fixture-"+gem);
 const stale=choiceAnchor({anchor:xn(p)},p,{styleOriginMm:4.5});
 assert.equal(stale.mm,undefined,"whole bangle must discard unrelated size: "+gem);
 const old=otherBeads.filter(x=>x.gem!==gem);
 const prior=[...old,p],had=new Set(prior.map(Bn));
 const result=Dy(p,{type:"手镯",hue:"红",mood:"东方",focus:"价值连城"},{prior,had,anchor:{...p,mm:4.5},rnd:()=>.1});
 assert.ok(result.ok,"whole bangle blocked by unrelated history: "+gem);
 assert.equal(result.ok.base,"珠串");assert.equal(result.ok.gem,p.gem);assert.equal(result.ok.grain,p.grain);
}
assert.ok(wholeCount>=300);
assert.ok(html.includes("styleOriginMm:p.mm==null?undefined:"),"new whole bangle must not inherit old diameter");
console.log("PASS all "+wholeCount+" whole/opaque materials, stale size and unrelated bead history");
