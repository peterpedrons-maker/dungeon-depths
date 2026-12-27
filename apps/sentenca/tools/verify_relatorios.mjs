// OS RELATÓRIOS DE ERRO AUTOMÁTICOS (DESIGN.md §148): confere, no navegador, sem tocar no Supabase de verdade (todo pedido para o
// supabase.co e para o GoatCounter é interceptado e respondido aqui):
//  (a) no caminho do jogo publicado (forçado com `mdd-stats-force`, como os testes de players/stats): um erro vira UM relatório `relatar`
//      com os campos certos; o mesmo erro de novo não manda outro; a promessa rejeitada também conta; o freio de 5 por dia segura o resto;
//      sem rede, o relatório fica na fila e vai na próxima abertura (com o mesmo número);
//  (b) um quadro parado 1,5 s com a página à vista vira um «congelou» (um só por sala); com a aba escondida e de volta, ou com a página
//      congelada pelo navegador e retomada, nenhum; e 12 s com quadros de 60 ms viram um «lento»;
//  (c) com a opção «Enviar relatórios de erro» desligada, nada sai;
//  (d) fora do jogo publicado (desenvolvimento, teste automático) nada sai; com `--preview URL` confere também o build (vite preview);
//  (e) a tela de administrador mostra a aba Relatórios com dados de mentira, filtra por tipo, e «Copiar para o Claude» produz o texto;
//  (f) nenhum erro de página além dos provocados.
// Precisa do servidor de desenvolvimento: npx vite --config vite.nohmr.config.ts --host 127.0.0.1 --port 5241
// Uso: node tools/verify_relatorios.mjs [--url http://127.0.0.1:5241/] [--preview http://127.0.0.1:4173/dungeon-depths/sentenca/]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

const args = process.argv.slice(2);
const opt = (k, d) => {
  const i = args.indexOf(k);
  return i >= 0 ? args[i + 1] : d;
};
const URL0 = opt('--url', process.env.RELATORIOS_URL ?? 'http://127.0.0.1:5241/');
const PREVIEW = opt('--preview', null);
let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'));
}
const exe = process.env.CHROME ?? '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const browser = await chromium.launch({ executablePath: exe, args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });

const fails = [];
const check = (ok, what, extra = '') => {
  console.log(`${ok ? 'ok   ' : 'FALHOU'} ${what}${extra ? `  (${extra})` : ''}`);
  if (!ok) fails.push(what);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PROVOKED = /teste relat|teste promessa|teste fila|teste desligado|teste dev|teste limite/;

// um contexto novo, com tudo que sai para fora interceptado. `force` = o caminho do jogo publicado; `cfg` = configurações gravadas
const LOW = { quality: 'baixa', shadows: 'desligadas', lang: 'pt', langChosen: true }; // (o Chromium daqui desenha na CPU: leve, para quadros mais curtos)
async function open({ force = false, cfg = LOW, url = URL0, query = '?titulo=0&intro=0&splash=0&lang=pt', admin = null } = {}) {
  const context = await browser.newContext({ viewport: { width: 640, height: 400 } });
  const sent = []; // os pedidos ao supabase: { path, body }
  await context.route(/supabase\.co/, async (route) => {
    const req = route.request();
    const u = new URL(req.url());
    let body = null;
    try {
      body = req.postDataJSON();
    } catch {
      /* */
    }
    sent.push({ path: u.pathname + u.search, body });
    if (admin && req.method() === 'GET' && /\/rest\/v1\/relatorios/.test(u.pathname)) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(admin) });
    if (admin && req.method() === 'GET') return route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
    return route.fulfill({ status: 204, body: '' });
  });
  await context.route(/goatcounter\.com/, (route) => route.fulfill({ status: 204, body: '' }));
  await context.addInitScript(
    ({ force, cfg, admin }) => {
      if (!localStorage.getItem('rel-init')) {
        localStorage.clear();
        localStorage.setItem('rel-init', '1');
        localStorage.setItem('mdd-progress-v1', JSON.stringify({ flags: { intro: true, caiu: true, dado: true, caderno: true, fogo: true }, burned: {} }));
        if (force) localStorage.setItem('mdd-stats-force', '1');
        if (cfg) localStorage.setItem('mdd-config-v1', JSON.stringify(cfg));
        if (admin) localStorage.setItem('mdd-admin-sessao', JSON.stringify({ access: 'x', refresh: 'y', until: Date.now() + 3600e3 }));
      }
      // (o Chromium daqui desenha na CPU, e um quadro do jogo leva 100 ms ou mais, com picos de segundos: para medir o DETECTOR, e não esse
      // desenho, os desenhos viram nada; o laço, o motor e os tempos de quadro continuam de verdade)
      for (const P of [WebGLRenderingContext.prototype, WebGL2RenderingContext.prototype])
        for (const f of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements', 'readPixels', 'blitFramebuffer'])
          if (P[f]) P[f] = function () {};
      window.__copied = null;
      try {
        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t) => void (window.__copied = t) } });
      } catch {
        /* */
      }
    },
    { force, cfg, admin: !!admin },
  );
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url + query, { waitUntil: 'load' });
  return { context, page, sent, errors };
}
const rel = (sent) => sent.filter((s) => /\/rpc\/relatar/.test(s.path)).map((s) => s.body?.p);
const toPlay = async (page) => {
  // (o jogo carregado de verdade: desde a moldura da tela cheia, DESIGN.md §168, o jogo é importado depois do `load` da página, e o modo 'play'
  // chega antes do fim do carregamento)
  await page.waitForFunction(() => window.__mdd?.boot?.().mode === 'play' && window.__mdd?.boot?.().ready && window.__mdd?.state?.(), null, { timeout: 240000 });
  await sleep(2500);
  // (os primeiros 60 quadros de jogo não contam no registro: esperam-se por quadros, e não por tempo, que nesta máquina varia muito)
  await page.evaluate(() => new Promise((fim) => { let n = 0; const q = () => (++n > 90 ? fim() : requestAnimationFrame(q)); requestAnimationFrame(q); }));
};
const throwLater = (page, msg) => page.evaluate((m) => setTimeout(() => { throw new Error(m); }), msg);
const block = (page, ms) => page.evaluate((ms) => { const t = performance.now(); while (performance.now() - t < ms); }, ms);
// zera o "já mandei" da sessão e a conta do dia (o Chromium daqui tem quadros longos de verdade, que viram relatórios legítimos)
const reset = (page) => page.evaluate(() => (localStorage.removeItem('mdd-relatorios-dia'), window.__relatorios.reset()));
const PROV = 1450; // um quadro provocado de 1,5 s (os longos de verdade deste Chromium ficam abaixo disto)
const provoked = (sent) => rel(sent).filter((x) => x?.tipo === 'congelou' && x.quadros?.parado >= PROV);

// ── (a) e (b): o caminho do jogo publicado ──
{
  const { context, page, sent, errors } = await open({ force: true });
  await toPlay(page);
  const atOpen = rel(sent);
  check(!atOpen.some((x) => x?.tipo === 'erro'), '(a) nenhum erro relatado ao abrir', atOpen.map((x) => `${x.tipo} ${x.quadros?.parado ?? ''}`).join(', ') || 'nada mandado');
  await reset(page);
  const sentBefore = sent.length;

  await throwLater(page, 'teste relatório A');
  await sleep(600);
  await throwLater(page, 'teste relatório A');
  await sleep(800);
  let rs = rel(sent).filter((r) => r?.tipo === 'erro' && /teste relatório A/.test(r.mensagem));
  check(rs.length === 1, '(a) um erro vira um relatório, e o repetido não manda outro', `${rs.length}`);
  const r = rs[0] ?? {};
  const dev = await page.evaluate(() => localStorage.getItem('mdd-jogador'));
  const fields = {
    tipo: r.tipo === 'erro',
    mensagem: /^Error: teste relatório A/.test(r.mensagem ?? ''),
    pilha: typeof r.pilha === 'string' && r.pilha.length > 0 && r.pilha.length <= 1500,
    versao: typeof r.versao === 'string' && r.versao.length > 0,
    sala: typeof r.sala === 'string' && r.sala.length > 0,
    capitulo: r.capitulo === 1,
    estado: /^jogo/.test(r.estado ?? ''),
    quadros: r.quadros && typeof r.quadros.mediana === 'number' && typeof r.quadros.p95 === 'number' && typeof r.quadros.maior === 'number' && r.quadros.n > 0,
    perfil: r.perfil && /^\d+x\d+$/.test(r.perfil.tela) && r.perfil.dpr > 0 && r.perfil.idioma === 'pt' && typeof r.perfil.celular === 'boolean' && r.perfil.imagem.length > 0,
    navegador: /^\S.* · \S+ \d+/.test(r.navegador ?? ''),
    aparelho: !!dev && r.aparelho === dev,
    quando: !Number.isNaN(Date.parse(r.quando)),
    rid: /^[0-9a-f-]{36}$/.test(r.rid ?? ''),
    teste: r.teste === true,
    pequeno: JSON.stringify(r).length < 4000,
    'sem texto do jogador': !/caderno-notas|mdd-diary/.test(JSON.stringify(r)),
  };
  const bad = Object.entries(fields).filter(([, v]) => !v).map(([k]) => k);
  check(bad.length === 0, '(a) os campos do relatório', bad.length ? `faltou: ${bad.join(', ')}` : `${r.sala} · ${r.estado} · ${r.navegador} · ${r.versao} · ${JSON.stringify(r.quadros)}`);
  // o pedido: keepalive e a chave pública
  check(sent.some((s) => /\/rpc\/relatar/.test(s.path)), '(a) o pedido vai para /rest/v1/rpc/relatar');

  await page.evaluate(() => setTimeout(() => Promise.reject(new Error('teste promessa'))));
  await sleep(800);
  check(rel(sent).some((x) => x?.tipo === 'erro' && /promessa: Error: teste promessa/.test(x.mensagem)), '(a) a promessa rejeitada também vira relatório');

  // o freio do dia: já foram 2 hoje; mais 6 erros diferentes, só 3 passam (5 no total)
  for (let i = 0; i < 6; i++) await throwLater(page, `teste limite ${i}`);
  await sleep(1200);
  const day = await page.evaluate(() => JSON.parse(localStorage.getItem('mdd-relatorios-dia') || 'null'));
  const afterOpen = rel(sent.slice(sentBefore));
  check(afterOpen.length === 5 && day?.n === 5, '(a) no máximo 5 por aparelho por dia', `${afterOpen.length} mandados, conta ${day?.n}`);

  // (b) a aba escondida e de volta: o quadro longo não conta
  await reset(page);
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
    const t = performance.now();
    while (performance.now() - t < 1500);
    delete document.visibilityState;
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await sleep(1500);
  check(provoked(sent).length === 0, '(b) aba escondida e de volta: nenhum «congelou»');
  // a página congelada pelo navegador (ciclo de vida: frozen → active) e retomada
  const cdp = await context.newCDPSession(page);
  await cdp.send('Page.setWebLifecycleState', { state: 'frozen' });
  await sleep(1600);
  await cdp.send('Page.setWebLifecycleState', { state: 'active' });
  await sleep(1500);
  check(provoked(sent).length === 0, '(b) página congelada pelo navegador e retomada: nenhum «congelou»');

  // o congelamento de verdade, com a página à vista
  await reset(page);
  await block(page, 1500);
  await sleep(1200);
  let fr = provoked(sent);
  check(fr.length === 1 && fr[0].quadros?.parado >= 1400 && fr[0].quadros?.maior >= 1400, '(b) um quadro de 1,5 s vira «congelou»', fr[0] ? `parado ${fr[0].quadros?.parado} ms, ${fr[0].mensagem}, sala ${fr[0].sala}` : 'nenhum');
  await block(page, 1500);
  await sleep(1200);
  fr = provoked(sent);
  check(fr.length === 1, '(b) o segundo congelamento na mesma sala não manda outro', `${fr.length}`);
  const envSlow = await page.evaluate(() => window.__relatorios.frameStats());
  console.log(`      (os quadros deste Chromium, sem nada provocado: mediana ${envSlow.mediana} ms, p95 ${envSlow.p95}, maior ${envSlow.maior})`);

  // lento: 12 s com quadros de 60 ms
  await reset(page);
  const slow0 = sent.length;
  await page.evaluate(() => {
    const end = performance.now() + 12500;
    const hog = () => {
      const t = performance.now();
      while (performance.now() - t < 60);
      if (t < end) requestAnimationFrame(hog);
    };
    requestAnimationFrame(hog);
  });
  await sleep(13500);
  const sl = rel(sent.slice(slow0)).filter((x) => x?.tipo === 'lento');
  check(sl.length === 1 && sl[0].quadros?.mediana >= 60, '(b) 10 s com a mediana acima de 50 ms vira «lento» (uma vez)', sl[0] ? `mediana ${sl[0].quadros?.mediana} ms, p95 ${sl[0].quadros?.p95}` : 'nenhum');

  // sem rede: fica na fila; na próxima abertura, vai (com o mesmo número)
  await reset(page);
  await context.setOffline(true);
  const n0 = rel(sent).length;
  await throwLater(page, 'teste fila');
  await sleep(800);
  const q = await page.evaluate(() => JSON.parse(localStorage.getItem('mdd-relatorios-fila') || '[]'));
  check(q.length === 1 && rel(sent).length === n0, '(a) sem rede: o relatório fica na fila', `fila ${q.length}`);
  // (a página fecha sem rede; a rede volta com o jogo fechado; o jogo abre de novo noutra aba)
  await page.close();
  await sleep(1500);
  await context.setOffline(false);
  const page2 = await context.newPage();
  page2.on('pageerror', (e) => errors.push(e.message));
  await page2.goto(URL0 + '?titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'load' });
  // (o jogo abrindo ocupa a página por vários segundos aqui; a fila sai 4 s depois que o código começa a rodar)
  let got = [];
  for (let i = 0; i < 60 && !got.length; i++) {
    await sleep(1000);
    got = rel(sent).filter((x) => x?.mensagem?.includes('teste fila'));
  }
  await sleep(1000);
  got = rel(sent).filter((x) => x?.mensagem?.includes('teste fila'));
  const q2 = await page2.evaluate(() => JSON.parse(localStorage.getItem('mdd-relatorios-fila') || '[]'));
  check(got.length >= 1 && got.every((x) => x.rid === q[0]?.rid) && q2.length === 0, '(a) na abertura seguinte, a fila é mandada', `${got.length} pedido(s), fila agora ${q2.length}`);

  const unexpected = errors.filter((m) => !PROVOKED.test(m));
  check(unexpected.length === 0, '(f) nenhum erro de página além dos provocados', unexpected.slice(0, 3).join(' | '));
  await context.close();
}

// ── (c) a opção desligada ──
{
  const { context, page, sent, errors } = await open({ force: true, cfg: { ...LOW, errReports: false } });
  await toPlay(page);
  await throwLater(page, 'teste desligado');
  await page.evaluate(() => window.__relatorios.reset());
  await block(page, 1500);
  await sleep(1500);
  check(rel(sent).length === 0, '(c) com «Enviar relatórios de erro» desligado, nada sai', `${rel(sent).length}`);
  check(errors.filter((m) => !PROVOKED.test(m)).length === 0, '(f) nenhum erro de página (opção desligada)');
  await context.close();
}

// ── (d) desenvolvimento e teste automático: nunca ──
for (const [label, url] of [['desenvolvimento', URL0], ...(PREVIEW ? [['build (vite preview)', PREVIEW]] : [])]) {
  const { context, page, sent } = await open({ url });
  if (label === 'desenvolvimento') await toPlay(page);
  else await sleep(15000);
  await throwLater(page, 'teste dev');
  await block(page, 1500);
  await sleep(1500);
  check(sent.length === 0, `(d) ${label}, sem forçar: nenhum pedido ao Supabase`, `${sent.length}`);
  await context.close();
}

// ── (e) a tela de administrador ──
{
  const now = Date.now();
  const iso = (m) => new Date(now - m * 60000).toISOString();
  const base = { versao: 'sentenca-v208', capitulo: 1, navegador: 'Android 14 · Chrome 131', teste: false, quadros: { mediana: 17, p95: 33, maior: 1520, n: 540, parado: 1520 }, perfil: { imagem: 'media/baixas/medio', celular: true, tela: '915x412', dpr: 2.6, idioma: 'pt' } };
  const mock = [
    { ...base, id: 5, rid: 'a5', criado: iso(1), aparelho: '11111111-aaaa-4aaa-8aaa-000000000001', tipo: 'congelou', mensagem: 'quadro parado mais de 1 s', sala: 'Sala 4 · A Cisterna', estado: 'jogo · gema', pilha: '' },
    { ...base, id: 4, rid: 'a4', criado: iso(5), aparelho: '11111111-aaaa-4aaa-8aaa-000000000002', tipo: 'erro', mensagem: 'quadro: TypeError: x is undefined', sala: 'Sala 7 · O Claustro', estado: 'jogo · caderno', pilha: 'TypeError: x is undefined\n    at frame (index-abc.js:1:2345)\n    at loop (index-abc.js:1:999)' },
    { ...base, id: 3, rid: 'a3', criado: iso(60), aparelho: '11111111-aaaa-4aaa-8aaa-000000000001', tipo: 'erro', mensagem: 'quadro: TypeError: x is undefined', sala: 'Sala 7 · O Claustro', estado: 'jogo', pilha: 'TypeError: x is undefined\n    at frame (index-abc.js:1:2345)' },
    { ...base, id: 2, rid: 'a2', criado: iso(300), aparelho: '11111111-aaaa-4aaa-8aaa-000000000003', tipo: 'contexto', mensagem: 'contexto do caderno perdido', sala: 'Sala 4 · A Cisterna', estado: 'jogo · gema', pilha: '' },
    { ...base, id: 1, rid: 'a1', criado: iso(900), aparelho: '11111111-aaaa-4aaa-8aaa-000000000009', tipo: 'lento', mensagem: 'mediana de 50+ ms por 10 s', sala: 'Sala 2', estado: 'jogo', pilha: '', teste: true },
  ];
  const { context, page, sent, errors } = await open({ admin: mock, query: '?admin=1' });
  await page.getByRole('tab', { name: 'Relatórios' }).click();
  await page.waitForSelector('.adm-reltable tbody tr', { timeout: 15000 });
  const rows = await page.$$eval('.adm-reltable tbody tr', (t) => t.length);
  check(rows === 4, '(e) a aba Relatórios lista os relatórios (o de teste escondido)', `${rows} linhas`);
  const rep = await page.$$eval('.adm-reltable tbody tr', (t) => t.map((x) => x.textContent));
  check(rep.filter((t) => t.includes('×2')).length === 2, '(e) a contagem de repetidos (tipo + mensagem)');
  check(/congelou/.test(rep[0]) && /A Cisterna/.test(rep[0]), '(e) o mais novo primeiro');
  await page.getByRole('button', { name: /^congelou/ }).click();
  const r2 = await page.$$eval('.adm-reltable tbody tr', (t) => t.length);
  check(r2 === 1, '(e) o filtro por tipo', `${r2} linha(s) em congelou`);
  await page.getByRole('button', { name: /^todos/ }).click();
  await page.getByRole('button', { name: /Copiar para o Claude/ }).click();
  await sleep(300);
  const txt = await page.evaluate(() => window.__copied);
  const okTxt = typeof txt === 'string' && /4 relatórios em 3 grupos/.test(txt) && /\[erro\] quadro: TypeError: x is undefined — 2× em 2 aparelhos/.test(txt) && /at frame \(index-abc\.js/.test(txt) && /parado 1520 ms/.test(txt) && !/11111111-aaaa/.test(txt);
  check(okTxt, '(e) «Copiar para o Claude» produz o resumo (sem o número do aparelho)', okTxt ? `${txt.split('\n').length} linhas` : String(txt).slice(0, 300));
  if (okTxt) console.log(`\n--- o texto copiado ---\n${txt}\n---\n`);
  // marcar um só e copiar
  await page.locator('.adm-reltable tbody tr').nth(1).locator('input[type=checkbox]').check();
  await page.getByRole('button', { name: /Copiar para o Claude \(1\)/ }).click();
  await sleep(300);
  const one = await page.evaluate(() => window.__copied);
  check(/^Relatórios de erro.*1 relatório em 1 grupo/.test(one ?? ''), '(e) copiar só os marcados');
  // apagar os antigos chama a função do administrador
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Apagar os de mais de 30 dias' }).click();
  await sleep(600);
  check(sent.some((s) => /\/rpc\/limpar_relatorios/.test(s.path) && s.body?.dias === 30), '(e) «Apagar os de mais de 30 dias» chama limpar_relatorios');
  check(errors.length === 0, '(f) nenhum erro de página na tela de administrador', errors.join(' | '));
  await context.close();
}

await browser.close();
if (fails.length) {
  console.log(`\nFALHOU: ${fails.length}`);
  process.exit(1);
}
console.log('\nOK: relatórios de erro');
