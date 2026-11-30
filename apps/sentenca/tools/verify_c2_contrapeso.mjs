// Verifica «O Contrapeso» (capítulo 2, sala 3, nível 4; docs/cap2/puzzles.md, ficha s3, 3ª rodada: a geometria de verdade). Uso:
// node tools/verify_c2_contrapeso.mjs
// Só Peso. A corrente na roda: o lado mais pesado DESCE; IGUAL, fica onde está (a catraca). A Casa não pesa gente: quem está em cima de uma laje
// que se mexe VAI JUNTO. E o ALCANCE REAL do dado (src/scene/scene.ts): posicionar até 3,2 m do olho (PLACE_RANGE), com a mira reta; arremessar com
// PHYS[2] (6,5 m/s, +0,65 para cima, gravidade 30, quique 0,12, atrito 7), a mão 0,26 m abaixo do olho, 0,6 à frente e 0,3 à direita, e 0,6 da
// velocidade de quem corre (até 4,2 × 1,35 m/s com Shift). O jogador (EYE 1,6, raio 0,3) sobe sozinho degraus de até 0,3 m (o resto é muro: um
// Rect com altura) e cai de qualquer altura, levando o embalo (gravidade 22).
//
// A SALA, em coordenadas LOCAIS (x para leste a partir da entrada; z +2 na parede sul da entrada, -9 no fundo; y 0 = o chão da entrada). A caixa é a
// da planta aprovada (tools/planta/planta_cap2.py, sala 103): x -4 a 21,5 (no mundo 10 a 35,5), z +2 a -9 (no mundo 1 a -10), poços a -5,6, teto
// a +4,0. Entrada no sul em x 0; porta na parede leste em z -3,5; as duas a y 0.
//   ENTRADA E (0) · o PÍER (a laje A) que sobe do poço A até a boca do poço do elevador · o ELEVADOR (sobe ao PATAMAR da porta, 0) · e embaixo, a
//   -2,4: a ILHA, a laje B por cima do poço B, o PÉ do poço do elevador. A escadinha de serviço desce da entrada à ilha; o rebaixo de serviço leva
//   do pé de volta à ilha (só nesse sentido).
//   corrente A: o píer, um GRANDE (2)  ×  o cesto A, dois PEQUENOS (2) → IGUAL: o dado no cesto ergue o píer; recolhido, o píer FICA.
//   corrente B: a laje B, um GRANDE (2)  ×  o ELEVADOR, um PEQUENO preso no piso (1), na MESMA roda. Sozinhos, a laje B pesa mais: ela fica no
//     fundo do poço B e o elevador lá em cima, rente ao patamar. O dado no elevador: 1 + 2 > 2, ele desce ao pé do poço e a laje B sobe (vira ponte).
// Solução: da entrada, o dado no cesto (o píer sobe); recolher (o píer fica: IGUAL); andar até a ponta do píer e, por cima da mureta do poço do
// elevador, pôr o dado no elevador (ele desce, a laje B sobe); descer à ilha (pulando do píer ou pela escadinha); atravessar a laje B; entrar no
// elevador; RECOLHER o dado: o elevador sobe com o jogador até o patamar (e a laje B cai atrás). O dado na placa.

// ───────────────────────── a geometria (as mesmas medidas vão para a ficha) ─────────────────────────
const G = {
  X0: -4, X1: 21.5, Z0: -9, Z1: 2, TETO: 4.0, POCO: -5.6,
  E: { x1: 7.0 }, // a entrada: x -4 a 7, toda a largura (y 0)
  escada: { x0: 4.0, x1: 7.0, z0: 0.9, z1: 2.0, degrau: 0.2, piso: 0.25 }, // a escadinha de serviço da entrada à ilha: 12 degraus, desce para leste
  ilha: { x0: 7.0, x1: 9.5, z0: -1.6, z1: 2.0, y: -2.4 },
  pier: { x0: 7.0, x1: 12.35, z0: -3.9, z1: -1.62, cima: 0, baixo: -5.0 }, // a laje A: em cima continua o chão da entrada
  guarda: { x0: 9.5, x1: 12.35, z0: -1.75, z1: -1.62, h: 2.2 }, // a GRADE alta do píer, na borda sul (anda com ele): barra o jogador e o dado (o pico do dado é 2,19)
  cesto: { x0: 7.7, x1: 8.7, z0: -7.0, z1: -6.0, cima: 0, baixo: -5.0, borda: 0.5, pedras: 0.15 }, // o fundo do cesto; a borda 0,5 acima
  mureta: { x0: 12.35, x1: 12.5, z0: -4.15, z1: -1.5, h: 0.7 }, // a boca do poço do elevador, do lado do píer (barra o jogador, não o dado)
  muroN: { x0: 12.35, x1: 14.5, z0: -4.15, z1: -4.0, h: 0.7 }, // o lado norte do poço do elevador
  elev: { x0: 12.5, x1: 14.5, z0: -4.0, z1: -1.5, cima: 0, baixo: -2.4 }, // a plataforma (2 × 2,5 m), o PEQUENO preso no meio
  pocoB: { x0: 9.5, x1: 12.0, z0: -1.6, z1: 1.2 },
  lajeB: { x0: 9.55, x1: 11.95, z0: -1.45, z1: 1.1, cima: -2.4, baixo: -4.8 },
  rebaixo: { x0: 9.5, x1: 12.0, z0: 1.2, z1: 2.0, y: -3.0 }, // o rebaixo de serviço, junto da parede sul; 3 degraus de 0,2 na ponta oeste
  pe: { x0: 12.0, x1: 21.5, z0: -1.5, z1: 2.0, y: -2.4 },
  patamar: { x0: 14.5, x1: 21.5, z0: -9.0, z1: -1.5, y: 0 },
  placa: { x0: 19.4, x1: 20.2, z0: -7.0, z1: -6.2 },
  porta: { x: 21.5, z: -3.5 },
  nicho: { xMax: 7.6 }, // p19: o nicho no pé da parede da entrada, no fundo do poço A, ao lado da ponta oeste do píer embaixo; a escadinha da p19 sobe à entrada
  morte: -3.3, // abaixo disto, fora do píer, é cair no poço: o escuro e a volta à entrada (ctx.blackout, ctx.toEntrance)
};
const R = 0.22, EYE = 1.6, PR = 0.3, HAND_DY = 0.26, PLACE_RANGE = 3.2;
const PH = { speed: 6.5, up: 0.1, g: 30, e: 0.12, fr: 7 };
const RUN = 4.2 * 1.35;

// ───────────────────────── o mundo: altura do chão por mecanismo ─────────────────────────
// mecanismo m = { A: 1 píer em cima | 0 embaixo, L: 1 elevador embaixo | 0 em cima }; opt: variantes (sem mureta, sem guarda-corpo)
const inR = (r, x, z) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
const WALL = 99;
function cellOf(m, x, z, opt = {}) {
  if (x < G.X0 || x > G.X1 || z < G.Z0 || z > G.Z1) return { h: WALL, k: 'parede' };
  const pierY = m.A ? G.pier.cima : G.pier.baixo;
  const elevY = m.L ? G.elev.baixo : G.elev.cima;
  const lajeBY = m.L ? G.lajeB.cima : G.lajeB.baixo;
  const cestoY = m.A ? G.cesto.baixo : G.cesto.cima;
  if (!opt.semMureta && (inR(G.mureta, x, z) || inR(G.muroN, x, z))) return { h: G.mureta.h, k: 'mureta' };
  if (!opt.semGuarda && inR(G.guarda, x, z)) return { h: pierY + G.guarda.h, k: 'guarda' };
  if (inR(G.cesto, x, z)) {
    const borda = x < G.cesto.x0 + 0.08 || x > G.cesto.x1 - 0.08 || z < G.cesto.z0 + 0.08 || z > G.cesto.z1 - 0.08;
    return { h: cestoY + (borda ? G.cesto.borda : G.cesto.pedras), k: 'cesto' };
  }
  if (inR(G.pier, x, z)) return { h: pierY, k: 'pier' };
  if (inR(G.elev, x, z)) return { h: elevY, k: 'elev' };
  if (inR(G.placa, x, z)) return { h: 0, k: 'placa' };
  if (inR(G.patamar, x, z)) return { h: 0, k: 'patamar' };
  if (inR(G.pe, x, z)) return { h: G.pe.y, k: 'pe' };
  if (inR(G.rebaixo, x, z)) return { h: x < 9.7 ? -2.6 : x < 9.9 ? -2.8 : G.rebaixo.y, k: 'rebaixo' };
  if (inR(G.lajeB, x, z)) return { h: lajeBY, k: 'lajeB' };
  if (inR(G.pocoB, x, z)) return { h: G.POCO, k: 'pocoB' };
  if (inR(G.ilha, x, z)) return { h: G.ilha.y, k: 'ilha' };
  if (inR(G.escada, x, z)) return { h: -Math.min(12, Math.ceil((x - G.escada.x0) / G.escada.piso - 1e-9)) * G.escada.degrau, k: 'escada' };
  if (x < G.E.x1) return { h: 0, k: 'E' };
  return { h: G.POCO, k: 'pocoA' };
}

// a grade de 10 cm (centros das células)
const D = 0.1;
const NX = Math.round((G.X1 - G.X0) / D), NZ = Math.round((G.Z1 - G.Z0) / D);
const cx = (i) => G.X0 + D * (i + 0.5), cz = (j) => G.Z0 + D * (j + 0.5);
const idx = (i, j) => j * NX + i;
const toCell = (x, z) => {
  const i = Math.floor((x - G.X0) / D), j = Math.floor((z - G.Z0) / D);
  return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : idx(i, j);
};
const MECH = [];
for (const A of [0, 1]) for (const L of [0, 1]) MECH.push({ A, L });
const mKey = (m) => m.A * 2 + m.L;

// ───────────────────────── o jogador: onde fica de pé, por onde anda, de onde cai ─────────────────────────
function buildWorld(m, opt) {
  const N = NX * NZ;
  const h = new Float32Array(N), kind = new Array(N);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const c = cellOf(m, cx(i), cz(j), opt);
    h[idx(i, j)] = c.h;
    kind[idx(i, j)] = c.k;
  }
  const hAt = (x, z) => {
    const c = toCell(x, z);
    return c < 0 ? WALL : h[c];
  };
  // de pé: nenhum MURO (a beira de cima de um desnível de mais de 0,3 m) mais alto que o pé + 0,3 dentro do raio do jogador (a escada não é muro);
  // o cesto não é lugar de gente (a borda barra; cair nele é cair no poço)
  const stand = new Uint8Array(N);
  const rr = Math.round(PR / D);
  const muro = new Uint8Array(N);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const c = idx(i, j);
    if (h[c] >= WALL) { muro[c] = 1; continue; }
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const ii = i + di, jj = j + dj;
      if (ii >= 0 && jj >= 0 && ii < NX && jj < NZ && h[c] - h[idx(ii, jj)] > 0.3) muro[c] = 1;
    }
  }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const c = idx(i, j);
    if (h[c] >= WALL || kind[c] === 'cesto' || kind[c] === 'mureta' || kind[c] === 'guarda') continue;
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
  const dead = (c) => (h[c] < G.morte && kind[c] !== 'pier') || kind[c] === 'cesto';
  // o lugar onde quem cai (ou é empurrado) para: a célula de pé mais perto, na mesma altura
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
  const DEATH = N; // nó especial: cair no poço
  const voos = new Set(); // 'de>para' por tipo de chão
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
    // cair da beirada com embalo: 24 direções × 4 velocidades; o pé desce com gravidade 22; um muro mais alto que o pé + 0,3 barra (Rect)
    for (let a = 0; a < 24; a++) for (const sp of [0.8, 2.5, 4.2, RUN]) {
      const vx = Math.cos((a * Math.PI) / 12) * sp, vz = Math.sin((a * Math.PI) / 12) * sp;
      let x = cx(i), z = cz(j), t = 0, land = -1;
      for (let s = 0; s < 60; s++) {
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
      // cair (de mais de 0,3 m) dentro de um poço, mesmo em cima do píer embaixo, é cair no poço: só se desce no píer indo junto com ele (p19)
      const fundo = dead(k) || h[k] < G.morte;
      voos.add(`${kind[c]}>${fundo ? 'poço' : kind[k]}`);
      adj[c].push(fundo ? DEATH : k);
    }
  }
  // p19: do píer embaixo, junto da parede da entrada, o nicho e a escadinha que sobe à entrada (a grade só abre por dentro: só sobe)
  if (!m.A) {
    const saida = toCell(6.2, -2.75);
    for (let c = 0; c < N; c++) if (stand[c] && kind[c] === 'pier' && cx(c % NX) < G.nicho.xMax) adj[c].push(saida);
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

// ───────────────────────── o dado: posicionar e arremessar ─────────────────────────
const ALVOS = {
  cesto: (m) => ({ r: { x0: 7.78, x1: 8.62, z0: -6.92, z1: -6.08 }, y: (m.A ? G.cesto.baixo : G.cesto.cima) + G.cesto.pedras }),
  pier: (m) => ({ r: G.pier, y: m.A ? G.pier.cima : G.pier.baixo }),
  elev: (m) => ({ r: G.elev, y: m.L ? G.elev.baixo : G.elev.cima }),
  lajeB: (m) => ({ r: G.lajeB, y: m.L ? G.lajeB.cima : G.lajeB.baixo }),
  placa: () => ({ r: G.placa, y: 0 }),
};
const tagAt = (W, x, z) => {
  const c = toCell(x, z);
  if (c < 0) return null;
  const k = W.kind[c];
  if (k === 'cesto') return inR(ALVOS.cesto(W.m).r, x, z) ? 'cesto' : null;
  return ['pier', 'elev', 'lajeB', 'placa'].includes(k) ? k : null;
};
const distRect = (r, x, z) => Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1));
// o alcance máximo do voo (com corrida), da mão até o centro do dado tocar uma superfície dy acima dos pés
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
  if (ey < y + 0.05) return false; // a face de cima só se vê de cima (de baixo, a mira bate no lado da peça)
  for (let px = r.x0 + 0.05; px <= r.x1; px += 0.2) for (let pz = r.z0 + 0.05; pz <= r.z1; pz += 0.2) {
    const L = Math.hypot(px - ex, y - ey, pz - ez);
    if (L > PLACE_RANGE) continue;
    if (W.hAt(px, pz) > y + 0.01) continue; // o ponto tem de ser a face de cima (a borda do cesto não conta)
    let ok = true;
    for (let s = 0.05; s < L - 0.06 && ok; s += 0.05) {
      const u = s / L, x = ex + (px - ex) * u, z = ez + (pz - ez) * u, yy = ey + (y - ey) * u;
      if (W.hAt(x, z) > yy) ok = false;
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
  if (W.hAt(px, pz) > py - R) { px = x0; pz = z0; } // a mão dentro de um muro: o dado sai do olho (o guarda de throwDie)
  let vx = PH.speed * fx + 0.6 * Math.cos(runDir) * runSp, vz = PH.speed * fz + 0.6 * Math.sin(runDir) * runSp, vy = PH.speed * fy + PH.up * PH.speed;
  const dt = 1 / 120;
  let rest = 0;
  for (let s = 0; s < 600; s++) {
    vy -= PH.g * dt;
    const ox = px, oz = pz, oy = py;
    px += vx * dt; py += vy * dt; pz += vz * dt;
    if (py > G.TETO - R) { py = G.TETO - R; vy = -PH.e * vy; }
    let g = W.hAt(px, pz), chao = false;
    if (g > oy - R + 0.25) { px = ox; pz = oz; vx *= -PH.e; vz *= -PH.e; g = W.hAt(px, pz); } // bateu num muro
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
  if (dy > EYE - HAND_DY + (PH.speed + PH.up * PH.speed) ** 2 / (2 * PH.g) - R) return false; // acima do pico do dado (2,19 m)
  if (distRect(alvo.r, ex, ez) > vooMax(dy) + 0.7 + 1.5) return false; // longe demais (+ a mão e o rolar)
  const ang = [[alvo.r.x0, alvo.r.z0], [alvo.r.x1, alvo.r.z0], [alvo.r.x0, alvo.r.z1], [alvo.r.x1, alvo.r.z1]].map(([x, z]) => Math.atan2(z - ez, x - ex));
  const a0 = Math.atan2((alvo.r.z0 + alvo.r.z1) / 2 - ez, (alvo.r.x0 + alvo.r.x1) / 2 - ex);
  let span = 0;
  for (const a of ang) span = Math.max(span, Math.abs(Math.atan2(Math.sin(a - a0), Math.cos(a - a0))));
  span = Math.min(Math.PI, span + 0.3);
  for (let yaw = a0 - span; yaw <= a0 + span; yaw += 0.04) for (let pitch = -1.2; pitch <= 1.5; pitch += 0.04) {
    for (const [rd, rs] of [[0, 0], [0, RUN], [0.785, RUN], [-0.785, RUN]]) {
      const pi = pousoIdeal(ex, ez, feet, yaw, pitch, yaw + rd, rs, alvo.y);
      if (!pi || distRect(alvo.r, pi[0], pi[1]) > 0.25 + pi[2] / PH.fr) continue; // nem o pouso ideal (mais o rolar) chega perto: não simula
      if (arremesso(W, ex, ez, feet, yaw, pitch, yaw + rd, rs) === nome) return true;
    }
  }
  return false;
}
// alcance[mKey][alvo] = Uint8Array por célula (1 = posiciona, 2 = só arremessando)
function buildReach(W) {
  const out = {};
  for (const nome of Object.keys(ALVOS)) {
    const alvo = ALVOS[nome](W.m);
    const a = new Uint8Array(W.N);
    for (let c = 0; c < W.N; c++) {
      if (!W.stand[c] || W.dead(c)) continue;
      if (podePosicionar(W, c, alvo)) a[c] = 1;
    }
    // o arremesso: de cada célula não excluída pelo pico e pela distância, de 30 em 30 cm (e a vizinha herda; ver a nota no fim)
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
}

// ───────────────────────── o espaço de estados ─────────────────────────
const label = (W, c) => {
  const k = W.kind[c];
  if (k === 'escada') return 'E';
  return k;
};
const CACHE = new Map();
function solve(P = {}) {
  const pesos = { pier: 2, cesto: 2, lajeB: 2, elev: 1, gente: 0, ...(P.pesos || {}) };
  const opt = P.opt || {};
  const ck = JSON.stringify(opt);
  if (!CACHE.has(ck)) {
    const ws = MECH.map((m) => buildWorld(m, opt));
    CACHE.set(ck, { ws, rs: ws.map((W) => buildReach(W)) });
  }
  const worlds = CACHE.get(ck).ws;
  const reach = CACHE.get(ck).rs.map((o) => Object.fromEntries(Object.entries(o).map(([k, a]) => [k, a.slice()])));
  if (P.extraReach) P.extraReach(worlds, reach);
  const ENT = toCell(0, 1.4);
  // a física das correntes: o dado (2) onde ele descansa; a gente só pesa na variante «a Casa pesasse gente»
  const fis = (A, d, pc, W) => {
    const g = (onde) => (pesos.gente && pc >= 0 && W && W.kind[pc] === onde ? pesos.gente : 0);
    const p = pesos.pier + (d === 'pier' ? 2 : 0) + g('pier'), c = pesos.cesto + (d === 'cesto' ? 2 : 0);
    const nA = c > p ? 1 : p > c ? 0 : A;
    const e = pesos.elev + (d === 'elev' ? 2 : 0) + g('elev'), b = pesos.lajeB + (d === 'lajeB' ? 2 : 0);
    return { A: nA, L: e > b ? 1 : 0 };
  };
  const WW = (m) => worlds[mKey(m)];
  // o jogador na célula pc quando o mecanismo vai de m0 a m1 (anda junto; se não há carona, fica no pé do poço)
  const muda = (m0, m1, pc, d) => {
    let W1 = WW(m1);
    let c = W1.snap(pc);
    if (P.semCarona && WW(m0).kind[pc] === 'elev' && m0.L !== m1.L) c = toCell(13.5, -1.2); // ele fica embaixo: o elevador sai sem ele
    if (c < 0) throw new Error('jogador espremido');
    if (W1.dead(c)) {
      // caiu no poço: o escuro, a volta à entrada, o dado volta à mão
      const m2 = { ...fis(m1.A, 'hand', -1, null) };
      return { m: m2, d: 'hand', c: ENT, caiu: true };
    }
    return { m: m1, d, c };
  };
  const key = (A, d, comp) => `${A}|${d}|${comp}`;
  const states = new Map(), edges = new Map();
  const start = (() => {
    const m = fis(0, 'hand', ENT, WW({ A: 0, L: 0 }));
    return { A: m.A, d: 'hand', comp: WW(m).comp[ENT] };
  })();
  const q = [start];
  states.set(key(start.A, start.d, start.comp), start);
  const nameOf = (W, comp) => {
    const cnt = {};
    for (const c of W.cells[comp]) { const l = label(W, c); cnt[l] = (cnt[l] || 0) + 1; }
    return Object.entries(cnt).sort((a, b) => b[1] - a[1]).map((e) => e[0]).join('+');
  };
  const add = (from, to, act, w) => {
    const k = key(to.A, to.d, to.comp);
    if (!states.has(k)) { states.set(k, to); q.push(to); }
    const fk = key(from.A, from.d, from.comp);
    if (!edges.has(fk)) edges.set(fk, []);
    if (!edges.get(fk).some((e) => e.to === k && e.act === act)) edges.get(fk).push({ to: k, act, w });
  };
  while (q.length) {
    const s = q.shift();
    const m = { A: s.A, L: fis(s.A, s.d, -1, null).L };
    const W = WW(m);
    // andar: para as componentes seguintes (custo 0); cair no poço
    for (const n of W.cadj[s.comp]) {
      if (n === W.deathComp) {
        const mm = fis(m.A, 'hand', -1, null);
        add(s, { A: mm.A, d: 'hand', comp: WW(mm).comp[ENT] }, 'cair no poço (escuro, volta à entrada)', 1);
      } else add(s, { A: s.A, d: s.d, comp: n }, 'andar', 0);
    }
    const onde = nameOf(W, s.comp);
    const res = (r, act) => add(s, { A: r.m.A, d: r.d, comp: WW(r.m).comp[r.c] }, act + (r.caiu ? ' → caiu no poço' : ''), 1);
    if (s.d === 'hand') {
      for (const nome of Object.keys(ALVOS)) {
        const a = reach[mKey(m)][nome];
        const seen = new Set();
        for (const c of W.cells[s.comp]) {
          if (!a[c]) continue;
          const m1 = fis(m.A, nome, c, W);
          const r = muda(m, m1, c, nome);
          const k = `${r.m.A}|${r.d}|${WW(r.m).comp[r.c]}`;
          if (seen.has(k)) continue;
          seen.add(k);
          res(r, `dado → ${nome} (de ${label(W, c)})`);
        }
      }
    } else {
      const seen = new Set();
      for (const c of W.cells[s.comp]) {
        const m1 = fis(m.A, 'hand', c, W);
        const r = muda(m, m1, c, 'hand');
        const k = `${r.m.A}|${r.d}|${WW(r.m).comp[r.c]}`;
        if (seen.has(k)) continue;
        seen.add(k);
        res(r, `recolher (de ${label(W, c)})`);
      }
    }
  }
  // o objetivo: no patamar, com o dado na placa
  const isGoal = (s) => {
    const m = { A: s.A, L: fis(s.A, s.d, -1, null).L };
    return s.d === 'placa' && WW(m).cells[s.comp].includes(toCell(G.porta.x - 0.6, G.porta.z));
  };
  const goals = [...states.entries()].filter(([, s]) => isGoal(s)).map(([k]) => k);
  // 0-1 BFS de ida e de volta
  const bfs01 = (srcs, rev) => {
    const dist = new Map(srcs.map((k) => [k, 0]));
    const radj = new Map();
    if (rev) for (const [f, es] of edges) for (const e of es) { if (!radj.has(e.to)) radj.set(e.to, []); radj.get(e.to).push({ to: f, w: e.w }); }
    const dq = [...srcs];
    while (dq.length) {
      const u = dq.shift();
      for (const e of (rev ? radj.get(u) : edges.get(u)) || []) {
        const nd = dist.get(u) + e.w;
        if (!dist.has(e.to) || nd < dist.get(e.to)) { dist.set(e.to, nd); e.w ? dq.push(e.to) : dq.unshift(e.to); }
      }
    }
    return dist;
  };
  const sk = key(start.A, start.d, start.comp);
  const dS = bfs01([sk], false), dG = bfs01(goals, true);
  const best = dG.get(sk);
  // todas as sequências de ações (sem o andar) de custo mínimo
  const seqs = new Set();
  const walk = (u, acc, depth) => {
    if (depth > 40 || seqs.size > 50) return;
    if (goals.includes(u) && dS.get(u) === best) { seqs.add(acc.join(' · ')); return; }
    for (const e of edges.get(u) || []) {
      if (dS.get(u) + e.w !== dS.get(e.to) || dS.get(e.to) + dG.get(e.to) !== best) continue;
      walk(e.to, e.w ? [...acc, e.act] : acc, depth + 1);
    }
  };
  if (best !== undefined) walk(sk, [], 0);
  return { worlds, reach, states, edges, goals, start: sk, best, seqs, dG, fis, nameOf, WW, muda, ENT };
}

// ───────────────────────── as provas ─────────────────────────
let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const t0 = Date.now();
const S = solve();
const comps = (W, k) => new Set(W.cells.flatMap((cs, i) => (cs.some((c) => W.kind[c] === k) ? [i] : [])));

console.log('── o alcance real do dado ──');
check(Math.abs(EYE - HAND_DY + (PH.speed * 1.1) ** 2 / (2 * PH.g) - 2.19) < 0.01, 'o centro do dado de Peso sobe no máximo a 2,19 m dos pés (6,5 m/s + 0,65, gravidade 30)');
console.log(`  o voo até o mesmo nível: ${vooMax(0).toFixed(2)} m da mão correndo (Shift); parado: ${(() => { let mx = 0; for (let th = -1.2; th < 1.5; th += 0.002) { const vh = 6.5 * Math.cos(th), vy = 6.5 * Math.sin(th) + 0.65, d = vy * vy + 60 * 1.12; mx = Math.max(mx, (vh * (vy + Math.sqrt(d))) / 30); } return mx.toFixed(2); })()} m; posicionar: ${PLACE_RANGE} m do olho`);
{
  // quem alcança o ELEVADOR lá em cima (os mecanismos em que ele está em cima: L = 0)
  const quem = new Set(), quemPos = new Set();
  for (const m of MECH.filter((m) => !m.L)) {
    const W = S.WW(m), a = S.reach[mKey(m)].elev;
    for (let c = 0; c < W.N; c++) if (a[c]) { quem.add(W.kind[c]); if (a[c] === 1) quemPos.add(W.kind[c]); }
  }
  const fora = [...quem].filter((k) => !['pier', 'patamar', 'placa', 'elev'].includes(k));
  check(fora.length === 0, `o elevador lá em cima só se alcança da ponta do PÍER (e do patamar, que é o fim): ${[...quem].join(', ')}${fora.length ? ' · ATALHO de ' + fora.join(', ') : ''}`);
  const Wp = S.WW({ A: 1, L: 0 }), ap = S.reach[mKey({ A: 1, L: 0 })].elev;
  let nPos = 0, xmin = 99, xminPos = 99;
  for (let c = 0; c < Wp.N; c++) if (Wp.kind[c] === 'pier' && Wp.stand[c]) { if (ap[c]) xmin = Math.min(xmin, cx(c % NX)); if (ap[c] === 1) { nPos++; xminPos = Math.min(xminPos, cx(c % NX)); } }
  check(nPos > 0, `do píer em cima, por cima da mureta, POSICIONA-SE o dado no elevador (de x ${xminPos.toFixed(2)} em diante: o último ~${(G.pier.x1 - PR - xminPos).toFixed(1)} m do píer); arremessando, de x ${xmin.toFixed(2)}`);
  // O PEITORIL (o relato do cenógrafo): o posicionar do jogo mira QUALQUER superfície a até 3,2 m do olho, inclusive a face da mureta do lado do
  // píer. Antes de chegar à ponta, mirando o elevador, a mira batia nessa face sem «Longe demais», o dado nascia do lado do píer e o píer descia
  // com o jogador (2 + 2 > 2). A faixa onde isso acontece: a face (x 12,35, y 0 a 0,7, z -4,15 a -1,75) ao alcance, e o elevador não. No jogo, essa
  // face é um peitoril (`lip` na sala): o dado vai para o ALTO da mureta, que não é peça de corrente nenhuma, e volta à mão. Não muda nada.
  {
    let bx0 = 99, bx1 = -99, nBand = 0;
    for (let c = 0; c < Wp.N; c++) {
      if (Wp.kind[c] !== 'pier' || !Wp.stand[c] || ap[c] === 1) continue;
      const ex = cx(c % NX), ez = cz(Math.floor(c / NX)), ey = EYE;
      const zf = Math.min(-1.75, Math.max(G.mureta.z0, ez)), yf = Math.min(G.mureta.h, Math.max(0, ey));
      if (Math.hypot(G.mureta.x0 - ex, yf - ey, zf - ez) <= PLACE_RANGE) { nBand++; bx0 = Math.min(bx0, ex); bx1 = Math.max(bx1, ex); }
    }
    check(nBand > 0 && bx1 < xminPos, `o peitoril da mureta: de x ${bx0.toFixed(2)} a ${bx1.toFixed(2)} do píer a mira alcança a face da mureta e não o elevador; ali o dado vai para o alto da mureta, não pesa nada e volta (sem ele, caía no píer e o píer descia com o jogador)`);
    check(!['pier', 'elev', 'lajeB', 'cesto', 'placa'].includes(cellOf({ A: 1, L: 0 }, (G.mureta.x0 + G.mureta.x1) / 2, -2.75).k), 'o alto da mureta não é peça de corrente nem placa: o dado ali não muda estado nenhum');
  }
  const Wb = S.WW({ A: 0, L: 0 }), ab = S.reach[mKey({ A: 0, L: 0 })].elev;
  let nb = 0;
  for (let c = 0; c < Wb.N; c++) if (ab[c] && !['patamar', 'placa', 'elev'].includes(Wb.kind[c])) nb++;
  check(nb === 0, 'com o píer embaixo, nenhum lugar da sala alcança o elevador (nem da entrada, correndo e arremessando: ele fica a 5,5 m da borda)');
  // a ilha, o pé, a laje B e o rebaixo: o elevador em cima fica 2,4 m acima dos pés (o pico do dado é 2,19)
  check(G.elev.cima - G.pe.y > 1.97 + 0.4, `de baixo (ilha, laje B, pé, rebaixo) o elevador lá em cima fica ${(G.elev.cima - G.pe.y).toFixed(1)} m acima dos pés: nem o arremesso chega (o dado pousa a no máximo 1,97 m)`);
}
{
  // o cesto: da entrada, sim; e a placa só do patamar
  const m0 = { A: 0, L: 0 }, W0 = S.WW(m0), ac = S.reach[mKey(m0)].cesto;
  const de = new Set();
  for (let c = 0; c < W0.N; c++) if (ac[c] === 1) de.add(W0.kind[c]);
  check(de.has('E'), `o cesto em cima posiciona-se da entrada (${[...de].join(', ')})`);
  const pl = new Set();
  for (const m of MECH) { const W = S.WW(m), a = S.reach[mKey(m)].placa; for (let c = 0; c < W.N; c++) if (a[c]) pl.add(W.kind[c]); }
  check([...pl].every((k) => k === 'patamar' || k === 'placa' || k === 'elev'), `a placa da porta só se alcança do patamar (e do elevador em cima): ${[...pl].join(', ')}`);
}
console.log('── os caminhos do jogador ──');
{
  // o patamar: em nenhum mecanismo se chega a ele andando ou caindo, a não ser de dentro do elevador
  let ok = true;
  for (const m of MECH) {
    const W = S.WW(m);
    const pat = W.comp[toCell(G.porta.x - 0.6, G.porta.z)];
    for (let i = 0; i < W.cadj.length; i++) if (i !== pat && W.cadj[i].has(pat)) ok = false;
  }
  check(ok, 'o patamar da porta não se alcança andando nem caindo de lugar nenhum: só subindo no elevador (a carona)');
  // da ilha ao pé, só pela laje B (com ela embaixo, o poço B separa; o rebaixo só vai do pé à ilha)
  for (const m of MECH) {
    const W = S.WW(m);
    const ilha = W.comp[toCell(8.2, 0)], pe = W.comp[toCell(15, 0)];
    const alc = new Set([ilha]), qq = [ilha];
    while (qq.length) for (const n of W.cadj[qq.shift()]) if (!alc.has(n)) { alc.add(n); qq.push(n); }
    const lb = m.L ? 'em cima' : 'embaixo';
    if (m.L) check(alc.has(pe), `píer ${m.A ? 'em cima' : 'embaixo'}, laje B ${lb}: da ilha ao pé, pela laje B`);
    else check(!alc.has(pe), `píer ${m.A ? 'em cima' : 'embaixo'}, laje B ${lb}: da ilha não se chega ao pé (o poço B; o rebaixo só se desce do lado do pé)`);
    const back = new Set([pe]), qb = [pe];
    while (qb.length) for (const n of W.cadj[qb.shift()]) if (!back.has(n)) { back.add(n); qb.push(n); }
    check(back.has(ilha) && back.has(W.comp[toCell(-2, -4)]), `   e do pé se volta à ilha e à entrada (o rebaixo de serviço e a escadinha)`);
  }
  // o píer em cima: a mureta barra o jogador (ele não entra no poço do elevador pelo píer, nem correndo e caindo), e a grade alta não deixa cair
  // dele no pé do poço (os pousos de todos os pulos, por tipo de chão: 24 direções × 4 velocidades de cada beirada)
  const voos = new Set([...S.WW({ A: 1, L: 0 }).voos, ...S.WW({ A: 1, L: 1 }).voos]);
  check(!voos.has('pier>elev'), 'do píer em cima não se pula no elevador (a mureta de 0,7 m na boca do poço barra quem cai com embalo)');
  check(!voos.has('pier>pe'), 'nem se cai do píer no pé do poço (a grade alta da borda sul do píer, de x 9,5 a 12,35)');
  check(voos.has('pier>ilha'), 'do píer se desce à ilha pulando da borda sul, de x 7 a 9,5 (beirada só de descer: 2,4 m)');
}
console.log('── a solução ──');
check(S.best !== undefined, `há solução: ${S.best} ações com o dado (andar não conta)`);
const seqs = [...S.seqs];
const clean = (s) => s.replace(/ \(de [^)]*\)/g, '').replace(/cair no poço \(escuro, volta à entrada\)/g, 'recolher');
const alvoSeq = new Set(seqs.map(clean));
check(alvoSeq.size === 1, `uma solução só (pelo que o dado faz; cair no poço também devolve o dado à mão, então conta como recolher): ${[...alvoSeq].join(' | ')}`);
for (const q of seqs) console.log(`  em lugares: ${q}`);
check([...alvoSeq][0] === 'dado → cesto · recolher · dado → elev · recolher · dado → placa', 'a ordem: cesto, recolher, elevador, recolher, placa');
check(seqs.every((s) => /^dado → cesto \(de E\)/.test(s) && / · dado → elev \(de pier\) · recolher \(de elev\) · dado → placa/.test(s)), 'o cesto da entrada; o elevador da ponta do píer; o último recolher DE DENTRO do elevador');
{
  let presos = 0;
  for (const k of S.states.keys()) if (!S.dG.has(k)) presos++;
  check(presos === 0, `ninguém fica preso: de todos os ${S.states.size} estados alcançáveis ainda se chega à porta`);
}
console.log('── tirar qualquer peça deixa sem saída ──');
check(solve({ pesos: { cesto: 1 } }).best === undefined, 'sem o IGUAL (o cesto com um pequeno só, o píer penderia): sem saída; o dado não segura o píer e o elevador ao mesmo tempo');
check(solve({ pesos: { cesto: 3 } }).best === 3, '(com o cesto mais pesado, o píer já começaria em cima: elevador, recolher, placa; a sala viraria corredor: é o IGUAL que faz o cesto ser preciso)');
check(solve({ semCarona: true }).best === undefined, 'se o elevador não levasse o jogador, não haveria saída: subir junto É o que a sala ensina');
check(solve({ pesos: { gente: 2 } }).best === undefined, 'se a Casa pesasse gente (o jogador como um GRANDE): o píer afundaria com ele e o elevador com ele em cima nunca subiria');
{
  // o lugar de onde se alcança o elevador é a pista: se ele se alcançasse da ilha, nem o IGUAL faria falta
  const extra = (worlds, reach) => {
    for (const W of worlds) if (!W.m.L) for (let c = 0; c < W.N; c++) if (W.kind[c] === 'ilha' && W.stand[c]) reach[mKey(W.m)].elev[c] = 1;
  };
  check(solve({ pesos: { cesto: 1 }, extraReach: extra }).best !== undefined, 'se o elevador se alcançasse da ilha (sem o desnível de 2,4 m), um de cada vez bastaria: o lugar de onde se alcança é parte da pista');
  const semM = solve({ opt: { semMureta: true } });
  check([...semM.seqs].some((s) => !/lajeB/.test(s)) && semM.best !== undefined, '(sem a mureta, o jogador pularia do píer no elevador embaixo: a mureta deixa passar o dado e barra a gente)');
}
console.log('── o erro mais natural e os outros ──');
{
  // no pé, recolher do CHÃO (para levar o dado à placa): o elevador sobe vazio e a laje B cai
  const m = { A: 1, L: 1 }, W = S.WW(m);
  const st = { A: 1, d: 'elev', comp: W.comp[toCell(15.5, 0.5)] };
  const k = `${st.A}|${st.d}|${st.comp}`;
  const es = S.edges.get(k) || [];
  const rec = es.find((e) => /recolher \(de pe\)/.test(e.act));
  const to = rec && S.states.get(rec.to);
  check(!!to && to.d === 'hand' && S.dG.has(rec.to), 'recolher do chão do pé: o elevador sobe VAZIO e a laje B cai; o rebaixo e a escadinha levam de volta ao píer, que ficou em cima (IGUAL)');
  // recolher em cima da laje B (o elevador embaixo com o dado): a laje cai com ele (2 > 1) e ele vai junto até o fundo do poço B
  const cB = toCell(10.7, 0);
  const rB = S.muda(m, S.fis(1, 'hand', cB, W), cB, 'hand');
  check(rB.caiu && rB.c === S.ENT && rB.m.A === 1, 'recolher em cima da laje B: ela cai com ele no poço B: o escuro e a volta à entrada (o píer continua em cima: IGUAL)');
}
{
  // p19: o dado aos pés de quem está no píer em cima faz o píer descer com ele (2 + 2 > 2) até o fundo; recolhido, ele fica (IGUAL)
  const m = { A: 1, L: 0 }, W = S.WW(m), c = toCell(9, -2.75);
  const r = S.muda(m, S.fis(1, 'pier', c, W), c, 'pier');
  const Wb = S.WW(r.m);
  check(!r.caiu && r.m.A === 0 && Wb.kind[r.c] === 'pier' && Wb.h[r.c] === G.pier.baixo, 'p19: o dado aos pés, no píer em cima: o píer desce COM ELE até o fundo do poço A (2 + 2 > 2), sem escuro (vai junto)');
  const r2 = S.muda(r.m, S.fis(0, 'hand', r.c, Wb), r.c, 'hand');
  const k = `${r2.m.A}|hand|${S.WW(r2.m).comp[r2.c]}`;
  const sobe = S.WW(r2.m).cadj[S.WW(r2.m).comp[r2.c]];
  check(r2.m.A === 0 && (S.WW(r2.m).comp[r2.c] === S.WW(r2.m).comp[S.ENT] || [...sobe].includes(S.WW(r2.m).comp[S.ENT])) && S.dG.has(k), 'p19: recolhido, o píer fica no fundo (IGUAL); a escadinha do nicho devolve o jogador à entrada, e o cesto ergue o píer de novo');
}
console.log('── testar sem pensar ──');
{
  // ao acaso: a cada passo, uma ação qualquer do dado entre as que se alcançam andando (sem pular no poço de propósito)
  const closure = (k) => {
    const seen = new Set([k]), qq = [k];
    while (qq.length) for (const e of S.edges.get(qq.shift()) || []) if (!e.w && !seen.has(e.to)) { seen.add(e.to); qq.push(e.to); }
    return [...seen];
  };
  const acts = new Map();
  for (const k of S.states.keys()) acts.set(k, closure(k).flatMap((u) => (S.edges.get(u) || []).filter((e) => e.w && !/^cair/.test(e.act))));
  let seed = 7;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const runs = [], quedas = [];
  for (let r = 0; r < 4000; r++) {
    let k = S.start, n = 0, qd = 0;
    while (n < 2000) {
      if (closure(k).some((u) => S.goals.includes(u))) break;
      const as = acts.get(k);
      const e = as[Math.floor(rnd() * as.length)];
      if (/caiu/.test(e.act)) qd++;
      k = e.to; n++;
    }
    runs.push(n); quedas.push(qd);
  }
  // testar um por um: em cada estado, a ação que ainda não tentou ali (na ordem em que aparecem); quando já tentou todas, uma ao acaso
  const um = [];
  for (let r = 0; r < 2000; r++) {
    const tried = new Map();
    let k = S.start, n = 0;
    while (n < 2000) {
      if (closure(k).some((u) => S.goals.includes(u))) break;
      const as = acts.get(k);
      if (!tried.has(k)) tried.set(k, new Set());
      const novo = as.map((e, i) => i).filter((i) => !tried.get(k).has(i));
      const i = novo.length ? novo[Math.floor(rnd() * novo.length)] : Math.floor(rnd() * as.length);
      tried.get(k).add(i);
      k = as[i].to; n++;
    }
    um.push(n);
  }
  um.sort((a, b) => a - b);
  console.log(`  testar um por um (a ação ainda não tentada naquele estado): ${(um.reduce((a, b) => a + b, 0) / um.length).toFixed(1)} ações em média (mediana ${um[um.length >> 1]}, 90% em até ${um[Math.floor(um.length * 0.9)]})`);
  runs.sort((a, b) => a - b);
  const mean = runs.reduce((a, b) => a + b, 0) / runs.length;
  console.log(`  ao acaso: ${mean.toFixed(1)} ações em média (mediana ${runs[runs.length >> 1]}, 90% em até ${runs[Math.floor(runs.length * 0.9)]}), ${(quedas.reduce((a, b) => a + b, 0) / quedas.length).toFixed(1)} quedas no escuro; quem pensa: ${S.best}`);
  console.log(`  cada ação custa de 5 a 15 s (andar entre a entrada, o píer, a ilha e o pé; a corrente corre a ~1 m/s): ao acaso, ~${Math.round((mean * 9) / 60)} min, sem punição além das quedas`);
  check(mean > 3 * S.best, 'ao acaso custa mais de três vezes o caminho de quem pensa');
}
console.log(`  estados alcançáveis: ${S.states.size}; (o arremesso foi simulado de 30 em 30 cm, com 4 corridas por direção; o posicionar, célula a célula, de 10 em 10 cm; ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
console.log(fail ? '\nFALHOU' : '\nOK: O Contrapeso tem uma saída só, com o alcance real; o IGUAL, a carona e a Casa que não pesa gente são todos necessários.');
process.exit(fail ? 1 : 0);
