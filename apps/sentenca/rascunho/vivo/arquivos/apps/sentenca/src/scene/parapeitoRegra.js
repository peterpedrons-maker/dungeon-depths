// A REGRA DO «PARAPEITO» (a s12 do capítulo 5; docs/cap5/puzzles.md §12). JavaScript puro, sem dependências: a sala (rooms/c5parapeito.ts), o abismo
// (abismo.ts, que desenha as calhas destes mesmos pontos) e os verificadores (tools/verify_c5_parapeito.mjs) usam ESTE arquivo. Os tipos: parapeitoRegra.d.ts.
//
// O dado desce sozinho. Em cada bifurcação A QUE ELE CHEGA, gasta a palavra seguinte da fila: ACIMA, a saída de cima; ABAIXO, a de baixo. A bifurcação por
// onde ele não passa não gasta palavra nenhuma. Com o Fogo para fora, acende todo braseiro por onde passa. Numa ponta partida, cai.
// A Casa julga quando ele para lá embaixo, e sempre na MESMA hora: nem o som da queda nem a demora dizem onde foi o erro.

// os pontos, na planta: [x, y, altura] (os do bloco CALHAS da ficha: mudam lá primeiro)
export const NOS = {
  L: [51.65, 105.7, -111.05], F1: [50.8, 105.7, -111.15], F2: [49.4, 105.7, -111.25], F3: [48, 105.7, -112.4], F4: [46.6, 105.7, -112.5], F5: [45.2, 105.7, -112.6],
  F6: [43.82, 105.7, -113.75], F7: [42.56, 105.41, -113.85], b1: [49.4, 105.7, -112.7], b2: [48, 105.7, -113.7], b3: [46.6, 105.7, -113.85], b4: [45.2, 105.7, -114.1],
  Q1: [42.95, 105.55, -115.2], a1: [44.85, 105.7, -111.58], a2: [43.31, 105.64, -112.7], Q2: [41.76, 104.95, -112.8], Q3: [41.69, 104.89, -113.92], e1: [41.69, 104.89, -115.1],
  A: [40.36, 102.67, -115.35], G1: [40.3, 101.3, -115.48], B: [40.3, 99.1, -117], G2: [40.3, 97.6, -117.12], c1: [40.3, 95.9, -115.8], c2: [40.3, 94.2, -117.3],
  G3: [40.3, 91.8, -117.45], C: [40.3, 88, -119.02], c3: [40.3, 86.2, -117.7], c4: [40.3, 84.8, -119.2], c5: [40.3, 86, -120.15], c6: [40.3, 91, -120.4],
  G4: [40.3, 93, -120.8], D: [40.3, 95.1, -121.4], c7: [40.3, 94.1, -122.5], c8: [40.3, 92.1, -123.3], d1: [40.3, 95.9, -118.5], d2: [40.3, 93.2, -119.65], FIM: [41.5, 91, -124.6],
};
// de > para (^ = a saída de cima; _ = a de baixo)
const le = (s) =>
  s.trim().split(/\s+/).map((c) => {
    const [, a, l, b] = c.match(/^(\w+?)([>^_])(\w+)$/);
    return l === '>' ? [a, b] : [a, b, l === '^' ? 'acima' : 'abaixo'];
  });
export const CALHAS = le(`
  L>F1 F1^F2 F1_b1 F2^a1 F2_F3 F3^F4 F3_b3 F4^F5 F4_b4 F5^a2 F5_F6 F6^F7 F6_Q1 F7^Q3
  F7_e1 e1>A b1>b2 b2>b3 b3>b4 b4>Q1 a1>a2 a2>Q2 A>G1 G1^c1 G1_B B>G2 G2^c2 G2_d1
  c1>c2 c2>G3 G3^c3 G3_C c3>c4 C>c4 c4>c5 c5>c6 d1>d2 d2>c6 c6>G4 G4^D G4_c8 D>c7
  c7>c8 c8>FIM`);
export const ABISMO = { comeco: 'L', calhas: CALHAS, partidas: ['Q1', 'Q2', 'Q3'], braseiros: ['A', 'B', 'C', 'D'], palavras: 11 };

// A CALHA PEQUENA, dentro da sala, na parede do norte: duas bifurcações, um braseiro. Pontos LOCAIS da sala [x, y, z]
export const NOS_ENSAIO = {
  T0: [5.6, 2.25, -11.72], E1: [4.2, 2.1, -11.72], E2: [2.6, 1.95, -11.72], K2: [0.7, 1.78, -11.72], v1: [3.75, 1.3, -11.72], K1: [3.0, 1.12, -11.72], w1: [2.15, 1.05, -11.72], P: [0.0, 0.84, -11.72],
};
export const ENSAIO = { comeco: 'T0', calhas: le('T0>E1 E1^E2 E1_v1 v1>K1 E2^K2 E2_w1 w1>P'), partidas: ['K1', 'K2'], braseiros: ['P'], palavras: 2 };

// por onde o dado vai com esta fila de palavras. `falta` = parou numa bifurcação sem palavra (a sala não deixa soltar assim)
export function trilha(G, palavras) {
  let id = G.comeco;
  let k = 0;
  const via = [id];
  for (;;) {
    const s = G.calhas.filter((c) => c[0] === id);
    if (!s.length) break;
    const c = s.length === 1 ? s[0] : s.find((x) => x[2] === palavras[k]);
    if (s.length > 1) k++;
    if (!c) return { via, usadas: k, fim: id, partida: false, falta: true, braseiros: [] };
    id = c[1];
    via.push(id);
  }
  return { via, usadas: k, fim: id, partida: G.partidas.includes(id), falta: false, braseiros: via.filter((x) => G.braseiros.includes(x)) };
}
// o que a Casa vê quando ele para: os quatro acesos (a boca se abre), um só (o vão pequeno), ou nada que ela aceite
export const veredito = (acesos) => (acesos === 4 ? 'quatro' : acesos === 1 ? 'um' : 'recusa');

// ══ A DESCIDA NO TEMPO ══ (metros nas coordenadas do abismo: x = planta - 52, y = altura + 128, z = planta - 106)
export const VEL = 2.45; // m/s
export const T_PARTIDA = 4.2; // s: quem erra no sul chega sempre a esta hora à ponta partida...
export const T_AGUA = 5.7; // ... e à água a esta
export const T_JULGA = 21.5; // s: a Casa julga
// de quem caiu, o que se vê do parapeito: a água o leva pelo pé da parede, por trás do tobogã, e ele sai do outro lado, apagado, no meio do lago. O mesmo caminho e a
// mesma hora para todo erro do sul
const BOIA = [[7.5, [-10.8, -0.42, -3]], [10, [-11, -0.42, -9]], [12.8, [-10.7, -0.3, -16.6]], [15.4, [-7.2, -0.2, -17.6]], [T_JULGA - 1, [-3.2, -0.2, -16.4]]];
const daPlanta = ([x, y, h]) => [x - 52, h + 128, y - 106];
const FORA = 0.3; // (o dado corre na borda da calha, a 30 cm do plano da rocha)
const CANTO_U = 8 + Math.PI * 2;
export const naParede = ([x, , z]) => (x > -8 ? -x : z < -4 ? CANTO_U - 4 - z : 8 + 4 * Math.atan2(-(x + 8), z + 4));
export function daParede(u, y, d = FORA) {
  if (u <= 8) return [-u, y, -d];
  if (u >= CANTO_U) return [-12 + d, y, -4 - (u - CANTO_U)];
  const t = (u - 8) / 4;
  return [-8 - (4 - d) * Math.sin(t), y, -4 + (4 - d) * Math.cos(t)];
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const reta = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

// os pontos da descida no abismo: [[t, [x, y, z], nó?], ...], em ordem de tempo
export function descida(tr) {
  const P = (id) => daPlanta(NOS[id]);
  const pts = [[0, P(tr.via[0]), tr.via[0]]];
  let s = 0;
  for (let i = 1; i < tr.via.length; i++) {
    const [a, b] = [P(tr.via[i - 1]), P(tr.via[i])];
    const [ua, ub] = [naParede(a), naParede(b)];
    const n = 8;
    for (let k = 1; k <= n; k++) {
      const q = k === n ? b : tr.via[i] === 'FIM' ? reta(a, b, k / n) : daParede(ua + ((ub - ua) * k) / n, a[1] + ((b[1] - a[1]) * k) / n);
      s += dist(pts[pts.length - 1][1], q);
      pts.push([s / VEL, q, k === n ? tr.via[i] : undefined]);
    }
  }
  if (tr.partida) {
    const k = (T_PARTIDA * VEL) / s;
    for (const p of pts) p[0] *= k;
    // (cai rente à parede, onde do parapeito não se vê; quando a corrente o traz para a vista, já é no mesmo ponto e na mesma hora, venha de onde vier)
    const Q = pts[pts.length - 1][1];
    for (let j = 1; j <= 8; j++) {
      const u = j / 8;
      pts.push([T_PARTIDA + (T_AGUA - T_PARTIDA) * u, [Q[0], Q[1] + (-0.42 - Q[1]) * u * u, Q[2]], j === 8 ? 'agua' : undefined]);
    }
    pts.push(...BOIA);
  }
  return pts;
}
// onde ele está no instante t (parado, depois do último ponto)
export function onde(pts, t) {
  let i = 0;
  while (i < pts.length - 1 && pts[i + 1][0] <= t) i++;
  if (i === pts.length - 1) return pts[i][1];
  const [a, b] = [pts[i], pts[i + 1]];
  return reta(a[1], b[1], (t - a[0]) / Math.max(1e-6, b[0] - a[0]));
}
