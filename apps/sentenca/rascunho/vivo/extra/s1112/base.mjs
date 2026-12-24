// AS SALAS DO CAPÍTULO 5 NO JOGO (?cap5=1): a solução de cada uma posta com o motor de verdade (engine/entao.ts) e a porta que abre; um erro que a
// Casa recusa. PEDE SERVIDOR: npx vite --config vite.nohmr.config.ts --port 5321 --strictPort
// Uso: node tools/verify_c5_jogo.mjs [--url http://127.0.0.1:5321/] [--fotos <pasta>] [--sala pedramolhada|escorregao|frionospes|ferrugem|aguaparada|bocaseca|comlicenca|bemencerado|quemvemla|parapeito]. A prova de solução única é dos tools/verify_c5_<sala>.mjs.
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { desenhar } from '/home/user/dungeon-depths/apps/sentenca/src/scene/gizPontos.js';
import { desenharAnel } from '/home/user/dungeon-depths/apps/sentenca/src/scene/nofundoConta.js';
const args = process.argv.slice(2);
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const URL0 = opt('--url') ?? 'http://127.0.0.1:5321/';
const FOTOS = opt('--fotos');
const SO = opt('--sala');
const NOME = { pedramolhada: 'Pedra Molhada', escorregao: 'Escorregão', frionospes: 'Frio nos Pés', ferrugem: 'Ferrugem', aguaparada: 'Água Parada', bocaseca: 'Boca Seca', comlicenca: 'Com Licença', bemencerado: 'Bem Encerado', quemvemla: 'Quem Vem Lá', parapeito: 'Parapeito' };
let chromium;
try {
  ({ chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright'));
} catch {
  ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'));
}
let fail = 0;
const ok = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail++;
};
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const erros = [];
async function abre(ir, semPerguntas) {
  const page = await browser.newPage({ viewport: { width: FOTOS ? 640 : 320, height: FOTOS ? 360 : 180 } });
  page.on('pageerror', (e) => erros.push(e.message));
  // (as perguntas do dado já respondidas: numa sala parada, a do corredor de trás abre no meio do teste e segura as teclas)
  if (semPerguntas)
    await page.addInitScript(() => {
      const g = Storage.prototype.getItem;
      const r = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }])));
      Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? r : g.call(this, k); };
    });
  await page.goto(`${URL0}?cap5=1&ir=${ir}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 90000 });
  // (sem placa de vídeo, a sala leva até 20 s montando os materiais: só começa com a imagem firme, senão os prazos abaixo estouram sozinhos)
  await page.evaluate(() => new Promise((pronto) => {
    const t0 = performance.now();
    let ant = t0, bons = 0;
    const f = () => {
      const t = performance.now();
      bons = t - ant < 350 ? bons + 1 : 0;
      ant = t;
      if (bons >= 12 || t - t0 > 45000) pronto();
      else requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }));
  const i = await page.evaluate((n) => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes(n)), NOME[ir]);
  const ate = (f, arg, ms = 40000) => page.waitForFunction(f, arg, { timeout: ms, polling: 30 }).then(() => true, () => false);
  const vai = (x, z, a, b, c, feet) =>
    page.evaluate(
      ([i, x, z, a, b, c, feet]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - (feet ?? 0), Math.hypot(a - x, c - z)), feet),
      [i, x, z, a, b, c, feet],
    );
  const foto = (n) => FOTOS && page.screenshot({ path: `${FOTOS}/${ir}_${n}.png` });
  // põe o dado na primeira parada e o empurra pelas outras, uma por uma
  const rastro = async (ids, P, de) => {
    const [x, z] = P(ids[0]);
    await vai(de[0], de[1], x, 0, z);
    await page.waitForTimeout(400);
    await page.keyboard.press('5');
    await page.keyboard.press('g');
    if (!(await ate((id) => window.__mdd.entao().dado?.ids.join() === id, ids[0]))) return false;
    for (let k = 1; k < ids.length; k++) {
      await page.evaluate((id) => window.__mdd.entaoEmpurra(id), ids[k]);
      if (!(await ate((s) => window.__mdd.entao().dado?.ids.join(' ') === s, ids.slice(0, k + 1).join(' ')))) return false;
    }
    return true;
  };
  return { page, i, ate, vai, foto, rastro };
}

export { abre, ok, browser, erros };
