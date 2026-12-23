// Verifica «BOCA SECA» (capítulo 5, s7; as pedras são as frases, só língua; docs/cap5/puzzles.md §7). Lê o bloco SALA da sala
// (src/scene/rooms/c5bocaseca.ts) e usa a MESMA regra do jogo (src/scene/bocaRegra.js). Prova:
//   1. a planta e o lugar; 2. um só caminho da luz abre a porta; 3. toda palavra talhada é necessária; 4. as leituras erradas não têm resposta;
//   5. a sorte e a força bruta; 6. o giz se lê; 7. as palavras (o achado de IR); 8. a ficha da régua.
// Uso: node tools/verify_c5_bocaseca.mjs
import { abre, corre, palavraNaCasa, passo } from '../src/scene/bocaRegra.js';
import { desenharAnel } from '../src/scene/nofundoConta.js';
import { desenhar } from '../src/scene/gizPontos.js';
import { chega, dados, lerSala, plantaJogo, vocabulario } from './entao_modelo.mjs';
import { readFileSync } from 'node:fs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const { SALA, fonte } = lerSala('c5bocaseca');
console.log(`(o bloco SALA de ${fonte})`);
const NOME = { n0: 'ZERO', n1: 'UM', n2: 'DOIS', n3: 'TRÊS', n4: 'QUATRO', n5: 'CINCO', antes: 'ANTES', depois: 'DEPOIS', porta: 'PORTA' };
const h = (s) => (s < 5400 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(1)} h`);
const ORDEM = SALA.pedras.map((p) => p.nome);
const TALHADO = Object.fromEntries(SALA.pedras.map((p) => [p.nome, [p.a, p.b]]));
const LUGARES = [...ORDEM, 'antes', 'depois', 'porta'];

// Todas as HISTÓRIAS (o que se vê: que pedra é lida, qual sobe, aonde a luz vai) de tudo o que se pode escrever nas casas. `o.passo` = outra leitura
// da regra; `o.todas` = todas as pedras têm de ser lidas. Uma pedra lida duas vezes morre: o que ela manda pegar já subiu.
function historias(talhado, conta, o = {}) {
  const P = o.passo ?? passo;
  const out = { n: 0, porta: {}, certas: [], modos: 0, acaso: 0, passos: 0 };
  const anda = (em, resta, lidas, hist, p) => {
    const [a, b] = talhado[em];
    const vistos = new Map(); // (o que se vê → quantos jeitos de escrever)
    for (const x of a ? [a] : ORDEM)
      for (const y of b ? [b] : LUGARES) {
        const r = P(ORDEM, resta, em, x, y);
        const k = r.pega && r.vai && !lidas.has(r.vai) ? `${r.pega}>${r.vai}` : null;
        if (k) vistos.set(k, (vistos.get(k) ?? 0) + 1);
      }
    if (!vistos.size) return void out.n++;
    const tot = [...vistos.values()].reduce((s, v) => s + v, 0);
    for (const [k, jeitos] of vistos) {
      const [pega, vai] = k.split('>');
      const r2 = new Set(resta);
      r2.delete(pega);
      const h2 = [...hist, [em, pega, vai, jeitos]];
      const q = (p * jeitos) / tot;
      if (vai !== 'porta') {
        anda(vai, r2, new Set([...lidas, vai]), h2, q);
        continue;
      }
      out.n++;
      const n = ORDEM.length - r2.size;
      out.porta[n] = (out.porta[n] ?? 0) + 1;
      if (n === conta && (!o.todas || h2.length === ORDEM.length)) {
        out.certas.push(h2);
        out.acaso += q;
      }
    }
  };
  anda(SALA.partida, new Set(ORDEM), new Set([SALA.partida]), [], 1);
  return out;
}

console.log('1. A planta e o lugar');
{
  const j = plantaJogo('Boca Seca');
  const m = SALA.mundo;
  check(!!j && j.x === m.origem[0] && j.z === m.origem[1] && j.y === SALA.planta.nivel && j.saida.join() === `R,${m.saida.z}` && j.entrada.join() === `B,${m.entrada.x}`, 'a origem, a altura, a entrada e a porta são as da planta aprovada (s7)');
  const q = SALA.caixa;
  check(q.X1 - q.X0 === 16 && q.Z1 - q.Z0 === 18 && SALA.planta.teto === 8, 'a caixa é a da planta: 16 x 18 x 8 m');
  const L = SALA.laje;
  const zs = SALA.pedras.map((p) => p.z);
  check(zs.every((z, i) => !i || z - zs[i - 1] >= L.w + 0.2), 'as pedras não se tocam na fila, e estão na ordem da parede');
  check(zs[0] - L.w / 2 > m.saida.z + 1.3 && zs[5] + L.w / 2 < q.Z1 - 0.5, 'a fila começa à direita da porta e cabe na parede');
  check(L.y1 + L.sobe < SALA.planta.teto && L.y0 + L.sobe > SALA.trilho.y + 0.4, 'a pedra que sobe fica inteira à vista, acima do trilho e abaixo do teto');
  check(L.linha1 <= 2.35 && L.linha2 >= 0.95, `as casas de giz ficam a ${L.linha2} e ${L.linha1} m do chão: riscam-se em pé`);
  check(SALA.trilho.lamparina - 0.2 > L.nome + 0.4, 'a lamparina parada não tapa o nome da pedra');
  const [a, b, c, d] = SALA.patamar.rect;
  const e = SALA.patamar.escada;
  const vai = chega(q, [[a, b, c, d], [e.x0, d, e.x1, e.zLow], [7.5, -14.1, 8, -0.9]], [-1.8, e.zLow + 0.5]);
  check(vai([7.3, m.saida.z], 0.2) && SALA.pedras.every((p) => vai([6.6, p.z], 0.2)), 'do pé da escada chega-se à porta e à frente das seis pedras');
  check(SALA.patamar.y / e.n <= 0.3, 'os degraus sobem-se andando');
  const ac = SALA.achado;
  const olho = [ac.x + 0.9, 2 + 1.6, -16.4];
  const ds = ac.placas.map((p) => Math.hypot(p.z - olho[2], ac.x - olho[0]));
  check(ds[0] > 4 && ds.every((x, i) => !i || x > ds[i - 1] + 3), `no achado, as placas se afastam de quem lê: ${ds.map((x) => x.toFixed(1)).join(', ')} m`);
  const ang = ac.placas.map((p, i) => {
    const y = ac.y0 + (p.z - ac.z0) * ac.sobe - 1.05;
    return [y - 0.35, y + 0.35].map((v) => Math.atan2(v - olho[1], ds[i]));
  });
  check(ang.every((x, i) => !i || x[0] > ang[i - 1][1] - 0.012), 'e uma não tapa o número da outra');
}

console.log('2. Um só caminho');
const R = historias(TALHADO, SALA.conta);
const S0 = R.certas[0] ?? [];
check(R.certas.length === 1, `de ${R.n} histórias diferentes que se podem escrever, ${R.certas.length} abre a porta`);
for (const [em, pega, vai] of S0) note(`a pedra ${NOME[em]} pega ${NOME[pega]}${pega === em ? ' (ela mesma)' : ''} e manda para ${NOME[vai]}`);
{
  const r = corre(ORDEM, { ...TALHADO, ...SALA.solucao }, SALA.partida);
  check(abre(r, SALA.conta) && r.passos.length === S0.length && r.passos.every((p, i) => p.em === S0[i][0] && p.pega === S0[i][1] && p.vai === S0[i][2]), 'a solução escrita no bloco SALA é essa, com a regra do jogo');
  check(Object.entries(SALA.solucao).every(([n, [a, b]]) => (!TALHADO[n][0] || TALHADO[n][0] === a) && (!TALHADO[n][1] || TALHADO[n][1] === b)), 'e respeita o que está talhado');
  const vazia = corre(ORDEM, TALHADO, SALA.partida);
  check(!vazia.chegou && vazia.subiram === 0, 'com as casas vazias a luz morre na primeira pedra');
  const lidas = new Set(S0.map((x) => x[0]));
  const nunca = S0.filter((x) => !lidas.has(x[1]));
  const si = S0.filter((x) => x[0] === x[1]);
  const pos = (n) => ORDEM.indexOf(n);
  const pulo = S0.filter((x) => ['antes', 'depois'].includes({ ...TALHADO, ...SALA.solucao }[x[0]][1]) && x[2] !== 'porta' && Math.abs(pos(x[0]) - pos(x[2])) > 1);
  check(nunca.length === 1 && si.length === 1 && pulo.length >= 1, `a solução pede os três passos que uma frase sozinha não mostra: apagar uma frase que nunca será lida (${nunca.map((x) => NOME[x[1]])}), uma pedra que pega a si mesma (${si.map((x) => NOME[x[0]])}), e um DEPOIS que passa por cima do lugar de uma pedra que já subiu (na ${pulo.map((x) => NOME[x[0]])})`);
}

console.log('3. O talhado é necessário');
for (const p of SALA.pedras)
  for (const [k, q] of [[0, 'a'], [1, 'b']]) {
    if (!p[q]) continue;
    const T2 = { ...TALHADO, [p.nome]: TALHADO[p.nome].map((x, i) => (i === k ? null : x)) };
    const n = historias(T2, SALA.conta).certas.length;
    check(n > 1, `sem ${NOME[p[q]]} na pedra ${NOME[p.nome]}, há ${n} respostas`);
  }
{
  const ini = Object.fromEntries(ORDEM.map((o) => [o, 0]));
  const guarda = SALA.partida;
  for (const o of ORDEM) {
    SALA.partida = o;
    ini[o] = historias(TALHADO, SALA.conta).certas.length;
  }
  SALA.partida = guarda;
  note(`(se a lamparina partisse de outra pedra: ${ORDEM.map((o) => `${NOME[o]} ${ini[o]}`).join(', ')})`);
  note(`(se a verga contasse outro número: ${[1, 2, 3, 4, 5, 6].map((n) => `${n}: ${historias(TALHADO, n).certas.length}`).join(', ')})`);
}

let sozinhas = 0;
console.log('4. As leituras erradas não abrem');
{
  const outra = (f) => (ordem, resta, em, a, b) => f(passo(ordem, resta, em, a, b), ordem, resta, em, a, b);
  const semSi = outra((r, _o, _r, em, a) => (a === em ? { pega: null, vai: null } : r));
  check(historias(TALHADO, SALA.conta, { passo: semSi }).certas.length === 0, '«uma pedra não pode pegar a si mesma»: nenhuma resposta');
  const lado = (ordem, fica, em, d) => {
    const i = ordem.indexOf(em) + d;
    return i < 0 ? 'porta' : fica.has(ordem[i]) ? ordem[i] : null;
  };
  const fixa = outra((r, ordem, resta, em, a, b) => {
    if (!r.pega || !['antes', 'depois'].includes(b)) return r;
    const fica = new Set(resta);
    fica.delete(a);
    return { pega: r.pega, vai: lado(ordem, fica, em, b === 'antes' ? -1 : 1) };
  });
  check(historias(TALHADO, SALA.conta, { passo: fixa }).certas.length === 0, '«DEPOIS é o lugar do lado, vazio ou não»: nenhuma resposta');
  const conta = outra((r, _o, resta, em, a, b) => {
    if (!r.pega || !['antes', 'depois'].includes(b)) return r;
    const n = `n${Number(em[1]) + (b === 'antes' ? -1 : 1)}`;
    return { pega: r.pega, vai: resta.has(n) && n !== a ? n : null };
  });
  check(historias(TALHADO, SALA.conta, { passo: conta }).certas.length === 0, '«DEPOIS é o número seguinte, pela conta e não pela fila»: nenhuma resposta');
  check(historias(TALHADO, 6).certas.length === 0 && historias(TALHADO, SALA.conta, { todas: true }).certas.length === 0, '«todas as pedras têm de ser lidas» (ou erguidas): nenhuma resposta');
  // cada frase sozinha: a fila inteira de pé, sem descontar o que já subiu
  let sozinha = 0;
  const anda = (em, lidas, pegas) => {
    const [a, b] = TALHADO[em];
    for (const x of a ? [a] : ORDEM)
      for (const y of b ? [b] : LUGARES) {
        const i = ORDEM.indexOf(em);
        const v = y === 'antes' ? (ORDEM[i - 1] ?? 'porta') : y === 'depois' ? ORDEM[i + 1] : y;
        if (!v || lidas.has(v) || pegas.has(x)) continue;
        const p2 = new Set([...pegas, x]);
        if (v === 'porta') {
          if (p2.size !== SALA.conta) continue;
          sozinha++;
        } else anda(v, new Set([...lidas, v]), p2);
      }
  };
  anda(SALA.partida, new Set([SALA.partida]), new Set());
  sozinhas = sozinha;
  check(sozinha > 20, `«cada frase vale sozinha» (a fila fica inteira): dá ${sozinha} respostas, e a Casa recusa todas menos uma`);
}

console.log('5. A sorte e a força bruta');
let F = 0;
{
  const c = SALA.custo;
  const t = SALA.tempo;
  // uma tentativa: escrever as casas que mudam (a recusa apaga tudo: sete casas), a corrida da luz, a recusa e a volta
  const giz = Object.entries(SALA.solucao).reduce((s, [n, f]) => s + f.filter((_, k) => !TALHADO[n][k]).length, 0);
  const zPorta = SALA.mundo.saida.z;
  const z = (n) => (n === 'porta' ? zPorta : SALA.pedras.find((p) => p.nome === n).z);
  const luz = S0.reduce((s, [em, , vai]) => s + 6 * t.palavra + t.cumpre + Math.abs(z(em) - z(vai)) / t.vel, 0);
  const certo = giz * c.giz + c.tentar + luz + t.ergue + 1.8;
  const meia = 4 * c.giz + c.tentar + luz * 0.6 + c.recusa + c.volta;
  const raso = 6 ** 3 * 9 ** 4; // (quem não sabe o que serve em cada casa: as seis pedras e os nove lugares, nas sete casas que contam; e PORTA também se diz ANTES)
  note(`a solução riscada: ${giz} casas, a luz anda ${luz.toFixed(0)} s, ${h(certo)} ao todo`);
  const p1 = R.acaso;
  check(p1 <= 1 / 1000, `quem conhece a regra inteira e escreve ao acaso só o que não apaga a luz acerta 1 vez em ${Math.round(1 / p1)}`);
  note(`quem só escreve ao acaso nas casas: 1 em mais de ${(raso / 2).toLocaleString('pt-BR')}`);
  const pensar = c.pensar;
  const ideal = (R.n / 2) * meia;
  check(ideal >= 5 * pensar, `quem testa uma por uma, sem repetir nenhuma das ${R.n}, leva ${h(ideal)} em média; pensar leva uns ${h(pensar)}`);
  const cinco = Object.values(R.porta).reduce((a, b) => a + b, 0);
  note(`(chegar à porta: ${cinco} das ${R.n} chegam; com quantas pedras: ${Object.entries(R.porta).map(([k, v]) => `${k}: ${v}`).join(', ')})`);
  // quem pensa pela metade: faz a conta das cinco, mas lê cada frase com a fila inteira de pé, e testa uma por uma as respostas que lhe parecem certas
  check((sozinhas / 2) * meia >= 3 * pensar, `quem pensa pela metade (as ${sozinhas} que fecham se cada frase vale sozinha, testadas uma por uma) leva ${h((sozinhas / 2) * meia)}`);
  F = p1 <= 1 / 1000 && ideal >= 5 * pensar ? 3 : p1 <= 1 / 100 ? 2 : 1;
}

console.log('6. O giz');
{
  const src = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url), 'utf8'));
  const lex = Array.isArray(src) ? src : src.words ?? Object.values(src).find(Array.isArray);
  const g = (id) => lex.find((w) => w.id === id).g;
  const rnd = dados(57);
  const casa = readFileSync(new URL('../src/scene/rooms/c4casaPontos.ts', import.meta.url), 'utf8');
  const f = Number(/CASA_F = ([\d.]+)/.exec(casa)[1]);
  const s = Number(/CASA_S = ([\d.]+)/.exec(casa)[1]);
  let mal = 0;
  let n = 0;
  for (const w of LUGARES)
    for (let k = 0; k < 60; k++) {
      const pts = w === 'n0' ? desenharAnel(s, (0.4 + 0.2 * rnd()) * s, 0.006, rnd) : desenhar(g(w), s, f, 0.008, rnd);
      n++;
      if (palavraNaCasa(pts, s, f, lex) !== w) mal++;
    }
  check(mal <= n * 0.02, `as nove palavras que cabem nas casas, riscadas com a mão tremida: ${n - mal} de ${n} lidas certo (o ZERO é uma volta em torno do meio)`);
}

console.log('7. As palavras');
{
  const Voc = vocabulario();
  const usa = ['pegar', 'pedra', 'porta', 'igual', 'conf', 'antes', 'depois', ...ORDEM];
  const mal = usa.filter((w) => !Voc.get(w)?.fortes);
  check(!mal.length, `tudo o que a sala diz já foi ensinado (${usa.join(', ')}; ENTÃO é a face 5)${mal.length ? `; FALTAM ${mal.join(', ')}` : ''}`);
  check(!Voc.get('ir'), 'IR é nova: aprende-se aqui, pelo efeito (a luz se afasta de quem escreveu até a placa com aquele número)');
  check(Object.keys(SALA.solucao).filter((n) => !TALHADO[n][1]).length >= 3, 'e ninguém sai sem ela: a solução pede completar IR em quatro pedras');
  const t = JSON.stringify(SALA).toLowerCase();
  check(!/ouvir|lancar|forte|trilho"\s*\]/.test(t), 'nem OUVIR (o título dos autos), nem LANÇAR, nem FORTE nas frases');
}

console.log('8. A ficha da régua');
{
  const f = { I: 3, O: 2, M: 1, Inf: 2, F };
  const t = Object.values(f).reduce((a, b) => a + b, 0);
  check(t >= 10 && t <= 12, `I ${f.I} · O ${f.O} · M ${f.M} · Inf ${f.Inf} · F ${f.F} = ${t}: faixa 3 (10 a 12)`);
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
