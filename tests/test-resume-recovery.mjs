import fs from 'node:fs';
import assert from 'node:assert/strict';
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const start=html.indexOf('function makeResumeRecovery(api){'),end=html.indexOf('\nasync function tL()',start);
assert.ok(start>=0&&end>start,'resume watchdog must be installed');
let job=null;const setTimeout=cb=>(job=cb,1),clearTimeout=()=>{job=null};
const create=Function('setTimeout','clearTimeout',html.slice(start,end)+';return makeResumeRecovery')(setTimeout,clearTimeout);
function harness(options={}){
 let frames=0,kicks=0,retries=0,reloads=0,notices=0,hidden=false;const o={healthy:true,draw:true,retry:true,safe:true,...options};
 const watchdog=create({hidden:()=>hidden,lost:()=>!o.healthy,frame:()=>frames,kick:()=>{kicks++;if(o.draw)frames++},retry:()=>{retries++;if(o.retry)frames++},safe:async()=>o.safe,reload:()=>{reloads++;return true},notice:()=>notices++});
 return {watchdog,hide(){hidden=true;watchdog.cancel()},run:async()=>{const cb=job;if(cb){job=null;await cb()}},state:()=>({kicks,retries,reloads,notices}),set:o};
}
let h=harness();h.watchdog.resume();await h.run();assert.deepEqual(h.state(),{kicks:1,retries:0,reloads:0,notices:0});
h=harness({draw:false});h.watchdog.resume();await h.run();assert.deepEqual(h.state(),{kicks:1,retries:1,reloads:0,notices:0});
h=harness({draw:false,retry:false});h.watchdog.resume();await h.run();h.watchdog.resume();await h.run();assert.equal(h.state().reloads,1);
h=harness({healthy:false,draw:false});h.watchdog.resume();await h.run();assert.equal(h.state().reloads,1);assert.equal(h.state().retries,0);
h=harness({healthy:false,draw:false,safe:false});h.watchdog.resume();await h.run();assert.equal(h.state().reloads,0);assert.equal(h.state().notices,1);
h=harness({draw:false,retry:false});h.watchdog.resume();h.hide();await h.run();assert.equal(h.state().reloads,0);
h=harness();h.watchdog.resume(true);await h.run();assert.equal(h.state().reloads,1);
assert.match(html,/makeResumeRecovery\(\{hidden:.*?resumeSafe/s);
assert.match(html,/cancelAnimationFrame\(v2\);v2=0;nn\(\)/);
console.log('Resume: normal return, stale frame recovery, actual context loss, single safe reload, unsaved-state guard and background cancellation passed.');
