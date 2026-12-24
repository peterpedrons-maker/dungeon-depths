import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const FOTOS=1, URL0='http://127.0.0.1:5321/', erros=[]; const NOME={cincolinhas:'Cinco Linhas'}; const P=process.argv[2];
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
async function abre(ir, semPerguntas) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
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
  return {page,i,ate,vai};
}
const { page, i, ate, vai } = await abre('cincolinhas', true);
await page.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' }); await page.evaluate(() => window.__mdd.noHud?.(true));
const S = await page.evaluate(() => window.__c5cinco().SALA), F=S.chao, px=(k)=>S.placas.x0+k*S.placas.passo;
const FACE = { acender: 3, igual: 2, denovo: 1, trocar: 4, seguir: 5 };
const foto=(n)=>page.screenshot({path:`${P}_${n}.png`});
for (let k=0;k<8;k++){ const w=S.solucao[k];
  await ate(() => window.__mdd.quiz().why.dieState === 'hand', null, 12000);
  await vai(px(k), S.placas.z + 1.3, px(k), F, S.placas.z, F);
  await page.keyboard.press(String(FACE[w])); await page.waitForTimeout(150); await page.keyboard.press('g');
  console.log(k, await ate(([k, w]) => window.__c5cinco().placas.split(' ')[k] === w, [k, w], 12000)); await page.keyboard.press('g'); }
await vai(1.4, -5.2, 1.6, -4, -9, F); await page.waitForTimeout(900); await foto('placas');
await ate(() => window.__mdd.quiz().why.dieState === 'hand', null, 12000);
await vai(S.alavanca[0], S.alavanca[1] + 1.1, 1.6, F + 1.2, -14, F);
await ate(() => window.__mdd.inv().prompt === 'Puxar a alavanca', null, 15000); await page.keyboard.press('e');
await ate(() => window.__c5cinco().passo >= 3, null, 30000);
await vai(0.6, -4.0, 3.0, -2.2, -14, F); await page.waitForTimeout(100); await foto('corre');
await vai(3.4, -7.6, 4, -1.6, -14, F);
await ate(() => window.__c5cinco().chamas.join('') === '13322', null, 60000); await foto('acesa');

console.log('resolvida', await ate(() => window.__c5cinco().resolvida, null, 40000));
await page.waitForTimeout(1500); await vai(3.4,-9.4,4,-1.2,-14,F); await page.waitForTimeout(700); await foto('aberta');

await vai(-5.9,-11,-8,0.7,-11,0);
console.log('racha', await ate(() => window.__c5cinco().altar === 'cracked', null, 40000)); await foto('racha');
console.log('empurra', await ate(() => window.__mdd.inv().prompt === 'Empurrar a pedra', null, 20000)); await page.keyboard.press('e');
console.log('abre', await ate(() => window.__c5cinco().altar === 'open', null, 30000)); await page.waitForTimeout(2500); await foto('aberto');
await vai(-5.5,-9.2,-8,1.0,-11.1,0); await page.waitForTimeout(1200); await foto('aberto2');
await vai(-5.6,-7.4,-7.6,1.5,-11.3,0); await page.waitForTimeout(1200); await foto('aberto3');
console.log(await page.evaluate(()=>JSON.stringify({...window.__c5cinco(),SALA:0})));
await browser.close();
