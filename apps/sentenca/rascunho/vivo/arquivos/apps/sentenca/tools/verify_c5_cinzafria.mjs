// Verifica «CINZA FRIA» (capítulo 5, s14; o fogo que já passou; docs/cap5/puzzles.md §14). Lê o bloco SALA da sala (src/scene/rooms/c5cinzafria.ts) e usa
// a MESMA regra do jogo (src/scene/cinzaRegra.js). Prova:
//   1. a planta e o lugar; 2. uma ordem só deixa as marcas que se veem; 3. as pistas são necessárias; 4. as leituras erradas não fecham;
//   5. a sorte e a força bruta; 6. o vão da folha; 7. o giz e as palavras (o achado de FOGO); 8. a ficha da régua.
// Uso: node tools/verify_c5_cinzafria.mjs
import { corre, escrita, iguais, MEIA, CINZA, CRUA, veredito } from '../src/scene/cinzaRegra.js';
import { palavraNaCasa } from '../src/scene/bocaRegra.js';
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
const { SALA, fonte } = lerSala('c5cinzafria');
console.log(`(o bloco SALA de ${fonte})`);
const NOME = { n0: 'ZERO', n1: 'UM', n2: 'DOIS', n3: 'TRÊS', n4: 'QUATRO', n5: 'CINCO' };
const diz = (s) => s.map((n) => NOME[n]).join(' ');
const h = (s) => (s < 5400 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(1)} h`);
const F = SALA.fogueiras;
const N = F.map((f) => f.nome);
const ALVO = corre(SALA, SALA.antes).marcas;
const ordens = [];
const poe = (a) => {
  if (a.length) ordens.push(a);
  for (const x of N) if (!a.includes(x)) poe([...a, x]);
};
poe([]);
const abrem = (G, alvo = ALVO, igual = iguais) => ordens.filter((s) => { const r = corre(G, s); return !r.morreu && igual(r.marcas, alvo); });

console.log('1. A planta e o lugar');
{
  const j = plantaJogo('Cinza Fria');
  const m = SALA.mundo;
  const q = SALA.caixa;
  check(!!j && j.x === m.origem[0] && j.z === m.origem[1] && j.y === SALA.planta.nivel && j.saida.join() === `R,${m.saida.z}` && j.entrada.join() === `L,${m.entrada.z}`, 'a origem, a altura, a entrada e a porta são as da planta');
  check(q.X1 - q.X0 === 16 && q.Z1 - q.Z0 === 18 && SALA.planta.teto === 9, 'a caixa é a da planta: 16 x 18 x 9 m');
  const [a, b, c, d] = SALA.patamar.rect;
  const e = SALA.patamar.escada;
  const lado = (f) => (f.achas === 3 ? 0.82 : 0.58);
  const mesas = F.map((f) => [f.p[0] - lado(f), f.p[1] - lado(f), f.p[0] + lado(f), f.p[1] + lado(f)]);
  const [tx, tz] = SALA.frase.tigela;
  const [px, pz] = SALA.pira;
  const vai = chega(q, [...mesas, [a, b, c, d], [e.x0, d, e.x1, e.zLow], [tx - 0.3, tz - 0.3, tx + 0.3, 0], [px - 0.45, pz - 0.45, px + 0.45, pz + 0.45]], [-6.6, e.zLow + 0.6]);
  check(vai([7.2, m.saida.z], 0.3) && vai([SALA.vao.x, -0.7], 0.3), 'do pé da escada chega-se à porta e ao vão');
  check(F.every((f) => [[-1, 0], [1, 0], [0, -1], [0, 1]].every(([x, z]) => vai([f.p[0] + x * (lado(f) + 0.5), f.p[1] + z * (lado(f) + 0.5)], 0.3))), 'e à volta inteira de cada fogueira (é preciso olhar as marcas de perto)');
  check(SALA.paradas.every((p) => vai(p.p, 0.3)) && [0, 1, 2, 3, 4, 5].every((k) => vai([SALA.frase.x + (2.5 - ((k % 3) * 2 + 1)) * SALA.frase.passo, -1.3], 0.3)), 'aos anéis do rastro e à frente das seis casas de giz');
  // as vigas dizem de quem é cada pedra: não se cruzam, nem passam por cima de outra fogueira
  const P = Object.fromEntries(F.map((f) => [f.nome, f.p]));
  const V = F.filter((f) => f.cai).map((f) => [f.nome, f.cai]);
  const lad = (p, a2, b2) => Math.sign((b2[0] - a2[0]) * (p[1] - a2[1]) - (b2[1] - a2[1]) * (p[0] - a2[0]));
  let cruz = 0;
  for (let i = 0; i < V.length; i++)
    for (let k = i + 1; k < V.length; k++) {
      if (new Set([...V[i], ...V[k]]).size < 4) continue;
      const [p1, p2, p3, p4] = [...V[i], ...V[k]].map((n) => P[n]);
      if (lad(p1, p3, p4) !== lad(p2, p3, p4) && lad(p3, p1, p2) !== lad(p4, p1, p2)) cruz++;
    }
  const dist = (p, a2, b2) => {
    const [vx, vz] = [b2[0] - a2[0], b2[1] - a2[1]];
    const u = Math.max(0, Math.min(1, ((p[0] - a2[0]) * vx + (p[1] - a2[1]) * vz) / (vx * vx + vz * vz)));
    return Math.hypot(p[0] - a2[0] - vx * u, p[1] - a2[1] - vz * u);
  };
  const perto = Math.min(...V.flatMap(([x, y]) => N.filter((n) => n !== x && n !== y).map((n) => dist(P[n], P[x], P[y]) - lado(F.find((f) => f.nome === n)))));
  check(!cruz && perto > 0.3, `as cinco vigas não se cruzam nem passam por cima de uma fogueira que não é delas (a mais justa, a ${perto.toFixed(2)} m)`);
  const faixa = SALA.faixas.map((x) => x.map((id) => SALA.paradas.find((p) => p.id === id).p));
  check(faixa.every(([p, r]) => p[0] === r[0] || p[1] === r[1]) && mesas.every((q2) => faixa.every(([p, r]) => q2[2] < Math.min(p[0], r[0]) - 0.45 || q2[0] > Math.max(p[0], r[0]) + 0.45 || q2[3] < Math.min(p[1], r[1]) - 0.45 || q2[1] > Math.max(p[1], r[1]) + 0.45)), 'o chão polido corre reto e não entra em nenhuma mesa');
}

console.log('2. Uma ordem só');
const R = abrem(SALA);
check(ordens.length === 1956, `há ${ordens.length} ordens sem repetir nome (de uma a seis fogueiras)`);
check(R.length === 1 && R[0].join() === SALA.antes.join(), `${R.length} deixa as marcas que se veem: ${R.map(diz).join(' | ')}`);
{
  const est = { [CRUA]: 'lenha crua', [MEIA]: 'achas pretas pela metade', [CINZA]: 'cinza inteira' };
  for (const m of ALVO) note(`${NOME[m.nome]}: ${est[m.est]}${m.pedras.length ? `, e em cima ${m.pedras.length > 1 ? 'as pedras' : 'a pedra'} de ${m.pedras.map((p) => NOME[p]).join(' e depois ')}` : ''}`);
  const tipos = new Set(ALVO.map((m) => m.est));
  check(tipos.size === 3 && ALVO.some((m) => m.pedras.length === 2), 'as três marcas aparecem, e uma pilha de duas');
  const fora = N.filter((n) => !SALA.antes.includes(n));
  check(fora.length === 1, `uma nunca ardeu (${diz(fora)}): a frase tem uma casa a mais do que nomes a escrever`);
  check(corre(SALA, escrita([...SALA.antes, null])).morreu === false && corre(SALA, escrita(['n3', null, 'n0'])).morreu, 'a casa vazia no fim não conta; no meio, a frase morre nela');
  // repetir um nome mata a frase: contar só as ordens sem repetição é justo
  check(corre(SALA, ['n3', 'n3']).morreu, 'e um nome repetido também a mata');
}

console.log('3. As pistas são necessárias');
{
  const sem = (tira) => abrem(SALA, ALVO, (a, b) => a.every((m, i) => tira(m, b[i])));
  const ig = (a, b) => a.pedras.join() === b.pedras.join();
  const nEst = sem((a, b) => ig(a, b)).length;
  const nPed = sem((a, b) => a.est === b.est).length;
  const nPilha = sem((a, b) => a.est === b.est && [...a.pedras].sort().join() === [...b.pedras].sort().join()).length;
  check(nEst > 1, `sem olhar a cinza (só onde estão as pedras): ${nEst} ordens`);
  check(nPed > 1, `sem olhar as pedras (só a cinza): ${nPed} ordens`);
  check(nPilha > 1, `sem ver qual das duas pedras da pilha está por baixo: ${nPilha} ordens`);
  const meio = sem((a, b) => ig(a, b) && (a.est === CRUA) === (b.est === CRUA)).length;
  check(meio > 1, `sem distinguir a cinza inteira das achas pretas: ${meio} ordens`);
  const cavalete = (n) => ({ fogueiras: F.map((f) => ({ ...f, achas: n })) });
  const outro = [2, 3].map((n) => abrem(cavalete(n)));
  check(outro[0].length > 1, `quem acha que todas ardem dois tempos (não conta os cavaletes): ${outro[0].length} ordens`);
  note(`(ponto fraco, dito como é: quem acha que todas ardem TRÊS tempos acha ${outro[1].length}: ${outro[1].map(diz).join(' | ')}${outro[1].some((o) => o.join() === SALA.antes.join()) ? ', que é a certa' : ''})`);
}

console.log('4. As leituras erradas não fecham');
{
  // «a pilha se lê de cima para baixo»
  const virada = ALVO.map((m) => ({ ...m, pedras: [...m.pedras].reverse() }));
  const v = abrem(SALA, virada);
  check(!v.some((s) => s.join() === SALA.antes.join()), `«a de cima caiu primeiro»: ${v.length ? diz(v[0]) : 'nenhuma'}, que a Casa recusa`);
  // «todas arderam»
  check(!R.some((s) => s.length === 6), '«todas arderam» (o hábito): nenhuma ordem de seis deixa estas marcas');
  // «a ordem dos nomes»
  for (const s of [['n0', 'n1', 'n2', 'n3', 'n4', 'n5'], ['n0', 'n1', 'n3', 'n4', 'n5'], ['n1', 'n2', 'n3', 'n4', 'n5'], ['n5', 'n4', 'n3', 'n2', 'n1', 'n0']]) {
    const r = corre(SALA, s);
    check(veredito(SALA, r, ALVO) === 'recusa', `${diz(s)}: recusa${r.morreu ? ' (a frase morre no meio)' : ''}`);
  }
  // «a pedra caiu quando o fogo de quem a segurava ACABOU»
  const tarde = (() => {
    const c = (o) => {
      const t = new Map(o.map((n, k) => [n, k]));
      const M = new Map(N.map((n) => [n, { nome: n, est: t.has(n) ? CINZA : CRUA, pedras: [] }]));
      const q = F.filter((f) => f.cai && t.has(f.nome)).map((f) => ({ f, t: t.get(f.nome) + f.achas - 0.01 })).sort((a, b) => a.t - b.t);
      for (const { f, t: em } of q) {
        const y = M.get(f.cai);
        const ini = t.get(f.cai);
        if (ini !== undefined && em < ini) return null; // (a lenha estaria tapada)
        if (ini !== undefined && !y.pedras.length && em < ini + F.find((z) => z.nome === f.cai).achas) y.est = MEIA;
        y.pedras.push(f.nome);
      }
      return N.map((n) => M.get(n));
    };
    return ordens.filter((o) => { const m = c(o); return m && iguais(m, ALVO); });
  })();
  check(tarde.length > 10, `«a corda só se parte no fim do fogo»: sobram ${tarde.length} ordens, sem como escolher; uma corrida, mesmo errada, mostra que ela se parte logo`);
}

console.log('5. A sorte e a força bruta');
let Fn = 0;
{
  const c = SALA.custo;
  const t = SALA.tempo;
  const uma = (s) => s.length * c.casa + c.rastro + c.acender + t.frase + c.luz + t.volta + corre(SALA, s).fim * t.beat + c.recusa;
  const media = ordens.reduce((a, s) => a + uma(s), 0) / ordens.length;
  note(`a solução escrita e corrida: ${Math.round(uma(SALA.antes) - c.recusa)} s; uma tentativa qualquer: ${Math.round(media)} s`);
  const p1 = 1 / ordens.length;
  check(p1 <= 1 / 1000, `quem escreve ao acaso, sem repetir nome, acerta 1 vez em ${ordens.length}`);
  const ideal = (ordens.length / 2) * media;
  check(ideal >= 5 * c.pensar, `testar uma por uma: ${h(ideal)} em média; pensar leva uns ${h(c.pensar)}`);
  // quem compara o que ficou com o que estava, fogueira por fogueira, e sobe o morro
  const ac = new Map(ordens.map((s) => [s.join(), corre(SALA, s).marcas.filter((m, i) => m.est === ALVO[i].est && m.pedras.join() === ALVO[i].pedras.join()).length]));
  const viz = (s) => {
    const o = [];
    for (let i = 0; i < s.length; i++) {
      for (let j = i + 1; j < s.length; j++) {
        const q = [...s];
        [q[i], q[j]] = [q[j], q[i]];
        o.push(q);
      }
      if (s.length > 1) o.push(s.filter((_, k) => k !== i));
      for (const x of N) if (!s.includes(x)) o.push(s.map((y, k) => (k === i ? x : y)));
    }
    for (const x of N) if (!s.includes(x)) for (let i = 0; i <= s.length; i++) o.push([...s.slice(0, i), x, ...s.slice(i)]);
    return o;
  };
  const rnd = dados(514);
  const um = (l) => l[Math.floor(rnd() * l.length)];
  const res = [];
  for (let rep = 0; rep < 1500; rep++) {
    const visto = new Set();
    let s = um(ordens);
    let n = 1;
    visto.add(s.join());
    while (ac.get(s.join()) < 6) {
      const v = viz(s).filter((q) => !visto.has(q.join()));
      const longe = !v.length || rnd() < 0.03;
      const q = longe ? um(ordens.filter((x) => !visto.has(x.join()))) : um(v);
      visto.add(q.join());
      n++;
      if (longe || ac.get(q.join()) >= ac.get(s.join())) s = q;
    }
    res.push(n);
  }
  res.sort((a, b) => a - b);
  const m = res.reduce((a, b) => a + b, 0) / res.length;
  check(m * media >= 5 * c.pensar, `quem testa e COMPARA cada fogueira com a de antes, mudando uma coisa por vez: ${Math.round(m)} tentativas em média (${h(m * media)}); a metade leva mais de ${res[750]}, e os 5% com mais sorte, ${res[75]} (${h(res[75] * media)})`);
  Fn = p1 <= 1 / 1000 && ideal >= 5 * c.pensar ? 3 : 1;
}

console.log('6. O vão da folha');
{
  const T = ordens.filter((s) => veredito(SALA, corre(SALA, s), ALVO) === 'todas');
  check(T.length === SALA.todas.length && T.every((s) => SALA.todas.some((q) => q.join() === s.join())), `as seis só ardem numa frase em ${T.length} ordens: ${T.map(diz).join(' | ')} (ao acaso, 1 em ${Math.round(ordens.length / T.length)})`);
  check(!T.some((s) => s.join() === SALA.antes.join()), 'e nenhuma é a da porta: o segredo não se acha por engano na resposta');
}

console.log('7. O giz e as palavras');
{
  const src = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url), 'utf8'));
  const lex = Array.isArray(src) ? src : src.words ?? Object.values(src).find(Array.isArray);
  const casa = readFileSync(new URL('../src/scene/rooms/c4casaPontos.ts', import.meta.url), 'utf8');
  const f = Number(/CASA_F = ([\d.]+)/.exec(casa)[1]);
  const s = Number(/CASA_S = ([\d.]+)/.exec(casa)[1]);
  const rnd = dados(58);
  let mal = 0;
  for (const w of N)
    for (let k = 0; k < 60; k++) {
      const pts = w === 'n0' ? desenharAnel(s, (0.4 + 0.2 * rnd()) * s, 0.006, rnd) : desenhar(lex.find((x) => x.id === w).g, s, f, 0.008, rnd);
      if (palavraNaCasa(pts, s, f, lex) !== w) mal++;
    }
  check(mal <= 7, `os seis nomes riscados com a mão tremida: ${360 - mal} de 360 lidos certo`);
  const Voc = vocabulario();
  const usa = ['acender', 'igual', 'antes', 'abrir', 'conf', 'todos', 'brasa', 'sentenca', ...N];
  const falta = usa.filter((w) => !Voc.get(w)?.fortes);
  check(!falta.length, `tudo o que a sala pede já foi ensinado (${usa.join(', ')}; ENTÃO é a face 5)${falta.length ? `; FALTAM ${falta.join(', ')}` : ''}`);
  check(!Voc.get('fogo')?.fortes, 'FOGO é nova: aprende-se no patamar da entrada (a palavra acende primeiro, e o fogo pega depois), antes de ser pedida na verga');
  check(SALA.verga.includes('fogo') && SALA.verga.at(-1) === 'conf' && SALA.vao.verga.at(-1) === 'conf', 'a verga pede FOGO, e as duas frases de porta acabam em CONFIRMADO');
  check(!/lancar|julgar|juiz|"casa"\]/.test(JSON.stringify(SALA)), 'nem LANÇAR, nem JULGAR: nada do capítulo 6');
}

console.log('8. A ficha da régua');
{
  const f = { I: 3, O: 3, M: 2, Inf: 2, F: Fn };
  const t = Object.values(f).reduce((a, b) => a + b, 0);
  check(t >= 13 && t <= 15 && f.M + f.Inf >= 4, `I ${f.I} · O ${f.O} · M ${f.M} · Inf ${f.Inf} · F ${f.F} = ${t}: faixa 4 (13 a 15)`);
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
