// uso: node monta9.mjs <arquivo de resultado> <estado inicial dos biombos i,j,k>  → escreve o bloco SALA em c6vistacansada.ts
import { readFileSync, writeFileSync } from 'node:fs';
const r = JSON.parse(readFileSync(process.argv[2], 'utf8').trim().split('\n').filter((l) => l[0] === '{').at(-1));
const g = r.g; g.p = g.p.map((p) => ({ stops: p }));
const longe = (a) => a.filter((v, i) => v !== r.sol[i]).length * 8 + a.reduce((t, v, i) => t + Math.abs(v - r.sol[i]), 0) - a.reduce((t, v, i) => t + (v === 0 || v === g.p[i].stops.length - 1 ? 0.4 : 0), 0);
const com = r.claros.sort((a, b) => longe(b) - longe(a))[0];
const c12z = r.gm.map((q) => q[0]).sort((a, b) => a - b); // (de quem olha para o leste, a esquerda é o norte)
console.log('nota', r.n, 'solução', r.sol.join(), 'começo', com.join(), 'grupos', r.gm.join(' '));
const lam = (b, id, words) => { const v = b[2] - b[0] < 0.3; return { id, eixo: v ? 'x' : 'z', c: +((v ? b[0] + b[2] : b[1] + b[3]) / 2).toFixed(2), de: v ? b[1] : b[0], ate: v ? b[3] : b[2], alto: 5, palavras: words }; };
const S = {
  sala: 'Vista Cansada',
  planta: { nivel: -141, largura: 16, comprimento: 18, teto: 9.5 },
  caixa: { X0: -8, X1: 8, Z0: -18, Z1: 0 },
  mundo: { origem: [86, 140], entrada: { parede: 'N', x: -2, y: 2 }, saida: { parede: 'O', z: -10, y: 0 } },
  patamar: { rect: [-3.4, -18, -0.6, -16], y: 2, degraus: { xLow: 3.4, n: 9 } },
  faixa: { y: 1.5, letra: 0.7, palavras: [['acender', -1.6], ['fogo', -3.5], ['seguir', -5.4], ['nunca', -7.4], ['abrir', -12.1], ['porta', -14], ['conf', -15.9]].map(([w, z]) => ({ w, z })) },
  fogos: [...g.f.map((p, i) => ({ id: `f${i + 1}`, p, aceso: true })), ...g.c.map((p) => ({ id: 'frio', p, aceso: false }))],
  biomboAlto: 2.6,
  biombos: g.p.map((p, i) => ({ id: `b${i + 1}`, comeca: com[i], paradas: p.stops.map((s) => s.map((v) => +v.toFixed(2))) })),
  laminas: [lam(g.l[0], 'v1', ['eu', 'ver', 'todos', 'mem']), lam(g.l[1], 'v2', ['ninguem', 'contar', 'tempo'])],
  argola: { r: 1.6, de: [[-7.3, -10], [-6.6, -10], [-7.2, -9.4], [-7.2, -10.6], [-6.5, -9.5], [-6.5, -10.5]] },
  c12: { faixa: [-13.9, -1], y: 1.6, passo: 0.45, falha: 0.2, titulo: ['escuro', 'dizer', 'nome', 'conf'], lousa: { x: 4.6, y: 1.35, larg: 1.9, vao: 0.92, passo: 0.27, furo: 0.075 }, nicho: [6.9, 1.45, -0.02], grupos: [{ w: 'escrever', pontos: [2, 3, 6], z: c12z[0] }, { w: 'som', pontos: [2, 4, 5, 8], z: c12z[1] }] },
  gema: 'c12',
  custo: { empurrar: 3, riscar: 4, acender: 5, tentar: 18, pensar: 1500 },
};
const linhas = Object.entries(S).map(([k, v]) => Array.isArray(v) && typeof v[0] === 'object' ? `  ${JSON.stringify(k)}: [\n${v.map((x) => '    ' + JSON.stringify(x)).join(',\n')}\n  ]` : `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
const F = '/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c6vistacansada.ts';
const s = readFileSync(F, 'utf8');
const a = s.indexOf('const SALA = {'), b = s.indexOf('}; // fim da SALA');
writeFileSync(F, s.slice(0, a) + 'const SALA = {\n' + linhas.join(',\n') + '\n' + s.slice(b));
