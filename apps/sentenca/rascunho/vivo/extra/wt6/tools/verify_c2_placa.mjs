// Verifica «A Placa» (capítulo 2, sala 1; a 1ª introdução do Peso, refeita pela régua: docs/DIFICULDADE.md §20; DESIGN.md §171;
// rooms/c2placa.ts). Uso: node tools/verify_c2_placa.mjs
// A sala é de ESPAÇO (um caminho de ações), só com o Peso: o corredor (GC e pC) e o salão com três grades (G1, G2, G3), uma janela gradeada, quatro
// placas (Pa, Pb, Pc, Pd) e o PAR das soleiras cruzadas (G1 e G3: uma sempre aberta, e fica como o dado a deixou).
// Este verificador LÊ a sala (o bloco JSON entre `const SALA = ` e `; // fim da SALA`) e as medidas do motor (o olho, o alcance, o raio do jogador,
// o postigo, a placa, a física do dado de Peso) e prova, com a geometria de verdade:
//   1. de onde se alcança cada placa (o raio do posicionar: o olho a 1,6 m, 3,2 m, só pelo postigo das grades fechadas e da janela), com a folga;
//   2. que o dado arremessado não atravessa grade fechada, janela nem muro, e que arremessar por uma grade aberta não abre atalho;
//   3. a sala como jogo (onde está o jogador, onde está o dado, qual grade do par está aberta): a saída, a solução (única no essencial), os estados
//      por que todo caminho passa, as cinco placas necessárias, ninguém preso;
//   4. a ideia: sem o par não há saída; os hábitos (o do corredor, «a porta primeiro») não saem; quem pensa pela metade fica preso;
//   5. a sorte (L1, sala de espaço): o plano ao acaso, o andarilho cego, o testador «um por um» (o da s3) e o explorador que mapeia tudo;
//   6. a nota na régua.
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
const SCENE = [src('scene.ts'), ...readdirSync(new URL('../src/scene/engine/', import.meta.url)).filter((f) => f.endsWith('.ts')).sort().map((f) => src(`engine/${f}`))].join('\n').replace(/\bcx\./g, '');
const num = (s, name) => {
  const m = s.match(new RegExp(`const ${name} = (-?[\\d.]+);`));
  if (!m) throw new Error(`não achei ${name}`);
  return +m[1];
};
const t0 = Date.now();

// ══ AS MEDIDAS ══
const a0 = ROOM.indexOf('\nconst SALA = ') + 1;
const a1 = ROOM.indexOf('; // fim da SALA', a0);
if (a0 < 1 || a1 < 0) throw new Error('não achei o bloco SALA em rooms/c2placa.ts');
const SALA = JSON.parse(ROOM.slice(a0 + 'const SALA = '.length, a1));
const { RX, CX, Z1, ZC, Z0, CH, RH, TW } = SALA.sala;
const { W1z, W2x, W3z } = SALA.muros;
const WH = SALA.muros.alto;
const WT = SALA.muros.esp / 2;
const GD = SALA.grades;
const J = SALA.janela;
const PL = Object.fromEntries(SALA.placas.map((p) => [p.id, p]));
const PIDS = SALA.placas.map((p) => p.id);
const PW = num(PESO, 'PW'), P0 = num(PESO, 'P0'), P1 = num(PESO, 'P1');
const HALF = +(PESO.match(/const half = o\.half \?\? ([\d.]+);/) ?? [])[1];
const TOL = +(PESO.match(/Math\.abs\(p\.x - o\.x\) < half \+ ([\d.]+)/) ?? [])[1];
const RANGE = num(SCENE, 'PLACE_RANGE');
const EYE = num(SCENE, 'EYE');
const PR = num(SCENE, 'PR');
const R = num(SCENE, 'R');
const ph2 = SCENE.match(/2: \{ speed: ([\d.]+), up: ([\d.]+), g: ([\d.]+), e: ([\d.]+), fr: ([\d.]+)/);
const PHYS2 = { speed: +ph2[1], up: +ph2[2], g: +ph2[3], fr: +ph2[5] };
const hand = SCENE.match(/addScaledVector\(fwdV, ([\d.]+)\)\.addScaledVector\(rightV, ([\d.]+)\)\.setY\(camera\.position\.y - ([\d.]+)\)/);
const HAND = { fwd: +hand[1], right: +hand[2], down: +hand[3] };
const TOPG = +(ROOM.match(/const G1 = makeGate\([^)]*top: ([\d.]+), rise: ([\d.]+)/) ?? [])[1];
const RISE = +(ROOM.match(/const G1 = makeGate\([^)]*top: ([\d.]+), rise: ([\d.]+)/) ?? [])[2];
const PIER_Z = JSON.parse((ROOM.match(/const PIER_Z = (\[[^\]]+\]);/) ?? [])[1] ?? 'null');
const ok0 = [PW, P0, P1, HALF, TOL, RANGE, EYE, PR, R, PHYS2.g, HAND.fwd, TOPG, RISE].every(Number.isFinite) && PIER_Z;
check(ok0, `as medidas lidas: alcance ${RANGE} m, olho ${EYE} m, raio do jogador ${PR} m; postigo |u| < ${PW}, ${P0}–${P1} m; placa ±${HALF} (+${TOL}); a trave ${TOPG} m, sobe ${RISE} m`);
check(SALA.postigo.PW === PW && SALA.postigo.P0 === P0 && SALA.postigo.P1 === P1, 'a janela usa o mesmo postigo das grades (o bloco SALA e pesoFisica.ts dizem o mesmo)');
if (!ok0) {
  console.log('\nFALHOU (o código mudou de forma; atualize a leitura das medidas)');
  process.exit(1);
}
check(/axis: 'x'/.test(ROOM) && /axis\?: 'x'/.test(PESO), 'G2 é a grade do muro longitudinal (makeGate com axis: \'x\')');

// ══ A GEOMETRIA ══
// compartimentos: K (o corredor antes de GC), E (o corredor depois de GC e o salão), A (o meio), B (a galeria), S (depois de G3: a porta)
const COMPS = ['K', 'E', 'A', 'B', 'S'];
const compOf = (x, z) => {
  if (z > ZC - TW) return z > GD.GC.c ? 'K' : 'E';
  if (z > W1z - WT) return 'E';
  if (z > W3z + WT) return x < W2x ? 'A' : 'B';
  return 'S';
};
// as grades: o vão no muro (u ao longo dele) e o lado do contrapeso
const muroDe = { GC: { axis: 'z', c: GD.GC.c }, G1: { axis: 'z', c: W1z }, G2: { axis: 'x', c: W2x }, G3: { axis: 'z', c: W3z } };
// os nichos dos contrapesos (ninguém entra) e os pilares
const noWalk = [];
for (const id of ['G1', 'G2', 'G3']) {
  const g = GD[id];
  const a = g.u + g.lado * g.hw, b = g.u + g.lado * (g.hw + 1.1);
  const front = id === 'G2' ? -1 : 1;
  const [r0, r1] = front > 0 ? [-WT, 0.62] : [-0.62, WT];
  const c = muroDe[id].c;
  if (muroDe[id].axis === 'z') noWalk.push([Math.min(a, b), c + r0, Math.max(a, b), c + r1]);
  else noWalk.push([c + r0, Math.min(a, b), c + r1, Math.max(a, b)]);
}
for (const s of [-1, 1]) for (const z of PIER_Z) noWalk.push([s * (RX - 0.22) - 0.75, z - 0.75, s * (RX - 0.22) + 0.75, z + 0.75]);
// GC (o corredor): o nicho do lado direito
noWalk.push([GD.GC.hw, GD.GC.c - 0.2, GD.GC.hw + 1.1, GD.GC.c + 0.62]);
const walkable = (x, z) => {
  const r = PR;
  if (z > ZC - TW) {
    if (Math.abs(x) > CX - r || z > Z1 - r) return false;
    if (Math.abs(z - GD.GC.c) < 0.2 + r) return false;
    if (z > ZC - r && false) return false;
  } else {
    if (Math.abs(x) > RX - r || z < Z0 + r) return false;
    if (z > ZC - TW - r && Math.abs(x) > CX - r) return false; // (o muro da frente do salão, fora da boca do corredor)
    if (Math.abs(z - W1z) < WT + r) return false;
    if (Math.abs(z - W3z) < WT + r) return false;
    if (z < W1z && z > W3z && Math.abs(x - W2x) < WT + r) return false;
  }
  for (const [a, b, c, d] of noWalk) {
    const cx = Math.max(a, Math.min(x, c)), cz = Math.max(b, Math.min(z, d));
    if ((x - cx) ** 2 + (z - cz) ** 2 < r * r) return false;
  }
  return true;
};
// os muros que o raio cruza: cada um com os vãos (o arco de uma grade, a janela, a boca do corredor)
const WALLS = [
  { axis: 'z', c: GD.GC.c, t: 0.2, from: -CX, to: CX, h: CH, ops: [{ uc: 0, hw: GD.GC.hw, top: GD.GC.arco, bot: 0, gate: 'GC' }] },
  { axis: 'z', c: ZC - TW / 2, t: TW / 2, from: -RX, to: RX, h: RH, ops: [{ uc: 0, hw: CX, top: CH, bot: 0, gate: null }] },
  { axis: 'z', c: W1z, t: WT, from: -RX, to: RX, h: WH, ops: [{ uc: GD.G1.u, hw: GD.G1.hw, top: GD.G1.arco, bot: 0, gate: 'G1' }, { uc: J.x, hw: J.hw, top: J.alto, bot: J.baixo, gate: 'JAN' }] },
  { axis: 'x', c: W2x, t: WT, from: W3z + WT, to: W1z - WT, h: WH, ops: [{ uc: GD.G2.u, hw: GD.G2.hw, top: GD.G2.arco, bot: 0, gate: 'G2' }] },
  { axis: 'z', c: W3z, t: WT, from: -RX, to: RX, h: RH, ops: [{ uc: GD.G3.u, hw: GD.G3.hw, top: GD.G3.arco, bot: 0, gate: 'G3' }] },
];
const PLY = 0.07; // o alto da laje da placa
// o raio do olho (ex, EYE, ez) ao ponto (fx, PLY, fz): `open` = as grades abertas; `range` = o alcance (Infinity: só a geometria)
const rayOk = (ex, ez, fx, fz, open, range = RANGE) => {
  const dx = fx - ex, dz = fz - ez, dy = PLY - EYE;
  if (Math.hypot(dx, dy, dz) > range) return false;
  for (const w of WALLS) {
    const d = w.axis === 'z' ? dz : dx;
    const e = w.axis === 'z' ? ez : ex;
    const f = w.axis === 'z' ? fz : fx;
    for (const off of [-w.t, 0, w.t]) {
      const c = w.c + off;
      if ((e - c) * (f - c) >= 0) continue;
      const u = (c - e) / d;
      const y = EYE + dy * u;
      const a = w.axis === 'z' ? ex + dx * u : ez + dz * u;
      if (a < w.from || a > w.to) continue;
      if (y > w.h) continue;
      const op = w.ops.find((o) => Math.abs(a - o.uc) < o.hw && y < o.top && y > o.bot);
      if (!op) return false;
      if (off === 0 && op.gate) {
        if (open.has(op.gate)) {
          if (y > RISE) return false; // (a grade aberta: o ferro subiu RISE; o vão embaixo dele)
        } else if (!(Math.abs(a - op.uc) < PW && y > P0 + 0.025 && y < P1 - 0.025)) return false; // (fechada, ou a janela: só o postigo)
      }
    }
  }
  return true;
};
// de que compartimentos se alcança cada placa, com as grades `open` abertas: em cada lugar do olho (grade de `step`), a fração da placa ao alcance;
// e a FOLGA de onde não se alcança: quanto falta (3D) para o mais perto que a geometria deixaria passar
const STEP = 0.05;
const reachTable = (open) => {
  const out = {};
  for (const id of PIDS) {
    const p = PL[id];
    const h = HALF + TOL;
    const tg = [];
    for (let fx = p.x - h + 0.025; fx < p.x + h; fx += 0.05) for (let fz = p.z - h + 0.025; fz < p.z + h; fz += 0.05) tg.push([fx, fz]);
    const r = {};
    for (let ez = Math.min(Z1, p.z + RANGE + 1); ez >= Math.max(Z0, p.z - RANGE - 1); ez -= STEP)
      for (let ex = -RX; ex <= RX + 1e-9; ex += STEP) {
        if (Math.abs(ex - p.x) > RANGE + 1 || !walkable(ex, ez)) continue;
        const c = compOf(ex, ez);
        let hits = 0, best = Infinity;
        for (const [fx, fz] of tg) {
          if (rayOk(ex, ez, fx, fz, open)) hits++;
          const d = Math.hypot(fx - ex, PLY - EYE, fz - ez);
          if (d < best && d < RANGE + 1.2 && rayOk(ex, ez, fx, fz, open, Infinity)) best = d;
        }
        const e = (r[c] ??= { eyes: 0, frac: 0, minD: Infinity });
        if (hits) { e.eyes++; e.frac = Math.max(e.frac, hits / tg.length); }
        e.minD = Math.min(e.minD, best);
      }
    out[id] = r;
  }
  return out;
};
const reachSets = (t) => Object.fromEntries(PIDS.map((id) => [id, COMPS.filter((c) => t[id][c]?.eyes > 0)]));

console.log('\n1. De onde se alcança cada placa (o raio do posicionar, as grades fechadas e o par como está)');
const PAR = SALA.par.grades;
const TAB = {};
const RS = {};
for (const g of PAR) {
  TAB[g] = reachTable(new Set([g]));
  RS[g] = reachSets(TAB[g]);
}
const fmtR = (t) =>
  PIDS.map((id) => `${id}: ${COMPS.map((c) => (t[id][c] ? (t[id][c].eyes ? `${c} ${Math.round(t[id][c].frac * 100)}%` : t[id][c].minD < Infinity ? `(${c} falta ${(t[id][c].minD - RANGE).toFixed(2)} m)` : '') : '')).filter(Boolean).join(', ')}`).join(' · ');
note(`com G3 aberta: ${fmtR(TAB.G3)}`);
note(`com G1 aberta: ${fmtR(TAB.G1)}`);
const QUER = { pC: 'EK', Pa: 'E', Pb: 'B', Pc: 'BE', Pd: 'ABE' };
for (const id of PIDS) {
  const g3 = RS.G3[id].slice().sort().join(''), g1 = RS.G1[id].slice().sort().join('');
  // (com G1 aberta, E e A são um lugar só: alcançar de A pelo arco aberto é o mesmo que andar até E e pôr dali; a regra é a mesma)
  const g1ok = g1.replace('A', '') === QUER[id].replace('A', '') || g1 === QUER[id];
  check(g3 === QUER[id] && g1ok, `${id} (abre ${PL[id].abre}) se alcança de ${QUER[id].split('').join(', ')}${g1 !== g3 ? ` (com G1 aberta: ${g1.split('').join(', ')})` : ''}`);
}
// a folga do que NÃO se alcança, e o quanto se alcança do que se alcança
{
  let minF = Infinity, onde = '';
  let minA = Infinity, ondeA = '';
  // (com uma grade do par aberta, os dois lados dela são um lugar só: alcançar pelo arco aberto é o mesmo que andar e pôr; a folga não conta ali)
  const junto = { G1: ['E', 'A'], G3: ['A', 'S'] };
  for (const g of PAR)
    for (const id of PIDS)
      for (const c of COMPS) {
        const e = TAB[g][id][c];
        if (!e) continue;
        const em = compOf(PL[id].x, PL[id].z);
        if (junto[g].includes(c) && junto[g].includes(em)) continue;
        if (e.eyes) { if (e.frac < minA) { minA = e.frac; ondeA = `${id} de ${c}`; } }
        else if (e.minD < Infinity && e.minD - RANGE < minF) { minF = e.minD - RANGE; onde = `${id} de ${c} (com ${g} aberta)`; }
      }
  check(minF >= 0.15, `a folga: o que não se alcança fica a pelo menos ${minF.toFixed(2)} m além do alcance (a menor: ${onde}; o jogador não chega mais perto: o raio dele, ${PR} m, e os muros)`);
  check(minA >= 0.4, `e o que se alcança, com folga: de um lugar só, pelo menos ${Math.round(minA * 100)}% da placa à mão (a menor: ${ondeA})`);
}
// as placas dentro do compartimento delas, longe das paredes e dos nichos
{
  const dentro = PIDS.every((id) => {
    const p = PL[id];
    const h = HALF + 0.08; // (a moldura)
    for (const [x, z] of [[p.x - h, p.z - h], [p.x + h, p.z + h], [p.x - h, p.z + h], [p.x + h, p.z - h]]) {
      if (compOf(x, z) !== compOf(p.x, p.z)) return false;
      if (z <= ZC - TW && Math.abs(x) > RX) return false;
      if (z > ZC - TW && (Math.abs(x) > CX || z > Z1)) return false;
      if (z < Z0) return false;
    }
    for (const [a, b, c, d] of noWalk) if (p.x + h > a && p.x - h < c && p.z + h > b && p.z - h < d) return false;
    return true;
  });
  check(dentro, `as placas: ${PIDS.map((id) => `${id} em ${compOf(PL[id].x, PL[id].z)}`).join(', ')}, cada uma inteira dentro do compartimento dela, sem encostar em parede, nicho ou pilar`);
}

console.log('\n2. O dado arremessado');
{
  const vy = PHYS2.speed * (1 + PHYS2.up);
  const yTop = EYE - HAND.down + (vy * vy) / (2 * PHYS2.g);
  check(yTop < TOPG + R && yTop < WH - R, `não voa por cima: o centro do dado de Peso sobe no máximo a ${yTop.toFixed(2)} m (passar a trave pediria ${(TOPG + R).toFixed(2)} m; os muros têm ${WH} m, e em cima da janela há parede)`);
  // a caixa do dado: a grade fechada inteira (postigo inclusive) e a janela inteira
  check(/const dieBox = boxUV\(-hw, hw, y, y \+ top, -0\.07, 0\.07\)/.test(PESO), 'a grade fechada segura o dado arremessado no arco todo, postigo inclusive (a caixa do dado cobre o ferro inteiro): pelo postigo só se POSICIONA');
  check(/const box: Box = \{ min: new THREE\.Vector3\(x - hw, bot, z - 0\.07\), max: new THREE\.Vector3\(x \+ hw, top, z \+ 0\.07\) \}/.test(ROOM), 'a janela também (a caixa do dado cobre o vão inteiro)');
  // o alcance do arremesso (o voo e o que rola), para a nota
  const t = (vy0) => (vy0 + Math.sqrt(vy0 * vy0 + 2 * PHYS2.g * (EYE - HAND.down - R))) / PHYS2.g;
  let maxD = 0;
  for (let a = 0; a <= 80; a += 2) {
    const r = (a * Math.PI) / 180;
    const vh = PHYS2.speed * Math.cos(r);
    const d = HAND.fwd + vh * t(PHYS2.speed * (Math.sin(r) + PHYS2.up)) + vh / PHYS2.fr;
    maxD = Math.max(maxD, d);
  }
  note(`(o arremesso de Peso vai no máximo a ~${maxD.toFixed(1)} m do olho, com o que rola: o atrito dele, ${PHYS2.fr}, para em menos de 1 m)`);
  // por uma grade ABERTA: com o dado na mão, a única aberta é a do par; pôr (ou arremessar) por ela é o mesmo que andar e pôr, a não ser que a placa
  // feche a própria grade por onde o dado passou. As que fecham uma grade do par são as da OUTRA grade do par: nenhuma fica num compartimento
  // vizinho da grade que ela fecha (a não ser S, que já é a saída)
  const viz = { G1: ['E', 'A'], G3: ['A', 'S'] };
  const fecha = SALA.placas.filter((p) => PAR.includes(p.abre)).map((p) => ({ id: p.id, fecha: PAR.find((g) => g !== p.abre), em: compOf(p.x, p.z) }));
  const atalho = fecha.filter((f) => viz[f.fecha].includes(f.em) && f.em !== 'S' && viz[f.fecha].filter((c) => c !== f.em && c !== 'S').length > 0);
  check(atalho.length === 0, `pela grade aberta do par não há atalho: ${fecha.map((f) => `${f.id} (fecha ${f.fecha}) está em ${f.em}`).join('; ')}; nenhuma se alcança do outro lado da grade que ela fecha${atalho.length ? ': FALHA em ' + atalho.map((f) => f.id).join(', ') : ''}`);
  note('(G2 e GC só abrem com o dado numa placa delas: com ele na mão estão fechadas, e o arremesso não passa)');
}

// ══ 3. A SALA COMO JOGO ══
console.log('\n3. A sala como jogo (onde está o jogador · onde está o dado · qual grade do par está aberta)');
const DIE = ['mão', ...PIDS];
const NS = COMPS.length * DIE.length * 2;
const enc = (pos, die, par) => (pos * DIE.length + die) * 2 + par;
const dec = (s) => ({ par: s & 1, die: (s >> 1) % DIE.length, pos: Math.floor((s >> 1) / DIE.length) });
const PARG = PAR; // [G1, G3]
const ADJ = { GC: ['K', 'E'], G1: ['E', 'A'], G2: ['A', 'B'], G3: ['A', 'S'] };
const build = (o = {}) => {
  // o: { semPar, semPlacas: Set, reach: (par) => sets, abre: {id: grade} }
  const reach = o.reach ?? ((pi) => RS[PARG[pi]]);
  const abre = o.abre ?? Object.fromEntries(PIDS.map((id) => [id, PL[id].abre]));
  const sem = o.semPlacas ?? new Set();
  const acts = [];
  const open = (g, die, par) => {
    if (!o.semPar && PARG.includes(g)) return PARG[par] === g;
    return die > 0 && abre[DIE[die]] === g;
  };
  for (let s = 0; s < NS; s++) {
    const { pos, die, par } = dec(s);
    const a = [];
    if (COMPS[pos] !== 'S') {
      if (die === 0) {
        for (let d = 1; d < DIE.length; d++) {
          const id = DIE[d];
          if (sem.has(id) || !reach(par)[id].includes(COMPS[pos])) continue;
          const np = !o.semPar && PARG.includes(abre[id]) ? PARG.indexOf(abre[id]) : par;
          a.push([`dado em ${id}`, enc(pos, d, np), 'pôr', reach(par)[id].includes(compOf(PL[id].x, PL[id].z)) && compOf(PL[id].x, PL[id].z) === COMPS[pos]]);
        }
      } else a.push(['recolher', enc(pos, 0, par), 'recolher']);
      for (const [g, [c1, c2]] of Object.entries(ADJ)) {
        const here = COMPS[pos];
        if (here !== c1 && here !== c2) continue;
        if (open(g, die, par)) a.push([`${here}→${here === c1 ? c2 : c1}`, enc(COMPS.indexOf(here === c1 ? c2 : c1), die, par), 'andar', g]);
      }
    }
    acts.push(a);
  }
  const start = enc(0, 0, PARG.indexOf(SALA.par.inicio));
  const isGoal = (s) => COMPS[dec(s).pos] === 'S';
  return { acts, start, isGoal };
};
const bfs = (G, avoid = () => false) => {
  const prev = new Map([[G.start, null]]);
  const q = [G.start];
  let goal = null;
  for (let i = 0; i < q.length; i++) {
    const s = q[i];
    if (G.isGoal(s)) { goal = s; break; }
    for (const [m, n] of G.acts[s]) if (!prev.has(n) && !avoid(n)) { prev.set(n, [s, m]); q.push(n); }
  }
  const path = [];
  if (goal !== null) for (let k = goal; prev.get(k); k = prev.get(k)[0]) path.unshift(prev.get(k)[1]);
  return { goal, path, seen: prev };
};
const show = (s) => { const d = dec(s); return `${COMPS[d.pos]}|${DIE[d.die]}|${PARG[d.par]} aberta`; };
const G = build();
const main = bfs(G);
check(main.goal !== null, `há saída, em ${main.path.length} ações: ${main.path.join(' · ')}`);
const SOL = ['dado em pC', 'K→E', 'recolher', 'dado em Pd', 'recolher', 'dado em Pa', 'E→A', 'A→B', 'recolher', 'dado em Pc', 'recolher', 'dado em Pb', 'B→A', 'A→S'];
check(main.path.join() === SOL.join(), 'e o caminho mais curto é a solução do PUZZLES.md (14 ações; 11 no salão)');
// todos os caminhos mínimos: só diferem em recolher antes do último passo
{
  const dist = new Map([[G.start, 0]]);
  const q = [G.start];
  for (let i = 0; i < q.length; i++) for (const [, n] of G.acts[q[i]]) if (!dist.has(n)) { dist.set(n, dist.get(q[i]) + 1); q.push(n); }
  const L = main.path.length;
  const paths = [];
  const rec = (s, p) => { if (G.isGoal(s)) { paths.push(p); return; } for (const [m, n] of G.acts[s]) if (dist.get(n) === dist.get(s) + 1 && dist.get(n) <= L) rec(n, [...p, m]); };
  rec(G.start, []);
  const placements = new Set(paths.map((p) => p.filter((m) => m.startsWith('dado')).join(',')));
  check(placements.size === 1, `a solução é única no essencial: ${paths.length === 1 ? 'um caminho mínimo só' : `${paths.length} caminhos mínimos, todos`} com as colocações pC, Pd, Pa, Pc, Pb, nessa ordem (os mais longos só acrescentam idas e voltas ou um recolher a mais)`);
}
// os estados por que TODO caminho passa (tirar um deles mata a saída)
const reach0 = [...main.seen.keys()];
const allSeen = (() => { const sn = new Set([G.start]); const q = [G.start]; for (let i = 0; i < q.length; i++) for (const [, n] of G.acts[q[i]]) if (!sn.has(n)) { sn.add(n); q.push(n); } return [...sn]; })();
const must = allSeen.filter((s) => s !== G.start && !G.isGoal(s) && bfs(G, (n) => n === s).goal === null);
const MUST = ['E|Pd|G1 aberta', 'E|Pa|G1 aberta', 'B|Pa|G1 aberta', 'B|mão|G1 aberta', 'B|Pc|G3 aberta', 'B|mão|G3 aberta', 'B|Pb|G3 aberta', 'A|Pb|G3 aberta'];
check(MUST.every((m) => must.map(show).includes(m)), `todo caminho passa por: ${must.map(show).join(' · ')}`);
// cada placa é necessária
for (const id of PIDS) check(bfs(build({ semPlacas: new Set([id]) })).goal === null, `sem ${id} não há saída`);
// ninguém fica preso: de todo estado alcançável ainda se chega à saída, e se volta ao começo do corredor
{
  const presos = allSeen.filter((s) => !G.isGoal(s) && bfs({ ...G, start: s }).goal === null);
  check(presos.length === 0, `ninguém fica preso: dos ${allSeen.length} estados alcançáveis, todos ainda levam à saída (a sala não tem estado sem saída; ver a L3 no fim)`);
  const volta = allSeen.filter((s) => !G.isGoal(s)).every((s) => { const r = bfs({ ...G, start: s, isGoal: (n) => COMPS[dec(n).pos] === 'K' }); return r.goal !== null; });
  check(volta, 'e de todo estado (antes de sair) se volta ao começo do corredor');
}

// ══ 4. A IDEIA ══
console.log('\n4. A ideia: a grade também pesa (o par das soleiras)');
check(bfs(build({ semPar: true })).goal === null, 'sem o par (G1 e G3 como grades comuns: abertas só com o dado na placa delas), não há saída: é preciso G1 aberta e G2 aberta ao mesmo tempo, e o dado é um só');
check(G.acts[G.start].length === 1, 'o começo: G3 aberta e G1 fechada (a porta à vista, por trás de G1, e a grade dela aberta)');
{
  // «a porta primeiro»: de E, o dado em Pc (pela janela) abre G3 e fecha G1: volta ao começo
  const e0 = enc(1, 0, PARG.indexOf('G3'));
  const toPc = G.acts[e0].find(([m]) => m === 'dado em Pc');
  check(toPc && dec(toPc[1]).par === PARG.indexOf('G3') && !G.acts[toPc[1]].some(([m]) => m === 'E→A'), '«a porta primeiro» (o dado em Pc, que se vê pela janela, abre a grade da porta): de E, G1 continua fechada; não se entra em A');
  const e1 = enc(1, 0, PARG.indexOf('G1'));
  const toPc1 = G.acts[e1].find(([m]) => m === 'dado em Pc');
  check(toPc1 && dec(toPc1[1]).par === PARG.indexOf('G3'), 'e com G1 aberta, o dado em Pc (de E) a FECHA: a grade da porta só se abre com proveito de B, o lugar que só se alcança pelo caminho certo');
  // de A não se abre G3
  const deA = [0, 1].every((pi) => !RS[PARG[pi]].Pc.includes('A'));
  check(deA, 'de A (o meio, onde fica G3), a placa de G3 não se alcança: nem pelo postigo de G2');
}
// os hábitos, como estratégias: andam até travar num ciclo sem sair
const policy = (name, pick) => {
  let s = G.start;
  const vistos = new Map();
  for (let n = 0; n < 400; n++) {
    if (G.isGoal(s)) return { sai: true, n };
    const k = s;
    vistos.set(k, (vistos.get(k) ?? 0) + 1);
    if (vistos.get(k) > 3) return { sai: false, n, ciclo: show(s) };
    const a = pick(s, G.acts[s]);
    if (!a) return { sai: false, n, ciclo: show(s) };
    s = a[1];
  }
  return { sai: false, n: 400 };
};
{
  // o hábito do corredor: em cada lugar, o dado na placa do OUTRO lado da grade da frente (pelo postigo), passar, recolher
  const ordemFrente = { K: 'E', E: 'A', A: 'S', B: 'A' };
  const h1 = policy('corredor', (s, as) => {
    const { pos, die } = dec(s);
    const here = COMPS[pos];
    const frente = ordemFrente[here];
    if (die === 0) {
      const alem = as.filter(([m]) => m.startsWith('dado') && compOf(PL[m.slice(8)].x, PL[m.slice(8)].z) !== here);
      const passa = as.find(([m]) => m === `${here}→${frente}`);
      if (passa) return passa;
      return alem[0] ?? as.find(([m]) => m.startsWith('dado'));
    }
    const passa = as.find(([m]) => m === `${here}→${frente}`);
    if (passa) return passa;
    return as.find(([m]) => m === 'recolher');
  });
  check(!h1.sai, `o hábito do corredor («a placa do outro lado da grade da frente; passar; recolher»): não sai (gira em ${h1.ciclo})`);
  // «a porta primeiro»: sempre que der, o dado na placa de G3; senão, a do corredor
  const h2 = policy('porta', (s, as) => as.find(([m]) => m === 'dado em Pc') ?? as.find(([m]) => m.endsWith('→S')) ?? as.find(([m]) => m === 'E→A') ?? as.find(([m]) => m === 'recolher') ?? as.find(([m]) => m === 'dado em pC') ?? as.find(([m]) => m === 'K→E'));
  check(!h2.sai, `«a porta primeiro» (sempre a placa de G3): não sai (gira em ${h2.ciclo})`);
}
// quem pensa pela metade
{
  // não vê que de B se alcança Pc (acha que Pc é só da janela, de E)
  const semPcB = bfs(build({ reach: (pi) => ({ ...RS[PARG[pi]], Pc: RS[PARG[pi]].Pc.filter((c) => c !== 'B') }) }));
  check(semPcB.goal === null, 'quem não vê que Pc se alcança de dentro da galeria (só pela janela, de E): preso');
  // acha que G2 só tem uma placa (não vê Pb, no fundo da galeria)
  check(bfs(build({ semPlacas: new Set(['Pb']) })).goal === null, 'quem entra na galeria e não acha a 2ª placa de G2 (Pb, no fundo, só de dentro): preso em B (recolhe, e G2 fecha)');
}

// ══ 5. A SORTE (L1, sala de espaço) ══
console.log('\n5. A sorte e o custo de testar (L1: sala de espaço)');
// o custo de cada ação, em segundos: pôr (mirar e o dado ir), +1,5 s se é pelo postigo (de outro compartimento); recolher; andar de um compartimento
// a outro (a distância entre os meios, a 1,5 m/s, e a grade subindo)
const MEIO = { K: [0, 0], E: [0, -9.6], A: [-2.2, -15], B: [2.6, -15], S: [-1, -19.6] };
const custo = (s, a) => {
  if (a[2] === 'recolher') return 1.5;
  if (a[2] === 'pôr') return a[3] ? 4 : 5.5;
  const { pos } = dec(s);
  const to = COMPS[dec(a[1]).pos];
  const [x0, z0] = MEIO[COMPS[pos]], [x1, z1] = MEIO[to];
  return Math.hypot(x1 - x0, z1 - z0) / 1.5 + 1.4;
};
const L = main.path.length;
const tSol = (() => { let s = G.start, t = 0; for (const m of main.path) { const a = G.acts[s].find((x) => x[0] === m); t += custo(s, a); s = a[1]; } return t; })();
const T_PENSAR = 8 * 60;
// o plano ao acaso: L ações sorteadas (uma qualquer das que existem em cada passo); a chance de sair
const pPlano = (n) => {
  let pr = new Map([[G.start, 1]]);
  let hit = 0;
  for (let k = 0; k < n; k++) {
    const nx = new Map();
    for (const [s, p] of pr) {
      if (G.isGoal(s)) continue;
      const as = G.acts[s];
      for (const a of as) nx.set(a[1], (nx.get(a[1]) ?? 0) + p / as.length);
    }
    for (const [s, p] of nx) if (G.isGoal(s)) { hit += p; nx.delete(s); }
    pr = nx;
  }
  return hit;
};
const p1 = pPlano(L);
const p2 = pPlano(2 * L);
check(p1 <= 1 / 100, `o plano ao acaso: ${L} ações sorteadas saem 1 vez em ${Math.round(1 / p1).toLocaleString('pt-BR')} (com o dobro de ações, 1 em ${Math.round(1 / p2).toLocaleString('pt-BR')})`);
// o andarilho cego: uma ação qualquer por vez; o tempo esperado até sair (Gauss–Seidel), em ações e em segundos
const walker = (useCost) => {
  const T = new Float64Array(NS);
  for (let it = 0; it < 200000; it++) {
    let ch = 0;
    for (const s of allSeen) {
      if (G.isGoal(s)) continue;
      const as = G.acts[s];
      let v = 0;
      for (const a of as) v += ((useCost ? custo(s, a) : 1) + T[a[1]]) / as.length;
      ch = Math.max(ch, Math.abs(v - T[s]) / Math.max(1, v));
      T[s] = v;
    }
    if (ch < 1e-11) break;
  }
  return T[G.start];
};
const wN = walker(false), wT = walker(true);
let seed = 20261207;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
// «um por um» (o testador da s3): em cada estado, uma ação ainda não tentada ali; tentadas todas, uma ao acaso
const umPorUm = () => {
  let sumN = 0, sumT = 0;
  const runs = 3000;
  for (let r = 0; r < runs; r++) {
    const tried = new Map();
    let s = G.start, n = 0, t = 0;
    while (!G.isGoal(s) && n < 1e6) {
      const as = G.acts[s];
      let tr = tried.get(s);
      if (!tr) tried.set(s, (tr = new Set()));
      const un = as.map((_, i) => i).filter((i) => !tr.has(i));
      const i = un.length ? un[Math.floor(rnd() * un.length)] : Math.floor(rnd() * as.length);
      tr.add(i);
      t += custo(s, as[i]);
      s = as[i][1];
      n++;
    }
    sumN += n;
    sumT += t;
  }
  return { n: sumN / runs, t: sumT / runs };
};
// o explorador: lembra o mapa inteiro (onde está, onde está o dado, qual grade do par está aberta, e o que já tentou em cada estado); vai pelo
// caminho conhecido mais curto até o estado mais perto com ação não tentada e tenta (é o jogador que mapeia sem entender as correntes)
const explorador = () => {
  let sumN = 0, sumT = 0;
  const runs = 3000;
  for (let r = 0; r < runs; r++) {
    const known = new Map();
    let s = G.start, n = 0, t = 0;
    while (!G.isGoal(s)) {
      const prev = new Map([[s, null]]);
      const q = [s];
      let alvo = null;
      for (let k = 0; k < q.length; k++) {
        const u = q[k];
        const kn = known.get(u) ?? new Map();
        if (kn.size < G.acts[u].length) { alvo = u; break; }
        for (const [i, v] of kn) if (!prev.has(v)) { prev.set(v, [u, i]); q.push(v); }
      }
      if (alvo === null) break;
      const path = [];
      for (let u = alvo; prev.get(u) !== null; u = prev.get(u)[0]) path.unshift(prev.get(u));
      for (const [u, i] of path) { t += custo(u, G.acts[u][i]); n++; }
      s = alvo;
      const kn = known.get(s) ?? new Map();
      known.set(s, kn);
      const un = G.acts[s].map((_, i) => i).filter((i) => !kn.has(i));
      const i = un[Math.floor(rnd() * un.length)];
      kn.set(i, G.acts[s][i][1]);
      t += custo(s, G.acts[s][i]);
      s = G.acts[s][i][1];
      n++;
    }
    sumN += n;
    sumT += t;
  }
  return { n: sumN / runs, t: sumT / runs };
};
const U = umPorUm();
const X = explorador();
const min = (s) => `${Math.round(s / 60)} min`;
note(`quem pensa: ${L} ações (~${Math.round(tSol)} s andando e pondo); T pensar estimado ${min(T_PENSAR)} (uma introdução: ler as seis correntes, descobrir o par, ver que G3 só se abre com proveito de B)`);
note(`o andarilho cego: ~${Math.round(wN)} ações, ~${min(wT)} (${(wT / T_PENSAR).toFixed(1)} vezes o pensar)`);
note(`«um por um» (o da s3): ~${Math.round(U.n)} ações, ~${min(U.t)} (${(U.t / T_PENSAR).toFixed(1)} vezes)`);
note(`o explorador que mapeia todos os ${allSeen.length} estados sem ler as correntes: ~${Math.round(X.n)} ações, ~${min(X.t)} (${(X.t / T_PENSAR).toFixed(1)} vezes): o elo mais fraco (ver o parecer: mapear exige já tratar o par como estado, que é metade da ideia)`);
check(wT >= 5 * T_PENSAR, `o andarilho cego custa ${(wT / T_PENSAR).toFixed(1)} vezes o pensar (a lei das salas de espaço pede 5)`);
check(U.t >= 5 * T_PENSAR, `testar à força («um por um», como na s3) custa ${(U.t / T_PENSAR).toFixed(1)} vezes o pensar`);
// a sala sem a janela (Pc só de B): ainda sai; a janela é a tentação («a porta primeiro»), não a pista
{
  const semJ = build({ reach: (pi) => ({ ...RS[PARG[pi]], Pc: RS[PARG[pi]].Pc.filter((c) => c !== 'E') }) });
  const r = bfs(semJ);
  note(`(sem o postigo da janela a sala ainda sairia, pelo mesmo caminho: a janela não é pista, é a tentação de abrir a grade da porta de E, que fecha G1)`);
  check(r.goal !== null && r.path.join() === SOL.join(), 'a janela não muda a solução (só acrescenta o erro tentador)');
}

// ══ 6. A L3 E A RÉGUA ══
console.log('\n6. A L3 e a régua');
check(/recomecar\(\) \{\s*poeInicio\(\);/.test(ROOM) && /estado,/.test(ROOM), 'o contrato do motor: recomecar() põe tudo como no começo (as placas em cima, G3 aberta, G1, G2 e GC fechadas, as frases apagadas) e estado() o descreve');
note('a sala não tem julgamento: é de espaço e não tem estado sem saída (acima); não há o que a Casa recusar, e o único «sim» é passar G3. A recusa não entra nesta sala.');
note('Ficha: introdução da face (a 1ª do Peso) · I 3 (caem «a grade só fica aberta com o dado na placa», «abrir uma grade não fecha outra» e «a placa da porta se usa de onde se vê»; o uso novo: a grade de ferro também pesa, e o par guarda o estado) · O 2 (a) o papel: não sem o par, que não está escrito; (b) as peças como parecem: não (a soleira é placa, Pc de E é a armadilha, Pb é a volta); (c) a regra escrita: não; (d) «qual combinação?»: não, é uma ordem · M 2 (o par é um laço: a grade fechada segura a outra aberta; o dado é um só para três grades) · Inf 1 (espalhada: as correntes no teto, as placas em três lugares, a galeria pela janela) · F 3 (o andarilho e o «um por um» passam de 5 vezes; o plano ao acaso, 1 em milhares) · nota 11 → faixa 3 (acima do mínimo de uma introdução, a faixa 2)');
console.log(`  (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
console.log(fail ? '\nFALHOU' : '\nOK: A Placa: o par das soleiras (a grade também pesa), a grade da porta só se abre com proveito de B, cinco placas necessárias, ninguém preso, e testar à força custa mais de 5 vezes o pensar.');
process.exit(fail ? 1 : 0);
