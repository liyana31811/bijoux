// Execute the production recipe parser, model builders and perspective framing
// without a renderer; test real visible geometry incl. instanced mesh transforms.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const source=html.slice(html.lastIndexOf('<script>')+8,html.indexOf('async function tL('));
globalThis.window=globalThis;
globalThis.document={getElementById:()=>({textContent:''}),createElement:()=>({style:{},getContext:()=>({})}),documentElement:{style:{}}};
globalThis.localStorage={getItem:()=>null};globalThis.location={href:'https://localhost/'};
Function(html.match(/<script id="stock">([\s\S]*?)<\/script>/)[1])();
const {qi,Gb,cE,mt,trackStudioEarMount,studioPhotoPose,studioProjectedBounds,frameStudioJewelry,studioJewelryTurn,JE,hy,fullNeckPlan,Zi,by,drawSizeRange,ry,GS,SP,wP,Bn}=Function('return '+source+';return {qi,Gb,cE,mt,trackStudioEarMount,studioPhotoPose,studioProjectedBounds,frameStudioJewelry,studioJewelryTurn,JE,hy,fullNeckPlan,Zi,by,drawSizeRange,ry,GS,SP,wP,Bn};})();')();
const ctx=Gb({}),camera=new qi.PerspectiveCamera(20,1,.5,60);camera.updateMatrixWorld(true);
const ringBases=["素圈","碎钻圈","扭绳圈","三石戒","排戒","交绕圈","分叉圈","花丝圈","双环圈","椭圆花丝圈","扇纹花丝圈","卷草花丝圈","七石花戒","花冠围镶","递减钻肩","双排宽戒","水滴透空","水滴圆芯","马眼透空","马眼圆芯"];
const recipes=[...ringBases.map(base=>"戒指，"+base+"，白金，钻石，名字：试"+base),
 '耳坠，耳圈，黄金，珍珠，6毫米，名字：秋千',
 '耳坠，耳圈，黄金，珍珠，3毫米，名字：小秋千',
 '耳坠，耳圈，黄金，珍珠，7毫米，名字：风铃',
 '耳坠，耳钉，白金，包镶，圆形，海蓝宝，6毫米，名字：晴岚',
 '耳坠，耳钩，黄金，包镶，水滴，粉碧玺，7毫米，名字：细语',
 '耳坠，长坠，白金，四爪，水滴，海蓝宝，7毫米，名字：长坠',
 '耳坠，中长坠，白金，四爪，圆形，蓝宝石，6.8毫米，名字：中坠',
 '耳坠，排钻耳圈，白金，钻石，2.5毫米，名字：钻圈',
 '手链，细链，黄金，隔镶，珍珠，名字：碎步',
 '手链，细链，黄金，素链，挂星星，名字：小星',
 '戒指，素圈，黄金，珍珠，7毫米，名字：初雪',
 '戒指，扭绳圈，黄金，四爪，圆形，粉碧玺，6毫米，名字：杏雨',
 '手镯，开口镯，黄金，珍珠，5毫米，名字：如初',
 '项链，珍珠链，黄金，水滴，蓝宝石，12毫米，名字：长项链',
 '项链，细链，黄金，珍珠，8毫米，名字：晨露'
];
function snapshot(o){const res=[];o.updateWorldMatrix(true,true);o.traverse(n=>res.push([n.matrixWorld.elements.slice(),n.isInstancedMesh?Array.from(n.instanceMatrix.array):null]));return res}
function close(a,b,e=1e-6){assert.equal(a.length,b.length);for(let i=0;i<a.length;i++){if(a[i]===null||b[i]===null){assert.equal(a[i],b[i]);continue}if(Array.isArray(a[i]))close(a[i],b[i],e);else assert.ok(Math.abs(a[i]-b[i])<=e,`index ${i} differs: ${a[i]} / ${b[i]}`)}}
function project(w){return studioProjectedBounds(w,camera)}
const center=([x0,y0,x1,y1])=>[(x0+x1)/2,(y0+y1)/2];
function transform(w,d,angle=[0,0,0],margin=.9){w.position.set(0,0,-9);w.quaternion.setFromEuler(new qi.Euler(...angle)).multiply(new qi.Quaternion().setFromEuler(new qi.Euler(...(angle.every(v=>v===0)?studioJewelryTurn(d):d.turn))));w.scale.setScalar(9*Math.tan(10*Math.PI/180)*margin/Math.max(...d.fit))}
for(const [index,recipe] of recipes.entries()){
 const parsed=mt(recipe);assert.ok(parsed.ok,recipe);const d=cE(ctx,parsed.ok,'fixture'+index),w=new qi.Group();w.add(d.o);d.o.position.y=-d.cy;const entry={d,o:d.o,w};
 if(d.type==='ring')assert.deepEqual(studioJewelryTurn(d),[.98,-.45,.08]);else assert.deepEqual(studioJewelryTurn(d),d.turn);
 if(d.type==='earrings')trackStudioEarMount(d.o);d.o.userData.morph?.(1);
 for(const [angle,margin] of [[[0,0,0],.9],[[0,.8,0],.78]]){
  transform(w,d,angle,margin);const original=project(w),target=['ring','earrings','chain'].includes(d.type);
  frameStudioJewelry(entry,camera);const fixed=project(w),error=Math.max(...center(fixed).map(Math.abs));
  if(target){assert.ok(error<.015,`${d.name}: center ${error}`);assert.ok(Math.max(...fixed.map(Math.abs))<=.975,`${d.name}: framing clips ${fixed}`)}
  else close(fixed,original);
  if(d.type==='earrings'&&d.o.userData.mountBox){
   const normal=fixed;for(const mount of [1,.37]){
    transform(w,d,angle,margin);d.o.userData.mountBox(mount);const before=snapshot(d.o);
    // Save w's transforms exactly as the production studio call does.
    const pos=w.position.clone(),q=w.quaternion.clone(),scale=w.scale.clone();
    studioPhotoPose(entry,()=>{frameStudioJewelry(entry,camera);close(project(w),normal,.004)});
    w.position.copy(pos);w.quaternion.copy(q);w.scale.copy(scale);close(snapshot(d.o),before,1e-5);
    assert.throws(()=>studioPhotoPose(entry,()=>{throw Error('render failure')}),/render failure/);close(snapshot(d.o),before,1e-5);
    d.o.userData.mountBox(0);
   }
  }
 }
 console.log('PASS real geometry',d.type,d.name);
}
assert.match(html,/studioPhotoPose\(_,\(\)=>\{frameStudioJewelry\(_,Yr\)/);
assert.match(html,/studioPhotoPose\(p,\(\)=>v88WithStudioMaterials/);
assert.match(html,/p\.o\.position\.y=-p\.d\.cy,frameStudioJewelry\(p,Yr\)/);
assert.match(html,/multiply\(p\.Q\)\.multiply\(new qt\(\)\.setFromEuler\(new Qn\(\.\.\.studioJewelryTurn\(p\.d\)\)/);
assert.match(html,/new Qn\(\.\.\.studioJewelryTurn\(_\.d\)\)/);
assert.match(html,/A\.every\(v=>v===0\)\?studioJewelryTurn\(p\.d\):p\.d\.turn/);
console.log('Studio photo framing regression passed: centered rings/ears/chains, unified ring presentation, preserved pendant crops and other categories, mounted/partial/unmounted equivalence and exact restoration after failure.');

// Real auction necklace stand must resolve its half-path factory once, then sample it.
const velvet=new qi.MeshStandardMaterial(), auctionStand=JE(ctx,{userData:{velvets:[velvet,velvet,velvet,velvet]}}).kinds.necklace();
for(const recipe of ['项链，珠串链，黄金，珍珠，8毫米，名字：满珠','项链，满钻链，白金，四爪，圆形，钻石，5毫米，名字：满钻']){
 const parsed=mt(recipe);assert.ok(parsed.ok,recipe);
 const model=cE(ctx,parsed.ok,'auction-regression');
 assert.ok(model.o.userData.fullStrand);
 const path=auctionStand.seat(model).drape;
 assert.equal(typeof path(),'function');
 for(const progress of [0,.2,.6,1,.6,.2,0]){
  model.o.userData.drape(path,progress);
  model.o.traverse(n=>{if(n.isInstancedMesh)assert.ok(Array.from(n.instanceMatrix.array).every(Number.isFinite),recipe)});
 }
 console.log('PASS auction full strand',recipe);
}

// Regression for actual auction-neck geometry: both sides must go around velvet, not through it.
const c=hy([[0,30],[12,35.5],[30,38.5],[46,36],[58,27.5],[68,21.5],[76,20.2],[86,20.4]]),u=hy([[0,9],[20,13],[40,13.5],[56,12.5],[70,13.5],[86,14.5]]),h=2.3;
const necklaceRecipes=['\u9879\u94fe\uff0c\u73e0\u4e32\u94fe\uff0c\u9ec4\u91d1\uff0c\u73cd\u73e0\uff0c8\u6beb\u7c73\uff0c\u540d\u5b57\uff1a\u73e0\u4e32','\u9879\u94fe\uff0c\u73e0\u4e32\u94fe\uff0c\u9ec4\u91d1\uff0c\u73cd\u73e0\uff0c12\u6beb\u7c73\uff0c\u540d\u5b57\uff1a\u5927\u73e0','\u9879\u94fe\uff0c\u6ee1\u94bb\u94fe\uff0c\u767d\u91d1\uff0c\u56db\u722a\uff0c\u5706\u5f62\uff0c\u94bb\u77f3\uff0c3\u6beb\u7c73\uff0c\u540d\u5b57\uff1a\u6ee1\u94bb'];

for(const recipe of necklaceRecipes){
 const parsed=mt(recipe);assert.ok(parsed.ok);
 const model=cE(ctx,parsed.ok,'auction-wrap'),seat=auctionStand.seat(model),sampler=seat.drape(),plan=fullNeckPlan(parsed.ok);
 let nearSide=false,front=false,back=false,minUpperX=Infinity,maxEdgeX=0,lower=null;
 assert.equal(seat.displayScale,.8);
 for(let offset=0;offset<=plan.half*plan.pitch;offset+=.5){
  const pt=sampler(offset).multiplyScalar(seat.displayScale).add(new qi.Vector3(...seat.pos)),X=pt.x,Y=pt.y,Z=pt.z;
  if(Y<0||Y>84)continue;
  const width=c(Y),depth=u(Y)*(Z<0?.72:1),F=(Math.abs(X)/width)**h+(Math.abs(Z)/depth)**h;
  assert.ok(F>=.999,'bead centre entered neck velvet: '+JSON.stringify({recipe,offset,X,Y,Z,F}));
  if(Y>60&&Y<75&&Z>=0)minUpperX=Math.min(minUpperX,X);
  if(Z>0&&(!lower||Math.abs(Y-30)<Math.abs(lower.Y-30)))lower={X,Y};
  if(Y>65){if(X>width){nearSide=true;maxEdgeX=Math.max(maxEdgeX,X)}front ||= Z>0;back ||= Z<0}
 }
 assert.ok(nearSide&&front&&back,'necklace must visibly follow the outer neck before wrapping behind');
 assert.ok(maxEdgeX-minUpperX<3,'necklace should remain aligned with the upper strands, not form projecting ears');
 assert.ok(lower&&lower.X/maxEdgeX>.5&&lower.X/maxEdgeX<.8,'lower drape should taper naturally, not form a squared U or a sharp V');
}
console.log('PASS auction necklaces wrap outside velvet in pearl and diamond sizes');

// Pearl clasp must receive neutral vertex colors instead of rendering black.
const pearlNeck=mt('\u9879\u94fe\uff0c\u73e0\u4e32\u94fe\uff0c\u9ec4\u91d1\uff0c\u73cd\u73e0\uff0c8\u6beb\u7c73\uff0c\u540d\u5b57\uff1a\u6162\u65f6').ok;
assert.equal(fullNeckPlan(pearlNeck).count,47);
const claspModel=cE(ctx,pearlNeck,'clasp-regression');
let claspCount=0;claspModel.o.traverse(mesh=>{
 if(mesh.isMesh&&mesh.geometry.type==='RoundedBoxGeometry'&&mesh.material.vertexColors){
  claspCount++;assert.ok(mesh.geometry.getAttribute('color'));assert.ok(Array.from(mesh.geometry.getAttribute('color').array).every(v=>v===1));assert.equal(mesh.material,ctx.gold);
 }
});assert.equal(claspCount,2);
const pearlWrist=mt('\u624b\u956f\uff0c\u73e0\u4e32\uff0c\u9ec4\u91d1\uff0c\u73cd\u73e0\uff0c8\u6beb\u7c73\uff0c\u540d\u5b57\uff1a\u8bd5\u73e0');
assert.ok(pearlWrist.ok&&!pearlWrist.tips.length);assert.equal(pearlWrist.ok.mm,8);
const wristModel=cE(ctx,pearlWrist.ok,'pearl-wrist-regression');let wristCount=0;
wristModel.o.traverse(mesh=>{if(mesh.isInstancedMesh&&mesh.material===ctx.pearl)wristCount+=mesh.count});
assert.equal(wristCount,by(pearlWrist.ok).main[0].n);assert.ok(Zi(pearlWrist.ok)>1500);
assert.deepEqual(drawSizeRange(pearlNeck),[5.5,6.5,8.5]);assert.deepEqual(drawSizeRange(pearlWrist.ok),[7,8.5,10]);
const historical=ry('2026-12-30',{seed:'auctiondrapereg48',pool:9});assert.ok(historical.pieces.some(x=>x.name==='\u6162\u65f6'&&mt(x.r).ok.mm===8));
console.log('PASS pearl strand clasp, wrist material and historical auction');

const blackWrist=mt('\u624b\u956f\uff0c\u73e0\u4e32\uff0c\u9ec4\u91d1\uff0c\u5927\u6eaa\u5730\u9ed1\u73cd\u73e0\uff0c8\u6beb\u7c73');
assert.ok(blackWrist.ok&&!blackWrist.tips.length);
const blackModel=cE(ctx,blackWrist.ok,'black-pearl-wrist');let darkCount=0;
blackModel.o.traverse(m=>{if(m.isInstancedMesh&&m.material.color.r<.1)darkCount+=m.count});
assert.equal(darkCount,by(blackWrist.ok).main[0].n);
assert.ok(mt('\u624b\u956f\uff0c\u73e0\u4e32\uff0c\u9ec4\u91d1\uff0c\u8349\u8393\uff0c8\u6beb\u7c73').err);
console.log('PASS black pearl wrist, novelty shapes remain excluded');
