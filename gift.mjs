// Validate/wrap a recipe against the actual *same-version* local card.
// Run only with a trusted project index.html (not arbitrary third-party HTML).
import fs from 'node:fs';
import vm from 'node:vm';
import zlib from 'node:zlib';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const CARD_SHA256 = "2ef3ce2b5a1cd69d109b1318bfbe80d253f6ad402c80f8b09935d64f6100e5cd"; // updated by scripts/release.py
const file=process.env.BIJOUX_CARD||fileURLToPath(new URL('./index.html',import.meta.url));
function load(file){
 const bytes=fs.readFileSync(file);
 if(createHash('sha256').update(bytes).digest('hex')!==CARD_SHA256)throw Error('index.html 与 gift.mjs 不是同版；请重新下载同一版本的两个文件');
 const src=bytes.toString('utf8');
 const match=src.match(/<script>\(\(\)=>\{var SA=[\s\S]*?<\/script>/),stock=src.match(/<script id="stock">([\s\S]*?)<\/script>/);
 if(!match||!stock)throw Error('请把这个工具和同版可信 index.html 放在一起');
 const m=match[0].slice(8,-9),section=(a,b)=>{const i=m.indexOf(a),j=m.indexOf(b,i);if(i<0||j<=i)throw Error('卡片版本不兼容');return m.slice(i,j)};
 const first=m.indexOf('var fF=n=>');if(first<0)throw Error('找不到同版配方解析器');
 const gift=section('var Kg="123456789','function Mw(){return null}'),extra=section('Yy=n=>','var fs=2;');
 const box={console,window:{},document:{},navigator:{},performance:{now:()=>1},setTimeout,clearTimeout};box.self=box.window;vm.createContext(box);
 vm.runInContext(stock[1],box);
 vm.runInContext(m.slice(0,first)+';'+gift+';var '+extra+';globalThis.api={stock,Sr,xn,Bn,by,Ey,Zi,ga,jy,qy};})();',box);
 box.api.stock();return box.api;
}
function fail(t){console.error(t);process.exit(1)}
try{
 const A=load(file);const a=process.argv.slice(2);
 const old=a[0]==='--from'?(a.shift(),a.shift()):null;const [line,from,sign=""]=a;
 if(!line)fail('用法：node gift.mjs "完整配方" [赠予人] [英文签名]；改款：--from "原配方" "只写改动"。不填赠予人只校验。');
 let r,oldCanonical;
 if(old!==null){const prior=A.Sr(old);if(!prior.ok)fail('原件：'+prior.err);oldCanonical=A.xn(prior.ok);r=A.jy(prior.ok,line,{by:prior.ok.by||"佚名",hone:from});}
 else r=A.Sr(line);
 if(!r.ok)fail(r.err||'配方未通过');for(const tip of r.tips||[])console.error('注意：'+tip);
 const canon=A.xn(r.ok),back=A.Sr(canon);
 if(!back.ok||A.Bn(back.ok)!==A.Bn(r.ok))fail('配方回读不一致');
 if(from===undefined){console.log(canon);console.log('游戏内估价 US$ '+A.Zi(back.ok));process.exit(0)}
 if(!from.trim()||Array.from(from.trim()).length>12)fail('赠予人最多12字');if(sign&&!/^[A-Za-z]{1,24}$/.test(sign))fail('英文签名最多24个英文字母');
 const raw={recipe:oldCanonical?line:canon,from:from.trim(),sign,...oldCanonical?{old:oldCanonical}:{}};
 const result='Bijoux0'+zlib.deflateSync(Buffer.from(JSON.stringify(raw))).toString('hex')+'Z';
 const decoded=A.qy(result,b=>zlib.inflateSync(b).toString());
 if(!decoded.ok||decoded.ok.recipe!==raw.recipe||decoded.ok.from!==raw.from||decoded.ok.sign!==raw.sign||(oldCanonical&&decoded.ok.old!==oldCanonical))fail('打包回读不一致');
 console.log(result);
}catch(e){fail(e.message)}

