// Verifica «EMBAIXO DO RIO» (capítulo 4, s15; OS ECOS COMO PEÇA + TROCA: a fila que passa a frase adiante; docs/cap4/puzzles.md §15;
// docs/cap4/planta.md §4). Lê o bloco SALA de src/scene/rooms/c4embaixodorio.ts e a regra de src/scene/filaEcos.js (a MESMA que a sala usa). Prova:
//   1. a planta e a geometria; 2. a ordem única; 3. a sala como jogo (as trocas; o que se vê e o que se esconde no começo); 4. as pistas
//   necessárias e as armadilhas; 5. a sorte e o custo; 6. a ficha da régua.
// Uso: node tools/verify_c4_embaixodorio.mjs
import { readFileSync } from 'node:fs';
import { lerSala, plantaSala, portaLocal, alcance, sorteio } from './troca_modelo.mjs';
import { filaEcos } from '../src/scene/filaEcos.js';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const fmt = (n) => Math.round(n).toLocaleString('pt-BR');
const { SALA, fonte } = lerSala('c4embaixodorio', 'c4embaixodorio.ts');
console.log(`(o bloco SALA de ${fonte})`);
const R = filaEcos(SALA);
const { X0, X1, Z0, Z1 } = SALA.caixa;
const LEX = Object.fromEntries(Object.values(JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url), 'utf8'))).filter((w) => w.id).map((w) => [w.id, w]));
const nome = (w) => LEX[w].pt.toUpperCase();
const lin = (f) => f.map(nome).join(' ');

console.log('1. A planta e a geometria');
{
  const P = plantaSala('15');
  const [ox, oy] = SALA.mundo.origem;
  const cx = [ox + X0, oy + Z0, ox + X1, oy + Z1];
  check(cx.every((v, i) => Math.abs(v - P.rect[i]) < 1e-6), `no mundo, a caixa da planta (${P.rect.join(', ')})`);
  const ent = portaLocal(P.ent, SALA.mundo.origem);
  const sai = portaLocal(P.ext, SALA.mundo.origem);
  check(P.ent.lado === 'N' && Math.abs(ent.x - SALA.mundo.entrada.x) < 1e-6 && P.ext.lado === 'S' && Math.abs(sai.x - SALA.mundo.saida.x) < 1e-6, `entra-se pelo norte e sai-se pelo sul (x ${ent.x.toFixed(1)}), como na planta`);
  const L = SALA.lugares;
  check(L.every((l, i) => !i || l.p[1] - L[i - 1].p[1] >= SALA.laje.largura + 0.1), 'as sete lajes não se tocam, e a fila corre do norte (a pedra) para o sul (a porta)');
  check(L.every((l) => alcance(SALA.fisica4, 0.7 - SALA.mao) > 6), 'do meio da galeria, a face 4 alcança qualquer banco');
  const larg = SALA.frase.length * SALA.laje.passo;
  check(larg <= SALA.laje.largura, `a frase cabe na laje (${larg.toFixed(1)} m em ${SALA.laje.largura})`);
}

console.log('\n2. A ordem única');
const IDS = SALA.ecos.map((e) => e.id);
const PERMS = [];
const rec = (a, r) => {
  if (!r.length) return void PERMS.push(a);
  r.forEach((x, i) => rec([...a, x], [...r.slice(0, i), ...r.slice(i + 1)]));
};
rec([], IDS);
const em = (p) => Object.fromEntries(R.LUGARES.map((l, i) => [l, p[i]]));
const CERTAS = PERMS.filter((p) => R.aceita(em(p)));
check(CERTAS.length === 1, `das ${fmt(PERMS.length)} ordens dos sete, só ${CERTAS.length} devolve a frase como entrou`);
const SOL = CERTAS[0];
{
  note(`a pedra: ${lin(R.FRASE)}`);
  const vz = R.vozes(em(SOL));
  let f = R.FRASE;
  let fieis = 0;
  SOL.forEach((e, i) => {
    const mesmo = R.igual(vz[i], f);
    if (mesmo) fieis++;
    note(`${e} (${R.MANIA[e].map(nome).join(' vira ')}): ${lin(vz[i])}${mesmo ? '   <- repete inteira' : ''}`);
    f = vz[i];
  });
  check(fieis === 1, `na resposta, um dos sete não muda nada (${SOL.filter((e, i) => R.igual(vz[i], i ? vz[i - 1] : R.FRASE)).join()}): o lugar dele é onde a palavra dele não está`);
  const skip = readFileSync(new URL('../src/scene/rooms/c4embaixodorio.ts', import.meta.url), 'utf8').match(/const SOLUCAO[^=]*= \{([^}]*)\}/)[1];
  check(R.LUGARES.every((l, i) => new RegExp(`${l}: '${SOL[i]}'`).test(skip)), 'o `skip()` da sala põe a mesma ordem');
}

console.log('\n3. A sala como jogo');
const ini = R.LUGARES.map((l) => SALA.inicio[l]);
{
  check(!R.aceita(SALA.inicio), 'não começa resolvida');
  const vz = R.vozes(SALA.inicio);
  const mudos = ini.filter((e, i) => R.igual(vz[i], i ? vz[i - 1] : R.FRASE));
  check(mudos.length >= 3, `no começo, ${mudos.length} dos sete repetem a frase inteira (${mudos.join(', ')}): a mania deles não se vê; é preciso mudá-los de lugar para saber`);
  note(`no começo o último diz: ${lin(vz[6])}`);
  // o mínimo de trocas (ciclos)
  const v = new Set();
  let c = 0;
  for (let i = 0; i < 7; i++) {
    if (v.has(i)) continue;
    c++;
    let j = i;
    while (!v.has(j)) { v.add(j); j = SOL.indexOf(ini[j]); }
  }
  check(7 - c >= 5, `do começo à resposta, ${7 - c} trocas no mínimo (${2 * (7 - c)} toques); qualquer ordem se alcança de qualquer outra: ninguém fica preso`);
  globalThis.__min = 7 - c;
  // todas as manias se descobrem: para cada eco há uma ordem em que ela aparece
  check(IDS.every((e) => PERMS.some((p) => { const z = R.vozes(em(p)); const i = p.indexOf(e); return !R.igual(z[i], i ? z[i - 1] : R.FRASE); })), 'a mania de cada um se vê em algum lugar da fila (os três primeiros nomes da pedra passam por ela)');
}

console.log('\n4. As pistas e as armadilhas');
{
  const T = PERMS.map((p) => R.vozes(em(p)));
  const junta = T.filter((z) => z.some((f) => new Set([f[0], f[2], f[4]]).size < 3)).length;
  const volta = T.filter((z) => z.some((f) => new Set([f[0], f[2], f[4]]).size < 3) && R.igual(z[6], R.FRASE)).length;
  check(volta === 0, `duas palavras que viram a mesma nunca mais se separam: em ${fmt(junta)} das ordens elas se juntam em algum ponto, e nenhuma dessas serve`);
  const doisEle = IDS.filter((e) => R.MANIA[e][1] === 'ele');
  const sai = IDS.filter((e) => R.MANIA[e][0] === 'ele');
  note(`ELE não está na pedra: ${doisEle.length} ecos o trazem e ${sai.length} o leva; por isso um dos dois tem de falar quando a palavra dele não está`);
  const semUm = IDS.map((e) => PERMS.filter((p) => { const q = p.filter((x) => x !== e); let f = R.FRASE; for (const x of q) f = R.diz(f, x); return R.igual(f, R.FRASE); }).length / 7);
  note(`se um deles não estivesse na fila: ${IDS.map((e, i) => `${e} ${semUm[i]}`).join(' · ')} ordens serviriam (todos têm de estar: nenhum banco fica fora)`);
  check(PERMS.filter((p) => { const z = R.vozes(em(p)); return [z[6][0], z[6][2], z[6][4]].sort().join() === ['alguem', 'eu', 'voce'].sort().join() && !R.igual(z[6], R.FRASE); }).length > 0, 'há ordens em que saem as três palavras certas, trocadas entre si (a isca: «está quase»)');
}

console.log('\n5. A sorte e o custo');
{
  const C = SALA.custo;
  const T = C.pensar * 60;
  const passo = 2 * C.toque + C.andar;
  check(1 / PERMS.length <= 1 / 1000, `p1 = 1 em ${fmt(PERMS.length)}`);
  const Tid = (PERMS.length / 2) * passo;
  check(Tid >= 5 * T, `quem troca e olha o que o último diz, uma ordem nova a cada troca: ~${fmt(Tid / 3600)} h (${fmt(Tid / T)} vezes o pensar, ~${C.pensar} min)`);
  // quem vai pelo «cada vez mais parecido»: troca só se a última frase não piora
  const nota = (p) => { const z = R.vozes(em(p))[6]; return z.filter((w, i) => w === R.FRASE[i]).length; };
  const rnd = sorteio(15);
  let soma = 0;
  const N = 200;
  for (let k = 0; k < N; k++) {
    let p = ini.slice();
    let t = 0;
    while (!R.aceita(em(p)) && t < 200000) {
      const i = Math.floor(rnd() * 7);
      let j = Math.floor(rnd() * 6);
      if (j >= i) j++;
      const q = p.slice();
      [q[i], q[j]] = [q[j], q[i]];
      t++;
      if (nota(q) >= nota(p) || rnd() < 0.05) p = q;
      else t++; // (desfaz)
    }
    soma += t;
  }
  const Tg = (soma / N) * passo;
  check(Tg >= 5 * T, `quem vai pelo «cada vez mais parecido»: ~${fmt(soma / N)} trocas, ~${(Tg / 3600).toFixed(1)} h (${fmt(Tg / T)} vezes o pensar)`);
  note(`a resposta, sabendo: ${globalThis.__min} trocas, ~${fmt(globalThis.__min * passo)} s`);
}

console.log('\n6. A régua');
note(`Ficha: os ecos como peça (+ Troca) · I 3 (cai «cada eco diz a sua frase»: cada um tem uma mania, e a frase é de todos; cai «todos mudam alguma coisa»: o lugar de um deles é onde ele não tem o que mudar) · O 2 (a verga diz o quê, não como) · M 2 (mexer num muda o que todos os de depois dizem) · Inf 2 (quatro das sete manias começam escondidas) · F 3 (p1 1 em ${fmt(PERMS.length)}) · nota 12 → faixa 3 · T pensar ~${SALA.custo.pensar} min`);
console.log(fail ? '\nFALHOU' : '\nOK: Embaixo do Rio: uma ordem só dos sete ecos devolve a frase como entrou; as palavras que se juntam não se separam; ninguém fica preso.');
process.exit(fail ? 1 : 0);
