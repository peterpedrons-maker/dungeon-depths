// a volta: o rastro 7→6→7→3→7→8→5, o eco, o fogo. fotos: node rastro.mjs prefixo [so1]
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const [pre] = process.argv.slice(2);
const X=[-5,0,5],DZ=[4.2,9.2,14.2],HY=[.25,.55,.25,1.85,1,1,1.85,1.4,.25],Z0=-18;
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto('http://127.0.0.1:5321/?cap5=1&ir=seguir&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 90000 });
await p.waitForTimeout(6000);
await p.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
const R = await p.evaluate(() => window.__mdd.state().room);
const vai = (x,z,a,y,c) => p.evaluate(([i,x,z,a,y,c]) => window.__mdd.placeIn(i,x,z,Math.atan2(-(a-x),-(c-z)),Math.atan2(y-1.6,Math.hypot(a-x,c-z)),0),[R,x,z,a,y,c]);
const ate = (f,a,ms=25000) => p.waitForFunction(f,a,{timeout:ms,polling:40}).then(()=>1,()=>0);
const solto = () => ate(() => window.__mdd.quiz().why.dieState === 'hand', null, 30000);
const foto = async (n) => { await p.screenshot({ path: `${pre}_${n}.png`, timeout: 60000 }); const f = await p.evaluate(() => window.__mdd.perf()); console.log(n, f.calls, f.tris); };
await solto(); await p.evaluate(() => window.__mdd.face(5));
const ids = [7,6,7,3,7,8,5];
await p.evaluate(([x,y,z]) => window.__mdd.drop(x,y,z), [X[1], HY[7]+.3, Z0+DZ[2]+.86]);
console.log('assenta', await ate(() => window.__mdd.entao().dado?.ids.join() === '7'));
for (let k=1;k<ids.length;k++) {
  await vai(0,.4,X[ids[k]%3],HY[ids[k]]+.12,Z0+DZ[(ids[k]/3)|0]+.86);
  await ate((i)=>window.__mdd.entao().mira===i,`${ids[k]}`,8000);
  await p.keyboard.press('e');
  console.log(ids[k], await ate((s)=>window.__mdd.entao().dado?.ids.join(' ')===s, ids.slice(0,k+1).join(' ')));
}
await p.waitForTimeout(800);
await vai(0,1.0,0,1.2,-12); await p.waitForTimeout(900); await foto('entrada');
await p.evaluate(() => window.__mdd.face(1)); await vai(0,.4,0,1.6,-18); await p.keyboard.press('g');
console.log('eco', await ate(() => !!window.__mdd.entao().eco));
await solto();
await p.evaluate(([x,y,z]) => { window.__mdd.face(3); window.__mdd.drop(x,y,z); }, [X[1], HY[7]+1.3, Z0+DZ[2]]);
await ate(() => window.__fires['O Fogo que Corre']().lit[7]);
await vai(0,1.0,0,1.2,-12);
for (const t of [700,1500,1500,1500]) { await p.waitForTimeout(t); await foto('f'+t+'_'+Date.now()%100000); }
await b.close();
