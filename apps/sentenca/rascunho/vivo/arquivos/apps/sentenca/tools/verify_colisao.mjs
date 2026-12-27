// A CONFERÊNCIA DE COLISÃO de todas as salas (DESIGN.md §124; o cálculo fica no jogo, src/scene/colcheck.ts, gancho `__mdd.colisao(i)`).
// Pergunta, sala por sala, se tudo o que se vê e é sólido segura o jogador (os `rects`) e o dado (as `boxes`). Precisa do servidor de
// desenvolvimento no ar (npx vite --config vite.nohmr.config.ts --host 127.0.0.1 --port 5313) e do Chromium do Playwright.
// Uso: node tools/verify_colisao.mjs [--detalhe] [--sala N] [--resolvidas] [--cap3] [--url http://127.0.0.1:5313/]
//   --cap3        com as salas do capítulo 3 (?cap3=1)
//   --detalhe     lista cada montinho (o lugar, nas coordenadas da sala, o tamanho e a malha: o tipo, o material e a cor)
//   --sala N      só a sala N (1 = O Poço)
//   --resolvidas  confere também com cada sala resolvida (pilares de pé, portas abertas, pontes no lugar)
//   --grao G      o tamanho do montinho (padrão 0,5 m; menor separa objetos encostados uns nos outros)
//   --eco         com o dado já com o Eco (o marco `eco`): o que só existe depois dele (a mesa de luz da Biblioteca, DESIGN.md §223)
//   --cap4        (DESIGN.md §240) as salas do capítulo 4 (?cap4=1): monta a METADE B do mundo (§234) e confere só as salas dela (as da metade A
//                 viram fantasmas); `--sala N` conta da 1ª sala da lista inteira, como sempre (o `__mdd.rooms()` diz o número)
//   --cap5        (DESIGN.md §283) o mesmo que --cap4, com as salas do capítulo 5 montadas (?cap4=1&cap5=1)
//   --volta4      (docs/cap4/puzzles.md §18) ?cap4=1 mas na METADE A, com o Peso, o Eco e a Troca: o Museu dos Nomes de volta e a porta do elevador
//                 (a Biblioteca: --volta4 --sala 11)
//   --cap6        o mesmo que --cap5, com as salas do capítulo 6 montadas (?cap6=1)
//   --volta5      (docs/cap5/puzzles.md §17) o mesmo que --volta4, com ?cap5=1 e o Deslizar: o nicho da gema 4 (O Fogo que Corre: --volta5 --sala 20)
//   --volta6      (docs/cap6/puzzles.md §18) O Arquivo Alto com o NÃO, já resolvido: a laje e o nicho da gema 4 (--volta6 --sala 35)
//   --escada3     (docs/cap6/puzzles.md §19) o capítulo 3 com o NÃO: os portões da escada de serviço do poço (--escada3 --marco escada3pe,escada3alto --sala 58, e a 49)
//   --marco M     com o marco M já dado (docs/cap6: `--marco boca6 --sala 91`, a escada da boca do abismo), e o jogador lá, para a sala se arrumar
//   --de x,y,z    o jogador começa ali (local da sala), e não na entrada
// Sai com erro se alguma sala tiver buraco.
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

const args = process.argv.slice(2);
const opt = (k) => {
  const i = args.indexOf(k);
  return i >= 0 ? args[i + 1] : undefined;
};
const DETAIL = args.includes('--detalhe');
const SOLVED = args.includes('--resolvidas');
const ONLY = opt('--sala') ? +opt('--sala') : null;
const G = opt('--grao') ? +opt('--grao') : undefined; // (o tamanho do montinho, m: menor separa objetos encostados)
const URL0 = opt('--url') ?? process.env.COLISAO_URL ?? 'http://127.0.0.1:5313/';
const ECO = args.includes('--eco'); // (§223) o marco `eco`: a mesa de luz da Biblioteca só existe depois dele
const CAP3 = args.includes('--cap3'); // (§192) com as salas do capítulo 3 (só com ?cap3=1 enquanto não está publicado)
const MARCO = opt('--marco');
const DE = opt('--de')?.split(',').map(Number);
const VOLTA6 = args.includes('--volta6');
const ESCADA3 = args.includes('--escada3');
const VOLTA5 = args.includes('--volta5');
const VOLTA4 = VOLTA5 || args.includes('--volta4');
const CAP7 = args.includes('--cap7'); // (e as do capítulo 7: ?cap7=1, que liga também o 5 e o 6)
const CAP6 = CAP7 || args.includes('--cap6'); // as salas do capítulo 6 (?cap6=1, que liga também o 5), na metade B
const CAP5 = CAP6 || args.includes('--cap5'); // (§283) as salas do capítulo 5 (?cap4=1&cap5=1), na metade B junto com as do 4
const CAP4 = CAP5 || args.includes('--cap4'); // (§240) as salas do capítulo 4, na metade B (sem esta opção, só as da metade A: &cap4=0; o capítulo 4 é o padrão do jogo desde §280)
let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'));
}
const exe = process.env.CHROME ?? '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const browser = await chromium.launch({ executablePath: exe, args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const page = await (await browser.newContext({ viewport: { width: 640, height: 360 } })).newPage();
page.on('pageerror', (e) => console.log('ERRO', e.message));
await page.addInitScript((ECO_FLAG) => {
  localStorage.clear();
  localStorage.setItem('mdd-progress-v1', JSON.stringify({ flags: { intro: true, caiu: true, dado: true, caderno: true, fogo: true, passagem1: true, ...(ECO_FLAG ? { peso: true, eco: true } : {}), ...(ECO_FLAG >= 2 ? { troca: true, elevador: true } : {}), ...(ECO_FLAG === 3 ? { deslizar: true } : {}) }, burned: {} }));
}, VOLTA5 ? 3 : VOLTA4 ? 2 : ECO);
await page.goto(`${URL0}?titulo=0&intro=0&splash=0&cap2=1${CAP3 ? '&cap3=1' : ''}${CAP4 || VOLTA4 || VOLTA6 || ESCADA3 ? '&cap4=1' : '&cap4=0'}${CAP5 || VOLTA5 || VOLTA6 || ESCADA3 ? '' : '&cap5=0'}${CAP6 || VOLTA6 || ESCADA3 ? '' : '&cap6=0'}${CAP7 ? '' : '&cap7=0'}${VOLTA6 ? '&ir=arquivo6' : ESCADA3 ? '&ir=escada3' : ''}&lang=pt`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.__mdd, null, { timeout: 180000 });
await page.waitForTimeout(6000); // (os modelos 3D chegam depois)
if (CAP4) {
  // (§234) a metade B: a troca no preto (sem a viagem) e o jogador na 1ª sala dela
  await page.evaluate(() => window.__mdd.viajar(1));
  await page.waitForFunction(() => window.__mdd.metade().metade === 1 && !window.__mdd.metade().trocando, null, { timeout: 420000 });
  await page.waitForTimeout(3000);
}
if (MARCO) {
  await page.evaluate(([m, i]) => (m.split(',').forEach((q) => window.__mdd.setFlag(q)), i && window.__mdd.goto(i - 1)), [MARCO, ONLY]);
  await page.waitForTimeout(3500);
}
const rooms = await page.evaluate(() => window.__mdd.rooms().map((r) => r.n));
let bad = 0;
const run = async (label, solved = false) => {
  console.log(`\n── ${label} ──`);
  console.log('sala'.padEnd(36) + 'chão alcançado  jogador  dado  (dado, miúdos)   ms');
  for (let i = 0; i < rooms.length; i++) {
    if (ONLY && ONLY !== i + 1) continue;
    if (!rooms[i]) continue; // (a sala da metade que não está montada é um fantasma, sem nome: §234)
    if (solved) {
      // (resolvida: o jogador vai até a sala e espera as portas, as grades e os pilares chegarem no lugar; só a sala ativa se mexe)
      await page.evaluate((k) => {
        window.__mdd.skipRoom(k);
        window.__mdd.goto(k);
      }, i);
      await page.waitForTimeout(3500);
    }
    const r = await page.evaluate(([k, g, de]) => window.__mdd.colisao(k, { G: g, ...(de ? { start: [{ x: de[0], y: de[1], z: de[2] }] } : {}) }), [i, G, DE]);
    bad += r.player.length + r.die.length;
    console.log(`${rooms[i].slice(0, 35).padEnd(36)}${String(r.cells).padStart(8)} casas ${String(r.player.length).padStart(6)} ${String(r.die.length).padStart(5)}   (${String(r.dieLow.length).padStart(3)})        ${r.ms}`);
    if (DETAIL)
      for (const h of [...r.player, ...r.die]) console.log(`    ${h.kind.padEnd(7)} ${String(h.n).padStart(5)} pts  [${h.min.join(', ')}] → [${h.max.join(', ')}]${h.at ? `  (de x ${h.at[0]}, z ${h.at[1]}, pé ${h.at[2]})` : ''}${h.h !== undefined ? `  (${h.h} m acima do apoio)` : ''}  ${h.mesh}`);
  }
};
await run('as salas como o jogador as encontra');
if (SOLVED) await run('as salas resolvidas', true);
await browser.close();
console.log(bad ? `\n✗ ${bad} buraco(s) de colisão` : '\n✓ nenhum buraco de colisão');
process.exit(bad ? 1 : 0);
