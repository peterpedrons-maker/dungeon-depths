// gera o bloco CALHAS (coordenadas da planta) a partir de (u, y) na parede
const e = 0.3, A = Math.PI * 2;
const P = (u) => (u <= 8 ? [-u, -e] : u >= 8 + A ? [-12 + e, -4 - (u - 8 - A)] : [-8 - (4 - e) * Math.sin((u - 8) / 4), -4 + (4 - e) * Math.cos((u - 8) / 4)]);
const zu = (z) => 8 + A + (-4 - z);
const pt = [
  ['L', 0.35, 16.95, { sul: 1 }],
  ['F1', 1.2, 16.85, { sul: 1, fork: 1 }], ['F2', 2.6, 16.75, { sul: 1, fork: 1 }], ['F3', 4.0, 15.6, { sul: 1, fork: 1 }], ['F4', 5.4, 15.5, { sul: 1, fork: 1 }],
  ['F5', 6.8, 15.4, { sul: 1, fork: 1 }], ['F6', 8.2, 14.25, { sul: 1, fork: 1 }], ['F7', 9.6, 14.15, { sul: 1, fork: 1 }],
  ['b1', 2.6, 15.3, { sul: 1 }], ['b2', 4.0, 14.3, { sul: 1 }], ['b3', 5.4, 14.15, { sul: 1 }], ['b4', 6.8, 13.9, { sul: 1 }], ['Q1', 9.15, 12.8, { sul: 1, quebrada: 1 }],
  ['a1', 7.15, 16.42, { sul: 1 }], ['a2', 8.75, 15.3, { sul: 1 }], ['Q2', 10.6, 15.2, { sul: 1, quebrada: 1 }], ['Q3', 10.7, 14.08, { sul: 1, quebrada: 1 }],
  ['e1', 10.7, 12.9, {}], ['A', 13.55, 12.65, { braseiro: 1 }],
  ['G1', zu(-4.7), 12.52, { fork: 1 }], ['B', zu(-6.9), 11.0, { braseiro: 1 }], ['G2', zu(-8.4), 10.88, { fork: 1 }],
  ['c1', zu(-10.1), 12.2, {}], ['c2', zu(-11.8), 10.7, {}],
  ['G3', zu(-14.2), 10.55, { fork: 1 }], ['C', zu(-18.0), 8.98, { braseiro: 1 }], ['c3', zu(-19.8), 10.3, {}], ['c4', zu(-21.2), 8.8, {}], ['c5', zu(-20.0), 7.85, {}],
  ['c6', zu(-15.0), 7.6, {}], ['G4', zu(-13.0), 7.2, { fork: 1 }], ['D', zu(-10.9), 6.6, { braseiro: 1 }], ['c7', zu(-11.9), 5.5, {}], ['c8', zu(-13.9), 4.7, {}],
  ['d1', zu(-10.1), 9.5, {}], ['d2', zu(-12.8), 8.35, {}],
];
const calhas = [['L', 'F1'], ['F1', 'F2', 'acima'], ['F1', 'b1', 'abaixo'], ['F2', 'a1', 'acima'], ['F2', 'F3', 'abaixo'], ['F3', 'F4', 'acima'], ['F3', 'b3', 'abaixo'], ['F4', 'F5', 'acima'], ['F4', 'b4', 'abaixo'], ['F5', 'a2', 'acima'], ['F5', 'F6', 'abaixo'], ['F6', 'F7', 'acima'], ['F6', 'Q1', 'abaixo'], ['F7', 'Q3', 'acima'], ['F7', 'e1', 'abaixo'], ['e1', 'A'],
  ['b1', 'b2'], ['b2', 'b3'], ['b3', 'b4'], ['b4', 'Q1'], ['a1', 'a2'], ['a2', 'Q2'],
  ['A', 'G1'], ['G1', 'c1', 'acima'], ['G1', 'B', 'abaixo'], ['B', 'G2'], ['G2', 'c2', 'acima'], ['G2', 'd1', 'abaixo'], ['c1', 'c2'], ['c2', 'G3'], ['G3', 'c3', 'acima'], ['G3', 'C', 'abaixo'], ['c3', 'c4'], ['C', 'c4'], ['c4', 'c5'], ['c5', 'c6'], ['d1', 'd2'], ['d2', 'c6'], ['c6', 'G4'], ['G4', 'D', 'acima'], ['G4', 'c8', 'abaixo'], ['D', 'c7'], ['c7', 'c8'], ['c8', 'FIM']];
const r2 = (v) => +v.toFixed(2);
const pontos = pt.map(([id, u, y, o]) => { const [x, z] = P(u); return { id, p: [r2(x + 52), r2(z + 106), r2(y - 128)], ...Object.fromEntries(Object.keys(o).map((k) => [k, true])) }; });
pontos.push({ id: 'FIM', p: [41.5, 91.0, -124.6], solto: true });
const J = { _: 'pontos = [x, y, altura] da planta, na BORDA da calha; abismo.ts: daPlanta(x, y, altura)', larg: 0.6, saliente: e, nicho: [1.3, 1.05], comeco: 'L', ordem: ['A', 'B', 'C', 'D'], resposta: 'acima abaixo acima acima abaixo acima abaixo abaixo acima abaixo acima'.split(' '), janela: { x: [1.05, 9.35], zMin: 0.85, parede: 0.5 }, custo: { escrever: 1, lancar: 14, recusa: 8, pensar: 10 } };
const s = JSON.stringify(J).slice(0, -1).replace(/,"(larg|comeco|resposta|janela|custo)"/g, ',\n  "$1"').replace('{"_"', '{\n  "_"');
console.log('<!-- CALHAS:s12 -->\n```json\n' + s + ',\n  "pontos": [\n    ' + pontos.map((p) => JSON.stringify(p)).join(',\n    ') + '\n  ],\n  "calhas": [\n    ' + calhas.map((c) => JSON.stringify(c)).join(', ').replace(/((?:\[[^\]]*\], ){6})/g, '$1\n    ') + '\n  ]\n}\n```');
