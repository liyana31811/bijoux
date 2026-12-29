import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import {webcrypto} from "node:crypto";
const page=fs.readFileSync("shell/copy.html","utf8"),source=fs.readFileSync("shell/index.html","utf8"),sums=fs.readFileSync("SHA256SUMS","utf8");
const script=page.match(/<script>([\s\S]*?)<\/script>/)[1];
function element(){return {disabled:false,hidden:false,value:"",textContent:"",handlers:{},addEventListener(n,f){this.handlers[n]=f},focus(){},select(){},setSelectionRange(a,b){this.range=[a,b]}}}
let clipboard="",bad=false,legacy=false;
const elements=Object.fromEntries(["copy","download","select","retry","status","source","manual"].map(x=>[x,element()]));
const ctx={document:{getElementById:id=>elements[id],execCommand:()=>{clipboard=elements.source.value;return true}},navigator:{clipboard:{writeText:s=>{if(legacy)return Promise.reject(Error("denied"));clipboard=s;return Promise.resolve()}}},crypto:webcrypto,TextDecoder,Uint8Array,Date,fetch:async url=>url.includes("SHA256SUMS")?{ok:true,text:async()=>sums}:{ok:true,arrayBuffer:async()=>new TextEncoder().encode(bad?"changed":source).buffer}};
vm.runInNewContext(script,ctx);
for(let i=0;i<100&&elements.copy.disabled;i++)await new Promise(r=>setTimeout(r,10));
assert.equal(elements.copy.disabled,false);assert.equal(elements.source.value,source);elements.copy.handlers.click();await new Promise(r=>setTimeout(r,0));assert.equal(clipboard,source);assert.match(elements.status.textContent,/已复制完整代码/);
legacy=true;clipboard="";elements.copy.handlers.click();await new Promise(r=>setTimeout(r,0));assert.equal(clipboard,source);assert.equal(elements.manual.open,true);assert.deepEqual(elements.source.range,[0,source.length]);
bad=true;await elements.retry.handlers.click();assert.equal(elements.copy.disabled,true);assert.match(elements.status.textContent,/版本正在同步/);
console.log("PASS exact complete shell clipboard and fallback, rejecting mismatched release");
