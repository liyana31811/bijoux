import fs from 'node:fs';import assert from 'node:assert/strict';
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const source=html.slice(html.lastIndexOf('<script>')+8,html.indexOf('async function tL('));
globalThis.window=globalThis;
globalThis.document={getElementById:()=>({textContent:''}),createElement:()=>({style:{},getContext:()=>({})}),documentElement:{style:{}}};
globalThis.localStorage={getItem:()=>null};globalThis.location={href:'https://localhost/'};
Function(html.match(/<script id="stock">([\s\S]*?)<\/script>/)[1])();
const {qi,Gb,cE,mt,turnUprightInspection,settleUprightInspection,updateHangingJewelry}=Function('return '+source+';return {qi,Gb,cE,mt,turnUprightInspection:typeof turnUprightInspection==="function"?turnUprightInspection:null,settleUprightInspection:typeof settleUprightInspection==="function"?settleUprightInspection:null,updateHangingJewelry};})();')();
assert.equal(typeof turnUprightInspection,'function');
for(const type of ['earrings','necklace']){
 const q=new qi.Quaternion(),e=()=>new qi.Euler().setFromQuaternion(q,'YXZ');
 for(let i=0;i<120;i++){assert.ok(turnUprightInspection(q,type,.6,.15,.45));assert.ok(Math.abs(e().x)<=Math.PI/12+1e-7);assert.ok(Math.abs(e().z)<=Math.PI/24+1e-7)}
 const yaw=e().y;assert.ok(Math.abs(yaw)>0.3,'horizontal turn must remain free');
 for(let i=0;i<180;i++)settleUprightInspection(q,type,1/60);
 assert.ok(Math.abs(e().x)+Math.abs(e().z)<.001,'on release, recover upright');
 assert.equal(settleUprightInspection(q,type,1/60),false,'after returning upright do not keep rendering');
 assert.ok(Math.abs(Math.atan2(Math.sin(e().y-yaw),Math.cos(e().y-yaw)))<1e-7,'preserve chosen yaw');
}
for(const type of ['ring','bracelet','chain']){const q=new qi.Quaternion();assert.equal(turnUprightInspection(q,type,.8,.5,.4),false);assert.equal(settleUprightInspection(q,type,1),false);assert.deepEqual(q.toArray(),[0,0,0,1])}
const ctx=Gb({}),recipe='手链，金珠链，黄金，隔镶，红宝石，挂3个星星，名字：红烛',d=cE(ctx,mt(recipe).ok,'fixture'),w=new qi.Group();w.add(d.o);d.o.userData.morph(1);let links;d.o.traverse(n=>{if(n.userData.hangingCharmLinks)links=n});assert.ok(links);
const cam=new qi.PerspectiveCamera(24,390/750,.1,1000);
cam.position.set(0,7,18);cam.lookAt(0,0,0);cam.updateMatrixWorld(true);
const screenUp=new qi.Vector3(0,1,0).applyQuaternion(cam.quaternion);
const entry={w,o:d.o,d,k:1,sway:[]};
for(const angle of [[Math.PI/2,0,0],[0,0,Math.PI/2],[1.2,1.5,2.1],[0,0,Math.PI]]){
 w.quaternion.setFromEuler(new qi.Euler(...angle));w.scale.setScalar(.1);
 updateHangingJewelry(entry,1,screenUp);w.updateWorldMatrix(true,true);
 for(let i=0;i<links.count;i++){const m=new qi.Matrix4();links.getMatrixAt(i,m);const anchor=new qi.Vector3().setFromMatrixPosition(m).applyMatrix4(d.o.matrixWorld);
 const up=new qi.Vector3().setFromMatrixColumn(m,1).transformDirection(d.o.matrixWorld);
 const a=anchor.clone().project(cam),b=anchor.clone().addScaledVector(up,.25).project(cam);
 assert.ok(b.y>a.y);assert.ok(Math.abs(b.x-a.x)<1e-6,'on screen, pendant must hang exactly vertically at every angle');
 }
}
console.log('Upright necklace/earring full horizontal spins, limited tilt, return-to-center and exact screen gravity for vertical wrist passed.');
