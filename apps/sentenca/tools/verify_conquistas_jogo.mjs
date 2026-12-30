// AS CONQUISTAS NO JOGO DE VERDADE (docs/CONQUISTAS.md; as regras, sem o jogo, em verify_conquistas.mjs). Precisa do servidor (vite.nohmr.config.ts):
//   node tools/verify_conquistas_jogo.mjs --url http://127.0.0.1:5321/ [--fotos <pasta>]
// Prova: (1) um jogo salvo recebe na hora o que já tinha feito, avisa a Steam uma vez por conquista e não perde nada ao recarregar; (2) o risco que o tutorial do caderno PEDE não dá o «Cartógrafo»,
// e um risco livre dá; (3) recusa, giz e o último altar de um capítulo com e sem recusa; (4) um link de teste não ganha nada.
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const arg = (k) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : null);
const URL0 = arg('--url') ?? 'http://127.0.0.1:5321/';
const FOTOS = arg('--fotos');
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
let mal = 0;
const diz = (ok, o) => (ok || mal++, console.log(ok ? '  ok ' : '  ✗  ', o));
const erros = [];
const abre = async (q, flags, diario = {}, burned = {}) => {
  const p = await (await b.newContext({ viewport: { width: 640, height: 360 } })).newPage();
  p.on('pageerror', (e) => erros.push(e.message));
  await p.addInitScript(([flags, diario, burned]) => {
    window.__steam = [];
    window.steamConquista = (id) => window.__steam.push(id);
    if (localStorage.getItem('teste-posto')) return;
    const meta = { room: 1, roomName: 'Sala 2 · O Vestíbulo', x: 0, z: -18, feet: 0, yaw: 0, solvedHere: false, bonus: [], gems: 0, time: 100, chapter: 1, duro: true, done: [], metade: 0, fora: [], face: 3, at: 1 };
    for (const [k, v] of [['teste-posto', '1'], ['mdd-slot', '1'], ['mdd-slot1-meta', meta], ['mdd-slot1-progress', { flags: Object.fromEntries(flags.map((f) => [f, true])), burned }], ['mdd-slot1-diary', diario]]) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
  }, [flags, diario, burned]);
  await p.goto(`${URL0}?${q}titulo=0&splash=0&lang=pt`);
  const pronto = () => p.waitForFunction(() => window.__mdd?.boot?.().mode === 'play' && window.__mdd.conquistas, null, { timeout: 100000 }).then(() => p.waitForTimeout(700));
  await pronto();
  return { p, pronto, M: (f, a) => p.evaluate(f, a), ganhas: async () => (await p.waitForTimeout(400), Object.keys(await p.evaluate(() => window.__mdd.conquistas().ganhas)).sort().join(' ')) };
};
const JOGO = ['intro', 'prologo', 'dado', 'giz', 'caderno', 'caiu'];

const salvo = async () => {
  const { p, pronto, M, ganhas } = await abre('', [...JOGO, 'cap1', 'peso', 'passagem1'], { gems: ['cisterna', 'papel', 'c6'], pages: ['p2'], rooms: ['Sala 1 · O Poço'], strokes: [], stamps: [], seen: {}, order: [], notes: {}, texts: [] }, { a: true });
  const quer = 'S01 S02 S03 S04 S12 S13 S18 S20';
  diz((await ganhas()) === quer, `um salvo recebe o que já fez: ${await ganhas()}`);
  diz((await M(() => window.__steam.slice().sort().join(' '))) === quer, 'e a Steam é avisada, uma vez cada');
  await M(() => { window.__mdd.setFlag('cap2'); window.__mdd.recusa(1); });
  await p.waitForFunction(() => window.__mdd.conquistas().recusas > 0, null, { timeout: 30000 }).catch(() => 0);
  diz((await ganhas()) === `${quer} S05 S31`.split(' ').sort().join(' '), `o capítulo e a 1ª recusa: ${await ganhas()}`);
  await M(() => window.__mdd.setFlag('eco'));
  diz((await ganhas()).includes('S33'), 'o altar de um capítulo sem recusa na última sala: «De Primeira»');
  await p.reload();
  await pronto();
  diz((await ganhas()).split(' ').length === 11 && (await M(() => window.__steam.length)) === 11, 'recarregado, está tudo lá, e a Steam ouve outra vez');
};
const comRecusa = async () => {
  const { M, ganhas } = await abre('', JOGO);
  await M(() => { const i = window.__mdd.rooms().findIndex((r) => r.n.endsWith('A Balança Grande')); window.__mdd.recusa(i); });
  await M(() => window.__mdd.setFlag('eco'));
  diz(!(await ganhas()).includes('S33') && (await ganhas()).includes('S31'), 'com uma recusa na última sala, o altar não dá «De Primeira»');
};
const tutorial = async () => {
  const { p, M, ganhas } = await abre('', JOGO);
  const tut = () => M(() => window.__mdd.bookTut());
  const risca = async (y) => { await p.mouse.move(250, y); await p.mouse.down(); for (let i = 1; i < 6; i++) { await p.mouse.move(250 + i * 12, y + (i % 2) * 6); await p.waitForTimeout(60); } await p.mouse.up(); await p.waitForTimeout(300); };
  await M(() => window.__mdd.bookTutorial());
  let nota = 0, riscou = false;
  for (let t = Date.now(); Date.now() - t < 100000; ) {
    const x = await tut();
    if (riscou && x.phase !== 'task' && x.phase !== 'say') break;
    if (x.phase === 'pick' && x.want) await M((id) => window.__mdd.bookClick(id), x.want);
    else if (x.phase === 'task' && x.editing) { if (!nota++) await p.keyboard.type('fogo'); await p.keyboard.press('Escape'); }
    else if (x.phase === 'task') { await risca(180); riscou = (await M(() => window.__mdd.strokes())) > 0; if (riscou && FOTOS) await p.screenshot({ path: `${FOTOS}/tutorial_risco.png` }); }
    else await p.keyboard.press('Space');
    await p.waitForTimeout(150);
  }
  diz(riscou, 'o tutorial foi até o risco no mapa');
  diz(!(await ganhas()).includes('S22'), 'e o risco que ele pede não dá o «Cartógrafo»');
  for (let t = Date.now(); Date.now() - t < 60000; ) { // até o fim do tutorial
    const x = await tut();
    if (x.phase === 'idle' || x.phase === undefined || x.guided === false) break;
    if (x.phase === 'pick' && x.want) await M((id) => window.__mdd.bookClick(id), x.want);
    else await p.keyboard.press('Space');
    await p.waitForTimeout(150);
  }
  console.log('       ', JSON.stringify(await tut()));
  await M(() => window.__mdd.bookClick('goto:' + window.__mdd.bookLayout().mapAt));
  await p.waitForTimeout(2500);
  const antes = await M(() => window.__mdd.strokes());
  await risca(200);
  if (FOTOS) await p.screenshot({ path: `${FOTOS}/livre_risco.png` });
  diz((await M(() => window.__mdd.strokes())) > antes && (await ganhas()).includes('S22'), 'um risco por conta própria dá');
};
const teste = async () => {
  const { M, ganhas } = await abre('ir=abeira&', JOGO);
  await M(() => window.__mdd.recusa(window.__mdd.state().room ?? 0));
  diz((await ganhas()) === '' && !(await M(() => window.__mdd.conquistas().ligada)) && (await M(() => window.__steam.length)) === 0, 'um link de teste não ganha nada');
};
const so = arg('--so');
for (const [n, f] of Object.entries({ salvo, comRecusa, tutorial, teste })) if (!so || so === n) {
  await f().catch((e) => diz(false, `${n}: ${e.message.slice(0, 200)}`));
  for (const c of b.contexts()) await c.close(); // (um jogo aberto de cada vez: quatro ao mesmo tempo enchem a memória da máquina de testes)
}
diz(!erros.length, `sem erros na página ${erros.slice(0, 2).join(' | ')}`);
await b.close();
console.log(mal ? `\n${mal} FALHAS` : '\nTUDO CERTO');
process.exit(mal ? 1 : 0);
