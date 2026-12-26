// Verifica «As Pontes Levadiças» (capítulo 2, sala 8; refeita pela régua em 06/12: DESIGN.md §170, docs/DIFICULDADE.md §19; no jogo com ?cap2=1,
// src/scene/rooms/c2levadicas.ts). Uso: node tools/verify_c2_levadicas.mjs
// Este verificador LÊ a sala: o bloco JSON entre `const SALA = ` e `; // fim da SALA` em rooms/c2levadicas.ts (a geometria, as massas, as cadeias,
// as caixas do contrapeso, a lei). A lógica e a geometria saem da mesma fonte que o jogo usa.
//
// A SALA. Sobe 6 m em três lances (a ENTRADA a 0, a ILHA 1 de 0 a 2, a ILHA 2 de 2 a 4, o PATAMAR de 4 a 6), cada um do outro lado de um poço com
// uma PONTE LEVADIÇA: a LAJE (um GRANDE) numa corrente que passa por uma roda até o CESTO (makeRoda: o mais pesado desce; IGUAL, fica onde está; a
// Casa não pesa gente; o dado de Peso parado numa peça pesa 2). Das lajes e dos cestos pendem PEDRAS EM CADEIA: queimar uma corda derruba a pedra
// dela e tudo o que pende dela (a de cima leva as de baixo; a de baixo cai sozinha), no fundo do poço, que não é peça de corrente nenhuma.
// O cesto da X e o da Y ficam numa CAIXA DE PEDRA no alto enquanto a ponte está embaixo: o dado não chega neles e o Fogo não vê as cordas deles.
// O cesto da Z fica no NICHO da entrada (a corrente corre pelo teto) e não tem corda nenhuma.
// O JULGAMENTO (L2, L3; §159): o dado de Peso na placa do patamar; a Casa lê «IGUAL TODOS CONFIRMADO»: as três pontes iguais. Errado: ctx.recusa
// (o escuro, a sala inteira volta, o jogador à entrada). Cair num poço: o escuro, a volta à entrada, a sala repõe tudo (não é julgamento).
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/scene/rooms/c2levadicas.ts', import.meta.url), 'utf8');
const a0 = src.indexOf('\nconst SALA = ') + 1;
const a1 = src.indexOf('; // fim da SALA', a0);
if (a0 < 1 || a1 < 0) throw new Error('não achei o bloco SALA em rooms/c2levadicas.ts');
const SALA = JSON.parse(src.slice(a0 + 'const SALA = '.length, a1));
const { X0, X1, Z0, Z1, TETO, POCO } = SALA.sala;
const PON = SALA.pontes;
const IDS = PON.map((p) => p.id);
const byId = Object.fromEntries(PON.map((p) => [p.id, p]));
const CORDAS = SALA.cordas;
const CORD = Object.fromEntries(CORDAS.map((c) => [c.id, c]));
const NI = SALA.nicho;
const PL = SALA.placa;
const PORTA_Y = SALA.sala.porta.y;
const DADO = SALA.dado;
const PS = (w) => SALA.pedra[String(w)];
const ALCA = SALA.alca;
const MASTRO = SALA.mastro; // (o braço no alto do mastro da laje, acima do piso dela)
const ESPv = PON[0].laje.esp;
const R = 0.22, EYE = 1.6, PR = 0.3, HAND_DY = 0.26, PLACE_RANGE = 3.2;
const t0 = Date.now();

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const NOMEP = (w) => (w === 2 ? 'GRANDE' : 'PEQUENO');

// ═════════════════════════════ A LÓGICA (as massas, as cadeias, os cortes) ═════════════════════════════
// uma CADEIA: a corda presa no braço da peça e as que pendem dela, de cima para baixo
const kidsOf = (id) => CORDAS.filter((c) => c.pai === id);
const CHAINS = [];
for (const r of CORDAS.filter((c) => !c.pai)) {
  const m = [r];
  for (let k = kidsOf(r.id); k.length; k = kidsOf(k[0].id)) {
    if (k.length !== 1) throw new Error(`a corda ${m[m.length - 1].id} tem mais de uma pedra pendurada (a sala só desenha cadeias simples)`);
    m.push(k[0]);
  }
  CHAINS.push({ ponte: r.ponte, lado: r.lado, m, w: m.map((c) => c.peso), id: r.id });
}
// o corte de uma cadeia: 0 = nada queimado; j = a j-ésima corda (de cima) queimada: caem as pedras de j em diante
const sufixo = (ch, cut) => (cut === 0 ? 0 : ch.w.slice(cut - 1).reduce((a, b) => a + b, 0));
const chainsOf = (pid) => CHAINS.filter((c) => c.ponte === pid);
const fixSum = (p) => p.cesto.fixas.reduce((a, b) => a + b, 0);
const L0 = (p) => p.laje.peso + chainsOf(p.id).filter((c) => c.lado === 'laje').reduce((a, c) => a + sufixo(c, 1), 0);
const C0 = (p) => fixSum(p) + chainsOf(p.id).filter((c) => c.lado === 'cesto').reduce((a, c) => a + sufixo(c, 1), 0);
// as massas com os cortes `cuts` (um número por cadeia, na ordem de CHAINS)
const massas = (p, cuts) => {
  let L = L0(p), C = C0(p);
  CHAINS.forEach((ch, i) => {
    if (ch.ponte !== p.id) return;
    if (ch.lado === 'laje') L -= sufixo(ch, cuts[i]);
    else C -= sufixo(ch, cuts[i]);
  });
  return [L, C];
};
// os cortes de uma ponte só (todas as combinações das cadeias dela)
const combosPonte = (pid) => {
  const idx = CHAINS.map((c, i) => (c.ponte === pid ? i : -1)).filter((i) => i >= 0);
  let acc = [CHAINS.map(() => 0)];
  for (const i of idx) {
    const n = [];
    for (const a of acc) for (let c = 0; c <= CHAINS[i].m.length; c++) n.push(a.map((v, j) => (j === i ? c : v)));
    acc = n;
  }
  return acc;
};
const descreve = (cuts, pid) => CHAINS.map((ch, i) => (ch.ponte === pid && cuts[i] ? ch.m[cuts[i] - 1].id : null)).filter(Boolean).join(' + ') || '(nada)';
const SOL = SALA.solucao;
const solCuts = CHAINS.map((ch) => {
  const j = ch.m.findIndex((c) => SOL.includes(c.id));
  return j < 0 ? 0 : j + 1;
});

console.log('── as massas e as cadeias (makeRoda: o mais pesado desce; IGUAL fica onde está; o dado de Peso = 2) ──');
for (const p of PON) {
  const ch = chainsOf(p.id).map((c) => `${c.lado} ${c.w.map(NOMEP).join('·')}`).join(' · ');
  console.log(`  ${p.id}: laje ${L0(p)} contra cesto ${C0(p)} (presas no cesto: ${p.cesto.fixas.map(NOMEP).join(' e ')}; em cadeia: ${ch})`);
}
check(PON.every((p) => p.laje.peso === 2) && CORDAS.every((c) => c.peso === 1 || c.peso === 2) && DADO === 2 && PS(2) > PS(1) * 1.25, 'os tamanhos são os do capítulo: a laje é um GRANDE (2), as pedras são PEQUENAS (1) ou GRANDES (2), e a GRANDE se vê maior; o dado de Peso pesa 2');
check(IDS.every((id) => CORDAS.filter((c) => c.ponte === id).length === 5), 'cinco cordas por ponte (quinze na sala)');
check(PON.every((p) => L0(p) > C0(p)), 'no começo, as três lajes pesam mais que os cestos: as três pontes estão no fundo');
check(C0(byId.Z) + DADO <= L0(byId.Z), `a Z não sobe só com o dado (${C0(byId.Z)} + 2 contra ${L0(byId.Z)}): é preciso o Fogo antes`);

console.log('── cada ponte: os cortes que deixam IGUAL ──');
const EXATOS = {};
for (const p of PON) {
  const cs = combosPonte(p.id);
  const ex = cs.filter((c) => { const [L, C] = massas(p, c); return L === C; });
  EXATOS[p.id] = ex;
  check(ex.length === 1, `${p.id}: dos ${cs.length} jeitos de queimar as cinco cordas, um só deixa IGUAL: ${ex.map((c) => descreve(c, p.id)).join(' | ') || '(nenhum)'}`);
  check(ex.length === 1 && descreve(ex[0], p.id) === descreve(solCuts, p.id), `${p.id}: é o da solução da ficha (${descreve(solCuts, p.id)})`);
}
{
  const [x] = EXATOS.X, [y] = EXATOS.Y, [z] = EXATOS.Z;
  const cortaCesto = (c, pid) => CHAINS.some((ch, i) => ch.ponte === pid && ch.lado === 'cesto' && c[i]);
  check(x && y && cortaCesto(x, 'X') && cortaCesto(y, 'Y'), 'na X e na Y, o IGUAL pede tirar pedra do CESTO também: é preciso acertar o contrapeso, que só aparece com a ponte em cima');
  const sobeSo = (c, pid) => { const p = byId[pid]; const lajeOnly = c.map((v, i) => (CHAINS[i].lado === 'laje' ? v : 0)); const [L] = massas(p, lajeOnly); return C0(p) > L; };
  check(x && y && sobeSo(x, 'X') && sobeSo(y, 'Y'), 'e os cortes da laje do IGUAL, sozinhos, deixam a laje mais LEVE que o cesto: a ponte sobe sozinha (passa do ponto) e só depois se acerta');
  check(z && !cortaCesto(z, 'Z') && massas(byId.Z, z)[0] === C0(byId.Z), 'na Z, o IGUAL é só da laje (o cesto dela não tem corda): fica IGUAL embaixo, e só o dado a ergue');
  const maxZ = combosPonte('Z').reduce((m, c) => Math.min(m, massas(byId.Z, c)[0]), 99);
  check(maxZ < C0(byId.Z), `«queimar tudo» na Z (laje ${maxZ} contra ${C0(byId.Z)}) passa do ponto: a Z sobe sozinha, sem conserto do outro lado`);
}
// o modelo errado: as cordas como se fossem independentes (queimar a de cima derrubaria só a pedra dela)
const indep = (pid) => {
  const p = byId[pid];
  const rs = CORDAS.filter((c) => c.ponte === pid);
  let n = 0;
  for (let m = 0; m < 1 << rs.length; m++) {
    let L = L0(p), C = C0(p);
    rs.forEach((c, i) => { if ((m >> i) & 1) c.lado === 'laje' ? (L -= c.peso) : (C -= c.peso); });
    if (L === C) n++;
  }
  return n;
};
{
  const I = Object.fromEntries(IDS.map((id) => [id, indep(id)]));
  check(IDS.every((id) => I[id] >= 3), `quem lê as cadeias como cordas soltas (a de cima derrubaria só a pedra dela) não decide: ${IDS.map((id) => `${id} ${I[id]}`).join(', ')} jeitos de IGUAL em cada ponte (a cadeia é necessária para a resposta ser única)`);
}
const NTOT = IDS.reduce((a, id) => a * combosPonte(id).length, 1);
check(NTOT >= 1000, `as tentativas que a sala julga: ${IDS.map((id) => combosPonte(id).length).join(' × ')} = ${NTOT} cortes; ao acaso, 1 em ${NTOT}`);

// ═════════════════════════════ A GEOMETRIA ═════════════════════════════
const lajeTop = (p, k) => p.nivel - k * p.curso; // k = 1: a ponte no fundo
const cestoFloor = (p, k) => p.cesto.alto - (1 - k) * p.curso;
// as cordas penduradas com a ponte em k: o alto (no braço, ou embaixo da pedra de cima) e o alto da pedra
function segs(k) {
  const out = {};
  for (const ch of CHAINS) {
    const p = byId[ch.ponte];
    let top = ch.lado === 'cesto' ? cestoFloor(p, k) - 0.06 : lajeTop(p, k) + MASTRO - 0.11;
    for (const c of ch.m) {
      const bot = top - c.comp;
      out[c.id] = { x: c.x, z: c.z, top, bot, s: PS(c.peso), pai: c.pai };
      top = bot - PS(c.peso) - 0.03;
    }
  }
  return out;
}
const SEG = [segs(0), segs(1)];
const ironTop = (c, k) => { const p = byId[c.ponte]; return c.lado === 'cesto' ? cestoFloor(p, k) + p.cesto.borda + 0.03 : lajeTop(p, k) + MASTRO + 0.06; };
const caixaOf = (p) => p.caixa;
const box = (x0, x1, y0, y1, z0, z1) => ({ x0, x1, y0, y1, z0, z1 });

console.log('── as cadeias e as caixas do contrapeso ──');
{
  let ok = true;
  for (const k of [0, 1]) for (const c of CORDAS) { const s = SEG[k][c.id]; if (s.bot - s.s < POCO + 0.08) ok = false; }
  check(ok, 'as pedras penduradas nunca tocam o fundo do poço, com a ponte em cima ou embaixo (uma pedra no chão não pesaria)');
  const fx = (p) => p.cesto.fixas.map((w, i) => ({ s: PS(w), z: (p.cesto.z0 + p.cesto.z1) / 2 + (i - (p.cesto.fixas.length - 1) / 2) * 0.5, x: p.cesto.x0 + 0.1 + PS(w) / 2 }));
  check(PON.every((p) => fx(p).every((f) => f.x + f.s / 2 < p.cesto.x1 - 0.6 && f.z - f.s / 2 > p.cesto.z0 + 0.05 && f.z + f.s / 2 < p.cesto.z1 - 0.05)), 'as pedras presas cabem no cesto, na metade de dentro (o dado vai na de fora)');
}
for (const p of PON.filter((q) => q.caixa)) {
  const K = p.caixa;
  const pedras = CORDAS.filter((c) => c.ponte === p.id && c.lado === 'cesto');
  // embaixo (k = 1): o cesto está em cima, dentro da caixa, e as pedras dele também
  const cf1 = cestoFloor(p, 1);
  const dentro = cf1 - 0.07 > K.y0 && cf1 + ALCA < K.y1 + 0.05 && pedras.every((c) => SEG[1][c.id].bot - SEG[1][c.id].s > K.y0 + 0.05 && c.x + PS(c.peso) / 2 < K.x1 && c.x - PS(c.peso) / 2 > K.x0) && p.cesto.x0 > K.x0 && p.cesto.x1 < K.x1 && p.cesto.z0 > K.z0 && p.cesto.z1 < K.z1;
  check(dentro, `${p.id}: com a ponte embaixo, o cesto e as ${pedras.length} pedras dele ficam DENTRO da caixa (de ${K.y0} a ${K.y1} m): não se veem`);
  const cf0 = cestoFloor(p, 0);
  const fora = cf0 + p.cesto.borda < K.y0 - 0.2 && pedras.every((c) => SEG[0][c.id].top < K.y0 - 0.2);
  check(fora, `${p.id}: com a ponte em cima, o cesto (a borda a ${(cf0 + p.cesto.borda).toFixed(2)}) e as pedras dele ficam abaixo da boca da caixa (${K.y0}): tudo à vista`);
  const rd = p.roda;
  check(K.y1 <= rd.y - rd.r - 0.08 + 1e-6 && cf1 + ALCA < rd.y - rd.r, `${p.id}: a caixa e a alça do cesto ficam embaixo da roda (a roda a ${rd.y}, o fundo dela a ${(rd.y - rd.r).toFixed(2)})`);
  check(rd.y + rd.r < 8.92 - 0.05, `${p.id}: a roda cabe embaixo da verga (o alto dela a ${(rd.y + rd.r).toFixed(2)}; a verga a 8,92)`);
  check(K.z0 - K.parede > p.z0 && K.z1 + K.parede < p.z1 && K.x0 - K.parede > p.laje.x1 + 0.3, `${p.id}: a caixa fica dentro do poço, longe da laje e da corrente dela (x ≥ ${(K.x0 - K.parede).toFixed(2)})`);
}

// ── o chão, por mecanismo (m = { X, Y, Z }, 1 = a ponte no fundo) ──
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
function cellOf(m, x, z) {
  if (x < X0 || x > X1 || z < Z0 || z > Z1) return { h: WALL, k: 'parede' };
  if (MURETA.some((r) => inR(r, x, z))) return { h: NI.mureta, k: 'mureta' };
  if (inR(NI.poco, x, z)) return { h: POCO, k: 'poco' };
  if (z >= SALA.E.z0) return { h: SALA.E.y, k: 'E' };
  for (const t of SALA.trechos) if (z >= t.z0 && z < t.z1) return { h: trechoH(t, z), k: t.id };
  for (const p of PON) {
    if (z < p.z0 || z >= p.z1) continue;
    if (x >= p.laje.x0 && x <= p.laje.x1) return { h: lajeTop(p, m[p.id]), k: `laje${p.id}` };
    return { h: POCO, k: 'poco' };
  }
  return { h: WALL, k: 'parede' };
}
const D = 0.1;
const NX = Math.round((X1 - X0) / D), NZ = Math.round((Z1 - Z0) / D);
const cx = (i) => X0 + D * (i + 0.5), cz = (j) => Z0 + D * (j + 0.5);
const idx = (i, j) => j * NX + i;
const toCell = (x, z) => { const i = Math.floor((x - X0) / D), j = Math.floor((z - Z0) / D); return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : idx(i, j); };
// o mundo de um mecanismo: a altura, o tipo, onde se fica de pé (o raio do jogador contra as paredes), e (com `saltos`) os voos de toda beirada
function buildWorld(m, saltos) {
  const N = NX * NZ;
  const h = new Float32Array(N), kind = new Array(N);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const c = cellOf(m, cx(i), cz(j)); h[idx(i, j)] = c.h; kind[idx(i, j)] = c.k; }
  const hAt = (x, z) => { const c = toCell(x, z); return c < 0 ? WALL : h[c]; };
  const muro = new Uint8Array(N);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const c = idx(i, j);
    if (h[c] >= WALL) { muro[c] = 1; continue; }
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const ii = i + di, jj = j + dj; if (ii >= 0 && jj >= 0 && ii < NX && jj < NZ && h[c] - h[idx(ii, jj)] > 0.3) muro[c] = 1; }
  }
  const stand = new Uint8Array(N);
  const rr = Math.round(PR / D);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const c = idx(i, j);
    if (h[c] >= WALL || kind[c] === 'mureta' || kind[c] === 'poco') continue;
    if (kind[c].startsWith('laje') && h[c] < byId[kind[c].slice(4)].nivel - 0.6) continue;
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
  const voos = new Set();
  if (saltos) {
    const RUN = 4.2 * 1.35;
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const c = idx(i, j);
      if (!stand[c]) continue;
      let beirada = false;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const ii = i + di, jj = j + dj; if (ii >= 0 && jj >= 0 && ii < NX && jj < NZ && h[idx(ii, jj)] - h[c] < -0.3) beirada = true; }
      if (!beirada) continue;
      for (let a = 0; a < 24; a++) for (const sp of [0.8, 2.5, 4.2, RUN]) {
        const vx = Math.cos((a * Math.PI) / 12) * sp, vz = Math.sin((a * Math.PI) / 12) * sp;
        let x = cx(i), z = cz(j), t = 0, land = -1;
        for (let s = 0; s < 80; s++) {
          t += 0.02;
          const nx = x + vx * 0.02, nz = z + vz * 0.02, feet = h[c] - 11 * t * t;
          const g = hAt(nx, nz);
          if (g > feet + 0.3) { land = toCell(x, z); break; }
          x = nx; z = nz;
          if (g >= feet) { land = toCell(x, z); break; }
        }
        if (land < 0) land = toCell(x, z);
        if (land < 0) continue;
        const kk = kind[land];
        const morto = kk === 'poco' || (kk.startsWith('laje') && h[land] < byId[kk.slice(4)].nivel - 0.6);
        if (morto) { voos.add(`${kind[c]}>poço`); continue; }
        if (stand[land] && Math.abs(h[land] - h[c]) > 0.05 && kk !== kind[c]) voos.add(`${kind[c]}>${kk}`);
        else if (stand[land] && kk !== kind[c]) voos.add(`${kind[c]}>${kk}`);
      }
    }
  }
  return { m, h, kind, stand, hAt, N, voos };
}
const ZONA = (k) => (k === 'E' || k === 'I1' || k === 'I2' || k === 'P' ? k : null);
const ZONAS = ['E', 'I1', 'I2', 'P'];

// ── as caixas do dado (as paradas e as que andam) ──
const STAT = [];
{
  const E0 = SALA.E.z0;
  STAT.push(box(X0, NI.x0, POCO, 0, E0, Z1), box(NI.x0, X1, POCO, 0, E0, NI.z0));
  for (const m of MURETA) STAT.push(box(m.x0, m.x1, POCO, NI.mureta, m.z0, m.z1));
  for (const t of SALA.trechos) {
    const n = Math.round((t.hi - t.lo) / SALA.degrau.alto);
    STAT.push(box(X0, X1, POCO, t.lo, t.z1 - t.pe, t.z1));
    for (let i = 1; i < n; i++) { const zb = t.z1 - t.pe - (i - 1) * SALA.degrau.piso; STAT.push(box(X0, X1, POCO, t.lo + i * SALA.degrau.alto, zb - SALA.degrau.piso, zb)); }
    STAT.push(box(X0, X1, POCO, t.hi, t.z0, t.z1 - t.pe - (n - 1) * SALA.degrau.piso));
  }
  for (const p of PON) {
    for (const [xa, xb] of [[X0, -1.45], [1.45, X1]]) STAT.push(box(xa, xb, p.nivel - 0.24, p.nivel, p.z1 - 0.06, p.z1), box(xa, xb, p.nivel - 0.24, p.nivel, p.z0, p.z0 + 0.06));
    if (p.roda) {
      const rd = p.roda;
      STAT.push(box(rd.x - rd.r - 0.08, rd.x + rd.r + 0.08, rd.y - rd.r - 0.08, TETO, rd.z - 0.3, rd.z + 0.32), box(rd.x - 0.34, rd.x + 0.34, rd.y - 0.32, rd.y + 0.32, rd.z + 0.25, rd.z + 0.34));
    }
    STAT.push(box(X0 - 0.1, X0 + 0.46, p.nivel + 1.3 - 0.26, p.nivel + 1.3 + 0.15, (p.z0 + p.z1) / 2 - 0.1, (p.z0 + p.z1) / 2 + 0.1));
  }
  for (const x of [-3.4, 4.9]) STAT.push(box(x - 0.1, x + 0.1, 2 - 3.3 - 0.26, 2 - 3.3 + 0.15, byId.Y.z1 - 0.01 - 0.46, byId.Y.z1 - 0.01 + 0.1));
}
const CAIXAS = [];
for (const p of PON) {
  const K = p.caixa;
  if (!K) continue;
  const t = K.parede;
  CAIXAS.push(box(K.x0 - t, K.x0, K.y0, K.y1, K.z0 - t, K.z1 + t), box(K.x1, K.x1 + t, K.y0, K.y1, K.z0 - t, K.z1 + t), box(K.x0, K.x1, K.y0, K.y1, K.z0 - t, K.z0), box(K.x0, K.x1, K.y0, K.y1, K.z1, K.z1 + t));
  // a tampa, com o furo da corrente (30 cm)
  const hx = p.roda.x + p.roda.r, hz = p.roda.z, H = 0.15;
  for (const [a0, a1, b0, b1] of [[K.x0, hx - H, K.z0, K.z1], [hx + H, K.x1, K.z0, K.z1], [hx - H, hx + H, K.z0, hz - H], [hx - H, hx + H, hz + H, K.z1]]) if (a1 > a0 + 0.01 && b1 > b0 + 0.01) CAIXAS.push(box(a0, a1, K.y1 - 0.1, K.y1, b0, b1));
}
STAT.push(...CAIXAS);
// as que andam, com o mecanismo m (todas as pedras penduradas); `semCesto` = sem as caixas do cesto pid (o alvo do posicionar)
function movingBoxes(m, semCesto) {
  const out = [];
  for (const p of PON) {
    const k = m[p.id];
    const ly = lajeTop(p, k), cy = cestoFloor(p, k);
    const C = p.cesto, CX = (C.x0 + C.x1) / 2, CZ = (C.z0 + C.z1) / 2, czp = (p.z0 + p.z1) / 2;
    out.push(box(p.laje.x0, p.laje.x1, ly - ESPv, ly, p.z0, p.z1));
    if (semCesto !== p.id) {
      out.push(box(C.x0, C.x1, cy - 0.07, cy, C.z0, C.z1));
      for (const [x0, x1, z0, z1] of [[C.x0, C.x1, C.z0, C.z0 + 0.08], [C.x0, C.x1, C.z1 - 0.08, C.z1], [C.x0, C.x0 + 0.08, C.z0, C.z1], [C.x1 - 0.08, C.x1, C.z0, C.z1]]) out.push(box(x0, x1, cy, cy + C.borda, z0, z1));
      C.fixas.forEach((w, i) => { const s = PS(w), fz = CZ + (i - (C.fixas.length - 1) / 2) * 0.5, fx = C.x0 + 0.1 + s / 2; out.push(box(fx - s / 2, fx + s / 2, cy, cy + s, fz - s / 2, fz + s / 2)); });
    }
    const top = p.roda ? p.roda.y : TETO;
    out.push(box(p.laje.x1 - 0.01, 1.45 + 0.06, ly - 0.33, top, czp - 0.08, czp + 0.08), box(CX - 0.05, CX + 0.05, cy + ALCA - 0.05, top, CZ - 0.05, CZ + 0.05));
    for (const c of CORDAS) {
      if (c.ponte !== p.id) continue;
      if (!c.pai) {
        const a0 = c.lado === 'laje' ? (c.x < (p.laje.x0 + p.laje.x1) / 2 ? p.laje.x0 : p.laje.x1) : c.x > CX ? C.x1 : C.x0;
        const lo = Math.min(a0, c.x), hi = Math.max(a0, c.x);
        if (c.lado === 'laje') {
          out.push(box(lo - 0.04, hi + 0.04, ly + MASTRO - 0.1, ly + MASTRO + 0.06, c.z - 0.06, c.z + 0.06));
          const xp = a0 + Math.sign(c.x - a0) * 0.07;
          out.push(box(xp - 0.06, xp + 0.06, ly - ESPv - 0.03, ly + MASTRO, c.z - 0.06, c.z + 0.06));
        } else out.push(box(lo - 0.04, hi + 0.04, cy - 0.1, cy + 0.1, c.z - 0.06, c.z + 0.06), box(lo - 0.03, hi + 0.03, cy - 0.1, cy + C.borda + 0.03, c.z - 0.05, c.z + 0.05));
      }
      const s = SEG[k][c.id];
      out.push(box(c.x - s.s / 2, c.x + s.s / 2, s.bot - s.s - 0.04, s.bot + 0.04, c.z - s.s / 2, c.z + s.s / 2));
    }
  }
  return out;
}
const d2box = (b, x, y, z) => (x - Math.min(b.x1, Math.max(b.x0, x))) ** 2 + (y - Math.min(b.y1, Math.max(b.y0, y))) ** 2 + (z - Math.min(b.z1, Math.max(b.z0, z))) ** 2;
function collide(b, P, V, e) {
  const cx0 = Math.min(b.x1, Math.max(b.x0, P[0])), cy0 = Math.min(b.y1, Math.max(b.y0, P[1])), cz0 = Math.min(b.z1, Math.max(b.z0, P[2]));
  let nx = P[0] - cx0, ny = P[1] - cy0, nz = P[2] - cz0;
  const dd = nx * nx + ny * ny + nz * nz;
  if (dd >= R * R) return false;
  let pen;
  if (dd > 1e-10) { const d = Math.sqrt(dd); nx /= d; ny /= d; nz /= d; pen = R - d; }
  else {
    const o = [[P[0] - b.x0, -1, 0, 0], [b.x1 - P[0], 1, 0, 0], [P[1] - b.y0, 0, -1, 0], [b.y1 - P[1], 0, 1, 0], [P[2] - b.z0, 0, 0, -1], [b.z1 - P[2], 0, 0, 1]].sort((u, v) => u[0] - v[0])[0];
    [, nx, ny, nz] = o;
    pen = o[0] + R;
  }
  P[0] += nx * pen; P[1] += ny * pen; P[2] += nz * pen;
  const vn = V[0] * nx + V[1] * ny + V[2] * nz;
  if (vn < 0) { V[0] -= (1 + e) * vn * nx; V[1] -= (1 + e) * vn * ny; V[2] -= (1 + e) * vn * nz; }
  return true;
}
// um segmento passa por dentro de uma caixa? (slab)
function segHits(b, ax, ay, az, bx, by, bz) {
  let t0 = 0, t1 = 1;
  const d = [bx - ax, by - ay, bz - az], o = [ax, ay, az], lo = [b.x0, b.y0, b.z0], hi = [b.x1, b.y1, b.z1];
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-12) { if (o[i] < lo[i] || o[i] > hi[i]) return false; continue; }
    let ta = (lo[i] - o[i]) / d[i], tb = (hi[i] - o[i]) / d[i];
    if (ta > tb) [ta, tb] = [tb, ta];
    t0 = Math.max(t0, ta); t1 = Math.min(t1, tb);
    if (t0 > t1) return false;
  }
  return t1 > 0.001 && t0 < 0.999;
}

// ── o dado de Fogo nas cordas: o MESMO arremesso do motor (a mão, o arco baixo da mira, a ajuda de mira, as caixas, a zona de queima; §133.2) ──
const FOGO = { speed: 8.5, g: 16, e: 0.5 };
const HIT = R + SALA.queima.folga;
// (como `ropeHit` da sala, §170: a zona de uma corda é ela e a pedra que ela segura; o raio cobre o lado da pedra; a corda do braço queima também
// pelo ferro de onde pende)
function naZona(c, k, x, y, z) {
  const s = SEG[k][c.id];
  const hi = c.pai ? s.top + 0.02 : ironTop(c, k) + R + 0.03;
  const raio = Math.max(HIT, R + s.s / 2 + 0.05);
  return Math.hypot(x - c.x, z - c.z) < raio && y > s.bot - s.s - 0.02 && y < hi;
}
function voaFogo(ex, ey, ez, tx, ty, tz, c, k, boxes, ajuda) {
  const dx = tx - ex, dy = ty - ey, dz = tz - ez, L = Math.hypot(dx, dy, dz);
  const fx = dx / L, fz = dz / L;
  const hl = Math.hypot(fx, fz) || 1;
  const rx = -fz / hl, rz = fx / hl;
  let hx = ex + 0.6 * (dx / L) + 0.3 * rx, hy = ey - 0.26, hz = ez + 0.6 * fz + 0.3 * rz;
  const hit = (x, y, z) => boxes.some((b) => d2box(b, x, y, z) < R * R);
  {
    let free = 0;
    for (let q = 1; q <= 12; q++) { const u = q / 12; if (hit(ex + (hx - ex) * u, ey + (hy - ey) * u, ez + (hz - ez) * u)) break; free = u; }
    if (free < 1) { hx = ex + (hx - ex) * free; hy = ey + (hy - ey) * free; hz = ez + (hz - ez) * free; }
  }
  const X = Math.hypot(tx - hx, tz - hz);
  if (X < 0.05) return false;
  const v2 = FOGO.speed ** 2, g = FOGO.g;
  const disc = v2 * v2 - g * (g * X * X + 2 * (ty - hy) * v2);
  if (disc < 0) return false;
  const th = Math.atan((v2 - Math.sqrt(disc)) / (g * X));
  const vh = FOGO.speed * Math.cos(th);
  const P = [hx, hy, hz], V = [((tx - hx) / X) * vh, FOGO.speed * Math.sin(th), ((tz - hz) / X) * vh];
  const apex = hy + Math.max(0, V[1]) ** 2 / (2 * g);
  const bx0 = Math.min(hx, tx) - 1.2, bx1 = Math.max(hx, tx) + 1.2, bz0 = Math.min(hz, tz) - 1.2, bz1 = Math.max(hz, tz) + 1.2, by0 = Math.min(hy, ty) - 2, by1 = apex + 0.5;
  const near = boxes.filter((b) => b.x1 > bx0 && b.x0 < bx1 && b.z1 > bz0 && b.z0 < bz1 && b.y1 > by0 && b.y0 < by1);
  const s = SEG[k][c.id];
  const dt = 1 / 120;
  // (a AJUDA DE MIRA do motor, frame.ts: uma vez por QUADRO, antes dos passos da física; `ajuda` = quadros por segundo, 0 = sem ajuda)
  const cada = ajuda ? Math.max(1, Math.round(120 / ajuda)) : 0;
  for (let i = 0; i < 360; i++) {
    if (cada && i % cada === 0) {
      const dtq = cada / 120;
      const nx = c.x - P[0], ny = Math.max(s.bot - s.s + 0.06, Math.min(s.bot - 0.06, P[1])) - P[1], nz = c.z - P[2];
      const nd = Math.hypot(nx, ny, nz);
      if (nd < 0.5 && nd > 0.02 && nx * V[0] + ny * V[1] + nz * V[2] > 0) {
        const sp = Math.max(5, Math.hypot(V[0], V[1], V[2])) / nd, kk = 1 - Math.exp(-dtq * 14);
        V[0] += (nx * sp - V[0]) * kk; V[1] += (ny * sp - V[1]) * kk; V[2] += (nz * sp - V[2]) * kk;
      }
    }
    V[1] -= g * dt;
    P[0] += V[0] * dt; P[1] += V[1] * dt; P[2] += V[2] * dt;
    if (P[1] < POCO + R) return false;
    if (naZona(c, k, P[0], P[1], P[2])) return true;
    if (P[0] < X0 + R || P[0] > X1 - R || P[2] < Z0 + R || P[2] > Z1 - R || P[1] > TETO - R) return false;
    for (const b of near) collide(b, P, V, FOGO.e);
    if (Math.hypot(V[0], V[1], V[2]) < 0.45) return false;
  }
  return false;
}
// a mira de Fogo (fireAim da sala): o olho aponta um ponto da corda e o arco vai até ele; e a mira só pega a corda se o raio do olho chega nela
// sem passar por uma caixa (a mira do motor é um raio na cena: atrás da pedra da caixa não há corda para mirar)
function fogoAlcanca(ex, ey, ez, c, k, boxes, ajuda = 60) {
  const s = SEG[k][c.id];
  const Xh = Math.hypot(c.x - ex, c.z - ez);
  if (Xh < 0.3 || Xh > 12) return false;
  // (a mira pega a corda ou a pedra dela, e o arco vai sempre ao MEIO DA PEDRA que a corda segura: fireAim da sala)
  const ty = s.bot - s.s / 2;
  if (CAIXAS.some((b) => segHits(b, ex, ey, ez, c.x, ty, c.z))) return false;
  if (voaFogo(ex, ey, ez, c.x, ty, c.z, c, k, boxes, ajuda)) return true;
  return false;
}

// ── o posicionar (o motor: um raio do olho, até 3,2 m, que bate primeiro na caixa de mira do cesto ou no alto da laje) ──
const aimBox = (p, k) => { const C = p.cesto, cy = cestoFloor(p, k); return box(C.x0 - 0.06, C.x1 + 0.06, cy - 0.04, cy + C.borda + 0.06, C.z0 - 0.06, C.z1 + 0.06); };
function podePosicionar(ex, ey, ez, alvo, blockers) {
  const pts = [];
  for (let u = 0.1; u < 1; u += 0.2) for (let v = 0.1; v < 1; v += 0.2) {
    const x = alvo.x0 + (alvo.x1 - alvo.x0) * u, z = alvo.z0 + (alvo.z1 - alvo.z0) * v;
    pts.push([x, alvo.y1, z], [x, alvo.y0, z]);
    pts.push([alvo.x0, alvo.y0 + (alvo.y1 - alvo.y0) * v, z], [alvo.x1, alvo.y0 + (alvo.y1 - alvo.y0) * v, z], [x, alvo.y0 + (alvo.y1 - alvo.y0) * v, alvo.z0], [x, alvo.y0 + (alvo.y1 - alvo.y0) * v, alvo.z1]);
  }
  for (const [x, y, z] of pts) {
    if (Math.hypot(x - ex, y - ey, z - ez) > PLACE_RANGE) continue;
    if (blockers.some((b) => segHits(b, ex, ey, ez, x, y, z))) continue;
    return true;
  }
  return false;
}

console.log('── o alcance real: o Fogo nas quinze cordas, o dado nos cestos, nas lajes e na placa ──');
const MD = { X: 1, Y: 1, Z: 1 }, MU = { X: 0, Y: 0, Z: 0 };
const W_D = buildWorld(MD, true), W_U = buildWorld(MU, true);
// as células de cada zona (de pé, com as pontes no fundo: as ilhas e a entrada), de 20 em 20 cm
const CELLS = { E: [], I1: [], I2: [], P: [] };
for (let j = 0; j < NZ; j += 2) for (let i = 0; i < NX; i += 2) { const c = idx(i, j); const z = ZONA(W_D.kind[c]); if (z && W_D.stand[c]) CELLS[z].push(c); }
const eyeOf = (c) => [cx(c % NX), W_D.h[c] + EYE, cz(Math.floor(c / NX))];
// FIRE[k][corda][zona] = nº de células de onde se queima (k = a ponte da corda em cima, 0, ou no fundo, 1), com a ajuda de mira a 60 quadros;
// SEM[k][corda][zona] = o mesmo sem a ajuda nenhuma (um aparelho lento: a ajuda quase não age)
const FIRE = [{}, {}], SEM = [{}, {}];
for (const k of [0, 1]) {
  const m = { X: k, Y: k, Z: k };
  const boxes = [...STAT, ...movingBoxes(m)];
  for (const c of CORDAS) {
    FIRE[k][c.id] = {};
    SEM[k][c.id] = {};
    for (const z of ZONAS) {
      let n = 0, n0 = 0;
      for (const cell of CELLS[z]) {
        const [ex, ey, ez] = eyeOf(cell);
        if (fogoAlcanca(ex, ey, ez, c, k, boxes)) { n++; if (SOL.includes(c.id) && fogoAlcanca(ex, ey, ez, c, k, boxes, 0)) n0++; }
      }
      FIRE[k][c.id][z] = n;
      SEM[k][c.id][z] = n0;
    }
  }
}
// PLACE[alvo][k][zona] = nº de células de onde se posiciona o dado
const PLACE = {};
for (const p of PON) for (const lado of ['cesto', 'laje']) {
  const nome = `${lado}${p.id}`;
  PLACE[nome] = [{}, {}];
  for (const k of [0, 1]) {
    const m = { X: k, Y: k, Z: k };
    const blockers = [...STAT, ...movingBoxes(m, lado === 'cesto' ? p.id : null)].filter((b) => !(lado === 'laje' && b.y1 === lajeTop(p, k) && b.x0 === p.laje.x0));
    const alvo = lado === 'cesto' ? aimBox(p, k) : box(p.laje.x0, p.laje.x1, lajeTop(p, k) - 0.01, lajeTop(p, k), p.z0, p.z1);
    for (const z of ZONAS) {
      let n = 0;
      for (const cell of CELLS[z]) { const [ex, ey, ez] = eyeOf(cell); if (ey > alvo.y0 - 2.5 && podePosicionar(ex, ey, ez, alvo, blockers)) n++; }
      PLACE[nome][k][z] = n;
    }
  }
}
PLACE.placa = [{}, {}];
for (const k of [0, 1]) for (const z of ZONAS) { let n = 0; for (const cell of CELLS[z]) { const [ex, ey, ez] = eyeOf(cell); if (podePosicionar(ex, ey, ez, box(PL.x - PL.half, PL.x + PL.half, PORTA_Y, PORTA_Y + 0.07, PL.z - PL.half, PL.z + PL.half), STAT)) n++; } PLACE.placa[k][z] = n; }
const zs = (o) => ZONAS.filter((z) => o[z] > 0);
const lst = (o) => ZONAS.filter((z) => o[z] > 0).map((z) => `${z} ${o[z]}`).join(', ') || 'nenhum lugar';
for (const c of CORDAS) console.log(`  ${c.id} (${c.ponte}, ${c.lado}, ${NOMEP(c.peso)}${c.pai ? `, pende de ${c.pai}` : ', no braço'}): ponte em cima: ${lst(FIRE[0][c.id])} · no fundo: ${lst(FIRE[1][c.id])}`);
for (const n of Object.keys(PLACE)) console.log(`  o dado → ${n}: ponte em cima: ${lst(PLACE[n][0])} · no fundo: ${lst(PLACE[n][1])}`);
{
  const cesX = CORDAS.filter((c) => c.lado === 'cesto' && byId[c.ponte].caixa);
  check(cesX.every((c) => zs(FIRE[1][c.id]).length === 0), 'com a ponte no fundo, nenhuma corda do cesto da X nem da Y se queima de lugar nenhum (estão dentro da caixa)');
  check(zs(PLACE.cestoX[1]).length === 0 && zs(PLACE.cestoY[1]).length === 0, 'com a ponte no fundo, o dado não se posiciona no cesto da X nem no da Y (a mira bate na caixa, ou fica a mais de 3,2 m)');
  // o arremesso de Peso: o mais alto que o dado chega, arremessado de cada lugar (o centro sobe no máximo (6,5 + 0,65)²/60 acima da mão)
  const topo = (z) => Math.max(...CELLS[z].map((c) => W_D.h[c])) + EYE - HAND_DY + (6.5 + 0.65) ** 2 / 60 + R;
  const KX = byId.X.caixa, KY = byId.Y.caixa;
  check(cestoFloor(byId.X, 1) > topo('E') && cestoFloor(byId.Y, 1) > topo('I1') && 0.3 < 2 * R, `e nem arremessado: o alto do dado chega a ${topo('E').toFixed(2)} da entrada e ${topo('I1').toFixed(2)} da ilha 1 (os cestos, com a ponte no fundo, estão a ${cestoFloor(byId.X, 1)} e ${cestoFloor(byId.Y, 1)}); por cima, a caixa tem tampa (o furo da corrente tem 30 cm, o dado 44)`);
  // a linha de vista: de nenhum lugar de pé se vê uma pedra do cesto da X ou da Y com a ponte no fundo
  let visto = 0;
  for (const z of ZONAS) for (const cell of CELLS[z]) {
    const [ex, ey, ez] = eyeOf(cell);
    for (const c of cesX) { const s = SEG[1][c.id]; for (const yy of [s.top, s.bot, s.bot - s.s / 2]) if (!CAIXAS.some((b) => segHits(b, ex, ey, ez, c.x, yy, c.z)) && !STAT.filter((b) => !CAIXAS.includes(b)).some((b) => segHits(b, ex, ey, ez, c.x, yy, c.z))) visto++; }
  }
  check(visto === 0, `e não se veem: nenhuma linha de vista de um lugar de pé até uma corda ou pedra deles (${visto})`);
  const need = [['xa2', 1, 'E'], ['xc3', 0, null], ['ya2', 1, 'I1'], ['yc1', 0, null], ['zd2', 1, 'I2'], ['ze1', 1, 'I2']];
  // (erro de execução não vira erro de ideia: cada corda da solução se queima de uma faixa larga, pelo menos 100 células de 20 cm, 4 m²)
  for (const [id, k, z] of need) {
    const n = z ? FIRE[k][id][z] : Math.max(...ZONAS.map((q) => FIRE[k][id][q]));
    const n0 = z ? SEM[k][id][z] : Math.max(...ZONAS.map((q) => SEM[k][id][q]));
    check(n >= 100 && n0 >= 25, `${id} se queima ${k ? 'com a ponte no fundo' : 'com a ponte em cima'}${z ? ` da zona ${z}` : ''} de ${n} células (${(n * 0.04).toFixed(1)} m², com a ajuda de mira a 60 quadros), ${n0} sem ajuda nenhuma: ${lst(FIRE[k][id])}`);
  }
  check(zs(FIRE[1].zd1).every((z) => z === 'I2' || z === 'P') && CORDAS.filter((c) => c.ponte === 'Z').every((c) => !FIRE[1][c.id].E && !FIRE[1][c.id].I1), 'as cordas da Z (no fundo) não se queimam da entrada nem da ilha 1 (a ilha 2 tapa): é preciso chegar à ilha 2');
  check(zs(PLACE.cestoZ[1]).join() === 'E' && zs(PLACE.cestoZ[0]).every((z) => z === 'E'), `o cesto Z (no nicho) só se alcança da ENTRADA: ${lst(PLACE.cestoZ[1])}`);
  check(zs(PLACE.placa[0]).join() === 'P', `a placa só se alcança do patamar: ${lst(PLACE.placa[0])}`);
}
console.log('── os caminhos do jogador ──');
{
  const voos = new Set([...W_D.voos, ...W_U.voos]);
  const ruins = [...voos].filter((v) => { const [a, b] = v.split('>'); return b !== 'poço' && a !== b && !a.startsWith('laje') && !b.startsWith('laje'); });
  check(ruins.length === 0, `nenhum poço se atravessa caindo ou correndo (os dois lados de cada poço ficam na mesma altura): ${ruins.join(', ') || 'só quedas no poço e passos pelas lajes'}`);
}

// ═════════════════════════════ O PLANO (as zonas: o que se faz de onde) ═════════════════════════════
// estado: as três pontes (1 no fundo), o corte de cada cadeia, onde está o dado, em que zona está o jogador
const DIE = ['mao', 'cestoX', 'cestoY', 'cestoZ', 'lajeX', 'lajeY', 'lajeZ'];
const NC = CHAINS.length;
const RAD = CHAINS.map((ch) => ch.m.length + 1);
const NCUT = RAD.reduce((a, b) => a * b, 1);
const encCuts = (c) => c.reduce((a, v, i) => a * RAD[i] + v, 0);
const decCuts = (n) => { const c = new Array(NC); for (let i = NC - 1; i >= 0; i--) { c[i] = n % RAD[i]; n = Math.floor(n / RAD[i]); } return c; };
const NS = 8 * NCUT * DIE.length * 4;
const enc = (k, cut, d, z) => ((k * NCUT + cut) * DIE.length + d) * 4 + z;
const dec = (s) => { const z = s % 4; s = (s - z) / 4; const d = s % DIE.length; s = (s - d) / DIE.length; const cut = s % NCUT; const k = (s - cut) / NCUT; return { k, cut, d, z }; };
const kOf = (k, i) => (k >> i) & 1; // i: 0 X, 1 Y, 2 Z
const igual = (cuts) => PON.every((p) => { const [L, C] = massas(p, cuts); return L === C; });
// a física: com o dado onde está, cada ponte vai para o lado mais pesado; IGUAL, fica
function assenta(k, cuts, d) {
  let nk = 0;
  PON.forEach((p, i) => {
    let [L, C] = massas(p, cuts);
    if (DIE[d] === `cesto${p.id}`) C += DADO;
    if (DIE[d] === `laje${p.id}`) L += DADO;
    const ki = C > L ? 0 : L > C ? 1 : kOf(k, i);
    nk |= ki << i;
  });
  return nk;
}
const ZI = { E: 0, I1: 1, I2: 2, P: 3 };
const PONTE_ENTRE = [0, 1, 2]; // de E→I1 a X, I1→I2 a Y, I2→P a Z
const CUSTO = { andar: [8, 10, 10], queimar: 6, posicionar: 4, recolher: 2, placa: 4, recusa: 9, cair: 7 };
const S0 = enc(assenta(7, CHAINS.map(() => 0), 0), 0, 0, 0);
// as ações de um estado: [destino, rótulo, custo, tipo] (tipo: 'dado' conta como ação com o dado; 'andar'; 'reset' = cair ou recusa; 'certo')
function acoes(s, op = {}) {
  const { k, cut, d, z } = dec(s);
  const cuts = decCuts(cut);
  const out = [];
  const Z = ZONAS[z];
  // andar para a zona vizinha, se a ponte entre as duas está em cima
  if (z < 3 && !kOf(k, PONTE_ENTRE[z])) out.push([enc(k, cut, d, z + 1), `andar ${Z}→${ZONAS[z + 1]}`, CUSTO.andar[z], 'andar']);
  if (z > 0 && !kOf(k, PONTE_ENTRE[z - 1]) && !op.semVolta) out.push([enc(k, cut, d, z - 1), `andar ${Z}→${ZONAS[z - 1]}`, CUSTO.andar[z - 1], 'andar']);
  if (!op.semQueda) out.push([S0, 'cair no poço', CUSTO.cair, 'reset']);
  if (d !== 0) {
    out.push([enc(assenta(k, cuts, 0), cut, 0, z), `recolher (de ${Z})`, CUSTO.recolher, 'dado']);
    return out;
  }
  // queimar: a corda ainda pendurada, ao alcance daqui, com a ponte dela parada onde está
  CHAINS.forEach((ch, i) => {
    const pi = IDS.indexOf(ch.ponte);
    const kp = kOf(k, pi);
    ch.m.forEach((c, j) => {
      if (cuts[i] && j + 1 >= cuts[i]) return; // (já caiu)
      const reach = op.reach ? op.reach(c, kp, Z) : FIRE[kp][c.id][Z] > 0;
      if (!reach) return;
      const nc = cuts.slice();
      nc[i] = j + 1;
      if (op.veta && op.veta(nc)) return;
      out.push([enc(assenta(k, nc, 0), encCuts(nc), 0, z), `queimar ${c.id} (de ${Z})`, CUSTO.queimar, 'dado']);
    });
  });
  // o dado num cesto ou numa laje
  for (let di = 1; di < DIE.length; di++) {
    const alvo = DIE[di];
    const pi = IDS.indexOf(alvo.slice(-1));
    const kp = kOf(k, pi);
    const reach = op.place ? op.place(alvo, kp, Z) : PLACE[alvo][kp][Z] > 0;
    if (!reach) continue;
    out.push([enc(assenta(k, cuts, di), cut, di, z), `dado → ${alvo} (de ${Z})`, CUSTO.posicionar, 'dado']);
  }
  // a placa (o julgamento)
  if (Z === 'P') {
    const ok = op.juiz ? op.juiz(cuts) : igual(cuts);
    out.push(ok ? [-1, 'dado → placa: a Casa aceita', CUSTO.placa, 'certo'] : [S0, 'dado → placa: a Casa recusa', CUSTO.placa + CUSTO.recusa, 'reset']);
  }
  return out;
}
function explora(op = {}) {
  const seen = new Uint8Array(NS);
  const q = [S0];
  seen[S0] = 1;
  let goal = false, n = 0;
  const naPlaca = new Set();
  const aceitos = new Set();
  while (q.length) {
    const s = q.pop();
    n++;
    for (const [t, lab, , tipo] of acoes(s, op)) {
      if (tipo === 'certo') { goal = true; aceitos.add(dec(s).cut); continue; }
      if (lab.startsWith('dado → placa')) naPlaca.add(dec(s).cut);
      if (!seen[t]) { seen[t] = 1; q.push(t); }
    }
  }
  return { goal, n, seen, naPlaca, aceitos };
}
// o caminho mais curto (em ações com o dado; andar não conta) e o mais rápido (em segundos)
function maisCurto(op = {}, peso = (c, tipo) => (tipo === 'dado' || tipo === 'certo' ? 1 : 0)) {
  const dist = new Float64Array(NS).fill(Infinity), prev = new Int32Array(NS).fill(-1), plab = new Array(NS);
  dist[S0] = 0;
  // Dijkstra simples com fila de baldes (os pesos são pequenos e inteiros ou meio-inteiros)
  const heap = [[0, S0]];
  const push = (d, s) => { heap.push([d, s]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0]; const last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  let best = Infinity, bestS = -1;
  while (heap.length) {
    const [ds, s] = pop();
    if (ds > dist[s]) continue;
    if (ds >= best) break;
    for (const [t, lab, c, tipo] of acoes(s, op)) {
      if (tipo === 'reset') continue;
      const w = peso(c, tipo);
      if (tipo === 'certo') { if (ds + w < best) { best = ds + w; bestS = s; plab[-1] = lab; } continue; }
      if (ds + w < dist[t]) { dist[t] = ds + w; prev[t] = s; plab[t] = lab; push(ds + w, t); }
    }
  }
  if (bestS < 0) return null;
  const path = ['dado → placa: a Casa aceita'];
  for (let s = bestS; s !== S0; s = prev[s]) path.unshift(plab[s]);
  return { best, path };
}

console.log('── a solução ──');
const EX = explora();
check(EX.goal, `há saída (${EX.n} estados alcançáveis)`);
check(EX.aceitos.size === 1 && [...EX.aceitos][0] === encCuts(solCuts), `uma saída só, pelo que se queima: toda placa aceita tem as mesmas seis cordas queimadas (${SOL.join(', ')})`);
const CURTO = maisCurto();
const RAPIDO = maisCurto({}, (c, tipo) => c);
check(!!CURTO, `o caminho de quem pensa: ${CURTO ? CURTO.best : '?'} ações com o dado (andar não conta); o mais rápido, ~${RAPIDO ? Math.round(RAPIDO.best) : '?'} s`);
if (RAPIDO) console.log(`  ${RAPIDO.path.filter((l) => !l.startsWith('andar') || true).join(' · ')}`);
{
  const p = RAPIDO.path;
  const iZ = p.findIndex((l) => /dado → cestoZ \(de E\)/.test(l));
  const iZd = p.findIndex((l) => /queimar zd2 \(de I2\)/.test(l)), iZe = p.findIndex((l) => /queimar ze1 \(de I2\)/.test(l));
  check(iZ > iZd && iZ > iZe && iZd >= 0, 'a VOLTA: as cordas da Z se queimam da ilha 2, e só DEPOIS o dado no cesto Z, da entrada');
  const iXa = p.findIndex((l) => /queimar xa2/.test(l)), iXc = p.findIndex((l) => /queimar xc3/.test(l));
  const iYa = p.findIndex((l) => /queimar ya2/.test(l)), iYc = p.findIndex((l) => /queimar yc1/.test(l));
  check(iXa < iXc && iYa < iYc, 'passar do ponto e depois acertar: a laje da X antes do cesto da X, a laje da Y antes do cesto da Y');
  check(!p.some((l) => /dado → cesto[XY]/.test(l)), 'o dado não ergue a X nem a Y (ficam no alto, na caixa, enquanto elas estão no fundo): só o Fogo as ergue');
}
// toda saída (não só a mais curta): o dado no cesto Z da entrada, depois das cordas da Z; e as cordas do cesto X/Y queimadas com a ponte em cima
{
  const F = explora({ semVolta: true });
  check(!F.goal, 'para a frente, sem voltar (o hábito do Contrapeso): sem saída (a Z só sobe com o dado no cesto dela, na entrada, e as cordas dela só se queimam da ilha 2)');
  const semZ = explora({ place: (alvo, kp, Z) => (alvo === 'cestoZ' ? false : PLACE[alvo][kp][Z] > 0) });
  check(!semZ.goal, 'sem o dado no cesto Z, sem saída: o Peso é parte da dedução (não só o «enviar» da placa)');
}
// as salas sem saída: estados de onde a placa aceita não se alcança sem cair num poço (o escuro repõe tudo) ou sem a recusa
{
  const rev = new Map();
  const goodS = [];
  for (let s = 0; s < NS; s++) {
    if (!EX.seen[s]) continue;
    for (const [t, , , tipo] of acoes(s)) {
      if (tipo === 'certo') { goodS.push(s); continue; }
      if (tipo === 'reset') continue;
      if (!rev.has(t)) rev.set(t, []);
      rev.get(t).push(s);
    }
  }
  const vivo = new Uint8Array(NS);
  const q = [...goodS];
  for (const s of q) vivo[s] = 1;
  while (q.length) { const s = q.pop(); for (const u of rev.get(s) || []) if (!vivo[u]) { vivo[u] = 1; q.push(u); } }
  let tot = 0, mortos = 0;
  for (let s = 0; s < NS; s++) if (EX.seen[s]) { tot++; if (!vivo[s]) mortos++; }
  check(mortos > 0.8 * tot, `queimar errado mata a sala: ${mortos} de ${tot} estados alcançáveis não têm saída sem cair num poço (o escuro repõe tudo) ou sem a recusa`);
  // cada corda fora da solução, queimada, mata a sala (em todos os estados em que ela caiu); as que pendem embaixo de uma corda da solução caem
  // com ela de qualquer jeito (queimá-las antes não muda nada)
  const embaixoDaSol = (c) => { const i = CHAINS.findIndex((ch) => ch.m.includes(c)); return solCuts[i] > 0 && CHAINS[i].m.indexOf(c) + 1 > solCuts[i]; };
  const fora = CORDAS.filter((c) => !SOL.includes(c.id) && !embaixoDaSol(c));
  console.log(`  (as que pendem embaixo de uma corda da solução, e caem com ela: ${CORDAS.filter(embaixoDaSol).map((c) => c.id).join(', ')})`);
  const mata = fora.filter((c) => {
    const i = CHAINS.findIndex((ch) => ch.m.includes(c));
    const j = CHAINS[i].m.indexOf(c) + 1;
    for (let s = 0; s < NS; s++) { if (!EX.seen[s] || !vivo[s]) continue; const cuts = decCuts(dec(s).cut); if (cuts[i] && cuts[i] <= j && cuts[i] !== solCuts[i]) return false; }
    return true;
  });
  check(mata.length === fora.length, `toda corda fora da solução, queimada, mata a sala: ${mata.map((c) => c.id).join(', ')}`);
  const VIVO = vivo;
  globalThis.__VIVO = VIVO;
}

console.log('── os hábitos e as leituras erradas ──');
{
  // «em cima basta» (não lê a lei): a Casa aceitaria toda ponte que se atravessa
  const cross = EX.naPlaca;
  check(cross.size >= 30, `«a ponte em cima é a ponte certa» (o hábito do Contrapeso e da 1ª versão): ${cross.size} jeitos de queimar deixam chegar à placa com as três atravessadas; um só é IGUAL TODOS`);
  // «IGUAL primeiro, depois o dado» (s3, a 1ª versão): na X e na Y o contrapeso está na caixa
  // (o modelo: ele nunca deixa a X ou a Y mais leve do lado da laje que do cesto: passar do ponto, para ele, é errar)
  const passa = (nc) => PON.filter((q) => q.caixa).some((q) => { const [L, C] = massas(q, nc); return C > L; });
  const igualPrimeiro = explora({ veta: passa });
  check(!igualPrimeiro.goal, '«deixar IGUAL embaixo e erguer com o dado» (o jeito da s3): na X e na Y não fecha (o contrapeso está na caixa, longe do dado e do Fogo); a ponte só sobe passando do ponto');
  // «queimar tudo» (as cordas de cima): não
  const tudo = CHAINS.map(() => 1);
  check(!igual(tudo), '«queimar tudo» (todas as cordas de cima) não deixa IGUAL TODOS');
  // a medida que mata: o dado na laje de uma ponte IGUAL em cima a leva ao fundo e, recolhido, ela fica lá (IGUAL fica onde está), com o cesto na caixa
  const kq = assenta(0, solCuts, DIE.indexOf('lajeX'));
  check(kOf(kq, 0) === 1 && kOf(assenta(kq, solCuts, 0), 0) === 1, 'medir a X pondo o dado na laje dela (quando ela já está IGUAL) a leva ao fundo para sempre: o teste mata a sala (a resposta tem de vir da conta)');
}

console.log('── as pistas são necessárias (cada peça muda a sala) ──');
{
  // sem as caixas: o dado ergueria a X e a Y como na s3 (IGUAL embaixo e o dado), e passar do ponto deixaria de ser preciso
  const semCaixa = (c, kp, Z) => (byId[c.ponte].caixa && c.lado === 'cesto' ? FIRE[0][c.id][Z] > 0 || (Z === (c.ponte === 'X' ? 'E' : 'I1')) : FIRE[kp][c.id][Z] > 0);
  const semCaixaP = (alvo, kp, Z) => ((alvo === 'cestoX' && Z === 'E') || (alvo === 'cestoY' && Z === 'I1') ? true : PLACE[alvo][kp][Z] > 0);
  const passa = (nc) => PON.filter((q) => q.caixa).some((q) => { const [L, C] = massas(q, nc); return C > L; });
  const sc = explora({ reach: semCaixa, place: semCaixaP, veta: passa });
  check(sc.goal, 'sem as caixas, a sala sairia sem nunca passar do ponto (IGUAL embaixo e o dado, o jeito da s3): a caixa é o que obriga a passar do ponto e acertar');
  // sem a lei (a Casa só pediria que tudo estivesse atravessado): muitas respostas
  const semLei = explora({ juiz: () => true });
  check(semLei.aceitos.size > 30, `sem «IGUAL TODOS» (só «em cima»), a Casa aceitaria ${semLei.aceitos.size} jeitos: a lei é o que faz a resposta ser uma`);
  // sem as cadeias (cordas independentes): já medido acima (vários IGUAL por ponte)
  check(true, 'sem as cadeias (cada corda segurando só a sua pedra), cada ponte teria vários jeitos de IGUAL (acima): a cadeia é necessária');
  // o cesto da Z com uma corda que se queimasse da entrada: a Z se acertaria do outro lado (passar do ponto e acertar) e o dado sobraria
  check(byId.Z.cesto.fixas.length > 0 && !CORDAS.some((c) => c.ponte === 'Z' && c.lado === 'cesto'), 'o cesto Z não tem corda: a Z não se acerta do outro lado, e é o dado que a ergue (a VOLTA)');
}

console.log('── a leitura ──');
{
  const PX = (tam, dist) => ((tam / dist) * (180 / Math.PI) * 200) / 66;
  const L = SALA.lei;
  const dI2 = Math.hypot(L.x - 0, L.y - (4 + EYE), Z0 - (-15.6));
  const dP = Math.hypot(L.x - 1.5, L.y - (6 + EYE), Z0 - (-20.5));
  check(PX(L.size, dI2) >= 8 && PX(L.size, dP) >= 8, `a lei «IGUAL TODOS CONFIRMADO» (glifos de ${L.size} m, na parede do fundo) se lê do alto da ilha 2 (${PX(L.size, dI2).toFixed(1)} px no celular, a ${dI2.toFixed(1)} m) e do patamar (${PX(L.size, dP).toFixed(1)} px)`);
  check(Math.hypot(L.x + 1.65 * L.size - -2.6, L.y - 7.9) > 1.6 && Math.abs(L.x) - 1.65 * L.size * 1.5 > 1.2, 'a lei fica a mais de 1,6 m da tocha da parede do fundo e fora do arco da porta');
  const pxPedra = PX(PS(1), Math.hypot(4.8 - 3.9, (1.6) - (0.34 - 0.5), -3.0 - (-1.3)));
  check(pxPedra >= 8, `a PEQUENA do cesto X, com a ponte em cima, vista da beira da entrada: ${pxPedra.toFixed(1)} px no celular`);
}

console.log('── testar sem pensar (L1) ──');
{
  const cRun = RAPIDO.best + CUSTO.recusa; // (uma montagem inteira e a recusa)
  const nCross = EX.naPlaca.size;
  const tIdeal = ((nCross + 1) / 2) * cRun;
  const tPensar = 15 * 60;
  console.log(`  uma montagem inteira (o caminho mais rápido, com a volta) e a recusa: ~${Math.round(cRun)} s`);
  console.log(`  ao acaso: 1 em ${NTOT} cortes; ~${((NTOT / 2) * cRun / 3600).toFixed(0)} h chutando cortes (e cada um custa a montagem inteira)`);
  console.log(`  o testador que sabe a física e não lê a lei (atravessa e pede à Casa; só ouve «não»): ${nCross} jeitos de chegar à placa, ~${(tIdeal / 3600).toFixed(1)} h na média`);
  check(tIdeal >= 5 * tPensar, `testar à força custa ${(tIdeal / tPensar).toFixed(1)} vezes o pensar (~15 min)`);
  // o andarilho cego (o da régua para salas de espaço): uma ação qualquer por vez, sem pular no poço de propósito (numa sala morta, depois de oito
  // ações, pula); o escuro repõe
  let seed = 11;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const CAP = 20000;
  const tempos = [];
  for (let r = 0; r < 300; r++) {
    let s = S0, n = 0, t = 0, morto = 0, ok = false;
    while (n < CAP) {
      const as = acoes(s).filter((a) => a[1] !== 'cair no poço');
      if (!globalThis.__VIVO[s] && ++morto > 8) { s = S0; t += CUSTO.cair; morto = 0; n++; continue; }
      const a = as[Math.floor(rnd() * as.length)];
      t += a[2]; n++;
      if (a[3] === 'certo') { ok = true; break; }
      if (a[0] !== s) morto = globalThis.__VIVO[a[0]] ? 0 : morto;
      s = a[0];
    }
    tempos.push(ok ? t : Infinity);
  }
  tempos.sort((a, b) => a - b);
  const med = tempos[tempos.length >> 1];
  const ok = tempos.filter((t) => t < Infinity).length;
  console.log(`  o andarilho cego: ${ok} de 300 saem em ${CAP} ações; mediana ${med === Infinity ? `mais de ${CAP} ações` : `~${(med / 3600).toFixed(1)} h`}`);
  check(med === Infinity || med >= 5 * tPensar, 'o andarilho cego custa mais de cinco vezes o pensar');
  // quem pensa pela metade
  const porPonte = (pid) => {
    const p = byId[pid];
    // os cortes da ponte que a deixam atravessável (para a X e a Y: passa do ponto e o acerto a mantém em cima; para a Z: o dado a ergue)
    return combosPonte(pid).filter((c) => { const [L, C] = massas(p, c); if (p.caixa) { const lajeOnly = c.map((v, i) => (CHAINS[i].lado === 'laje' ? v : 0)); return C0(p) > massas(p, lajeOnly)[0] && C >= L; } return C + DADO > L; }).length;
  };
  const nx = porPonte('X'), ny = porPonte('Y'), nz = porPonte('Z');
  const tMede = ((nx + 1) / 2) * 60 + ((ny + 1) / 2) * 110 + ((nz + 1) / 2) * 200;
  console.log(`  quem lê a lei e não conta, mas MEDE cada ponte (o dado na laje, que mata a X e a Y quando elas estão certas, e o recomeço): ${nx} · ${ny} · ${nz} candidatos por ponte, ~${Math.round(tMede / 60)} min (o elo mais fraco; ele já entendeu tudo menos a conta)`);
  console.log(`  quem lê as cadeias como cordas soltas: ${IDS.map((id) => indep(id)).join(' · ')} jeitos de IGUAL por ponte, e muitos pedem queimar uma corda que já caiu: não decide`);
  console.log('  quem acha que «em cima basta»: a 1ª placa é recusada; com a lei lida, volta à conta (os ${nCross} de antes)'.replace('${nCross}', String(nCross)));
  console.log('  quem tenta «IGUAL embaixo e o dado» na X: o contrapeso está na caixa, o dado não chega; preso até passar do ponto');
}
console.log(`  (o Fogo de 20 em 20 cm, o posicionar de 20 em 20 cm; ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
console.log(fail ? '\nFALHOU' : '\nOK: As Pontes Levadiças: passar do ponto e acertar (X e Y, o contrapeso na caixa), IGUAL embaixo e o dado na volta (Z), e a Casa só aceita IGUAL TODOS.');
process.exit(fail ? 1 : 0);
