// CAPÍTULO 7, A ANDAR (docs/cap7/planta.md): do patamar da descida ao pé da parede lisa, e de volta, sem ficar preso, sem cair e pelas três salas na ordem.
// PEDE SERVIDOR (de desenvolvimento). Uso: node tools/verify_c7_anda.mjs [--url http://127.0.0.1:5321/] [--fotos pasta]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const args = process.argv.slice(2);
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const URL0 = opt('--url') ?? 'http://127.0.0.1:5321/';
const FOTOS = opt('--fotos');
let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'));
}
let fail = 0;
const ok = (c, m) => (console.log(`${c ? '✓' : '✗'} ${m}`), c || fail++);
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await b.newPage({ viewport: { width: FOTOS ? 640 : 256, height: FOTOS ? 360 : 144 } });
page.on('pageerror', (e) => ok(false, 'erro: ' + e.message.slice(0, 200)));
await page.goto(`${URL0}?cap7=1&ir=descida&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
const s0 = await page.evaluate(() => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes('A Descida')));
ok(s0 > 0, `a descida é a sala ${s0}`);
await page.waitForTimeout(3000);
// a rota: [sala (a partir da descida), x, z, pés que se esperam ou nada]
const IDA = [[0, 2, -9, 0], [0, 2, -40], [0, 2, -73], [0, -5.05, -73], [0, -5.05, -50], [0, -5.05, -28.5, -49], [1, 0, 20, 0], [1, 3.4, 2, 0], [1, 21, 0, 0], [2, 0, -2, 0], [2, 0, -12.5, 0]];
const anda = async (rota, nome) => {
  for (const [r, x, z, y] of rota) {
    const res = await page.evaluate(
      ([i, x, z]) =>
        new Promise((pronto) => {
          const t0 = performance.now();
          let melhor = Infinity, desde = t0;
          window.dispatchEvent(new KeyboardEvent('keydown', { key: 'w', code: 'KeyW', bubbles: true }));
          const f = () => {
            const p = window.__mdd.where(i);
            const d = Math.hypot(x - p.x, z - p.z);
            const t = performance.now();
            if (d < melhor - 0.05) (melhor = d), (desde = t);
            if (d < 0.6 || t - desde > 9000) {
              window.dispatchEvent(new KeyboardEvent('keyup', { key: 'w', code: 'KeyW', bubbles: true }));
              return pronto({ d, p: { ...p, pes: p.pes }, s: (t - t0) / 1000 });
            }
            window.__mdd.lookIn(i, Math.atan2(-(x - p.x), -(z - p.z)), -0.1);
            requestAnimationFrame(f);
          };
          f();
        }),
      [s0 + r, x, z],
    );
    ok(res.d < 0.6 && (y === undefined || Math.abs(res.p.pes - y) < 0.05), `${nome}: ${r + 1}ª sala (${x}; ${z}), pés ${res.p.pes.toFixed(2)}, falta ${res.d.toFixed(2)} m, ${res.s.toFixed(1)} s`);
    if (FOTOS) await page.screenshot({ path: `${FOTOS}/${nome}_${r}_${x}_${z}.png`, timeout: 120000 });
    // na sala do Juiz, a parede do poente só se abre depois das sete linhas (c7juizArte.ts): ele fica ao pé da luz até lá
    if (nome === 'ida' && r === 1 && x === 3.4) {
      const abriu = await page.waitForFunction(() => window.__juiz7?.aberta(), null, { timeout: 240000, polling: 500 }).then(() => true, () => false);
      ok(abriu, 'as sete linhas passaram e a parede abriu-se');
    }
    if (res.d >= 0.6) return;
  }
};
await anda(IDA, 'ida');
await anda([...IDA].reverse(), 'volta');
await b.close();
console.log(fail ? `${fail} FALHA(S)` : 'OK');
process.exit(fail ? 1 : 0);
