import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await b.newPage({ viewport: { width: 422, height: 195 }, hasTouch: true, isMobile: true });
await page.goto('http://127.0.0.1:5321/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
await page.evaluate(() => void window.__mdd.fim('denovo'));
await page.waitForFunction(() => window.__recuo?.filter(Boolean).length >= 6, null, { timeout: 300000 });
console.log(JSON.stringify(await page.evaluate(async () => {
  const { pesa } = await import('/src/scene/engine/preparo.ts');
  const raiz = window.__recuo[0].r.group.parent.parent;
  const mb = (n) => +(n / 1048576).toFixed(1);
  const S = window.__recuo.map((x) => { const p = pesa(x.r.group.parent); let d = 0; x.r.group.parent.traverse((o) => (o.isMesh || o.isPoints || o.isLine) && d++); return { nome: x.r.name, L: +x.L.toFixed(1), ms: x.custo, malhasMB: mb(p.malhas), imagensMB: mb(p.imagens), texturas: p.texs.size, pecas: d }; });
  const t = pesa(raiz);
  let outras = 0; for (const c of raiz.parent.children) if (c !== raiz) outras += pesa(c).imagens;
  return { S, palco: [mb(t.malhas), mb(t.imagens), t.texs.size], restoDoJogo: mb(outras) };
}), null, 1));
console.log(await page.evaluate(() => { const s = performance.now(); let x = 0; for (let i = 0; i < 3e7; i++) x += Math.sqrt(i); return 'conta de 30M raizes: ' + Math.round(performance.now() - s) + ' ms'; }));
await b.close();
