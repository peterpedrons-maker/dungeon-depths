// Verifica O ÁBACO DO CONTADOR (capítulo 3, s10 «Fique à Vontade»; a gema opcional `abaco`; DESIGN.md §223; PUZZLES.md Sala 54.1).
// Uso: node tools/verify_c3_abaco.mjs
// A regra mora em src/scene/abacoConta.js (a sala importa o mesmo módulo). O Contador conta a partir do ábaco: na parada da parede ele diz o
// número do ábaco mais os passos do jogador desde a última parada (ou o último toque), e fica CONTENTE só quando CONTA até uma conta redonda.
// A gema: ele conta até o número dele, UM ZERO ZERO ZERO (216). Este verificador lê a sala, o laço do Contador e as medidas do motor, e prova:
//   1. as medidas: o laço dele, quantos passos cabem entre duas paradas (o mais depressa possível), o toque nas contas;
//   2. a regra: o que ele diz, contente ou não, e quando a gema sai;
//   3. a solução (e que ela cabe numa volta dele, com a cabeça mostrando a unidade ao vivo) e que ela é única no essencial: o número dito é um só;
//   4. cada peça é necessária: sem o ábaco (o andarilho) não há; sem passo (o número dele lido) não há;
//   5. as armadilhas: tudo cheio, as varetas lidas ao contrário, o número na base 10;
//   6. a sorte (L1): o chute ao acaso, quem testa ábaco por ábaco, e a nota na régua;
//   7. o contrato com a sala (o módulo importado, a gema registrada, o nicho, os três idiomas).
import { readFileSync } from 'node:fs';
import { CAP, NUMERO_DELE, VARETAS, CONTAS, digitos, fala, redondo, toque, valor, varetas } from '../src/scene/abacoConta.js';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const src = (p) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf8');
const ROOM = src('scene/rooms/c3fiqueavontade.ts');
const CONT = src('scene/rooms/contador.ts');
const MOV = src('scene/engine/movement.ts');
const GEMS = src('story/gems.ts');
const a0 = ROOM.indexOf('\nexport const SALA = ') + 1;
const a1 = ROOM.indexOf('; // fim da SALA', a0);
const SALA = JSON.parse(ROOM.slice(a0 + 'export const SALA = '.length, a1));
const num = (s, name) => {
  const m = s.match(new RegExp(`const ${name} = (-?[\\d.]+);`));
  if (!m) throw new Error(`não achei ${name}`);
  return +m[1];
};
const b6 = (n) => digitos(n).join('');

// ══ 1. AS MEDIDAS ══
console.log('1. As medidas');
const PASSO = num(ROOM, 'PASSO');
const DIGITO = num(ROOM, 'DIGITO');
const VMAX = num(MOV, 'MAX_SPEED') * num(MOV, 'SPRINT');
const HOLD = SALA.contador.parada;
// o laço dele (contador.ts W_PATH): cada trecho tem `steps` passos de `dur` s, a antecipação `pre`, o assentar (0,34 s andando, 0,36 correndo) e a
// parada na parede (`hold`, que a sala troca pela `parada`)
const wp = CONT.slice(CONT.indexOf('const W_PATH'), CONT.indexOf('];', CONT.indexOf('const W_PATH')));
const segs = [...wp.matchAll(/\{([^}]*)\}/g)].map((m) => {
  const g = (k) => (m[1].match(new RegExp(`${k}: ([\\d.]+)`)) ?? [])[1];
  return { steps: +g('steps'), dur: +g('dur'), pre: +(g('pre') ?? 0), settle: /settle: true/.test(m[1]), run: /run: true/.test(m[1]), hold: /hold:/.test(m[1]) };
});
const LOOP = segs.reduce((a, s) => a + s.pre + s.steps * s.dur + (s.settle ? (s.run ? 0.36 : 0.34) : 0) + (s.hold ? HOLD : 0), 0);
check(segs.length === 4 && LOOP > 8 && LOOP < 16, `o laço dele: ${segs.length} trechos, ${LOOP.toFixed(1)} s (a parada na parede, ${HOLD} s, incluída)`);
// entre duas paradas: o laço mais a fala da parada anterior (o relógio dele espera enquanto fala; 4 algarismos = o mais longo)
const CICLO = LOOP + VERETAS_FALA();
function VERETAS_FALA() {
  return VARETAS * DIGITO + 0.5;
}
const SMAX = Math.floor((CICLO * VMAX) / PASSO);
check(SMAX < NUMERO_DELE, `passos entre duas paradas, correndo o tempo todo: no máximo ${SMAX} (${VMAX.toFixed(2)} m/s, um passo a cada ${PASSO} m, ${CICLO.toFixed(1)} s); o número dele é ${NUMERO_DELE}`);
// o toque: qualquer algarismo vira qualquer outro com um toque (a conta certa)
let toques = true;
for (let d = 0; d < CONTAS + 1; d++)
  for (let e = 0; e < CONTAS + 1; e++) {
    if (d === e) continue;
    const ok = Array.from({ length: CONTAS }, (_, j) => j).some((j) => toque(d, j) === e);
    if (!ok) toques = false;
  }
check(toques, 'um toque leva qualquer algarismo a qualquer outro (a conta tocada vai com as de dentro dela)');
check(SALA.abaco.varetas === VARETAS && SALA.abaco.contas === CONTAS, `o ábaco da sala: ${SALA.abaco.varetas} varetas de ${SALA.abaco.contas} contas (a base 6), a de baixo é a unidade`);

// ══ 2. A REGRA ══
console.log('\n2. A regra (o que ele diz na parada)');
const f = (A, s) => fala(A, s);
check(!f(0, 5).contente && f(0, 6).contente && b6(f(0, 6).N) === '10', 'andando seis passos numa volta dele: «UM ZERO», contente (ele contou até uma conta redonda)');
check(!f(6, 0).contente && b6(f(6, 0).N) === '10', 'o ábaco em 10, parado: «UM ZERO», sem contentamento (ele leu; não contou)');
check(f(4, 2).contente && !f(4, 3).contente, 'ábaco 4 e dois passos: 10, contente; com três passos, 11, não');
check(!f(NUMERO_DELE, 0).gema && !f(NUMERO_DELE, 0).contente, 'o ábaco no número dele (1000), parado: ele lê, calmo; nada mais');
check(f(CAP - 1, 1).N === 0 && !f(CAP - 1, 1).contente, 'tudo cheio (5555) e um passo: o ábaco não tem a 5ª casa, ele perde a conta (0), calmo');
check(f(NUMERO_DELE - 1, 1).gema && f(NUMERO_DELE - 1, 1).contente, `ábaco ${b6(NUMERO_DELE - 1)} e um passo: ele conta até ${b6(NUMERO_DELE)}, contente, e a gema`);

// ══ 3. A SOLUÇÃO E A UNICIDADE ══
console.log('\n3. A solução');
const sol = varetas(NUMERO_DELE - 1); // [5, 5, 5, 0]
const cliques = sol.filter((d) => d > 0).length;
check(valor(sol) === 215 && cliques === 3, `pôr ${[...sol].reverse().join('')} no ábaco (três varetas de baixo cheias: ${cliques} toques, a 5ª conta de cada uma), dar UM passo (a cabeça dele vai de 5 a 0), e ele diz 1 0 0 0 na parada`);
// todos os pares (ábaco, passos) possíveis numa volta dele: a gema sai em quais?
const ganha = [];
const ditos = new Set();
for (let A = 0; A < CAP; A++)
  for (let s = 0; s <= SMAX; s++) {
    const r = f(A, s);
    if (r.gema) {
      ganha.push([A, s]);
      ditos.add(b6(r.N));
    }
  }
check(ditos.size === 1 && [...ditos][0] === '1000', `o número dito na gema é um só: ${[...ditos].join(', ')} (o dele), contado`);
const minA = Math.min(...ganha.map(([A]) => A));
note(`os ábacos que chegam lá numa volta: de ${b6(minA)} a ${b6(NUMERO_DELE - 1)} (${ganha.length} pares ábaco-passos; todos a mesma ideia: ele conta até 1000 a partir do ábaco)`);
check(ganha.every(([A, s]) => A + s === NUMERO_DELE && s >= 1), 'a gema é sempre «o ábaco + os passos = 1000», com pelo menos um passo');
const janela = PASSO; // depois do ábaco em 555: andar mais de 1,7 m e parar antes de 3,4 m (a cabeça mostra 0 ao vivo)
note(`a execução: um passo é ${janela} m; com a cabeça dele no 0 (a unidade ao vivo), parar; passou para o 1 (dois passos), espera a volta: a conta recomeça`);
check(f(NUMERO_DELE - 1, 2).gema === false && f(NUMERO_DELE - 1, 0).gema === false, 'dois passos: 1001, sem gema (na volta seguinte a conta recomeça do ábaco: dá para refazer sem tocar nele)');

// ══ 4. CADA PEÇA É NECESSÁRIA ══
console.log('\n4. Cada peça é necessária');
let andarilho = false;
for (let s = 0; s <= SMAX; s++) if (f(0, s).gema) andarilho = true;
check(!andarilho, `sem tocar no ábaco (o andarilho, os passos numa volta): no máximo ${SMAX} (${b6(SMAX)} na base 6), nunca 1000 (${b6(NUMERO_DELE)} = ${NUMERO_DELE}) (a conta recomeça a cada parada dele)`);
let lido = false;
for (let A = 0; A < CAP; A++) if (f(A, 0).gema) lido = true;
check(!lido, 'sem passo (só o ábaco, ele lendo): nunca (lido não é contado; nem o 1000 dá contentamento)');
const contentes = new Set();
for (let A = 0; A < CAP; A++) for (let s = 0; s <= SMAX; s++) if (f(A, s).contente) contentes.add(b6(f(A, s).N));
check([...contentes].sort().join(' ') === '10 100 1000', `as contas que o deixam contente: ${[...contentes].sort().join(', ')} (o 1000 é o dele, o da chegada; só ele dá a gema)`);

// ══ 5. AS ARMADILHAS ══
console.log('\n5. As armadilhas');
const tudo = valor([5, 5, 5, 5]);
let tudoG = false;
for (let s = 0; s <= SMAX; s++) if (f(tudo, s).gema) tudoG = true;
check(!tudoG, '«tudo»: as quatro varetas cheias (5555) e andar: volta a 0 no 1º passo, nunca 1000');
// quem lê as varetas ao contrário (a de cima como unidade) e quer 555: enche as três de CIMA
const invertido = valor([0, 5, 5, 5]);
let invG = false;
for (let s = 0; s <= SMAX; s++) if (f(invertido, s).gema) invG = true;
check(!invG, `as varetas ao contrário: «555» nas três de cima é ${b6(invertido)} para ele; andando, passa de 5555 e volta a 0, nunca 1000`);
// quem pensa na base 10: 1000 − 1 = 999 não se põe (o 9 não cabe); 215 escrito com os algarismos 2, 1, 5
const dec = valor([5, 1, 2, 0]);
check(NUMERO_DELE - dec > SMAX, `a base 10: «215» nos algarismos 2 1 5 é ${dec} para ele; faltariam ${NUMERO_DELE - dec} passos numa volta (cabem ${SMAX})`);
const um1000 = valor([0, 0, 0, 1]);
check(!f(um1000, 0).gema, '«o número dele»: 1000 no ábaco (a conta de cima) é lido e não contado; com passos, passa de 1000');

// ══ 6. A SORTE (L1) E A RÉGUA ══
console.log('\n6. A sorte');
const N = CAP * (SMAX + 1);
const p1 = ganha.length / N;
const cliqueS = 1.5; // (um toque numa conta)
const mediaCliques = VARETAS * (5 / 6); // (um ábaco ao acaso: as varetas fora do zero)
const custo = mediaCliques * cliqueS + 4 + CICLO; // (ir ao ábaco, tocar, andar e esperar a parada)
const tAcaso = ((1 / p1) * custo) / 3600;
check(p1 <= 1 / 1000, `o chute (um ábaco ao acaso e os passos ao acaso numa volta): ${ganha.length} em ${N}, 1 em ${Math.round(1 / p1)}; a ~${custo.toFixed(0)} s cada, ~${tAcaso.toFixed(1)} h`);
// o testador que não entendeu a ideia (não sabe que contente é CONTAR): faz o Contador dizer números, ábaco por ábaco, pelo esforço (menos
// contas primeiro), uma volta cada, andando o que andar (os passos dele numa volta caem ao acaso): o valor esperado de voltas até a gema
const contas = (A) => varetas(A).reduce((a, v) => a + v, 0);
const ordem = Array.from({ length: CAP }, (_, A) => A).sort((x, y) => contas(x) - contas(y) || x - y);
const dentro = (A) => A >= minA && A < NUMERO_DELE;
let semAinda = 1;
let esperado = 0;
for (let k = 0; k < ordem.length; k++) {
  esperado += semAinda; // (a k-ésima volta acontece se nenhuma antes deu)
  if (dentro(ordem[k])) semAinda *= 1 - 1 / (SMAX + 1);
}
const tIdeal = (esperado * custo) / 3600;
const tPensar = 12; // min (ver que ele conta a partir do ábaco, que contente é contar, que o 1000 é dele; o 555)
check(tIdeal * 60 >= 5 * tPensar, `quem não entendeu (ábaco por ábaco pelo esforço, uma volta cada, os passos ao acaso): ~${tIdeal.toFixed(1)} h; pensar ~${tPensar} min (${((tIdeal * 60) / tPensar).toFixed(0)} vezes)`);
// quem pensou pela metade: já sabe que precisa fazê-lo CONTAR até 1000 e que ele conta a partir do ábaco, mas não usa a base 6 (testa ábacos pelo
// esforço e, generoso, acerta os passos na volta em que o ábaco cabe; na verdade cada leitura dele já ensina a base 6)
const idx = ordem.findIndex(dentro);
const tMetade = ((idx + 1) * custo) / 60;
note(`quem pensou pela metade (o alvo certo, sem a base 6): o 1º ábaco que cabe é o ${idx + 1}º (${b6(ordem[idx])}), ~${tMetade.toFixed(0)} min (${(tMetade / tPensar).toFixed(1)} vezes o pensar): o elo mais fraco, e`);
note('ele já entendeu o principal; cada leitura do Contador (algarismo por algarismo) ensina o resto');
note('a régua (docs/DIFICULDADE.md): I 2 (contente é CONTAR, não ler: a suposição «fazê-lo dizer o número dele» cai) · O 2 (nada diz o que ele quer) ·');
note('M 2 (o ábaco muda o que os passos contam) · Inf 2 (a regra espalhada: a chegada, a volta andada, o ábaco lido) · F 3 → nota 11, faixa 3 (segredo)');

// ══ 7. O CONTRATO COM A SALA ══
console.log('\n7. O contrato');
check(/from '\.\.\/abacoConta'/.test(ROOM), 'a sala importa a regra de abacoConta.js (a mesma deste verificador)');
check(/\{ id: 'abaco', chapter: 3, room: 'Fique à Vontade'/.test(GEMS), 'a gema `abaco` registrada em story/gems.ts (capítulo 3, Fique à Vontade)');
check(/makeGemNiche\([^)]*'abaco'\)/.test(ROOM), 'o nicho da gema na sala (makeGemNiche, `abaco`)');
check(/T\('Mover a conta', 'Move the bead', 'Mover la cuenta'\)/.test(ROOM), 'o toque nas contas nos três idiomas');
check(!/passos === 216/.test(ROOM), 'a conta acumulada de antes (o 1000 aos 216 passos andados) saiu: ela daria a gema a quem só anda');

console.log(fail ? '\nFALHOU' : `\nOK: a gema do ábaco é única no essencial (ele CONTA até 1000 a partir do ábaco: 555 e um passo), sem o ábaco ou sem o passo não há, e o chute é 1 em ${Math.round(1 / p1)}.`);
process.exit(fail ? 1 : 0);
