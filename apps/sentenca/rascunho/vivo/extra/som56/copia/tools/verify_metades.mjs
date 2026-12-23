// AS DUAS METADES DO MUNDO (DESIGN.md §234): confere a TROCA de metade no jogo de verdade, com a metade B de teste (`?metades=teste`: a sala de
// estilo do capítulo 4, enquanto o capítulo 4 não existe).
//   1. o jogo abre com a metade A montada e a sala de teste como fantasma;
//   2. a viagem de teste para a B: as salas da A viram fantasmas (a memória da placa de vídeo cai), a B fica montada, o jogador está nela;
//   3. o jogo continua desenhando, sem erro na página;
//   4. a volta para a A: tudo montado de novo, o jogador na sala pedida, e as salas que estavam resolvidas continuam resolvidas (pelo NOME).
// Uso (com o servidor de desenvolvimento no ar):  node tools/verify_metades.mjs [--url http://127.0.0.1:5173/]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'));
}
const i = process.argv.indexOf('--url');
const URL0 = i > 0 ? process.argv[i + 1] : 'http://127.0.0.1:5173/';
const falhas = [];
const ok = (cond, msg) => {
  console.log(`${cond ? '✓' : '✗'} ${msg}`);
  if (!cond) falhas.push(msg);
};

const browser = await chromium.launch({ args: ['--use-gl=angle', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
const erros = [];
page.on('pageerror', (e) => erros.push(String(e).slice(0, 300)));
await page.goto(`${URL0}?metades=teste&cap4=0&ir=todoscontramim&splash=0&titulo=0&intro=0&lang=pt`, { waitUntil: 'load' });
await page.waitForFunction(() => globalThis.__mdd?.boot?.().mode === 'play', null, { timeout: 240000 });
await page.waitForTimeout(2500);
const estado = () =>
  page.evaluate(() => {
    const m = globalThis.__mdd;
    const s = m.state();
    return { ...m.metade(), sala: s.room, nome: m.rooms()[s.room]?.n ?? '', y: s.y, desenhados: m.boot().drawn };
  });
const esperaTroca = async (metade) => {
  await page.waitForFunction((k) => !globalThis.__mdd.metade().trocando && globalThis.__mdd.metade().metade === k, metade, { timeout: 240000 });
  await page.waitForTimeout(1500);
};

// (a placa de vídeo termina de esquentar a metade A antes da viagem, como num jogo de verdade: senão a fila do começo ainda está subindo)
await page.waitForFunction(() => globalThis.__mdd.metade().placa === 'done', null, { timeout: 120000 }).catch(() => {});
await page.waitForTimeout(6000);
const a0 = await estado();
ok(a0.metade === 0 && a0.fantasmas === 1 && a0.montadas > 20, `abre com a metade A montada (${a0.montadas} salas) e a B como fantasma (${a0.fantasmas})`);
ok(/Todos Contra Mim/.test(a0.nome), `o jogador começa em «${a0.nome}»`);
// (uma sala lá do começo conta como resolvida: é de antes da atual)
const antes = await page.evaluate(() => globalThis.__mdd.three().rooms.map((r) => (r.name ? r.isSolved?.() === true : null)));

const foi = await page.evaluate(() => globalThis.__mdd.viajar(1));
ok(foi === true, 'a viagem de teste para a metade B começou');
await esperaTroca(1);
const b = await estado();
ok(b.metade === 1 && b.montadas === 1 && b.fantasmas === a0.montadas, `na B: ${b.montadas} sala montada, ${b.fantasmas} fantasmas`);
ok(b.sala === a0.montadas && b.nome !== '', `o jogador está na sala ${b.sala + 1} («${b.nome}»)`);
// (logo na chegada, antes de a placa esquentar a metade nova: o que era das salas da A saiu)
ok(b.naChegada && b.naChegada.geo < a0.geo && b.naChegada.tex < a0.tex, `a memória da placa caiu na troca: ${a0.geo} → ${b.naChegada?.geo} geometrias, ${a0.tex} → ${b.naChegada?.tex} texturas (depois de esquentar a B: ${b.geo} e ${b.tex})`);
const d0 = b.desenhados;
await page.waitForTimeout(2500);
const b2 = await estado();
ok(b2.desenhados > d0, `o jogo continua desenhando na B (${b2.desenhados - d0} quadros em 2,5 s)`);
ok(Number.isFinite(b2.y), 'o jogador tem chão na B');

const voltou = await page.evaluate(() => globalThis.__mdd.viajar(0, 'Todos Contra Mim'));
ok(voltou === true, 'a viagem de volta para a metade A começou');
await esperaTroca(0);
const a1 = await estado();
ok(a1.metade === 0 && a1.montadas === a0.montadas && a1.fantasmas === 1, `de volta na A: ${a1.montadas} salas montadas`);
ok(a1.sala === a0.sala && /Todos Contra Mim/.test(a1.nome), `o jogador voltou para «${a1.nome}»`);
const depois = await page.evaluate(() => globalThis.__mdd.three().rooms.map((r) => (r.name ? r.isSolved?.() === true : null)));
// as salas de antes da atual foram guardadas como resolvidas pelo nome: depois da volta, as que sabem dizer continuam resolvidas
const perdeu = antes.map((v, k) => (v === true && depois[k] !== true ? k + 1 : 0)).filter(Boolean);
ok(perdeu.length === 0, `nenhuma sala resolvida deixou de estar resolvida na volta${perdeu.length ? ` (perdeu: ${perdeu.join(', ')})` : ''}`);
const puladas = depois.filter((v, k) => k < a0.sala && v === true).length;
ok(puladas >= antes.filter((v, k) => k < a0.sala && v === true).length, `${puladas} salas de antes da atual estão resolvidas depois da volta`);
await page.waitForTimeout(1500);
ok(erros.length === 0, `sem erro na página${erros.length ? `: ${erros.join(' | ')}` : ''}`);

await browser.close();
if (falhas.length) {
  console.log(`\n${falhas.length} falha(s)`);
  process.exit(1);
}
console.log('\nOK: a troca de metade funciona nos dois sentidos.');
