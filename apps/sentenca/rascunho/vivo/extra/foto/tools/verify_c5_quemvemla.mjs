// Verifica «QUEM VEM LÁ» (capítulo 5, s11; a gente que anda; docs/cap5/puzzles.md §11). Lê o bloco SALA da sala (src/scene/rooms/c5quemvemla.ts) e usa as MESMAS
// regras do jogo: a das pedras e da gente (src/scene/casacheiaRegra.js) e o passo da luz (src/scene/entaoRegra.js). O que a luz faz só depende de QUAIS trechos o
// dado ligou: percorrem-se todas as 96 maneiras de pôr as palavras e, em cada uma, todos os conjuntos de trechos que contam (um rastro, ou dois com o eco do dado).
// Prova: 1. a planta e o chão; 2. uma resposta só; 3. o que é necessário; 4. os atalhos do hábito; 5. a sorte e a força bruta; 6. as palavras; 7. a ficha.
// Uso: node tools/verify_c5_quemvemla.mjs
import { MAX_RASTRO, VEL, acontece, chega as chegaEm, empurrao, mesmaChegada } from '../src/scene/entaoRegra.js';
import { PASSO, chegam, comeca, le, metros, todos } from '../src/scene/casacheiaRegra.js';
import { alcance } from './troca_modelo.mjs';
import { chega, confereChao, dados, lerSala, plantaJogo, salaDe, vocabulario } from './entao_modelo.mjs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const { SALA, fonte } = lerSala('c5quemvemla');
console.log(`(o bloco SALA de ${fonte})`);
const h = (s) => (s < 5400 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(1)} h`);
const pt = (n) => n.toLocaleString('pt-BR');
const S = salaDe(SALA);
const LUG = SALA.lugares;
const IDS = Object.keys(LUG);
const LIVRES = IDS.filter((l) => !LUG[l].fixa);
const ONDE = Object.fromEntries(IDS.map((l) => [l, LUG[l].p]));
const DE_NOME = Object.fromEntries(IDS.map((l) => [LUG[l].nome, l]));
const DA_PARADA = Object.fromEntries(IDS.filter((l) => LUG[l].luz).map((l) => [LUG[l].luz, l]));
const PORTA = '0';
const emPedras = (diz) => Object.fromEntries(IDS.map((l) => [l, [diz[l][0], DE_NOME[diz[l][1]]]]));
const DIZ0 = Object.fromEntries(IDS.map((l) => [l, LUG[l].diz]));
const RESP = { ...DIZ0, ...SALA.solucao.pedras };
const falaPedras = (d) => LIVRES.map((l) => `${l} ${d[l][0].toUpperCase()} ${d[l][1].slice(1)}`).join(' · ');

console.log('1. A planta e o chão');
{
  const j = plantaJogo('Quem Vem Lá');
  check(!!j && j.x === SALA.mundo.origem[0] && j.z === SALA.mundo.origem[1] && j.y === SALA.planta.nivel && j.saida.join() === `L,${SALA.mundo.saida.z}` && j.entrada.join() === `L,${SALA.mundo.entrada.z}`, 'a origem, a altura, a entrada e a saída são as da planta');
  const q = SALA.caixa;
  check(q.X1 - q.X0 === 18 && q.Z1 - q.Z0 === 22, 'a caixa é a da planta: 18 x 22 m');
}
const G = confereChao(SALA, S, check, empurrao);
{
  const P = SALA.patamar;
  const BI = SALA.biombo;
  const al = SALA.alavanca;
  const muro = SALA.dela.muro;
  const pedra = (l) => {
    const [x, z, , nz] = LUG[l].pedra;
    const w = (LUG[l].fixa ? 1.95 : 1.5) / 2;
    return nz ? [x - w, z - 0.15, x + w, z + 0.15] : [x - 0.15, z - w, x + 0.15, z + w];
  };
  const duros = [...IDS.map(pedra), [al[0] - 0.2, al[1] - 0.2, al[0] + 0.2, al[1] + 0.2], [BI.x, BI.z0, BI.x + 0.4, BI.z1]];
  const rs = [...duros, [P.rect[0], P.rect[1], P.rect[2] + (P.n - 1) * P.passo, P.rect[3]], muro];
  const vai = chega(SALA.caixa, rs, [P.rect[2] + P.n * P.passo + 0.15, -1.6]);
  check(vai([SALA.caixa.X0 + 0.6, SALA.mundo.saida.z]) && vai([al[0] - 0.8, al[1]]) && IDS.every((l) => vai([LUG[l].pedra[0] + LUG[l].pedra[2] * 0.9, LUG[l].pedra[1] + LUG[l].pedra[3] * 0.9])), 'do pé da escada chega-se à porta, à alavanca e à frente das seis pedras');
  // as pedras e a gente fora do caminho do dado
  const livre = (r) => S.polido.every(([a, b, c, d]) => r[2] <= a || r[0] >= c || r[3] <= b || r[1] >= d);
  check(duros.every(livre), 'nenhuma pedra em cima das faixas polidas');
  check(IDS.filter((l) => !LUG[l].luz).every((l) => S.polido.every(([a, b, c, d]) => ONDE[l][0] < a || ONDE[l][0] > c || ONDE[l][1] < b || ONDE[l][1] > d) && SALA.paradas.every((p) => Math.hypot(p.p[0] - ONDE[l][0], p.p[1] - ONDE[l][1]) > 1.5)), 'os lugares 1, 3 e o da porta ficam fora do chão polido, a mais de 1,5 m de qualquer parada: lê-se no chão que a luz não chega');
  check(IDS.filter((l) => LUG[l].luz).every((l) => metros(SALA.paradas.find((p) => p.id === LUG[l].luz).p, ONDE[l]) < 1.4), 'e o 2, o 4 e o 5 a menos de 1,4 m da parada deles');
  check(alcance(SALA.fisica4, 1.0 - SALA.mao) > 6, `a face 4 alcança as palavras das pedras (a 1 m do chão) de ${alcance(SALA.fisica4, 1.0 - SALA.mao).toFixed(1)} m`);
  // a gente anda em linha reta: nenhum caminho da resposta atravessa uma pedra
  const cruza = (a, b, r) => {
    for (let k = 0; k <= 200; k++) {
      const x = a[0] + ((b[0] - a[0]) * k) / 200;
      const z = a[1] + ((b[1] - a[1]) * k) / 200;
      if (x > r[0] - 0.15 && x < r[2] + 0.15 && z > r[1] - 0.15 && z < r[3] + 0.15) return true;
    }
    return false;
  };
  const mal = [];
  for (const a of IDS) for (const b of IDS) if (a < b) for (const r of duros) if (cruza(ONDE[a], ONDE[b], r)) mal.push(`${a}-${b}`);
  const usados = ['1-4', '2-4', '3-5', '0-3', '0-2'];
  check(!mal.some((m) => usados.includes(m)), `nenhum caminho da resposta atravessa uma pedra${mal.length ? ` (atravessam, fora dela: ${[...new Set(mal)].join(' ')})` : ''}`);
}

// ── A CORRIDA ── de uma maneira de pôr as palavras, todos os conjuntos de trechos que contam. `visita({ E, ac, log })` quando nada mais se move
const ADJ = Object.fromEntries(SALA.paradas.map((p) => [p.id, (G.get(p.id) ?? []).map((x) => [x.id, x.m / VEL])]));
const EMP = 1e-9;
function percorre(diz, visita, o = {}) {
  const P = o.onde ?? ONDE;
  const pedras = emPedras(diz);
  const quem = o.gente ?? SALA.gente;
  const go = (E, ac, pend, novos, log, liga) => {
    while (novos.length) {
      const [v, t] = novos[0];
      // (um trecho que chegaria a uma parada já acesa, ou depois de outra luz a caminho dela, não muda nada: não se escolhe)
      const op = ADJ[v].filter(([w, l]) => !(w in ac) && !pend.some((q) => q[1] === w && q[0] <= t + l + EMP) && !(o.sem ?? []).includes(`${v}${w}`));
      const resto = novos.slice(1);
      if (op.length) {
        for (let m = 0; m < 1 << op.length; m++) {
          const pp = pend.slice();
          const lg = { ...liga };
          op.forEach(([w, l], i) => (m >> i) & 1 && (pp.push([t + l, w]), (lg[w] = v)));
          go({ onde: { ...E.onde }, lidas: { ...E.lidas }, andam: E.andam.slice() }, { ...ac }, pp, resto.slice(), log, lg);
        }
        return;
      }
      novos = resto;
    }
    const t = Math.min(...pend.map((q) => q[0]), ...E.andam.map((v) => v.t), Infinity);
    if (t === Infinity) return visita({ E, ac, log, liga });
    const nov = [];
    const acende = (p) => void (p in ac || ((ac[p] = t), nov.push([p, t])));
    let lg = log;
    for (const v of chegam(E, t)) {
      if (!(v.para in E.lidas)) (le(E, pedras, P, v.para, t), (lg += v.para));
      if (LUG[v.para].luz) acende(LUG[v.para].luz);
    }
    for (const [, p] of pend.filter((x) => x[0] <= t + EMP)) {
      if (p in ac) continue;
      const l = DA_PARADA[p];
      if (l && !(l in E.lidas)) (le(E, pedras, P, l, t), (lg += l));
      acende(p);
    }
    go(E, ac, pend.filter((x) => x[0] > t + EMP), nov, lg, liga);
  };
  go(comeca(quem), { L: 0 }, [], [['L', 0]], '', {});
}
const perm = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r])));
const unicos = (a) => [...new Map(a.map((x) => [x.join(), x])).values()];
const MANEIRAS = [];
for (const n of unicos(perm(LIVRES.map((l) => LUG[l].diz[1])))) for (const v of unicos(perm(LIVRES.map((l) => LUG[l].diz[0])))) MANEIRAS.push({ ...DIZ0, ...Object.fromEntries(LIVRES.map((l, i) => [l, [v[i], n[i]]])) });

// um rastro de verdade, com as funções do jogo (os pulsos de entaoRegra.js e a gente): o que a sala faz, passo a passo
function jogo(diz, ids, dt = 1 / 60) {
  const pedras = emPedras(diz);
  const ds = ids.slice(1).map((b, k) => G.get(ids[k]).find((x) => x.id === b).m);
  const ra = [{ ids, ds }];
  const E = comeca(SALA.gente);
  const ac = new Set(['L']);
  const ev = [];
  let pulsos = acontece(ra, 'L', 0);
  const leia = (l, t) => {
    if (l in E.lidas) return;
    le(E, pedras, ONDE, l, t);
    ev.push([+t.toFixed(2), l]);
  };
  let t = 0;
  while (pulsos.length || E.andam.length) {
    t += dt;
    // (a ordem do laço do jogo: a sala, depois a luz)
    for (const v of chegam(E, t)) {
      leia(v.para, t);
      const p = LUG[v.para].luz;
      if (p && !ac.has(p)) (ac.add(p), pulsos.push(...acontece(ra, p, t)));
    }
    for (;;) {
      const p = pulsos.filter((x) => x.t <= t).sort((a, b) => a.t - b.t || a.k - b.k)[0];
      if (!p) break;
      pulsos = pulsos.filter((x) => x !== p && !mesmaChegada(x, p, ra));
      const id = ids[p.k + 1];
      if (chegaEm('estado', ac.has(id)) === 'para') continue;
      ac.add(id);
      if (DA_PARADA[id]) leia(DA_PARADA[id], t);
      pulsos.push(...acontece(ra, id, p.t));
    }
    if (t > 300) return { ok: false, ev, t };
  }
  return { ok: todos(E, PORTA), ev, t, onde: E.onde };
}

console.log('2. Uma resposta só');
let total = 0;
const boas = [];
const naPorta = {};
const fins = new Set();
const todasAcesas = new Map();
{
  for (const d of MANEIRAS) {
    let n = 0;
    let ok = 0;
    const segundos = [];
    percorre(d, (r) => {
      n++;
      const k = Object.values(r.E.onde).filter((l) => l === PORTA).length;
      naPorta[k] = (naPorta[k] ?? 0) + 1;
      fins.add(`${falaPedras(d)}|${r.log}|${Object.values(r.E.onde)}`);
      if (todos(r.E, PORTA)) (ok++, segundos.push(r));
    });
    total += n;
    if (ok) boas.push({ d, ok, n, r: segundos });
  }
  check(MANEIRAS.length === 96, `${MANEIRAS.length} maneiras de pôr as palavras (os verbos ${LIVRES.map((l) => LUG[l].diz[0]).join(' ')} e os números ${LIVRES.map((l) => LUG[l].diz[1].slice(1)).join(' ')}); ${pt(total)} corridas diferentes, ${pt(fins.size)} finais diferentes`);
  check(boas.length === 1 && falaPedras(boas[0].d) === falaPedras(RESP), `só uma maneira abre, e é a da ficha: ${boas.map((b) => falaPedras(b.d)).join(' | ')}`);
  const cam = (r) => Object.entries(r.liga).filter(([w]) => w in r.ac).map(([w, v]) => v + w).sort().join(' ');
  for (const b of boas) note(`abre em ${b.ok} de ${pt(b.n)} conjuntos de trechos: ${b.r.slice(0, 4).map(cam).join(' | ')}`);
  note(`quanta gente na porta no fim: ${Object.entries(naPorta).map(([k, v]) => `${k}: ${pt(v)}`).join(' · ')}`);
  const j = jogo(RESP, SALA.solucao.rastro);
  check(j.ok && SALA.solucao.rastro.length < MAX_RASTRO, `o rastro da ficha (${SALA.solucao.rastro.join(' ')}) abre com as funções do jogo, em ${j.t.toFixed(0)} s: ${j.ev.map(([t, l]) => `${LUG[l].nome.replace('n', '')} aos ${t}`).join(' · ')}`);
  check([1 / 20, 1 / 30, 1 / 144].every((dt) => jogo(RESP, SALA.solucao.rastro, dt).ok), 'e abre igual a 20, 30 e 144 quadros por segundo');
}

console.log('3. O que é necessário');
{
  const abre = (o = {}, d = RESP) => {
    let n = 0;
    percorre(d, (r) => void (todos(r.E, PORTA) && n++), o);
    return n;
  };
  // as folgas: quanto falta ou sobra em cada espera
  const r = boas[0]?.r[0];
  if (r) {
    const ida = (a, b) => metros(ONDE[a], ONDE[b]) / PASSO;
    const f1 = r.E.lidas['2'] - (r.E.lidas['4'] + ida('1', '4'));
    const f2 = r.E.lidas[PORTA] - (r.E.lidas['2'] + ida('4', '2'));
    note(`o 1 chega ao 4 ${f1.toFixed(1)} s antes de o 2 chamar; os dois chegam ao 2 ${f2.toFixed(1)} s antes de a porta chamar`);
    check(Math.min(f1, f2) > 0.8, 'as duas esperas da resposta têm folga de mais de 0,8 s (nada se decide num quadro)');
  }
  const rnd = dados(11);
  let igual = 0;
  const N = 24;
  for (let k = 0; k < N; k++) {
    const onde = Object.fromEntries(IDS.map((l) => [l, l === PORTA ? ONDE[l] : ONDE[l].map((v) => v + (rnd() - 0.5) * 0.6)]));
    const certas = MANEIRAS.filter((d) => abre({ onde }, d));
    if (certas.length === 1 && falaPedras(certas[0]) === falaPedras(RESP)) igual++;
  }
  check(igual === N, `a resposta não depende de centímetros: com cada lugar deslocado até 30 cm, ${igual} de ${N} vezes é a mesma e só ela`);
  check(!abre({ sem: ['LM', 'ML'] }) && !abre({ sem: ['LP', 'PL'] }) && !abre({ sem: ['OQ', 'AO', 'QO', 'OA', 'TQ', 'QT'] }), 'sem o trecho da volta (L–M), sem o do 4 ou sem o do 5, não abre');
  check(LIVRES.every((l) => LIVRES.every((m) => l >= m || [0, 1].every((i) => {
    if (RESP[l][i] === RESP[m][i]) return true;
    const d = Object.fromEntries(IDS.map((x) => [x, RESP[x].slice()]));
    [d[l][i], d[m][i]] = [d[m][i], d[l][i]];
    return !abre({}, d);
  }))), 'trocar entre si duas palavras quaisquer da resposta já não abre');
}

console.log('4. Os atalhos do hábito');
{
  const conta = (f) => {
    let n = 0;
    let max = 0;
    for (const d of MANEIRAS.filter(f)) percorre(d, (r) => {
      if (todos(r.E, PORTA)) n++;
      max = Math.max(max, Object.values(r.E.onde).filter((l) => l === PORTA).length);
    });
    return { n, max };
  };
  let a = 0;
  let am = 0;
  percorre(DIZ0, (r) => {
    if (todos(r.E, PORTA)) a++;
    am = Math.max(am, Object.values(r.E.onde).filter((l) => l === PORTA).length);
  });
  check(a === 0, `«só desenhar, sem trocar palavra»: nenhum traço abre (no máximo ${am} na porta)`);
  // o caminho curto: a luz ao 4, ao 2 e ao 5 pelo menor caminho
  const curto = jogo(RESP, ['L', 'P', 'L', 'R', 'A', 'O', 'Q']);
  check(!curto.ok, `as palavras certas com o caminho curto (L P L R A O Q): não abre (ficam ${Object.values(curto.onde).filter((l) => l !== PORTA).length} longe da porta): quem chama cedo leva só quem já chegou`);
  const direto = jogo(RESP, ['L', 'P', 'L', 'N', 'T', 'S', 'R', 'A', 'O', 'Q']);
  check(!direto.ok, `e com o quase certo (L P L N T S R A O Q): não abre (ficam ${Object.values(direto.onde).filter((l) => l !== PORTA).length})`);
  const antes = jogo(RESP, ['L', 'P', 'L', 'M', 'U', 'N', 'T', 'Q', 'T', 'S', 'R', 'A']);
  check(!antes.ok, `o 5 antes do 2 (…N T Q T S R A): não abre (ficam ${Object.values(antes.onde).filter((l) => l !== PORTA).length}): a porta chama cedo demais`);
  const manda = conta((d) => LIVRES.every((l) => d[l][0] !== 'ir' || d[l][1] !== 'n3'));
  check(manda.n === 0, `«o lugar 3 não importa» (nenhum IR 3): ${manda.n} corridas abrem (no máximo ${manda.max} na porta)`);
  const espelho = { ...DIZ0, 2: ['vir', 'n5'], 5: ['vir', 'n1'], 4: ['ir', 'n3'], 1: ['vir', 'n4'] };
  let e = 0;
  let em = 0;
  percorre(espelho, (r) => {
    if (todos(r.E, PORTA)) e++;
    em = Math.max(em, Object.values(r.E.onde).filter((l) => l === PORTA).length);
  });
  check(e === 0, `a frase-espelho (${falaPedras(espelho)}), que no papel também junta os cinco: nenhum traço abre (no máximo ${em} na porta): só o chão e o relógio a desmentem`);
}

console.log('5. A sorte e a força bruta');
let F = 1;
{
  const c = SALA.custo;
  // ao acaso: uma maneira qualquer de pôr as palavras, um começo qualquer, 3 a 16 empurrões quaisquer, e a alavanca
  const rnd = dados(77);
  const memo = new Map();
  const ids = Object.keys(ADJ);
  const quer = new Set();
  // (só a maneira certa pode abrir: basta sortear o rastro nela, e dividir por 96)
  const N = 300000;
  let abre = 0;
  for (let k = 0; k < N; k++) {
    let v = ids[Math.floor(rnd() * ids.length)];
    const tr = [v];
    const n = 3 + Math.floor(rnd() * 14);
    for (let i = 0; i < n; i++) (v = ADJ[v][Math.floor(rnd() * ADJ[v].length)][0]), tr.push(v);
    if (!['L', 'P', 'A', 'Q', 'M', 'O'].every((x) => tr.includes(x))) continue;
    const chave = [...new Set(tr.slice(1).map((b, i) => tr[i] + b))].sort().join(' ');
    let r = memo.get(chave);
    if (r === undefined) memo.set(chave, (r = jogo(RESP, tr, 1 / 30).ok));
    if (r) (abre++, quer.add(chave));
  }
  const p1 = abre / N / MANEIRAS.length;
  check(p1 < 1 / 1000, `ao acaso (as palavras e 3 a 16 empurrões): ${abre} em ${pt(N)} rastros com as palavras certas; com as palavras também ao acaso, ${p1 ? `1 em ${pt(Math.round(1 / p1))}` : 'nenhuma'}`);
  // quem testa um por um, sem repetir um final: cada final diferente é uma tentativa
  const custo = 2 * c.troca + 9 * c.empurrao + c.corrida + c.voltar;
  const ideal = (fins.size / 2) * custo;
  check(ideal >= 5 * c.pensar, `testar um por um só os ${pt(fins.size)} finais diferentes, a ${Math.round(custo)} s cada, acerta em média em ${h(ideal)}, contra ${h(c.pensar)} de pensar (${(ideal / c.pensar).toFixed(1)} x)`);
  // quem já sabe ler as palavras e só não pensou no tempo
  const so = new Set();
  let nso = 0;
  percorre(RESP, (r) => {
    nso++;
    so.add(`${r.log}|${Object.values(r.E.onde)}`);
  });
  note(`(quem já achou as palavras e só erra o tempo: ${so.size} finais diferentes em ${pt(nso)} corridas)`);
  if (p1 < 1 / 1000 && ideal >= 5 * c.pensar) F = 3;
}

console.log('6. As palavras');
{
  const Voc = vocabulario();
  const tudo = [...new Set([...SALA.verga, ...IDS.flatMap((l) => [LUG[l].nome, ...LUG[l].diz])])];
  const daqui = ['vir', 'ir', 'seguir'];
  const usa = tudo.filter((w) => !daqui.includes(w));
  const mal = usa.filter((w) => !Voc.get(w)?.fortes);
  check(!mal.length, `a sala exige ${usa.join(', ')}: já ensinadas${mal.length ? `; FALTAM ${mal.join()}` : ''}. IR é da s7; ENTÃO é a face 5; VIR se ensina aqui (o biombo diante da escada)`);
  check(SALA.verga.at(-1) === 'conf' && SALA.verga.includes('vir'), 'a frase da porta acaba em CONFIRMADO');
  check(!tudo.some((w) => ['casa', 'dado', 'juiz', 'lancar', 'alguem', 'memoria', 'n0'].includes(w)), 'nada da Casa, do dado, de ALGUÉM (o título da s12) nem ZERO (que de longe se lê UM)');
  const BI = SALA.biombo;
  const P = SALA.patamar;
  check(BI.x > P.rect[2] + (P.n - 1) * P.passo && BI.z0 <= P.rect[1] + 0.2 && BI.z1 >= P.rect[3] - 0.2, 'o biombo tapa a frente da escada inteira: ninguém desce sem dar com ele');
}

console.log('7. Ela, ao fundo');
{
  const D = SALA.dela;
  const perto = Math.min(...IDS.map((l) => metros(D.p, ONDE[l])), ...SALA.paradas.map((p) => metros(D.p, p.p)));
  check(perto > 4 && D.p[1] < D.muro[1], `o eco dela fica atrás do muro, a ${perto.toFixed(1)} m da peça mais perto; nenhuma pedra o nomeia`);
}

console.log('8. A ficha');
{
  const f = { I: 3, O: 3, M: 3, Inf: 1, F };
  const t = Object.values(f).reduce((a, b) => a + b, 0);
  check(t >= 13 && f.M + f.Inf >= 4 && F === 3, `I ${f.I} · O ${f.O} · M ${f.M} · Inf ${f.Inf} · F ${f.F} = ${t}: faixa 4 (13 a 15)`);
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
