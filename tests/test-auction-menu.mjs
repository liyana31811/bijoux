import fs from 'node:fs';
import assert from 'node:assert/strict';
const source=fs.readFileSync(process.argv[2]||'index.html','utf8');
function between(a,b){const i=source.indexOf(a),j=source.indexOf(b,i+a.length);assert.ok(i>=0&&j>i);return source.slice(i,j)}
const makePicker=Function(between('function makeAuctionPicker(api){','\nfunction paintAuctionReply')+'\nreturn makeAuctionPicker')();
function picker(overrides={}){
 const lot={id:'lot0',lot:0,name:'sample',r:'sample-recipe'},scene={day:'2026-01-01',theme:'sample',list:[lot]},frames=[];
 let menu=true,closes=0,inspections=0,resolveAsk,rejectAsk,askStarted=false;
 const api={enabled:()=>true,scene:()=>scene,today:()=>scene.day,ready:()=>true,remaining:()=>1,taken:()=>false,sync:async()=>{},ask:()=>{askStarted=true;return new Promise((resolve,reject)=>{resolveAsk=resolve;rejectAsk=reject})},draw:frame=>frames.push(frame),closeMenu:()=>{menu=false;closes++},inspect:()=>inspections++,...overrides};
 const p=makePicker(api);return {p,show:()=>{menu=true},state:()=>({menu,closes,last:frames.at(-1),inspections,askStarted}),answer:x=>resolveAsk(x),reject:()=>rejectAsk(Error('disconnected'))}
}
{
 const s=picker(),waiting=s.p.invite();assert.equal(s.state().menu,false);assert.equal(s.state().last.stage,'waiting');assert.equal(s.state().closes,1);
 await Promise.resolve();assert.ok(s.state().askStarted);
 s.show();s.p.paint();assert.equal(s.state().menu,true);
 await s.p.invite();assert.equal(s.state().menu,false);assert.equal(s.state().last.stage,'idle');assert.equal(s.state().closes,2);
 s.answer('{"no":1,"reason":"Nice"}');await waiting;assert.equal(s.state().inspections,0);assert.equal(s.state().closes,2);
}
for(const overrides of [{enabled:()=>false},{scene:()=>null},{ready:()=>false},{today:()=> 'wrong-day'},{remaining:()=>0}]){
 const s=picker(overrides);await s.p.invite();assert.equal(s.state().menu,true);assert.equal(s.state().closes,0);assert.equal(s.state().askStarted,false);if(overrides.enabled===undefined)assert.ok(s.state().last.message);
}
{
 const s=picker(),waiting=s.p.invite();await Promise.resolve();s.answer('{"no":1,"reason":"Nice"}');await waiting;assert.equal(s.state().last.stage,'recommended');assert.equal(s.state().inspections,1);assert.equal(s.state().closes,1);
}
{
 const s=picker(),waiting=s.p.invite();await Promise.resolve();s.reject();await waiting;assert.equal(s.state().last.stage,'idle');assert.match(s.state().last.message,/连接不上/);assert.equal(s.state().closes,1);
}
// Execute the actual auction control callbacks with a small isolated DOM/audio facade.
const menuSource=between('let p=J=>{Q("mix").hidden=', '}let __=()=>{};');
const setup=Function('playing',`
 const fields=new Map(),node=()=>({dataset:{},children:[],handlers:{},style:{setProperty(){}},classList:{toggle(){}},setAttribute(){},removeAttribute(){},appendChild(el){this.children.push(el)},addEventListener(type,fn){this.handlers[type]=fn}});
 const Q=id=>{if(!fields.has(id))fields.set(id,node());return fields.get(id)},xt=()=>node(),io=[{id:'a',name:'A'},{id:'b',name:'B'}],rc=[],re={leaving:false,pauseSway(){}},Le=false;
 let saves=0,plays=0,wakes=0,Vp=()=>{},dh=()=>{},b2=()=>{},_e=playing;
 const R={song:'a',vol:.5,pace:1,hallSway:true,save(){saves++}},X={ok:true,wake(){wakes++},play(){plays++;return Promise.resolve()}},Wp=()=>R.song||'a',y_=()=> 'a',oi=()=>{},nn=()=>{},E2=()=>{},Ht={mode:'idle'},tt=()=>{};
 ${menuSource}
 return {open:()=>{Q('mix').hidden=false;Q('mixout').hidden=false},click:id=>Q('airs').children.find(x=>x.dataset.air===id).handlers.click(),volume:()=>{Q('vol').value=25;Q('vol').handlers.input();Q('vol').handlers.change()},sway:()=>{Q('hallSway').checked=false;Q('hallSway').handlers.change()},read:()=>({hidden:Q('mix').hidden,hiddenOut:Q('mixout').hidden,song:R.song,saves,plays,wakes})}
`);
for(const playing of [false,true]){
 const m=setup(playing);m.open();m.click('a');assert.deepEqual(m.read(),{hidden:true,hiddenOut:true,song:'a',saves:0,plays:0,wakes:0});
 m.open();m.click('b');assert.deepEqual(m.read(),{hidden:true,hiddenOut:true,song:'b',saves:1,plays:+playing,wakes:+playing});
 m.open();m.volume();m.sway();assert.equal(m.read().hidden,false);assert.equal(m.read().hiddenOut,false);
}
console.log('auction menu regression passed: valid invite closes immediately; reopen/cancel, invalid invite, failure/recommendation; selected/new tracks, playback and volume/sway.');
