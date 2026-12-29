// Verifica «POR UM TRIZ» (capítulo 6, s2; o dado e o Peso; docs/cap6/puzzles.md §3). Lê o bloco SALA da sala (src/scene/rooms/c6porumtriz.ts) e a queda das
// pedras do próprio jogo (src/scene/trizRegra.js), e prova:
//   1. a planta; o chão (o vão é a única passagem, e cabe gente ao lado das pedras); o que se vê e se acerta de cada lado, pela geometria;
//   2. uma resposta só: a pequena no vão, a grande na placa DOIS, o Peso na UM, o NÃO na pedra da TRÊS;
//   3. a suposição a largar é necessária (se a lâmina voltasse em cima da pedra, não haveria resposta); as armadilhas; ninguém fica preso;
//   4. a sorte e a força bruta, e os arremessos impossíveis (a física do dado, dezenas de milhares de arremessos de dentro do vão);
//   5. as palavras; 6. a ficha da régua.
// Uso: node tools/verify_c6_porumtriz.mjs
import { cai, pesoEm } from '../src/scene/trizRegra.js';
import { encosta } from '../src/scene/naoRegra.js';
import { chega, dados, vocabulario } from './entao_modelo.mjs';
import { andarilho, aoAcaso, explora, lerSala6, melhor, min, mira, olhosDe, planta6 } from './nao_modelo.mjs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const S = lerSala6('c6porumtriz');
const { X0, X1, Z0, Z1 } = S.caixa;
const H = S.planta.teto;
const E = 0.07;
const cx = (l) => (l.eixo === 'x' ? [l.c - E, 0, l.de, l.c + E, l.alto, l.ate] : [l.de, 0, l.c - E, l.ate, l.alto, l.c + E]);
const L = S.laminas.find((l) => l.id === 'L');
const [P1, P2, P3] = S.placas;
const pat = S.patamar;

// ── as coisas e os sólidos numa situação ── a = { L, Q1, Q2 } (não são agora); s, b = onde estão as pedras
const LADO = { s: S.pedras.s.l, b: S.pedras.b.l };
const pedra = (q, e) => {
  const l = S.lugares[e[q]];
  const x = l.x[q === 's' ? 0 : 1];
  const y = q === 'b' && e.s === e.b ? l.y + LADO.s : l.y;
  const d = q === 's' ? LADO.s / 2 : 1;
  return [x - LADO[q] / 2, y, S.zPedra - d, x + LADO[q] / 2, y + LADO[q], S.zPedra + d];
};
const rot = (p) => {
  const [x, y, z, nx] = p.rotulo;
  return nx ? [x - 0.05, y - 0.3, z - 0.55, x + 0.05, y + 0.3, z + 0.55] : [x - 0.55, y - 0.3, z - 0.05, x + 0.55, y + 0.3, z + 0.05];
};
const D3 = P3.pedra;
const CX3 = [P3.p[0] - D3 / 2, 0, P3.p[1] - D3 / 2, P3.p[0] + D3 / 2, D3, P3.p[1] + D3 / 2];
const PLACA1 = [P1.p[0] - P1.half, 0, P1.p[1] - P1.half, P1.p[0] + P1.half, 0.07, P1.p[1] + P1.half];
const coisas = (e, a) => {
  const m = new Map(S.laminas.filter((l) => !(l.id === 'L' && a.L)).map((l) => [l.id, cx(l)]));
  for (const p of S.prateleiras) if (!a[p.id]) m.set(p.id, p.caixa);
  m.set('peso3', CX3);
  for (const p of S.placas) m.set(p.nome[1], rot(p));
  return m;
};
const degraus = Array.from({ length: pat.degraus.n }, (_, k) => {
  const dp = (pat.rect[0] - pat.degraus.xLow) / pat.degraus.n;
  return [pat.degraus.xLow + k * dp, 0, pat.rect[1], pat.degraus.xLow + (k + 1) * dp, ((k + 1) * pat.y) / pat.degraus.n, 0];
});
const FIXOS = [...S.rocha, ...S.grades, [pat.rect[0], 0, pat.rect[1], pat.rect[2], pat.y, 0], [pat.rect[0], pat.y, pat.rect[1], pat.rect[2], pat.y + 0.7, pat.rect[1] + 0.14], ...degraus];

console.log('1. A planta, o chão e a mira');
{
  const j = planta6('Por um Triz');
  check(!!j && j.x === S.mundo.origem[0] && j.z === S.mundo.origem[1] && j.y === S.planta.nivel && j.saida[0] === 'B' && j.saida[1] === S.mundo.saida.x && j.entrada[0] === 'F' && j.entrada[1] === S.mundo.entrada.x, 'a origem, a entrada e a saída são as da planta do jogo');
  check(X1 - X0 === S.planta.largura && Z1 - Z0 === S.planta.comprimento, `${S.planta.largura} × ${S.planta.comprimento} m, teto a ${H}`);
}
const baixo = (c) => c[1] < 1.6;
const pisos = (com) => [...S.rocha, ...S.grades, CX3, [pat.rect[0], 0, pat.rect[1], pat.rect[2], 2, pat.rect[3]], [pat.degraus.xLow, 0, pat.rect[1], pat.rect[0], 2, pat.rect[3]], ...S.laminas.filter((l) => l.id !== 'L').map(cx), ...com].filter(baixo).map((c) => [c[0], c[2], c[3], c[5]]);
const pe = [-4.6, -1.1];
const frente = [S.mundo.saida.x, Z0 + 0.6];
const semL = chega(S.caixa, pisos([]), pe);
{
  const comL = chega(S.caixa, pisos([cx(L)]), pe);
  check(!comL(frente) && semL(frente), 'com a lâmina, a porta não se alcança; sem ela, sim: o vão é a única passagem');
  for (const [t, com] of [['a pequena no vão', [pedra('s', { s: 'vao', b: 'p2' })]], ['a grande no vão', [pedra('b', { s: 'p2', b: 'vao' })]], ['as duas no vão', [pedra('s', { s: 'vao', b: 'vao' }), pedra('b', { s: 'vao', b: 'vao' })]]]) check(chega(S.caixa, pisos(com), pe)(frente), `com ${t}, ainda se passa ao lado dela`);
  check(['s', 'b'].every((q) => { const c = pedra(q, { s: q === 's' ? 'vao' : 'p2', b: q === 'b' ? 'vao' : 'p2' }); const l = cx(L); return c[2] < l[2] && c[5] > l[5]; }), 'e a pedra no vão atravessa a lâmina de lado a lado: ela não pode voltar');
  check(comL([P1.p[0], P1.p[1]]) && comL([P3.p[0] + P3.half + 0.5, P3.p[1]]), 'as placas UM e TRÊS ficam do lado da entrada');
  check(!semL([P2.p[0], P2.p[1]]), 'à placa DOIS ninguém chega: só a calha');
}
// as três regiões: o sul (a entrada), o norte (a porta) e dentro do vão, em cima da lâmina
const Lz = L.c;
const fechado = chega(S.caixa, pisos([cx(L)]), pe);
const OLHOS = {
  S: olhosDe([X0, -9, X1, 0], (x, z) => fechado([x, z])).concat([[1, pat.y + 1.6, -1.2]]),
  N: olhosDe([X0, Z0, X1, -10.4], (x, z) => semL([x, z]) && !fechado([x, z]) && z < Lz - E - 0.3),
  V: olhosDe([S.vao.x[0], Lz - E - 0.62, S.vao.x[1], Lz + E + 0.62], (x, z) => semL([x, z]), () => 0, 0.3),
};
const memo = new Map();
const vis = (r, e, a) => {
  const k = `${r}|${a.L},${a.Q1},${a.Q2}|${e.s},${e.b}`;
  if (!memo.has(k)) {
    const m = coisas(e, a);
    const sol = [...FIXOS, pedra('s', e), pedra('b', e)];
    memo.set(k, [...m.keys()].filter((id) => !/^C/.test(id) && mira(OLHOS[r], id, m, sol, 24)));
  }
  return memo.get(k);
};
{
  const e = { s: 'Q1', b: 'Q2' };
  const n = {};
  note(`do sul, com tudo no lugar, o NÃO alcança: ${vis('S', e, n).join(', ')}`);
  note(`do norte (a lâmina aberta): ${vis('N', e, { L: 1 }).join(', ')}; de dentro do vão: ${vis('V', e, { L: 1 }).join(', ')}`);
  check(['L', 'Q1', 'Q2', 'peso3', 'n1', 'n2', 'n3'].every((x) => vis('S', e, n).includes(x)), 'tudo o que a resposta pede se acerta do lado da entrada');
  // a placa UM (o dado de Peso anda pouco: 1,4 m no plano; põe-se à mão até 3,2 m)
  const m = coisas(e, { L: 1 });
  m.set('p1', PLACA1);
  const p1 = (r) => mira(OLHOS[r], 'p1', m, FIXOS, 4);
  check(!!p1('S') && !p1('N') && !p1('V'), 'na placa UM só se põe o Peso do lado da entrada');
}

console.log('2. Uma resposta só');
const K = S.custo;
const jogo = ({ espera = true, extra = null } = {}) => {
  const negado = (o) => o.d === '_eco';
  const risc = (o, x) => o.d === `6:${x}` || (o.e === `6:${x}` && !negado(o));
  const p1 = (o) => (o.d === '2:p1' || (o.e === '2:p1' && !negado(o))) && !risc(o, 'n1');
  const assenta = (o) => {
    let q = { ...o };
    for (let i = 0; i < 20; i++) {
      const k = JSON.stringify(q);
      const cheio = (espera && (q.s === 'vao' || q.b === 'vao')) || q.p === 'V';
      q.L = risc(q, 'L') || (q.L && cheio) ? 1 : 0;
      // (a prateleira espera quem a atravessa, e a queda não para no meio: riscada, a pedra passa)
      const n = cai(q, { Q1: risc(q, 'Q1'), Q2: risc(q, 'Q2'), L: !!q.L && q.p !== 'V' }, p1(q) ? 'topo' : 'p2');
      q.s = n.s;
      q.b = n.b;
      if (JSON.stringify(q) === k) break;
    }
    return q;
  };
  const abre = (o) => ({ L: o.L, Q1: risc(o, 'Q1') ? 1 : 0, Q2: risc(o, 'Q2') ? 1 : 0 });
  return {
    comeco: assenta({ s: 'Q1', b: 'Q2', p: 'S', d: '-', e: '-', L: 0 }),
    chave: (o) => `${o.s},${o.b},${o.p},${o.d},${o.e},${o.L}`,
    risc,
    p1,
    ganha: (o) => o.p === 'N' && p1(o) && pesoEm(o, 'p2') >= 2 && !risc(o, 'n2') && risc(o, 'peso3') && !risc(o, 'n3'),
    acoes(o) {
      const A = [];
      const p = (n, c, q) => A.push([n, c, assenta({ ...o, ...q })]);
      if (o.d === '-') {
        const v = vis(o.p, o, abre(o));
        for (const x of v) if (!risc(o, x)) p(`NÃO em ${x}`, K.arremesso, { d: `6:${x}` });
        if (extra) for (const x of extra) if (o.p === 'V' && !v.includes(x)) p(`NÃO em ${x}`, K.arremesso, { d: `6:${x}` });
        if (o.p === 'S') p('Peso em UM', K.arremesso, { d: '2:p1' });
        if (extra?.includes('p1') && o.p === 'V') p('Peso em UM', K.arremesso, { d: '2:p1' });
        if (o.e !== '-' && (o.e === '6:L' || o.p === 'S')) p('NÃO no eco', K.arremesso, { d: '_eco' });
      } else {
        p('recolher', K.recolher, { d: '-' });
        p('recolher com o DE NOVO', K.eco, { d: '-', e: o.d === '_eco' ? '6:nada' : o.d });
      }
      if (o.L && o.p !== 'V') p('entrar no vão', K.andar, { p: 'V' });
      if (o.p === 'V') {
        p('sair para o sul', K.andar, { p: 'S' });
        p('sair para o norte', K.andar, { p: 'N' });
      }
      if (o.p === 'N') A.push(['tentar', K.tentar, null]);
      return A;
    },
  };
};
const J = jogo();
const N = explora(J);
const M = melhor(N);
check(!!M, `${N.length} situações; a porta abre em ${M?.plano.length} gestos, ${M?.t} s`);
note(M.plano.join(' → '));
{
  const f = N.filter((n) => J.ganha(n.o)).map((n) => n.o);
  const cfg = new Set(f.map((o) => `${o.s},${o.b}`));
  check(cfg.size === 1 && cfg.has('vao,p2'), `em todas as ${f.length} situações em que ela abre, a pequena está no vão e a grande na placa DOIS`);
  check(f.every((o) => [o.d, o.e].sort().join() === '2:p1,6:peso3'), 'e as duas mãos são sempre as mesmas: o Peso na UM e o NÃO na pedra da TRÊS (um pelo dado, o outro pelo eco)');
  const volta = new Set([-1]);
  for (let muda = true; muda; ) {
    muda = false;
    N.forEach((n, i) => !volta.has(i) && n.A.some(([, , v]) => volta.has(v)) && (volta.add(i), (muda = true)));
  }
  const semRec = new Set([-1]);
  for (let muda = true; muda; ) {
    muda = false;
    N.forEach((n, i) => !semRec.has(i) && n.A.some(([nome, , v]) => nome !== 'tentar' || v === -1 ? semRec.has(v) : false) && (semRec.add(i), (muda = true)));
  }
  check(N.every((_, i) => volta.has(i)), `ninguém fica preso: de ${N.length - semRec.size} situações em que uma pedra já foi para o lugar errado (${Math.round((100 * (N.length - semRec.size)) / N.length)}%), ainda se passa o vão e se tenta a porta, e a recusa recomeça a sala`);
}

console.log('3. A suposição a largar é necessária');
const sem = (f, base = N) => melhor(base.map((n) => ({ ...n, A: n.A.filter((a) => f(a[0], n.o)) })));
{
  check(!melhor(explora(jogo({ espera: false }))), 'se a lâmina voltasse a ser com a pedra dentro (o hábito: «recolhido o dado, tudo volta»), não haveria resposta');
  check(!sem((n) => n !== 'recolher com o DE NOVO'), 'sem o eco, também não');
  check(!sem((n) => n !== 'NÃO em L'), 'sem riscar a lâmina, também não');
  check(!sem((n) => n !== 'NÃO em Q1') && !sem((n) => n !== 'NÃO em Q2'), 'nem sem riscar cada uma das duas prateleiras');
  check(!sem((n, o) => !(n === 'Peso em UM' && o.s === 'Q1')), 'nem sem pôr o Peso na UM ANTES de soltar a pequena: a placa serve duas vezes');
  // as ordens tentadoras
  const faz = (gestos) => {
    let i = 0;
    for (const g of gestos) {
      const a = N[i].A.find(([n]) => n === g);
      if (!a) return null;
      i = a[2];
    }
    return N[i].o;
  };
  const a = faz(['NÃO em Q1']);
  check(a?.s === 'p2', 'riscar a prateleira sem peso na UM: a pequena vai para a DOIS, e não a afunda');
  const b = faz(['Peso em UM', 'recolher com o DE NOVO', 'NÃO em Q2', 'recolher', 'NÃO em Q1']);
  check(b?.s === 'topo' && b?.b === 'topo', 'soltar as duas com o peso na UM: as duas vão para cima da lâmina, e a DOIS fica sem peso');
  for (const x of [['p1'], ['peso3']]) {
    const m = melhor(explora(jogo({ extra: x })));
    note(`se de dentro do vão se alcançasse ${x[0] === 'p1' ? 'a placa UM' : 'a pedra da TRÊS'}, haveria uma resposta de ${m.plano.length} gestos: por isso a parede em volta delas`);
  }
}

console.log('4. A sorte e a força bruta');
let F = 3;
{
  const p = aoAcaso(N, M.plano.length);
  check(p < 1e-3, `um plano ao acaso de ${M.plano.length} gestos acerta 1 vez em ${Math.round(1 / p).toLocaleString('pt-BR')} (a régua: no máximo 1 em 1000)`);
  const T = andarilho(N);
  F = T >= 5 * K.pensar ? 3 : T >= 3 * K.pensar ? 2 : 1;
  check(T >= 5 * K.pensar, `quem faz qualquer gesto ao acaso: ${min(T)} em média; pensar, ~${min(K.pensar)}`);
  const util = (n) => !/NÃO em (d\d|n\d)|no eco/.test(n);
  const T1 = andarilho(N, (n, o) => (!util(n) ? 0 : n === 'tentar' ? (J.p1(o) + (o.b === 'p2') + J.risc(o, 'peso3') >= 2 ? 1 : 0.05) : 1));
  check(T1 >= 5 * K.pensar, `quem só mexe no que importa, e só tenta a porta com duas placas certas: ${min(T1)}`);
  const T2 = andarilho(N, (n, o) => (!util(n) ? 0 : n === 'tentar' ? (J.p1(o) && o.b === 'p2' && J.risc(o, 'peso3') ? 1 : o.b !== 'Q2' && o.b !== 'p2' ? 0.5 : 0.02) : 1));
  check(T2 >= 5 * K.pensar, `quem lê a porta e sabe quando ela está certa, mas mexe nas pedras ao acaso: ${min(T2)}`);
}
{
  // OS ARREMESSOS DE MESTRE: de dentro do vão (com a lâmina aberta) e do norte, por cima de tudo ou batendo nas paredes, o NÃO chega à pedra da TRÊS ou às
  // plaquinhas da alcova? A física do dado é a do motor (engine/die.ts, a face 6 de PHYS), com as caixas da sala
  const [v, up, g, res, fr, R] = [15, 0.03, 6, 0.35, 4, 0.22];
  const r = dados(62);
  const e = { s: 'vao', b: 'p2' };
  const cs = [...coisas(e, { L: 1 })];
  const alvo = cs.filter(([id]) => !/^C/.test(id));
  const boxes = [...FIXOS, ...cs.map(([, c]) => c), pedra('b', e)];
  const n = 24000;
  const deu = {};
  for (let k = 0; k < n; k++) {
    const os = k % 3 ? OLHOS.V : OLHOS.N;
    const o = os[Math.floor(r() * os.length)];
    const [y, t] = [r() * Math.PI * 2, Math.asin(r() * 1.6 - 0.6)];
    const p = [o[0], o[1] - 0.2, o[2]];
    const w = [Math.sin(y) * Math.cos(t) * v, Math.sin(t) * v + up * v, Math.cos(y) * Math.cos(t) * v];
    const dt = 1 / 60;
    for (let s = 0; s < 60 * 6; s++) {
      const q = [0, 1, 2].map((i) => p[i] + w[i] * dt);
      const id = alvo.find(([, c]) => encosta(c, p, q, R + 0.05) !== null)?.[0];
      if (id) {
        deu[id] = (deu[id] ?? 0) + 1;
        break;
      }
      w[1] -= g * dt;
      let chao = false;
      for (let i = 0; i < 3; i++) p[i] += w[i] * dt;
      for (const [i, lo, hi] of [[0, X0 + R, X1 - R], [1, R, H - R], [2, Z0 + R, Z1 - R]]) {
        if (p[i] < lo) (p[i] = lo), w[i] < 0 && (w[i] *= -res), i === 1 && (chao = true);
        else if (p[i] > hi) (p[i] = hi), w[i] > 0 && (w[i] *= -res);
      }
      for (const c of boxes) {
        const d = [0, 1, 2].map((i) => p[i] - Math.min(Math.max(p[i], c[i]), c[i + 3]));
        const m = Math.hypot(...d);
        if (m >= R) continue;
        let nn;
        let pen;
        if (m > 1e-5) (nn = d.map((x) => x / m)), (pen = R - m);
        else {
          const f = [0, 1, 2].flatMap((i) => [[p[i] - c[i], i, -1], [c[i + 3] - p[i], i, 1]]).sort((a, b) => a[0] - b[0])[0];
          (nn = [0, 0, 0]), (nn[f[1]] = f[2]), (pen = f[0] + R);
        }
        for (let i = 0; i < 3; i++) p[i] += nn[i] * pen;
        const vn = w[0] * nn[0] + w[1] * nn[1] + w[2] * nn[2];
        if (vn < 0) for (let i = 0; i < 3; i++) w[i] -= (1 + res) * vn * nn[i];
        if (nn[1] > 0.7) chao = true;
      }
      if (chao) (w[0] *= Math.exp(-fr * dt)), (w[2] *= Math.exp(-fr * dt));
      if (Math.hypot(...w) < 0.45) break;
    }
  }
  check(!deu.peso3, `${n} arremessos sorteados de dentro do vão e do norte, com a física do dado: nenhum chega à pedra da TRÊS (${Object.entries(deu).map(([k, x]) => `${k} ${x}`).join(', ')})`);
}

console.log('5. As palavras');
{
  const V = vocabulario();
  const pede = [...new Set([...S.porta.flat(), ...S.placas.flatMap((p) => p.nome), ...S.prateleiras.flatMap((p) => p.palavras)])];
  const CAP5 = ['acima', 'abaixo']; // (a máquina de «Água Parada» e «Parapeito», no capítulo 5)
  const mal = pede.filter((x) => !CAP5.includes(x) && (!V.get(x) || V.get(x).vezes < 2 || !V.get(x).fortes));
  check(!mal.length, `a porta e a máquina só pedem palavras já ensinadas: ${pede.join(', ')}${mal.length ? `; FALTAM ${mal}` : ''}`);
  const dura = S.laminas.flatMap((l) => l.palavras);
  check(!dura.some((x) => ['nao', 'voce', 'casa', 'lancar', 'denovo', 'pergunta'].includes(x)), 'nenhuma lâmina traz uma palavra da acusação');
  check(S.porta.every((f) => f.at(-1) === 'conf') && S.laminas.filter((l) => l.palavras.at(-1) === 'conf').length === 2, 'as três frases da porta e duas lâminas são CONFIRMADAS: é aqui que o quicar aparece');
}

console.log('6. A ficha da régua');
{
  const f = { I: 3, O: 3, M: 3, Inf: 2, F };
  const t = Object.values(f).reduce((a, b) => a + b, 0);
  check(t >= 13 && t <= 15, `I ${f.I} · O ${f.O} · M ${f.M} · Inf ${f.Inf} · F ${f.F} = ${t}: faixa 4 (13 a 15)`);
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
