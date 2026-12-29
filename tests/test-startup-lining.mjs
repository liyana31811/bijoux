import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const code=html.match(/<script>\s*\(function\(\)\{\s*const root=document.documentElement,room=window.PolarisRoom;[\s\S]*?<\/script>/)[0].replace(/^<script>|<\/script>$/g,'');
function run(saved,host=false,handoff){const root={dataset:{}},window=host?{PolarisRoom:{patchState(){}}}:{};if(handoff)window.__bijouxLoadingLining=handoff;const localStorage={getItem(){return saved}};vm.runInNewContext(code,{document:{documentElement:root},window,localStorage});return {...root.dataset}}
for(const v of ['violet','wine','green','navy','rose','champ','moon']){assert.deepEqual(run(JSON.stringify({lining:v})),{v});assert.match(html,new RegExp('html\\[data-v='+v+'\\]\\{--lining-bg:linear-gradient'));assert.deepEqual(run(JSON.stringify({lining:v}),true),{awaitLining:''})}
assert.deepEqual(run(JSON.stringify({lining:'pink'})),{v:'rose'});
for(const val of [null,'bad'])assert.deepEqual(run(val),{v:"wine"});for(const val of ['{}','{"lining":"unknown"}'])assert.deepEqual(run(val),{v:"violet"});assert.deepEqual(run(null,true,"champ"),{v:"champ",awaitLining:""});
assert.doesNotMatch(html,/<meta name="color-scheme" content="dark">/);
assert.match(html,/html,body\{background:transparent\}/);
assert.match(html,/html::before\{[^}]+opacity:0;transition:opacity \.34s ease/);
assert.match(html,/html\[data-v\]::before\{opacity:1\}/);
assert.doesNotMatch(html,/html\{background:#1a1022\}|html\[data-await-lining\] body\{background-color:#1a1022\}/);
assert.match(html,/dataset\.v=p,delete document\.documentElement\.dataset\.awaitLining/);
console.log('PASS seven saved lining colours, legacy pink, missing/corrupt state, authoritative host wait and fade CSS');
