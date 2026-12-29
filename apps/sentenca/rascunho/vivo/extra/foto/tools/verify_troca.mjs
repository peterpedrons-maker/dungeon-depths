// Verifica O MOTOR DA TROCA (a face 4, EM VEZ DE; docs/cap4/puzzles.md §M; src/scene/engine/troca.ts). Uso: node tools/verify_troca.mjs
// Node puro, sem servidor (no molde do verify_eco.mjs):
//   1. A REGRA DO TOQUE: a do jogo (src/scene/trocaRegra.js, a que o motor chama) e a do modelo de referência dos verificadores das salas
//      (tools/troca_modelo.mjs, `toque`) dizem o mesmo numa bateria de seqüências sorteadas (marcar, desmarcar, trocar, quicar; o colar, o
//      jogador em cima, o eco segurando a casa);
//   2. os casos de borda que o modelo não tem (§M.6): a casa `nunca` quica e a marca fica; a marcada que deixou de ser casa não troca; vazia com
//      vazia troca; colar diferente quica e a marca fica;
//   3. o motor, lido no código: o toque a cada passo do voo da face 4 (um por arremesso), a volta sozinha à mão, nenhum toque no escuro, a marca
//      que some quando o jogador sai da sala e não com a queda, recolher com o dado na mão desfaz (antes do eco), a recusa e o recomeçar a
//      apagam, ela não é salva, a física da face 4 é a dos blocos SALA, e as salas da Troca a limpam no reset.
import { readFileSync, readdirSync } from 'node:fs';
import { toque } from './troca_modelo.mjs';
import { regraToque, cabe } from '../src/scene/trocaRegra.js';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const src = (p) => readFileSync(new URL(`../src/scene/${p}`, import.meta.url), 'utf8');

// ══ 1. A regra do jogo × o modelo ══
console.log('1. A regra do toque: o jogo (trocaRegra.js) e o modelo (troca_modelo.mjs) dizem o mesmo');
{
  let seed = 20261220;
  const rnd = () => ((seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff);
  const COLARES = ['quadrado', 'redondo', 'argola'];
  let n = 0;
  let iguais = 0;
  const vistos = { marca: 0, desmarca: 0, troca: 0, quica: 0 };
  for (let rodada = 0; rodada < 400; rodada++) {
    const N = 3 + Math.floor(rnd() * 6);
    const colar = Array.from({ length: N }, () => COLARES[Math.floor(rnd() * (1 + Math.floor(rnd() * 3)))]);
    const nCoisas = 1 + Math.floor(rnd() * N);
    let st = { z: 0, c: Array.from({ length: N }, (_, i) => (i < nCoisas && rnd() < 0.7 ? i : -1)), m: -1 };
    let cont = st.c.slice();
    let marca = null;
    for (let passo = 0; passo < 30; passo++) {
      const c = Math.floor(rnd() * N);
      const sob = rnd() < 0.15 ? [Math.floor(rnd() * N)] : [];
      const segura = rnd() < 0.1 ? [Math.floor(rnd() * N)] : [];
      const mod = toque(st, c, { colar: colar.map((k) => `coisa:${k}`), sob, segura });
      const casas = Object.fromEntries(colar.map((k, i) => [`c${i}`, { especie: 'coisa', colar: k, presa: sob.includes(i) || segura.includes(i), ativa: true }]));
      const jogo = regraToque(marca, `c${c}`, casas);
      n++;
      vistos[jogo.r]++;
      // o jogo aplica: a marca e, na troca, o conteúdo das duas casas
      if (jogo.r === 'marca') marca = `c${c}`;
      else if (jogo.r === 'desmarca') marca = null;
      else if (jogo.r === 'troca') {
        const a = +jogo.a.slice(1);
        const b = +jogo.b.slice(1);
        [cont[a], cont[b]] = [cont[b], cont[a]];
        marca = null;
      }
      const ok = mod.r === jogo.r && mod.st.m === (marca === null ? -1 : +marca.slice(1)) && mod.st.c.every((v, i) => v === cont[i]);
      if (ok) iguais++;
      else if (iguais + 5 > n) console.log(`  diferença: casa c${c}, modelo ${mod.r}, jogo ${jogo.r}`);
      st = mod.st;
      cont = st.c.slice();
    }
  }
  check(iguais === n, `${n} toques sorteados (400 rodadas de 30, de 3 a 8 casas de três colares, o jogador em cima e o eco segurando ao acaso): ${iguais} iguais`);
  check(Object.values(vistos).every((v) => v > 50), `a bateria passou pelos quatro desfechos: marca ${vistos.marca}, desmarca ${vistos.desmarca}, troca ${vistos.troca}, quica ${vistos.quica}`);
}

// ══ 2. Os casos de borda ══
console.log('\n2. Os casos de borda (§M.6)');
{
  const C = (o) => ({ especie: 'coisa', colar: 'quadrado', ativa: true, ...o });
  const casas = { a: C({}), b: C({}), r: C({ colar: 'redondo' }), w: { especie: 'palavra', familia: 'numero', nunca: true }, p: { especie: 'palavra', familia: 'numero' }, q: { especie: 'palavra', familia: 'numero' }, v: { especie: 'palavra', familia: 'verbo' } };
  check(regraToque(null, 'w', casas).r === 'quica' && regraToque('a', 'w', casas).r === 'quica', 'a casa `nunca` (a palavra de frase com CONFIRMADO) quica, com ou sem marca (a marca fica: o motor só mexe nela no marca/desmarca/troca)');
  check(regraToque(null, 'a', { ...casas, a: C({ presa: true }) }).r === 'quica' && regraToque('b', 'a', { ...casas, a: C({ presa: true }) }).r === 'quica', 'a casa presa (o jogador em cima, o eco, o dado parado, a sala) quica nos dois toques');
  check(regraToque('a', 'b', { ...casas, a: C({ presa: true }) }).r === 'quica', 'a MARCADA presa (o jogador subiu nela depois) não troca: quica, e a marca fica');
  check(regraToque('a', 'b', { ...casas, a: C({ ativa: false }) }).r === 'quica', 'a marcada que deixou de ser casa não troca (o motor apaga a marca no quadro seguinte: trocaTick)');
  check(regraToque('a', 'a', casas).r === 'desmarca', 'tocar de novo a casa marcada desfaz a marca');
  const t = regraToque('a', 'b', casas);
  check(t.r === 'troca' && t.a === 'a' && t.b === 'b', 'duas casas do mesmo colar trocam (vazia com vazia também: a regra não olha o conteúdo; a sala troca o que houver)');
  check(regraToque('a', 'r', casas).r === 'quica', 'colar diferente (quadrado × redondo): quica, a marca fica');
  check(regraToque('p', 'q', casas).r === 'troca' && regraToque('p', 'v', casas).r === 'quica' && regraToque('a', 'p', casas).r === 'quica', 'palavras da mesma família trocam; de outra família, ou palavra com coisa, quicam');
  check(cabe({ especie: 'fogo' }) === cabe({ especie: 'fogo', colar: 'x' }), 'fogo cabe em fogo (o tempo vai junto: [depois])');
}

// ══ 3. O motor, lido no código ══
console.log('\n3. O motor (engine/troca.ts e onde ele entra)');
const TROCA = src('engine/troca.ts');
const FRAME = src('engine/frame.ts');
const INPUT = src('engine/input.ts');
const ROOMCTX = src('engine/roomctx.ts');
const SCENE = src('scene.ts');
const PAINEL = src('engine/painel.ts');
const SAVE = src('engine/save.ts');
const TYPES = src('types.ts');
check(/from '\.\.\/trocaRegra'/.test(TROCA) && /regraToque\(/.test(TROCA), 'o motor decide o toque pela regra de trocaRegra.js (a mesma deste verificador)');
{
  const voo = TROCA.slice(TROCA.indexOf('export function trocaVoo'), TROCA.indexOf('export function trocaGuia'));
  check(/gasto \|\|/.test(voo) && /gasto = true/.test(voo), 'um toque por arremesso (ou posicionar): depois do 1º, o dado não toca mais nada até voltar à mão');
  check(/thrownFace !== TROCA_FACE/.test(voo) && /\.troca \|\| escuro\(\)/.test(voo), 'só o dado da face 4, só numa sala feita para a Troca (`Room.troca`), e nenhum toque no escuro da Casa (a recusa)');
  check(/cx\.recall\(\)/.test(voo) && /volta = 0\.35/.test(voo), 'depois do toque o dado volta sozinho para a mão (no quique, logo depois de bater e voltar um palmo)');
  check(/bd = d/.test(voo), 'no mesmo passo, a casa de centro mais perto ganha o toque');
}
check(/stepDie\(dt \/ n\);\s*\n\s*if \(cx\.thrownFace === 4 && trocaVoo\(\)\) break;/.test(FRAME), 'o laço testa as casas a cada passo da física do voo (frame.ts)');
check(/trocaTick\(dt\)/.test(FRAME), 'a marca é conferida a cada quadro (frame.ts: trocaTick)');
{
  const tick = TROCA.slice(TROCA.indexOf('export function trocaTick'), TROCA.indexOf('export function trocaDebug'));
  check(/cx\.curRoom !== marca\.room/.test(tick) && /c\.ativa && !c\.ativa\(\)/.test(tick), 'a marca some quando o jogador sai da sala (o curRoom muda) e quando a casa deixa de ser casa');
  check(!/feetY|toEntrance|spawnIn/.test(tick), 'a queda (a volta à entrada da MESMA sala) não a apaga: nada no tick olha a altura nem a volta');
}
check(/trocaAoRecolher\(\)\) return;\s*\n\s*ecoAoRecolher\(\)/.test(INPUT), "recolher com o dado na mão e uma marca pendente desfaz a marca (input.ts, 'e'), antes do eco e do recolher de sempre; o «usar» (interact) vem antes");
{
  const rec = TROCA.slice(TROCA.indexOf('export function trocaAoRecolher'), TROCA.indexOf('export function trocaLimpar'));
  check(/dieState !== 'hand'/.test(rec), 'com o dado lá fora, recolher é o de sempre e a marca fica');
}
check(/trocaLimpar\(idx\);/.test(ROOMCTX) && ROOMCTX.indexOf('trocaLimpar(idx);') < ROOMCTX.indexOf('if (r.recomecar) r.recomecar();'), 'a recusa apaga a marca (e a conta) da sala antes de ela recomeçar');
check(/troca: \{[\s\S]{0,200}limpar: \(\) => trocaLimpar\(idx\)/.test(ROOMCTX) && /troca: \{\s*\n\s*readonly marca/.test(TYPES), 'a sala vê a Troca em `ctx.troca` (a marca, a conta, a última, limpar)');
check(!/troca(?!ndo)/i.test(SAVE), 'a marca não é salva (engine/save.ts não fala dela)');
check(/face === 4 && !!r\?\.troca/.test(PAINEL) && /trocaAlvos\(ri\)/.test(PAINEL), 'a auto-mira vale para as casas com a face 4 na mão (painel.ts)');
{
  const m = /4: \{ speed: ([\d.]+), up: ([\d.]+), g: ([\d.]+), e: ([\d.]+), fr: ([\d.]+) \}/.exec(SCENE);
  const salas = readdirSync(new URL('../src/scene/rooms/', import.meta.url)).filter((f) => /\.ts$/.test(f) && /\btroca: true,/.test(src(`rooms/${f}`)));
  const fis = salas.map((f) => {
    const s = src(`rooms/${f}`);
    const a = s.indexOf('\nconst SALA = ');
    const b = s.indexOf('; // fim da SALA', a);
    return a >= 0 && b > a ? JSON.parse(s.slice(a + '\nconst SALA = '.length, b)).fisica4 : null;
  });
  check(!!m && fis.every((f) => f && f.speed === +m[1] && f.up === +m[2] && f.g === +m[3] && f.e === +m[4] && f.fr === +m[5]), `a física da face 4 no motor (PHYS[4] = ${m ? m.slice(1).join(', ') : '?'}) é a dos blocos SALA de ${salas.length} sala(s) da Troca (os verificadores delas usam esses números)`);
  check(salas.length >= 2 && salas.every((f) => /reset\(\) \{[\s\S]{0,200}ctx\.troca\.limpar\(\)/.test(src(`rooms/${f}`))), `toda sala da Troca limpa a marca no reset() (${salas.join(', ')})`);
}
console.log(fail ? '\nFALHOU' : '\nOK: a Troca toca a 1ª casa em que o dado da face 4 entra, pela mesma regra do modelo; marca, desmarca, troca ou quica; o dado volta sozinho; a marca some ao sair da sala, na recusa e no recomeçar, e recolher com o dado na mão a desfaz.');
process.exit(fail ? 1 : 0);
