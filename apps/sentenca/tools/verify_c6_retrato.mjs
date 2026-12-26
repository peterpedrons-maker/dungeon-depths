// Verifica «RETRATO» (capítulo 6, s5; na tela «Natureza-Morta»; RESPIRO, sem puzzle; docs/cap6/puzzles.md §6): a planta; o elevador da cidade nas duas pontas, com as
// medidas da planta e do corredor do cais; que nada cai nem prende (a conta da laje, quadro a quadro); o achado de VIDA, a folha e o pensamento; as duas lâminas, que não
// fecham nada. A viagem de verdade é de tools/verify_c6_jogo.mjs --sala retrato. Uso: node tools/verify_c6_retrato.mjs
import { readFileSync } from 'node:fs';
import { chega, leBloco } from './entao_modelo.mjs';
import { lerSala6, planta6 } from './nao_modelo.mjs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const le = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const semNota = (t) => t.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
const S = lerSala6('c6retrato');
const codigo = semNota(le('../src/scene/rooms/c6retrato.ts'));
const cidade = le('../src/scene/rooms/c4osqueficaram.ts');
const [ox, oz] = S.mundo.origem;

console.log('1. A sala');
const j = planta6('Retrato');
check(!!j && j.x === ox && j.z === oz && j.y === S.planta.nivel && j.saida.join() === `R,${S.mundo.saida.z}` && j.entrada.join() === `L,${S.mundo.entrada.z}`, 'a origem, o nível, a entrada e a saída batem com a planta');
{
  const T = S.terraco;
  const mur = S.mural.caixa;
  const cs = S.laminas.map((l) => [l.de, l.c - 0.07, l.ate, l.c + 0.07]);
  const vai = chega(S.caixa, cs, [T.rect[2] + T.degraus.piso * 3 + 0.4, (T.degraus.z0 + T.degraus.z1) / 2]);
  check(vai([6.4, S.mundo.saida.z]) && vai([S.folha.p[0], S.folha.p[1] + 0.8]) && vai([3, -0.8]), 'com as duas lâminas no lugar, chega-se à saída, à folha e ao fundo: elas não fecham nada');
  check(S.laminas.every((l) => l.c - mur[5] > 10), 'as duas frases ficam longe do mural: não parecem a legenda dele');
  check(T.y / T.degraus.n <= 0.26, `os degraus do terraço têm ${(T.y / T.degraus.n) * 100} cm`);
}

console.log('2. O elevador da cidade');
{
  const E = S.elevador;
  const [x0, z0, x1, z1] = E.rect;
  const py = le('./planta/planta_cap6.py');
  const L = py.match(/^LIFT = \(([^)]*)\)/m)[1].split(',').map(Number);
  const LY = py.match(/^LIFT_Y = \(([^)]*)\)/m)[1].split(',').map(Number);
  check([ox + x0, oz + z0, ox + x1, oz + z1].every((v, i) => Math.abs(v - L[i]) < 1e-9) && S.planta.nivel + E.baixo === LY[0] && S.planta.nivel + E.teto === LY[1], `o poço é o da planta (x ${L[0]} a ${L[2]}, y ${L[1]} a ${L[3]}, de ${LY[0]} a ${LY[1]})`);
  // a ponta de cima, no corredor do cais
  const C = leBloco(cidade);
  const p4 = JSON.parse(le('../src/scene/planta_cap4.json')).salas.find((s) => s.n === 'Os Que Ficaram');
  const [cx, cz] = C.portao_cap5.p;
  const DW = 0.95;
  const mz = oz + (z0 + z1) / 2;
  const vz = [p4.z + cz + 1.05, p4.z + cz + 2.95];
  check(/z0: CA\[3\] \+ 1\.05, z1: CA\[3\] \+ 2\.95/.test(cidade) && Math.abs((vz[0] + vz[1]) / 2 - mz) < 1e-9 && vz[1] - vz[0] >= 2 * DW - 1e-9, `o vão do corredor do cais (y ${vz[0]} a ${vz[1]}) está de frente para o elevador, na largura do corredor`);
  check(p4.y + C.partes.cais.chao === S.planta.nivel + E.alto, `as duas pontas estão no mesmo nível (${S.planta.nivel + E.alto}): nenhum degrau`);
  check(p4.x + cx + DW < ox + x0 - 4, `entre os dois, ${(ox + x0 - (p4.x + cx + DW)).toFixed(1)} m de corredor`);
  check(/CAP6 && planPlace\('Retrato'\)/.test(cidade) && /CID6 \? vesteCid6 : undefined/.test(cidade) && /CID6 && !ctx\.flag\('cidade6'\)/.test(cidade), 'sem a chave do capítulo 6, o corredor do cais é o de sempre; com ela, a laje o fecha até o marco');
  check((codigo.match(/milestone\('cidade6'\)/g) ?? []).length === 1 && !/cidade6[^\n]*false/.test(codigo), 'o caminho abre uma vez, na primeira subida, e nada o fecha');

  // A LAJE, com a mesma conta da sala: chega aos dois andares, sem passar deles, e o jogador em cima vai com ela
  const [a, b] = [E.baixo, E.alto];
  const sobe = (de, dir, dt) => {
    let y = de;
    let t = 0;
    for (; t < 120; t += dt) {
      const falta = dir > 0 ? b - y : y - a;
      const feito = dir > 0 ? y - a : b - y;
      const v = Math.max(0.25, E.vel * Math.min(1, (feito + 0.12) / 1.2, (falta + 0.05) / 1.2));
      y = Math.min(b, Math.max(a, y + dir * dt * v));
      if (y < a - 1e-9 || y > b + 1e-9) return null;
      if (falta < 0.004 || y === a || y === b) if (t > 0.05) return { y: dir > 0 ? b : a, t };
    }
    return null;
  };
  const v = [1 / 120, 1 / 60, 1 / 30, 1 / 15].flatMap((dt) => [sobe(a, 1, dt), sobe(b, -1, dt), sobe(18, 1, dt)]);
  check(v.every(Boolean), `de 15 a 120 quadros por segundo, ela chega sempre ao andar e para nele (${v[3].t.toFixed(1)} s de viagem)`);
  check(E.vel / 15 < 0.3, 'e nunca anda, num quadro, mais do que um degrau: o jogador não a perde');
  // o vão do andar em que ela não está não se passa; e com ela no andar, passa
  check(/cabY > y0 \+ 0\.15\) out\.push\(\[px1 - W, va, px1 \+ 0\.1, vb, topo, -1\]\)/.test(codigo) && /cabY < y1 - 0\.15\) out\.push\(\[px0 - 0\.1, va, px0 \+ W, vb, topo, -1\]\)/.test(codigo), 'longe do andar, o vão dele fica fechado, por fora e por dentro: nada cai no poço');
  check(/cabArma = -1;/.test(codigo) && /!em\) cabArma = 0/.test(codigo), 'chegada, ela só sai de novo depois de ele descer dela: não o leva de volta sem querer');
  check(/Math\.abs\(pes - cabY\) > 2 &&/.test(codigo), 'e vem buscar quem espera no outro andar: ninguém fica preso em nenhum dos dois');
}

console.log('3. O respiro');
{
  const txt = semNota(le('../src/story/c6textos.ts'));
  check(/words: C6_RETRATO\.mural/.test(codigo) && /mural: \['vida'\]/.test(txt), 'o achado de VIDA: a palavra ao lado das figuras do mural');
  check(S.mural.figuras.length === 3 && S.mural.figuras[1][1] > S.mural.figuras[0][1] && S.mural.figuras[2][1] < S.mural.figuras[1][1], 'três figuras: pequena, grande, e um pouco menor (velha)');
  check(S.folha.id === 'p45' && S.folha.p[1] < -16 && S.folha.p[0] > S.mural.caixa[0] && S.folha.p[0] < S.mural.caixa[3], 'a folha p45 ao pé do mural');
  const [a, b] = [codigo.indexOf('const pensa'), codigo.indexOf('const estado')];
  const p = codigo.slice(a, b);
  check(/!tomada/.test(p) && /newPage === SALA\.folha\.id/.test(p) && /milestone\('vida6'\)/.test(p) && (codigo.match(/ctx\.say\(/g) ?? []).length === 1, 'o pensamento vem uma vez, só depois de a folha ter sido lida e o caderno fechado');
  const frases = [...txt.match(/riscam: \[\[[^\n]*?\]\]/)[0].matchAll(/\['([^\]]*)'\]/g)].map((m) => m[1].replace(/'/g, '').replace(/, /g, ' '));
  check(frases.join('|') === S.laminas.map((l) => l.palavras.join(' ')).join('|'), `as duas lâminas dizem as frases do narrador (${frases.join('; ')})`);
  check(/isSolved: \(\) => true/.test(codigo) && !/recusa\(/.test(codigo) && (codigo.match(/sinoChama\(/g) ?? []).length === 2 && /sinoChama\(ctx, 4,/.test(codigo) && /sinoChama\(ctx, 5,/.test(codigo), 'sem puzzle: a saída aberta, nada recusa; e o sino da cidade, no alto do elevador, só chama para a 4ª e a 5ª histórias');
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
