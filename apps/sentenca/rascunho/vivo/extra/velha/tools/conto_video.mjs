// GRAVA UM FILME DO CONTADOR inteiro, quadro a quadro (24/s), em 4 navegadores ao mesmo tempo (~2 min; PORTA=5321, o servidor de desenvolvimento).
//   node tools/conto_video.mjs <1|2|3|4> <pasta dos quadros>   · o som: tools/conto_audio.mjs (a faixa começa 1 s antes do filme) · juntar: ffmpeg
//   PLANO=6 node tools/conto_video.mjs 3 <pasta>   · só um plano, num navegador só (na 3ª e na 4ª história, o número é o do roteiro)
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [h, pasta, nParte = '4', so = ''] = process.argv.slice(2);
fs.mkdirSync(pasta, { recursive: true });
const PORTA = process.env.PORTA ?? 5321;
const F = 24;
const abre = async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.addInitScript(() => (window.__contoManual = { pending: 0 }));
  p.on('pageerror', (e) => console.log('ERRO', e.message));
  await p.goto(`http://127.0.0.1:${PORTA}/?vitrine=conto&h=${h}&splash=0&titulo=0&intro=0&lang=pt`);
  await p.waitForFunction(() => window.__contoPlano && window.__conto, null, { timeout: 60000 });
  return { b, p };
};
// os planos e as durações
const { b: b0, p: p0 } = await abre();
const pls = await p0.evaluate(async (h) => (await import('/src/ui/conto/contosvivos.ts')).CONTOS[h].planos.map((x, i) => ({ d: x.d, nr: x.nr ?? i + 1 })), +h);
const ds = pls.map((x) => x.d);
const um = process.env.PLANO ? pls.findIndex((x) => x.nr === +process.env.PLANO) : -1;
await b0.close();
const total = ds.reduce((a, b) => a + b, 0);
const N = um >= 0 ? 1 : Math.min(+nParte, ds.length);
const partes = Array.from({ length: N }, () => []);
let soma = 0;
ds.forEach((d, i) => { partes[Math.min(N - 1, Math.floor((soma + d / 2) / total * N))].push(i); soma += d; });
await Promise.all(partes.map(async (ks, n) => {
  if (so && !so.split(',').includes(String(n))) return;
  const { b, p } = await abre();
  // um passo do relógio: espera o quadro do jogo consumir o tempo e devolve a tela
  const passo = (dt) => p.evaluate((dt) => new Promise((ok) => {
    const m = window.__contoManual; m.pending = dt;
    const t0 = performance.now(); const v = () => (m.pending === 0 || performance.now() - t0 > 4000 ? requestAnimationFrame(() => { const c = document.querySelector('.conto canvas'); ok({ s: window.__conto, u: c ? c.toDataURL().split(',')[1] : null }); }) : requestAnimationFrame(v));
    requestAnimationFrame(v);
  }), dt);
  let k = 0;
  const poe = (r) => fs.writeFileSync(`${pasta}/${n}_${String(k++).padStart(5, '0')}.png`, Buffer.from(r.u, 'base64'));
  if (um >= 0) { await p.evaluate((k) => window.__contoPlano(k, 0), um); poe(await passo(0.0001)); }
  else if (n > 0) { await p.evaluate((k) => window.__contoPlano(k, 0), ks[0]); await passo(0.0001); }
  const fim = n < N - 1 ? partes[n + 1][0] : -1;
  for (let g = 0; g < (um >= 0 ? Math.round(ds[um] * F) - 1 : 4000); g++) {
    const r = await passo(1 / F);
    if (!r.u || r.s.fase === 'fim' || r.s.fase === 'descobre' || (fim >= 0 && r.s.fase === 'filme' && r.s.pl >= fim)) break;
    poe(r);
  }
  console.log('parte', n, k, 'quadros');
  await b.close();
}));
