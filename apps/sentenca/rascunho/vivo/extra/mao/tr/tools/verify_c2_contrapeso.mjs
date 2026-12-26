// Verifica «O Contrapeso» (capítulo 2, sala 3; subida pela régua: docs/DIFICULDADE.md §11.2 item 11 e §21; DESIGN.md §178; rooms/c2contrapeso.ts).
// Uso: node tools/verify_c2_contrapeso.mjs [--serial]   (o alcance do dado roda em paralelo, uma linha por núcleo: DESIGN.md §185)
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
//   corrente B (a subida pela régua, 07/12): a laje B, um GRANDE (2)  ×  o ELEVADOR, DOIS PEQUENOS presos no piso (2) → IGUAL também. O elevador
//     começa em cima (rente ao patamar) e a laje B no fundo do poço B. O dado no elevador o leva para baixo (a laje B sobe e vira ponte); o dado na
//     laje B o leva para cima (com quem estiver dentro). Recolhido o dado, ele FICA onde está: nas pontas e, se o dado sai com ele andando, NO MEIO.
//   A PLACA DA PORTA não está no patamar: fica num VÃO de um banco de pedra na borda do patamar, aberto só para dentro do poço do elevador, a meia
//     altura (o degrau da placa a -0,3). Com o elevador em cima, a coluna dele tampa o vão; embaixo, a placa fica acima do olho e o arremesso não
//     chega; da ponta do píer, o dado cai no peitoril e bate no degrau. Só de dentro do elevador PARADO NO MEIO (a faixa é medida abaixo). A porta,
//     aberta uma vez, FICA aberta (a placa a abre; recolhido o dado, ela não fecha).
// Solução: da entrada, o dado no cesto (o píer sobe); recolher (o píer fica: IGUAL); da ponta do píer, por cima da mureta, o dado no ELEVADOR (ele
// desce, a laje B sobe); recolher (ele fica embaixo: IGUAL); descer à ilha, atravessar a laje B, entrar no elevador; de dentro, o dado na LAJE B (o
// elevador sobe com o jogador) e RECOLHER no meio da subida, quando o vão passa pelo olho (ele para ali); o dado na PLACA (a porta abre e fica);
// recolher; o dado na laje B de novo: o elevador sobe até o patamar; sair.

// ───────────────────────── a geometria (as mesmas medidas vão para a ficha e para a sala) ─────────────────────────
import { readFileSync } from 'node:fs';
import os from 'node:os';
import { Worker, isMainThread, workerData } from 'node:worker_threads';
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
  elev: { x0: 12.5, x1: 14.5, z0: -4.0, z1: -1.5, cima: 0, baixo: -2.4 }, // a plataforma (2 × 2,5 m), DOIS PEQUENOS presos no lado norte
  pocoB: { x0: 9.5, x1: 12.0, z0: -1.6, z1: 1.2 },
  lajeB: { x0: 9.55, x1: 11.95, z0: -1.45, z1: 1.1, cima: -2.4, baixo: -4.8 },
  rebaixo: { x0: 9.5, x1: 12.0, z0: 1.2, z1: 2.0, y: -3.0 }, // o rebaixo de serviço, junto da parede sul; 3 degraus de 0,2 na ponta oeste
  pe: { x0: 12.0, x1: 21.5, z0: -1.5, z1: 2.0, y: -2.4 },
  patamar: { x0: 14.5, x1: 21.5, z0: -9.0, z1: -1.5, y: 0 },
  // o NICHO DA PLACA, a MEIA ALTURA do poço do elevador: um vão aberto só para o oeste (para dentro do poço), num BANCO de pedra encostado na
  // borda do patamar (de 0 a +0,45; de x 14,5 a 17,05 e z -3,55 a -2,45, entre os dois trilhos, do lado norte: quem sai do elevador lá em cima
  // passa ao sul dele, de z -2,45 a -1,5). O peitoril do vão a -0,8, FUNDO (de x 14,5 a 16,0:
  // o dado que entra rolando cai antes do degrau); atrás, o DEGRAU da placa, 0,5 mais alto (-0,3, de x 16,0 a 16,85); a verga a +0,2. O banco
  // barra o jogador no patamar (0,45 > 0,3).
  banco: { x0: 14.5, x1: 17.05, z0: -3.55, z1: -2.45, h: 0.45 },
  nicho: { x0: 14.5, x1: 16.85, z0: -3.45, z1: -2.55, y: -0.8, degrau: 16.0, yPlaca: -0.3, teto: 0.2 },
  placa: { x0: 16.1, x1: 16.7, z0: -3.3, z1: -2.7 }, // a placa no degrau do vão (meia largura 0,3; a moldura vai a 8 cm de cada lado)
  meio: -1.4, // a altura do piso do elevador PARADO NO NICHO (um ponto da faixa de onde a placa se alcança; a faixa inteira é medida abaixo)
  rente: -0.3, // uma parada FORA do vão, rente ao alto (a de quem recolhe com pressa): o piso do elevador quase na altura do degrau, o vão quase tampado
  porta: { x: 21.5, z: -3.5 },
  nicho19: { xMax: 7.6 }, // p19: o nicho no pé da parede da entrada, no fundo do poço A, ao lado da ponta oeste do píer embaixo; a escadinha da p19 sobe à entrada
  morte: -3.3, // abaixo disto, fora do píer, é cair no poço: o escuro e a volta à entrada (ctx.blackout, ctx.toEntrance)
};
const R = 0.22, EYE = 1.6, PR = 0.3, HAND_DY = 0.26, PLACE_RANGE = 3.2;
const PH = { speed: 6.5, up: 0.1, g: 30, e: 0.12, fr: 7 };
const RUN = 4.2 * 1.35;
const VB = 0.6; // a velocidade da corrente B (o elevador e a laje B), em m/s: mais lenta que a A, para a parada no vão ter tempo
const ROOM = readFileSync(new URL('../src/scene/rooms/c2contrapeso.ts', import.meta.url), 'utf8');

// ───────────────────────── o mundo: altura do chão por mecanismo ─────────────────────────
// mecanismo m = { A: 1 píer em cima | 0 embaixo, L: 0 elevador em cima | 1 embaixo | 2 PARADO NO VÃO (a meia altura) | 3 parado RENTE à boca
// do vão }; opt: variantes. A altura do piso do elevador e a do alto da laje B (a mesma corrente: o que um desce, a outra sobe)
const ELEV_Y = [G.elev.cima, G.elev.baixo, G.meio, G.rente];
const LAJE_Y = ELEV_Y.map((y) => G.lajeB.baixo + (G.elev.cima - y));
const inR = (r, x, z) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
const WALL = 99;
function cellOf(m, x, z, opt = {}) {
  if (x < G.X0 || x > G.X1 || z < G.Z0 || z > G.Z1) return { h: WALL, k: 'parede' };
  // (m.pierY e m.elevY: as paradas no meio que o espaço de estados não modela; só as varreduras de alcance as usam)
  const pierY = m.pierY ?? (m.A ? G.pier.cima : G.pier.baixo);
  const elevY = m.elevY ?? ELEV_Y[m.L];
  const lajeBY = G.lajeB.baixo + (G.elev.cima - elevY);
  const cestoY = G.cesto.cima + G.pier.baixo - pierY;
  if (!opt.semMureta && (inR(G.mureta, x, z) || inR(G.muroN, x, z))) return { h: G.mureta.h, k: 'mureta' };
  if (!opt.semGuarda && inR(G.guarda, x, z)) return { h: pierY + G.guarda.h, k: 'guarda' };
  if (inR(G.cesto, x, z)) {
    const borda = x < G.cesto.x0 + 0.08 || x > G.cesto.x1 - 0.08 || z < G.cesto.z0 + 0.08 || z > G.cesto.z1 - 0.08;
    return { h: cestoY + (borda ? G.cesto.borda : G.cesto.pedras), k: 'cesto' };
  }
  if (inR(G.pier, x, z)) return { h: pierY, k: 'pier' };
  if (inR(G.elev, x, z)) return { h: elevY, k: 'elev' };
  if (inR(G.banco, x, z)) return { h: G.banco.h, k: 'banco' };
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
for (const A of [0, 1]) for (const L of [0, 1, 2, 3]) MECH.push({ A, L });
const mKey = (m) => m.A * 4 + m.L;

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
    if (h[c] >= WALL || kind[c] === 'cesto' || kind[c] === 'mureta' || kind[c] === 'guarda' || kind[c] === 'banco') continue;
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
    for (let c = 0; c < N; c++) if (stand[c] && kind[c] === 'pier' && cx(c % NX) < G.nicho19.xMax) adj[c].push(saida);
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
  return { m, h, kind, stand, dead, snap, comp, cadj, cells, adj, DEATH, deathComp: comp[DEATH], hAt, N, voos };
}

// ───────────────────────── o dado: posicionar e arremessar (com o NICHO, que tem teto) ─────────────────────────
const inNicho = (x, z) => inR(G.nicho, x, z);
// o chão do vão do nicho: o peitoril na frente, o degrau da placa atrás
const nichoChao = (x) => (x < G.nicho.degrau ? G.nicho.y : G.nicho.yPlaca);
// um ponto do raio da mira está dentro da pedra?
const solidAt = (W, x, z, y) => (inNicho(x, z) ? y < nichoChao(x) || (y > G.nicho.teto && y < G.banco.h) : W.hAt(x, z) > y);
const ALVOS = {
  cesto: (m) => ({ r: { x0: 7.78, x1: 8.62, z0: -6.92, z1: -6.08 }, y: (m.A ? G.cesto.baixo : G.cesto.cima) + G.cesto.pedras }),
  pier: (m) => ({ r: G.pier, y: m.A ? G.pier.cima : G.pier.baixo }),
  elev: (m) => ({ r: G.elev, y: ELEV_Y[m.L] }),
  lajeB: (m) => ({ r: G.lajeB, y: LAJE_Y[m.L] }),
  // (a placa: o dado pousa no degrau; a mira do posicionar é a lâmina invisível 9 cm acima dele, por cima da moldura, virada para cima: a sala a
  // tem como soquete, que leva o dado ao meio da placa; de baixo ela não existe)
  placa: () => ({ r: { x0: G.placa.x0 - 0.08, x1: G.placa.x1 + 0.08, z0: G.placa.z0 - 0.08, z1: G.placa.z1 + 0.08 }, y: G.nicho.yPlaca, yMira: G.nicho.yPlaca + 0.09, nicho: true }),
};
const tagAt = (W, x, z, y) => {
  if (inNicho(x, z) && y < G.nicho.teto) return inR(G.placa, x, z) ? 'placa' : null;
  const c = toCell(x, z);
  if (c < 0) return null;
  const k = W.kind[c];
  if (k === 'cesto') return inR(ALVOS.cesto(W.m).r, x, z) ? 'cesto' : null;
  return ['pier', 'elev', 'lajeB'].includes(k) ? k : null;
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
  const { r } = alvo;
  const y = alvo.yMira ?? alvo.y;
  if (distRect(r, ex, ez) > PLACE_RANGE) return false;
  if (ey < y + 0.05) return false; // a face de cima só se vê de cima (de baixo, a mira bate no lado da peça)
  for (let px = r.x0 + 0.05; px <= r.x1; px += 0.2) for (let pz = r.z0 + 0.05; pz <= r.z1; pz += 0.2) {
    const L = Math.hypot(px - ex, y - ey, pz - ez);
    if (L > PLACE_RANGE) continue;
    if (!alvo.nicho && W.hAt(px, pz) > y + 0.01) continue; // o ponto tem de ser a face de cima (a borda do cesto não conta)
    let ok = true;
    for (let s = 0.05; s < L - 0.06 && ok; s += 0.05) {
      const u = s / L, x = ex + (px - ex) * u, z = ez + (pz - ez) * u, yy = ey + (y - ey) * u;
      if (solidAt(W, x, z, yy)) ok = false;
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
// o chão (gG) e o teto (gC) que o dado encontra no ponto (x, z) com o centro em y: dentro do vão do nicho, o chão dele e a verga; acima da verga,
// o patamar. (§185: o mesmo arremesso, sem criar objetos a cada passo: o chão e o teto vão em duas variáveis, a altura da grade lida direto e o atrito
// calculado uma vez; a conta é a mesma, número por número)
const DT = 1 / 120, FRIC = Math.exp(-PH.fr * DT), NT = G.nicho.teto, TOPO = G.TETO - R;
let gG = 0, gC = 0;
const dieGround = (h, x, z, y) => {
  if (inNicho(x, z) && y < NT) { gG = nichoChao(x); gC = NT; return; }
  const i = Math.floor((x - G.X0) / D), j = Math.floor((z - G.Z0) / D);
  gG = i < 0 || j < 0 || i >= NX || j >= NZ ? WALL : h[j * NX + i];
  gC = G.TETO;
};
function arremesso(W, x0, z0, feet, yaw, pitch, runDir, runSp) {
  const fx = Math.cos(yaw) * Math.cos(pitch), fz = Math.sin(yaw) * Math.cos(pitch), fy = Math.sin(pitch);
  const rx = -Math.sin(yaw), rz = Math.cos(yaw);
  let px = x0 + 0.6 * fx + 0.3 * rx, pz = z0 + 0.6 * fz + 0.3 * rz, py = feet + EYE - HAND_DY;
  if (solidAt(W, px, pz, py - R)) { px = x0; pz = z0; } // a mão dentro de um muro: o dado sai do olho (o guarda de throwDie)
  let vx = PH.speed * fx + 0.6 * Math.cos(runDir) * runSp, vz = PH.speed * fz + 0.6 * Math.sin(runDir) * runSp, vy = PH.speed * fy + PH.up * PH.speed;
  const h = W.h;
  let rest = 0;
  for (let s = 0; s < 600; s++) {
    vy -= PH.g * DT;
    const ox = px, oz = pz, oy = py;
    px += vx * DT; py += vy * DT; pz += vz * DT;
    if (py > TOPO) { py = TOPO; vy = -PH.e * vy; }
    dieGround(h, px, pz, oy);
    let chao = false;
    if (gG > oy - R + 0.25 || gC < oy + R - 0.02) { px = ox; pz = oz; vx *= -PH.e; vz *= -PH.e; dieGround(h, px, pz, oy); } // bateu num muro (ou na verga)
    if (py + R > gC) { py = gC - R; if (vy > 0) vy = -PH.e * vy; }
    if (py - R < gG) {
      py = gG + R;
      if (vy < 0) vy = -PH.e * vy;
      chao = true;
    }
    if (chao) {
      vx *= FRIC; vz *= FRIC;
      if (Math.abs(vy) < 0.6) vy = 0;
      // (a velocidade abaixo de 0,45: o quadrado decide longe da fronteira; perto dela, o Math.hypot de antes)
      const v2 = vx * vx + vy * vy + vz * vz;
      if (v2 < 0.2 || (v2 < 0.21 && Math.hypot(vx, vy, vz) < 0.45)) rest += DT; else rest = 0;
    } else rest = 0;
    if (rest > 0.2) return tagAt(W, px, pz, py);
  }
  return tagAt(W, px, pz, py);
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
      if (!pi || distRect(alvo.r, pi[0], pi[1]) > 0.25 + pi[2] / PH.fr + (alvo.nicho ? 1.2 : 0)) continue; // nem o pouso ideal (mais o rolar) chega perto: não simula
      if (arremesso(W, ex, ez, feet, yaw, pitch, yaw + rd, rs) === nome) return true;
    }
  }
  return false;
}
// alcance[mKey][alvo] = Uint8Array por célula (1 = posiciona, 2 = só arremessando)
function alcance(W, nome) {
  const alvo = ALVOS[nome](W.m);
  const a = new Uint8Array(W.N);
  for (let c = 0; c < W.N; c++) {
    if (!W.stand[c] || W.dead(c)) continue;
    if (podePosicionar(W, c, alvo)) a[c] = 1;
  }
  // o arremesso: de cada célula não excluída pelo pico e pela distância, de 30 em 30 cm (e a vizinha herda)
  for (let j = 1; j < NZ; j += 3) for (let i = 1; i < NX; i += 3) {
    const c = idx(i, j);
    if (!W.stand[c] || W.dead(c) || a[c]) continue;
    if (podeArremessar(W, c, alvo, nome)) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const k = idx(i + di, j + dj);
      if (W.stand[k] && W.comp[k] === W.comp[c] && !a[k]) a[k] = 2;
    }
  }
  return a;
}
const buildReach = (W) => Object.fromEntries(Object.keys(ALVOS).map((nome) => [nome, alcance(W, nome)]));
// (§185) O ALCANCE EM PARALELO: as 40 contas (8 mecanismos × 5 alvos) são independentes e eram ~95% do tempo; cada uma vai para uma linha de
// execução (worker) que refaz o mundo (o mesmo buildWorld) e escreve o alcance numa memória compartilhada. O resultado é o mesmo, byte por byte.
// `--serial` faz tudo numa linha só, como antes.
if (!isMainThread) {
  const { mi, nome, buf } = workerData;
  new Uint8Array(buf).set(alcance(buildWorld(MECH[mi], {}), nome));
  process.exit(0);
}
async function reachParalelo() {
  const nomes = Object.keys(ALVOS);
  const pesado = { placa: 0, pier: 1, lajeB: 2, elev: 3, cesto: 4 }; // (as mais pesadas primeiro, para as linhas terminarem juntas)
  const jobs = [];
  for (let mi = 0; mi < MECH.length; mi++) for (const nome of nomes) jobs.push({ mi, nome, buf: new SharedArrayBuffer(NX * NZ) });
  const fila = [...jobs].sort((p, q) => (pesado[p.nome] ?? 9) - (pesado[q.nome] ?? 9));
  const n = Math.max(1, Math.min(fila.length, (os.availableParallelism?.() ?? os.cpus().length)));
  let next = 0;
  const um = (j) => new Promise((ok, ko) => {
    const w = new Worker(new URL(import.meta.url), { workerData: j });
    w.on('error', ko);
    w.on('exit', (code) => (code ? ko(new Error(`worker ${j.mi}/${j.nome} saiu com ${code}`)) : ok()));
  });
  await Promise.all(Array.from({ length: n }, async () => { while (next < fila.length) await um(fila[next++]); }));
  return MECH.map((_, mi) => Object.fromEntries(nomes.map((nome) => [nome, new Uint8Array(jobs.find((j) => j.mi === mi && j.nome === nome).buf)])));
}

// ───────────────────────── o espaço de estados ─────────────────────────
// estado: A (píer), L (elevador), d (onde está o dado), T (a porta TRAVADA aberta), comp (onde está o jogador)
const label = (W, c) => (W.kind[c] === 'escada' ? 'E' : W.kind[c]);
const CACHE = new Map();
function solve(P = {}) {
  const pesos = { pier: 2, cesto: 2, lajeB: 2, elev: 2, gente: 0, ...(P.pesos || {}) };
  const opt = P.opt || {};
  const ck = JSON.stringify(opt);
  if (!CACHE.has(ck)) {
    const ws = MECH.map((m) => buildWorld(m, opt));
    CACHE.set(ck, { ws, rs: (ck === '{}' && PARALELO) || ws.map((W) => buildReach(W)) });
  }
  const worlds = CACHE.get(ck).ws;
  const reach = CACHE.get(ck).rs.map((o) => Object.fromEntries(Object.entries(o).map(([k, a]) => [k, a.slice()])));
  if (P.extraReach) P.extraReach(worlds, reach);
  const ENT = toCell(0, 1.4);
  // a física das correntes: o dado (2) onde ele descansa; a gente só pesa na variante «a Casa pesasse gente»
  const fis = (A, L, d, pc, W) => {
    const g = (onde) => (pesos.gente && pc >= 0 && W && W.kind[pc] === onde ? pesos.gente : 0);
    const p = pesos.pier + (d === 'pier' ? 2 : 0) + g('pier'), c = pesos.cesto + (d === 'cesto' ? 2 : 0);
    const e = pesos.elev + (d === 'elev' ? 2 : 0) + g('elev'), b = pesos.lajeB + (d === 'lajeB' ? 2 : 0);
    return { A: c > p ? 1 : p > c ? 0 : A, L: e > b ? 1 : b > e ? 0 : L };
  };
  const WW = (m) => worlds[mKey(m)];
  // o jogador na célula pc quando o mecanismo vai de m0 a m1 (anda junto; se não há carona, fica no pé do poço)
  const muda = (m0, m1, pc, d) => {
    const W1 = WW(m1);
    let c = W1.snap(pc);
    if (P.semCarona && WW(m0).kind[pc] === 'elev' && m0.L !== m1.L) c = m1.L ? toCell(13.5, -1.2) : toCell(13.5, -1.2); // ele fica: o elevador sai sem ele
    if (c < 0) throw new Error('jogador espremido');
    if (W1.dead(c)) {
      // caiu no poço: o escuro, a volta à entrada, o dado volta à mão
      return { m: fis(m1.A, m1.L, 'hand', -1, null), d: 'hand', c: ENT, caiu: true };
    }
    return { m: m1, d, c };
  };
  const key = (s) => `${s.A}|${s.L}|${s.d}|${s.T}|${s.comp}`;
  const states = new Map(), edges = new Map();
  const st0 = (() => {
    const m = fis(0, 0, 'hand', ENT, WW({ A: 0, L: 0 }));
    return { A: m.A, L: m.L, d: 'hand', T: 0, comp: WW(m).comp[ENT] };
  })();
  const q = [st0];
  states.set(key(st0), st0);
  const add = (from, to, act, w, info) => {
    const k = key(to);
    if (!states.has(k)) { states.set(k, to); q.push(to); }
    const fk = key(from);
    if (!edges.has(fk)) edges.set(fk, []);
    const es = edges.get(fk);
    const old = es.find((e) => e.to === k && e.act === act);
    if (!old) es.push({ to: k, act, w, cells: info ? [info] : [] });
    else if (info) old.cells.push(info);
  };
  while (q.length) {
    const s = q.shift();
    const m = { A: s.A, L: s.L };
    const W = WW(m);
    // andar: para as componentes seguintes (custo 0); cair no poço
    for (const n of W.cadj[s.comp]) {
      if (n === W.deathComp) {
        const mm = fis(m.A, m.L, 'hand', -1, null);
        add(s, { A: mm.A, L: mm.L, d: 'hand', T: s.T, comp: WW(mm).comp[ENT] }, 'cair no poço (escuro, volta à entrada)', 1, null);
      } else add(s, { ...s, comp: n }, 'andar', 0, null);
    }
    const res = (r, act, c, T, w = 1) => add(s, { A: r.m.A, L: r.m.L, d: r.d, T, comp: WW(r.m).comp[r.c] }, act + (r.caiu ? ' → caiu no poço' : ''), w, { c, to: r.c, m: r.m, caiu: !!r.caiu });
    if (s.d === 'hand') {
      for (const nome of Object.keys(ALVOS)) {
        const a = reach[mKey(m)][nome];
        for (const c of W.cells[s.comp]) {
          if (!a[c]) continue;
          const m1 = fis(m.A, m.L, nome, c, W);
          const r = muda(m, m1, c, nome);
          res(r, `dado → ${nome} (de ${label(W, c)})`, c, s.T || (nome === 'placa' && !P.semTrava ? 1 : 0));
          // RECOLHER NO MEIO DO CAMINHO: o elevador passando pelo nicho (de cima para baixo ou de baixo para cima), o dado volta à mão e as duas
          // pontas ficam IGUAIS: a catraca o segura ali (o jogador que está nele fica junto)
          if (!P.semMeio && m1.L !== m.L) {
            const [ya, yb] = [ELEV_Y[m.L], ELEV_Y[m1.L]];
            for (const k of [2, 3]) {
              if (ELEV_Y[k] <= Math.min(ya, yb) || ELEV_Y[k] >= Math.max(ya, yb) || fis(m1.A, k, 'hand', c, W).L !== k) continue;
              const rm = muda(m, { A: m1.A, L: k }, c, 'hand');
              res(rm, `dado → ${nome} e recolher ${k === 2 ? 'no meio' : 'rente ao vão'} (de ${label(W, c)})`, c, s.T, 2);
            }
          }
        }
      }
    } else {
      for (const c of W.cells[s.comp]) {
        const m1 = fis(m.A, m.L, 'hand', c, W);
        res(muda(m, m1, c, 'hand'), `recolher (de ${label(W, c)})`, c, s.T);
      }
    }
  }
  // o objetivo: no patamar, com a porta aberta (travada; sem a trava, com o dado na placa)
  const doorCell = toCell(G.porta.x - 0.6, G.porta.z);
  const isGoal = (s) => (P.semTrava ? s.d === 'placa' : s.T === 1) && WW(s).comp[doorCell] === s.comp;
  const goals = [...states.entries()].filter(([, s]) => isGoal(s)).map(([k]) => k);
  // os caminhos mais curtos de ida e de volta (pesos 0, 1 e 2: andar, uma ação com o dado, pôr e recolher no meio)
  const bfs01 = (srcs, rev) => {
    const dist = new Map(srcs.map((k) => [k, 0]));
    const radj = new Map();
    if (rev) for (const [f, es] of edges) for (const e of es) { if (!radj.has(e.to)) radj.set(e.to, []); radj.get(e.to).push({ to: f, w: e.w }); }
    const buckets = [[...srcs]];
    for (let d = 0; d < buckets.length; d++) {
      for (const u of buckets[d] || []) {
        if (dist.get(u) !== d) continue;
        for (const e of (rev ? radj.get(u) : edges.get(u)) || []) {
          const nd = d + e.w;
          if (!dist.has(e.to) || nd < dist.get(e.to)) { dist.set(e.to, nd); (buckets[nd] ??= []).push(e.to); }
        }
      }
    }
    return dist;
  };
  const sk = key(st0);
  const dS = bfs01([sk], false), dG = bfs01(goals, true);
  const best = dG.get(sk);
  // todas as sequências de ações (sem o andar) de custo mínimo
  const seqs = new Set();
  const goalSet = new Set(goals);
  const walk = (u, acc, depth) => {
    if (depth > 60 || seqs.size > 200) return;
    if (goalSet.has(u) && dS.get(u) === best) { seqs.add(acc.join(' · ')); return; }
    for (const e of edges.get(u) || []) {
      if (dS.get(u) + e.w !== dS.get(e.to) || dS.get(e.to) + dG.get(e.to) !== best) continue;
      walk(e.to, e.w ? [...acc, e.act] : acc, depth + 1);
    }
  };
  if (best !== undefined) walk(sk, [], 0);
  return { worlds, reach, states, edges, goals, goalSet, start: sk, best, seqs, dG, fis, WW, muda, ENT, key };
}

// ───────────────────────── as provas ─────────────────────────
let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const t0 = Date.now();
const PARALELO = process.argv.includes('--serial') ? null : await reachParalelo();
const S = solve();

console.log('── o alcance real do dado ──');
check(Math.abs(EYE - HAND_DY + (PH.speed * 1.1) ** 2 / (2 * PH.g) - 2.19) < 0.01, 'o centro do dado de Peso sobe no máximo a 2,19 m dos pés (6,5 m/s + 0,65, gravidade 30)');
note(`o voo até o mesmo nível: ${vooMax(0).toFixed(2)} m da mão correndo (Shift); posicionar: ${PLACE_RANGE} m do olho`);
const quemAlcanca = (nome, filtro) => {
  const quem = new Map();
  for (const m of MECH.filter(filtro)) {
    const W = S.WW(m), a = S.reach[mKey(m)][nome];
    for (let c = 0; c < W.N; c++) if (a[c]) quem.set(W.kind[c], Math.min(quem.get(W.kind[c]) ?? 9, a[c]));
  }
  return quem;
};
{
  // quem alcança o ELEVADOR lá em cima (os mecanismos em que ele está em cima: L = 0)
  const quem = quemAlcanca('elev', (m) => m.L === 0);
  const fora = [...quem.keys()].filter((k) => !['pier', 'patamar', 'elev'].includes(k));
  check(fora.length === 0, `o elevador lá em cima só se alcança da ponta do PÍER (e do patamar e de dentro dele, que são o alto): ${[...quem.keys()].join(', ')}${fora.length ? ' · ATALHO de ' + fora.join(', ') : ''}`);
  const Wp = S.WW({ A: 1, L: 0 }), ap = S.reach[mKey({ A: 1, L: 0 })].elev;
  let nPos = 0, xmin = 99, xminPos = 99;
  for (let c = 0; c < Wp.N; c++) if (Wp.kind[c] === 'pier' && Wp.stand[c]) { if (ap[c]) xmin = Math.min(xmin, cx(c % NX)); if (ap[c] === 1) { nPos++; xminPos = Math.min(xminPos, cx(c % NX)); } }
  check(nPos > 0, `do píer em cima, por cima da mureta, POSICIONA-SE o dado no elevador (de x ${xminPos.toFixed(2)} em diante: o último ~${(G.pier.x1 - PR - xminPos).toFixed(1)} m do píer); arremessando, de x ${xmin.toFixed(2)}`);
  // O PEITORIL (o relato do cenógrafo, mantido): antes de chegar à ponta, mirando o elevador, a mira batia na face da mureta do lado do píer; no
  // jogo essa face é um peitoril (`lip` na sala): o dado vai para o ALTO da mureta, que não é peça de corrente nenhuma, e volta à mão.
  {
    let bx0 = 99, bx1 = -99, nBand = 0;
    for (let c = 0; c < Wp.N; c++) {
      if (Wp.kind[c] !== 'pier' || !Wp.stand[c] || ap[c] === 1) continue;
      const ex = cx(c % NX), ez = cz(Math.floor(c / NX)), ey = EYE;
      const zf = Math.min(-1.75, Math.max(G.mureta.z0, ez)), yf = Math.min(G.mureta.h, Math.max(0, ey));
      if (Math.hypot(G.mureta.x0 - ex, yf - ey, zf - ez) <= PLACE_RANGE) { nBand++; bx0 = Math.min(bx0, ex); bx1 = Math.max(bx1, ex); }
    }
    check(nBand > 0 && bx1 < xminPos, `o peitoril da mureta: de x ${bx0.toFixed(2)} a ${bx1.toFixed(2)} do píer a mira alcança a face da mureta e não o elevador; ali o dado vai para o alto da mureta, não pesa nada e volta`);
  }
  const Wb = S.WW({ A: 0, L: 0 }), ab = S.reach[mKey({ A: 0, L: 0 })].elev;
  let nb = 0;
  for (let c = 0; c < Wb.N; c++) if (ab[c] && !['patamar', 'elev'].includes(Wb.kind[c])) nb++;
  check(nb === 0, 'com o píer embaixo, nenhum lugar da sala alcança o elevador lá em cima (nem da entrada, correndo e arremessando: ele fica a 5,5 m da borda)');
  check(G.elev.cima - G.pe.y > 1.97 + 0.4, `de baixo (ilha, laje B, pé, rebaixo) o elevador lá em cima fica ${(G.elev.cima - G.pe.y).toFixed(1)} m acima dos pés: nem o arremesso chega`);
}
{
  // o cesto: da entrada
  const m0 = { A: 0, L: 0 }, W0 = S.WW(m0), ac = S.reach[mKey(m0)].cesto;
  const de = new Set();
  for (let c = 0; c < W0.N; c++) if (ac[c] === 1) de.add(W0.kind[c]);
  check(de.has('E'), `o cesto em cima posiciona-se da entrada (${[...de].join(', ')})`);
  // A PLACA DO NICHO: só de dentro do elevador PARADO NO MEIO. Em cima, a coluna dele tampa o vão (o que sobra aberto, 0,2 m, não deixa passar o
  // dado, e a mira de quem está nele passa por cima da verga); embaixo, a placa fica 0,5 m acima do olho (não se vê a face de cima) e o arremesso não
  // sobe tanto; da ponta do píer, o arremesso chega ao vão caindo e bate no degrau; do patamar, o banco.
  const pl = (L) => quemAlcanca('placa', (m) => m.L === L);
  const [pl0, pl1, pl2, pl3] = [0, 1, 2, 3].map(pl);
  const fmt = (q) => [...q.entries()].map(([k, v]) => `${k} (${v === 1 ? 'posicionando' : 'só arremessando'})`).join(', ') || 'ninguém';
  check(pl0.size === 0, `com o elevador EM CIMA, a placa não se alcança de lugar nenhum (a coluna tampa o vão): ${fmt(pl0)}`);
  check(pl1.size === 0, `com o elevador EMBAIXO, também não (de dentro dele a placa fica acima do olho, e o arremesso não chega ao degrau; da ponta do píer, o dado cai no peitoril e bate no degrau): ${fmt(pl1)}`);
  check(pl2.size === 1 && pl2.get('elev') === 1, `com o elevador PARADO NO MEIO (o piso a ${G.meio}), só de dentro dele: ${fmt(pl2)}`);
  check(pl3.size === 0, `com o elevador parado fora do vão, rente ao alto (o piso a ${G.rente}), de lugar nenhum (nem rolando o dado pelo piso dele: o peitoril é fundo demais): ${fmt(pl3)}`);
  {
    // a FAIXA: de que alturas do piso do elevador a placa se posiciona de dentro dele (a âncora da parada: o vão que aparece e some)
    const faixa = [];
    const W0m = ELEV_Y[2], L0m = LAJE_Y[2];
    for (let y = G.elev.baixo; y <= G.elev.cima + 1e-6; y += 0.05) {
      ELEV_Y[2] = y;
      LAJE_Y[2] = G.lajeB.baixo + (G.elev.cima - y);
      const W = buildWorld({ A: 1, L: 2 }, {});
      let n = 0;
      for (let c = 0; c < W.N; c += 1) if (W.kind[c] === 'elev' && W.stand[c] && podePosicionar(W, c, ALVOS.placa())) n++;
      if (n) faixa.push(y);
    }
    ELEV_Y[2] = W0m;
    LAJE_Y[2] = L0m;
    const lo = Math.min(...faixa), hi = Math.max(...faixa);
    const contiguo = faixa.length === Math.round((hi - lo) / 0.05) + 1;
    // a corrente B anda a 0,6 m/s (a sala: `makeRoda(..., speed: 0.6)`; a A, a 1): o tempo que o piso passa dentro da faixa
    const tFaixa = (hi - lo) / VB;
    note(`a faixa da parada: o piso do elevador de ${lo.toFixed(2)} a ${hi.toFixed(2)} (${(hi - lo).toFixed(2)} m de 2,4): passando a ${VB} m/s, ~${tFaixa.toFixed(1)} s para recolher; quem passa do ponto põe o dado de novo (no elevador, desce; na laje B, sobe) e recolhe na volta`);
    check(contiguo && tFaixa >= 1.2 && lo > G.elev.baixo + 0.2 && hi < G.elev.cima - 0.2, 'a faixa é uma só, longe das duas pontas, e larga (mais de 1,2 s passando): errar a parada é de mão, e se vê (o vão passa pelo olho)');
    check(new RegExp(`a: \\{ mass: 2, top: G\\.elev\\.cima[\\s\\S]{0,400}speed: ${VB}`).test(ROOM), `a corrente B da sala anda a ${VB} m/s (a faixa medida aqui)`);
  }
  {
    // de dentro do elevador parado no meio, de quantos lugares se posiciona (a facilidade de quem já entendeu)
    const W = S.WW({ A: 1, L: 2 }), a = S.reach[mKey({ A: 1, L: 2 })].placa;
    let n = 0, tot = 0;
    for (let c = 0; c < W.N; c++) if (W.kind[c] === 'elev' && W.stand[c]) { tot++; if (a[c] === 1) n++; }
    note(`de dentro do elevador parado no meio, a placa se posiciona de ${n} das ${tot} células de pé (${Math.round((100 * n) / tot)}%: a metade de lá, de frente para o vão)`);
    check(n / tot > 0.2, 'quem para no meio põe o dado na placa sem procurar o lugar');
  }
  // a laje B, de dentro do elevador, embaixo e no meio (é o que leva o jogador para cima)
  for (const L of [1, 2]) {
    const W = S.WW({ A: 1, L }), a = S.reach[mKey({ A: 1, L })].lajeB;
    let n = 0;
    for (let c = 0; c < W.N; c++) if (W.kind[c] === 'elev' && W.stand[c] && a[c]) n++;
    check(n > 0, `de dentro do elevador ${L === 1 ? 'embaixo' : 'parado no meio'}, o dado se põe na laje B (${n} células)`);
  }
}
{
  // AS OUTRAS PARADAS NO MEIO. A catraca segura onde o dado sai, nas duas rodas; o espaço de estados tem duas paradas do elevador (no vão, e uma
  // fora dele, rente ao alto). Aqui, varrendo as alturas: com o PÍER parado em qualquer altura (o elevador embaixo, o vão aberto ao máximo) ou o
  // ELEVADOR parado em qualquer altura, a placa não se alcança de cima (da entrada e do píer, de onde se arremessa por cima do poço; de baixo e do
  // patamar, as provas acima). O que barra o arremesso que ROLA pelo piso do elevador parado rente ao vão é o fundo do peitoril (1,5 m): o dado mais
  // rápido do jogo (9,9 m/s) cai mais que a altura que ele sobe antes de chegar ao degrau.
  const fora = [];
  const alvo = ALVOS.placa();
  const varre = (m, rot) => {
    const W = buildWorld(m, {});
    for (let j = 1; j < NZ; j += 3) for (let i = 1; i < NX; i += 3) {
      const c = idx(i, j);
      if (!W.stand[c] || W.dead(c) || !['pier', 'E'].includes(label(W, c))) continue;
      if (podePosicionar(W, c, alvo) || podeArremessar(W, c, alvo, 'placa')) return fora.push(`${rot}, de ${label(W, c)}`);
    }
  };
  for (let y = G.pier.baixo + 0.2; y < G.pier.cima - 0.05; y += 0.6) varre({ A: 1, L: 1, pierY: y }, `o píer a ${y.toFixed(1)}`);
  for (let y = G.elev.baixo; y <= G.elev.cima + 1e-6; y += 0.2) varre({ A: 1, L: 2, elevY: y }, `o elevador a ${y.toFixed(1)}`);
  check(fora.length === 0, `parar o PÍER ou o ELEVADOR em qualquer altura não abre a placa a quem está em cima, na entrada ou no píer (nem rolando o dado pelo piso do elevador parado rente ao vão)${fora.length ? ': ' + fora.join('; ') : ''}`);
}
console.log('── os caminhos do jogador ──');
{
  let ok = true;
  for (const m of MECH) {
    const W = S.WW(m);
    const pat = W.comp[toCell(G.porta.x - 0.6, G.porta.z)];
    for (let i = 0; i < W.cadj.length; i++) if (i !== pat && W.cadj[i].has(pat)) ok = false;
  }
  check(ok, 'o patamar da porta não se alcança andando nem caindo de lugar nenhum: só subindo no elevador (a carona)');
  for (const m of MECH) {
    const W = S.WW(m);
    const ilha = W.comp[toCell(8.2, 0)], pe = W.comp[toCell(15, 0)];
    const alc = new Set([ilha]), qq = [ilha];
    while (qq.length) for (const n of W.cadj[qq.shift()]) if (!alc.has(n)) { alc.add(n); qq.push(n); }
    const lb = ['no fundo', 'em cima (ponte)', 'no meio', 'quase no fundo'][m.L];
    if (m.L === 1) check(alc.has(pe), `píer ${m.A ? 'em cima' : 'embaixo'}, laje B ${lb}: da ilha ao pé, pela laje B`);
    else check(!alc.has(pe), `píer ${m.A ? 'em cima' : 'embaixo'}, laje B ${lb}: da ilha não se chega ao pé (o poço B; o rebaixo só se desce do lado do pé)`);
    const back = new Set([pe]), qb = [pe];
    while (qb.length) for (const n of W.cadj[qb.shift()]) if (!back.has(n)) { back.add(n); qb.push(n); }
    check(back.has(ilha) && back.has(W.comp[toCell(-2, -4)]), `   e do pé se volta à ilha e à entrada (o rebaixo de serviço e a escadinha)`);
  }
  const voos = new Set(MECH.filter((m) => m.A).flatMap((m) => [...S.WW(m).voos]));
  check(!voos.has('pier>elev'), 'do píer em cima não se pula no elevador, em altura nenhuma (a mureta de 0,7 m na boca do poço barra quem cai com embalo)');
  check(!voos.has('pier>pe'), 'nem se cai do píer no pé do poço (a grade alta da borda sul do píer, de x 9,5 a 12,35)');
  check(voos.has('pier>ilha'), 'do píer se desce à ilha pulando da borda sul, de x 7 a 9,5 (beirada só de descer: 2,4 m)');
  check(S.WW({ A: 1, L: 0 }).voos.has('patamar>pe'), 'do patamar se desce ao pé pulando (2,4 m): quem sobe cedo demais não fica preso lá em cima');
  {
    // lá em cima, a saída do elevador para o patamar (o banco fica ao norte, de z -3,55 a -2,45)
    const W = S.WW({ A: 1, L: 0 }), i = Math.floor((G.patamar.x0 + 0.05 - G.X0) / D);
    let n = 0;
    for (let j = 0; j < NZ; j++) if (W.stand[idx(i, j)]) n++;
    check(n * D >= 0.5, `lá em cima, sai-se do elevador para o patamar por uma faixa de ${(n * D).toFixed(1)} m de largura (os centros de quem passa), ao sul do banco`);
  }
  check(S.WW({ A: 1, L: 2 }).voos.has('elev>pe') && S.WW({ A: 1, L: 2 }).voos.has('patamar>elev'), 'do elevador parado no meio se desce ao pé pulando, e do patamar se pula nele: ninguém fica preso a meia altura');
}
console.log('── a solução ──');
check(S.best !== undefined, `há solução: ${S.best} ações com o dado (andar não conta; pôr e recolher no meio contam duas)`);
const seqs = [...S.seqs];
const clean = (s) => s.replace(/ \(de [^)]*\)/g, '').replace(/cair no poço \(escuro, volta à entrada\)/g, 'recolher');
const alvoSeq = new Set(seqs.map(clean));
check(alvoSeq.size === 1, `uma solução só (pelo que o dado faz; cair no poço também devolve o dado à mão, então conta como recolher): ${[...alvoSeq].join(' | ')}`);
const SOL = 'dado → cesto · recolher · dado → elev · recolher · dado → lajeB e recolher no meio · dado → placa · recolher · dado → lajeB';
check([...alvoSeq][0] === SOL, 'a ordem: cesto, recolher, elevador, recolher, laje B (de dentro) e recolher no meio da subida, placa, recolher, laje B');
for (const q of seqs.slice(0, 4)) note(`em lugares: ${q}`);
check(seqs.every((s) => /^dado → cesto \(de E\)/.test(s) && /dado → elev \(de pier\)/.test(s) && /dado → lajeB e recolher no meio \(de elev\) · dado → placa \(de elev\)/.test(s) && /dado → lajeB \(de elev\)$/.test(s)), 'o cesto da entrada; o elevador da ponta do píer; a subida, a parada, a placa e a subida de novo, sempre DE DENTRO do elevador');
{
  let presos = 0;
  for (const k of S.states.keys()) if (!S.dG.has(k)) presos++;
  check(presos === 0, `ninguém fica preso: de todos os ${S.states.size} estados alcançáveis ainda se chega à porta (a sala é de espaço: não há beco, e nada a recusar)`);
}
console.log('── tirar qualquer peça deixa sem saída ──');
check(solve({ pesos: { cesto: 1 } }).best === undefined, 'sem o IGUAL da roda A (o cesto com um pequeno só): sem saída; o dado não segura o píer e o elevador ao mesmo tempo');
// A PROPOSTA AO PÉ DA LETRA (DIFICULDADE §11.2, item 11): a placa do lado de baixo, alcançável de dentro do elevador, com UM pequeno nele (como
// era). Sem saída: com a roda B pendendo, o elevador só fica embaixo com o dado DENTRO dele, e recolhido ele sobe na hora; quem está nele nunca tem o
// dado na mão parado em lugar nenhum a não ser lá em cima. Por isso o 2º PEQUENO: com o IGUAL também na roda B, o elevador para onde o dado o deixa.
check(solve({ pesos: { elev: 1 } }).best === undefined, 'com UM pequeno no elevador (a roda B pendendo, como era): sem saída (ele não para no meio; a placa fica fora de alcance)');
check(solve({ semMeio: true }).best === undefined, 'sem parar no meio (recolher com o elevador andando): sem saída; a placa só se alcança de lá');
check(solve({ semTrava: true }).best === undefined, 'se a porta fechasse ao recolher o dado da placa: sem saída (o dado não fica na placa e na laje B ao mesmo tempo); a porta que fica aberta é parte da regra');
check(solve({ semCarona: true }).best === undefined, 'se o elevador não levasse o jogador, não haveria saída: subir junto É o que a sala ensina');
check(solve({ pesos: { gente: 2 } }).best === undefined, 'se a Casa pesasse gente (o jogador como um GRANDE): o elevador com ele dentro não subiria');
{
  // o lugar de onde se alcança o elevador é a pista: se ele se alcançasse da ilha, o píer e o cesto sobrariam
  const extra = (worlds, reach) => {
    for (const W of worlds) if (W.m.L === 0) for (let c = 0; c < W.N; c++) if (W.kind[c] === 'ilha' && W.stand[c]) reach[mKey(W.m)].elev[c] = 1;
  };
  const r = solve({ extraReach: extra });
  check(r.best !== undefined && r.best < S.best, `se o elevador se alcançasse da ilha, o píer e o cesto sobrariam (${r.best} ações): a ponta do píer é parte da pista`);
}
console.log('── os hábitos e os erros (o que cada um mostra) ──');
const K = S.key;
const step = (s, act) => (S.edges.get(K(s)) || []).filter((e) => e.act.startsWith(act)).map((e) => S.states.get(e.to));
const PAT = toCell(G.porta.x - 0.6, G.porta.z);
{
  const W = S.WW({ A: 1, L: 1 });
  const dentro = W.comp[toCell(13.5, -2.8)];
  // 1. «recolher de dentro sobe» (o elevador que pende, o da 1ª versão e da s9): com o IGUAL, recolher dentro dele embaixo não mexe nada
  const to = step({ A: 1, L: 1, d: 'elev', T: 0, comp: dentro }, 'recolher (de elev)');
  check(to.length > 0 && to.every((t) => t.L === 1 && t.A === 1 && t.d === 'hand'), '«recolher de dentro leva para cima»: não; IGUAL, o elevador fica embaixo, e o jogador fica com o dado na mão');
  // 2. «subir e procurar a placa lá em cima»: o dado na laje B de dentro do elevador o leva até o patamar, com a porta fechada e nenhuma placa
  const up = step({ A: 1, L: 1, d: 'hand', T: 0, comp: dentro }, 'dado → lajeB (de elev)');
  check(up.length === 1 && up[0].L === 0 && S.WW(up[0]).comp[PAT] === up[0].comp, 'o dado na laje B de dentro do elevador: ele sobe COM o jogador até o patamar (a carona pelo outro lado)');
  const dTop = S.dG.get(K(up[0]));
  note(`quem sobe direto chega a uma porta fechada, sem placa à vista; dali faltam ${dTop} ações (recolher, o dado aos pés para descer com ele e recolher no meio da descida, a placa, recolher, a laje B)`);
  check(dTop >= 5, 'subir direto não abre nada: a volta é descer de novo com o dado e parar no meio (o «DESCENDO» da proposta)');
  // 3. o dado na laje B de fora do elevador (do pé): ele sobe VAZIO e o jogador fica embaixo
  const fora = step({ A: 1, L: 1, d: 'hand', T: 0, comp: dentro }, 'dado → lajeB (de pe)');
  check(fora.length > 0 && fora.every((t) => t.L === 0 && S.WW(t).comp[toCell(15, 0)] === t.comp), 'o dado na laje B de fora do elevador (do pé): ele sobe VAZIO e o jogador fica embaixo');
  // 4. parar no meio do lado de fora: da ponta do píer, o dado no elevador e recolher no meio da descida: ele para no meio, vazio
  const Wt = S.WW({ A: 1, L: 0 });
  const ponta = { A: 1, L: 0, d: 'hand', T: 0, comp: Wt.comp[toCell(11.9, -2.75)] };
  const meioFora = step(ponta, 'dado → elev e recolher no meio (de pier)');
  check(meioFora.length > 0 && meioFora.every((t) => t.L === 2 && S.WW(t).kind[toCell(11.9, -2.75)] === 'pier'), 'parar o elevador no meio do lado de fora (da ponta do píer): ele para vazio, a meia altura, e ninguém o alcança (nem do pé: 1,3 m acima)');
  // 5. não há placa no patamar: «PLACA ABRIR PORTA» não diz onde ela está
  check(!/placa: \{ x0: 19/.test(ROOM), 'não há placa no patamar (a da 1ª versão saiu): a frase da porta não diz onde a placa está');
}
{
  // p19: o dado aos pés de quem está no píer em cima faz o píer descer com ele (2 + 2 > 2) até o fundo; recolhido, ele fica (IGUAL)
  const m = { A: 1, L: 0 }, W = S.WW(m), c = toCell(9, -2.75);
  const r = S.muda(m, S.fis(1, 0, 'pier', c, W), c, 'pier');
  const Wb = S.WW(r.m);
  check(!r.caiu && r.m.A === 0 && Wb.kind[r.c] === 'pier' && Wb.h[r.c] === G.pier.baixo, 'p19: o dado aos pés, no píer em cima: o píer desce COM ELE até o fundo do poço A (2 + 2 > 2), sem escuro (vai junto)');
  const r2 = S.muda(r.m, S.fis(0, 0, 'hand', r.c, Wb), r.c, 'hand');
  const W2 = S.WW(r2.m);
  const sobe = W2.cadj[W2.comp[r2.c]];
  check(r2.m.A === 0 && (W2.comp[r2.c] === W2.comp[S.ENT] || [...sobe].includes(W2.comp[S.ENT])), 'p19: recolhido, o píer fica no fundo (IGUAL); a escadinha do nicho devolve o jogador à entrada, e o cesto ergue o píer de novo');
}

console.log('── testar sem pensar (L1, sala de espaço) ──');
// O MODELO DO TEMPO: cada ação custa andar do lugar de onde se fez a anterior até o lugar mais perto de onde esta se faz (o caminho de verdade, na
// grade, a 1,5 m/s mais 1,4 s de olhar), mais 4 s para pôr o dado (5 s com a corrente A correndo, 2,9 com a B) ou 1,5 para recolher (mais 1,5 para a
// parada no meio). As quedas de propósito ficam fora (ninguém se joga num poço para testar). O jogador lembra só onde está (o tipo de chão). A
// parada no meio entra como UMA escolha entre as outras (o andarilho a acerta sempre que a sorteia): a conta favorece quem não pensa.
const distCache = new Map();
function dists(W, src) {
  const k = `${mKey(W.m)}:${src}`;
  if (distCache.has(k)) return distCache.get(k);
  const dist = new Float64Array(W.N).fill(Infinity);
  dist[src] = 0;
  // Dijkstra com um monte binário simples
  const heap = [[0, src]];
  const push = (it) => { heap.push(it); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  while (heap.length) {
    const [d0, u] = pop();
    if (d0 > dist[u]) continue;
    for (const v of W.adj[u]) {
      if (v >= W.N) continue;
      const nd = d0 + Math.hypot(cx(v % NX) - cx(u % NX), cz(Math.floor(v / NX)) - cz(Math.floor(u / NX)));
      if (nd < dist[v]) { dist[v] = nd; push([nd, v]); }
    }
  }
  distCache.set(k, dist);
  return dist;
}
// o lugar que o jogador «lembra»: a célula de pé mais perto do meio daquele tipo de chão, naquele pedaço
const repCache = new Map();
function rep(W, comp, kind) {
  const k = `${mKey(W.m)}:${comp}:${kind}`;
  if (repCache.has(k)) return repCache.get(k);
  const cs = W.cells[comp].filter((c) => label(W, c) === kind);
  let mx = 0, mz = 0;
  for (const c of cs) { mx += cx(c % NX); mz += cz(Math.floor(c / NX)); }
  mx /= cs.length; mz /= cs.length;
  let best = cs[0], bd = 1e9;
  for (const c of cs) { const d = Math.hypot(cx(c % NX) - mx, cz(Math.floor(c / NX)) - mz); if (d < bd) { bd = d; best = c; } }
  repCache.set(k, best);
  return best;
}
// o grafo com o tempo: estado = (estado da sala, o lugar do jogador); ações = os resultados diferentes (sem as quedas de propósito)
const TS = new Map(); // chave → { s, cell, acts: [{ to, t, n }] }
const tKey = (sk, cell) => `${sk}@${cell}`;
const startT = tKey(S.start, S.ENT);
{
  const q = [[S.start, S.ENT]];
  TS.set(startT, null);
  while (q.length) {
    const [sk, cell] = q.shift();
    const s = S.states.get(sk);
    const W = S.WW(s);
    const D0 = dists(W, cell);
    // as ações: as arestas de custo 1 do estado e dos estados do mesmo fecho de andar (andar é livre; o tempo de andar entra na ação)
    const fecho = new Set([sk]), fq = [sk];
    while (fq.length) for (const e of S.edges.get(fq.shift()) || []) if (!e.w && !fecho.has(e.to)) { fecho.add(e.to); fq.push(e.to); }
    const acts = new Map();
    for (const u of fecho) for (const e of S.edges.get(u) || []) {
      if (!e.w || /^cair/.test(e.act)) continue;
      // o lugar mais perto (andando) de onde a ação se faz
      let bc = null, bd = Infinity;
      for (const inf of e.cells) if (D0[inf.c] < bd) { bd = D0[inf.c]; bc = inf; }
      if (!bc || !isFinite(bd)) continue;
      const kind = /^dado/.test(e.act) ? 'pôr' : 'recolher';
      const sTo = S.states.get(e.to);
      const moveA = sTo.A !== s.A, moveL = sTo.L !== s.L;
      const meio = / e recolher (no meio|rente ao vão)/.test(e.act);
      const t = (bd > 0.5 ? bd / 1.5 + 1.4 : 0) + (kind === 'pôr' ? 4 : 1.5) + (moveA ? 5 : 0) + (moveL ? 4.5 : 0) + (meio ? 1.5 : 0) + (bc.caiu ? 4.5 : 0);
      const W2 = S.WW(sTo);
      const cell2 = bc.caiu ? S.ENT : rep(W2, sTo.comp, label(W2, bc.to));
      const k2 = tKey(e.to, cell2);
      const prev = acts.get(e.to);
      if (!prev || t < prev.t) acts.set(e.to, { to: k2, t, sTo: e.to, act: e.act });
    }
    const list = [...acts.values()];
    TS.set(tKey(sk, cell), { sk, cell, acts: list });
    for (const a of list) if (!TS.has(a.to)) { TS.set(a.to, null); const [s2, c2] = a.to.split('@'); q.push([s2, +c2]); }
  }
}
// (a meta: a porta travada aberta e o jogador no pedaço do patamar; andar até a porta não conta)
const isGoalT = (k) => {
  const v = TS.get(k);
  if (S.goalSet.has(v.sk)) return true;
  // com a porta travada e o jogador no mesmo fecho de andar do patamar
  const s = S.states.get(v.sk);
  return s.T === 1 && S.WW(s).comp[toCell(G.porta.x - 0.6, G.porta.z)] === s.comp;
};
const TK = [...TS.keys()];
// quem pensa: o caminho mais curto em tempo
const tSol = (() => {
  const dist = new Map([[startT, 0]]);
  const done = new Set();
  for (;;) {
    let u = null, du = Infinity;
    for (const [k, d] of dist) if (!done.has(k) && d < du) { du = d; u = k; }
    if (u === null) return Infinity;
    if (isGoalT(u)) return du;
    done.add(u);
    for (const a of TS.get(u).acts) { const nd = du + a.t; if (nd < (dist.get(a.to) ?? Infinity)) dist.set(a.to, nd); }
  }
})();
const T_PENSAR = 15 * 60;
// o plano ao acaso: L ações sorteadas (uma qualquer das que existem em cada passo); a chance de sair
const pPlano = (n) => {
  let pr = new Map([[startT, 1]]);
  let hit = 0;
  for (let k = 0; k < n; k++) {
    const nx = new Map();
    for (const [s, p] of pr) {
      const as = TS.get(s).acts;
      for (const a of as) nx.set(a.to, (nx.get(a.to) ?? 0) + p / as.length);
    }
    for (const [s, p] of nx) if (isGoalT(s)) { hit += p; nx.delete(s); }
    pr = nx;
  }
  return hit;
};
const Lsol = [...alvoSeq][0].split(' · ').length; // (as escolhas do plano: a parada no meio vem junto com o pôr)
const p1 = pPlano(Lsol), p2 = pPlano(2 * Lsol);
// o andarilho cego: uma ação qualquer por vez; o tempo esperado até sair (Gauss–Seidel)
const walker = (useCost) => {
  const T = new Map(TK.map((k) => [k, 0]));
  for (let it = 0; it < 200000; it++) {
    let ch = 0;
    for (const k of TK) {
      if (isGoalT(k)) continue;
      const as = TS.get(k).acts;
      let v = 0;
      for (const a of as) v += ((useCost ? a.t : 1) + T.get(a.to)) / as.length;
      ch = Math.max(ch, Math.abs(v - T.get(k)) / Math.max(1, v));
      T.set(k, v);
    }
    if (ch < 1e-10) break;
  }
  return T.get(startT);
};
const wN = walker(false), wT = walker(true);
let seed = 20261207;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
// «um por um»: em cada estado, uma ação ainda não tentada ali; tentadas todas, uma ao acaso
const umPorUm = () => {
  let sumN = 0, sumT = 0;
  const runs = 2000;
  for (let r = 0; r < runs; r++) {
    const tried = new Map();
    let s = startT, n = 0, t = 0;
    while (!isGoalT(s) && n < 1e5) {
      const as = TS.get(s).acts;
      let tr = tried.get(s);
      if (!tr) tried.set(s, (tr = new Set()));
      const un = as.map((_, i) => i).filter((i) => !tr.has(i));
      const i = un.length ? un[Math.floor(rnd() * un.length)] : Math.floor(rnd() * as.length);
      tr.add(i);
      t += as[i].t;
      s = as[i].to;
      n++;
    }
    sumN += n;
    sumT += t;
  }
  return { n: sumN / runs, t: sumT / runs };
};
// o explorador: lembra o mapa inteiro (o estado da sala e o que já tentou em cada um); vai pelo caminho conhecido mais curto até o estado mais perto
// com ação não tentada e tenta (é o jogador que mapeia sem entender as correntes)
const explorador = () => {
  let sumN = 0, sumT = 0;
  const runs = 2000;
  for (let r = 0; r < runs; r++) {
    const known = new Map();
    let s = startT, n = 0, t = 0;
    while (!isGoalT(s)) {
      const prev = new Map([[s, null]]);
      const q = [s];
      let alvo = null;
      for (let k = 0; k < q.length; k++) {
        const u = q[k];
        const kn = known.get(u) ?? new Map();
        if (kn.size < TS.get(u).acts.length) { alvo = u; break; }
        for (const [i, v] of kn) if (!prev.has(v)) { prev.set(v, [u, i]); q.push(v); }
      }
      if (alvo === null) break;
      const path = [];
      for (let u = alvo; prev.get(u) !== null; u = prev.get(u)[0]) path.unshift(prev.get(u));
      for (const [u, i] of path) { t += TS.get(u).acts[i].t; n++; }
      s = alvo;
      const kn = known.get(s) ?? new Map();
      known.set(s, kn);
      const un = TS.get(s).acts.map((_, i) => i).filter((i) => !kn.has(i));
      const i = un[Math.floor(rnd() * un.length)];
      kn.set(i, TS.get(s).acts[i].to);
      t += TS.get(s).acts[i].t;
      s = TS.get(s).acts[i].to;
      n++;
    }
    sumN += n;
    sumT += t;
  }
  return { n: sumN / runs, t: sumT / runs };
};
const U = umPorUm();
const X = explorador();
const min = (s) => (s >= 5400 ? `${(s / 3600).toFixed(1).replace('.', ',')} h` : `${Math.round(s / 60)} min`);
const nAcoes = (k) => TS.get(k).acts.length;
note(`estados da sala: ${S.states.size}; com o lugar do jogador: ${TK.length}; ações por estado: de ${Math.min(...TK.map(nAcoes))} a ${Math.max(...TK.map(nAcoes))} (média ${(TK.reduce((a, k) => a + nAcoes(k), 0) / TK.length).toFixed(1)})`);
note(`quem pensa: ${S.best} ações com o dado (${Lsol} escolhas), ~${Math.round(tSol)} s andando e pondo; T pensar estimado ${min(T_PENSAR)} (ler a roda B como IGUAL pelos dois pequenos, ver a placa no vão a meia altura, entender que o elevador PARA onde o dado sai dele, que a porta fica aberta e que para subir o peso vai do outro lado)`);
check(p1 <= 1 / 1000, `o plano ao acaso: ${Lsol} escolhas sorteadas saem 1 vez em ${Math.round(1 / p1).toLocaleString('pt-BR')} (com o dobro, 1 em ${Math.round(1 / p2).toLocaleString('pt-BR')}); a lei pede 1 em 1000`);
note(`o andarilho cego: ~${Math.round(wN)} ações, ~${min(wT)} (${(wT / T_PENSAR).toFixed(1)} vezes o pensar)`);
note(`«um por um»: ~${Math.round(U.n)} ações, ~${min(U.t)} (${(U.t / T_PENSAR).toFixed(1)} vezes)`);
note(`o explorador que mapeia todos os estados sem ler as rodas: ~${Math.round(X.n)} ações, ~${min(X.t)} (${(X.t / T_PENSAR).toFixed(1)} vezes): o elo mais fraco`);
check(wT >= 5 * T_PENSAR, `o andarilho cego custa ${(wT / T_PENSAR).toFixed(1)} vezes o pensar (a lei das salas de espaço pede 5)`);
check(U.t >= 5 * T_PENSAR, `testar à força («um por um») custa ${(U.t / T_PENSAR).toFixed(1)} vezes o pensar`);
check(X.t >= 1.5 * T_PENSAR, `e mesmo quem mapeia tudo sem entender gasta ${(X.t / T_PENSAR).toFixed(1)} vezes o pensar`);

console.log('── a L3 e a régua ──');
check(/recomecar\(\) \{/.test(ROOM) && /estado: \(\) =>/.test(ROOM), 'o contrato do motor: recomecar() põe tudo como no começo (o píer embaixo, o elevador em cima, a laje B no fundo, a placa em cima, a porta fechada) e estado() o descreve');
{
  // a geometria da sala é a deste verificador (o `G` dela, lido do arquivo)
  const g0 = ROOM.indexOf('const G = {');
  const g1 = ROOM.indexOf('\n};', g0);
  let gRoom = null;
  try { gRoom = Function(`return ${ROOM.slice(g0 + 'const G = '.length, g1 + 2)}`)(); } catch { /* fica null */ }
  check(!!gRoom && JSON.stringify(gRoom) === JSON.stringify(G), 'a geometria da sala (o `G` de rooms/c2contrapeso.ts) é a deste verificador, medida por medida');
  check(/a: \{ mass: 2, top: G\.elev\.cima/.test(ROOM), 'a sala tem os DOIS pequenos no elevador (a massa 2 na roda B: IGUAL com a laje B)');
}
note('a sala não tem julgamento: é de espaço, não tem beco (acima: de todo estado se chega à porta) e a placa só ABRE (não há placa errada a recusar). A recusa não entra; o «Reiniciar a sala» é o recomecar().');
note('Ficha: sala de puzzle (faixa 3) · sala de espaço · I 3 (caem «recolher de dentro leva para cima» — a roda B também é IGUAL, pelos dois pequenos — e «a catraca só segura nas pontas»: o elevador PARA onde o dado sai dele, e é a única maneira de chegar ao vão a meia altura; o uso novo: subir pondo o peso do OUTRO lado, com o jogador dentro) · O 2 (a) o papel: não (a placa só se vê com o elevador fora do alto, e a altura da parada não está escrita); (b) as peças como parecem: não (a laje B, a ponte, é o motor da subida; o elevador é um andaime que para onde se quer); (c) a regra escrita: só «PLACA ABRIR PORTA»; (d) «qual combinação?»: não, é uma ordem · M 2 (a catraca muda o que o recolher faz: é o freio; a altura do elevador muda o que o dado alcança) · Inf 2 (a placa atrás de um estado e de um ponto de vista: tampada pela coluna do elevador em cima, acima do olho embaixo, só de dentro dele a meia altura) · F 3 · nota 12 → faixa 3');
console.log(`  (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
console.log(fail ? '\nFALHOU' : '\nOK: O Contrapeso tem uma saída só, com o alcance real; as duas rodas IGUAIS, a parada no meio (a placa só se alcança de dentro do elevador parado a meia altura), a porta que fica aberta e a carona pelo outro lado são todas necessárias; o acaso sai 1 vez em dezenas de milhares e testar à força custa mais de 5 vezes o pensar.');
process.exit(fail ? 1 : 0);
