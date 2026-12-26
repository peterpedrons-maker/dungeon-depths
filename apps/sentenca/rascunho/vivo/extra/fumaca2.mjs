import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const S='/tmp/claude-0/s/744101831698/scratchpad', D=S+'/pubdist', B='/dungeon-depths/sentenca/';
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/json','.mp3':'audio/mpeg','.woff2':'font/woff2'};
const sv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(!u.startsWith(B)){r.writeHead(404);return r.end()}let f=path.join(D,u.slice(B.length)||'index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]??'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(5333);
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
for(const [n,q] of [process.argv.slice(2)]){
 const c=await b.newContext({viewport:{width:480,height:270},serviceWorkers:'block'});const p=await c.newPage();let e=0;p.on('pageerror',x=>{e++;console.log(n,'ERRO',x.message.slice(0,200))});
 await p.goto(`http://127.0.0.1:5333${B}?${q}&splash=0&lang=pt`);await p.waitForFunction(()=>window.__mdd||document.querySelector("canvas"),null,{timeout:60000});await p.waitForTimeout(60000);await p.screenshot({path:`${S}/fu_${n}.png`,timeout:240000});console.log(n,'erros',e);await c.close();}
await b.close();sv.close();
