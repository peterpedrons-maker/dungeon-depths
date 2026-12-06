// Verifica «As Pontes Levadiças» (capítulo 2, sala 8, nível 6; docs/cap2/puzzles.md, ficha s8, 3ª rodada; no jogo com ?cap2=1,
// src/scene/rooms/c2levadicas.ts; DESIGN.md §133). Uso: node tools/verify_c2_levadicas.mjs
// Este verificador LÊ a sala: o bloco JSON entre `const SALA = ` e `; // fim da SALA` em rooms/c2levadicas.ts (a geometria, as massas, as cordas).
//
// Fogo + Peso. A sala SOBE 6 m em três lances: a ENTRADA (E, a 0), a ILHA 1 (de 0 a 2, com a escada), a ILHA 2 (de 2 a 4), o PATAMAR (de 4 a 6,
// com a placa e a porta). Entre cada dois, um poço de 2,8 m, de parede a parede, com uma PONTE LEVADIÇA: a LAJE (um GRANDE) numa corrente que passa
// por uma roda até o CESTO (a regra do Contrapeso, `makeRoda`: o mais pesado desce; IGUAL, fica onde está; a Casa não pesa gente).
//   ponte X (a 0):  laje um GRANDE (2)            · cesto um PEQUENO preso + um PEQUENO na corda rx (embaixo do cesto) = 2 → IGUAL
//   ponte Y (a 2):  laje um GRANDE + um PEQUENO na corda ry (pendurado do lado da laje) = 3 · cesto um PEQUENO + um PEQUENO na corda ry2 = 2 → pende
//   ponte Z (a 4):  laje um GRANDE (2)            · cesto um PEQUENO (1), NUM NICHO NA ENTRADA: a corrente corre pelo teto até lá → pende
// O Fogo queima uma corda e a pedra cai no fundo do poço: aquele lado fica mais leve até a Casa repor (cair num poço: o escuro, a volta à entrada,
// e a Casa repõe tudo). O dado de Peso (2) só pesa parado numa peça; com ele fora da mão, não há Fogo.
// Solução: o dado no cesto X, recolher (X fica); atravessar; queimar ry; o dado no cesto Y, recolher (Y fica); VOLTAR À ENTRADA; o dado no cesto Z
// (Z sobe); atravessar X, Y e Z; recolher (Z cai atrás); o dado na placa.
import { readFileSync, writeFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/scene/rooms/c2levadicas.ts', import.meta.url), 'utf8');
const a0 = src.indexOf('\nconst SALA = ') + 1;
const a1 = src.indexOf('; // fim da SALA', a0);
if (a0 < 1 || a1 < 0) throw new Error('não achei o bloco SALA em rooms/c2levadicas.ts');
const SALA = JSON.parse(src.slice(a0 + 'const SALA = '.length, a1));
const { X0, X1, Z0, Z1, TETO, POCO } = SALA.sala;
const PON = SALA.pontes;
const IDS = PON.map((p) => p.id);
const CORDAS = SALA.cordas;
const PEDRA = SALA.pedra;
const NI = SALA.nicho;
const PL = SALA.placa;
const PORTA_Y = SALA.sala.porta.y;
const DADO = SALA.dado;
// a solução da ficha (pelo que o dado faz)
const SOLUCAO = ['dado → cestoX', 'recolher', 'queimar ry', 'dado → cestoY', 'recolher', 'dado → cestoZ', 'recolher', 'dado → placa'];

// o motor (src/scene/scene.ts): posicionar até 3,2 m do olho; o Peso arremessado com PHYS[2]; o Fogo com PHYS[3] e a mira de Fogo (`arcTo`, o arco
// baixo até o ponto da corda, até 12 m na horizontal; o arremesso inteiro, com as caixas e a zona de queima, em `voaFogo`, DESIGN.md §133.2); a mão
// 0,26 m abaixo do olho; o jogador com o olho a 1,6 e o raio 0,3, que sobe sozinho
// degraus de até 0,3 m e cai de qualquer beirada levando o embalo (gravidade 22)
const R = 0.22, EYE = 1.6, PR = 0.3, HAND_DY = 0.26, PLACE_RANGE = 3.2;
const PH = { speed: 6.5, up: 0.1, g: 30, e: 0.12, fr: 7 };
const RUN = 4.2 * 1.35;

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};

// ───────────────────────── as massas e as alturas ─────────────────────────
// m = { X: k, Y: k, Z: k }: k = 0 a laje EM CIMA (a ponte no lugar) · 1 a laje EMBAIXO (o cesto em cima). Como `makeRoda` (a = a laje, b = o cesto).
const lajeTop = (p, k) => p.nivel - k * p.curso;
const cestoFloor = (p, k) => p.cesto.alto - (1 - k) * p.curso;
const byId = Object.fromEntries(PON.map((p) => [p.id, p]));
// a corda: o trecho de cima (preso na peça) e o de baixo (o topo da pedra), com a peça onde ela está
function cordaSeg(c, m) {
  const p = byId[c.ponte];
  if (c.lado === 'cesto') {
    const top = cestoFloor(p, m[p.id]) - 0.06;
    return { x: c.x, z: c.z, y1: top, y0: top - c.comp };
  }
  const top = lajeTop(p, m[p.id]) - 0.3; // (o braço de ferro na face da laje)
  return { x: c.x, z: c.z, y1: top, y0: top - c.comp };
}
// a física das correntes (makeRoda): o mais pesado desce; IGUAL, fica. `pesos` troca as massas (as variantes); `dado` = onde ele descansa.
function fis(m, burned, dado, pesos = {}) {
  const out = { ...m };
  for (const p of PON) {
    let L = pesos[`laje${p.id}`] ?? p.laje.peso;
    let C = pesos[`cesto${p.id}`] ?? p.cesto.peso;
    for (const c of CORDAS) {
      if (c.ponte !== p.id || burned.includes(c.id)) continue;
      const w = pesos[c.id] ?? c.peso;
      if (c.lado === 'laje') L += w;
      else C += w;
    }
    if (dado === `laje${p.id}`) L += DADO;
    if (dado === `cesto${p.id}`) C += DADO;
    out[p.id] = C > L ? 0 : L > C ? 1 : m[p.id];
  }
  return out;
}
const MASSAS = (burned = []) => Object.fromEntries(PON.map((p) => {
  let L = p.laje.peso, C = p.cesto.peso;
  for (const c of CORDAS) if (c.ponte === p.id && !burned.includes(c.id)) c.lado === 'laje' ? (L += c.peso) : (C += c.peso);
  return [p.id, [L, C]];
}));

// ───────────────────────── o chão, por mecanismo ─────────────────────────
const inR = (r, x, z) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
const WALL = 99;
const trechoH = (t, z) => {
  const d = t.z1 - z;
  if (d <= t.pe) return t.lo;
  const n = Math.round((t.hi - t.lo) / SALA.degrau.alto);
  const i = Math.ceil((d - t.pe) / SALA.degrau.piso - 1e-9);
  return i <= n - 1 ? t.lo + i * SALA.degrau.alto : t.hi;
};
const MURETA = [{ x0: NI.x0, x1: NI.poco.x0, z0: NI.z0, z1: Z1 }, { x0: NI.x0, x1: X1, z0: NI.z0, z1: NI.poco.z0 }];
const cestoIn = (p, x, z) => inR(p.cesto, x, z);
const cestoBorda = (p, x, z) => x < p.cesto.x0 + 0.08 || x > p.cesto.x1 - 0.08 || z < p.cesto.z0 + 0.08 || z > p.cesto.z1 - 0.08;
function cellOf(m, x, z) {
  if (x < X0 || x > X1 || z < Z0 || z > Z1) return { h: WALL, k: 'parede' };
  const pz = byId.Z;
  if (MURETA.some((r) => inR(r, x, z))) return { h: NI.mureta, k: 'mureta' };
  if (inR(NI.poco, x, z)) {
    if (cestoIn(pz, x, z)) return { h: cestoFloor(pz, m.Z) + (cestoBorda(pz, x, z) ? pz.cesto.borda : 0), k: 'cestoZ' };
    return { h: POCO, k: 'poco' };
  }
  if (z >= SALA.E.z0) return { h: SALA.E.y, k: 'E' };
  for (const t of SALA.trechos) if (z >= t.z0 && z < t.z1) return { h: trechoH(t, z), k: t.id };
  for (const p of PON) {
    if (z < p.z0 || z >= p.z1) continue;
    if (x >= p.laje.x0 && x <= p.laje.x1) return { h: lajeTop(p, m[p.id]), k: `laje${p.id}` };
    if (p.id !== 'Z' && cestoIn(p, x, z)) return { h: cestoFloor(p, m[p.id]) + (cestoBorda(p, x, z) ? p.cesto.borda : 0), k: `cesto${p.id}` };
    return { h: POCO, k: 'poco' };
  }
  return { h: WALL, k: 'parede' };
}

const D = 0.1;
const NX = Math.round((X1 - X0) / D), NZ = Math.round((Z1 - Z0) / D);
const cx = (i) => X0 + D * (i + 0.5), cz = (j) => Z0 + D * (j + 0.5);
const idx = (i, j) => j * NX + i;
const toCell = (x, z) => {
  const i = Math.floor((x - X0) / D), j = Math.floor((z - Z0) / D);
  return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : idx(i, j);
};
const MECH = [];
for (let b = 0; b < 8; b++) MECH.push({ X: b & 1, Y: (b >> 1) & 1, Z: (b >> 2) & 1 });
const mKey = (m) => m.X + 2 * m.Y + 4 * m.Z;
const M0 = { X: 1, Y: 1, Z: 1 }; // (o começo: as três lajes no fundo)

// ───────────────────────── o jogador: de pé, andando, caindo ─────────────────────────
function buildWorld(m) {
  const N = NX * NZ;
  const h = new Float32Array(N), kind = new Array(N);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const c = cellOf(m, cx(i), cz(j));
    h[idx(i, j)] = c.h;
    kind[idx(i, j)] = c.k;
  }
  const hAt = (x, z) => {
    const c = toCell(x, z);
    return c < 0 ? WALL : h[c];
  };
  const muro = new Uint8Array(N);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const c = idx(i, j);
    if (h[c] >= WALL) { muro[c] = 1; continue; }
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const ii = i + di, jj = j + dj;
      if (ii >= 0 && jj >= 0 && ii < NX && jj < NZ && h[c] - h[idx(ii, jj)] > 0.3) muro[c] = 1;
    }
  }
  // o degrau da escada (0,2) não é muro: o motor sobe sozinho até 0,3
  const stand = new Uint8Array(N);
  const rr = Math.round(PR / D);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const c = idx(i, j);
    if (h[c] >= WALL || kind[c] === 'mureta' || kind[c].startsWith('cesto')) continue;
    let ok = true;
    for (let dj = -rr; dj <= rr && ok; dj++) for (let di = -rr; di <= rr && ok; di++) {
      if (di * di + dj * dj > rr * rr) continue;
      const ii = i + di, jj = j + dj;
      if (ii < 0 || jj < 0 || ii >= NX || jj >= NZ) { ok = false; continue; }
      const k = idx(ii, jj);
      if (muro[k] && h[k] > h[c] + 0.3) ok = false;
    }
    if (ok) stand[c] = 1;
  }
  // morto: no fundo de um poço, num cesto, ou numa laje que não está em cima (dentro do poço)
  const nivelOf = (k) => byId[k.slice(4)]?.nivel;
  const dead = (c) => kind[c] === 'poco' || kind[c].startsWith('cesto') || (kind[c].startsWith('laje') && h[c] < nivelOf(kind[c]) - 0.6);
  const snap = (c) => {
    if (c < 0) return -1;
    if (stand[c] || dead(c)) return c;
    const i0 = c % NX, j0 = Math.floor(c / NX);
    let best = -1, bd = 1e9;
    for (let dj = -5; dj <= 5; dj++) for (let di = -5; di <= 5; di++) {
      const ii = i0 + di, jj = j0 + dj;
      if (ii < 0 || jj < 0 || ii >= NX || jj >= NZ) continue;
      const k = idx(ii, jj);
      if (!stand[k] || Math.abs(h[k] - h[c]) > 0.05) continue;
      const dd = di * di + dj * dj;
      if (dd < bd) { bd = dd; best = k; }
    }
    return best;
  };
  const DEATH = N;
  const voos = new Set();
  const adj = Array.from({ length: N + 1 }, () => []);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const c = idx(i, j);
    if (!stand[c] || dead(c)) continue;
    let beirada = false;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue;
      const ii = i + di, jj = j + dj;
      if (ii < 0 || jj < 0 || ii >= NX || jj >= NZ) continue;
      const k = idx(ii, jj);
      const dh = h[k] - h[c];
      if (dh < -0.3) beirada = true;
      if (Math.abs(dh) <= 0.3 && stand[k]) adj[c].push(dead(k) ? DEATH : k);
    }
    if (!beirada) continue;
    for (let a = 0; a < 24; a++) for (const sp of [0.8, 2.5, 4.2, RUN]) {
      const vx = Math.cos((a * Math.PI) / 12) * sp, vz = Math.sin((a * Math.PI) / 12) * sp;
      let x = cx(i), z = cz(j), t = 0, land = -1;
      for (let s = 0; s < 80; s++) {
        t += 0.02;
        const nx = x + vx * 0.02, nz = z + vz * 0.02, feet = h[c] - 11 * t * t;
        const g = hAt(nx, nz);
        if (g > feet + 0.3) { land = toCell(x, z); if (hAt(x, z) > feet + 0.3) land = c; break; }
        x = nx; z = nz;
        if (g >= feet) { land = toCell(x, z); break; }
      }
      if (land < 0) land = toCell(x, z);
      const k = snap(land);
      if (k < 0 || k === c) continue;
      const fundo = dead(k);
      voos.add(`${kind[c]}>${fundo ? 'poço' : kind[k]}`);
      adj[c].push(fundo ? DEATH : k);
    }
  }
  // componentes fortemente conexas (Tarjan iterativo)
  const index = new Int32Array(N + 1).fill(-1), low = new Int32Array(N + 1), comp = new Int32Array(N + 1).fill(-1);
  const onSt = new Uint8Array(N + 1), st = [];
  let cnt = 0, nc = 0;
  for (let s = 0; s <= N; s++) {
    if (index[s] >= 0 || (s < N && !stand[s] && s !== DEATH)) continue;
    const work = [[s, 0]];
    index[s] = low[s] = cnt++; st.push(s); onSt[s] = 1;
    while (work.length) {
      const top = work[work.length - 1];
      const [v, ei] = top;
      if (ei < adj[v].length) {
        top[1]++;
        const w = adj[v][ei];
        if (index[w] < 0) { index[w] = low[w] = cnt++; st.push(w); onSt[w] = 1; work.push([w, 0]); }
        else if (onSt[w]) low[v] = Math.min(low[v], index[w]);
      } else {
        work.pop();
        if (work.length) { const u = work[work.length - 1][0]; low[u] = Math.min(low[u], low[v]); }
        if (low[v] === index[v]) { let w; do { w = st.pop(); onSt[w] = 0; comp[w] = nc; } while (w !== v); nc++; }
      }
    }
  }
  const cadj = Array.from({ length: nc }, () => new Set());
  const cells = Array.from({ length: nc }, () => []);
  for (let c = 0; c < N; c++) {
    if (comp[c] < 0 || !stand[c]) continue;
    cells[comp[c]].push(c);
    for (const w of adj[c]) if (comp[w] !== comp[c]) cadj[comp[c]].add(comp[w]);
  }
  return { m, h, kind, stand, dead, snap, comp, cadj, cells, DEATH, deathComp: comp[DEATH], hAt, N, voos };
}

// ───────────────────────── o dado de Peso: posicionar e arremessar ─────────────────────────
const ins = (r, d) => ({ x0: r.x0 + d, x1: r.x1 - d, z0: r.z0 + d, z1: r.z1 - d });
const ALVOS = {};
for (const p of PON) {
  ALVOS[`cesto${p.id}`] = (m) => ({ r: ins(p.cesto, 0.08), y: cestoFloor(p, m[p.id]) });
  ALVOS[`laje${p.id}`] = (m) => ({ r: { x0: p.laje.x0, x1: p.laje.x1, z0: p.z0, z1: p.z1 }, y: lajeTop(p, m[p.id]) });
}
ALVOS.placa = () => ({ r: { x0: PL.x - PL.half, x1: PL.x + PL.half, z0: PL.z - PL.half, z1: PL.z + PL.half }, y: PORTA_Y });
const NOMES = Object.keys(ALVOS);
const tagAt = (W, x, z) => {
  for (const n of NOMES) {
    const a = ALVOS[n](W.m);
    if (inR(a.r, x, z) && (n === 'placa' || n.startsWith('laje') || W.hAt(x, z) <= a.y + 0.01)) return n;
  }
  return null;
};
const distRect = (r, x, z) => Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1));
const vooMax = (dy) => {
  let mx = -1;
  for (let th = -1.2; th <= 1.5; th += 0.002) {
    const vh = PH.speed * Math.cos(th) + 0.6 * RUN, vy = PH.speed * Math.sin(th) + PH.up * PH.speed;
    const disc = vy * vy + 2 * PH.g * (EYE - HAND_DY - dy - R);
    if (disc >= 0) mx = Math.max(mx, (vh * (vy + Math.sqrt(disc))) / PH.g);
  }
  return mx;
};
function podePosicionar(W, c, alvo) {
  const ex = cx(c % NX), ez = cz(Math.floor(c / NX)), ey = W.h[c] + EYE;
  const { r, y } = alvo;
  if (distRect(r, ex, ez) > PLACE_RANGE) return false;
  if (ey < y + 0.05) return false;
  for (let px = r.x0 + 0.05; px <= r.x1; px += 0.2) for (let pz = r.z0 + 0.05; pz <= r.z1; pz += 0.2) {
    const L = Math.hypot(px - ex, y - ey, pz - ez);
    if (L > PLACE_RANGE) continue;
    if (W.hAt(px, pz) > y + 0.01) continue;
    let ok = true;
    for (let s = 0.05; s < L - 0.06 && ok; s += 0.05) {
      const u = s / L, x = ex + (px - ex) * u, z = ez + (pz - ez) * u, yy = ey + (y - ey) * u;
      if (W.hAt(x, z) > yy || yy > TETO) ok = false;
    }
    if (ok) return true;
  }
  return false;
}
function pousoIdeal(x0, z0, feet, yaw, pitch, runDir, runSp, topo) {
  const fx = Math.cos(yaw) * Math.cos(pitch), fz = Math.sin(yaw) * Math.cos(pitch), fy = Math.sin(pitch);
  const px = x0 + 0.6 * fx - 0.3 * Math.sin(yaw), pz = z0 + 0.6 * fz + 0.3 * Math.cos(yaw), py = feet + EYE - HAND_DY;
  const vx = PH.speed * fx + 0.6 * Math.cos(runDir) * runSp, vz = PH.speed * fz + 0.6 * Math.sin(runDir) * runSp, vy = PH.speed * fy + PH.up * PH.speed;
  const disc = vy * vy + 2 * PH.g * (py - topo - R);
  if (disc < 0) return null;
  const t = (vy + Math.sqrt(disc)) / PH.g;
  return [px + vx * t, pz + vz * t, Math.hypot(vx, vz)];
}
function arremesso(W, x0, z0, feet, yaw, pitch, runDir, runSp) {
  const fx = Math.cos(yaw) * Math.cos(pitch), fz = Math.sin(yaw) * Math.cos(pitch), fy = Math.sin(pitch);
  const rx = -Math.sin(yaw), rz = Math.cos(yaw);
  let px = x0 + 0.6 * fx + 0.3 * rx, pz = z0 + 0.6 * fz + 0.3 * rz, py = feet + EYE - HAND_DY;
  if (W.hAt(px, pz) > py - R) { px = x0; pz = z0; }
  let vx = PH.speed * fx + 0.6 * Math.cos(runDir) * runSp, vz = PH.speed * fz + 0.6 * Math.sin(runDir) * runSp, vy = PH.speed * fy + PH.up * PH.speed;
  const dt = 1 / 120;
  let rest = 0;
  for (let s = 0; s < 600; s++) {
    vy -= PH.g * dt;
    const ox = px, oz = pz, oy = py;
    px += vx * dt; py += vy * dt; pz += vz * dt;
    if (py > TETO - R) { py = TETO - R; vy = -PH.e * vy; }
    let g = W.hAt(px, pz), chao = false;
    if (g > oy - R + 0.25) { px = ox; pz = oz; vx *= -PH.e; vz *= -PH.e; g = W.hAt(px, pz); }
    if (py - R < g) {
      py = g + R;
      if (vy < 0) vy = -PH.e * vy;
      chao = true;
    }
    if (chao) {
      const k = Math.exp(-PH.fr * dt);
      vx *= k; vz *= k;
      if (Math.abs(vy) < 0.6) vy = 0;
    }
    if (chao && Math.hypot(vx, vy, vz) < 0.45) rest += dt; else rest = 0;
    if (rest > 0.2) return tagAt(W, px, pz);
  }
  return tagAt(W, px, pz);
}
function podeArremessar(W, c, alvo, nome) {
  const ex = cx(c % NX), ez = cz(Math.floor(c / NX)), feet = W.h[c];
  const dy = alvo.y - feet;
  if (dy > EYE - HAND_DY + (PH.speed + PH.up * PH.speed) ** 2 / (2 * PH.g) - R) return false;
  if (distRect(alvo.r, ex, ez) > vooMax(dy) + 0.7 + 1.5) return false;
  const ang = [[alvo.r.x0, alvo.r.z0], [alvo.r.x1, alvo.r.z0], [alvo.r.x0, alvo.r.z1], [alvo.r.x1, alvo.r.z1]].map(([x, z]) => Math.atan2(z - ez, x - ex));
  const a0 = Math.atan2((alvo.r.z0 + alvo.r.z1) / 2 - ez, (alvo.r.x0 + alvo.r.x1) / 2 - ex);
  let span = 0;
  for (const a of ang) span = Math.max(span, Math.abs(Math.atan2(Math.sin(a - a0), Math.cos(a - a0))));
  span = Math.min(Math.PI, span + 0.3);
  for (let yaw = a0 - span; yaw <= a0 + span; yaw += 0.05) for (let pitch = -1.2; pitch <= 1.5; pitch += 0.05) {
    for (const [rd, rs] of [[0, 0], [0, RUN]]) {
      const pi = pousoIdeal(ex, ez, feet, yaw, pitch, yaw + rd, rs, alvo.y);
      if (!pi || distRect(alvo.r, pi[0], pi[1]) > 0.25 + pi[2] / PH.fr) continue;
      if (arremesso(W, ex, ez, feet, yaw, pitch, yaw + rd, rs) === nome) return true;
    }
  }
  return false;
}

// ───────────────────────── o dado de Fogo nas cordas: o MESMO arremesso do motor ─────────────────────────
// (enigmista, DESIGN.md §133.2) O modelo antigo voava o dado entre as caixas das lajes e dos cestos só, e achava caminho até a ry; no jogo, nenhum
// arremesso a queimava (o braço de ferro fica bem em cima da corda, e o dado, com 22 cm de raio, vindo de cima, batia nele e voltava). Agora o
// verificador faz o que o motor faz (src/scene/scene.ts):
//   - a MÃO: 0,6 m à frente do olho (na direção da mira, em 3D), 0,3 m à direita, 0,26 m abaixo do olho; se ela cai dentro de uma caixa, o dado sai
//     do último ponto livre entre o olho e ela (`throwDie`);
//   - a MIRA DE FOGO (`fireAim` da sala): o olho aponta um ponto da corda, entre o alto e o pé dela (o ponto vai para dentro de 6 cm), e o dado sai
//     no ARCO BAIXO até ele (`arcTo`: rapidez 8,5, gravidade 16);
//   - o voo em passos de 1/120 s, com as CAIXAS da sala (as paradas: as ilhas, os degraus, as beiras, as rodas, os lampiões do poço; as que andam
//     com o mecanismo: a laje, o cesto e o PEQUENO preso, os braços de ferro, o esquadro, as pedras penduradas, as correntes) e o quique delas
//     (`collideBox`, e = 0,5), e a AJUDA DE MIRA (`fireNear`: a menos de 0,5 m da corda, o voo se curva até ela);
//   - a QUEIMA, a cada passo, antes de a caixa empurrar o dado (`clampDie` da sala): a menos de R + folga do eixo da corda, do pé da pedra ao alto
//     do ferro de onde ela pende + R.
const Rq = SALA.queima, ARMv = Rq.braco, ESPv = PON[0].laje.esp;
const FOGO = { speed: 8.5, g: 16, e: 0.5 };
const HIT = R + Rq.folga;
const box = (x0, x1, y0, y1, z0, z1) => ({ x0, x1, y0, y1, z0, z1 });
// as caixas paradas (as que o voo de uma ilha até uma corda pode tocar)
const STAT = [];
{
  const E0 = SALA.E.z0;
  STAT.push(box(X0, NI.x0, POCO, 0, E0, Z1), box(NI.x0, X1, POCO, 0, E0, NI.z0));
  for (const m of MURETA) STAT.push(box(m.x0, m.x1, POCO, NI.mureta, m.z0, m.z1));
  for (const t of SALA.trechos) {
    const n = Math.round((t.hi - t.lo) / SALA.degrau.alto);
    STAT.push(box(X0, X1, POCO, t.lo, t.z1 - t.pe, t.z1));
    for (let i = 1; i < n; i++) {
      const zb = t.z1 - t.pe - (i - 1) * SALA.degrau.piso;
      STAT.push(box(X0, X1, POCO, t.lo + i * SALA.degrau.alto, zb - SALA.degrau.piso, zb));
    }
    STAT.push(box(X0, X1, POCO, t.hi, t.z0, t.z1 - t.pe - (n - 1) * SALA.degrau.piso));
  }
  for (const p of PON) {
    // as beiras: o lábio de 6 cm para dentro do poço, fora do caminho da laje
    for (const [xa, xb] of [[X0, -1.45], [1.45, X1]]) STAT.push(box(xa, xb, p.nivel - 0.24, p.nivel, p.z1 - 0.06, p.z1), box(xa, xb, p.nivel - 0.24, p.nivel, p.z0, p.z0 + 0.06));
    if (p.roda) {
      const rd = p.roda;
      STAT.push(box(rd.x - rd.r - 0.08, rd.x + rd.r + 0.08, rd.y - rd.r - 0.08, TETO, rd.z - 0.3, rd.z + 0.32), box(rd.x - 0.34, rd.x + 0.34, rd.y - 0.32, rd.y + 0.32, rd.z + 0.25, rd.z + 0.34));
    }
    // o lampião em cima de cada poço, na parede da esquerda (a gaiola a 36 cm da parede)
    STAT.push(box(X0 - 0.1, X0 + 0.46, p.nivel + 1.3 - 0.26, p.nivel + 1.3 + 0.15, (p.z0 + p.z1) / 2 - 0.1, (p.z0 + p.z1) / 2 + 0.1));
  }
  // os dois lampiões no fundo do poço Y, na parede da ilha 1
  for (const x of [-3.4, 4.9]) STAT.push(box(x - 0.1, x + 0.1, 2 - 3.3 - 0.26, 2 - 3.3 + 0.15, byId.Y.z1 - 0.01 - 0.46, byId.Y.z1 - 0.01 + 0.1));
}
// o alto do ferro de onde a corda pende (como `ironTop` da sala)
const ironTop = (c, m) => {
  const p = byId[c.ponte];
  return c.lado === 'cesto' ? cestoFloor(p, m[p.id]) + p.cesto.borda + 0.03 : lajeTop(p, m[p.id]) - ARMv + 0.04;
};
// as caixas que andam, com o mecanismo m e as cordas queimadas b (a pedra de uma corda queimada está no fundo)
function movingBoxes(m, b = []) {
  const out = [];
  for (const p of PON) {
    const ly = lajeTop(p, m[p.id]), cy = cestoFloor(p, m[p.id]);
    const C = p.cesto, CX = (C.x0 + C.x1) / 2, CZ = (C.z0 + C.z1) / 2, cz = (p.z0 + p.z1) / 2;
    out.push(box(p.laje.x0, p.laje.x1, ly - ESPv, ly, p.z0, p.z1));
    out.push(box(C.x0, C.x1, cy - 0.07, cy, C.z0, C.z1), box(C.x0 + 0.1, C.x0 + 0.1 + PEDRA, cy, cy + PEDRA, CZ - PEDRA / 2, CZ + PEDRA / 2));
    for (const [x0, x1, z0, z1] of [[C.x0, C.x1, C.z0, C.z0 + 0.08], [C.x0, C.x1, C.z1 - 0.08, C.z1], [C.x0, C.x0 + 0.08, C.z0, C.z1], [C.x1 - 0.08, C.x1, C.z0, C.z1]]) out.push(box(x0, x1, cy, cy + C.borda, z0, z1));
    const top = p.roda ? p.roda.y : TETO;
    out.push(box(p.laje.x1 - 0.01, 1.45 + 0.06, ly - 0.33, top, cz - 0.08, cz + 0.08), box(CX - 0.05, CX + 0.05, cy + 1.15, top, CZ - 0.05, CZ + 0.05));
    for (const c of CORDAS) {
      if (c.ponte !== p.id) continue;
      const a0 = c.lado === 'laje' ? (c.x < (p.laje.x0 + p.laje.x1) / 2 ? p.laje.x0 : p.laje.x1) : c.x > CX ? C.x1 : C.x0;
      const lo = Math.min(a0, c.x), hi = Math.max(a0, c.x);
      if (c.lado === 'laje') {
        out.push(box(lo - 0.04, hi + 0.04, ly - ARMv - 0.16, ly - ARMv + 0.04, c.z - 0.06, c.z + 0.06));
        const xm = a0 + (c.x - a0) * 0.5;
        out.push(box(Math.min(a0, xm) - 0.03, Math.max(a0, xm) + 0.03, ly - ESPv - 0.04, ly - ARMv, c.z - 0.06, c.z + 0.06));
      } else out.push(box(lo - 0.04, hi + 0.04, cy - 0.1, cy + 0.1, c.z - 0.06, c.z + 0.06), box(lo - 0.03, hi + 0.03, cy - 0.1, cy + C.borda + 0.03, c.z - 0.05, c.z + 0.05));
      // a pedra pendurada (ou caída no fundo)
      const y = b.includes(c.id) ? POCO + PEDRA : cordaSeg(c, m).y0;
      out.push(box(c.x - PEDRA / 2, c.x + PEDRA / 2, y - PEDRA - 0.04, y + 0.04, c.z - PEDRA / 2, c.z + PEDRA / 2));
    }
  }
  return out;
}
const d2box = (b, x, y, z) => (x - Math.min(b.x1, Math.max(b.x0, x))) ** 2 + (y - Math.min(b.y1, Math.max(b.y0, y))) ** 2 + (z - Math.min(b.z1, Math.max(b.z0, z))) ** 2;
// o quique numa caixa (collideBox do motor): empurra o dado para fora e reflete a velocidade com `e`
function collide(b, P, V, e) {
  const cx0 = Math.min(b.x1, Math.max(b.x0, P[0])), cy0 = Math.min(b.y1, Math.max(b.y0, P[1])), cz0 = Math.min(b.z1, Math.max(b.z0, P[2]));
  let nx = P[0] - cx0, ny = P[1] - cy0, nz = P[2] - cz0;
  const dd = nx * nx + ny * ny + nz * nz;
  if (dd >= R * R) return false;
  let pen;
  if (dd > 1e-10) {
    const d = Math.sqrt(dd);
    nx /= d; ny /= d; nz /= d;
    pen = R - d;
  } else {
    const o = [[P[0] - b.x0, -1, 0, 0], [b.x1 - P[0], 1, 0, 0], [P[1] - b.y0, 0, -1, 0], [b.y1 - P[1], 0, 1, 0], [P[2] - b.z0, 0, 0, -1], [b.z1 - P[2], 0, 0, 1]].sort((u, v) => u[0] - v[0])[0];
    [, nx, ny, nz] = o;
    pen = o[0] + R;
  }
  P[0] += nx * pen; P[1] += ny * pen; P[2] += nz * pen;
  const vn = V[0] * nx + V[1] * ny + V[2] * nz;
  if (vn < 0) { V[0] -= (1 + e) * vn * nx; V[1] -= (1 + e) * vn * ny; V[2] -= (1 + e) * vn * nz; }
  return true;
}
// a zona de queima (a corda c, com o mecanismo m): `velha` = a de antes (só a corda, a 24 cm, do alto da corda + 10 cm até a pedra)
function naZona(c, m, x, y, z, velha) {
  const s = cordaSeg(c, m);
  const h = Math.hypot(x - c.x, z - c.z);
  if (velha) return h < 0.24 && y > s.y0 - 0.3 && y < s.y1 + 0.1;
  return h < HIT && y > s.y0 - 0.3 && y < ironTop(c, m) + R + 0.03;
}
// um arremesso de Fogo do olho (ex, ey, ez) até o ponto (tx, ty, tz) da corda c; devolve true se ela queima
function voaFogo(ex, ey, ez, tx, ty, tz, c, m, boxes, velha) {
  // a mira e a mão
  const dx = tx - ex, dy = ty - ey, dz = tz - ez, L = Math.hypot(dx, dy, dz);
  const fx = dx / L, fy = dy / L, fz = dz / L;
  const hl = Math.hypot(fx, fz) || 1;
  const rx = -fz / hl, rz = fx / hl; // (a direita de quem olha para (fx, fz))
  let hx = ex + 0.6 * fx + 0.3 * rx, hy = ey - 0.26, hz = ez + 0.6 * fz + 0.3 * rz;
  const hit = (x, y, z) => boxes.some((b) => d2box(b, x, y, z) < R * R);
  {
    let free = 0;
    for (let k = 1; k <= 12; k++) {
      const u = k / 12;
      if (hit(ex + (hx - ex) * u, ey + (hy - ey) * u, ez + (hz - ez) * u)) break;
      free = u;
    }
    if (free < 1) { hx = ex + (hx - ex) * free; hy = ey + (hy - ey) * free; hz = ez + (hz - ez) * free; }
  }
  // o arco baixo (arcTo)
  const X = Math.hypot(tx - hx, tz - hz);
  if (X < 0.05) return false;
  const v2 = FOGO.speed ** 2, g = FOGO.g;
  const disc = v2 * v2 - g * (g * X * X + 2 * (ty - hy) * v2);
  if (disc < 0) return false;
  const th = Math.atan((v2 - Math.sqrt(disc)) / (g * X));
  const vh = FOGO.speed * Math.cos(th);
  const P = [hx, hy, hz], V = [((tx - hx) / X) * vh, FOGO.speed * Math.sin(th), ((tz - hz) / X) * vh];
  // só as caixas perto do voo (a caixa do arco, folgada)
  const apex = hy + Math.max(0, V[1]) ** 2 / (2 * g);
  const bx0 = Math.min(hx, tx) - 1.2, bx1 = Math.max(hx, tx) + 1.2, bz0 = Math.min(hz, tz) - 1.2, bz1 = Math.max(hz, tz) + 1.2, by0 = Math.min(hy, ty) - 2, by1 = apex + 0.5;
  const near = boxes.filter((b) => b.x1 > bx0 && b.x0 < bx1 && b.z1 > bz0 && b.z0 < bz1 && b.y1 > by0 && b.y0 < by1);
  const s = cordaSeg(c, m);
  const dt = 1 / 120;
  for (let i = 0; i < 360; i++) {
    // a ajuda de mira (fireNear, no PC: 0,5 m; já existia antes)
    {
      const nx = c.x - P[0], ny = Math.max(s.y0 + 0.06, Math.min(s.y1 - 0.06, P[1])) - P[1], nz = c.z - P[2];
      const nd = Math.hypot(nx, ny, nz);
      if (nd < 0.5 && nd > 0.02 && nx * V[0] + ny * V[1] + nz * V[2] > 0) {
        const sp = Math.max(5, Math.hypot(V[0], V[1], V[2])) / nd, k = 1 - Math.exp(-dt * 14);
        V[0] += (nx * sp - V[0]) * k; V[1] += (ny * sp - V[1]) * k; V[2] += (nz * sp - V[2]) * k;
      }
    }
    V[1] -= g * dt;
    P[0] += V[0] * dt; P[1] += V[1] * dt; P[2] += V[2] * dt;
    if (P[1] < POCO + R) return false;
    // (a zona nova é conferida a cada passo, em `clampDie`; a velha era uma vez por quadro, no `update`: a 60 quadros, um passo sim, outro não)
    if ((!velha || i % 2 === 1) && naZona(c, m, P[0], P[1], P[2], velha)) return true;
    if (P[0] < X0 + R || P[0] > X1 - R || P[2] < Z0 + R || P[2] > Z1 - R || P[1] > TETO - R) return false;
    for (const b of near) collide(b, P, V, FOGO.e);
    if (Math.hypot(V[0], V[1], V[2]) < 0.45) return false;
  }
  return false;
}
const ALTURAS = [0.1, 0.3, 0.5, 0.7, 0.9];
function fogoAlcanca(W, c, co, boxes, velha = false) {
  const ex = cx(c % NX), ez = cz(Math.floor(c / NX)), ey = W.h[c] + EYE;
  const s = cordaSeg(co, W.m);
  const X = Math.hypot(co.x - ex, co.z - ez);
  if (X < 0.3 || X > 12) return false;
  for (const t of ALTURAS) {
    const ty = Math.max(s.y0 + 0.06, Math.min(s.y1 - 0.06, s.y1 - t * (s.y1 - s.y0)));
    if (voaFogo(ex, ey, ez, co.x, ty, co.z, co, W.m, boxes, velha)) return true;
  }
  return false;
}

// ───────────────────────── o alcance, por mecanismo e por lugar ─────────────────────────
const t0 = Date.now();
const WORLDS = MECH.map((m) => buildWorld(m));
const WW = (m) => WORLDS[mKey(m)];
// reach[mKey][alvo] = Uint8Array por célula (1 = posiciona, 2 = só arremessando); fogo[mKey][corda] = Uint8Array
const REACH = WORLDS.map((W) => {
  const out = {};
  for (const nome of NOMES) {
    const alvo = ALVOS[nome](W.m);
    const a = new Uint8Array(W.N);
    for (let c = 0; c < W.N; c++) if (W.stand[c] && !W.dead(c) && podePosicionar(W, c, alvo)) a[c] = 1;
    for (let j = 1; j < NZ; j += 3) for (let i = 1; i < NX; i += 3) {
      const c = idx(i, j);
      if (!W.stand[c] || W.dead(c) || a[c]) continue;
      if (podeArremessar(W, c, alvo, nome)) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const k = idx(i + di, j + dj);
        if (W.stand[k] && W.comp[k] === W.comp[c] && !a[k]) a[k] = 2;
      }
    }
    out[nome] = a;
  }
  return out;
});
// (o mapa do Fogo é feito com as três cordas penduradas; as que andam com o mecanismo, nas alturas dele. `velha` = a zona de antes, para a prova
// de que ela não queimava a ry)
const fireMap = (velha, so = () => true) => WORLDS.map((W) => {
  const out = {};
  const boxes = [...STAT, ...movingBoxes(W.m)];
  for (const co of CORDAS) {
    if (!so(W.m, co)) continue;
    const a = new Uint8Array(W.N);
    for (let j = 0; j < NZ; j += 2) for (let i = 0; i < NX; i += 2) {
      const c = idx(i, j);
      if (!W.stand[c] || W.dead(c)) continue;
      if (fogoAlcanca(W, c, co, boxes, velha)) for (let dj = 0; dj <= 1; dj++) for (let di = 0; di <= 1; di++) {
        const k = idx(Math.min(NX - 1, i + di), Math.min(NZ - 1, j + dj));
        if (W.stand[k] && W.comp[k] === W.comp[c]) a[k] = 1;
      }
    }
    out[co.id] = a;
  }
  return out;
});
const FIRE = fireMap(false);

// ───────────────────────── o espaço de estados ─────────────────────────
const ENT = toCell(0, 1.4);
const ALVO_PORTA = toCell(0, -23.6);
const label = (W, c) => W.kind[c];
const nameOf = (W, comp) => {
  const cnt = {};
  for (const c of W.cells[comp]) { const l = label(W, c); cnt[l] = (cnt[l] || 0) + 1; }
  return Object.entries(cnt).sort((a, b) => b[1] - a[1]).map((e) => e[0])[0];
};
// P: { pesos, semNicho (o cesto Z alcançado também da ilha 2), proibir (cordas), semVolta (não se anda para trás), semQueda }
function solve(P = {}) {
  const pesos = P.pesos || {};
  const fisP = (m, b, d) => fis(m, b, d, pesos);
  // (com `semVolta`, o estado guarda o lance mais adiantado de onde ele já agiu: dali para trás ele não age mais)
  const key = (s) => `${mKey(s.m)}|${s.b.slice().sort().join(',')}|${s.d}|${s.comp}${P.semVolta ? '|' + s.far : ''}`;
  const m0 = fisP(M0, [], 'hand');
  const start = { m: m0, b: [], d: 'hand', comp: WW(m0).comp[ENT], far: 0 };
  const states = new Map([[key(start), start]]);
  const edges = new Map();
  const q = [start];
  const add = (from, to, act, w) => {
    const k = key(to);
    if (!states.has(k)) { states.set(k, to); q.push(to); }
    const fk = key(from);
    if (!edges.has(fk)) edges.set(fk, []);
    if (!edges.get(fk).some((e) => e.to === k && e.act === act)) edges.get(fk).push({ to: k, act, w });
  };
  const reset = () => start;
  // o jogador na célula c quando o mecanismo vai de m0 a m1 (anda junto com a laje; se ela desce para dentro do poço, é cair)
  const muda = (m1, c, d, b) => {
    const W1 = WW(m1);
    const k = W1.snap(c);
    if (k < 0 || W1.dead(k)) return { ...reset(), caiu: true };
    return { m: m1, b, d, comp: W1.comp[k], far: Math.max(farOf(WW(m1), k), curFar) };
  };
  const ORD = { E: 0, lajeX: 0, I1: 1, lajeY: 1, I2: 2, lajeZ: 2, P: 3 };
  const farOf = (W, c) => (P.semVolta ? ORD[W.kind[c]] ?? 0 : 0);
  let curFar = 0;
  const atras = (W, c) => P.semVolta && farOf(W, c) < curFar;
  while (q.length) {
    const s = q.shift();
    const W = WW(s.m);
    curFar = s.far ?? 0;
    for (const n of W.cadj[s.comp]) {
      if (n === W.deathComp) {
        if (!P.semQueda) add(s, reset(), 'cair no poço (o escuro; a Casa repõe)', 1);
      } else add(s, { ...s, comp: n }, 'andar', 0);
    }
    const fire = FIRE[mKey(s.m)];
    const reach = REACH[mKey(s.m)];
    if (s.d === 'hand') {
      for (const nome of NOMES) {
        const a = reach[nome];
        const seen = new Set();
        for (const c of W.cells[s.comp]) {
          if ((!a[c] && !(P.semNicho && nome === 'cestoZ' && W.kind[c] === 'I2')) || atras(W, c)) continue;
          const r = muda(fisP(s.m, s.b, nome), c, nome, s.b);
          const k = key(r);
          if (seen.has(k)) continue;
          seen.add(k);
          add(s, r, `dado → ${nome} (de ${label(W, c)})${r.caiu ? ' → caiu' : ''}`, 1);
        }
      }
      for (const co of CORDAS) {
        if (s.b.includes(co.id) || (P.proibir || []).includes(co.id)) continue;
        const a = fire[co.id];
        const seen = new Set();
        for (const c of W.cells[s.comp]) {
          if (!a[c] || atras(W, c)) continue;
          const b = [...s.b, co.id];
          const r = muda(fisP(s.m, b, 'hand'), c, 'hand', b);
          const k = key(r);
          if (seen.has(k)) continue;
          seen.add(k);
          add(s, r, `queimar ${co.id} (de ${label(W, c)})${r.caiu ? ' → caiu' : ''}`, 1);
        }
      }
    } else {
      const seen = new Set();
      for (const c of W.cells[s.comp]) {
        if (atras(W, c)) continue;
        const r = muda(fisP(s.m, s.b, 'hand'), c, 'hand', s.b);
        const k = key(r);
        if (seen.has(k)) continue;
        seen.add(k);
        add(s, r, `recolher (de ${label(W, c)})${r.caiu ? ' → caiu' : ''}`, 1);
      }
    }
  }
  const isGoal = (s) => s.d === 'placa' && WW(s.m).comp[ALVO_PORTA] === s.comp;
  const goals = [...states.entries()].filter(([, s]) => isGoal(s)).map(([k]) => k);
  const bfs01 = (srcs, rev) => {
    const dist = new Map(srcs.map((k) => [k, 0]));
    const radj = new Map();
    if (rev) for (const [f, es] of edges) for (const e of es) { if (!radj.has(e.to)) radj.set(e.to, []); radj.get(e.to).push({ to: f, w: e.w, act: e.act }); }
    const dq = [...srcs];
    while (dq.length) {
      const u = dq.shift();
      for (const e of (rev ? radj.get(u) : edges.get(u)) || []) {
        if (P.semQuedaBusca && /^cair|caiu/.test(e.act)) continue; // (o escuro: cair no poço, ou ir junto com uma laje que desce)
        const nd = dist.get(u) + e.w;
        if (!dist.has(e.to) || nd < dist.get(e.to)) { dist.set(e.to, nd); e.w ? dq.push(e.to) : dq.unshift(e.to); }
      }
    }
    return dist;
  };
  const sk = key(start);
  const dS = bfs01([sk], false), dG = bfs01(goals, true);
  const best = dG.get(sk);
  const seqs = new Set();
  const walk = (u, acc, depth) => {
    if (depth > 60 || seqs.size > 50) return;
    if (goals.includes(u) && dS.get(u) === best) { seqs.add(acc.join(' · ')); return; }
    for (const e of edges.get(u) || []) {
      if (dS.get(u) + e.w !== dS.get(e.to) || dS.get(e.to) + dG.get(e.to) !== best) continue;
      walk(e.to, e.w ? [...acc, e.act] : e.to !== u && nameOf(WW(states.get(e.to).m), states.get(e.to).comp) !== nameOf(WW(states.get(u).m), states.get(u).comp) ? [...acc, `(${nameOf(WW(states.get(e.to).m), states.get(e.to).comp)})`] : acc, depth + 1);
    }
  };
  if (best !== undefined) walk(sk, [], 0);
  return { states, edges, goals, start: sk, best, seqs, dG, dS, key };
}

// ───────────────────────── as provas ─────────────────────────
console.log('── as massas (makeRoda: o mais pesado desce; IGUAL fica; a Casa não pesa gente; o dado de Peso = 2) ──');
{
  const M = MASSAS();
  console.log(`  ${IDS.map((id) => `ponte ${id}: laje ${M[id][0]} × cesto ${M[id][1]}`).join(' · ')}`);
  check(M.X[0] === M.X[1], 'a ponte X é IGUAL (um GRANDE × um PEQUENO preso e um PEQUENO pendurado): o dado no cesto a ergue e, recolhido, ela fica');
  check(M.Y[0] === M.Y[1] + 1 && M.Z[0] === M.Z[1] + 1, 'a Y e a Z pendem por um PEQUENO: sem o dado no cesto, a laje volta ao fundo');
  check(PON.every((p) => p.laje.peso === 2) && CORDAS.every((c) => c.peso === 1) && DADO === 2, 'os tamanhos são os do capítulo: a laje é um GRANDE (2), as pedras penduradas são PEQUENOS (1), o dado de Peso pesa 2');
}
console.log('── a planta: os níveis e a subida ──');
{
  const tr = Object.fromEntries(SALA.trechos.map((t) => [t.id, t]));
  check(byId.X.nivel === SALA.E.y && byId.X.nivel === tr.I1.lo, 'a ponte X, em cima, fica rente à entrada e ao pé da ilha 1 (0)');
  check(byId.Y.nivel === tr.I1.hi && byId.Y.nivel === tr.I2.lo, 'a ponte Y, em cima, fica rente ao alto da ilha 1 e ao pé da ilha 2 (2)');
  check(byId.Z.nivel === tr.I2.hi && byId.Z.nivel === tr.P.lo, 'a ponte Z, em cima, fica rente ao alto da ilha 2 e ao pé do patamar (4)');
  check(tr.P.hi === PORTA_Y && PORTA_Y === 6, 'a porta fica a +6: a sala sobe 6 m (a planta: de -14 a -8)');
  const ok = SALA.trechos.every((t) => Math.abs(((t.hi - t.lo) / SALA.degrau.alto) % 1) < 1e-9 && SALA.degrau.alto <= 0.3);
  check(ok, `as escadas têm degraus de ${SALA.degrau.alto} m (o motor sobe sozinho até 0,3) e piso de ${SALA.degrau.piso} m`);
  check(PON.every((p) => lajeTop(p, 1) - p.laje.esp > POCO + 0.3) && CORDAS.filter((c) => c.lado === 'laje').every((c) => cordaSeg(c, { X: 1, Y: 1, Z: 1 }).y0 - PEDRA > POCO + 0.3), 'embaixo, as lajes e as pedras penduradas não tocam o fundo do poço (uma pedra no chão não pesaria na corrente)');
  check(PON.filter((p) => p.id !== 'Z').every((p) => cestoFloor(p, 0) - 0.06 - 0.8 - PEDRA > POCO + 0.3) && cestoFloor(byId.Z, 0) > POCO + 0.3, 'os cestos embaixo (e as pedras penduradas deles) também não');
}
console.log('── o alcance real do dado ──');
const regioes = (W, a) => new Set([...Array(W.N).keys()].filter((c) => a[c]).map((c) => W.kind[c]));
const quem = (nome, fogo = false, filt = () => true) => {
  const s = new Set();
  for (const W of WORLDS) {
    if (!filt(W.m)) continue;
    const a = fogo ? FIRE[mKey(W.m)][nome] : REACH[mKey(W.m)][nome];
    for (const r of regioes(W, a)) s.add(r);
  }
  return s;
};
{
  const cZ = quem('cestoZ', false, (m) => m.Z === 1);
  check(cZ.size === 1 && cZ.has('E'), `o cesto Z (no nicho da entrada, em cima) só se alcança da ENTRADA: ${[...cZ].join(', ')}`);
  const cX = quem('cestoX', false, (m) => m.X === 1);
  check(cX.has('E') && cX.has('I1'), `o cesto X em cima alcança-se da entrada e do pé da ilha 1: ${[...cX].join(', ')}`);
  const cY = quem('cestoY', false, (m) => m.Y === 1);
  check(cY.has('I1') && !cY.has('E'), `o cesto Y em cima alcança-se do alto da ilha 1 (e não da entrada): ${[...cY].join(', ')}`);
  const pl = quem('placa');
  check([...pl].every((k) => k === 'P'), `a placa só se alcança do patamar: ${[...pl].join(', ')}`);
  const rx = quem('rx', true), ry = quem('ry', true), ry2 = quem('ry2', true);
  check(rx.has('E'), `a corda rx (embaixo do cesto X) se queima da entrada (é a primeira corda que se vê: o hábito «queimar tudo»): ${[...rx].join(', ')}`);
  check(!ry.has('E') && ry.has('I1'), `a corda ry (a pedra pendurada da laje Y) se queima da ilha 1, não da entrada: ${[...ry].join(', ')}`);
  check(!ry2.has('E') && ry2.has('I1'), `a corda ry2 (embaixo do cesto Y) se queima da ilha 1, não da entrada: ${[...ry2].join(', ')}`);
  const dS = [...quem('cestoZ')].filter((k) => k !== 'E');
  check(dS.length === 0, 'com o cesto Z embaixo, também nada fora da entrada o alcança');
  // (DESIGN.md §133.2) o defeito que o cenógrafo achou no jogo: com a zona velha (só a corda), o dado que vem de cima bate no braço e volta
  const W0 = WW(M0);
  const conta = (F, id, k) => [...Array(W0.N).keys()].filter((c) => F[mKey(M0)][id][c] && W0.kind[c] === k).length;
  const VELHA = fireMap(true, (m, co) => mKey(m) === mKey(M0) && co.id === 'ry');
  const lugares = (F, ids) => CORDAS.filter((co) => ids.includes(co.id)).map((co) => `${co.id}: ${['E', 'I1', 'I2'].map((k) => `${k} ${conta(F, co.id, k)}`).join(', ')}`).join(' · ');
  console.log(`  células de 10 cm de onde o Fogo queima cada corda, no começo (as três lajes no fundo): ${lugares(FIRE, ['rx', 'ry', 'ry2'])}`);
  console.log(`  (com a zona velha, só a corda a 24 cm, conferida a 60 quadros, aproximada: ${lugares(VELHA, ['ry'])})`);
  if (process.env.LEV_LUGARES) {
    // (para conferir no navegador: LEV_LUGARES=arquivo.json grava os lugares de onde cada zona queima cada corda)
    const lista = (F, id) => [...Array(W0.N).keys()].filter((c) => F[mKey(M0)][id][c] && /I1|I2|E/.test(W0.kind[c])).map((c) => [+cx(c % NX).toFixed(2), +cz(Math.floor(c / NX)).toFixed(2), W0.h[c]]);
    writeFileSync(process.env.LEV_LUGARES, JSON.stringify({ velha: lista(VELHA, 'ry'), nova: lista(FIRE, 'ry'), ry2: lista(FIRE, 'ry2'), rx: lista(FIRE, 'rx') }));
  }
  // (só informação: a zona velha com o arremesso do motor. É aproximada: no jogo, a ajuda de mira é aplicada uma vez por quadro, e a conta da
  // queima também era; a 60 quadros, no navegador, a ry queimava de 4 em 8 lugares da beira, só mirando perto do pé da corda; a 4 quadros, nunca)
  const nV = conta(VELHA, 'ry', 'I1') + conta(VELHA, 'ry', 'I2'), nN = conta(FIRE, 'ry', 'I1') + conta(FIRE, 'ry', 'I2');
  check(nN >= 2.5 * nV, `a zona nova queima a ry de ${nN} células das ilhas; a velha, mesmo no melhor caso (a 60 quadros), de ${nV}`);
  check(conta(FIRE, 'ry', 'I1') >= 100, `com a zona nova (a corda e a ponta do ferro), a ry se queima de uma faixa larga da beira da ilha 1 (${conta(FIRE, 'ry', 'I1')} células de 10 cm, ${(conta(FIRE, 'ry', 'I1') / 100).toFixed(1)} m²): erro de execução não vira erro de ideia`);
}
console.log('── os caminhos do jogador ──');
{
  const voos = new Set(WORLDS.flatMap((W) => [...W.voos]));
  const ruins = [...voos].filter((v) => { const [a, b] = v.split('>'); return b !== 'poço' && a !== b && !(a.startsWith('laje') || b.startsWith('laje')) && !(a === b); });
  check(ruins.length === 0, `nenhum poço se atravessa caindo ou correndo (os dois lados de cada poço ficam na mesma altura): ${[...voos].filter((v) => !v.endsWith('poço')).join(', ') || 'só quedas no poço'}`);
  // com as três pontes em cima, anda-se da entrada à porta; com qualquer uma embaixo, não
  for (const m of MECH) {
    const W = WW(m);
    const a = W.comp[ENT], b = W.comp[ALVO_PORTA];
    const vis = new Set([a]), qq = [a];
    while (qq.length) for (const n of W.cadj[qq.shift()]) if (!vis.has(n) && n !== W.deathComp) { vis.add(n); qq.push(n); }
    const cheg = vis.has(b);
    if (!m.X && !m.Y && !m.Z) check(cheg, 'as três pontes em cima: da entrada se anda até a porta (as escadas sobem sozinhas)');
    else if (cheg) check(false, `com a ponte ${IDS.filter((id) => m[id]).join(', ')} embaixo, não deveria dar para chegar à porta`);
  }
  check(true, 'com qualquer ponte embaixo, a porta não se alcança andando');
}
console.log('── a solução ──');
const S = solve();
check(S.best !== undefined, `há saída: ${S.best} ações com o dado (andar não conta)`);
const clean = (s) => s.replace(/ \(de [^)]*\)/g, '').replace(/ · \([A-Za-z0-9]+\)/g, '');
const seqs = [...S.seqs];
const alvoSeq = new Set(seqs.map(clean));
check(alvoSeq.size === 1, `uma saída só, pelo que o dado faz: ${[...alvoSeq].join(' | ')}`);
for (const q of seqs.slice(0, 3)) console.log(`  com os lugares: ${q}`);
check([...alvoSeq][0] === SOLUCAO.join(' · '), `é a da ficha: ${SOLUCAO.join(' · ')}`);
check(seqs.every((s) => /queimar ry \(de I1\)/.test(s) && /dado → cestoZ \(de E\)/.test(s) && s.indexOf('queimar ry') < s.indexOf('dado → cestoZ')), 'queimar ry da ilha 1, e só DEPOIS o dado no cesto Z, da entrada: a VOLTA à entrada está em toda saída mais curta');
{
  // toda saída (não só as mais curtas): as cordas queimadas são exatamente {ry}
  const q2 = new Set(S.goals.map((k) => S.states.get(k).b.slice().sort().join(',')));
  check(q2.size === 1 && [...q2][0] === 'ry', `toda saída queima exatamente a corda ry, e nenhuma outra: ${[...q2].map((v) => v || '(nenhuma)').join(' | ')}`);
  // queimar rx ou ry2 mata a sala: dali, sem cair no poço (o escuro repõe), não há saída
  const S2 = solve({ semQuedaBusca: true });
  let mortos = 0, comRx = 0, comRy2 = 0;
  for (const [k, s] of S2.states) {
    if (s.b.includes('rx')) { comRx++; if (!S2.dG.has(k)) mortos++; }
    else if (s.b.includes('ry2')) { comRy2++; if (!S2.dG.has(k)) mortos++; }
  }
  check(mortos === comRx + comRy2 && comRx > 0 && comRy2 > 0, `queimar rx (a ponte X deixa de ser IGUAL) ou ry2 (o cesto Y fica leve demais: 3 × 3 com o dado, e a ponte nem sobe) mata a sala: ${comRx} + ${comRy2} estados, nenhum sai sem o escuro`);
  let presos = 0;
  for (const k of S.states.keys()) if (!S.dG.has(k)) presos++;
  check(presos === 0, `ninguém fica preso de verdade: dos ${S.states.size} estados, todos chegam à porta (o que morreu volta pelo escuro: cair no poço repõe tudo)`);
}
console.log('── as cordas: o que cada conjunto queimado faz ──');
{
  const sub = CORDAS.map((c) => c.id).reduce((acc, x) => acc.concat(acc.map((s) => [...s, x])), [[]]);
  let sai = [];
  for (const s of sub) {
    const T = solve({ proibir: CORDAS.map((c) => c.id).filter((id) => !s.includes(id)), semQuedaBusca: true });
    const ok = T.goals.some((k) => T.states.get(k).b.length === s.length);
    if (ok) sai.push(s.join(',') || '(nenhuma)');
  }
  check(sai.length === 1 && sai[0] === 'ry', `dos ${sub.length} conjuntos de cordas, só {ry} sai: ${sai.join(' | ')} (ao acaso, 1 em ${sub.length})`);
  check(!sai.includes('rx,ry,ry2') && !sai.includes('(nenhuma)'), '«queimar tudo» (o hábito do capítulo 1) não sai, e «não queimar nada» também não: o Fogo é parte da conta');
}
console.log('── os hábitos das salas anteriores, que não fecham ──');
{
  // «um de cada vez, para a frente» (o Contrapeso, a Lousa de Pedra): nunca voltar para trás
  const F = solve({ semVolta: true, semQueda: true });
  check(F.best === undefined, 'para a frente, sem voltar à entrada: sem saída (o cesto Z fica lá atrás; e o dado não segura a Y e a Z ao mesmo tempo)');
  // «queimar a primeira corda que se vê» (rx, da entrada): todos os estados com rx queimada estão mortos (acima)
  // «queimar a pedra do cesto» (a corda que se vê no contrapeso): rx e ry2 matam a sala (acima)
  // a Lousa de Pedra: «a pedra queimada cai e pesa onde cai»: aqui ela cai no fundo do poço e deixa de pesar (o fundo não é peça de corrente)
  check(PON.every((p) => lajeTop(p, 1) > POCO + 1) , 'a pedra queimada cai no fundo do poço, que não é peça de corrente nenhuma: deixa de pesar (o contrário da Lousa de Pedra, em que ela caía na placa)');
}
console.log('── tirar qualquer peça muda a sala (as pistas são necessárias) ──');
{
  check(solve({ pesos: { ry: 0 }, proibir: ['rx', 'ry', 'ry2'] }).best !== undefined, 'sem a pedra pendurada da laje Y (Y IGUAL), a sala sairia sem Fogo: é ela que faz o Fogo ser preciso');
  check(solve({ pesos: { rx: 0 }, proibir: ['rx'] }).best === undefined, 'sem a pedra do cesto X (a X penderia), não haveria saída: o IGUAL da X é o que deixa voltar');
  const semN = solve({ semNicho: true });
  check(semN.best !== undefined && semN.goals.some((k) => !semN.states.get(k).b.length), 'se o cesto Z se alcançasse da ilha 2, sairia sem Fogo e sem voltar («um de cada vez»): o NICHO na entrada é a pista que faz as duas coisas serem precisas');
  const z2 = solve({ pesos: { cestoZ: 2 } });
  check(z2.best !== undefined && ![...z2.seqs].every((s) => /queimar ry/.test(s)), '(com o cesto Z IGUAL, o dado seguraria a Y e o Fogo sobraria: é a Z que pende que obriga a tirar o peso da Y)');
}
console.log('── testar sem pensar ──');
{
  const closure = (k) => {
    const seen = new Set([k]), qq = [k];
    while (qq.length) for (const e of S.edges.get(qq.shift()) || []) if (!e.w && !seen.has(e.to)) { seen.add(e.to); qq.push(e.to); }
    return [...seen];
  };
  const acts = new Map();
  for (const k of S.states.keys()) acts.set(k, closure(k).flatMap((u) => (S.edges.get(u) || []).filter((e) => e.w && !/^cair/.test(e.act))));
  const morta = (k) => /rx|ry2/.test(k.split('|')[1]);
  let seed = 11;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  // AO ACASO: a cada passo, uma ação qualquer do dado entre as que se alcançam andando (sem pular no poço de propósito; numa sala morta, depois
  // de seis ações, ele pula: o escuro repõe)
  const CAP = 4000;
  const runs = [], esc = [];
  for (let r = 0; r < 2000; r++) {
    let k = S.start, n = 0, md = 0, dead = 0;
    while (n < CAP) {
      if (closure(k).some((u) => S.goals.includes(u))) break;
      if (morta(k) && ++dead > 6) { k = S.start; md++; dead = 0; n++; continue; }
      const as = acts.get(k);
      const e = as[Math.floor(rnd() * as.length)];
      if (/caiu/.test(e.act)) md++;
      k = e.to; n++;
    }
    runs.push(n); esc.push(md);
  }
  runs.sort((a, b) => a - b);
  const pct = runs.filter((n) => n < CAP).length / runs.length;
  console.log(`  ao acaso: mediana ${runs[runs.length >> 1]} ações (${(100 * pct).toFixed(0)}% saem em menos de ${CAP}), ${(esc.reduce((a, b) => a + b, 0) / esc.length).toFixed(0)} escuros em média; a 10 s por ação, a mediana é ~${Math.round((runs[runs.length >> 1] * 10) / 3600)} h`);
  // UM POR UM: em cada estado, a ação que ainda não tentou ali; numa sala morta, depois de tentar tudo, pula no poço
  const um = [];
  for (let r = 0; r < 2000; r++) {
    const tried = new Map();
    let k = S.start, n = 0;
    while (n < CAP) {
      if (closure(k).some((u) => S.goals.includes(u))) break;
      const as = acts.get(k);
      if (!tried.has(k)) tried.set(k, new Set());
      const novo = as.map((e, i) => i).filter((i) => !tried.get(k).has(i));
      if (!novo.length && morta(k)) { k = S.start; n++; continue; }
      const i = novo.length ? novo[Math.floor(rnd() * novo.length)] : Math.floor(rnd() * as.length);
      tried.get(k).add(i);
      k = as[i].to; n++;
    }
    um.push(n);
  }
  um.sort((a, b) => a - b);
  const umM = um.reduce((a, b) => a + b, 0) / um.length;
  console.log(`  um por um (a ação ainda não tentada naquele estado): ${umM.toFixed(0)} ações em média (mediana ${um[um.length >> 1]}), ~${Math.round((umM * 10) / 60)} min`);
  check(umM > 5 * S.best, `testar um por um custa mais de cinco vezes o caminho de quem pensa (${S.best} ações, ~2 min)`);
  // QUEM SÓ CHUTA AS CORDAS (sabe o resto: as pontes, o IGUAL, o nicho): um conjunto por tentativa, sem repetir; cada tentativa errada custa a
  // volta toda (~1,5 min: o cesto X, as escadas, a corda, o cesto Y, a volta, o cesto Z) e o escuro
  console.log('  quem só chuta as cordas (sabendo o resto): 1 conjunto em 8, 4,5 tentativas na média, ~6 min');
  console.log('  quem tem o hábito (queima a corda que vê primeiro: rx, da entrada; e depois, na ilha 1, uma das duas da Y): 1,5 escuro na média; o erro');
  console.log('    mostra o porquê: a X cai quando o dado sai (o cesto ficou leve), ou a Y nem sobe com o dado (3 × 3)');
  console.log('  quem lê os pesos: 1 (a Y pende por um PEQUENO; tira-se do lado da laje, nunca do contrapeso)');
}
console.log(`  estados alcançáveis: ${S.states.size}; (o posicionar célula a célula de 10 cm; o arremesso de Peso de 30 em 30 cm; o Fogo de 20 em 20; ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
console.log(fail ? '\nFALHOU' : '\nOK: As Pontes Levadiças: uma corda certa (a da laje Y), as outras duas matam a sala, e a volta à entrada é pedida pelo nicho do cesto Z.');
process.exit(fail ? 1 : 0);
