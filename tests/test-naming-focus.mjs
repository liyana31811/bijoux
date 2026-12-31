import fs from 'node:fs';
import assert from 'node:assert/strict';
const src=fs.readFileSync(process.argv[2]||'index.html','utf8');
function between(a,b){const i=src.indexOf(a),j=src.indexOf(b,i+a.length);assert.ok(i>=0&&j>i);return src.slice(i,j)}
const auction=between('Q("bid").addEventListener("click",()=>{','async function mM(');
const design=between('function V_(p){','let Ea=');
const setup=Function('lot','sample','original',`
 const nodes=new Map(),Q=id=>{if(!nodes.has(id))nodes.set(id,{hidden:true,value:'',focus(){focuses++},select(){selects++},addEventListener(type,cb){this[type]=cb}});return nodes.get(id)};
 let xs,focuses=0,selects=0,Ze=lot.id,re={day:'today'},dn=original,gt=()=>lot,bc=()=>1,mt=r=>({ok:r}),R={me:'Designer'},tt=()=>{},oi=()=>{},Se=()=>false,document={body:{classList:{add(){}}}};
 ${auction}
 ${design}
 return {auction:()=>Q('bid').click(),design:()=>V_(sample),state:()=>({name:Q('nname').value,visible:!Q('naming').hidden,authorVisible:!Q('nby').hidden,focuses,selects})};
`);
const lot={id:'lot0',name:'Original auction name'},sample={r:{name:'Original design name'}};
const a=setup(lot,sample,null);a.auction();assert.deepEqual(a.state(),{name:lot.name,visible:true,authorVisible:false,focuses:0,selects:0});
for(const original of [null,{id:'old'}]){const d=setup(lot,sample,original);d.design();assert.deepEqual(d.state(),{name:sample.r.name,visible:true,authorVisible:true,focuses:0,selects:0})}
assert.match(src,/id="nname" maxlength="40" autocomplete="off" spellcheck="false" enterkeyhint="done"/);
console.log('Naming focus regression passed: auction, design and remake use prefilled original names without focusing or selecting input.');
