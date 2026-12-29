import fs from 'node:fs';import assert from 'node:assert/strict';
const source=fs.readFileSync(process.argv[2]||'index.html','utf8');
function between(a,b){const i=source.indexOf(a),j=source.indexOf(b,i+a.length);assert.ok(i>=0&&j>i);return source.slice(i,j)}
const {stageClearPlacement,commitClearPlacement,clearPlacementEqual,planLayout}=Function(between('const layoutCaps=','const layoutValidName=')+between('function stageClearPlacement(','\nasync function fE(')+'\nreturn {stageClearPlacement,commitClearPlacement,clearPlacementEqual,planLayout}')();
const clone=x=>JSON.parse(JSON.stringify(x));
const types={necklace:3,ring:6,bracelet:2,chain:2,earrings:4};
const full=Object.entries(types).flatMap(([type,n])=>Array.from({length:n},(_,i)=>({id:type+i,type,r:'original-'+type+i,in:true,n:i,at:i,f:'sender',l:1})));
const state={rev:'prior',lining:'green',photo:{d:'mock-user-photo',off:true,filter:false},layouts:[{id:'theme1',name:'精致',slots:full.map(i=>({id:i.id,type:i.type,n:i.n})),picture:{key:'mock'}}],layoutImages:{mock:'test-photo'},got:['gift-receipt'],items:[...full,{id:'spare',type:'ring',r:'other',in:false,at:42},{id:'unread',type:'earrings',r:'gift',u:1,in:false,note:'letter'}]};
function fixture({initial=state,writeModes=[],readModes=[],applyError=false}={}){
 let live=clone(initial.items),durable=clone(initial),writes=[],applied=0,reads=0;
 const api={read:async()=>{if(readModes[reads++]==='throw')throw Error('read failure');return clone(durable)},merge:()=>{},stage:()=>stageClearPlacement(live,()=>({...clone(initial),rev:'candidate',items:clone(live),lists:{rows:Object.fromEntries(Object.keys(types).map(k=>[k,live.filter(x=>x.type===k&&x.in).map(x=>x.id)]))}})),write:async value=>{writes.push(clone(value));const mode=writeModes.shift()||'ok';if(mode==='throw')throw Error('save failure');if(mode==='reject')return false;durable=clone(value);if(mode==='changed'){durable.rev='concurrent';durable.lining='rose';return false}return mode==='ok'},apply:(_value,alter)=>{if(applyError)throw Error('refresh');applied++;for(const [it,delta] of alter){it.in=delta.in;delete it.n}}};
 return {api,get live(){return live},get durable(){return durable},writes,get applied(){return applied}};
}
for(const initial of [state,{...state,items:state.items.map((x,i)=>i%2?{...x,in:false,n:void 0}:x)}]){
 const x=fixture({initial});const before=clone(x.live),staged=x.api.stage();assert.deepEqual(x.live,before);assert.equal(staged.n,before.filter(i=>i.in).length);assert.ok(staged.candidate.items.every(i=>!i.in));
 const result=await commitClearPlacement(x.api);assert.deepEqual(result,{status:'saved',n:staged.n});assert.equal(x.writes.length,1);assert.equal(x.applied,1);assert.ok(x.live.every(i=>!i.in));assert.equal(x.live.length,before.length);
 for(const k of ['photo','layouts','layoutImages','got','lining'])assert.deepEqual(x.durable[k],initial[k]);
 assert.deepEqual(x.durable.items.map(({in:_,n,...rest})=>rest),before.map(({in:_,n,...rest})=>rest));
 const theme=state.layouts[0],plan=planLayout(x.live,theme,row=>row.type);assert.equal(plan.missing.length,0);assert.equal(plan.matched,17);for(const [it,delta] of plan.alter){it.in=delta.in;it.n=delta.n}
 assert.deepEqual(x.live.filter(i=>i.in).map(i=>[i.id,i.n]),full.map(i=>[i.id,i.n]));
}
{
 const empty={...state,items:state.items.map(({n,...it})=>({...it,in:false}))};const x=fixture({initial:empty});
 assert.deepEqual(await commitClearPlacement(x.api),{status:'empty',n:0});assert.equal(x.writes.length,0);assert.deepEqual(x.durable,empty);
}
for(const mode of ['throw','reject']){
 const x=fixture({writeModes:[mode]});assert.equal((await commitClearPlacement(x.api)).status,'failed');assert.deepEqual(x.live,state.items);assert.deepEqual(x.durable,state);
}
{
 const x=fixture({writeModes:['staged','ok']});assert.equal((await commitClearPlacement(x.api)).status,'failed');assert.deepEqual(x.live,state.items);assert.deepEqual(x.durable,state);assert.equal(x.writes.length,2);
}
{
 const x=fixture({writeModes:['changed']});assert.equal((await commitClearPlacement(x.api)).status,'uncertain');assert.deepEqual(x.live,state.items);assert.equal(x.writes.length,1);assert.equal(x.durable.rev,'concurrent');assert.equal(x.durable.lining,'rose');
}
{
 const x=fixture({readModes:['ok','throw']});assert.equal((await commitClearPlacement(x.api)).status,'uncertain');assert.deepEqual(x.live,state.items);assert.equal(x.writes.length,1);assert.equal(x.applied,0);
}
{
 const x=fixture({applyError:true});assert.equal((await commitClearPlacement(x.api)).status,'saved_needs_reopen');assert.ok(x.durable.items.every(i=>!i.in));assert.equal(x.live.length,state.items.length);
}
assert.ok(clearPlacementEqual({a:1,b:2},{b:2,a:1}));assert.match(source,/if\(got\.rows\.every\(r=>r\.here\)\)\{pe\("这一档福袋中的首饰已全部收藏"\);return\}/);
assert.match(source,/clearBagResume=t;Fr\(\)/);
console.log('Clear placement transaction passed: full/partial/empty, all five categories, original theme restore, untouched inventory/receipt/photo/theme, save failure/rollback/concurrency/readback/reopen.');
