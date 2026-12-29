// Release smoke tests: real offline gift CLI + the exact same card's receiver,
// bundled decompressor, recipe parser and text-rendering helpers. The receiver
// test stubs only persistent storage, scene updates and DOM; no WebGL/device claim.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import zlib from 'node:zlib';
import {spawnSync} from 'node:child_process';

const root=path.resolve(process.argv[2]||'.');
const file=path.join(root,'index.html'), cli=path.join(root,'gift.mjs');
const html=fs.readFileSync(file,'utf8');
let checks=0;
function passed(label){checks++;console.log('PASS',label)}
function run(args,valid=true){
 const p=spawnSync(process.execPath,[cli,...args],{cwd:root,encoding:'utf8',timeout:30_000,env:{...process.env,BIJOUX_CARD:file}});
 if(p.error)throw p.error;
 if(valid)assert.equal(p.status,0,p.stderr);
 else{assert.equal(p.status,1,p.stderr);assert.ok(p.stderr.trim(),'expected a diagnostic');assert.ok(!p.stdout.trim(),'invalid input must not emit a code')}
 return p.stdout.trim();
}
const encode=(raw,level=6,prefix='Bijoux0')=>prefix+zlib.deflateSync(Buffer.from(typeof raw==='string'?raw:JSON.stringify(raw)),{level}).toString('hex')+'Z';
function unpack(code){assert.match(code,/^Bijoux0[0-9a-f]+Z$/);return JSON.parse(zlib.inflateSync(Buffer.from(code.slice(7,-1),'hex')).toString())}
const recipe='戒指，双排宽戒，白金，四爪，圆形，钻石，1.9毫米，配蓝宝石，名字：银澜';
const old='戒指，素圈，白金，四爪，圆形，钻石，6毫米，名字：银澜';
const special='戒指，素圈，白金，四爪，圆形，钻石，6毫米，名字：验收，刻字：A&B，留言：<img src=x onerror=window.__probe=1> Hello café';
const valid=run([recipe]);
assert.ok(valid.startsWith(recipe));assert.match(valid,/游戏内估价 US\$ \d+/);passed('CLI validates and prices a new style');
const code=run([recipe,'QA','Belle']), raw=unpack(code);
assert.equal(raw.recipe,recipe);assert.equal(raw.from,'QA');assert.equal(raw.sign,'Belle');passed('CLI makes a real same-version round-tripping gift');
const exact=run([special,'<svg/onload>','Belle']), specialRaw=unpack(exact);
assert.equal(specialRaw.from,'<svg/onload>');assert.equal(specialRaw.sign,'Belle');assert.ok(specialRaw.recipe.includes('刻字：A&B'));assert.ok(specialRaw.recipe.includes('Hello café'));assert.ok(!specialRaw.recipe.includes('<img'));passed('CLI canonicalizes special note/engraving safely, preserves literal sender');
const remount=run(['--from',old,'黄金','QA','Belle']), remountRaw=unpack(remount);
assert.equal(remountRaw.old,old);assert.equal(remountRaw.recipe,'黄金');passed('CLI packs remount with original item');
run(['无效的配方','QA','Belle'],false);
run([recipe,'','Belle'],false);
run([recipe,'abcdefghijklm','Belle'],false);
run([recipe,'QA','<script>'],false);
run(['--from',old,'换红宝石','QA','Belle'],false);
passed('CLI rejects invalid recipe, sender, signature and incompatible remount');
const mismatchDir=fs.mkdtempSync(path.join(os.tmpdir(),'bijoux-mismatch-'));
try{
 const changed=path.join(mismatchDir,'index.html');
 fs.writeFileSync(changed,html+'\n');
 const mismatch=spawnSync(process.execPath,[cli,recipe],{cwd:root,encoding:'utf8',timeout:30000,env:{...process.env,BIJOUX_CARD:changed}});
 assert.equal(mismatch.status,1);assert.match(mismatch.stderr,/不是同版/);assert.ok(!mismatch.stdout.trim());
 passed('CLI rejects mismatched HTML before executing the parser');
}finally{fs.rmSync(mismatchDir,{recursive:true,force:true});}


function card(){
 const match=html.match(/<script>\(\(\)=>\{var SA=[\s\S]*?<\/script>/),stock=html.match(/<script id="stock">([\s\S]*?)<\/script>/);
 assert.ok(match&&stock,'same-version card scripts missing');
 const m=match[0].slice(8,-9);
 function section(a,b){const i=m.indexOf(a),j=m.indexOf(b,i);assert.ok(i>=0&&j>i,'card extraction changed: '+a);return m.slice(i,j)}
 // Same extraction boundaries as gift.mjs plus exact UI receiver and render helpers.
 const first=m.indexOf('var fF=n=>');assert.ok(first>0);
 const gift=section('var Kg="123456789','function Mw(){return null}'),extra=section('hs=n=>','var fs=2;');
 const receive=section('let B2=p=>','let U2='), text=section('tt=(p,_)=>','v_=0,cn=p=>').replace(/,$/,';'), letter=section('function hx(p)','let nM=');
 const nodes=new Map(),created=[];
 function element(tag){return{
  tag,textContent:'',classList:{toggle(){}},hidden:false,
  set innerHTML(_){throw Error('unsafe HTML sink')},
  set outerHTML(_){throw Error('unsafe HTML sink')},
  insertAdjacentHTML(){throw Error('unsafe HTML sink')}
 }}
 const document={getElementById(id){if(!nodes.has(id))nodes.set(id,element(id));return nodes.get(id)},createElement(tag){created.push(tag);return element(tag)},body:{classList:{add(){}}},write(){throw Error('unsafe HTML sink')}};
 const box={console,window:{},document,navigator:{},performance:{now:()=>1},setTimeout,clearTimeout};box.self=box.window;vm.createContext(box);
 vm.runInContext(stock[1],box);
 // State callbacks are deterministic, in-memory test doubles; actual w_ handles
 // receipt, local duplicate rejection, code decoding and recipe validation.
 const state='let V=[],R={got:[],save:()=>Promise.resolve(true)},Fe=()=>{},Ge=()=>({}),li=()=>{},cn=()=>{},$={},xe=()=>V,qp="佚名";';
 const view='let er=null,Q=id=>document.getElementById(id),stopGiftLetterWriting=()=>{},rM=()=>{},oi=()=>{},startGiftLetterWriting=()=>{};';
 vm.runInContext(m.slice(0,first)+';'+gift+';var '+extra+';'+state+view+'let '+text+letter+receive+';globalThis.api={stock,Sr,mt,qy,decode:$3,w_,V,R,hx,xt};})();',box);
 box.api.stock();
 return {api:box.api,nodes,created};
}
const {api:A,nodes,created}=card();
assert.equal(A.qy(code,A.decode).ok.recipe,raw.recipe);
assert.equal(A.qy(code,A.decode).ok.from,raw.from);
const item=A.w_(code);assert.ok(item.it);assert.equal(await item.saved,true);assert.equal(A.V.length,1);
assert.ok(A.w_(code).had);assert.equal(A.V.length,1);
const recompressed=encode(JSON.stringify(raw),0);
assert.notEqual(recompressed,code);
assert.equal(A.qy(recompressed,A.decode).ok.id,A.qy(code,A.decode).ok.id);
assert.ok(A.w_(recompressed).had);
A.R.got.push(item.it.id);A.V.splice(0);
assert.ok(A.w_(code).had);assert.equal(A.V.length,0);passed('card decodes CLI gift and rejects same local gift ID, even recompressed or previously collected');
const edited=A.w_(remount);assert.ok(edited.it,edited.err);assert.match(edited.it.r,/黄金/);assert.ok(edited.it.of);assert.ok(await edited.saved);passed('card accepts remount and keeps old-reference metadata');
const damaged=code.slice(0,-3)+(parseInt(code.slice(-3,-1),16)^255).toString(16).padStart(2,'0')+'Z';
const malformed=[code.slice(0,-1),damaged,encode('not json'),encode(null),encode({recipe:'无效的配方',from:'QA'}),'Bijoux0'+'00'.repeat(4001)+'Z'];
for(const bad of malformed){const total=A.V.length;assert.ok(A.w_(bad).err,'invalid external code accepted');assert.equal(A.V.length,total)}
assert.ok(A.w_(encode(raw,6,'BijouxLot0')).lot);passed('card rejects malformed, corrupted, oversized, incompatible and lot codes without adding items');
const external=encode({recipe:special,from:'<svg/onload>',sign:'Belle'});
const incoming=A.w_(external);assert.ok(incoming.it,incoming.err);assert.equal(await incoming.saved,true);
const jewelry=A.mt(incoming.it.r).ok;assert.ok(jewelry);assert.equal(incoming.it.f,'<svg/onload>');assert.ok(jewelry.note.includes('onerror=window.__probe=1'));assert.ok(!jewelry.note.includes('<img'));assert.equal(jewelry.engrave,'A&B');
A.hx({day:'QA',note:jewelry.note,from:incoming.it.f});
assert.equal(nodes.get('ssay').textContent,jewelry.note);assert.equal(nodes.get('ssign').textContent,'<svg/onload>');
const literal='<img src=x onerror=window.__probe=1>&';
const display=A.xt('span','test',literal);assert.equal(display.textContent,literal);assert.equal(display.tag,'span');assert.deepEqual(created,['span']);passed('external gift text stays literal in card letter/text helpers; markup sinks throw if called');
console.log(`${checks} smoke checks passed (receiver/storage/DOM isolated; not real-device WebGL)`);
