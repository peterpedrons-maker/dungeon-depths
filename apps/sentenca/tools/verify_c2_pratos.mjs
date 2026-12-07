// Verifica «Os Quatro Pratos» (capítulo 2, sala 2; a 2ª introdução do Peso, refeita pela régua: docs/DIFICULDADE.md §11.2 item 7; DESIGN.md §172;
// rooms/c2pratos.ts). Uso: node tools/verify_c2_pratos.mjs
// A sala tem duas metades. A 1ª (as quatro balancinhas SOLTAS, sem julgar) é a própria mecânica: o dado de Peso pesa 2, como um GRANDE e como dois
// PEQUENOS. A 2ª é uma sala de ESPAÇO: um fosso de 2,5 m com pilares, e as pontes são balanças grandes de pratos por cima (Roberval): [prato][pilar]
// [prato]. Nivelada, a balança é ponte (os dois pratos rentes ao chão); pendida, o prato leve sobe 1,5 m (um degrau que não se sobe) e o pesado
// desce 1,5 m (quem pisa cai no fosso: o escuro e a volta à entrada). O PILAR do meio não mexe. A Casa não pesa gente; o dado pesa 2 parado num
// prato. Um dado só: no máximo uma balança fora do lugar dela de cada vez. Todo lado de chão que dá para o fosso tem GRADE do fundo ao teto:
// anda-se e o dado passa só pelas passagens (o dado de Peso sobe no máximo a 2,19 m, e de cima de um prato erguido ainda bate no teto).
// Este verificador LÊ a sala (o bloco JSON entre `const SALA = ` e `; // fim da SALA`) e as medidas do motor, e prova:
//   1. o alcance de verdade: de cada lugar onde se pode estar, em que pratos o dado se POSICIONA (o raio de 3,2 m) e em que pratos ele PARA
//      arremessado (o voo, o quique e o que rola, parado ou correndo);
//   2. a sala como jogo (onde está o jogador, a que altura, onde está o dado): a saída, a solução (única no essencial), ninguém preso;
//   3. a ideia: o pilar não mexe (recolher em cima dele é necessário); o prato a carregar nem sempre é o que se pisa; o hábito não sai;
//   4. a sorte (L1, sala de espaço): o plano ao acaso, o andarilho cego, o «um por um» e o explorador que mapeia tudo;
//   5. a nota na régua.
import { readdirSync, readFileSync } from 'node:fs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const src = (p) => readFileSync(new URL(`../src/scene/${p}`, import.meta.url), 'utf8');
const ROOM = src('rooms/c2pratos.ts');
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
if (a0 < 1 || a1 < 0) throw new Error('não achei o bloco SALA em rooms/c2pratos.ts');
const SALA = JSON.parse(ROOM.slice(a0 + 'const SALA = '.length, a1));
const { cols: NC, rows: NR, tw: TWX, td: TDZ, x0: GX0, zS: GZS } = SALA.grade;
const LOW = SALA.baixo, H = SALA.curso, TETO = SALA.teto;
const RANGE = num(SCENE, 'PLACE_RANGE');
const EYE = num(SCENE, 'EYE');
const PR = num(SCENE, 'PR');
const R = num(SCENE, 'R');
const ph2 = SCENE.match(/2: \{ speed: ([\d.]+), up: ([\d.]+), g: ([\d.]+), e: ([\d.]+), fr: ([\d.]+)/);
const PH = { speed: +ph2[1], up: +ph2[2], g: +ph2[3], fr: +ph2[5] };
const hand = SCENE.match(/addScaledVector\(fwdV, ([\d.]+)\)\.addScaledVector\(rightV, ([\d.]+)\)\.setY\(camera\.position\.y - ([\d.]+)\)/);
const HAND = { fwd: +hand[1], right: +hand[2], down: +hand[3] };
const RUN = num(SCENE, 'MAX_SPEED') * num(SCENE, 'SPRINT');
const INHERIT = +(SCENE.match(/dieV\.addScaledVector\(moveVel, ([\d.]+)\)/) ?? [])[1];
const ok0 = [RANGE, EYE, PR, R, PH.g, HAND.fwd, RUN, INHERIT].every(Number.isFinite);
check(ok0, `as medidas do motor: o olho a ${EYE} m, o posicionar até ${RANGE} m, o dado de Peso a ${PH.speed} m/s (+${PH.up}, g ${PH.g}, atrito ${PH.fr}), a mão ${HAND.down} m abaixo do olho e ${HAND.fwd} à frente; correndo, ${RUN.toFixed(2)} m/s, ${INHERIT} disso vai para o dado`);
const PESO = { P: 1, G: 2 };
const DADO = 2;

// ══ OS LADRILHOS ══
const key = (c, r) => `${c},${r}`;
const tx0 = (c) => GX0 + c * TWX;
const tz1 = (r) => GZS - r * TDZ; // a borda de cima (sul) da fila r
const tz0 = (r) => GZS - (r + 1) * TDZ;
const T = new Map(); // key -> { c, r, kind: 'S'|'G'|'fixo'|'pilar'|'prato'|'fosso'|'muro', bal, side }
for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) T.set(key(c, r), { c, r, kind: r === 0 ? 'S' : r === NR - 1 ? 'muro' : 'fosso' });
T.get(key(...SALA.saida)).kind = 'G';
for (const [c, r] of SALA.fixos) T.get(key(c, r)).kind = 'fixo';
const BAL = SALA.balancas.map((b, i) => {
  const ma = b.pa.reduce((s, x) => s + PESO[x], 0);
  const mb = b.pb.reduce((s, x) => s + PESO[x], 0);
  T.get(key(...b.a)).kind = 'prato';
  Object.assign(T.get(key(...b.a)), { bal: i, side: -1 });
  T.get(key(...b.b)).kind = 'prato';
  Object.assign(T.get(key(...b.b)), { bal: i, side: 1 });
  T.get(key(...b.p)).kind = 'pilar';
  T.get(key(...b.p)).bal = i;
  return { ...b, ma, mb, i };
});
const PANS = []; // { t, bal, side }
for (const b of BAL) for (const [t, side] of [[key(...b.a), -1], [key(...b.b), 1]]) { T.get(t).pan = PANS.length; PANS.push({ t, bal: b.i, side }); }
const panName = (pi) => `${BAL[PANS[pi].bal].id}${PANS[pi].side < 0 ? 'a' : 'b'}`;
const solidKinds = new Set(['S', 'G', 'fixo', 'pilar']);
const walkKinds = new Set(['S', 'G', 'fixo', 'pilar', 'prato']);
// cada balança é [prato][pilar][prato] em linha reta, vizinhos
for (const b of BAL) {
  const [ac, ar] = b.a, [pc, pr] = b.p, [bc, br] = b.b;
  check(Math.abs(ac - pc) + Math.abs(ar - pr) === 1 && Math.abs(bc - pc) + Math.abs(br - pr) === 1 && (ac - pc === pc - bc) && (ar - pr === pr - br), `a balança ${b.id}: ${b.pa.join('+') || 'nada'} (${b.ma}) | pilar | ${b.pb.join('+') || 'nada'} (${b.mb}), em linha`);
}
// o estado de uma balança com o dado no prato `die` (-1 = na mão): -1 o prato a desce, 0 nivelada, +1 o prato b desce
const balState = (i, die) => {
  const b = BAL[i];
  let ma = b.ma, mb = b.mb;
  if (die >= 0 && PANS[die].bal === i) { if (PANS[die].side < 0) ma += DADO; else mb += DADO; }
  return Math.sign(mb - ma);
};
const panH = (pi, die) => { const s = balState(PANS[pi].bal, die); return s === 0 ? 0 : s === PANS[pi].side ? -H : H; };
const surfOf = (t, die) => (t.kind === 'prato' ? panH(t.pan, die) : solidKinds.has(t.kind) ? 0 : t.kind === 'fosso' ? LOW : null); // null = muro
const nbOf = (t) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dc, dr]) => ({ dc, dr, n: T.get(key(t.c + dc, t.r + dr)) }));
// o lado de um ladrilho que dá para o vizinho n: aberto (anda-se), grade (prato), parapeito (chão fixo), muro
const sideKind = (t, n) => {
  if (t.kind === 'prato') return n && walkKinds.has(n.kind) ? 'aberto' : 'grade';
  if (solidKinds.has(t.kind)) return !n ? 'muro' : walkKinds.has(n.kind) ? 'aberto' : n.kind === 'fosso' ? 'parapeito' : 'muro';
  return 'nada';
};
{
  const desc = BAL.map((b) => `${b.id} ${['a desce', 'nivelada', 'b desce'][balState(b.i, -1) + 1]}${balState(b.i, -1) ? '' : ' (já é ponte)'}`);
  note(`sem o dado: ${desc.join(' · ')}`);
  const lev = BAL.map((b) => [-1, 1].filter((sd) => balState(b.i, PANS.findIndex((p) => p.bal === b.i && p.side === sd)) === 0).map((sd) => (sd < 0 ? 'a' : 'b')));
  note(`o dado nivela: ${BAL.map((b, i) => `${b.id} ${lev[i].length ? 'no prato ' + lev[i].join(', ') : balState(b.i, -1) ? 'em nenhum (a diferença não é 2)' : 'nada (ele a tira do nível)'}`).join(' · ')}`);
}

// ══ 1. O ALCANCE DE VERDADE ══
console.log('\n1. O alcance: em que pratos o dado fica, posicionado ou arremessado, de cada lugar (as balanças sem o dado)');
// as caixas (configuração sem o dado: é com o dado na mão que se posiciona ou arremessa)
const BOX = [];
const addBox = (x0, y0, z0, x1, y1, z1, tag) => BOX.push({ x0, y0, z0, x1, y1, z1, tag });
const XR = GX0 + NC * TWX;
addBox(GX0, LOW, tz0(0), XR, 0, 2, 'chão de cima'); // a 1ª metade e a fila S: maciço até o chão
addBox(GX0 - 1, LOW, -30, GX0, 9, 9, 'parede');
addBox(XR, LOW, -30, XR + 1, 9, 9, 'parede');
addBox(GX0, LOW, -30, XR, 9, tz1(NR - 1), 'fundo'); // a parede norte do fosso e o que fica atrás (o corredor da escada é do G)
for (const t of T.values()) {
  const x0 = tx0(t.c), x1 = x0 + TWX, z0 = tz0(t.r), z1 = tz1(t.r);
  if (t.kind === 'fixo' || t.kind === 'pilar' || t.kind === 'G') addBox(x0, LOW, z0, x1, 0, z1, t.kind);
  if (t.kind === 'prato') { const h = panH(t.pan, -1); addBox(x0 + 0.03, h - 0.16, z0 + 0.03, x1 - 0.03, h, z1 - 0.03, 'prato ' + panName(t.pan)); }
  for (const { dc, dr, n } of nbOf(t)) {
    const k = sideKind(t, n);
    const h = t.kind === 'prato' ? panH(t.pan, -1) : 0;
    if (k !== 'grade' && k !== 'parapeito') continue;
    const top = TETO;
    const th = 0.06;
    const y0 = LOW;
    // (dc: +1 leste, -1 oeste; dr: +1 a fila de cima, mais ao norte, z menor; -1 a de baixo)
    if (dc > 0) addBox(x1 - th, y0, z0, x1, top, z1, `${k} ${t.kind}`);
    else if (dc < 0) addBox(x0, y0, z0, x0 + th, top, z1, `${k} ${t.kind}`);
    else if (dr > 0) addBox(x0, y0, z0, x1, top, z0 + th, `${k} ${t.kind}`);
    else addBox(x0, y0, z1 - th, x1, top, z1, `${k} ${t.kind}`);
  }
}
// o G e o corredor da escada: o G tem muro dos lados (o corredor) e a escada atrás
{
  const g = T.get(key(...SALA.saida));
  const x0 = tx0(g.c), x1 = x0 + TWX;
  addBox(GX0, LOW, tz0(NR - 1) - 5, x0, 9, tz1(NR - 1), 'corredor');
  addBox(x1, LOW, tz0(NR - 1) - 5, XR, 9, tz1(NR - 1), 'corredor');
}
const segHits = (ax, ay, az, bx, by, bz, skip) => {
  for (const b of BOX) {
    if (b === skip) continue;
    let t0 = 0, t1 = 1;
    let ok = true;
    for (const [a, d, lo, hi] of [[ax, bx - ax, b.x0, b.x1], [ay, by - ay, b.y0, b.y1], [az, bz - az, b.z0, b.z1]]) {
      if (Math.abs(d) < 1e-12) { if (a <= lo || a >= hi) { ok = false; break; } continue; }
      let u0 = (lo - a) / d, u1 = (hi - a) / d;
      if (u0 > u1) [u0, u1] = [u1, u0];
      t0 = Math.max(t0, u0); t1 = Math.min(t1, u1);
      if (t0 >= t1) { ok = false; break; }
    }
    if (ok && t1 > 1e-6 && t0 < 1 - 1e-6) return b;
  }
  return null;
};
// onde o jogador pode estar: os ladrilhos de andar na altura deles (sem o dado), com o raio dele longe das grades, parapeitos e muros
const LUGARES = [...T.values()].filter((t) => walkKinds.has(t.kind) && t.kind !== 'G').map((t) => ({ t, h: t.kind === 'prato' ? panH(t.pan, -1) : 0 })).filter((l) => l.h > -0.5);
const posIn = (t, step) => {
  const x0 = tx0(t.c), z0 = tz0(t.r), out = [];
  const ins = {};
  for (const { dc, dr, n } of nbOf(t)) { const k = sideKind(t, n); ins[`${dc},${dr}`] = k === 'aberto' ? 0.02 : PR; }
  if (t.kind === 'S') { ins['0,-1'] = 0.02; }
  const xa = x0 + ins['-1,0'], xb = x0 + TWX - ins['1,0'], za = z0 + ins['0,1'], zb = z0 + TDZ - ins['0,-1'];
  for (let x = xa; x <= xb + 1e-9; x += (xb - xa) / Math.max(1, Math.round((xb - xa) / step))) for (let z = za; z <= zb + 1e-9; z += (zb - za) / Math.max(1, Math.round((zb - za) / step))) out.push([x, z]);
  return out;
};
// (1a) posicionar: o raio do olho a um ponto do prato, até 3,2 m, sem passar por nada
const placeReach = new Map(); // lugar -> Set(prato)
const placeFrac = new Map();
for (const L of LUGARES) {
  const set = new Set();
  const eyes = posIn(L.t, 0.2);
  for (let pi = 0; pi < PANS.length; pi++) {
    const pt = T.get(PANS[pi].t), h = panH(pi, -1);
    const deck = BOX.find((b) => b.tag === 'prato ' + panName(pi));
    let hits = 0, tot = 0;
    for (let fx = tx0(pt.c) + R + 0.05; fx < tx0(pt.c) + TWX - R - 0.05; fx += 0.15)
      for (let fz = tz0(pt.r) + R + 0.05; fz < tz0(pt.r) + TDZ - R - 0.05; fz += 0.15) {
        tot++;
        for (const [ex, ez] of eyes) {
          const ey = L.h + EYE;
          if (Math.hypot(fx - ex, h - ey, fz - ez) > RANGE) continue;
          if (!segHits(ex, ey, ez, fx, h, fz, deck)) { hits++; break; }
        }
      }
    if (hits) { set.add(pi); placeFrac.set(`${key(L.t.c, L.t.r)}>${pi}`, hits / tot); }
  }
  placeReach.set(key(L.t.c, L.t.r), set);
}
// (1b) arremessar: o voo (parábola), o quique (pequeno: e 0,12, desprezado) e o que rola (v cai com o atrito: para em v/atrito), numa linha reta no
// plano; as grades, os parapeitos, as faces dos pilares e os muros param o dado; o que passa da borda cai e rola no de baixo. Correndo, a velocidade
// do jogador (até RUN) soma 0,6 dela ao dado, em qualquer direção: no plano, a velocidade do dado vai de 6,5·cos(inclinação) − 0,6·RUN a + 0,6·RUN.
const tileAt = (x, z) => {
  if (z > tz1(0)) return { kind: 'cima', surf: 0 };
  const c = Math.floor((x - GX0) / TWX), r = Math.floor((GZS - z) / TDZ);
  if (c < 0 || c >= NC || r < 0) return { kind: 'muro', surf: null };
  if (r >= NR) return { kind: 'muro', surf: null };
  const t = T.get(key(c, r));
  return { kind: t.kind, t, surf: t.kind === 'G' ? 0 : surfOf(t, -1) };
};
// o que barra o dado na passagem de a para b (ladrilhos vizinhos), na altura y do centro dele
const blocks = (A, Bt, y) => {
  if (Bt.surf === null) return true;
  if ((A.kind === 'cima' && Bt.kind === 'S') || (A.kind === 'S' && Bt.kind === 'cima')) return false;
  for (const [t, n] of [[A.t, Bt.t], [Bt.t, A.t]]) {
    if (!t) continue;
    const k = sideKind(t, n);
    const h = t.kind === 'prato' ? panH(t.pan, -1) : 0;
    if (k === 'grade' || k === 'parapeito') return true;
    if (k === 'muro') return true;
  }
  return false;
};
// A linha no plano, uma vez por lugar e rumo: os trechos (o ladrilho e o chão dele) até a 1ª passagem barrada (grade, muro: do fosso ao teto, não
// dependem da altura). Depois, para cada inclinação e velocidade, o voo e o rolar se resolvem trecho a trecho.
const lineSegs = (px, pz, dx, dz) => {
  const DS = 0.02;
  const segs = [];
  let cur = tileAt(px, pz);
  if (cur.surf === null) return segs;
  let s0 = 0;
  for (let k = 1; k <= 500; k++) {
    const s = k * DS;
    const nt = tileAt(px + dx * s, pz + dz * s);
    if (nt.t === cur.t && nt.kind === cur.kind) continue;
    segs.push({ s0, s1: s, surf: cur.surf, tile: cur });
    if (blocks(cur, nt, 0)) return segs;
    cur = nt;
    s0 = s;
  }
  segs.push({ s0, s1: 500 * DS, surf: cur.surf, tile: cur });
  return segs;
};
// onde o dado para: o voo (parábola desde y0 na velocidade vh no plano, vy para cima), a face de um chão mais alto (bate e cai no de antes), o pouso
// e o rolar (v cai com o atrito: v = vh − atrito·distância, para a 0,45 m/s); o que passa da borda de um mais baixo cai e rola no de baixo
const throwEnd = (segs, y0, vh, vy) => {
  let i = 0, sStart = 0, yS = y0, vyS = vy, v = vh;
  const yAt = (s) => { const t = (s - sStart) / v; return yS + vyS * t - (PH.g * t * t) / 2; };
  for (;;) {
    // voo
    let landed = false;
    for (; i < segs.length; i++) {
      const g = segs[i];
      const a = Math.max(g.s0, sStart);
      if (i > 0 && a === g.s0 && a > sStart && yAt(a) - R < g.surf) return segs[i - 1].tile; // bateu na face: cai no de antes
      // o pouso dentro do trecho: y(s) - R = surf, a raiz que desce
      const A = -PH.g / (2 * v * v), Bq = vyS / v, C = yS - R - g.surf;
      const disc = Bq * Bq - 4 * A * C;
      if (disc >= 0) {
        const r1 = (-Bq - Math.sqrt(disc)) / (2 * A);
        const sl = sStart + r1;
        if (sl >= a - 1e-9 && sl <= g.s1) { sStart = sl; landed = true; break; }
      }
    }
    if (!landed) return segs[segs.length - 1]?.tile ?? null;
    // rolar
    let s = sStart;
    for (;;) {
      const g = segs[i];
      const stop = s + (v - 0.45) / PH.fr;
      if (stop <= g.s1 || i === segs.length - 1) return g.tile;
      v -= PH.fr * (g.s1 - s);
      s = g.s1;
      const n = segs[i + 1];
      if (n.surf > g.surf + 0.05) return g.tile; // degrau acima: para
      if (n.surf < g.surf - 0.05) { i++; sStart = s; yS = g.surf + R; vyS = 0; break; } // a borda: cai
      i++;
    }
  }
};
const throwReach = new Map();
let nThrows = 0;
for (const L of LUGARES) {
  const set = new Set();
  if (process.env.SEMARREMESSO) { throwReach.set(key(L.t.c, L.t.r), set); continue; }
  const ps = posIn(L.t, +(process.env.PASSO ?? 0.4));
  for (const [px, pz] of ps)
    for (let yaw = 0; yaw < 360; yaw += +(process.env.YAW ?? 1.5)) {
      const dx = Math.sin((yaw * Math.PI) / 180), dz = -Math.cos((yaw * Math.PI) / 180);
      const cache = new Map();
      for (let p = -30; p <= 80; p += 2) {
        const pr = (p * Math.PI) / 180;
        const base = PH.speed * Math.cos(pr), vy = PH.speed * (Math.sin(pr) + PH.up);
        const off = Math.round(HAND.fwd * Math.cos(pr) * 50) / 50;
        let segs = cache.get(off);
        if (!segs) cache.set(off, (segs = lineSegs(px + dx * off, pz + dz * off, dx, dz)));
        if (!segs.length) continue;
        for (let vh = Math.max(0.2, base - INHERIT * RUN); vh <= base + INHERIT * RUN + 1e-9; vh += 0.2) {
          nThrows++;
          const e = throwEnd(segs, L.h + EYE - HAND.down, vh, vy);
          if (e && e.t && e.kind === 'prato') set.add(e.t.pan);
        }
      }
    }
  throwReach.set(key(L.t.c, L.t.r), set);
}
const REACH = new Map([...placeReach].map(([k, s]) => [k, new Set([...s, ...throwReach.get(k)])]));
// o alcance «de projeto»: os pratos vizinhos pelos lados abertos (e o de baixo dos pés)
const adjReach = (t) => { const s = new Set(); if (t.kind === 'prato') s.add(t.pan); for (const { n } of nbOf(t)) if (n && n.kind === 'prato' && sideKind(t, n) !== 'muro') s.add(n.pan); return s; };
let extra = 0;
for (const L of LUGARES) {
  const k = key(L.t.c, L.t.r);
  const pl = [...placeReach.get(k)].map(panName).sort(), th = [...throwReach.get(k)].filter((p) => !placeReach.get(k).has(p)).map(panName).sort();
  const ad = [...adjReach(L.t)].map(panName).sort();
  const more = [...REACH.get(k)].filter((p) => !adjReach(L.t).has(p)).map(panName);
  const less = [...adjReach(L.t)].filter((p) => !REACH.get(k).has(p)).map(panName);
  extra += more.length;
  note(`de ${k} (${L.t.kind}${L.t.kind === 'prato' ? ' ' + panName(L.t.pan) : ''}${L.h ? ', a ' + L.h : ''}): posiciona ${pl.join(' ') || '—'}${th.length ? `; só arremessando: ${th.join(' ')}` : ''}${more.length ? ` [além dos vizinhos: ${more.join(' ')}]` : ''}${less.length ? ` [vizinho fora: ${less.join(' ')}]` : ''}`);
}
note(`(${(nThrows / 1e6).toFixed(1)} milhões de arremessos simulados: de 40 em 40 cm no lugar, de 1,5 em 1,5°, a inclinação de 2 em 2°, a velocidade no plano de 0,2 em 0,2 m/s, parado ou correndo; o posicionar: o raio do olho de 20 em 20 cm no lugar, a pontos de 15 em 15 cm do prato)`);

// ══ 2. A SALA COMO JOGO ══
console.log('\n2. A sala como jogo (o ladrilho do jogador · em cima de um prato erguido ou não · onde está o dado)');
const TILES = [...T.values()].filter((t) => walkKinds.has(t.kind));
const TI = new Map(TILES.map((t, i) => [t, i]));
const NB = TILES.map((t) => nbOf(t).filter(({ n }) => n && TI.has(n) && sideKind(t, n) === 'aberto').map(({ n }) => TI.get(n)));
const ND = PANS.length + 1, NT = TILES.length;
const enc = (ti, hi, d) => (ti * 2 + hi) * ND + (d + 1);
const dec = (s) => ({ d: (s % ND) - 1, hi: Math.floor(s / ND) % 2, ti: Math.floor(s / ND / 2) });
const NS = NT * 2 * ND;
const START = enc(TI.get(T.get(key(Math.floor(NC / 2), 0))), 0, -1);
const GOAL = TI.get(T.get(key(...SALA.saida)));
const hOf = (ti, d) => (TILES[ti].kind === 'prato' ? panH(TILES[ti].pan, d) : 0);
const pierT = new Set(BAL.map((b) => TI.get(T.get(key(...b.p)))));
const build = (o = {}) => {
  const reachOf = o.reach ?? ((ti) => REACH.get(key(TILES[ti].c, TILES[ti].r)) ?? new Set());
  const settle = (ti, hi, d0, d1) => {
    if (TILES[ti].kind !== 'prato') return enc(ti, 0, d1);
    const h0 = hi ? H : hOf(ti, d0), h1 = hOf(ti, d1);
    if (h1 === h0) return enc(ti, hi, d1);
    if (h1 < 0) return 'cair';
    if (h1 > 0) return o.semSubir ? null : enc(ti, 1, d1);
    return enc(ti, 0, d1);
  };
  const acts = new Array(NS);
  for (let s = 0; s < NS; s++) {
    const { ti, hi, d } = dec(s);
    const a = [];
    acts[s] = a;
    if (ti === GOAL) continue;
    if (!hi && hOf(ti, d) !== 0) continue;
    if (!hi) {
      const seen = new Set([ti]), q = [ti];
      for (let k = 0; k < q.length; k++) for (const n of NB[q[k]]) if (!seen.has(n) && hOf(n, d) === 0) { seen.add(n); q.push(n); }
      let fall = false;
      for (const u of seen) for (const n of NB[u]) if (hOf(n, d) < 0) fall = true;
      for (const n of seen) if (n !== ti) a.push(['andar', enc(n, 0, d), n]);
      if (fall) a.push(['cair', START]);
    } else {
      for (const n of NB[ti]) { const h = hOf(n, d); if (h === 0) a.push(['descer', enc(n, 0, d), n]); else if (h > 0) a.push(['andar alto', enc(n, 1, d), n]); else a.push(['cair', START]); }
    }
    if (d < 0) {
      const from = hi ? new Set() : reachOf(ti);
      if (hi) for (const p of REACH.get(key(TILES[ti].c, TILES[ti].r)) ?? []) from.add(p); // (de cima do prato erguido: o mesmo alcance, de 1 m mais alto: conservador)
      for (const pi of from) {
        if (o.semPrato?.has(pi)) continue;
        const ns = settle(ti, hi, d, pi);
        if (ns === null) continue;
        a.push(['pôr', ns === 'cair' ? START : ns, pi]);
      }
    } else if (!(o.semRecolherNoPilar && pierT.has(ti))) {
      const ns = settle(ti, hi, d, -1);
      if (ns !== null) a.push(['recolher', ns === 'cair' ? START : ns]);
    }
  }
  return { acts, start: START, isGoal: (s) => dec(s).ti === GOAL };
};
const bfs = (G, start = G.start) => {
  const prev = new Map([[start, null]]);
  const q = [start];
  let goal = null;
  for (let i = 0; i < q.length; i++) {
    const s = q[i];
    if (G.isGoal(s)) { goal = s; break; }
    for (const a of G.acts[s]) if (!prev.has(a[1])) { prev.set(a[1], [s, a]); q.push(a[1]); }
  }
  const path = [];
  if (goal !== null) for (let k = goal; prev.get(k); k = prev.get(k)[0]) path.unshift(prev.get(k)[1]);
  return { goal, path, seen: prev };
};
const tname = (ti) => { const t = TILES[ti]; return t.kind === 'prato' ? panName(t.pan) : t.kind === 'pilar' ? `pilar ${BAL[t.bal].id}` : t.kind === 'S' ? `S${t.c}` : t.kind === 'G' ? 'G' : `ilha ${t.c},${t.r}`; };
const fmt = (a) => (a[0] === 'pôr' ? `dado em ${panName(a[2])}` : a[0] === 'andar' || a[0] === 'descer' || a[0] === 'andar alto' ? `${a[0]} → ${tname(a[2])}` : a[0]);
const show = (s) => { const d = dec(s); return `${tname(d.ti)}${d.hi ? ' (em cima)' : ''}|${d.d < 0 ? 'mão' : panName(d.d)}`; };
const G = build();
const main = bfs(G);
check(main.goal !== null, `há saída, em ${main.path.length} ações: ${main.path.map(fmt).join(' · ')}`);
const SOL = (process.env.SOL ?? 'dado em Ab|andar → ilha 3,2|recolher|dado em Ba|andar → pilar C|recolher|dado em Ca|andar → pilar D|recolher|dado em Da|andar → G').split('|');
check(main.path.map(fmt).join() === SOL.join(), `e o caminho mais curto é a solução do PUZZLES.md (${SOL.length} ações)`);
// os caminhos mínimos: as colocações são sempre as mesmas, na mesma ordem
const allSeen = (() => { const sn = new Set([G.start]); const q = [G.start]; for (let i = 0; i < q.length; i++) for (const a of G.acts[q[i]]) if (!sn.has(a[1])) { sn.add(a[1]); q.push(a[1]); } return [...sn]; })();
{
  const dist = new Map([[G.start, 0]]);
  const q = [G.start];
  for (let i = 0; i < q.length; i++) for (const a of G.acts[q[i]]) if (!dist.has(a[1])) { dist.set(a[1], dist.get(q[i]) + 1); q.push(a[1]); }
  const seqs = new Set();
  let n = 0;
  const rec = (s, pl) => { if (n > 5000) return; if (G.isGoal(s)) { seqs.add(pl.join(',')); n++; return; } for (const a of G.acts[s]) if (dist.get(a[1]) === dist.get(s) + 1) rec(a[1], a[0] === 'pôr' ? [...pl, panName(a[2])] : pl); };
  rec(G.start, []);
  check(seqs.size === 1, `a solução é única no essencial: ${n} caminho${n > 1 ? 's' : ''} mínimo${n > 1 ? 's' : ''}, todos com o dado em ${[...seqs][0]?.split(',').join(', ')}, nessa ordem`);
}
// ninguém preso: de todo estado alcançável ainda se sai (cair no fosso conta: é o escuro e a volta à entrada)
const rev = new Map();
for (const s of allSeen) for (const a of G.acts[s]) { if (!rev.has(a[1])) rev.set(a[1], []); rev.get(a[1]).push(s); }
const toGoal = new Map(allSeen.filter((s) => G.isGoal(s)).map((s) => [s, 0]));
{
  const q = [...toGoal.keys()];
  for (let i = 0; i < q.length; i++) for (const p of rev.get(q[i]) ?? []) if (!toGoal.has(p)) { toGoal.set(p, toGoal.get(q[i]) + 1); q.push(p); }
  const presos = allSeen.filter((s) => !toGoal.has(s));
  check(presos.length === 0, `ninguém fica preso: dos ${allSeen.length} estados alcançáveis, todos ainda levam à saída${presos.length ? ': FALHA em ' + presos.slice(0, 5).map(show).join(', ') : ''}`);
  const semQueda = (() => { const Gq = { ...G, acts: G.acts.map((as) => as.filter((a) => a[0] !== 'cair' && a[1] !== START || a[0] === 'andar')) }; return allSeen.filter((s) => !G.isGoal(s) && bfs(Gq, s).goal === null).length; })();
  note(`(sem contar as quedas, ${semQueda} estados não chegam mais à saída: os becos de que só se sai caindo no fosso, que é a volta à entrada)`);
}
// sem subir em prato: a mesma solução (o prato que sobe com o jogador não é caminho: a s3 e a s9 é que ensinam a ir junto)
{
  const r = bfs(build({ semSubir: true }));
  check(r.goal !== null && r.path.map(fmt).join() === SOL.join(), 'subir junto com um prato não ajuda: sem isso, a solução é a mesma (a ideia de ir junto é da s3 e da s9)');
}

// ══ 3. A IDEIA ══
console.log('\n3. A ideia: o pilar não mexe; o prato a carregar nem sempre é o que se pisa');
check(bfs(build({ semRecolherNoPilar: true })).goal === null, 'quem não para no pilar para recolher (só recolhe em chão de verdade: a entrada, as ilhas) não sai: o pilar do meio, que não mexe, é a única ponte entre duas balanças');
{
  // o prato que se carrega não é o que se pisa: na solução, quantas colocações vão num prato por onde o jogador não passa
  const used = [];
  let s = G.start;
  for (const a of main.path) {
    if (a[0] === 'pôr') used.push({ p: a[2], pisa: false });
    if (a[0] === 'andar' && used.length) {
      const d = dec(s);
      // o caminho de d.ti até a[2] com o dado onde está: passa pelo prato carregado?
      const prev = new Map([[d.ti, -1]]); const q = [d.ti];
      for (let i = 0; i < q.length; i++) for (const n of NB[q[i]]) if (!prev.has(n) && hOf(n, d.d) === 0) { prev.set(n, q[i]); q.push(n); }
      for (let k = a[2]; k !== -1; k = prev.get(k)) if (TILES[k].kind === 'prato' && TILES[k].pan === used.at(-1).p) used.at(-1).pisa = true;
    }
    s = a[1];
  }
  const naoPisa = used.filter((u) => !u.pisa).map((u) => panName(u.p));
  check(naoPisa.length >= 1, `o prato que se carrega nem sempre é o que se pisa: ${naoPisa.join(', ')} (o dado vai num prato que fica para trás ou de lado)`);
}
// o hábito: pôr onde nivela a ponte mais ao norte; andar ao chão fixo mais ao norte; recolher
const rowOf = (ti) => TILES[ti].r;
const policy = (pick) => {
  let s = G.start;
  const vistos = new Map();
  for (let n = 0; n < 400; n++) {
    if (G.isGoal(s)) return { sai: true, n };
    vistos.set(s, (vistos.get(s) ?? 0) + 1);
    if (vistos.get(s) > 2) return { sai: false, n, ciclo: show(s) };
    const a = pick(s, G.acts[s]);
    if (!a) return { sai: false, n, ciclo: show(s) };
    s = a[1];
  }
  return { sai: false, n: 400 };
};
{
  const h1 = policy((s, as) => {
    const d = dec(s);
    if (d.d < 0) {
      const lv = as.filter((a) => a[0] === 'pôr' && balState(PANS[a[2]].bal, a[2]) === 0 && balState(PANS[a[2]].bal, -1) !== 0);
      lv.sort((a, b) => Math.max(BAL[PANS[b[2]].bal].a[1], BAL[PANS[b[2]].bal].b[1]) - Math.max(BAL[PANS[a[2]].bal].a[1], BAL[PANS[a[2]].bal].b[1]));
      return lv[0] ?? as.filter((a) => a[0] === 'andar').sort((a, b) => rowOf(b[2]) - rowOf(a[2]))[0];
    }
    const w = as.filter((a) => a[0] === 'andar' && (TILES[a[2]].kind !== 'prato' || a[2] === GOAL)).sort((a, b) => rowOf(b[2]) - rowOf(a[2]));
    return w[0] && rowOf(w[0][2]) > rowOf(d.ti) ? w[0] : as.find((a) => a[0] === 'recolher');
  });
  check(!h1.sai, `o hábito («nivelar a ponte que vai mais longe, atravessar até o chão firme mais à frente, recolher»): não sai (${h1.ciclo ? 'gira em ' + h1.ciclo : 'trava'})`);
  // a pressa: sempre o prato vizinho mais leve (o lado que parece pedir o dado), sem fazer a conta
  const h2 = policy((s, as) => {
    const d = dec(s);
    if (d.d < 0) {
      const ps = as.filter((a) => a[0] === 'pôr' && panH(a[2], -1) > 0);
      return ps.sort((a, b) => rowOf(TI.get(T.get(PANS[b[2]].t))) - rowOf(TI.get(T.get(PANS[a[2]].t))))[0] ?? as.find((a) => a[0] === 'andar');
    }
    const w = as.filter((a) => a[0] === 'andar' && (TILES[a[2]].kind !== 'prato' || a[2] === GOAL)).sort((a, b) => rowOf(b[2]) - rowOf(a[2]));
    return w[0] && rowOf(w[0][2]) > rowOf(d.ti) ? w[0] : as.find((a) => a[0] === 'recolher');
  });
  check(!h2.sai, `a pressa («o dado no prato que está em cima, o mais à frente»): não sai (${h2.ciclo ? 'gira em ' + h2.ciclo : 'trava'})`);
}
// quem pensa pela metade
{
  // conta o dado como 1 (um PEQUENO): nenhuma balança nivela (a conta é a da 1ª metade)
  const m1 = BAL.filter((b) => [b.ma - b.mb].some((d) => Math.abs(d) === 1)).map((b) => b.id);
  check(BAL.filter((b) => Math.abs(b.ma - b.mb) === 2).length >= 4 && m1.length === 0, `quem acha que o dado pesa como um PEQUENO não nivela balança nenhuma (nenhuma tem diferença 1): a 1ª metade é necessária`);
  // conta o GRANDE como 1 (não lê o tamanho): as balanças que parecem niveláveis mudam
  const errado = BAL.map((b) => { const ma = b.pa.length, mb = b.pb.length; return { id: b.id, ok: Math.abs(ma - mb) === 2, certo: Math.abs(b.ma - b.mb) === 2, zero: ma === mb, z0: b.ma === b.mb }; });
  const muda = errado.filter((e) => e.ok !== e.certo || e.zero !== e.z0).map((e) => e.id);
  check(muda.length >= 3, `quem conta pedras e não o tamanho (o GRANDE como um) erra a leitura de ${muda.join(', ')}: o tamanho é o peso`);
}

// ══ 4. A SORTE (L1, sala de espaço) ══
console.log('\n4. A sorte e o custo de testar (L1: sala de espaço)');
const cx = (ti) => tx0(TILES[ti].c) + TWX / 2, cz = (ti) => (tz0(TILES[ti].r) + tz1(TILES[ti].r)) / 2;
const custo = (s, a) => {
  if (a[0] === 'recolher') return 2.5; // (e a balança assentando)
  if (a[0] === 'pôr') return 4.5;
  if (a[0] === 'cair') return 2.5 + 2 + Math.hypot(cx(dec(s).ti), cz(dec(s).ti) - 1.2) / 1.5 + 4; // (o escuro, a volta à entrada e andar de novo até o fosso)
  const d = dec(s);
  return Math.hypot(cx(a[2]) - cx(d.ti), cz(a[2]) - cz(d.ti)) / 1.5 + 1;
};
const Lsol = main.path.length;
const tSol = (() => { let s = G.start, t = 0; for (const a of main.path) { t += custo(s, a); s = a[1]; } return t; })();
const T_PENSAR = 8 * 60; // (uma introdução: ler as quatro balanças com a conta da 1ª metade e achar de que chão firme se troca o dado)
const pPlano = (n) => {
  let pr = new Map([[G.start, 1]]);
  let hit = 0;
  for (let k = 0; k < n; k++) {
    const nx = new Map();
    for (const [s, p] of pr) { if (G.isGoal(s)) continue; const as = G.acts[s]; for (const a of as) nx.set(a[1], (nx.get(a[1]) ?? 0) + p / as.length); }
    for (const [s, p] of nx) if (G.isGoal(s)) { hit += p; nx.delete(s); }
    pr = nx;
  }
  return hit;
};
const p1 = pPlano(Lsol), p2 = pPlano(2 * Lsol);
check(p1 <= 1 / 100, `o plano ao acaso: ${Lsol} ações sorteadas saem 1 vez em ${Math.round(1 / p1).toLocaleString('pt-BR')} (com o dobro de ações, 1 em ${Math.round(1 / p2).toLocaleString('pt-BR')}); a lei de uma introdução pede 1 em 100`);
const walker = (useCost) => {
  const Tm = new Map(allSeen.map((s) => [s, 0]));
  for (let it = 0; it < 100000; it++) {
    let ch = 0;
    for (const s of allSeen) {
      if (G.isGoal(s)) continue;
      const as = G.acts[s];
      let v = 0;
      for (const a of as) v += ((useCost ? custo(s, a) : 1) + Tm.get(a[1])) / as.length;
      ch = Math.max(ch, Math.abs(v - Tm.get(s)) / Math.max(1, v));
      Tm.set(s, v);
    }
    if (ch < 1e-10) break;
  }
  return Tm.get(G.start);
};
const wN = walker(false), wT = walker(true);
let seed = 20261207;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const CAP = 200000; // (cada corrida para em CAP ações: a média sai como piso)
let capped = 0;
const umPorUm = () => {
  let sN = 0, sT = 0;
  const runs = 300;
  for (let r = 0; r < runs; r++) {
    const tried = new Map();
    let s = G.start, n = 0, t = 0;
    while (!G.isGoal(s) && n < CAP) {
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
    if (n >= CAP) capped++;
    sN += n; sT += t;
  }
  return { n: sN / runs, t: sT / runs };
};
const explorador = () => {
  let sN = 0, sT = 0;
  const runs = 300;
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
    sN += n; sT += t;
  }
  return { n: sN / runs, t: sT / runs };
};
const U = umPorUm(), X = explorador();
const min = (s) => (s >= 5400 ? `${(s / 3600).toFixed(1)} h` : `${Math.round(s / 60)} min`);
note(`quem pensa: ${Lsol} ações (~${Math.round(tSol)} s andando, pondo e recolhendo); T pensar estimado ${min(T_PENSAR)} (ler as quatro balanças com a conta da 1ª metade, achar o chão firme de onde se troca o dado)`);
note(`o andarilho cego: ~${Math.round(wN)} ações, ~${min(wT)} (${(wT / T_PENSAR).toFixed(1)} vezes o pensar)`);
note(`«um por um» (o da s3): ${capped ? 'mais de ' : '~'}${Math.round(U.n)} ações, ${capped ? 'mais de ' : '~'}${min(U.t)} (${(U.t / T_PENSAR).toFixed(1)} vezes${capped ? `; ${capped} das 300 corridas pararam em ${CAP.toLocaleString('pt-BR')} ações sem sair` : ''})`);
note(`o explorador que mapeia todos os ${allSeen.length} estados sem fazer a conta: ~${Math.round(X.n)} ações, ~${min(X.t)} (${(X.t / T_PENSAR).toFixed(1)} vezes): o elo mais fraco`);
check(wT >= 5 * T_PENSAR, `o andarilho cego custa ${(wT / T_PENSAR).toFixed(1)} vezes o pensar (a lei das salas de espaço pede 5)`);
check(U.t >= 5 * T_PENSAR, `testar à força («um por um», como na s3) custa ${(U.t / T_PENSAR).toFixed(1)} vezes o pensar`);
check(X.t >= 1.5 * T_PENSAR, `e mesmo quem mapeia tudo sem fazer a conta gasta ${(X.t / T_PENSAR).toFixed(1)} vezes o pensar`);

// ══ 5. A L3 E A RÉGUA ══
console.log('\n5. A L3 e a régua');
check(/recomecar: toStart/.test(ROOM) && /estado: \(\) =>/.test(ROOM), 'o contrato do motor: recomecar() põe tudo como no começo (o dado na mão, as balanças no lugar delas) e estado() o descreve');
note('a sala não tem julgamento: é de espaço e não tem beco (acima: de todo estado alcançável se chega à saída, mesmo sem cair). Cair no fosso (pisar num prato que desceu, ou recolher em cima do prato pesado) é um erro de execução com a física à vista: o escuro e a volta à entrada, com o dado na mão, que é a sala inteira de volta ao começo (ela não guarda nada além do dado e do jogador). Não há o que a Casa recusar; o único «sim» é chegar ao alto da escada.');
note('Ficha: introdução da face (a 2ª do Peso) · sala de espaço · I 2 (caem «não se pode estar na balança quando ela pende» — o PILAR do meio não mexe: é dele, e das ilhas, que se troca o dado de uma balança para a outra — e «o prato a carregar é o que se pisa» — C e D se nivelam pelo prato que fica para trás ou de lado; o uso novo: a balança é chão, e só nivelada) · O 2 ((a) papel: em parte, as pedras se copiam, mas não o chão firme de cada troca; (b) as peças como parecem: não, a balança da entrada leva para a direita, longe da porta, e o prato pesado de D, rente à porta, é o caminho mas não o lugar do dado; (c) regra escrita: não; (d) «qual combinação?»: não, é uma ordem) · M 2 (o dado decide onde se pisa, e onde se pisa decide em que prato o dado chega) · Inf 1 (espalhada: as pedras dos oito pratos, vistas da borda e de cada pilar) · F 3 (o plano ao acaso, 1 em bilhões; o andarilho e o «um por um», centenas de vezes o pensar) · nota 10 → faixa 3 (acima do mínimo de uma introdução, a faixa 2)');
console.log(`  (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
console.log(fail ? '\nFALHOU' : '\nOK: Os Quatro Pratos: a balança é chão só nivelada, o pilar não mexe, as quatro balanças numa ordem só, ninguém preso, e testar à força custa muito mais que pensar.');
process.exit(fail ? 1 : 0);
