// anda por cada escada da s11 (sobe e desce, três faixas), e compara os pés com a pedra que se vê
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 400, height: 225 } })).newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto(`http://127.0.0.1:5321/?cap6=1&ir=pescoco&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 100000 });
await p.waitForTimeout(3000);
const i = await p.evaluate(() => { const R = window.__mdd.three().renderer; R.render = () => {}; return window.__mdd.state().room; });
const Y = (k) => 3.65 + 3.67 * k;
const XS = [-8, -5.6, 0, 5.6, 8];
const lajes = [[1, 2, 3], [2, 1, 2], [3, 1, 2], [4, 1, 2], [4, 2, 3], [5, 1, 2]];
const casos = [];
for (const z of [-11.5, -11.2, -10.8]) casos.push(['subida', '000000', [-5.8, z, 0], [3.2, z, Y(0)]]);
for (const z of [-4, -3, -2]) casos.push(['patamar', '000000', [4.2, z, 0], [7.2, z, 1]]);
for (const [n, k, a, z0, z1] of [['lance0', 0, -8, -14.2, -15.8], ['lance1', 1, 6.8, -14.6, -16], ['lance2', 2, 6.8, -13.8, -12.4]])
  for (const dx of [0.32, 0.6, 0.9]) { const s = Math.sign(z1 - z0); casos.push([n, '000000', [a + dx, z0 - s * 0.9, Y(k)], [a + dx, z1 + (n === 'lance2' ? -0.02 : s * 0.05), Y(k + 1)]]); }
lajes.forEach(([k, a, c], n) => { for (const e of [1, 2]) for (const z of [-15.9, -14.2, -12.5]) { const L = '000000'.split(''); L[n] = String(e); const [x0, x1] = [XS[a], XS[c]]; const lo = e === 1 ? x0 + 0.5 : x1 - 0.5; const hi = e === 1 ? x1 - 0.45 : x0 + 0.45; const g = 0; casos.push([`laje${n}${e === 1 ? 'A' : 'B'}`, L.join(''), [lo, z, Y(k - 1) + 0.33], [hi, z, Y(k) - 0.3]]); } });
const filtro = process.argv[2] && new RegExp(process.argv[2]);
for (const [nome, L, A, B] of casos) {
  if (filtro && !filtro.test(nome)) continue;
  for (const [sent, de, para] of [['sobe', A, B], ['desce', B, A]]) {
    const r = await p.evaluate(async ([i, L, de, para, corre]) => {
      const T = window.__mdd.three(); const THREE = T.THREE; window.__c6pescocoPoe(L.split('').map(Number), true);
      const room = T.rooms[i]; const cam = T.camera;
      const M = window.__mdd;
      M.placeIn(i, de[0], de[1], Math.atan2(-(para[0] - de[0]), -(para[1] - de[1])), 0, de[2]);
      await new Promise((r) => setTimeout(r, 120));
      const w0 = M.state(); const o = [w0.x - de[0], w0.z - de[1]]; window.__o ??= o;
      const S = []; const t0 = performance.now();
      const key = (t, k) => window.dispatchEvent(new KeyboardEvent(t, { key: k, code: k === 'w' ? 'KeyW' : 'ShiftLeft', bubbles: true }));
      if (corre) key('keydown', 'Shift');
      key('keydown', 'w');
      let fim = null;
      await new Promise((ok) => { const f = () => { const s = M.state(); const x = s.x - window.__o[0], z = s.z - window.__o[1]; S.push([x, z, M.feet(), performance.now() - t0]);
        const u = ((x - de[0]) * (para[0] - de[0]) + (z - de[1]) * (para[1] - de[1])) / ((para[0] - de[0]) ** 2 + (para[1] - de[1]) ** 2);
        if (u >= 1) (fim = 'chegou', ok()); else if (performance.now() - t0 > 9000) (fim = 'PRESO', ok()); else requestAnimationFrame(f); }; f(); });
      key('keyup', 'w'); key('keyup', 'Shift');
      return { fim, S };
    }, [i, L, de, para, process.env.CORRE]);
    // saltos: queda ou subida de um quadro
    const REPOE = 0; let sob = 0, des = 0; for (let k = 1; k < r.S.length; k++) { const d = r.S[k][2] - r.S[k - 1][2]; sob = Math.max(sob, d); des = Math.min(des, d); }
    const f = r.S.at(-1);
    console.log(nome.padEnd(8), L, `z${A[1]} x${A[0].toFixed(1)}`.padEnd(14), sent.padEnd(5), r.fim, `fim ${f[0].toFixed(2)},${f[1].toFixed(2)} pés ${f[2]} (quer ${para[2].toFixed(2)})`, `maior quadro +${sob.toFixed(2)} ${des.toFixed(2)}`, `${(r.S.length / (f[3] / 1000)).toFixed(0)} fps`);
  }
}
await b.close();
