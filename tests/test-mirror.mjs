import fs from 'node:fs';import assert from 'node:assert/strict';import path from 'node:path';import {fileURLToPath} from 'node:url';
const file=process.argv[2]||path.join(path.dirname(fileURLToPath(import.meta.url)),'index.html');
const s=fs.readFileSync(file,'utf8'), between=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const prior={d:"old",a:2,x:.2,y:.1,z:2,filter:false},fresh={d:"new",a:1,x:0,y:0,z:1.2,filter:false};
const oldRaw=JSON.stringify(prior);
function store({host=false,existing=prior,size=10,writeFails=false,mainSaves=[],hostSaves=[],concurrent=null,readbackMissing=false}={}){
 const raw=existing===null?null:JSON.stringify(existing);
 const init=Function('host','existing','size','raw','writeFails','mainSaves','hostSaves','concurrent','readbackMissing',`
 let i=host,r=existing,a=size,v=Promise.resolve(),ha='mirror',value=raw,hostValue=existing,updates=[],hostWrites=0;
 const localStorage={getItem:()=>value,setItem:(k,x)=>{if(writeFails)throw new Error('QuotaExceededError');value=x},removeItem:()=>{if(writeFails)throw new Error('QuotaExceededError');value=null}};
 const be=x=>updates.push(x),Wo=f=>f(),Se=async()=>readbackMissing&&hostWrites?null:({mirror:hostValue}),e={patchState:async x=>{hostWrites++;hostValue=x.mirror;return true},save:async()=>{if(concurrent)hostValue=concurrent;return hostSaves.length?hostSaves.shift():true}};
 const Fe={save:async()=>{if(concurrent)value=JSON.stringify(concurrent);return mainSaves.length?mainSaves.shift():true},${between('async savePic(', ',slips:')}};
 return {save:(...x)=>Fe.savePic(...x),read:()=>({r,value:host?hostValue:JSON.parse(value),updates,hostWrites})};
 `);return init(host,existing,size,raw,writeFails,[...mainSaves],[...hostSaves],concurrent,readbackMissing)
}
for(const host of [true,false]){
 for(const existing of [prior,null]){
  let x=store({host,existing,mainSaves:[false],hostSaves:[false,true]});
  assert.equal(await x.save(fresh,true),false);assert.deepEqual(x.read().value,existing);assert.deepEqual(x.read().r,existing);
  x=store({host,existing});assert.equal(await x.save(fresh,true),true);assert.deepEqual(x.read().value,fresh);
 }
 let x=store({host,size:1900000});assert.equal(await x.save(fresh,true),false);assert.deepEqual(x.read().value,prior);
}
let x=store({writeFails:true});assert.equal(await x.save(fresh,true),false);assert.deepEqual(x.read().value,prior);
x=store({host:true,hostSaves:[false,true]});assert.equal(await x.save(null),false);assert.deepEqual(x.read().value,prior);
x=store({host:true,hostSaves:[true]});assert.equal(await x.save(null),true);assert.equal(x.read().value,null);
const concurrent={d:"third",a:1,x:0,y:0,z:1,filter:true};
for(const host of [true,false]){
 for(const ok of [true,false]){
  const n=store({host,concurrent,mainSaves:[ok],hostSaves:[ok]});assert.equal(await n.save(fresh,true),false);assert.deepEqual(n.read().value,concurrent);assert.equal(n.read().hostWrites,host?1:0);
 }
}
x=store({host:true,readbackMissing:true});assert.equal(await x.save(fresh,true),false);assert.equal(x.read().hostWrites,1);assert.deepEqual(x.read().r,prior);
assert.match(between("layoutRestoreMirror=async pic=>",";R.pic&&Te"),/R\.savePic\(pic,true\)/);
function ui({existing=prior,off=false,saves=[],failLoad=false}={}){
 let state={existing,off,saves:[...saves],failLoad};return Function('state',`
 let Pn=state.off?null:state.existing,Y=state.off?state.existing:null,L=0,ya=true,ce=null,ei=false,log=[],texture='old',calls=[],retry=0;
 const I=x=>{log.push(x)},R={pic:state.existing,savePic:async(p,explicit)=>{calls.push({p,explicit});let ok=state.saves.length?state.saves.shift():true;if(ok)R.pic=p;return ok}};
 const Nt=async()=>{if(state.failLoad)throw Error('badload');return 'image'};
 const Je=(w,small)=>({c:{width:small?500:1000,height:small?500:1000},d:small?'fallback':'new',clear:false});
 const at=c=>{texture=c.width},ye=x=>{Pn=x},Pt=()=>{},nn=()=>{},N=()=>{},ee=()=>{},oe=()=>{retry++},Te=()=>{},clearTimeout=()=>{};
 const fields={glink:{value:'https://example.com/photo.png'},gtake:{disabled:false},gout:{addEventListener:(key,fn)=>fields.gout.fn=fn}};
 const Q=n=>fields[n];
 ${between('ce=async(Ne,dt)=>', ',Q("gfile").addEventListener')};
 ${between('let We=async()=>', ';Q("gtake").addEventListener')};
 ${between('Q("gout").addEventListener("click",async()=>',';let Je=')};
 return {importPhoto:()=>ce('photo'),link:We,toggle:()=>fields.gout.fn(),read:()=>({Pn,Y,R:R.pic,texture,link:fields.glink.value,log,calls,disabled:fields.gtake.disabled})}
 `)(state)
}
for(const off of [false,true]){
 for(const fromLink of [false,true]){
  const u=ui({off,saves:[false,false]}); const ok=await (fromLink?u.link():u.importPhoto());
  if(!fromLink)assert.equal(ok,false);const out=u.read();
  assert.deepEqual(out.R,prior);assert.deepEqual(out.Pn,off?null:prior);assert.deepEqual(out.Y,off?prior:null);assert.equal(out.texture,'old');
  assert.equal(out.link,'https://example.com/photo.png');assert.equal(out.disabled,false);assert.equal(out.calls.length,2);
  if(fromLink)assert.match(out.log.at(-1),/保存失败/);
 }
 const u=ui({off,saves:[false,true]});assert.equal(await u.importPhoto(),true);let out=u.read();assert.equal(out.R.d,'fallback');assert.equal(out.Pn.d,'fallback');assert.equal(out.Pn.filter,false);assert.equal(out.Y,null);assert.equal(out.texture,1000);
 const l=ui({off,saves:[true]});await l.link();assert.equal(l.read().link,'');assert.match(l.read().log.at(-1),/已保存/);
 const t=ui({off,saves:[false]});await t.toggle();assert.deepEqual(t.read().Pn,off?null:prior);assert.deepEqual(t.read().Y,off?prior:null);assert.match(t.read().log.at(-1),/保存失败/);
}
x=ui({failLoad:true});await x.link();assert.match(x.read().log.at(-1),/载入失败/);assert.equal(x.read().calls.length,0);
console.log('mirror regression passed: explicit quota/companion failure, rollback, failed upload/link/hidden photo, compressed fallback, host clear, link load error, hang/take failure.');
