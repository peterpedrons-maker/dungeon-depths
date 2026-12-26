// Verifica A REGRA DO DESLIZAR (a face 5, ENTÃO; docs/REGRAS_FACES.md §3): a do jogo (src/scene/entaoRegra.js, que o motor engine/entao.ts chama)
// contra o modelo de referência (tools/entao_modelo.mjs, escrito da regra em texto, sem ler o código). As duas têm de dizer o mesmo:
//   1. o empurrão: casos feitos à mão (a 1ª parada, o polido, a fresta, a parede, o degrau) e milhares de salas sorteadas;
//   2. a cadeia: casos feitos à mão (um rastro, dois rastros, a peça ligada que segura, o marco compartilhado, o laço, o empate, a peça de instante,
//      a alavanca no meio) e milhares de rastros sorteados, com a cadeia do jogo tocada quadro a quadro como o motor a toca;
//   3. o custo: quantas luzes correm ao mesmo tempo no pior caso (a trava do motor é de 200).
// Uso: node tools/verify_entao.mjs
import { VEL, acontece, caixaDoTrecho, chega, empurrao, mesmaChegada, semCortados } from '../src/scene/entaoRegra.js';
import { V, cadeia, corridas, dados, desliza } from './entao_modelo.mjs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const R = 0.22;
const P = (id, x, z, tipo = 'marco', y = 0) => ({ id, x, y, z, tipo });

// ══ 1. O EMPURRÃO ══
console.log('1. O empurrão');
const jogoE = (S, a, b) => empurrao(S.paradas, S.polido, S.solidos, a, b, S.R);
const igualE = (S, a, b) => {
  const [j, m] = [jogoE(S, a, b), desliza(S, a, b)];
  return (!j && !m) || (!!j && !!m && j.id === m.id && Math.abs(j.m - m.m) < 1e-6);
};
{
  const S = { R, paradas: [P('A', 0, 0), P('B', 4, 0), P('M', 2, 0.25), P('Q', 2, 3), P('C', 4, 3), P('D', 0, 3, 'marco', 1), P('E', 0, -3), P('F', 4, -3), P('G', 8, 0)], polido: [[-0.5, -3.5, 4.5, 3.5, 0], [4.5, -0.5, 6, 0.5, 0], [6.5, -0.5, 8.5, 0.5, 0], [-0.5, 2.5, 0.5, 3.5, 1]], solidos: [[1.8, 0, -3.5, 2.2, 1, -2.5], [1.8, 0.5, 1, 2.2, 3, 2], [3.8, 0, 1.2, 4.2, 0.03, 1.8]] };
  const casos = [
    ['A', 'B', 'M', 'para na 1ª parada do caminho (M está a 25 cm da linha), não na mirada'],
    ['M', 'Q', 'Q', 'passa por baixo do ferro que deixa meio metro de fresta'],
    ['B', 'C', 'C', 'passa por cima de um relevo de 3 cm'],
    ['E', 'F', null, 'não sai: um bloco no caminho'],
    ['B', 'G', null, 'não sai: um palmo de chão áspero no meio'],
    ['E', 'D', null, 'não sai: a outra parada está um degrau acima'],
    ['A', 'A', null, 'não se empurra para onde já está'],
  ];
  for (const [a, b, q, t] of casos) check((jogoE(S, a, b)?.id ?? null) === q && igualE(S, a, b), `${a} → ${b}: ${t}`);
}
{
  const r = dados(5);
  let n = 0;
  let sai = 0;
  let mal = 0;
  let rente = 0;
  let empates = 0;
  for (let k = 0; k < 4000; k++) {
    // (nunca duas paradas no mesmo ponto: aí «a primeira do caminho» seria um arredondamento; nas salas elas ficam a 1,2 m ou mais)
    const paradas = [];
    while (paradas.length < 7) {
      const p = P('abcdefg'[paradas.length], Math.round(r() * 20) / 2, Math.round(r() * 20) / 2, 'marco', r() < 0.1 ? 0.5 : 0);
      if (!paradas.some((q) => q.x === p.x && q.z === p.z)) paradas.push(p);
    }
    const polido = Array.from({ length: 4 }, () => {
      const [x, z] = [r() * 6 - 1, r() * 6 - 1];
      return [x, z, x + 3 + r() * 6, z + 3 + r() * 6, 0];
    });
    const solidos = Array.from({ length: 3 }, () => {
      const [x, z] = [r() * 10, r() * 10];
      return [x, r() < 0.3 ? 0.5 : 0, z, x + 0.3 + r(), 2, z + 0.3 + r()];
    });
    const S = { R, paradas, polido, solidos };
    for (const [a, b] of [['a', 'b'], ['b', 'c'], ['d', 'e'], ['f', 'g']]) {
      n++;
      if (jogoE(S, a, b)) sai++;
      if (igualE(S, a, b)) continue;
      // (raspando: a do jogo anda de 5 em 5 cm; se uma folga de 1 cm no raio do dado ou no polido muda a resposta, é raspão, e não vale)
      const folga = (d) => ({ ...S, R: R + d / 0.95, polido: polido.map(([x0, z0, x1, z1, y]) => [x0 + d, z0 + d, x1 - d, z1 - d, y]) });
      const v = [0.012, -0.012].map((d) => desliza(folga(d), a, b)?.id ?? null);
      // (e o empate dos 0,3 m: uma parada a exatamente 0,300 m da linha, onde o último algarismo decide)
      const [A, B] = [a, b].map((q) => paradas.find((p) => p.id === q));
      const D = Math.hypot(B.x - A.x, B.z - A.z);
      const empate = paradas.some((p) => p !== A && p !== B && Math.abs(Math.abs((p.x - A.x) * (B.z - A.z) - (p.z - A.z) * (B.x - A.x)) / D - 0.3) < 1e-9);
      if (empate) empates++;
      else if (v[0] !== v[1]) rente++;
      else mal++;
    }
  }
  check(mal === 0, `${n} empurrões sorteados (${sai} saem): as duas dizem o mesmo`);
  note(`fora da conta, por serem fio de navalha: ${rente} que raspam a borda do polido ou um sólido por menos de 1 cm, e ${empates} com uma parada a exatos 0,3 m da linha.`);
  note('Nenhuma sala pode depender disso: o verificador de cada sala confere que as paradas ficam longe dos 0,3 m e o caminho, longe das bordas.');
}

// ══ 2. A CADEIA ══
// a do jogo, tocada como o motor toca (engine/entao.ts, `corre`): quadro a quadro, o pulso que chega antes primeiro; empate, o rastro do dado e o começo
function jogo(S, rastros, causas, ligadas, ate, dt = 1 / 60) {
  const tipo = new Map(S.paradas.map((p) => [p.id, p.tipo]));
  const pos = new Map(S.paradas.map((p) => [p.id, p]));
  const lig = new Set(ligadas);
  const vivos = rastros.map((ids) => (ids ? { room: 0, ids, ds: ids.slice(1).map((id, k) => Math.hypot(pos.get(id).x - pos.get(ids[k]).x, pos.get(id).z - pos.get(ids[k]).z)) } : null));
  let pulsos = [];
  let max = 0;
  const log = [];
  const nasce = (id, t) => {
    log.push({ id, t });
    pulsos.push(...acontece(vivos, id, t));
    max = Math.max(max, pulsos.length);
  };
  const cs = [...causas].sort((a, b) => a.t - b.t);
  for (let T = 0; T <= ate; T += dt) {
    while (cs.length && cs[0].t <= T) {
      const c = cs.shift();
      if (tipo.get(c.id) !== 'marco' && lig.has(c.id)) continue;
      if (tipo.get(c.id) === 'estado') lig.add(c.id);
      nasce(c.id, c.t);
    }
    for (;;) {
      let q = null;
      for (const p of pulsos) if (p.t <= T && (!q || p.t < q.t - 1e-9 || (Math.abs(p.t - q.t) <= 1e-9 && (p.r < q.r || (p.r === q.r && p.k < q.k))))) q = p;
      if (!q) break;
      pulsos = pulsos.filter((o) => o !== q && !mesmaChegada(o, q, vivos));
      const id = vivos[q.r].ids[q.k + 1];
      const c = chega(tipo.get(id), lig.has(id));
      if (c === 'para') continue;
      if (tipo.get(id) === 'estado') lig.add(id);
      nasce(id, q.t);
    }
  }
  return { log, max };
}
const mesma = (a, b, ate) => {
  const f = (l) => l.filter((x) => x.t < ate - 0.05).map((x) => ({ k: x.id, t: x.t })).sort((p, q) => (Math.abs(p.t - q.t) > 1e-6 ? p.t - q.t : p.k < q.k ? -1 : 1));
  const [x, y] = [f(a), f(b)];
  return x.length === y.length && x.every((p, i) => p.k === y[i].k && Math.abs(p.t - y[i].t) < 1e-6);
};
console.log('2. A cadeia');
{
  const S = { R, polido: [], solidos: [], paradas: [P('L', 0, 0, 'estado'), P('M', 2.5, 0), P('A', 5, 0, 'estado'), P('B', 5, 5, 'estado'), P('C', 0, 5, 'estado'), P('N', 2.5, 5), P('S', 0, 2.5, 'instante'), P('W', 2.5, 2.5, 'instante')] };
  const s = (l) => l.map((x) => `${x.id}@${+x.t.toFixed(2)}`).join(' ');
  const casos = [
    ['um rastro só: uma coisa e depois a outra, no passo do dado', [['L', 'M', 'A', 'B']], [], 'L@0 M@1 A@2 B@4'],
    ['o que vem ANTES da alavanca no rastro não acontece', [['C', 'S', 'L', 'M', 'A']], [], 'L@0 M@1 A@2'],
    ['a peça já ligada segura: a cadeia morre nela', [['L', 'M', 'A', 'B']], ['A'], 'L@0 M@1'],
    ['dois rastros da mesma peça: o mais curto chega antes', [['L', 'S', 'C'], ['L', 'M', 'A']], [], 'L@0 M@1 S@1 A@2 C@2'],
    ['a alavanca em dois lugares do mesmo rastro: dois ramos ao mesmo tempo', [['L', 'M', 'A', 'M', 'L', 'S', 'C']], [], 'L@0 M@1 S@1 A@2 C@2 M@3'],
    ['o marco que os dois rastros dividem: a luz que chega por um sai pelos dois', [['L', 'M', 'A'], ['C', 'N', 'M', 'W']], [], 'L@0 M@1 A@2 W@2'],
    ['o marco repetido no mesmo rastro faz um atalho (B não espera A)', [['L', 'M', 'A', 'M', 'N', 'B']], [], 'L@0 M@1 A@2 N@3 M@3 B@4 N@5'],
    ['um laço de peças de estado para sozinho', [['L', 'M', 'A', 'B', 'C', 'S', 'L']], [], 'L@0 M@1 A@2 B@4 C@6 S@7'],
    ['duas luzes que chegam juntas na mesma peça são uma só', [['L', 'M', 'W', 'N'], ['L', 'S', 'W']], [], 'L@0 M@1 S@1 W@2 N@3'],
  ];
  for (const [t, ra, lig, quer] of casos) {
    const m = cadeia(S, ra, [{ id: 'L', t: 0 }], lig, 9);
    const j = jogo(S, ra, [{ id: 'L', t: 0 }], lig, 9);
    const ord = (l) => [...l.split(' ')].sort().join(' ');
    check(ord(s(m)) === ord(quer) && mesma(m, j.log, 9), `${t}: ${s(m)}`);
  }
  {
    // o relógio: um laço de peças de instante, posto a andar uma vez, bate para sempre no tempo do rastro
    const ra = [['S', 'W', 'N', 'S']];
    const m = cadeia(S, ra, [{ id: 'S', t: 0 }], [], 20);
    const batidas = m.filter((x) => x.id === 'S').map((x) => x.t);
    const passo = batidas[1] - batidas[0];
    check(batidas.length > 4 && batidas.every((t, i) => Math.abs(t - i * passo) < 1e-6) && mesma(m, jogo(S, ra, [{ id: 'S', t: 0 }], [], 20).log, 20), `um laço de peças de instante é um relógio: bate a cada ${passo.toFixed(2)} s (${batidas.length} vezes em 20 s)`);
    const comPeso = cadeia(S, ra, [{ id: 'S', t: 0 }], ['W'], 20);
    check(comPeso.length === 1 && mesma(comPeso, jogo(S, ra, [{ id: 'S', t: 0 }], ['W'], 20).log, 20), 'com um peso em cima de uma delas, o relógio para');
  }
  check(V === VEL, `a velocidade é a mesma nas duas: ${VEL} m/s`);
}
{
  const r = dados(11);
  let n = 0;
  let mal = 0;
  let ev = 0;
  const ids = 'abcdefgh'.split('');
  for (let k = 0; k < 6000; k++) {
    const S = { R, polido: [], solidos: [], paradas: ids.map((id, i) => P(id, 2 * (i % 4) + (r() < 0.3 ? 1 : 0), 2 * Math.floor(i / 4) + (r() < 0.3 ? 1 : 0), r() < 0.4 ? 'marco' : r() < 0.75 ? 'estado' : 'instante')) };
    const rastro = (len) => {
      const o = [ids[Math.floor(r() * 8)]];
      while (o.length < len) {
        const x = ids[Math.floor(r() * 8)];
        if (x !== o.at(-1)) o.push(x);
      }
      return o;
    };
    const ra = [rastro(2 + Math.floor(r() * 6)), r() < 0.6 ? rastro(2 + Math.floor(r() * 5)) : null];
    const lig = ids.filter(() => r() < 0.12);
    const causas = Array.from({ length: 1 + Math.floor(r() * 2) }, () => ({ id: ids[Math.floor(r() * 8)], t: Math.round(r() * 30) / 10 + 0.013 }));
    const ate = 6;
    const m = cadeia(S, ra, causas, lig, ate);
    const j = jogo(S, ra, causas, lig, ate);
    n++;
    ev += m.length;
    if (!mesma(m, j.log, ate)) mal++;
  }
  check(mal === 0, `${n} salas e rastros sorteados (um ou dois rastros, peças de todo tipo, ligadas ou não, uma ou duas causas; ${ev} acontecimentos): as duas dizem o mesmo`);
}

// ══ 3. O CUSTO ══
console.log('3. Quantas luzes ao mesmo tempo (a trava do motor é de 200)');
{
  const pior = (ps, ate) => {
    corridas.max = 0;
    cadeia({ paradas: ps }, [['A', 'B', 'A', 'B', 'C', 'D', 'A', 'C', 'B']], [{ id: 'A', t: 0 }], [], ate);
    return corridas.max;
  };
  const [q, t] = [[P('A', 0, 0), P('B', 2, 0), P('C', 2, 2), P('D', 0, 2)], [P('A', 0, 0), P('B', 2, 0), P('C', 3.3, 2.1), P('D', 0.4, 3.3)]];
  const reto = [P('A', 0, 0), P('B', 2, 0), P('C', 6, 0), P('D', 8, 0)];
  check(pior(reto, 30) < 200, `num chão de medidas inteiras (as salas do capítulo 5), um nó de marcos fica em ${pior(reto, 30)} luzes em 30 s`);
  note(`fora dele, um nó de laços de medidas que não se encaixam cresce sem parar: ${pior(t, 5)} em 5 s, ${pior(t, 10)} em 10 s (com as diagonais de um quadrado: ${pior(q, 10)}).`);
  note('A trava de 200 do motor joga fora luz de verdade nesse caso. Quem projetar: medidas inteiras, e o verificador da sala mede o pior rastro.');
}
// ══ 4. O CORTE ══ (cap. 6: o NÃO num trecho do rastro) riscado o trecho k, a luz não passa dele: o rastro vale como se acabasse na parada k (até a mesma coisa voltar mais adiante)
console.log('4. O trecho riscado (o NÃO no rastro; docs/REGRAS_FACES.md §4.1)');
{
  const ras = [{ room: 0, ids: ['A', 'B', 'C', 'D', 'E'], ds: [2, 3, 2, 4] }, { room: 0, ids: ['A', 'F', 'G'], ds: [1, 5] }];
  const corre = (cort) => {
    let ps = semCortados(acontece(ras, 'A', 0), cort);
    const out = [];
    while (ps.length) {
      ps.sort((a, b) => a.t - b.t);
      const q = ps.shift();
      const id = ras[q.r].ids[q.k + 1];
      ps = ps.filter((o) => !mesmaChegada(o, q, ras));
      out.push(id);
      ps.push(...semCortados(acontece(ras, id, q.t), cort));
    }
    return out.sort().join('');
  };
  let mal = 0;
  let n = 0;
  for (let m = 0; m < 1 << 6; m++) {
    const cortes = new Set([...Array(6)].flatMap((_, i) => (m & (1 << i) ? [i < 4 ? `0.${i}` : `1.${i - 4}`] : [])));
    // (à mão: cada rastro vai até o primeiro corte dele)
    const quer = ras.flatMap((r, i) => { const k = r.ds.findIndex((_, q) => cortes.has(`${i}.${q}`)); return r.ids.slice(1, k < 0 ? undefined : k + 1); }).sort().join('');
    n++;
    if (corre((r, k) => cortes.has(`${r}.${k}`)) !== quer) mal++;
  }
  check(mal === 0, `${n} jeitos de cortar dois rastros que saem da mesma coisa: cada um corre até o primeiro corte dele, e o outro não o sente`);
  check(corre(() => false) === 'BCDEFG', 'sem corte nenhum, tudo como sempre');
  const c = caixaDoTrecho({ x: 0, y: 0, z: 0 }, { x: 4, y: 0, z: 0 });
  check(c[0] > 0.3 && c[3] < 3.7 && c[5] - c[2] >= 0.6 && c[2] < 0 && c[5] > 0, 'o alvo do trecho não toca nas paradas das pontas, e tem 0,6 m de largura');
}
console.log(fail ? '\nFALHOU' : '\nOK: a regra do jogo e o modelo de referência dizem o mesmo.');
process.exit(fail ? 1 : 0);
