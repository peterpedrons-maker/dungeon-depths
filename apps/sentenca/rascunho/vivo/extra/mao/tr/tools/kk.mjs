// O PANO DO ESCRIVÃO NÃO ATRAVESSA NADA (22/12, pedido do Pedro; DIRECAO_DE_ARTE.md §10.1). Sem navegador: monta o `src/scene/scribeRig.ts` de
// verdade no Node, passa por ele todos os movimentos que as cenas pedem, a 30, 60 e 144 quadros por segundo, e, na malha final (a que vai para a
// tela), mede em cada instante:
//   · cada camada através da outra (a túnica no casaco, o casaco na estola, a capa, a gola, o capuz, as mangas), o sapato e a mão no pano;
//   · o pano através do chão, do banco, das pernas (que não são desenhadas, mas existem por baixo), do dado na mão e da chave no colo;
//   · quanto o pano estica, quanto ele ferve com ele parado, e se a barra anda igual nas três taxas.
// Conta as ARESTAS de uma peça que furam os triângulos da outra, e o quanto passam do outro lado. Conta como falha o que passa de `VISIVEL` (3 mm: menos de meio pixel de perto).
// E falha também se uma perna sai de dentro da saia (de pé), ou se o pano TREME com ele parado (mais de 60 mm/s em algum ponto: o olho pega).
// O TREMOR (`tremor`, mais abaixo) é medido à parte, em cada pose parada; `--tremor` roda só ele, `--pose=sentado` uma só.
// Uso: node tools/verify_escrivao_pano.mjs [--tudo] [--cena=virar] [--fps=30,60] [--detalhe]
//   sem nada: todas as cenas a 60 quadros (é o que o `npm run verificar` roda; do tremor na imagem, só duas poses); --tudo: a 30, 60 e 144, e compara as três (uns 5 minutos;
//   rode ao mexer no pano, no corpo ou nas poses).
import { rolldown } from 'rolldown';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = fileURLToPath(new URL('..', import.meta.url));
export const VISIVEL = 0.003;
const ESC = 0.92;

// ── o mundo de mentira: um navegador mínimo para o carregador do modelo ──
function navegador(raiz) {
  const ctx = new Proxy({}, { get: (_, k) => (k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => ({ addColorStop() {} })), set: () => true });
  globalThis.document = {
    createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx }),
    createElementNS: () => {
      const o = {};
      return { width: 512, height: 256, addEventListener: (n, f) => (o[n] = f), removeEventListener() {}, set src(_v) { setTimeout(() => o.load?.call(this, {}), 0); } };
    },
  };
  globalThis.self = globalThis;
  globalThis.location ??= { search: '', href: 'http://x/', pathname: '/' };
  globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
  globalThis.window ??= Object.assign(globalThis, { addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) });
  globalThis.ProgressEvent ??= class { constructor(t) { this.type = t; } };
  globalThis.fetch = async (r) => {
    const u = typeof r === 'string' ? r : r.url;
    return new Response(readFileSync(join(raiz, 'public', new URL(u, 'http://x/').pathname)), { status: 200 });
  };
}
export async function carrega(raiz, qual = 'src/scene/scribeRig.ts') {
  navegador(raiz);
  const dir = mkdtempSync(join(tmpdir(), 'escrivao-'));
  const b = await rolldown({ input: join(raiz, qual), platform: 'browser', logLevel: 'silent' });
  const cod = (await b.generate({ format: 'esm' })).output[0].code.replaceAll('import.meta.env', '({"BASE_URL":"http://x/","DEV":false,"MODE":"test"})');
  writeFileSync(join(dir, 'rig.mjs'), cod);
  const m = await import(pathToFileURL(join(dir, 'rig.mjs')).href);
  rmSync(dir, { recursive: true, force: true });
  return m;
}

// ── as cenas: (t) → lugar e pose, como as salas do jogo o movem ──
const suave = (u) => ((u = Math.max(0, Math.min(1, u))), u * u * (3 - 2 * u));
const vira = (S, dt, yaw, r) => { S.yaw += Math.atan2(Math.sin(yaw - S.yaw), Math.cos(yaw - S.yaw)) * (1 - Math.exp(-dt * r)); };
const anda = (S, dt, x, z, v) => {
  const dx = x - S.x, dz = z - S.z, d = Math.hypot(dx, dz);
  if (d < 0.02) return true;
  vira(S, dt, Math.atan2(dx, dz), 5);
  const p = Math.min(d, v * dt);
  S.x += (dx / d) * p; S.z += (dz / d) * p; S.pose.walk = v;
  return false;
};
const puxa = (S, n, alvo, r, dt) => { S[n] ??= alvo.slice(); for (let i = 0; i < 3; i++) S[n][i] += (alvo[i] - S[n][i]) * (1 - Math.exp(-dt * r)); return S[n].slice(); };
const COLO = { coxa: 0.5, abre: 0.8, pes: [0.24, 0.52], largo: [0.4, 0.54, 0.44], barra: 0, recosta: 0.1 }; // (sofaCena.ts)
const ASSENTO = 0.42, FRENTE = 0.67; // (s12: a altura do degrau e quanto ele recua ao sentar)
const senta = (S, u) => { const e = suave(u); S.pose.sit = e; S.y = (ASSENTO - 0.78 * ESC) * e; S.z = -FRENTE * suave(Math.min(1, u * 1.25)); S.pose.banco = [ASSENTO, -0.34 - S.z]; }; // (a beira do degrau fica 34 cm atrás de onde ele estava de pé)
export const CENAS = {
  parado: { dur: 5, f: (S) => { S.pose.headPitch = 0.05; } },
  andar: { dur: 7, f: (S, t, dt) => { if (t > 0.8) anda(S, dt, 0, 3.6, 0.8); } },
  andar_depressa: { dur: 5, f: (S, t, dt) => { if (t > 0.5) anda(S, dt, 0, 3.6, 1.15); } },
  quina: { dur: 8, f: (S, t, dt) => { if (t > 0.5 && (S.k || (S.k = anda(S, dt, 0, 2, 0.8))) && !S.k2) S.k2 = anda(S, dt, -1.6, 2, 0.8); } },
  virar180: { dur: 6, f: (S, t, dt) => { if (t > 0.6 && t < 3.2) vira(S, dt, Math.PI - 0.01, 5); if (t >= 3.2) vira(S, dt, 0, 5); } },
  vira_de_uma_vez: { dur: 4, f: (S, t) => { S.yaw = Math.min(1, Math.max(0, t - 0.6) / 0.8) * Math.PI * 0.5; if (t > 0.6 && t < 1.4) S.pose.walk = 0.3; } }, // (A Balança que Fala)
  sentar: { dur: 9, f: (S, t) => { S.sentada = true; const u = t < 5.5 ? (t - 0.6) / 1.5 : 1 - (t - 5.5) / 1.4; senta(S, u); const h = suave(u); S.pose.hold = S.pose.rest = h; S.pose.holdAt = [-0.17, 1.12, 0.4]; S.pose.restAt = [0.17, 1.12, 0.4]; S.pose.headYaw = 0.5 * Math.sin(t); } },
  // (a s12 inteira: senta, levanta e sai andando; a perna que atravessava a saia ao levantar deixava a barra presa entre as duas)
  levantar_e_andar: { dur: 8.5, f: (S, t, dt) => { const w = t < 3 ? (t - 0.6) / 1.5 : 1 - (t - 3) / 1.4; if (t < 4.6) { S.sentada = true; senta(S, Math.max(0, w)); const h = suave(w); S.pose.hold = S.pose.rest = h; S.pose.holdAt = [-0.17, 1.12, 0.4]; S.pose.restAt = [0.17, 1.12, 0.4]; } else { S.y = 0; if (t > 4.8) anda(S, dt, t < 6.4 ? 0 : 2, t < 6.4 ? 1.6 : 2.2, 0.85); } } },
  sentado_dado: { dur: 13, dado: (t) => t > 4 && t < 10.2, f: (S, t, dt) => {
    S.sentada = true; senta(S, (t - 0.4) / 1.5); S.pose.hold = S.pose.rest = suave((t - 0.4) / 1.5);
    let H = [-0.17, 1.12, 0.4], L = [0.17, 1.12, 0.4], r = 4;
    if (t > 2.5 && t < 5) { H = [-0.2, 1.22, 0.7]; S.pose.palma = 1; S.pose.open = t < 4 ? 0.25 : 0; }
    else if (t >= 5 && t < 8.5) { H = [-0.14, 1.24, 0.5]; S.pose.palma = 1; S.pose.headPitch = 0.42; S.pose.headYaw = -0.12; if (t > 6.2) L = [0.05, 1.5, 0.52]; }
    else if (t >= 8.5 && t < 10.5) { H = [-0.62, 0.98, 0.1]; r = 3; S.pose.palma = 0.9; S.pose.headYaw = -0.6; S.pose.headPitch = 0.4; }
    else if (t >= 10.5 && t < 11.8) { H = [-0.42, 1.42, 0.55]; S.pose.palma = 0.7; }
    S.pose.holdAt = puxa(S, 'H', H, r, dt); S.pose.restAt = puxa(S, 'L', L, 3.5, dt);
  } },
  // (o Sofá, cap. 5: sentado desde o começo, com o COLO aberto; desliza, vai com a mão à parede e volta a pousá-la)
  sofa: { dur: 11, f: (S, t, dt) => {
    S.sentada = true; senta(S, 1); S.pose.banco = [ASSENTO, 0.26]; S.pose.colo = COLO; S.pose.hold = S.pose.rest = 1; S.x = -1.2 * suave((t - 1.5) / 2.5) + 1.2 * suave((t - 7) / 2.5);
    const H = t > 3.5 && t < 6.5 ? [-0.55, 1.75, 0.15 + 0.1 * Math.sin(t * 2)] : t > 9.3 ? [-0.45, 1.45, 0.4] : [-0.18, 1.08, 0.35];
    S.pose.holdAt = puxa(S, 'H', H, 6, dt); S.pose.restAt = [0.2, 1.08, 0.35]; S.pose.grip = 0.6; S.pose.peito = t > 3 && t < 7 ? -0.48 : 0; S.pose.headYaw = t > 3 && t < 7 ? -1 : 0.4 * Math.sin(t);
  } },
  estender: { dur: 7, dado: (t) => t > 2.5 && t < 5, f: (S, t, dt) => { const on = t > 0.6 && t < 5; S.pose.hold = on ? 1 : 0; S.pose.palma = on ? 1 : 0; S.pose.open = on ? 0.25 : 0; S.pose.holdAt = puxa(S, 'H', on ? [-0.2, 1.22, 0.7] : [-0.17, 1, 0.3], 4, dt); } },
  abertura: { dur: 12, esc: 1, muro: 0.11, vento: 0.7, f: (S, t) => {
    const u = suave((t - 0.6) / 2.8); S.pose.press = 0.11;
    if (t < 5) Object.assign(S.pose, { lean: 1.05 * u, rest: Math.min(1, u * 1.6), headPitch: 0.1 + 0.25 * u });
    else if (t < 9) Object.assign(S.pose, { lean: 1.05, rest: 1, headPitch: 0.4, hold: 1, holdAt: [-0.5, 1.4, 1.25], grip: 1, open: t > 8 ? 1 : 0 });
    else if (t < 10.5) Object.assign(S.pose, { lean: 1.05, rest: 1, headPitch: 0.5 });
    else Object.assign(S.pose, { lean: 0, rest: 0, headPitch: 0.1 });
  } },
  escrever: { dur: 6, f: (S, t) => { const k = Math.floor(t / 0.95) % 5; Object.assign(S.pose, { lean: 0.08, headPitch: 0.1, write: t < 5 ? 1 : 0, writeAt: [-0.25 + 0.12 * k, 1.5, 0.42], headYaw: t > 3 && t < 4.6 ? -1.4 : 0 }); } },
  escrever_debrucado: { dur: 6, muro: 0.2, f: (S, t) => { const up = Math.max(0, Math.min(1, (t - 4) * 1.6)); Object.assign(S.pose, { lean: 1 - 0.8 * up, rest: 1 - up, press: 0.2, ledgeY: 0.75, write: 1 - up, writeAt: [-0.08, 0.86, 0.62], headPitch: 0.25 * (1 - up) }); } },
  deixar_giz: { dur: 5, f: (S, t) => { if (t > 0.5) Object.assign(S.pose, { lean: 0.35, back: t < 1.7 ? 1 : 0, reach: t >= 1.7 && t < 3.3 ? 1 : 0, open: t > 2.7 && t < 3.3 ? 1 : 0, headPitch: 0.2 }); } },
  pegar_no_chao: { dur: 4, f: (S, t) => { S.pose.lean = t > 0.5 && t < 1.8 ? 0.75 : 0; S.pose.headPitch = 0.3; S.yaw = Math.min(1, Math.max(0, t - 0.5) / 0.7) * 0.45; } },
  olhar_em_volta: { dur: 7, f: (S, t) => { S.pose.headYaw = [0, 1.05, -1.4, 1.4, 0, 0.5, 0][Math.floor(t)] ?? 0; S.pose.headPitch = [0, 0.4, 0, -0.35, 0.62, 0.42, 0][Math.floor(t)] ?? 0; } },
};

// ── a folha dos moldes (tools/escrivao_feitura.py, LUGAR): de que peça é cada triângulo ──
const MOLDES = { tunica: [4, 4, 208, 80], casaco: [216, 4, 208, 62], corpo: [428, 4, 72, 34], capa: [4, 88, 196, 26], gola: [204, 88, 144, 20], capuz: [352, 88, 156, 60], estola: [4, 152, 32, 80], estola_cima: [40, 152, 32, 34], manga: [76, 152, 112, 34], sobremanga: [192, 152, 72, 18], fundo_capuz: [268, 152, 48, 24], fundo_manga: [320, 152, 48, 16], chapa: [372, 152, 48, 12], debrum: [40, 192, 156, 6], debrum2: [200, 192, 156, 4], corda: [360, 192, 128, 6] };
function pecas(geo, ossos) {
  const uv = geo.attributes.uv, si = geo.attributes.skinIndex, ix = geo.index, P = {};
  const nome = (a) => ossos[si.getX(a)] ?? '';
  for (let i = 0; i < ix.count; i += 3) {
    const t = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)];
    const u = ((uv.getX(t[0]) + uv.getX(t[1]) + uv.getX(t[2])) / 3) * 512, v = ((uv.getY(t[0]) + uv.getY(t[1]) + uv.getY(t[2])) / 3) * 256;
    let k = Object.keys(MOLDES).find((n) => { const [x, y, w, h] = MOLDES[n]; return u >= x - 0.6 && u <= x + w + 0.6 && v >= y - 0.6 && v <= y + h + 0.6; });
    if (k === 'chapa') k = /Foot|Toe/.test(nome(t[0])) ? 'sapato' : 'mao';
    if (k === 'manga' || k === 'sobremanga' || k === 'fundo_manga' || k === 'mao' || k === 'sapato') k += geo.userData.x0[t[0]] > 0 ? 'E' : 'D';
    if (k === 'estola') k += geo.userData.z0[t[0]] > 0 ? 'F' : 'C';
    if (k === 'estola_cima') k += geo.userData.z0[t[0]] > 0 ? 'F' : 'C';
    (P[k ?? 'outra'] ??= []).push(t);
  }
  return P;
}
// as peças que não podem se cruzar. (Fora da lista, só as costuras: a manga nasce dentro do ombro, o peito do casaco e a saia se juntam embaixo
// da corda, a estola de cima e a de baixo também; nenhuma aparece)
export const PARES = [
  ['tunica', 'casaco'], ['tunica', 'estolaF'], ['tunica', 'estolaC'], ['casaco', 'estolaF'], ['casaco', 'estolaC'], ['corpo', 'estola_cimaF'], ['corpo', 'estola_cimaC'], ['corpo', 'capa'], ['estola_cimaF', 'capa'], ['estola_cimaC', 'capa'], ['capa', 'gola'], ['sobremangaE', 'capa'], ['sobremangaD', 'capa'], ['mangaE', 'capa'], ['mangaD', 'capa'], ['capuz', 'gola'], ['capuz', 'capa'], ['fundo_capuz', 'gola'],
  ['mangaE', 'sobremangaE'], ['mangaD', 'sobremangaD'], ['fundo_mangaE', 'mangaE'], ['fundo_mangaD', 'mangaD'], ['maoE', 'mangaE'], ['maoD', 'mangaD'], ['casaco', 'mangaE'], ['casaco', 'mangaD'], ['tunica', 'mangaE'], ['tunica', 'mangaD'], ['estolaF', 'mangaE'], ['estolaF', 'mangaD'], ['corpo', 'mangaE'], ['corpo', 'mangaD'], ['mangaE', 'mangaD'], ['sapatoE', 'tunica'], ['sapatoD', 'tunica'], ['sapatoE', 'casaco'], ['sapatoD', 'casaco'], ['casaco', 'maoE'], ['casaco', 'maoD'], ['tunica', 'maoE'], ['tunica', 'maoD'],
];
// ── a conta: as arestas de uma malha que furam os triângulos da outra (dos dois lados), e o quanto passam do outro lado ──
const CEL = 0.09;
const cel = (x, y, z) => (x + 64) * 16384 + (y + 64) * 128 + (z + 64);
function grade(tris, X) {
  const G = new Map();
  tris.forEach((t, n) => {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const a of t) for (let c = 0; c < 3; c++) { const v = X[a * 3 + c]; if (v < lo[c]) lo[c] = v; if (v > hi[c]) hi[c] = v; }
    for (let i = Math.floor(lo[0] / CEL); i <= Math.floor(hi[0] / CEL); i++) for (let j = Math.floor(lo[1] / CEL); j <= Math.floor(hi[1] / CEL); j++) for (let k = Math.floor(lo[2] / CEL); k <= Math.floor(hi[2] / CEL); k++) { const c = cel(i, j, k); let l = G.get(c); if (!l) G.set(c, (l = [])); l.push(n); }
  });
  return G;
}
function fura(ar, tris, G, X, conta) {
  for (const [p, q] of ar) {
    const px = X[p * 3], py = X[p * 3 + 1], pz = X[p * 3 + 2], dx = X[q * 3] - px, dy = X[q * 3 + 1] - py, dz = X[q * 3 + 2] - pz;
    const i0 = Math.floor(Math.min(px, px + dx) / CEL), i1 = Math.floor(Math.max(px, px + dx) / CEL), j0 = Math.floor(Math.min(py, py + dy) / CEL), j1 = Math.floor(Math.max(py, py + dy) / CEL), k0 = Math.floor(Math.min(pz, pz + dz) / CEL), k1 = Math.floor(Math.max(pz, pz + dz) / CEL);
    let m = 0, fx = 0, fy = 0, fz = 0;
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (let k = k0; k <= k1; k++) {
      const l = G.get(cel(i, j, k)); if (!l) continue;
      for (const n of l) {
        const [a, b, c] = tris[n]; const ax = X[a * 3], ay = X[a * 3 + 1], az = X[a * 3 + 2], ux = X[b * 3] - ax, uy = X[b * 3 + 1] - ay, uz = X[b * 3 + 2] - az, vx = X[c * 3] - ax, vy = X[c * 3 + 1] - ay, vz = X[c * 3 + 2] - az;
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.hypot(nx, ny, nz); if (nl < 1e-10) continue;
        const s0 = ((px - ax) * nx + (py - ay) * ny + (pz - az) * nz) / nl, s1 = s0 + (dx * nx + dy * ny + dz * nz) / nl;
        if (s0 * s1 >= 0) continue;
        const t = s0 / (s0 - s1), wx = px + dx * t - ax, wy = py + dy * t - ay, wz = pz + dz * t - az;
        const uu = ux * ux + uy * uy + uz * uz, vv = vx * vx + vy * vy + vz * vz, uv = ux * vx + uy * vy + uz * vz, wu = wx * ux + wy * uy + wz * uz, wv = wx * vx + wy * vy + wz * vz, D = uv * uv - uu * vv, e = (uv * wv - vv * wu) / D, g = (uv * wu - uu * wv) / D;
        if (e < 0 || g < 0 || e + g > 1) continue;
        const fu = Math.min(Math.abs(s0), Math.abs(s1)); if (fu > m) (m = fu), (fx = px + dx * t), (fy = py + dy * t), (fz = pz + dz * t);
      }
    }
    if (m > VISIVEL) conta(m, py + dy / 2, p, q, fx, fy, fz);
  }
}

// ── O QUE SE VÊ: a peça errada na frente. Dez câmeras em volta dele (a 1,7 m; duas de baixo), cada ponto da tela com tudo o que o raio atravessa;
// está errado o ponto em que a peça de DENTRO aparece e a de FORA, virada para a câmera, está logo atrás dela (até 6 cm; a gola, 3: um ombro erguido passa na frente dela de verdade). A profundidade é a do jogo
// (com a camada de cada peça, `CAMADA` em scribeRig.ts; na versão de antes não havia) ──
const FORA = { tunica: ['casaco', 'estolaF', 'estolaC'], casaco: ['estolaF', 'estolaC'], corpo: ['capa', 'estola_cimaF', 'estola_cimaC'], estola_cimaF: ['capa'], estola_cimaC: ['capa'], sobremangaE: ['capa'], sobremangaD: ['capa'], mangaE: ['sobremangaE'], mangaD: ['sobremangaD'], ombroE: ['sobremangaE', 'capa'], ombroD: ['sobremangaD', 'capa'], capa: ['gola'], maoE: ['mangaE', 'ombroE'], maoD: ['mangaD', 'ombroD'] };
const W = 150, H = 170, FOCO = 175;
export const CAMS = [...Array(8)].map((_, i) => [(i / 8) * Math.PI * 2 + 0.2, 1.25]).concat([[0.5, 0.15], [3.4, 0.15]]);
const cabe = new Int32Array(W * H), prox = new Int32Array(2e6), fz = new Float32Array(2e6), fb = new Float32Array(2e6), fp = new Int16Array(2e6), fv = new Int8Array(2e6);
function olha(P, X, cx, cy, cz, esc, cam, K, livre, soma, quem = null) {
  const nomes = Object.keys(P); const [an, alt] = cam; const D = 1.7 * esc; const ex = cx + Math.sin(an) * D, ey = cy + alt * esc, ez = cz + Math.cos(an) * D, ay = cy + 0.88 * esc;
  let fx = cx - ex, fy = ay - ey, fzz = cz - ez; let l = Math.hypot(fx, fy, fzz); fx /= l; fy /= l; fzz /= l; const rl = Math.hypot(fx, fzz), rx = -fzz / rl, rz = fx / rl, ux = -rz * fy, uy = rz * fx - rx * fzz, uz = rx * fy; const s = uy < 0 ? -1 : 1;
  cabe.fill(-1); let n = 0; const N = X.length / 3; const sx = new Float32Array(N), sy = new Float32Array(N), sz = new Float32Array(N);
  for (let i = 0; i < N; i++) { const x = X[i * 3] - ex, y = X[i * 3 + 1] - ey, z = X[i * 3 + 2] - ez; const d = x * fx + y * fy + z * fzz; sz[i] = d; sx[i] = W / 2 + ((x * rx + z * rz) / d) * FOCO; sy[i] = H / 2 - (((x * ux + y * uy + z * uz) * s) / d) * FOCO; }
  nomes.forEach((nm, q) => { for (const [a, b, c] of P[nm]) {
    if (sz[a] < 0.1 || sz[b] < 0.1 || sz[c] < 0.1) continue;
    const A = (sx[b] - sx[a]) * (sy[c] - sy[a]) - (sx[c] - sx[a]) * (sy[b] - sy[a]); if (Math.abs(A) < 1e-6) continue;
    const x0 = Math.max(0, Math.ceil(Math.min(sx[a], sx[b], sx[c]))), x1 = Math.min(W - 1, Math.floor(Math.max(sx[a], sx[b], sx[c]))), y0 = Math.max(0, Math.ceil(Math.min(sy[a], sy[b], sy[c]))), y1 = Math.min(H - 1, Math.floor(Math.max(sy[a], sy[b], sy[c])));
    const nx = (X[b * 3 + 1] - X[a * 3 + 1]) * (X[c * 3 + 2] - X[a * 3 + 2]) - (X[b * 3 + 2] - X[a * 3 + 2]) * (X[c * 3 + 1] - X[a * 3 + 1]), ny = (X[b * 3 + 2] - X[a * 3 + 2]) * (X[c * 3] - X[a * 3]) - (X[b * 3] - X[a * 3]) * (X[c * 3 + 2] - X[a * 3 + 2]), nz = (X[b * 3] - X[a * 3]) * (X[c * 3 + 1] - X[a * 3 + 1]) - (X[b * 3 + 1] - X[a * 3 + 1]) * (X[c * 3] - X[a * 3]);
    const frente = nx * (ex - X[a * 3]) + ny * (ey - X[a * 3 + 1]) + nz * (ez - X[a * 3 + 2]) > 0 ? 1 : 0;
    const k = K ? (v) => (K[v] < 0 ? -K[v] * livre : K[v]) * 0.01 * esc : () => 0; const ka = k(a), kb = k(b), kc = k(c);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const w1 = ((x - sx[a]) * (sy[c] - sy[a]) - (sx[c] - sx[a]) * (y - sy[a])) / A, w2 = ((sx[b] - sx[a]) * (y - sy[a]) - (x - sx[a]) * (sy[b] - sy[a])) / A; if (w1 < 0 || w2 < 0 || w1 + w2 > 1) continue; const w0 = 1 - w1 - w2;
      const z = 1 / (w0 / sz[a] + w1 / sz[b] + w2 / sz[c]); const p = y * W + x; fz[n] = z; fb[n] = z - (ka * w0 + kb * w1 + kc * w2); fp[n] = q; fv[n] = frente; prox[n] = cabe[p]; cabe[p] = n++;
    }
  } });
  let vistos = 0;
  for (let p = 0; p < W * H; p++) {
    let t = -1; for (let i = cabe[p]; i >= 0; i = prox[i]) if (t < 0 || fb[i] < fb[t]) t = i;
    if (quem) quem[p] = t < 0 ? -1 : fp[t] * 2 + fv[t];
    if (t < 0) continue; vistos++; if (!fv[t]) continue; const fora = FORA[nomes[fp[t]]]; if (!fora) continue;
    for (let i = cabe[p]; i >= 0; i = prox[i]) if (fv[i] && fz[i] > fz[t] + 0.002 && fz[i] < fz[t] + (nomes[fp[i]] === 'gola' ? 0.03 : 0.06) && fora.includes(nomes[fp[i]])) { soma(`${nomes[fp[i]]} furado por ${nomes[fp[t]]}`, fz[i] - fz[t], p); break; }
  }
  return vistos;
}

// a malha na pose de ligação (do arquivo): de onde sai o comprimento de cada fio, e a prova de que nem parado, de braços abertos, ela se cruza
export async function repouso(m) {
  const g = await m.preloadScribeRig(); let mesh = null;
  g.scene.updateMatrixWorld(true); g.scene.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'Chave') mesh ??= o; });
  mesh.skeleton.update(); const N = mesh.geometry.attributes.position.count, X = new Float32Array(N * 3), V = new mesh.position.constructor();
  for (let i = 0; i < N; i++) { mesh.getVertexPosition(i, V).applyMatrix4(mesh.matrixWorld); X[i * 3] = V.x; X[i * 3 + 1] = V.y; X[i * 3 + 2] = V.z; }
  mesh.geometry.userData.x0 = Array.from({ length: N }, (_, i) => X[i * 3]); mesh.geometry.userData.z0 = Array.from({ length: N }, (_, i) => X[i * 3 + 2]);
  const am = arestas(pecas(mesh.geometry, mesh.skeleton.bones.map((b) => b.name))); const r = {}, G = {};
  for (const [A, B] of PARES) { if (!am[A] || !am[B]) continue; const c = (d, y) => { const q = (r[`${A} × ${B}`] ??= [0, 0, 0]); q[0]++; if (d > q[1]) (q[1] = d), (q[2] = y); }; fura(am[A].e, am[B].t, (G[B] ??= grade(am[B].t, X)), X, c); fura(am[B].e, am[A].t, (G[A] ??= grade(am[A].t, X)), X, c); }
  return { X, cruza: r };
}
const arestas = (P) => { const am = {}; for (const [k, tr] of Object.entries(P)) { const v = new Set(), e = new Set(); for (const t of tr) for (let i = 0; i < 3; i++) { v.add(t[i]); const a = Math.min(t[i], t[(i + 1) % 3]), b = Math.max(t[i], t[(i + 1) % 3]); e.add(a * 1e5 + b); } am[k] = { v: [...v], e: [...e].map((q) => [Math.floor(q / 1e5), q % 1e5]), t: tr }; } return am; };

export async function mede(m, { raiz, cenas = Object.keys(CENAS), fps = [30, 60, 144], legado = null, cada = 1 / 15, detalhe = false } = {}) {
  const R = {}; const Z = (await repouso(m)).X;
  const malha = (sc) => {
    let x = null, chave = null;
    sc.group.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'Chave') x ??= o; if (o.isMesh && !o.isSkinnedMesh && o.userData.chaveNoColo) chave = o; });
    return [x, chave];
  };
  for (const nome of cenas) {
    const cena = CENAS[nome]; R[nome] = {}; const trilhas = {};
    for (const f of fps) {
      const sc = m.makeScribeRig({ wind: cena.vento ?? 0 });
      if (!(await sc.ready)) throw new Error('o modelo não carregou');
      const esc = cena.esc ?? ESC; sc.group.scale.setScalar(esc); if (nome.startsWith('sent')) sc.setKey(true);
      const [mesh] = malha(sc); const T3 = mesh.position.constructor; const geo = mesh.geometry; const N = geo.attributes.position.count;
      const V = new T3(); const X = new Float32Array(N * 3);
      const pega = legado ? legado(mesh, sc) : null;
      const pele = () => { sc.group.updateMatrixWorld(true); mesh.skeleton.update(); for (let i = 0; i < N; i++) { mesh.getVertexPosition(i, V); if (pega) pega(i, V); V.applyMatrix4(mesh.matrixWorld); X[i * 3] = V.x; X[i * 3 + 1] = V.y; X[i * 3 + 2] = V.z; } };
      const S = { x: 0, y: 0, z: 0, yaw: 0, pose: {} };
      const poe = () => { sc.group.position.set(S.x, S.y, S.z); sc.group.rotation.y = S.yaw; };
      poe(); sc.animate(1 / 60, 0, {}); pele();
      geo.userData.x0 = Array.from({ length: N }, (_, i) => X[i * 3]); geo.userData.z0 = Array.from({ length: N }, (_, i) => X[i * 3 + 2]);
      const P = pecas(geo, mesh.skeleton.bones.map((b) => b.name)); const PT = { ...P }; for (const l of 'ED') { const alta = (t) => t.reduce((s, a) => s + geo.attributes.uv.getY(a) * 256, 0) / 3 < 165; PT['ombro' + l] = P['manga' + l].filter(alta); PT['manga' + l] = P['manga' + l].filter((t) => !alta(t)); } const am = arestas(P);
      // o comprimento das arestas do pano em repouso (o quanto estica)
      const panos = ['tunica', 'casaco', 'estolaF', 'estolaC', 'capa', 'mangaE', 'mangaD'].filter((k) => am[k]);
      const ref = {}; for (const k of panos) ref[k] = am[k].e.map(([a, b]) => esc * Math.hypot(Z[a * 3] - Z[b * 3], Z[a * 3 + 1] - Z[b * 3 + 1], Z[a * 3 + 2] - Z[b * 3 + 2]));
      const r = { pares: {}, chao: [0, 0], banco: [0, 0], dado: [0, 0], amostras: 0, estica: 0, fervura: 0, perna: 0 };
      const conta = (k, d) => { if (d > VISIVEL) { const q = (r.pares[k] ??= [0, 0, 0]); q[0]++; if (d > q[1]) (q[1] = d), (q[2] = +t.toFixed(2)); } };
      let t = 0, prox = 0.1; const est = []; const tr = []; let antX = null;
      // (a conta começa em 0,1 s: nos primeiros quadros ele ainda está nascendo, e ninguém o vê)
      const n = Math.round(cena.dur * f);
      for (let i = 1; i <= n; i++) {
        // (o caminho é sempre o mesmo, calculado em passos miúdos: o que muda entre as taxas é só o boneco)
        const alvo = i / f; while (t < alvo - 1e-9) { const h = Math.min(1 / 720, alvo - t); t += h; S.pose = {}; cena.f(S, t, h); }
        poe(); sc.animate(1 / f, t, S.pose);
        if (t < prox - 1e-6) continue; prox += cada; pele(); r.amostras++;
        const cy = 0;
        tr.push(['tunica', 'casaco', 'mangaE', 'capa'].map((k) => { let a = 0, b = 0, c = 0; const l = am[k].v; for (const q of l) (a += X[q * 3]), (b += X[q * 3 + 1]), (c += X[q * 3 + 2]); return [a / l.length, b / l.length, c / l.length]; }));
        // (embaixo dele, sentado: o pano esmagado entre as coxas e o degrau, que ninguém vê)
        const escondido = (p, y) => S.pose.banco && S.pose.sit > 0.2 && y < S.pose.banco[0] + 0.08 && X[p * 3 + 2] < S.z + S.pose.banco[1] + 0.03 && Math.abs(X[p * 3] - S.x) < 0.24;
        const grades = {};
        for (const [A, B] of PARES) {
          if (!am[A] || !am[B]) continue;
          const c = (d, y, p, q, fx, fy, fz) => { if (escondido(p, y) || (cena.muro && y < 0.88 * esc)) return; r.todos = (r.todos ?? 0) + 1; r.fundo = Math.max(r.fundo ?? 0, d); conta(`${A} × ${B}`, d); if (process.env.ONDE === `${A} × ${B}` && (globalThis.nOnde = (globalThis.nOnde ?? 0) + 1) < (process.env.NONDE ?? 12)) console.log('t', t.toFixed(2), (d * 1000).toFixed(0), 'mm', [p, q].map((v) => [0, 1, 2].map((c2) => (X[v * 3 + c2] / esc).toFixed(3)) + ' uv ' + (geo.attributes.uv.getX(v) * 512).toFixed(0) + ',' + (geo.attributes.uv.getY(v) * 256).toFixed(0)).join('  →  ')); };
          fura(am[A].e, am[B].t, (grades[B] ??= grade(am[B].t, X)), X, c); fura(am[B].e, am[A].t, (grades[A] ??= grade(am[A].t, X)), X, c);
        }
        if (r.amostras % 3 === 0) {
          const K = geo.attributes._camada?.array, m0 = sc.maoLivre?.() ?? 1;
          for (const cam of CAMS) { if (cena.muro && cam[1] < 1) continue; r.telas = (r.telas ?? 0) + 1; r.pontos = (r.pontos ?? 0) + olha(PT, X, S.x, S.pose.sit > 0.3 ? S.y * S.pose.sit : S.y, S.z, esc, cam, K, m0, (k, d) => { const q = ((r.erros ??= {})[k] ??= [0, 0, 0]); q[0]++; if (d > q[1]) (q[1] = d), (q[2] = +t.toFixed(2)); }); }
        }
        // a perna dentro da saia: de pé, o meio de cada canela fica dentro da volta do pano na altura dela (encostado no parapeito não se
        // conta: o joelho avança contra a pedra, e quem o esconde é ela)
        if (!(S.pose.sit > 0) && S.pose.press === undefined) { const pn = sc.tecido(), A = pn.folhas[0]; for (const o of pn.canela) { const c = [0, 1, 2].map((q) => (o.aN[q] + o.bN[q]) / 2); let l = 1, m = 9; for (let j = 1; j < A.M; j++) { let y = 0; for (let i = 0; i < A.N; i++) y += A.x[(j * A.N + i) * 3 + 1] / A.N; if (Math.abs(y - c[1]) < m) (m = Math.abs(y - c[1])), (l = j); }
          let g = 0; for (let i = 0; i < A.N; i++) { const p = (l * A.N + i) * 3, q = (l * A.N + ((i + 1) % A.N)) * 3; const a = Math.atan2(A.x[p] - c[0], A.x[p + 2] - c[2]), b = Math.atan2(A.x[q] - c[0], A.x[q + 2] - c[2]); g += Math.atan2(Math.sin(b - a), Math.cos(b - a)); } if (Math.abs(g) < 3) r.perna++; } }
        for (const k of panos) {
          for (const a of am[k].v) {
            const y = X[a * 3 + 1]; if (y < cy - VISIVEL) { r.chao[0]++; (r.quem ??= {})['chão '+k]=((r.quem['chão '+k])??0)+1; r.chao[1] = Math.max(r.chao[1], cy - y); }
            if (S.pose.banco && S.pose.sit > 0) { const top = S.pose.banco[0], zf = S.z + S.pose.banco[1]; const z = X[a * 3 + 2]; const d = Math.min(top - y, zf - z); if (d > VISIVEL) { r.banco[0]++; (r.quem ??= {})['banco '+k]=((r.quem['banco '+k])??0)+1; r.banco[1] = Math.max(r.banco[1], d); } }
          }
          am[k].e.forEach(([a, b], j) => { const L = ref[k][j]; if (L < 0.02) return; const l = Math.hypot(X[a * 3] - X[b * 3], X[a * 3 + 1] - X[b * 3 + 1], X[a * 3 + 2] - X[b * 3 + 2]); est.push(l / L - 1); (r.porPeca ??= {})[k] = Math.max(r.porPeca[k] ?? 0, +((l / L - 1) * 100).toFixed(1)); });
        }
        if (cena.dado?.(t)) { const h = sc.hand.getWorldPosition(new T3()); h.y += 0.035; const L = 0.057; for (const k of ['mangaD', 'capa']) for (const a of am[k].v) { const d = L - Math.max(Math.abs(X[a * 3] - h.x), Math.abs(X[a * 3 + 1] - h.y), Math.abs(X[a * 3 + 2] - h.z)); if (d > VISIVEL) { r.dado[0]++; r.dado[1] = Math.max(r.dado[1], d); } } }
        if (nome === 'parado' && t > 3) { if (antX) for (const k of panos) for (const a of am[k].v) r.fervura = Math.max(r.fervura, Math.hypot(X[a * 3] - antX[a * 3], X[a * 3 + 1] - antX[a * 3 + 1], X[a * 3 + 2] - antX[a * 3 + 2]) / cada); antX = X.slice(); }
        // as pernas (não são desenhadas; cápsulas [a, b, raio]) contra a túnica
        if (sc.pernas && !cena.muro) for (const [a, b, ra] of sc.pernas()) for (const [i, j] of am.tunica.e) { if (S.pose.sit > 0.2 && (X[i * 3 + 1] + X[j * 3 + 1]) / 2 < Math.min(a.y, b.y)) continue; const x = (X[i * 3] + X[j * 3]) / 2 - a.x, y = (X[i * 3 + 1] + X[j * 3 + 1]) / 2 - a.y, z = (X[i * 3 + 2] + X[j * 3 + 2]) / 2 - a.z, ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, q = Math.max(0, Math.min(1, (x * ux + y * uy + z * uz) / (ux * ux + uy * uy + uz * uz))); conta('pernas × tunica', ra - Math.hypot(x - ux * q, y - uy * q, z - uz * q)); }
      }
      est.sort((a, b) => a - b); r.estica = [est[(est.length * 0.5) | 0], est[(est.length * 0.99) | 0], est[est.length - 1]].map((v) => +(v * 100).toFixed(1));
      trilhas[f] = tr; R[nome][f] = r;
    }
    // a mesma curva nas três taxas
    if (trilhas[60]) for (const f of fps) if (f !== 60) { let p = 0; trilhas[f].forEach((q, i) => trilhas[60][i] && q.slice(0, 4).forEach((a, j) => { const b = trilhas[60][i][j]; p = Math.max(p, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); })); R[nome][f].difere60 = p; }
    if (detalhe) console.log(nome, JSON.stringify(R[nome]));
  }
  return R;
}

// ── O TREMOR: ele PARADO numa pose, com ela viva (respira, troca o peso), depois de três segundos para assentar. O que não pode é a IDA E VOLTA: um
// ponto que vai e no quadro seguinte volta. Mede-se na malha (mm/s que cada ponto gasta indo e voltando) e na imagem (os pontos da tela em que a peça
// da frente troca e destroca cinco vezes ou mais num segundo). O teste antigo só olhava «parado», de pé, que é a pose em que nenhuma regra briga
// com outra: sentado e debruçado passavam com a capa pulando 10 cm a cada quadro ──
const SENTADO = { sit: 1, hold: 1, rest: 1, holdAt: [-0.17, 1.12, 0.4], restAt: [0.17, 1.12, 0.4] };
const POCO = { lean: 1.05, rest: 1, press: 0.11, ledgeY: 0.8, cotovelo: [-1.2, 0.9, 0.1], headPitch: 0.4 }; // (engine/opening.ts)
export const PARADAS = {
  'de pé': {}, 'mão estendida, de pé': { hold: 1, palma: 1, open: 0.25, holdAt: [-0.2, 1.22, 0.7] },
  sentado: SENTADO, 'sentado, mão estendida': { ...SENTADO, holdAt: [-0.2, 1.22, 0.7], palma: 1, open: 0.25 }, 'sentado, olha o dado': { ...SENTADO, holdAt: [-0.14, 1.24, 0.5], restAt: [0.05, 1.5, 0.52], palma: 1, headPitch: 0.42, headYaw: -0.12 },
  'sentado no Sofá': { ...SENTADO, holdAt: [-0.18, 1.08, 0.35], restAt: [0.2, 1.08, 0.35], colo: COLO }, 'no Sofá, mostra a fila': { ...SENTADO, holdAt: [-0.45, 1.45, 0.4], restAt: [0.2, 1.08, 0.35], colo: COLO, headYaw: -1 },
  'debruçado na mesa': { lean: 1, rest: 1, press: 0.2, ledgeY: 0.75, write: 1, writeAt: [-0.08, 0.86, 0.62], headPitch: 0.25 }, 'no parapeito': POCO, 'no parapeito, com o dado': { ...POCO, hold: 1, holdAt: [-0.5, 1.4, 1.25], grip: 1 },
  'escreve na parede': { lean: 0.08, headPitch: 0.1, write: 1, writeAt: [-0.1, 1.5, 0.42] }, 'escreve no alto': { lean: 0.08, headPitch: -0.1, write: 1, writeAt: [0.1, 1.68, 0.42] }, 'deixa o giz': { lean: 0.35, reach: 1, headPitch: 0.2 },
  // (`antes`: três segundos noutra pose, e mais quatro para o pano assentar)
  'endireitou-se da mesa': { lean: 0, press: 0.2, antes: { lean: 1, rest: 1, press: 0.2, ledgeY: 0.75, write: 1, writeAt: [-0.08, 0.86, 0.62], headPitch: 0.25 } }, 'levantou do banco': { antes: SENTADO },
};
export async function tremor(m, { fps = [30, 60, 144], poses = Object.keys(PARADAS), dura = 3, imagem = poses } = {}) {
  const R = [];
  for (const nome of poses) for (const f of fps) {
    const P0 = PARADAS[nome]; const sc = m.makeScribeRig(); if (!(await sc.ready)) throw new Error('o modelo não carregou'); sc.group.scale.setScalar(ESC);
    let mesh = null; sc.group.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'Chave') mesh ??= o; }); const geo = mesh.geometry, N = geo.attributes.position.count, V = new mesh.position.constructor();
    const S = { x: 0, y: 0, z: 0, yaw: 0, pose: {} }; const X = [0, 1, 2].map(() => new Float32Array(N * 3)); const Q = [0, 1, 2].map(() => TREME.map(() => new Int8Array(W * H)));
    const ida = new Float64Array(N), anda = new Float64Array(N), troca = TREME.map(() => new Uint16Array(W * H)); let PT = null, na = 0; const nomeDe = new Map();
    const { antes, ...P1 } = P0, ini = antes ? 7 : 3;
    for (let i = 1; i <= Math.round((ini + dura) * f); i++) {
      const t = i / f; S.pose = { ...(antes && t < 3 ? antes : P1) }; if ((antes ?? P1).sit) { const u = antes ? (t < 3 ? t / 1.5 : 1 - (t - 3) / 1.4) : t / 1.5; if (u > 0) senta(S, u); else { S.y = 0; S.pose.sit = 0; } } sc.group.position.set(S.x, S.y, S.z); sc.animate(1 / f, t, S.pose); if (t <= ini) continue;
      sc.group.updateMatrixWorld(true); mesh.skeleton.update(); const x = X[na % 3]; for (let k = 0; k < N; k++) { mesh.getVertexPosition(k, V).applyMatrix4(mesh.matrixWorld); x[k * 3] = V.x; x[k * 3 + 1] = V.y; x[k * 3 + 2] = V.z; }
      if (!PT) { geo.userData.x0 = Array.from({ length: N }, (_, k) => x[k * 3]); geo.userData.z0 = Array.from({ length: N }, (_, k) => x[k * 3 + 2] - S.z); PT = pecas(geo, mesh.skeleton.bones.map((b) => b.name)); for (const [k, tr] of Object.entries(PT)) for (const q of tr) for (const v of q) nomeDe.set(v, k); }
      // (a imagem só a 60: a conta é por quadro)
      const ve = f === 60 && imagem.includes(nome); if (ve) TREME.forEach((cam, c) => olha(PT, x, S.x, S.pose.sit > 0.3 ? S.y : 0, S.z, ESC, cam, geo.attributes._camada?.array, 1, () => {}, Q[na % 3][c]));
      if (++na < 3) continue; const a = X[na % 3], b = X[(na + 1) % 3];
      for (let k = 0; k < N * 3; k += 3) { const ux = b[k] - a[k], uy = b[k + 1] - a[k + 1], uz = b[k + 2] - a[k + 2], vx = x[k] - b[k], vy = x[k + 1] - b[k + 1], vz = x[k + 2] - b[k + 2]; anda[k / 3] += Math.hypot(vx, vy, vz); if (ux * vx + uy * vy + uz * vz < 0) ida[k / 3] += Math.min(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz)); }
      if (ve) TREME.forEach((_, c) => { const q = Q[na % 3][c], w = Q[(na + 1) % 3][c], z = Q[(na + 2) % 3][c], s = troca[c]; for (let p = 0; p < W * H; p++) if (q[p] === z[p] && q[p] !== w[p]) { s[p]++; const K = c + ' ' + p % W + ',' + ((p / W) | 0) + ' ' + Math.min(q[p], w[p]) + '/' + Math.max(q[p], w[p]); (globalThis.KK ??= {})[K] = (globalThis.KK[K] ?? 0) + 1; } });
    }
    console.log('KK', JSON.stringify(Object.entries(globalThis.KK ?? {}).sort((a, b) => b[1] - a[1]).slice(0, 10)), JSON.stringify(Object.keys(PT)));
    let pior = 0, longe = 0; for (let k = 1; k < N; k++) { if (ida[k] > ida[pior]) pior = k; if (anda[k] > anda[longe]) longe = k; }
    // (o que a MÃO dele faz, escrevendo, a manga acompanha: isso não é tremor)
    let mI = 0, mA = 0; for (const [k, tr] of Object.entries(PT)) if (/^mao/.test(k)) for (const q of tr) for (const v of q) { mI = Math.max(mI, ida[v]); mA = Math.max(mA, anda[v]); }
    R.push({ nome, f, maoI: (mI / dura) * 1000, maoA: (mA / dura) * 1000, mms: ida.some(Number.isNaN) ? NaN : (ida[pior] / dura) * 1000, onde: nomeDe.get(pior) ?? '', passeio: (anda[longe] / dura) * 1000, passeia: nomeDe.get(longe) ?? '', pontos: ida.reduce((q, v) => q + (v / dura > TREMOR_MM / 1000 ? 1 : 0), 0), tela: f !== 60 || !imagem.includes(nome) ? -1 : Math.max(...troca.map((s) => s.reduce((q, v) => q + (v >= 5 * dura ? 1 : 0), 0))) });
  }
  return R;
}
const TREME = [[0.2, 1.25], [-0.6, 1.25], [1.6, 1.25], [-1.6, 1.25], [2.6, 1.25]]; // (de frente, dos lados e de trás)
const TREMOR_MM = 15; // mm/s de ida e volta que um ponto pode gastar (numa tela do jogo, a 1,7 m, um pixel são uns 9 mm)
const TREMOR_TELA = 3; // pontos da tela que podem tremer
const PASSEIO = 120; // mm/s que um ponto pode andar com ele quieto (de pé, a respiração dá uns 20; a capa que escorregava do ombro e voltava, 740)
// Escrevendo, a mão dele vai e vem de verdade e a manga vai atrás: soma-se o que a mão anda (duas vezes e meia, na boca da manga) e três pontos na tela
const treme1 = (q) => !(q.mms <= TREMOR_MM && q.passeio <= PASSEIO + 2.5 * q.maoA && q.tela <= TREMOR_TELA + (q.maoA > 40 ? 3 : 0)); // (um NaN também reprova)

export function tabela(R, detalhe = 6) {
  const T = { errados: 0, pontos: 0, fundo: 0, onde: '', cruza: 0, cruzaFundo: 0, pedra: 0, ferve: 0, perna: 0 }; const linhas = [];
  for (const [c, F] of Object.entries(R)) {
    const e = {}; let est = [0, 0, 0], dif = 0, ferv = 0, pt = 0, cr = 0, cf = 0, pd = 0, pf = 0; const par = {};
    for (const [f, r] of Object.entries(F)) {
      pt += r.pontos ?? 0; for (const [k, v] of Object.entries(r.erros ?? {})) { const q = (e[k] ??= [0, 0, 0, 0]); q[0] += v[0]; if (v[1] > q[1]) (q[1] = v[1]), (q[2] = v[2]), (q[3] = f); }
      for (const [k, v] of Object.entries(r.pares)) { const q = (par[k] ??= [0, 0, 0, 0]); cr += v[0]; q[0] += v[0]; if (v[1] > q[1]) (q[1] = v[1]), (q[2] = v[2]), (q[3] = f); cf = Math.max(cf, v[1]); }
      est = est.map((v, i) => Math.max(v, r.estica[i])); dif = Math.max(dif, r.difere60 ?? 0); ferv = Math.max(ferv, r.fervura); T.perna += r.perna;
      for (const b of [r.chao, r.banco, r.dado]) { pd += b[0]; pf = Math.max(pf, b[1]); }
    }
    const l = Object.entries(e).sort((a, b) => b[1][0] - a[1][0]); const tot = l.reduce((s, [, v]) => s + v[0], 0), mx = Math.max(0, ...l.map(([, v]) => v[1]));
    T.ferve = Math.max(T.ferve, ferv); T.errados += tot; T.pontos += pt; T.cruza += cr; T.cruzaFundo = Math.max(T.cruzaFundo, cf); T.pedra += pd; if (mx > T.fundo) (T.fundo = mx), (T.onde = `${c}: ${l.sort((a, b) => b[1][1] - a[1][1])[0][0]}`);
    linhas.push(`${c.padEnd(19)} na tela: ${((tot / pt) * 1e4).toFixed(1).padStart(6)} em 10 mil pontos (${tot}), até ${(mx * 1000).toFixed(0).padStart(3)} mm · malha: ${String(cr).padStart(6)} fios cruzados, até ${(cf * 1000).toFixed(0)} mm · chão/banco/dado ${pd} (${(pf * 1000).toFixed(0)} mm) · estica ${est[0]}/${est[1]}% · 30/144 × 60: ${(dif * 1000).toFixed(0)} mm${c === 'parado' ? ` · fervura ${(ferv * 1000).toFixed(1)} mm/s` : ''}` + l.sort((a, b) => b[1][0] - a[1][0]).slice(0, detalhe).map(([k, v]) => `\n      ${k.padEnd(38)} ${String(v[0]).padStart(5)}  ${(v[1] * 1000).toFixed(0)} mm (t ${v[2]} s, ${v[3]} fps)`).join('') + (detalhe > 6 ? Object.entries(par).sort((a, b) => b[1][0] - a[1][0]).slice(0, 12).map(([k, v]) => `\n          ${k.padEnd(26)} ${String(v[0]).padStart(5)}  ${(v[1] * 1000).toFixed(0)} mm (t ${v[2]} s)`).join('') : ''));
  }
  return { ...T, texto: linhas.join('\n') };
}
export const resumo = (T) => `na tela, a peça errada na frente: ${T.errados} de ${T.pontos} pontos (${((T.errados / T.pontos) * 1e4).toFixed(2)} em 10 mil), até ${(T.fundo * 1000).toFixed(0)} mm (${T.onde}) · na malha: ${T.cruza} fios cruzados, até ${(T.cruzaFundo * 1000).toFixed(0)} mm · no chão, banco ou dado: ${T.pedra} · perna para fora da saia: ${T.perna}`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split('=')[1];
  const m = await carrega(AQUI);
  const rp = await repouso(m); for (const [k, v] of Object.entries(rp.cruza)) console.log('na pose de ligação:', k, v[0], (v[1] * 1000).toFixed(1), 'mm, y', v[2].toFixed(2));
  const R = await mede(m, { cenas: arg('cena')?.split(',') ?? Object.keys(CENAS).filter(() => !process.argv.includes('--tremor')), fps: arg('fps')?.split(',').map(Number) ?? (process.argv.includes('--tudo') ? [30, 60, 144] : [60]) });
  const r = tabela(R, process.argv.includes('--detalhe') ? 20 : 4); console.log(r.texto); console.log(resumo(r));
  const LIMITE = 5; // (em 10 mil pontos da tela)
  let treme = false;
  if (!arg('cena')) for (const q of await tremor(m, { fps: arg('fps')?.split(',').map(Number) ?? (process.argv.includes('--tudo') ? [30, 60, 144] : [60]), poses: arg('pose')?.split(';'), imagem: process.argv.some((a) => /^--(tudo|tremor|pose)/.test(a)) ? undefined : ['sentado, mão estendida', 'debruçado na mesa'] })) { const mau = treme1(q); treme ||= mau; console.log(`tremor ${q.nome.padEnd(25)} ${String(q.f).padStart(3)} fps: ${q.mms.toFixed(1).padStart(7)} mm/s no pior ponto (${q.onde}), anda ${q.passeio.toFixed(0).padStart(4)} (${q.passeia}), a mão ${q.maoI.toFixed(1)} e ${q.maoA.toFixed(0)}; ${String(q.pontos).padStart(3)} pontos acima de ${TREMOR_MM}${q.f === 60 && q.tela >= 0 ? `; ${q.tela} pontos da tela trocando` : ''}${mau ? '  <- TREME' : ''}`); }
  const ruim = treme || (r.errados / (r.pontos || 1)) * 1e4 > LIMITE || r.pedra > 0 || r.ferve > 0.06 || r.perna > 0;
  console.log(ruim ? 'FALHOU' : 'ok');
  process.exit(ruim ? 1 : 0);
}
