// O FISCAL DO PACOTE INSTALÁVEL (docs/STEAM.md §3): o que o jogador recebe não pode ter solução, nota de trabalho, chave de teste nem endereço à vista.
// `node instalavel/monta.mjs` chama-o no fim. Sem pacote montado, não há o que conferir (e diz isso).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
const FORA = path.resolve(import.meta.dirname, process.argv.includes('--playtest') ? '../instalavel/fora-playtest' : process.argv.includes('--demo') ? '../instalavel/fora-demo' : '../instalavel/fora');
if (!existsSync(path.join(FORA, 'jogo.dat'))) {
  if (process.argv.includes('--ja')) throw new Error('sem jogo.dat');
  console.log('OK: nenhum pacote montado aqui (instalavel/monta.mjs); nada a conferir.');
  process.exit(0);
}
let erros = 0;
const ok = (c, t, extra = '') => {
  console.log(`${c ? '✓' : '✗'} ${t}${c || !extra ? '' : ': ' + String(extra).slice(0, 400)}`);
  if (!c) erros++;
};
const cofre = createRequire(import.meta.url)('../instalavel/cofre.cjs');
const caixa = cofre.abre(path.join(FORA, 'jogo.dat'));
const lista = caixa.lista();
const texto = lista.filter((p) => /\.(js|css|html|json|txt|md)$/.test(p)).map((p) => [p, caixa.le(p).dados.toString('utf8')]);
const PLAYTEST = process.argv.includes('--playtest');
const acha = (re) => texto.filter(([p]) => !(PLAYTEST && p === 'correio.json')).flatMap(([p, t]) => [...t.matchAll(re)].slice(0, 3).map((m) => `${p} «${t.slice(Math.max(0, m.index - 40), m.index + 60).replace(/\s+/g, ' ')}»`));

// DENTRO DO COFRE
ok(lista.includes('index.html') && lista.some((p) => /^assets\/.*\.js$/.test(p)) && lista.some((p) => p.endsWith('.glb')), `o jogo inteiro está lá (${lista.length} arquivos)`);
for (const [re, nome] of [
  [/github\.io|githubusercontent|vercel\.app/g, 'nenhum endereço do site'],
  [/supabase|goatcounter|sb_publishable/gi, 'nenhum serviço de fora'],
  [/https?:\/\/(?!(www\.w3\.org|reactjs\.org|react\.dev|threejs\.org|github\.com\/mrdoob|jcgt\.org|en\.wikipedia\.org|discourse\.threejs|www\.khronos|registry\.khronos|cs\.|blog\.|www\.|developer\.|bugs\.|crbug|aomedia|casual-effects|advances|seblagarde|google|learnopengl|media\.|mudstack))/g, 'nenhum endereço de internet desconhecido'],
  [/location\.search/g, 'nenhuma chave de teste na linha de endereço'],
  [/§|DESIGN\.md|PUZZLES\.md|ROTEIRO\.md|HISTORIA\.md/g, 'nenhuma nota de trabalho'],
  [/@gmail|@hotmail/gi, 'nenhum e-mail'],
  [/window\.__mdd|__mdd\s*=/g, 'nenhum gancho de teste'],
  [/sourceMappingURL/g, 'nenhum mapa do código'],
]) {
  const r = acha(re);
  ok(!r.length, nome, r.join(' | '));
}
ok(!lista.some((p) => /\.(map|md|ts|tsx|txt)$|sw\.js|manifest\.web|og\.jpg/.test(p)), 'nenhum documento, mapa ou arquivo do site', lista.filter((p) => /\.(map|md|ts|tsx|txt)$|sw\.js|manifest\.web|og\.jpg/.test(p)));
const lex = JSON.parse(readFileSync(path.resolve(import.meta.dirname, '../src/story/lexicon.json'), 'utf8'));
const pares = lex.filter((w) => w.pt && w.en && acha(new RegExp(`id:.${w.id}.[^{}]{0,40}pt:.${w.pt.replace(/[^\p{L} ]/gu, '.')}`, 'gu')).length);
ok(!pares.length, 'o dicionário vai sem as traduções', pares.map((w) => w.id));

// o que é dos capítulos de depois (o playtest e a demo): nem sala, nem filme, nem final
const ATE = Number(process.argv.find((a) => a.startsWith('--ate='))?.slice(6) ?? (process.argv.includes('--demo') ? 1 : PLAYTEST ? 2 : 7));
if (ATE < 7) {
  const ler = (f) => readFileSync(path.resolve(import.meta.dirname, '../src', f), 'utf8');
  const depois = [2, 3, 4, 5, 6, 7].filter((n) => n > ATE).flatMap((n) => JSON.parse(ler(`scene/planta_cap${n}.json`)).salas.map((s) => s.n));
  const js = texto.map(([, t]) => t).join('\n');
  const vazou = depois.filter((n) => n.includes(' ') && js.includes(n));
  ok(!vazou.length, `até o capítulo ${ATE}: nenhuma sala de depois (${depois.length} procuradas)`, vazou);
  const pecas = [ATE < 4 ? /FilmeScreen/g : null, /FinalScreen/g].filter(Boolean).flatMap(acha);
  ok(!pecas.length && !lista.some((p) => /FilmeScreen|FinalScreen|fim-(conf|nao|denovo|lancar)|veredito-/.test(p)), `até o capítulo ${ATE}: nenhum final${ATE < 4 ? ' nem filme' : ''}`, pecas);
}

const relata = acha(/Relatar um problema/g).length > 0;
ok(PLAYTEST ? relata : !relata && !lista.includes('correio.json'), PLAYTEST ? 'o playtest tem o «Relatar um problema»' : 'nada do «Relatar um problema» nem do endereço dele (isso é só do playtest)');
if (PLAYTEST && !lista.includes('correio.json')) console.log('! sem o endereço do canal: os relatos ficam no computador de quem joga');

// FORA DO COFRE: o que se vê abrindo a pasta
const ve = [path.join(FORA, 'app'), ...readdirSync(FORA).filter((d) => /^Sentenca(Demo|Playtest)?-/.test(d)).map((d) => path.join(FORA, d))];
const PROIBIDO = ['jogo://app/assets', 'boato', 'Escrivão', 'condenado', 'solucao', 'PUZZLES', 'Contáveis', 'CONFIRMADO', 'discord'];
for (const d of ve) {
  const n = path.basename(d);
  const fs_ = readdirSync(d, { recursive: true }).map(String).filter((f) => statSync(path.join(d, f)).isFile());
  const estranho = fs_.filter((f) => /\.(md|ts|tsx|map|ogg|glb|jsx)$/.test(f) || /fim-|conquista|sala/i.test(f));
  ok(!estranho.length, `${n}: nenhum arquivo do jogo solto (${fs_.length} arquivos)`, estranho.join(', '));
  const nossos = fs_.filter((f) => /app\.asar$|jogo\.dat$|\.cjs$/.test(f));
  const sujo = [];
  for (const f of nossos) {
    const b = readFileSync(path.join(d, f));
    // («resolucao», a da tela, não é a «solucao» de um puzzle)
    const nu = Buffer.from(b.toString('latin1').replace(/resolucao/gi, ''), 'latin1');
    for (const p of PROIBIDO) if (nu.includes(Buffer.from(p))) sujo.push(`${f}: ${p}`);
    if (/§|STEAM\.md|^\s*\/\/ [A-ZÀ-Ú]/m.test(b.toString('utf8')) && !f.endsWith('jogo.dat')) sujo.push(`${f}: nota de trabalho`);
  }
  ok(!sujo.length, `${n}: nada legível nos arquivos nossos`, sujo.join(', '));
  if (/^Sentenca(Demo|Playtest)?-/.test(n)) ok(fs_.includes('LICENCAS.txt') && fs_.includes('LICENSES.chromium.html') && /FluidR3_GM[\s\S]*Amarveer[\s\S]*Kigha[\s\S]*three/.test(readFileSync(path.join(d, 'LICENCAS.txt'), 'utf8')), `${n}: as licenças estão lá`);
  if (/^Sentenca(Demo|Playtest)?-/.test(n)) ok(fs_.some((f) => f.endsWith('jogo.dat')) && fs_.some((f) => f.endsWith('app.asar')) && fs_.some((f) => /steamworksjs.*\.node$/.test(f)), `${n}: o jogo, a janela e a ponte da Steam estão lá`);
}
console.log(erros ? `${erros} FALHA(S)` : 'TUDO CERTO');
process.exit(erros ? 1 : 0);
