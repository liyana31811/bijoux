import fs from 'node:fs';
import assert from 'node:assert/strict';
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const source=html.slice(html.lastIndexOf('<script>')+8,html.indexOf('async function tL('));
globalThis.window=globalThis;
globalThis.document={getElementById:()=>({textContent:''}),createElement:()=>({style:{},getContext:()=>({})}),documentElement:{style:{}}};
globalThis.localStorage={getItem:()=>null};globalThis.location={href:'https://localhost/'};
Function(html.match(/<script id="stock">([\s\S]*?)<\/script>/)[1])();
const {qi,Gb,cE,mt,updateHangingJewelry}=Function('return '+source+';return {qi,Gb,cE,mt,updateHangingJewelry:typeof updateHangingJewelry==="function"?updateHangingJewelry:null};})();')();
assert.equal(typeof updateHangingJewelry,'function','inspection must update the gravity-facing hinges');
const ctx=Gb({}),up=new qi.Vector3(0,1,0);
function make(recipe){const p=mt(recipe);assert.ok(p.ok,recipe);const d=cE(ctx,p.ok,'gravity'),w=new qi.Group();w.add(d.o);d.o.position.y=-d.cy;return {w,o:d.o,d,k:1,sway:(d.o.userData.sway||[]).map(x=>({...x,x:0,z:0,r0:x.o.rotation.clone()}))}}
function q(x,y,z){return new qi.Quaternion().setFromEuler(new qi.Euler(x,y,z))}
function nearly(a,b,eps=1e-5){assert.ok(a.distanceTo(b)<eps,JSON.stringify([a.toArray(),b.toArray()]))}
const angles=[[0,0,0],[.65,1.45,.92],[2.6,-.8,-1.2],[0,0,Math.PI]];
function allMatrices(o){const a=[];o.updateWorldMatrix(true,true);o.traverse(n=>{if(n.isMesh)a.push([n.uuid,n.matrixWorld.clone(),n.isInstancedMesh?Array.from(n.instanceMatrix.array):null])});return a}
function same(a,b){assert.deepEqual(a.map(x=>x[0]),b.map(x=>x[0]));for(let j=0;j<a.length;j++){for(let i=0;i<16;i++)assert.ok(Math.abs(a[j][1].elements[i]-b[j][1].elements[i])<1e-6);if(a[j][2])assert.deepEqual(a[j][2],b[j][2])}}
for(const recipe of ['手链，金珠链，黄金，隔镶，红宝石，挂3个星星，名字：红烛','手链，细链，白金，素链，挂5个月亮，名字：月夜','手链，玉珠，冰种飘花，黄金，6毫米，挂3个钻边四叶草，名字：青翠']){
 const p=make(recipe);p.o.userData.morph(1);let rings; p.o.traverse(n=>{if(n.userData.hangingCharmLinks)rings=n});assert.ok(rings&&rings.count>0,recipe);
 for(const angle of angles){
  p.w.quaternion.copy(q(...angle));updateHangingJewelry(p,0);const initial=allMatrices(p.o),anchor=(m)=>new qi.Vector3().setFromMatrixPosition(m).addScaledVector(new qi.Vector3().setFromMatrixColumn(m,1),.75);
  const old=Array.from({length:rings.count},(_,j)=>{const m=new qi.Matrix4();rings.getMatrixAt(j,m);return anchor(m)});
  updateHangingJewelry(p,1);p.o.updateWorldMatrix(true,true);
  for(let j=0;j<rings.count;j++){const m=new qi.Matrix4();rings.getMatrixAt(j,m);nearly(anchor(m),old[j]);const actual=new qi.Vector3().setFromMatrixColumn(m,1).transformDirection(p.o.matrixWorld);nearly(actual,up,2e-5)}
  updateHangingJewelry(p,0);same(allMatrices(p.o),initial);
 }
 console.log('PASS chain gravity, fixed anchor, restored display',recipe);
}
for(const recipe of ['耳坠，长坠，白金，四爪，水滴，海蓝宝，7毫米','耳坠，长坠，黄金，圆形，红宝石，配钻石','耳坠，中长坠，白金，四爪，水滴，蓝宝石，6.8毫米','耳坠，耳钩，黄金，包镶，水滴，粉碧玺，7毫米','耳坠，耳圈，黄金，珍珠，6毫米']){
 const p=make(recipe),pivots=p.sway.filter(x=>x.hang);assert.equal(pivots.length,2,recipe);p.o.userData.mountBox?.(0);
 for(const angle of angles){p.w.quaternion.copy(q(...angle));updateHangingJewelry(p,0);const before=allMatrices(p.o),anchors=pivots.map(x=>x.o.getWorldPosition(new qi.Vector3()));updateHangingJewelry(p,1);for(let j=0;j<pivots.length;j++){let n=pivots[j].o;nearly(n.getWorldPosition(new qi.Vector3()),anchors[j]);nearly(up.clone().applyQuaternion(n.getWorldQuaternion(new qi.Quaternion())),up)}updateHangingJewelry(p,0);same(allMatrices(p.o),before)}
 p.o.userData.mountBox?.(1);const before=allMatrices(p.o);updateHangingJewelry(p,0);same(allMatrices(p.o),before);
 console.log('PASS hanging earring pair, fixed anchor, restored display',recipe);
}
for(const recipe of ['耳坠，耳钉，黄金，珍珠，6毫米','耳坠，排钻耳圈，白金，钻石，2.5毫米','项链，细链，黄金，珍珠，8毫米','手链，细链，黄金，隔镶，珍珠']){
 const p=make(recipe);assert.equal(p.sway.filter(x=>x.hang).length,0);p.w.quaternion.copy(q(.6,1,.9));const before=allMatrices(p.o);updateHangingJewelry(p,1);same(allMatrices(p.o),before);
}
console.log('Fixed jewelry and necklace unaffected.');
