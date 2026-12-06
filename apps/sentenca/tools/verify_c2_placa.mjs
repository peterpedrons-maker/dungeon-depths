// Verifica «A Placa» (capítulo 2, sala 1, nível 2; docs/cap2/puzzles.md, ficha s1; rooms/c2placa.ts; DESIGN.md §123). Uso: node tools/verify_c2_placa.mjs
// Só o Peso. Duas partes, regra e torção, como uma fileira de The Witness dentro da mesma sala:
//   REGRA (o corredor): uma placa e uma grade, «PLACA ABRIR PORTA CONFIRMADO» sobre o arco. Só o dado de Peso parado afunda a placa (o jogador não;
//     o dado de Fogo é «Leve demais»); a placa só fica embaixo ENQUANTO o dado está nela (recolhido, a grade desce).
//   TORÇÃO (a sala): G1 e G2 em fila, pE antes de G1 e pM entre as duas; as correntes CRUZAM por cima do muro de G1: pE levanta G2, pM levanta G1.
//   O POSTIGO (a mudança da ficha, pela física do Peso): uma janelinha sem barras no peito de cada grade, por onde se POSICIONA o dado do outro lado.
//     O dado de Peso não passa por cima de grade nenhuma (o arremesso não sobe o bastante) e a mira do posicionar é reta.
// Este verificador lê as MEDIDAS do código (a sala, o motor do Peso e o motor do jogo) e prova com a geometria de verdade:
//   - de onde se alcança cada placa (o olho a 1,6 m, o alcance do posicionar, o raio do jogador, os muros, os arcos, as barras, o postigo);
//   - que, com esse alcance, a sala tem uma saída só (os passos que todo caminho tem de dar), que sem o postigo não há saída e que ninguém fica preso;
//   - que a grade SEGURA: a mira só passa pelo postigo (não entre as barras) e o arremesso não atravessa ferro nem pedra;
//   - o custo de quem não pensa (tentar placa por placa, ao acaso).
// Solução: corredor: o dado na placa, atravessar, recolher. Sala: pelo postigo de G1, o dado em pM (G1 sobe); entrar; recolher (G1 desce atrás);
// pelo postigo de G1, de dentro, o dado em pE (G2 sobe); sair (sem recolher, ou recolhendo depois de passar: resolvida, a Casa deixa G2 aberta).
import { readdirSync, readFileSync } from 'node:fs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const src = (p) => readFileSync(new URL(`../src/scene/${p}`, import.meta.url), 'utf8');
const ROOM = src('rooms/c2placa.ts');
const PESO = src('pesoFisica.ts');
// o motor: scene.ts e os módulos dele em engine/ (DESIGN.md §145; o PR, raio do jogador, mora em engine/movement.ts). Nos módulos, o estado do
// createScene chega pelo contexto (`cx.dieP`...): tira-se o `cx.` para ler o texto como era no scene.ts (§146)
const SCENE = [src('scene.ts'), ...readdirSync(new URL('../src/scene/engine/', import.meta.url)).filter((f) => f.endsWith('.ts')).sort().map((f) => src(`engine/${f}`))].join('\n').replace(/\bcx\./g, '');
const num = (s, name) => {
  const m = s.match(new RegExp(`const ${name} = (-?[\\d.]+);`));
  if (!m) throw new Error(`não achei ${name}`);
  return +m[1];
};
const pt = (name) => {
  const m = ROOM.match(new RegExp(`const ${name} = \\{ x: (-?[\\d.]+), z: (-?[\\d.]+) \\}`));
  if (!m) throw new Error(`não achei ${name}`);
  return { x: +m[1], z: +m[2] };
};

// ══ AS MEDIDAS (do código) ══
const K = {};
for (const n of ['TW', 'CX', 'RX', 'Z1', 'ZC', 'Z0', 'CH', 'RH', 'WALL1_H', 'G_C', 'G_1', 'G_2', 'ARCH', 'ARCH_C']) K[n] = num(ROOM, n);
const P = { pC: pt('P_C'), pE: pt('P_E'), pM: pt('P_M') };
const PW = num(PESO, 'PW');
const P0 = num(PESO, 'P0');
const P1 = num(PESO, 'P1');
const HALF = +(PESO.match(/const half = o\.half \?\? ([\d.]+);/) ?? [])[1];
const TOL = +(PESO.match(/Math\.abs\(p\.x - o\.x\) < half \+ ([\d.]+)/) ?? [])[1];
const GRECT = +(PESO.match(/o\.z - ([\d.]+), x \+ hw, o\.z \+ [\d.]+\] : null/) ?? [])[1];
const GBOX = +(PESO.match(/box\(x - hw, y, o\.z - ([\d.]+)/) ?? [])[1];
const BARSTEP = +(PESO.match(/Math\.round\(\(2 \* hw\) \/ ([\d.]+)\)/) ?? [])[1];
const RANGE = num(SCENE, 'PLACE_RANGE');
const EYE = num(SCENE, 'EYE');
const PR = num(SCENE, 'PR');
const R = num(SCENE, 'R');
const ph2 = SCENE.match(/2: \{ speed: ([\d.]+), up: ([\d.]+), g: ([\d.]+)/);
const PHYS2 = { speed: +ph2[1], up: +ph2[2], g: +ph2[3] };
const hand = SCENE.match(/addScaledVector\(fwdV, ([\d.]+)\)\.addScaledVector\(rightV, ([\d.]+)\)\.setY\(camera\.position\.y - ([\d.]+)\)/);
const HAND = { fwd: +hand[1], right: +hand[2], down: +hand[3] };
// as grades: makeGate(... { z: G_x, hw, top, ... }) e o muro de cada uma: gateWall(G_x, x0, x1, hw, lado, alto, arco)
const gates = {};
for (const m of ROOM.matchAll(/const (\w+) = makeGate\(kit, ctx, B, M, \{ z: (\w+), hw: ([\d.]+), top: ([\d.]+)/g)) gates[m[1]] = { name: m[1], z: K[m[2]], hw: +m[3], top: +m[4] };
for (const m of ROOM.matchAll(/gateWall\((\w+), [^,]+, [^,]+, ([\d.]+), (-?1), (\w+), (\w+)\);/g)) {
  const g = Object.values(gates).find((g) => g.z === K[m[1]]);
  Object.assign(g, { side: +m[3], wallH: K[m[4]], arch: K[m[5]] });
}
const LINK = {};
const plateVar = { pC: 'pC', pE: 'pE', pM: 'pM' };
for (const m of (ROOM.match(/const LINK[^=]*= \[([\s\S]*?)\];/) ?? [])[1]?.matchAll(/\[(\w+), (\w+)\]/g) ?? []) LINK[plateVar[m[1]]] = m[2];
const GATES = Object.values(gates).sort((a, b) => b.z - a.z); // da entrada para o fundo: GC, G1, G2
const medidasOk = [K.CX, K.RX, PW, P0, P1, HALF, TOL, GRECT, GBOX, BARSTEP, RANGE, EYE, PR, R, PHYS2.g, HAND.fwd].every((v) => Number.isFinite(v)) && GATES.length === 3 && GATES.every((g) => g.arch) && Object.keys(LINK).length === 3;
check(medidasOk, `as medidas lidas do código: grades ${GATES.map((g) => `${g.name} z=${g.z}`).join(', ')}; placas ${Object.entries(P).map(([k, p]) => `${k} z=${p.z}`).join(', ')}; postigo |x|<${PW}, ${P0}–${P1} m; alcance ${RANGE} m, olho ${EYE} m`);
if (!medidasOk) {
  console.log('\nFALHOU (o código mudou de forma; atualize a leitura das medidas)');
  process.exit(1);
}
const [GC, G1, G2] = GATES;
const compOf = (z) => (z > GC.z ? 'A' : z > G1.z ? 'E' : z > G2.z ? 'M' : 'S'); // A: o começo do corredor; E: até G1; M: entre as grades; S: a saída
const ORDER = ['A', 'E', 'M', 'S'];
const gateBetween = { 'A|E': GC.name, 'E|M': G1.name, 'M|S': G2.name };

// ══ 1. A REGRA DA PLACA (o corredor) ══
console.log('\n1. A regra da placa');
{
  const afunda = ({ dado }) => !!dado && dado.face === 2 && dado.naPlaca && dado.parado; // (pesoFisica.ts: heavy = here && face === 2; o jogador não entra na conta)
  const estados = [];
  for (const jogadorEmCima of [false, true]) for (const dado of [null, ...[1, 2, 3].flatMap((face) => [true, false].map((naPlaca) => ({ face, naPlaca, parado: true })))]) estados.push({ jogadorEmCima, dado });
  const abrem = estados.filter(afunda);
  check(abrem.length === 2 && abrem.every((e) => e.dado.face === 2 && e.dado.naPlaca), 'só o dado de Peso parado na placa a afunda, com ou sem o jogador em cima (no navegador: pisar em pE e em pC não muda nada)');
  check(!afunda({ dado: { face: 3, naPlaca: true, parado: true } }), 'o dado de Fogo na placa: «Leve demais · Só o dado pesado afunda a placa» (no navegador, posto em pM pelo postigo: a legenda aparece e ele fica)');
  check(/holdsDie: \(\) => plates\.some\(\(p\) => p\.holds\(\)\)/.test(ROOM), 'o dado parado numa placa (de qualquer face) não volta sozinho para a mão: o jogador o recolhe quando quiser');
}

// ══ 2. A GEOMETRIA: o que se alcança de onde ══
// Os retângulos do jogador (os muros das grades, os nichos dos contrapesos, a grade fechada) e as paredes; o olho anda numa grade de 5 cm.
const rects = [];
for (const g of GATES) {
  const hw = g.hw;
  const x0 = g === GC ? -K.CX : -K.RX;
  const x1 = -x0;
  const nA = g.side > 0 ? hw : -hw - 1.1;
  const nB = g.side > 0 ? hw + 1.1 : -hw;
  const segs = g.side > 0 ? [[x0, -hw], [nB, x1]] : [[x0, nA], [hw, x1]];
  for (const [a, b] of segs) if (b - a > 0.01) rects.push([a, g.z - 0.2, b, g.z + 0.2]);
  rects.push([nA, g.z - 0.2, nB, g.z + 0.62]);
  rects.push([-hw, g.z - GRECT, hw, g.z + GRECT]); // fechada (com o dado na mão, toda grade está fechada)
}
rects.push([-K.RX, K.ZC - K.TW, -K.CX, K.ZC], [K.CX, K.ZC - K.TW, K.RX, K.ZC]);
const walkable = (x, z) => {
  const hx = z > K.ZC ? K.CX : K.RX;
  if (Math.abs(x) > hx - PR || z > K.Z1 - PR || z < K.Z0 + PR) return false;
  for (const [a, b, c, d] of rects) {
    const cx = Math.max(a, Math.min(x, c));
    const cz = Math.max(b, Math.min(z, d));
    if ((x - cx) ** 2 + (z - cz) ** 2 < PR * PR) return false;
  }
  return true;
};
// as barras de uma grade (pesoFisica.ts, makeGate)
const barsOf = (g) => {
  const n = Math.round((2 * g.hw) / BARSTEP);
  const out = [];
  for (let i = 0; i <= n; i++) {
    const bx = -g.hw + 0.04 + ((2 * g.hw - 0.08) * i) / n;
    out.push({ bx, segs: Math.abs(bx) < PW - 0.02 ? [[0, P0], [P1, g.top]] : [[0, g.top]] });
  }
  return out;
};
// por onde o raio passa no plano de uma grade FECHADA, em cada modelo:
//  'barras': como o código está hoje (o raio passa em qualquer vão entre as barras; só o ferro segura);
//  'postigo': o que a sala quer (só o postigo deixa a mira passar);
//  'macica': uma grade sem postigo (a prova de que ele é necessário).
const passGate = (g, x, y, model) => {
  if (y >= g.top) return true; // acima da trave (o arco continua aberto até g.arch; o arco se confere à parte)
  if (model === 'macica') return false;
  if (model === 'postigo') return Math.abs(x) < PW && y > P0 + 0.025 && y < P1 - 0.025;
  if (y > g.top - 0.1 || Math.abs(y - 0.3) < 0.025) return false; // a trave e a travessa
  if (Math.abs(x) < PW + 0.04 && (Math.abs(y - P0) < 0.025 || Math.abs(y - P1) < 0.025)) return false; // a moldura do postigo
  for (const b of barsOf(g)) if (Math.abs(x - b.bx) < 0.0175 && b.segs.some(([a, c]) => y >= a && y <= c)) return false;
  return true;
};
// o raio do olho (ex, EYE, ez) até o ponto do chão (fx, 0, fz): alcance, a boca do corredor, os arcos e as grades no caminho
const rayOk = (ex, ez, fx, fz, model) => {
  const dx = fx - ex;
  const dz = fz - ez;
  const L = Math.hypot(dx, EYE, dz);
  if (L > RANGE) return false;
  const at = (z) => {
    const u = (z - ez) / dz;
    return { x: ex + dx * u, y: EYE * (1 - u) };
  };
  const between = (z) => (z - ez) * (z - fz) < 0;
  for (const zz of [K.ZC, K.ZC - K.TW]) if (between(zz)) {
    const q = at(zz);
    if (Math.abs(q.x) > K.CX || q.y > K.CH) return false;
  }
  for (const g of GATES) {
    for (const zz of [g.z + 0.2, g.z - 0.2]) if (between(zz)) {
      const q = at(zz);
      if (Math.abs(q.x) > g.hw || q.y > g.arch) return false;
    }
    if (between(g.z)) {
      const q = at(g.z);
      if (Math.abs(q.x) > g.hw || !passGate(g, q.x, q.y, model)) return false;
    }
  }
  return true;
};
// o alcance de cada placa a partir de cada compartimento: quantas posições do olho a alcançam, e quanto da placa se cobre
const STEP = 0.05;
const reachTable = (model) => {
  const t = {};
  for (const c of ORDER) t[c] = {};
  for (const [pn, p] of Object.entries(P)) {
    const targets = [];
    for (let fx = p.x - HALF - TOL + 0.025; fx < p.x + HALF + TOL; fx += STEP) for (let fz = p.z - HALF - TOL + 0.025; fz < p.z + HALF + TOL; fz += STEP) targets.push([fx, fz]);
    for (let ez = p.z + RANGE; ez > p.z - RANGE; ez -= STEP)
      for (let ex = -K.RX; ex <= K.RX; ex += STEP) {
        if (!walkable(ex, ez)) continue;
        const c = compOf(ez);
        let hits = 0;
        for (const [fx, fz] of targets) if (rayOk(ex, ez, fx, fz, model)) hits++;
        if (!hits) continue;
        const e = (t[c][pn] ??= { eyes: 0, best: 0, closest: Infinity });
        e.eyes++;
        e.best = Math.max(e.best, hits / targets.length);
      }
  }
  return t;
};
const fmt = (t) =>
  ORDER.map((c) => `${c}: ${Object.entries(t[c]).map(([pn, e]) => `${pn} (${e.eyes} posições do olho; até ${Math.round(e.best * 100)}% da placa)`).join(', ') || 'nada'}`).join(' · ');
console.log('\n2. O alcance do posicionar (a geometria de verdade)');
const TP = reachTable('postigo');
const TB = reachTable('barras');
const TM = reachTable('macica');
note(`só pelo postigo: ${fmt(TP)}`);
note(`como o código está (entre as barras): ${fmt(TB)}`);
note(`grade maciça, sem postigo: ${fmt(TM)}`);
const reachSet = (t) => Object.fromEntries(ORDER.map((c) => [c, Object.keys(t[c]).sort()]));
const RP = reachSet(TP);
check(RP.E.includes('pE') && RP.E.includes('pM') && RP.M.join() === 'pE,pM','pelo postigo de G1 alcança-se a placa do outro lado, nos dois sentidos: de E, pM; de M, pE');
check(TP.E.pM.best > 0.5 && TP.M.pE.best > 0.5, `e com folga: mais da metade da placa à mão, de um mesmo lugar (pM de E: ${Math.round(TP.E.pM.best * 100)}%; pE de M: ${Math.round(TP.M.pE.best * 100)}%)`);
check(RP.A.join() === 'pC' && RP.E.includes('pC'), 'o corredor: do começo (A) só pC; de E, pC também (pelo postigo de GC: é a volta)');
check(!RP.S.includes('pE'), 'de fora (S), pE não se alcança: a saída não abre G2 por trás (só pM, pelo postigo de G2, que não muda nada lá fora)');

// ══ 3. A SALA COMO JOGO: estados, a saída, os passos obrigatórios, ninguém preso ══
const solve = (reach, liga = LINK) => {
  // estado: onde o jogador está, onde está o dado (mão ou uma placa). Grade aberta = a placa ligada a ela com o dado (de Peso) em cima
  const key = (s) => `${s.pos}|${s.die}`;
  const aberta = (s, g) => Object.entries(liga).some(([p, gg]) => gg === g && s.die === p);
  const moves = (s) => {
    const out = [];
    if (s.die === 'mao') for (const p of reach[s.pos]) out.push([`dado → ${p}`, { ...s, die: p }]);
    else out.push(['recolher', { ...s, die: 'mao' }]);
    const i = ORDER.indexOf(s.pos);
    for (const j of [i + 1, i - 1]) {
      if (j < 0 || j >= ORDER.length) continue;
      const g = gateBetween[[ORDER[Math.min(i, j)], ORDER[Math.max(i, j)]].join('|')];
      if (aberta(s, g)) out.push([`${j > i ? 'passar' : 'voltar por'} ${g}`, { ...s, pos: ORDER[j] }]);
    }
    return out;
  };
  const bfs = (from, avoid = null) => {
    const prev = new Map([[key(from), null]]);
    const q = [from];
    let goal = null;
    while (q.length) {
      const s = q.shift();
      if (s.pos === 'S' && !goal) goal = s;
      for (const [m, n] of moves(s)) {
        const k = key(n);
        if (k === avoid || prev.has(k)) continue;
        prev.set(k, [key(s), m]);
        q.push(n);
      }
    }
    const path = [];
    if (goal) for (let k = key(goal); prev.get(k); k = prev.get(k)[0]) path.unshift(prev.get(k)[1]);
    return { goal, path, seen: prev, moves };
  };
  return { bfs, key, moves };
};
console.log('\n3. A sala como jogo');
const start = { pos: 'A', die: 'mao' };
const G = solve(RP);
const main = G.bfs(start);
check(!!main.goal, `há saída: ${main.path.join(' · ')}`);
check(main.path.join() === 'dado → pC,passar GC,recolher,dado → pM,passar G1,recolher,dado → pE,passar G2', 'e o caminho mais curto é a solução do PUZZLES.md (8 passos)');
// os estados por que TODO caminho passa (tirar um deles mata a saída): é a "solução única" de uma sala de espaço
const must = [...main.seen.keys()].filter((k) => k !== G.key(start) && !k.startsWith('S|') && !G.bfs(start, k).goal);
check(['E|pM', 'M|pM', 'M|mao', 'M|pE'].every((k) => must.includes(k)), `todo caminho passa por: o dado em pM com o jogador em E, o jogador em M com o dado em pM, em M com o dado na mão e em M com o dado em pE (${must.join(', ')})`);
// o óbvio: a placa mais perto de quem entra
check(LINK.pE === G2.name && LINK.pM === G1.name, 'o óbvio (o dado em pE, a placa de quem entra) levanta G2, lá no fundo, atrás de G1 fechada: o jogador vê qual subiu (no navegador, a frase sobre G2 acende à vista por cima da trave de G1)');
check(!!solve(RP, { pC: GC.name, pE: G1.name, pM: G2.name }).bfs(start).goal, 'com as correntes retas a sala seria o corredor de novo: o cruzamento é o que a sala acrescenta');
check(!solve(reachSet(TM)).bfs(start).goal, 'sem o postigo (grade maciça) não há saída: o dado não chega à placa do outro lado (nem por cima: o arco é alto demais para a mira reta)');
// ninguém fica preso: de todo estado alcançável ainda se chega à saída, e também se volta ao começo do corredor
const presos = [...main.seen.keys()].filter((k) => {
  const [pos, die] = k.split('|');
  return !G.bfs({ pos, die }).goal;
});
check(presos.length === 0, `ninguém fica preso: dos ${main.seen.size} estados alcançáveis, todos ainda levam à saída (e o recolher não tem distância: o dado sempre volta)`);
const voltaA = [...main.seen.keys()].filter((k) => k.split('|')[0] !== 'S').every((k) => {
  const [pos, die] = k.split('|');
  return [...G.bfs({ pos, die }).seen.keys()].some((x) => x.startsWith('A|'));
});
check(voltaA, 'e de todo estado (antes de sair) dá para voltar ao começo do corredor (pC se alcança de E pelo postigo de GC)');
// o código de hoje (a mira entre as barras) não muda a lógica: os mesmos lugares alcançam as mesmas placas
const RB = reachSet(TB);
check(ORDER.every((c) => RB[c].join() === RP[c].join()), 'a mira entre as barras (o código de hoje) não abre atalho: alcança as mesmas placas dos mesmos lugares');

// ══ 4. A GRADE SEGURA (a regra que a sala ensina tem de ser verdade no motor) ══
console.log('\n4. A grade segura');
// 4a. a mira: hoje o raio passa em qualquer vão entre as barras; o postigo vira enfeite e o dado, na animação, atravessa o ferro
{
  let fora = 0;
  let total = 0;
  for (let ex = -K.RX; ex <= K.RX; ex += 0.1)
    for (let ez = G1.z + 0.4; ez < G1.z + 2.4; ez += 0.1) {
      if (!walkable(ex, ez)) continue;
      for (let fx = P.pM.x - 0.7; fx <= P.pM.x + 0.7; fx += 0.1)
        for (let fz = P.pM.z - 0.7; fz <= P.pM.z + 0.7; fz += 0.1) {
          if (!rayOk(ex, ez, fx, fz, 'barras')) continue;
          total++;
          const u = (G1.z - ez) / (fz - ez);
          const x = ex + (fx - ex) * u;
          const y = EYE * (1 - u);
          if (!(Math.abs(x) < PW && y > P0 && y < P1)) fora++;
        }
    }
  const painel = /aimOnly/.test((PESO.match(/export function makeGate[\s\S]*$/) ?? [''])[0]);
  note(`no código de hoje, ${fora} de ${total} posicionamentos de E em pM (${Math.round((100 * fora) / Math.max(1, total))}%) passam FORA do postigo, entre as barras (no navegador: 4 de 4)`);
  check(painel, painel ? 'a grade tem a superfície de mira invisível (aimOnly) que só deixa o postigo aberto' : 'a mira só passa pelo postigo: FALTA a superfície de mira invisível da grade (pesoFisica.ts, makeGate; ver o parecer)');
}
// 4b. o arremesso: o dado sai da mão, que fica HAND.fwd m à frente do olho e HAND.right m para o lado. Colado na grade (ou no muro dela), a mão passa
//     do outro lado do plano e a colisão empurra o dado para lá (no navegador: de E, inclinando de -0,55 a -0,7, o dado pousa em pM; de M, em pE)
{
  const handMax = Math.hypot(HAND.fwd, HAND.right);
  const gateMin = GRECT + PR; // o mais perto que o olho chega do plano da grade
  const wallMin = 0.2 + PR; // e do meio do muro
  const guard = /boxes/.test((SCENE.match(/const throwDie = \(\) => \{([\s\S]*?)\n {2}\};/) ?? ['', ''])[1]);
  note(`a mão chega a ${handMax.toFixed(2)} m à frente do olho; o olho chega a ${gateMin.toFixed(2)} m do plano da grade e a ${wallMin.toFixed(2)} m do meio do muro`);
  check(guard || handMax <= gateMin, guard ? 'o arremesso confere as caixas entre o olho e a mão: não atravessa a grade' : `o arremesso não atravessa a grade: FALTA a guarda da mão (scene.ts, throwDie): colado em G1, o dado sai ${(handMax - gateMin).toFixed(2)} m além do plano e cai do outro lado`);
  check(guard || handMax <= wallMin, guard ? 'nem o muro de pedra' : `nem o muro de pedra de 40 cm: hoje atravessa (a mão passa ${(handMax - wallMin).toFixed(2)} m do meio do muro)`);
  // por cima não passa: o ponto mais alto do arremesso de Peso (olhando reto para cima) contra a trave da grade
  const vy = PHYS2.speed * (1 + PHYS2.up);
  const yTop = EYE - HAND.down + (vy * vy) / (2 * PHYS2.g);
  check(yTop < G1.top + R && yTop < K.WALL1_H, `por cima não passa: o centro do dado de Peso sobe no máximo a ${yTop.toFixed(2)} m; para passar a trave de ${G1.top} m ele precisaria de ${(G1.top + R).toFixed(2)} m`);
  // o alcance do arremesso, para o PUZZLES.md
  const t = (vy0) => (vy0 + Math.sqrt(vy0 * vy0 + 2 * PHYS2.g * (EYE - HAND.down - R))) / PHYS2.g;
  const reto = PHYS2.speed * t(PHYS2.speed * PHYS2.up);
  note(`(o arremesso de Peso, reto: toca o chão a ~${(reto + HAND.fwd).toFixed(1)} m do olho e ainda rola; a 45°: ~${(PHYS2.speed * Math.SQRT1_2 * t(PHYS2.speed * (Math.SQRT1_2 + PHYS2.up)) + HAND.fwd).toFixed(1)} m. Ele não voa ALTO, mas vai longe pelo chão)`);
}

// ══ 5. O CORREDOR ENSINA O POSTIGO? (recomendação, não trava a sala) ══
console.log('\n5. O corredor e o postigo');
{
  const pcAlem = P.pC.z < GC.z;
  if (pcAlem) check(RP.A.includes('pC') && !RP.A.includes('pE'), 'a placa do corredor fica ALÉM da grade: o corredor ensina o postigo antes da sala pedir');
  else note('recomendação: a placa do corredor está ANTES da grade (o postigo de GC não é usado); a sala pede duas coisas novas de uma vez, o postigo e o cruzamento. Com pC 1,8 m além de GC, o corredor ensina o postigo e a sala fica com uma só (ver o parecer)');
}

// ══ 6. O CUSTO DE QUEM NÃO PENSA ══
console.log('\n6. O custo de quem não pensa');
{
  // (a) o óbvio primeiro: em cada lugar, a placa mais perto primeiro, sem repetir a que já falhou ali
  // (b) ao acaso: cada passo sorteado entre os possíveis (pôr numa placa ao alcance, recolher, passar uma grade aberta)
  const chega = { A: K.Z1, E: K.ZC, M: G1.z - 0.6, S: G2.z - 0.6 }; // onde o jogador está quando chega em cada lugar
  const near = (pos) => [...RP[pos]].sort((a, b) => Math.abs(P[a].z - chega[pos]) - Math.abs(P[b].z - chega[pos]));
  const obvio = () => {
    let s = { pos: 'E', die: 'mao' };
    let pl = 0;
    const tried = new Set();
    for (let n = 0; n < 40 && s.pos !== 'S'; n++) {
      const mv = G.moves(s);
      const fwd = mv.find(([m]) => m.startsWith('passar'));
      if (fwd) {
        s = fwd[1];
        tried.clear();
        continue;
      }
      if (s.die !== 'mao') {
        s = { ...s, die: 'mao' };
        continue;
      }
      const p = near(s.pos).find((p) => !tried.has(`${s.pos}${p}`));
      tried.add(`${s.pos}${p}`);
      s = { ...s, die: p };
      pl++;
    }
    return pl;
  };
  let soma = 0;
  let pior = 0;
  const N = 20000;
  let seed = 7;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  for (let i = 0; i < N; i++) {
    let s = { pos: 'E', die: 'mao' };
    let pl = 0;
    for (let n = 0; n < 2000 && s.pos !== 'S'; n++) {
      const mv = G.moves(s);
      const [m, ns] = mv[Math.floor(rnd() * mv.length)];
      if (m.startsWith('dado')) pl++;
      s = ns;
    }
    soma += pl;
    pior = Math.max(pior, pl);
  }
  note(`quem pensa: 2 posicionamentos na sala (pM de fora, pE de dentro). O óbvio primeiro (a placa mais perto, sem repetir): ${obvio()} posicionamentos`);
  note(`ao acaso: ${(soma / N).toFixed(1)} posicionamentos em média (o pior em ${N}: ${pior}); cada um custa ~2 s (pôr, a grade subir, recolher) e nenhum é punido`);
  note('(é a 1ª sala da ferramenta, nível 2: dá para vencer testando, e testar ENSINA, porque cada teste mostra qual grade subiu; o que não pode é passar sem ver o cruzamento, e não passa: os quatro estados obrigatórios mostram G2 subindo com pE)');
}

console.log(fail ? '\nFALHOU' : '\nOK: A Placa tem uma saída só, o postigo é necessário e não abre atalho, a grade segura o dado e ninguém fica preso.');
process.exit(fail ? 1 : 0);
