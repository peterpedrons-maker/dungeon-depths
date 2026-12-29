// O CARREGAMENTO POR PARTES (DESIGN.md §317). Pede servidor: node tools/verify_carga.mjs --url http://127.0.0.1:5321/ [--so novo|cima|baixo|celular]
//  · o mundo montado aos poucos é IGUAL ao montado de uma vez: cada sala no mesmo lugar e giro, os mesmos corredores, as mesmas malhas, as mesmas luzes;
//  · jogador novo: a tela inicial abre com o mundo ainda por acabar; «Novo jogo» num espaço vazio começa sem recarregar a página, e só com o mundo inteiro e pronto;
//  · quem continua (nas duas metades): cai no lugar salvo, com as salas de antes resolvidas; nenhum programa novo nasce depois de começar (o tranco de §144).
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d);
const url = arg('--url', 'http://127.0.0.1:5321/');
const so = arg('--so', '');
const fotos = arg('--fotos', '');
let erros = 0;
const ok = (c, t) => {
  console.log(`${c ? '✓' : '✗'} ${t}`);
  if (!c) erros++;
};
// (o Chromium completo: no «headless shell», com a placa imitada pelo processador, a página trava dezenas de segundos por conta dele e a memória dispara; o jogo não tem culpa)
const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const retrato = () => {
  const { rooms } = window.__mdd.three();
  const cena = rooms.find((r) => r.group.parent).group.parent;
  let luzes = 0;
  cena.traverse((o) => o.isLight && luzes++);
  return {
    luzes,
    sala: rooms[window.__mdd.boot().room]?.name.replace(/^Sala \d+ · /, ''),
    corredores: window.__mdd.connectors().map((c) => JSON.stringify(c)).sort(),
    salas: rooms.map((r) => {
      let malhas = 0;
      r.group.traverse((o) => o.isMesh && malhas++);
      const p = r.group.position;
      return `${r.name}|${p.x.toFixed(3)} ${p.y.toFixed(3)} ${p.z.toFixed(3)}|${r.group.rotation.y.toFixed(3)}|${malhas ? 'montada' : 'vazia'}`;
    }),
    malhas: rooms.map((r) => { let n = 0; r.group.traverse((o) => o.isMesh && n++); return n; }),
  };
};
const compara = (a, z, nome) => {
  const dif = a.salas.map((s, i) => [i, s, z.salas[i]]).filter(([, x, y]) => x !== y);
  ok(dif.length === 0, `${nome}: ${a.salas.filter((s) => s.endsWith('montada')).length} salas no mesmo lugar${dif.length ? ` (diferentes: ${JSON.stringify(dif.slice(0, 4))})` : ''}`);
  ok(JSON.stringify(a.corredores) === JSON.stringify(z.corredores), `${nome}: os mesmos ${a.corredores.length} corredores (${z.corredores.length})`);
  ok(a.luzes === z.luzes, `${nome}: o mesmo número de luzes (${a.luzes}, ${z.luzes})`);
  const m = a.malhas.map((n, i) => [i, n, z.malhas[i]]).filter(([, x, y]) => Math.abs(x - y) > Math.max(3, x * 0.05));
  ok(m.length === 0, `${nome}: as mesmas malhas${m.length ? ` (${JSON.stringify(m.slice(0, 8))})` : ''}`);
};
const espera = (p, f, a, ms = 260000) => p.waitForFunction(f, a, { timeout: ms, polling: 150 });
const abre = async (q, prepara, ctx = {}) => {
  const cx = await b.newContext({ viewport: { width: 480, height: 270 }, ...ctx });
  await cx.addInitScript(() => localStorage.setItem('mdd-instalar', 'nunca'));
  if (prepara) await cx.addInitScript(prepara.f, prepara.a);
  const p = await cx.newPage();
  p.on('pageerror', (e) => ok(false, `erro na página: ${e.message.slice(0, 200)}`));
  p.on('console', (m) => (m.type() === 'error' || /mundo aos poucos/.test(m.text())) && console.log('   ', m.text().slice(0, 220)));
  const t0 = Date.now();
  await p.goto(`${url}?lang=pt&${q}`, { waitUntil: 'domcontentloaded' });
  return { p, cx, t: () => ((Date.now() - t0) / 1000).toFixed(1) };
};
const foto = (p, n) => (fotos ? p.screenshot({ path: `${fotos}/${n}.png` }) : null);
const boot = (p) => p.evaluate(() => window.__mdd.boot());
const progs = (p) => p.evaluate(() => window.__mdd.progs().list.length);
const deUmaVez = async (q, prepara) => {
  const x = await abre(q, prepara);
  await espera(x.p, () => window.__mdd?.three && window.__mdd.progs().warm === 'done');
  const r = await x.p.evaluate(retrato);
  await x.cx.close();
  return r;
};

const novo = async (celular) => {
  const nome = celular ? 'celular' : 'jogador novo';
  const x = await abre('splash=0&aviso=0', null, celular ? { hasTouch: true, isMobile: true, viewport: { width: 640, height: 300 } } : {});
  const { p } = x;
  await espera(p, () => window.__mdd?.boot);
  console.log(`  ${nome}: a cena existe em ${x.t()} s`, JSON.stringify((await boot(p)).resto));
  await espera(p, () => document.querySelector('.title-scr') && !document.querySelector('.loadscr'));
  const b0 = await boot(p);
  console.log(`  ${nome}: a tela inicial em ${x.t()} s`, JSON.stringify(b0.resto));
  ok(b0.resto.fase !== 'pronto', `${nome}: a tela inicial abriu com o mundo ainda por acabar (${b0.resto.fase})`);
  await p.waitForTimeout(1500);
  await foto(p, `${celular ? 'cel' : 'novo'}_titulo`);
  await p.evaluate(() => (window.__mesma = 1));
  const n0 = await progs(p);
  await p.getByText('Novo jogo', { exact: false }).first().click({ timeout: 150000 });
  await p.waitForTimeout(500);
  const t1 = Date.now();
  console.log('  o caderno antes de começar:', await p.evaluate(() => localStorage.getItem('mdd-slot1-diary')));
  await p.getByText('Começar aqui').first().click({ timeout: 150000 });
  await espera(p, () => window.__mdd.boot().mode === 'load', undefined, 40000).catch(async () => {
    await foto(p, 'novo_travou');
    ok(false, `${nome}: «Novo jogo» não abriu o carregamento`);
  });
  ok(await p.evaluate(() => window.__mesma === 1), `${nome}: o jogo novo começa sem recarregar a página`);
  await p.waitForTimeout(700);
  await foto(p, `${celular ? 'cel' : 'novo'}_carrega`);
  await espera(p, () => { const q = window.__mdd.boot(); if (q.mode === 'play' && !window.__no) window.__no = JSON.stringify(q.resto); return q.mode === 'play'; });
  const r = JSON.parse(await p.evaluate(() => window.__no));
  ok(r.fase === 'pronto' && !r.espera, `${nome}: o jogo só começa com o mundo inteiro (${JSON.stringify(r)}); ${((Date.now() - t1) / 1000).toFixed(1)} s depois de «Novo jogo», ${x.t()} s desde o começo`);
  await p.waitForTimeout(1500);
  await foto(p, `${celular ? 'cel' : 'novo'}_prologo`);
  const n1 = await progs(p);
  console.log(`  ${nome}: programas na tela inicial ${n0}, no jogo ${n1}`);
  const z = await p.evaluate(retrato);
  const mapa = await p.evaluate(() => window.__mdd.mapWorld?.()?.rooms?.length ?? null);
  await x.cx.close();
  return { z, mapa };
};
// os nomes das salas, pela ordem do jogo (src/story/roomnames.ts não os tem todos por número: pergunta-se ao jogo montado)
const NOMES = JSON.parse(await (async () => {
  if (so === 'novo' || so === 'celular') return '{}';
  const x = await abre(so === 'baixo' ? 'titulo=0&intro=0&splash=0&ir=Pedra%20Solta' : 'titulo=0&intro=0&splash=0');
  await espera(x.p, () => window.__mdd?.three);
  const r = await x.p.evaluate(() => JSON.stringify(window.__mdd.three().rooms.map((r) => r.name.replace(/^Sala \d+ · /, ''))));
  await x.cx.close();
  return r;
})());
const salvo = (sala, nome, metade, prog) => ({
  f: (o) => {
    if (localStorage.getItem('teste-posto')) return;
    localStorage.setItem('teste-posto', '1');
    localStorage.setItem('mdd-slot', '1');
    localStorage.setItem('mdd-slot1-meta', o.meta);
    localStorage.setItem('mdd-slot1-progress', o.prog);
    localStorage.setItem('mdd-slot1-quiz', o.quiz);
  },
  a: { meta: JSON.stringify({ room: sala, roomName: nome, x: 0, z: 0, feet: 0, yaw: 0, solvedHere: false, bonus: [], metade, fora: [], time: 100, chapter: 1, duro: true, done: [], face: 3, at: Date.now() }), prog: JSON.stringify({ flags: Object.fromEntries(prog.map((k) => [k, true])), burned: {} }), quiz: JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }]))) },
});
const continua = async (nome, sv, sala) => {
  const x = await abre('splash=0&aviso=0', sv);
  const { p } = x;
  await espera(p, () => document.querySelector('.title-scr') && !document.querySelector('.loadscr'));
  const b0 = await boot(p);
  console.log(`  ${nome}: a tela inicial em ${x.t()} s`, JSON.stringify(b0.resto));
  await p.waitForTimeout(1500);
  await foto(p, `${sala}_titulo`);
  await p.getByText('Continuar', { exact: false }).first().click({ timeout: 150000 });
  const t1 = Date.now();
  await espera(p, () => window.__mdd.boot().mode === 'play');
  const q = await p.evaluate(() => ({ sala: window.__mdd.state?.()?.room ?? null, r: window.__mdd.boot().resto }));
  ok(q.r.fase === 'pronto', `${nome}: o jogo começa com o mundo inteiro; ${((Date.now() - t1) / 1000).toFixed(1)} s depois de «Continuar», ${x.t()} s desde o começo`);
  const n0 = await progs(p);
  await p.waitForTimeout(3000);
  await foto(p, `${sala}_jogo`);
  const n1 = await progs(p);
  ok(n1 === n0, `${nome}: nenhum programa novo depois de começar (${n0} → ${n1})`);
  const z = await p.evaluate(retrato);
  const feitas = await p.evaluate(() => window.__mdd.three().rooms.map((r) => (r.isSolved ? r.isSolved() === true : null)));
  await x.cx.close();
  return { z, feitas };
};

if (!so || so === 'novo') {
  const [a, n] = await Promise.all([deUmaVez('titulo=0&intro=0&splash=0'), novo(false)]);
  compara(a, n.z, 'de cima');
}
if (!so || so === 'celular') await novo(true);
const FLAGS = ['intro', 'caiu', 'dado', 'caderno', 'giz', 'fogo', 'dois', 'tres', 'cap1', 'peso', 'passagem1', 'eco', 'cap2', 'passagem2', 'cap3', 'troca', 'passagem3', 'cap4', 'fim4', 'deslizar'];
if (!so || so === 'cima') {
  const { z, feitas } = await continua('salvo na 41ª sala', salvo(40, NOMES[40], 0, FLAGS), 40);
  ok(z.salas.filter((s) => s.endsWith('montada')).length > 50, 'salvo na 41ª sala: a metade de cima inteira');
  const nao = feitas.slice(0, 40).map((f, i) => [i, f]).filter(([, f]) => f === false).length;
  console.log(`  as salas de antes que não se dizem resolvidas: ${nao}; adiante, resolvidas: ${feitas.slice(41).filter(Boolean).length}`);
}
if (!so || so === 'trocado') {
  // um salvo de quando a sala tinha outro número: o nome manda, e o mundo monta-se todo de uma vez
  const { z } = await continua('salvo com o número antigo', salvo(39, NOMES[40], 0, FLAGS), 41);
  ok(z.sala === NOMES[40], `salvo com o número antigo: acorda na sala do nome («${z.sala}», «${NOMES[40]}»)`);
}
if (!so || so === 'baixo') {
  const sv = salvo(75, NOMES[75], 1, FLAGS);
  // (um de cada vez: os dois juntos não cabem na memória desta máquina)
  const a = await deUmaVez('splash=0&aviso=0&mundo=tudo', sv);
  const n = await continua('salvo na metade de baixo', sv, 75);
  compara(a, n.z, 'de baixo');
}
await b.close();
console.log(erros ? `✗ ${erros} falha(s)` : '✓ o carregamento por partes confere');
process.exit(erros ? 1 : 0);
