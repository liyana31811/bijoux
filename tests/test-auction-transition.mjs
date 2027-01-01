import fs from 'node:fs';
import assert from 'node:assert/strict';
const source=fs.readFileSync(process.argv[2]||'index.html','utf8');
function section(a,b){const i=source.indexOf(a),j=source.indexOf(b,i+a.length);assert.ok(i>=0&&j>i);return source.slice(i,j)}
const enter=section('async function xx(){','function yA(');
const reset=section('function Y2(p=$[Ze])','let wh=');
const settling=source.includes('function settleBoxForAuction(){')?section('function settleBoxForAuction(){','function dr('):'';
const make=Function(`
const state={present:[],stored:[],disposed:[],started:false};const $={};
const vec=()=>({set(){},identity(){}}),u={remove(w){state.present=state.present.filter(x=>x!==w)}};
const add=(id,at,inBox,ghost=false,gone=false)=>{const w={id},entry={id,at,it:{in:inBox},w,o:{userData:{morph(){}},position:{}},d:{cy:0},sway:[],w3:vec(),Q:vec(),to:0,k:0.7,gone,...(ghost?{ghost:{id:id+'-ghost'}}:{})};$[id]=entry;if(at==='air')state.present.push(w);if(ghost)state.present.push(entry.ghost);return entry};
add('box-ring','air',true);add('catalog','air',false);add('discarded','air',false,false,true);let Xn=add('box-ghost','box',true,true);
let re=null,Le=false,Ze=null,Nn=null,ms=1,fr=1,ps=4,Ow=1,hc=1,tr=null,ct=null,Ut=null;const R={day:{d:'2026-12-31',t:[],n:1,pool:10},auctionSalt:'example',save(){}};
const Rt=()=>Object.values($).filter(x=>x.at==='air'),Gp=p=>{if(p.ghost)u.remove(p.ghost);p.ghost=null;if(Xn===p)Xn=null},pt=p=>{p.at='box'},retireDiscardedEntry=p=>{delete $[p.id];state.disposed.push(p.id)},v88RingMacroRestore=()=>{},qn=()=>{},Pt=()=>{},nn=()=>{};
const auctionPick={paint(){}},dM=()=> '2027-01-01',B2=()=>false,hM=()=>'',pM=async()=>{},ry=()=>({theme:'theme',pieces:[]}),cn=()=>{},Ht={mode:'rest'},f2=()=>{},dh=()=>{},Vp=()=>{},Vs=()=>{},Hi=()=>{},Fi=()=>{},fM=()=>{},lc=()=>{},nS=()=>({g:{visible:false}}),l={},f={},c={add(){}},Sa=()=>false,Ge=()=>{},Q=()=>({classList:{remove(){}}}),document={body:{classList:{add(){},remove(){}}}},retireFailedAuctionLots=()=>{};
const yA=()=>({start(){state.started=true;state.rendered=state.present.map(x=>x.id);state.overlay=[ms,fr,ps];}});
${reset}
${settling}
${enter}
return {run:async()=>{await xx();return {state,entries:Object.fromEntries(Object.entries($).map(([k,v])=>[k,{at:v.at,k:v.k,ghost:v.ghost??null}]))}}}
`);
const {state,entries}=await make().run();
assert.ok(state.started);
assert.deepEqual(state.rendered,[],'box item in air and crossfade clone must not be visible when auction starts');
assert.deepEqual(state.overlay,[0,0,0],'inspection cached frame must be cleared');
assert.equal(entries['box-ring'].at,'box');
assert.equal(entries['box-ghost'].at,'box');
assert.equal(entries.catalog.at,'store');
assert.ok(state.disposed.includes('discarded'));
assert.equal(entries['box-ghost'].ghost,null);
console.log('PASS actual auction entry: mid-return, catalog item, deleted item and return ghost cleared before hall camera.');
