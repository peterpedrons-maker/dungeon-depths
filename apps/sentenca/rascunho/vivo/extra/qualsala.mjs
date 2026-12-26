import { createRequire } from 'module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 320, height: 180 } });
p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 200)));
await p.goto('http://127.0.0.1:5321/?cap6=1&ir=retrato&titulo=0&intro=0&lang=pt', { timeout: 240000 });
await p.waitForFunction(() => window.__mdd?.state, null, { timeout: 400000 });
await p.waitForTimeout(8000);
const out = await p.evaluate(async () => {
  const m = window.__mdd, i = m.state().room, o = [], nomes = m.rooms();
  o.push(i, JSON.stringify(nomes).slice(0, 80));
  // y e x locais do Retrato: 6 m para dentro da sala ate 9 m para dentro da de antes, a z = -4 (a entrada), e de volta
  const xs = []; for (let x = -4; x >= -17; x -= 0.5) xs.push(x);
  for (const lista of [xs, [...xs].reverse()]) for (const x of lista) {
    const w = m.localToWorld(i, x, 1, -4);
    m.place(w[0], w[2], 0, 0, w[1]);
    await new Promise((f) => setTimeout(f, 400));
    o.push(x + ':' + m.state().room);
  }
  // dentro do poco, em baixo
  const e = m.localToWorld(i, -14.8, 1, -16); m.place(e[0], e[2], 0, 0, e[1]); await new Promise((f) => setTimeout(f, 600));
  o.push('poco:' + m.state().room);
  return o.join(' ');
});
console.log(out);
await b.close();
