// A LUTA NO PRÓPRIO CENÁRIO: conta, um por um, os acontecimentos que saem de regras.js. Quem pinta os bichos é o mundo.js;
// aqui ficam os golpes, as partículas, as fichas, a fila das vezes e as escolhas
import * as R from './regras.js';
import { el, ico, rosto, diz, semPainel, limpa, escolhe, botoes, segue } from './ui.js';
import { som } from './som.js';
import { criaGolpes, CENAS } from './golpes.js';
import { FORMAS } from './formas.js';
import { luz } from './efeitos.js';
// a vozinha de cada Feito: uma das dez gravações, mais grave nos evoluídos
export const voz = (fig, o = {}) => (R.grande(fig) ? som.toca('vozgrande', { ...o, r: (o.r ?? 1) * ({ 64: 0.72, 65: 1.25 }[fig] ?? 1) }) : som.toca('voz' + (1 + ((fig * 7) % 10)), { ...o, r: (o.r ?? 1) * (R.evoluida(fig) ? 0.84 : 1.04) * (0.96 + Math.random() * 0.08) }));
export const CORES = { terra: ['#ffe0b0', '#e09a5c', '#b8683a', '#7c3c2c'], folha: ['#f0ffb0', '#a8e060', '#54a044', '#2c6038'], luz: ['#fffbe0', '#ffe884', '#ffc850', '#c89cff'], fogo: ['#fff0a0', '#ffc83c', '#ff8a24', '#f0501c', '#a82c20'], agua: ['#d4f8ff', '#7cdcff', '#48a8f0', '#3c78e0', '#2c50b8'], ceu: ['#ffffff', '#fffbc0', '#a8d0ff', '#6080e0'] };

// as animações da folha acoes.png: quadros, segundos por quadro e o que vem depois (true = repete, nome = emenda, nada = segura o último)
const ANIM = {
  parado: [[0, 1, 2, 3, 4, 5, 6, 7], 0.13, true], impulso: [[9, 10, 11], 0.075], golpe: [[12, 13, 14], 0.075], volta: [[15, 16], 0.09, 'parado'],
  junta: [[17, 18, 19, 18, 19, 18, 19], 0.12], solta: [[20, 20, 14, 15, 16], 0.095, 'parado'], apanha: [[21, 22, 22, 23, 16], 0.095, 'parado'], cai: [[21, 22, 23], 0.11, 'cansado'],
  festa: [[28, 29, 30, 31, 32, 33], 0.0758, true], cansado: [[24, 25, 26, 27], 0.3, true], alegre: [[28, 29, 30, 31, 32, 33], 0.085, true], pulinho: [[28, 29, 30, 31, 32, 33], 0.08, 'parado'], protege: [[34, 34, 34, 34, 35], 0.3, true],
  // de 100 em diante, a folha acoes2.png: as poses em que os membros agem de verdade
  corrida: [[100, 101, 102, 103, 104, 105, 106, 107], 0.042, true], rodopio: [[108, 109, 110, 111, 112, 113, 114, 115], 0.038, true], armapata: [[116, 117], 0.075], patada: [[118, 119, 119, 120], 0.062, 'parado'],
  abreboca: [[121], 0.1], mordida: [[122, 123, 124, 123, 124, 123], 0.068, 'parado'], armabico: [[125], 0.1], bicada: [[126, 126, 127], 0.055], puxaar: [[128, 129], 0.17], sopro: [[130, 131], 0.065, true], soltaar: [[132, 16], 0.09, 'parado'],
  conjura: [[133, 133, 134, 135, 136, 135, 136, 135, 136, 135, 136, 135, 136], 0.085], lanca: [[137, 137, 137, 138], 0.085, 'parado'], aperta: [[137], 0.1], danca: [[139, 140, 141, 142, 143, 144], 0.095, true], bola: [[145], 0.1], voa: [[146], 0.1], mergulha: [[147], 0.1], tomba: [[21, 148, 148, 22, 23, 16], 0.085, 'parado'],
};
export function criaBatalha(arena, tela) {
  const filaEl = el('div', 'fila'), etiquetas = el('div', 'etiquetas'), equipe = el('div', 'equipe'), avisoEl = el('p', 'conselho'); avisoEl.hidden = true; arena.replaceChildren(etiquetas, filaEl, equipe, avisoEl);
  let L = null, vel = 1, T = 0, treme = 0, clarao = 0, nums = [], pts = [], A = [], fichas = [], apressa = false, mira = null, foco = null, ativo = -1, congela = 0, escuro = 0, escuroQuer = 0, impactos = [], corClarao = '#fff6d8', ult = null, corCena = null;
  // leva o corpo de um ator: x, y na tela (como ox, oy) · gi giro · ex, ey tamanho · alto altura do chão. Termina no tempo da luta, e um movimento novo toma o lugar do velho
  const SUAVE = { arranca: (q) => q ** 1.4, acelera: (q) => q * q, freia: (q) => 1 - (1 - q) ** 2, normal: (q) => q * q * (3 - 2 * q) }, CAMPO = { x: 'ox', y: 'oy' }, NEUTRO = { gi: 0, ex: 1, ey: 1, alto: 0 };
  const move = (a, para, ms, jeito = 'normal') => new Promise((ok) => { a.tw ??= []; const w = { t: 0, d: ((apressa ? ms * 0.3 : ms) / 1000) || 0.001, f: SUAVE[jeito], ok, c: {} }; for (const [k, v] of Object.entries(para)) { const n = CAMPO[k] ?? k; for (const o of a.tw) delete o.c[n]; w.c[n] = [a[n], v]; } a.tw.push(w); });
  const reto = (a) => { a.tw = []; Object.assign(a, NEUTRO); }, volta = (a, ms = 200) => { a.gi = Math.atan2(Math.sin(a.gi), Math.cos(a.gi)); if (a.ex < 0) a.ex = -a.ex; for (const w of a.tw ?? []) w.ok(); a.tw = []; if (a.gi || a.ex !== 1 || a.ey !== 1 || a.alto) void move(a, NEUTRO, ms); };
  const toca = (a, n) => { a.anim = n; a.t0 = T; }, descansa = (u) => (u.vida <= 0 || u.ef.tombado ? 'cansado' : u.ef.defende || u.ef.provoca ? 'protege' : 'parado');
  const dorme = (ms) => new Promise((ok) => setTimeout(ok, (apressa ? ms * 0.3 : ms) / vel));
  // cada ator é um bicho do mundo.js com: anim animação e quadro · branco clarão · some 0..1 · ox, oy deslocamento na tela · tx, ty para onde vai · x, y na tela
  const alto = (a) => R.alturaDe(a.fig), meio = (a) => a.y - alto(a) * 0.42;
  const seta = (g, x, y, cor) => { const b = Math.round(Math.sin(T * 6) * 2); for (const [c, r] of [['#1c1024', 7], [cor, 4]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - r, y + b - r * 0.7); g.lineTo(x + r, y + b - r * 0.7); g.lineTo(x, y + b + r * 0.8); g.fill(); } };
  // aparelho fraco: se os quadros demoram demais, as skills saem com menos partículas (e as mesmas cenas); melhorou, volta tudo
  let leve = false, media = 0.016, relogio = 0;
  const passo = (dt) => {
    const agora = performance.now(); if (relogio) { media += (Math.min(0.2, (agora - relogio) / 1000) - media) * 0.06; if (media > 0.034) leve = true; else if (media < 0.024) leve = false; } relogio = agora;
    dt *= vel; if (congela > 0) { congela -= dt; dt *= 0.06; } T += dt; treme = Math.max(0, treme - dt * 2.2); clarao = Math.max(0, clarao - dt * 3.6); escuro += (escuroQuer - escuro) * Math.min(1, dt * 7);
    for (const a of A) {
      for (let i = a.tw?.length ?? 0; i--;) { const w = a.tw[i]; w.t += dt; const q = Math.min(1, w.t / w.d), e = w.f(q); for (const [k, [de, pa]] of Object.entries(w.c)) { a[k] = de + (pa - de) * e; if (k === 'ox') a.tx = a.ox; if (k === 'oy') a.ty = a.oy; } if (q >= 1) { a.tw.splice(i, 1); w.ok(); } }
      a.ox += (a.tx - a.ox) * Math.min(1, dt * (a.pressa ?? 13)); a.oy += (a.ty - a.oy) * Math.min(1, dt * (a.pressa ?? 13)); a.branco = Math.max(0, a.branco - dt); a.arco = Math.max(0, (a.arco ?? 0) - dt * 3.4); a.pulo = Math.round(Math.sin(a.arco * Math.PI) * 15 + (a.alto ?? 0));
      let [qs, d, fim] = ANIM[a.anim], n = Math.floor((T - a.t0) / d); if (n >= qs.length) { if (fim === true) n %= qs.length; else if (fim) { a.anim = fim === 'parado' && L ? descansa(L.u[a.k]) : fim; a.t0 = T; [qs, d] = ANIM[a.anim]; n = 0; } else n = qs.length - 1; } a.quadro = a.anim === 'parado' && (T + a.k * 1.3) % 3.7 < 0.13 ? 8 : qs[n];
      // o vulto que fica para trás de quem passa depressa
      const va = Math.hypot(a.ox - (a.oxA ?? a.ox), (a.oy - (a.oyA ?? a.oy)) + (a.pulo - (a.puA ?? a.pulo))) / Math.max(0.001, dt); a.oxA = a.ox; a.oyA = a.oy; a.puA = a.pulo; a.vulto ??= []; for (let i = a.vulto.length; i--;) if ((a.vulto[i].t += dt) > 0.17) a.vulto.splice(i, 1); a.tv = (a.tv ?? 0) + dt; if (va > 330 && a.some > 0.9 && a.tv > 0.028) { a.tv = 0; a.vulto.push({ ox: a.ox, oy: a.oy, pulo: a.pulo, quadro: a.quadro, gi: a.gi, ex: a.ex, ey: a.ey, t: 0 }); if (a.vulto.length > 6) a.vulto.shift(); }
      if (a.corre && Math.random() < dt * 40) pts.push({ x: a.x, y: a.y - Math.random() * 6, vx: a.nosso ? -40 : 40, vy: -18 * Math.random(), g: 0, t: 0, v: 0.35, r: 4, c: PO });
    }
    for (let i = pts.length; i--;) { const p = pts[i]; p.t += dt; if (p.t < 0) continue; if (p.freia && p.t > p.freia) p.vx = p.vy = 0; if (p.gira) { p.an += dt * p.gira; p.ra *= 1 - dt * (p.fecha ?? 0); p.y -= (p.sobe ?? 0) * dt; if (p.t > p.v) pts.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.chao && p.y > p.chao && p.vy > 0) { p.y = p.chao; p.vy *= -0.4; p.vx *= 0.6; } if (p.t > p.v) { p.fim?.(p); pts.splice(i, 1); } }
    for (const lista of [nums, impactos]) for (let i = lista.length; i--;) if ((lista[i].t += dt) > (lista[i].v ?? 1.1)) lista.splice(i, 1);
  };
  // ── as formas das partículas ──
  const PO = ['#f4e4c4', '#d8c098', '#b89c74'];
  const forma = (g, p, k) => {
    const c = p.c?.[Math.min(p.c.length - 1, Math.floor(k * p.c.length))]; let { x, y } = p; if (p.gira) { x += Math.cos(p.an) * p.ra; y += Math.sin(p.an) * p.ra * 0.42; } x = Math.round(x); y = Math.round(y); if (p.onda) x += Math.round(Math.sin(p.t * 8 + (p.s ?? 0)) * p.onda); g.fillStyle = c; if (FORMAS[p.f]) return FORMAS[p.f](g, p, k, c, x, y);
    if (p.f === 'raio') { let u = x, s = p.s; for (let v = y; v > (p.alto ?? -4); v -= 6) { s = (s * 9301 + 49297) % 233280; const n = u + (s / 233280 - 0.5) * 14; g.lineWidth = k < 0.45 ? 5 : 3; g.strokeStyle = '#8cb4ff'; g.beginPath(); g.moveTo(u, v); g.lineTo(n, v - 6); g.stroke(); g.lineWidth = k < 0.45 ? 2 : 1; g.strokeStyle = '#ffffff'; g.stroke(); if (s % 5 === 0) { g.lineWidth = 1; g.beginPath(); g.moveTo(n, v - 6); g.lineTo(n + (s % 23) - 11, v + 6); g.stroke(); } u = n; } return; }
    if (p.f === 'folha') { const r = p.r, a = p.t * 9 + p.s; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#143018'; g.fillRect(-r - 1, -2, r * 2 + 2, 4); g.fillStyle = c; g.fillRect(-r, -1, r * 2, 2); g.fillRect(-r + 1, -2, r, 4); g.restore(); return; }
    if (p.f === 'pedra') { const r = Math.round(p.r); g.fillStyle = '#3c1c18'; g.fillRect(x - r - 1, y - r, r * 2 + 2, r * 2); g.fillRect(x - r, y - r - 1, r * 2, r * 2 + 2); g.fillStyle = '#a8603c'; g.fillRect(x - r, y - r, r * 2, r * 2); g.fillStyle = '#e8b078'; g.fillRect(x - r, y - r, r, r); return; }
    if (p.f === 'anel') { g.globalAlpha = 1 - k; g.strokeStyle = c; g.lineWidth = Math.max(1, 4 * (1 - k)); g.beginPath(); g.ellipse(x, y, p.r * (0.2 + k), p.r * (0.2 + k) * 0.42, 0, 0, 7); g.stroke(); g.globalAlpha = 1; return; }
    if (p.f === 'bolha') { g.globalAlpha = 0.8 * (1 - k); g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, p.r * (0.7 + 0.4 * k), p.r * (0.8 + 0.4 * k), 0, 0, 7); g.stroke(); g.globalAlpha = 1; return; }
    if (p.f === 'estrela') { const r = p.r * Math.sin(Math.min(1, k * 1.2) * Math.PI); g.fillRect(x - r, y - 1, r * 2, 2); g.fillRect(x - 1, y - r, 2, r * 2); g.fillRect(x - r * 0.4, y - r * 0.4, r * 0.8, r * 0.8); return; }
    if (p.f === 'mais') { g.fillStyle = '#103820'; g.fillRect(x - 4, y - 2, 9, 5); g.fillRect(x - 2, y - 4, 5, 9); g.fillStyle = c; g.fillRect(x - 3, y - 1, 7, 3); g.fillRect(x - 1, y - 3, 3, 7); return; }
    if (p.f === 'nuvem') { g.globalAlpha = Math.min(1, 6 * k, 5 * (1 - k)); for (const [i, j, r] of [[-12, 2, 9], [0, -2, 12], [12, 2, 9], [4, 5, 9]]) { g.fillStyle = c; g.beginPath(); g.ellipse(x + i, y + j, r, r * 0.7, 0, 0, 7); g.fill(); } g.fillStyle = '#b8c4e8'; g.fillRect(x - 8, y - 7, 10, 2); g.globalAlpha = 1; return; }
    const r = Math.max(1, Math.round(p.r * (1 - k * 0.55))), a = x - (r >> 1), b = y - (r >> 1); if (r < 4) { g.fillRect(a, b, r, r); return; } const q = r > 6 ? 2 : 1; g.fillRect(a + q, b, r - q * 2, r); g.fillRect(a, b + q, r, r - q * 2); if (p.brilho) { g.fillStyle = p.c[0]; g.fillRect(a + q, b + q, r >> 1, (r >> 1) - (q > 1 ? 1 : 0)); }
  };
  // o que fica NO CHÃO (círculo, anel, marca, poça, rachadura) entra na imagem antes dos bichos: o mundo.js chama com os pontos da tela
  const CHAO = new Set(['circulo', 'marca', 'mancha', 'anel', 'racha', 'lotus']); let cs = null, gs = null;
  const tom = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  // a marca que fica (queimado, geada, chão molhado), pontilhada para se misturar ao chão
  const marca = (o, W, H, p) => {
    const x0 = Math.round(p.x), y0 = Math.round(p.y), R = p.r; if (!p.pt) { p.pt = []; for (let j = -Math.ceil(R * 0.46); j <= R * 0.46; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i, j / 0.46) / R + Math.sin(i * 0.7 + p.s) * 0.06 + Math.sin(j * 1.3 + i * 0.3) * 0.07; if (d <= 1) p.pt.push(i, j, (((((x0 + i) & 3) * 5 + ((y0 + j) & 3) * 7) & 15) / 16) / (1.15 - d), d < 0.6 ? 0 : 1); } p.tons = p.c.map(tom); }
    const k = p.t / p.v, al = Math.min(1, k / 0.08) * Math.min(1, (1 - k) / 0.55), q = p.pt; for (let n = 0; n < q.length; n += 4) { if (q[n + 2] > al) continue; const x = x0 + q[n], y = y0 + q[n + 1]; if (x < 0 || y < 0 || x >= W || y >= H) continue; const c = p.tons[q[n + 3]], e = (y * W + x) * 4; o[e] = c[0]; o[e + 1] = c[1]; o[e + 2] = c[2]; }
  };
  const porBaixo = (o, W, H) => {
    const ps = pts.filter((p) => p.t >= 0 && (p.sob || CHAO.has(p.f))); if (!ps.length) return; let x0 = W, y0 = H, x1 = 0, y1 = 0, tem = false;
    for (const p of ps) { if (p.f === 'marca') { marca(o, W, H, p); continue; } tem = true; const r = p.sob ? 60 : p.r * 1.35 + 14, h = p.sob ? 60 : r * 0.62 + 8; x0 = Math.min(x0, p.x - r); x1 = Math.max(x1, p.x + r); y0 = Math.min(y0, p.y - h); y1 = Math.max(y1, p.y + h); }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(W, Math.ceil(x1)); y1 = Math.min(H, Math.ceil(y1)); const w = x1 - x0, h = y1 - y0; if (!tem || w < 1 || h < 1) return;
    if (!cs || cs.width !== W || cs.height !== H) { cs = document.createElement('canvas'); cs.width = W; cs.height = H; gs = cs.getContext('2d', { willReadFrequently: true }); } else gs.clearRect(0, 0, W, H);
    for (const p of ps) if (p.f !== 'marca') forma(gs, p, Math.min(1, p.t / p.v)); gs.globalAlpha = 1; const d = gs.getImageData(x0, y0, w, h).data;
    for (let q = 0, e = 3; q < h; q++) for (let i = 0, m = ((y0 + q) * W + x0) * 4; i < w; i++, e += 4, m += 4) { const a = d[e]; if (!a) continue; const k = a / 255; o[m] += (d[e - 3] - o[m]) * k; o[m + 1] += (d[e - 2] - o[m + 1]) * k; o[m + 2] += (d[e - 1] - o[m + 2]) * k; }
  };
  const porCima = (g, AW, AH) => { // depois que o mundo pintou o cenário e os bichos
    g.textAlign = 'center'; g.lineJoin = 'round'; if (L) segueBichos(AW); let ql = 0, muita = 0; for (const p of pts) if (p.t >= 0 && p.luz) muita++; muita = muita > 3 ? Math.sqrt(3 / muita) : 1; for (const p of pts) if (p.t >= 0 && p.luz && (!leve || ql++ < 5)) { const k = Math.min(1, p.t / p.v); luz(g, p.corluz ?? p.cor ?? 'luz', p.x, p.y, p.luz * (0.85 + 0.15 * Math.sin(p.t * 38)), (p.forca ?? 0.8) * muita * Math.min(1, k / 0.12) * Math.min(1, (1 - k) / 0.6)); }
    for (const a of A) {
      const u = L?.u[a.k]; if (!u || a.foi || L.fim) continue;
      if (a.vida <= 0) { if (!u.nosso) continue; g.font = '16px "Jersey 15",monospace'; g.fillStyle = '#fff8d8'; g.strokeStyle = '#1c1024'; g.lineWidth = 3; for (const f of [0, 0.5]) { const z = (T * 0.5 + a.k * 0.3 + f) % 1; g.globalAlpha = 1 - z; g.strokeText('z', a.x + 14 + z * 8, a.y - 32 - z * 20); g.fillText('z', a.x + 14 + z * 8, a.y - 32 - z * 20); } g.globalAlpha = 1; continue; }
      if (u.ef.escudo || u.ef.defende || u.ef.provoca || u.ef.espelho) { const c = u.ef.espelho ? '#d8b0ff' : u.ef.provoca ? '#ffd84c' : '#a8f0ff', h = alto(a); g.strokeStyle = c; g.lineWidth = 2; g.globalAlpha = 0.6 + 0.3 * Math.sin(T * 4); g.beginPath(); g.ellipse(a.x, a.y - h * 0.42, h * 0.52, h * 0.58, 0, 0, 7); g.stroke(); g.fillStyle = c; g.globalAlpha *= 0.16; g.fill(); g.globalAlpha = 0.9; g.fillStyle = '#ffffff'; const q = T * 1.6; g.fillRect(Math.round(a.x + Math.cos(q) * h * 0.52), Math.round(a.y - h * 0.42 + Math.sin(q) * h * 0.58), 3, 3); g.globalAlpha = 1; }
      if (u.ef.forte && Math.random() < 0.12) pts.push({ x: a.x + (Math.random() - 0.5) * 30, y: a.y - 4, vx: 0, vy: -46, g: 0, t: 0, v: 0.6, r: 3, c: CORES.fogo }); if (u.ef.agil && Math.random() < 0.12) pts.push({ x: a.x - 14, y: a.y - Math.random() * 34, vx: -50, vy: 0, g: 0, t: 0, v: 0.3, r: 3, c: CORES.agua });
      if (u.ef.fraco) for (const f of [0, 2.1, 4.2]) { g.fillStyle = '#fff4b0'; const q = T * 4 + f; g.fillRect(Math.round(a.x + Math.cos(q) * 14) - 1, Math.round(a.y - alto(a) + Math.sin(q) * 5), 3, 3); }
      if (a.tonto) for (const f of [0, 2.1, 4.2]) { const q = T * 3.4 + f, x = Math.round(a.x + Math.cos(q) * 19), y = Math.round(a.y - alto(a) * 0.86 + Math.sin(q) * 6); for (const [c, r] of [['#1c1024', 5], ['#ffd84c', 4], ['#fffbe0', 2]]) { g.fillStyle = c; g.fillRect(x - r, y - (r > 2 ? 1 : 0), r * 2 + 1, r > 2 ? 3 : 1); g.fillRect(x - (r > 2 ? 1 : 0), y - r, r > 2 ? 3 : 1, r * 2 + 1); } }
      if (a.k === ativo) seta(g, a.x, a.y - alto(a) - 5, '#ffd84c'); else if (mira?.includes(a.k)) { const so = foco === null || foco === a.k; seta(g, a.x, a.y - alto(a) - 5, u.nosso ? '#8cf09c' : '#ff7860'); if (so) { g.strokeStyle = u.nosso ? '#8cf09c' : '#ff7860'; g.lineWidth = 2; g.globalAlpha = 0.65 + 0.35 * Math.sin(T * 7); g.beginPath(); g.ellipse(a.x, a.y - 2, 24, 10, 0, 0, Math.PI); g.stroke(); g.globalAlpha = 1; } }
    }
    for (const p of pts) if (p.t >= 0 && !p.sob && !CHAO.has(p.f)) forma(g, p, Math.min(1, p.t / p.v));
    for (const m of impactos) { // o clarão do choque: uma estrela de pontas finas e um risco
      const k = m.t / m.v, r = m.r * (0.5 + k * 0.8); for (const [c, q, l] of [['#1c1024', 1.12, 7], [m.c, 1, 4.6], ['#ffffff', 0.72, 2.6]]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 16; i++) { const an = (i / 16) * 6.283 + m.an, R_ = i % 2 ? l * (1 - k) * 1.6 : r * q * (i % 4 ? 0.62 : 1); g.lineTo(m.x + Math.cos(an) * R_, m.y + Math.sin(an) * R_); } g.globalAlpha = 1 - k * k; g.fill(); } g.globalAlpha = 1;
    }
    if (clarao > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(0.34, clarao * 0.5); g.fillStyle = corClarao; g.fillRect(0, 0, AW, AH); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    for (const n of nums) { const k = n.t, y = n.y - (k < 0.16 ? k * 130 : 21 - Math.min(1, (k - 0.16) * 5) * 5) - Math.max(0, k - 0.7) * 20; g.globalAlpha = Math.min(1, (1.1 - k) * 4); g.font = `${Math.round(n.tam * (k < 0.1 ? 1.5 : 1))}px "Jersey 15",monospace`; g.lineWidth = 4; g.strokeStyle = '#1c1024'; const x = Math.max(24, Math.min(AW - 24, n.x)); g.strokeText(n.s, x, y); g.fillStyle = n.cor; g.fillText(n.s, x, y); } g.globalAlpha = 1;
  };
  // ── os efeitos ──
  const rd = (n) => (Math.random() * 2 - 1) * n, poe = (o) => { if (leve && !o.fim && ((!o.f && Math.random() < 0.55) || (o.f === 'quadros' && /chama|fumo|gota/.test(o.q) && Math.random() < 0.35) || (['risco', 'pingo', 'floco', 'folha'].includes(o.f) && Math.random() < 0.45))) return; pts.push({ vx: 0, vy: 0, g: 0, t: 0, v: 0.5, r: 3, ...o }); };
  const numero = (a, s, cor = '#fff', tam = 24) => nums.push({ x: a.x + rd(5), y: Math.max(tam > 30 ? 46 : 0, a.y - alto(a) * 0.8), s: String(s), cor, tam, t: 0 });
  const estoura = (a, e, n = 22, f = 1) => { for (let i = 0; i < n; i++) { const k = Math.random() * 6.283, v = (40 + Math.random() * 110) * f; poe({ x: a.x, y: meio(a), vx: Math.cos(k) * v, vy: Math.sin(k) * v - 40, g: 260, v: 0.35 + Math.random() * 0.4, r: 3 + Math.random() * 3, c: CORES[e], f: e === 'folha' ? 'folha' : undefined, s: i, chao: a.y, brilho: true }); } };
  const brilha = (a, e, n = 22) => { for (let i = 0; i < n; i++) poe({ x: a.x + rd(22), y: a.y - Math.random() * 16, vy: -34 - Math.random() * 50, t: -Math.random() * 0.35, v: 0.75, r: 2 + Math.random() * 3, c: CORES[e] }); };
  const desenho = (q, x, y, cor, o = {}) => poe({ f: 'quadros', q, x, y, cor, v: { bum: 0.8, bum2: 0.7, chama: 0.42, chama2: 0.42, chama3: 0.42, fumo: 0.75, fumo2: 0.75, labareda: 1, labareda2: 1, coroa: 0.62, coluna: 0.9, gota: 0.36, gota2: 0.36, gelo: 1, choque: 0.38, lume: 0.55, tornado: 1.05, garra: 0.24 }[q], ...o });
  const acende = (x, y, r, cor, o = {}) => poe({ f: 'luz', x, y, luz: r, corluz: cor, v: 0.6, ...o });
  const VIVO = { fogo: ['#f0501c', '#ffe070'], agua: ['#1c4ca8', '#48a8f0'], folha: ['#3c7c3c', '#a8e060'], terra: ['#5c3828', '#946c48'], ceu: ['#4048b0', '#98ccff'], luz: ['#e0a040', '#fff0a0'] }, SUJA = { fogo: ['#2c2028', '#4c3430'], agua: ['#3c6c9c', '#5c94b8'], ceu: ['#2c2848', '#48486c'], terra: ['#5c4030', '#80603c'], folha: ['#3c7038', '#5c9444'], luz: ['#e8d088', '#d8c878'] };
  // o choque de uma skill: cada elemento bate do seu jeito. Os simples ficam só com a estrela e as faíscas
  const explode = (b, el_, forte, cor) => {
    const e = ['gelo', 'nuvem', 'fumaca', 'esporo', 'lama'].includes(cor) ? cor : el_, x = b.x, y = meio(b); acende(x, b.y - 8, forte ? 128 : 86, e, { v: forte ? 0.75 : 0.5, forca: 1.1 }); if (forte) poe({ f: 'marca', x, y: b.y, r: 30, s: x, v: 2.6, c: SUJA[e] ?? SUJA[el_] });
    if (e === 'fogo') { desenho(forte ? 'bum' : 'bum2', x + rd(3), y - (forte ? 6 : 2), 'fogo'); for (let i = 0; i < (forte ? 9 : 5); i++) poe({ x, y, vx: rd(170), vy: -60 - Math.random() * 130, g: 380, v: 0.6, r: 3, c: ['#fffbe0', '#ffa830', '#f06020', '#a82c28'], chao: b.y + 3 }); }
    else if (e === 'agua') { desenho('coroa', x, b.y + 3, 'agua'); if (forte) desenho('coroa', x, b.y + 3, 'agua', { t: -0.1, vira: true }); for (let i = 0; i < (forte ? 7 : 4); i++) desenho('gota' + (i % 2 ? '' : 2), x, y, 'agua', { vx: rd(130), vy: -70 - Math.random() * 90, g: 380, v: 0.45 }); }
    else if (e === 'lama') { desenho('coroa', x, b.y + 4, 'lama'); }
    else if (['gelo', 'nuvem', 'fumaca', 'esporo'].includes(e)) { for (let i = 0; i < 6; i++) { const an = (i / 6) * 6.283; desenho(i % 2 ? 'fumo' : 'fumo2', x + Math.cos(an) * 10, y + Math.sin(an) * 8, e, { sob: e === 'gelo', vx: Math.cos(an) * 58, vy: Math.sin(an) * 34 - 8, freia: 0.35, vira: i > 2 }); } for (let i = 0; i < 9; i++) poe({ f: e === 'gelo' ? 'floco' : undefined, x, y, an: rd(3), vx: rd(130), vy: rd(110) - 30, g: 130, v: 0.6, r: e === 'gelo' ? 5 : 3, c: e === 'gelo' ? ['#ffffff', '#a4e4fc', '#5cb4e8'] : e === 'esporo' ? ['#ffffe0', '#e0f898', '#b8a8f8'] : e === 'fumaca' ? CORES.fogo : CORES.ceu }); }
    else if (e === 'folha') { desenho('lume', x, y, 'folha', { v: 0.42 }); for (let i = 0; i < (forte ? 26 : 14); i++) poe({ f: 'folha', s: i, x, y, vx: rd(170), vy: -50 - Math.random() * 110, g: 210, v: 0.8, r: 3 + Math.random() * 3, c: ['#e4ffc0', '#a8e060', '#54a044', '#2c6038'] }); }
    else if (e === 'terra') { for (let i = 0; i < (forte ? 5 : 3); i++) desenho(i % 2 ? 'fumo' : 'fumo2', x + (i - (forte ? 2 : 1)) * 15, b.y - 8 - (i % 2) * 9, 'terra', { vx: (i - (forte ? 2 : 1)) * 26, vy: -14, t: -i * 0.03, vira: i % 3 === 0 }); for (let i = 0; i < (forte ? 14 : 7); i++) poe({ f: 'pedra', x: x + rd(10), y: b.y - 5, vx: rd(130), vy: -110 - Math.random() * 140, g: 460, v: 0.65, r: 2 + Math.random() * 3, chao: b.y + 3 }); }
    else if (e === 'ceu') { desenho('choque', x, y, 'ceu'); if (forte) desenho('choque', x, y, 'ceu', { t: -0.12, vira: true }); for (let i = 0; i < 10; i++) poe({ x, y, vx: rd(190), vy: rd(120) - 60, g: 260, v: 0.4, r: 2, c: ['#ffffff', '#fffbc0', '#98ccff'] }); }
    else { desenho('lume', x, y, 'luz'); for (let i = 0; i < (forte ? 9 : 5); i++) poe({ f: 'estrela', x: x + rd(32), y: y + rd(28), r: 12, t: -Math.random() * 0.25, v: 0.42, c: ['#ffffff', '#fff8c4', '#ffe070'] }); }
  };
  // antes da skill: o círculo do elemento se abre no chão, e a luz sobe por quem prepara
  const prepara = (a, x, grande) => { const e = x.el; poe({ f: 'circulo', cor: e, x: a.x, y: a.y - 1, r: grande ? 44 : 31, v: grande ? 1.35 : 1.05, luz: grande ? 96 : 66, forca: grande ? 0.75 : 0.5 }); for (let i = 0; i < (grande ? 22 : 11); i++) { const an = Math.random() * 6.283, r = grande ? 40 : 28; poe({ x: a.x + Math.cos(an) * r, y: a.y + Math.sin(an) * r * 0.46, vy: -46 - Math.random() * 50, t: -Math.random() * 0.6, v: 0.55, r: 2 + Math.random() * 2, c: [VIVO[e][1], VIVO[e][0]] }); } };
  const bate = (a, el_, forte) => { impactos.push({ x: a.x + rd(4), y: meio(a) + rd(4), r: forte ? 40 : 27, an: Math.random() * 0.8, t: 0, v: 0.2, c: CORES[el_][1] }); congela = forte ? 0.11 : 0.06; };

  const impacto = (b, cor) => { impactos.push({ x: b.x + rd(8), y: meio(b) + rd(8), r: 18, an: Math.random(), t: 0, v: 0.15, c: '#ffe884' }); b.branco = 0.06; if (b.anim !== 'cansado' && !L?.u[b.k].ef.provoca) toca(b, 'apanha'); som.toca(um('bate', 3), { v: 0.4, r: 1.15, ...lado(b) }); };
  const lado = (a) => ({ p: (a.x / tela.width - 0.5) * 1.1 }), um = (n, k) => n + (1 + Math.floor(Math.random() * k));

  const golpe = criaGolpes({ desenho, acende, poe, dorme, toca, som: (n, o) => som.toca(n, o), lado, meio, alto, move, voz, impacto, mexe: (f) => { treme = Math.max(treme, f); }, pisca: (f) => { clarao = Math.max(clarao, f); }, escurece: (f) => { escuroQuer = f; }, get vel() { return apressa ? vel / 0.3 : vel; } });

  // ── fichas e a fila das vezes ──
  // os nossos três ficam sempre no canto (rosto, vida, fôlego), e no pé de cada um só a barrinha; o adversário leva nome e vida no pé, e um balão em cima com o que vai fazer e em quem
  const montaFichas = () => { etiquetas.replaceChildren(); equipe.replaceChildren(); fichas = L.u.map((u) => { const f = el('div', 'etq ' + (u.nosso ? 'nosso' : 'dele')), nome = el('b'), nv = el('span', 'nv'), barra = el('span', 'vida'), en = el('span'), pe = el('div', 'pips'), bal = el('div', 'plano'), t = el('div', 'topo'), i = el('span'); barra.append(en); t.append(i, nome, nv); f.append(t, barra); let c = null; if (u.nosso) { c = el('div', 'cartao'); const cara = el('span', 'moldura'), tx = el('span', 'txt'), b2 = el('span', 'vida'), en2 = el('span'), num = el('i', 'num'), n2 = el('b'), v2 = el('i', 'nv'), l = el('span', 'topo'); b2.append(en2); l.append(n2, v2); const meio_ = el('span', 'linha'); meio_.append(pe, num); tx.append(l, b2, meio_); c.append(cara, tx); equipe.append(c); c.p = { cara, en2, num, n2, v2, fig: -1 }; f.replaceChildren(barra); } else etiquetas.append(bal); const eq = el('div', 'eq'); if (!u.nosso) f.append(eq); etiquetas.append(f); return { f, i, nome, nv, en, pe, bal, c, eq }; }); };
  const cor3 = (p) => (p > 0.5 ? 'a' : p > 0.22 ? 'b' : 'c'), alvoDe = (u) => { const x = R.GOLPES[u.plano.id], casco = L.u.find((o) => o.nosso && o.ef.provoca); return x.alvo === 'um' && casco ? casco : u.plano.alvo === null ? null : L.u[u.plano.alvo]; };
  // as três fichas do canto: rosto, vida e fôlego. `v` = a vida que a tela já contou
  const cartoes = (vidas) => L.u.forEach((u, i) => { const f = fichas[i]; if (!f.c) return; const [vi, fig] = vidas(u, i), p = Math.max(0, vi / u.max), c = f.c.p; if (c.fig !== fig) { c.fig = fig; c.cara.replaceChildren(rosto(fig)); } f.c.dataset.e = u.el; c.n2.textContent = u.nome; c.n2.classList.toggle('longo', u.nome.length > 7); c.v2.textContent = 'Nv ' + u.nivel; c.en2.style.width = p * 100 + '%'; c.en2.dataset.n = cor3(p); c.num.textContent = `${Math.max(0, vi)}/${u.max}`; f.c.classList.toggle('ja', i === ativo); f.c.classList.toggle('fora', vi <= 0); f.pe.setAttribute('aria-label', `fôlego ${u.folego} de ${R.FOLEGO_MAX}`); f.pe.replaceChildren(...Array.from({ length: R.FOLEGO_MAX }, (_, k) => el('i', k < u.folego ? 'c' : ''))); });
  const mostra = () => {
    cartoes((u, i) => [A[i].vida, A[i].fig]);
    L.u.forEach((u, i) => { const f = fichas[i], a = A[i], p = Math.max(0, a.vida / u.max); f.i.replaceChildren(ico(u.el, 'mini')); f.nome.textContent = u.nome; f.nv.textContent = 'Nv ' + u.nivel; f.en.style.width = p * 100 + '%'; f.en.dataset.n = cor3(p); f.f.classList.toggle('fora', a.vida <= 0); f.f.classList.toggle('ja', i === ativo);
      if (!u.nosso) { const x = R.GOLPES[u.plano.id], b = alvoDe(u), foi = a.vida <= 0; f.bal.hidden = f.f.hidden = foi; f.bal.title = foi ? '' : `${u.nome} vai usar ${x.nome} em ${x.alvo === 'todos' ? 'todos os três' : x.alvo === 'si' ? 'si' : b?.nome ?? ''}`; f.eq.setAttribute('aria-label', `equilíbrio ${a.firme} de ${a.firmeza}`); f.eq.replaceChildren(...Array.from({ length: a.firmeza }, (_, k) => el('i', k < a.firme ? 'c' : ''))); f.f.classList.toggle('caido', !!a.tonto);
        if (a.tonto) { f.bal.title = `${u.nome} caiu: leva mais dano até se levantar`; f.bal.classList.remove('forte'); f.bal.replaceChildren(ico('tonto', 'mini'), el('b', '', 'Caiu!')); return; }
        f.bal.classList.toggle('forte', !!x.forte || R.pesado(u, u.plano.id)); f.bal.replaceChildren(ico(!x.poder ? 'defesa' : x.custo || x.forte || x.alvo === 'todos' ? x.el : 'forca', 'mini'), ...(x.alvo === 'todos' ? L.u.filter((o) => o.nosso && o.vida > 0) : x.alvo === 'si' || !b ? [] : [b]).map((o) => rosto(o.fig))); } });
    pintaFila(L.fim ? [] : R.fila(L));
  };
  // a fila das vezes; com `prev`, como ela ficaria depois da ação apontada (a volta de quem age ganha um aro)
  const pintaFila = (us, prev = null) => {
    filaEl.classList.toggle('previa', !!prev); filaEl.replaceChildren(...us.slice(0, 7).map((u, i) => { const e = el('span', (u.nosso ? 'nosso' : 'dele') + (i ? '' : ' ja')), n = u.nome.match(/ (\d)$/)?.[1]; e.title = u.nome; e.append(rosto(u.fig)); if (prev && i && u.k === prev.k && us.findIndex((o, j) => j && o.k === prev.k) === i) e.classList.add('volta'); if (prev ? u.ef.tombado : A[u.k]?.tonto) e.classList.add('tonto'); if (n) e.append(el('b', '', n)); return e; }));
  };
  // as etiquetas andam junto com os bichos, a cada quadro
  const segueBichos = (AW) => { const k = tela.clientWidth / AW; A.forEach((a, i) => { const f = fichas[i]; if (!f || !a.x) return; const x = Math.round(a.x * k), pe = Math.round((a.y + 5) * k), al = a.foi ? 0 : a.some; f.f.style.transform = `translate(${x}px,${pe}px) translateX(-50%)`; f.f.style.opacity = al; if (!a.nosso) { f.bal.style.transform = `translate(${x - Math.round((a.fig === 37 ? 46 : 25) * k)}px,${Math.round((a.y - Math.min(46, alto(a)) * 0.8) * k)}px) translate(-100%,-50%)`; f.bal.style.opacity = al; } }); };
  const conta = async (ev) => {
    for (let i = 0; i < ev.length; i++) {
      const e = ev[i], a = A[e.k];
      if (e.tipo === 'golpe') {
        const x = R.GOLPES[e.id], bs = e.alvos.map((k) => A[k]), grande = x.poder >= 28 || x.custo >= 4; diz(`${e.nome} usa ${x.nome}!`); reto(a); a.casaX = a.x; // cada golpe tem a sua cena: golpes.js
        if (x.custo || x.forte) escuroQuer = grande ? 0.52 : 0.34; ult = x; corCena = CENAS[e.id]?.[2]?.cor; corClarao = VIVO[x.el][1]; if (x.custo || x.forte) prepara(a, x, grande);
        await golpe(e.id, a, bs);
        if (x.poder && grande) { treme = Math.max(treme, 0.6); clarao = Math.max(clarao, x.el === 'ceu' || x.el === 'luz' ? 0.55 : 0.25); }
        if (x.cura) for (const b of bs) for (let q = 0; q < 6; q++) poe({ ...(q === 0 && { luz: 70, corluz: 'folha', forca: 0.7 }), f: 'mais', x: b.x + rd(18), y: b.y - 8 - Math.random() * 20, vy: -34, t: -q * 0.09, v: 0.8, c: ['#d8ffd0', '#8cf09c', '#4cc868'] });
        if (!x.poder) { volta(a); a.pressa = 10; a.tx = a.ty = 0; }
      }
      if (e.tipo === 'dano') {
        a.vida = e.vida; volta(a, 60); toca(a, e.meio && e.vida > 0 ? 'protege' : e.vida > 0 ? (e.forte ? 'tomba' : 'apanha') : 'cai'); if (!e.meio) { const D = a.nosso ? -1 : 1; void move(a, { gi: D * (e.forte ? 0.24 : 0.12), ex: 0.9, ey: 1.08, alto: e.forte ? 13 : 3 }, 70, 'freia').then(() => move(a, { gi: 0, ex: 1.08, ey: 0.9, alto: 0 }, 130, 'acelera')).then(() => move(a, { ex: 1, ey: 1 }, 110)); } a.branco = 0.13; a.pressa = 26; a.tx = (a.nosso ? -1 : 1) * (e.meio ? 4 : e.forte ? 16 : 10); bate(a, e.el, e.forte); som.toca(e.forte ? 'forte' : um('bate', 3), { v: e.meio ? 0.5 : 1, r: 0.95 + Math.random() * 0.1, ...lado(a) }); if (e.meio) som.toca('escudo', { v: 0.6, ...lado(a) }); else som.toca(um('dor', 3), { v: 0.7, t: 0.09, r: R.evoluida(a.fig) ? 0.85 : 1.05, ...lado(a) }); treme = Math.max(treme, e.forte ? 0.5 : 0.22); if (e.meio) estoura(a, e.el, 12, 0.8); else if (ult && (ult.custo || ult.forte)) explode(a, e.el, e.forte, corCena); else estoura(a, e.el, 14, 1); numero(a, e.n, e.forte ? '#ffe060' : '#fff', e.forte ? 34 : 25); mostra();
        if (e.meio) diz('A proteção segurou metade.'); else if (e.tombado) diz('Pegou caído! O dano foi bem maior.'); else if (e.forte) diz('Acertou em cheio!'); else if (e.combina) diz('O elemento ajudou um pouco.'); else if (e.resiste) diz('O elemento resistiu um pouco.');
        const junto = ev.slice(i + 1).find((o) => o.tipo === 'dano' || o.tipo === 'texto'); if (junto?.tipo === 'dano') { await dorme(150); a.pressa = 9; a.tx = 0; continue; }
        await dorme(230); escuroQuer = 0; for (const o of A) { if (!o.foi) { const longe = Math.abs(o.ox) > 26; if (longe || (o !== a && typeof ANIM[o.anim][2] !== 'string' && !['parado', 'cansado', 'protege'].includes(o.anim))) { toca(o, 'volta'); if (longe) o.arco = 1; } volta(o); o.pressa = 10; o.tx = o.ty = 0; } } await dorme(400);
      }
      if (e.tipo === 'cansou') { som.toca(L.u[e.k].nosso ? 'cansa' : 'foge', { t: L.u[e.k].nosso ? 0 : 0.4, ...lado(a) }); if (L.u[e.k].nosso) { if (a.anim !== 'cai') toca(a, 'cansado'); diz(`${e.nome} cansou e sentou.`); } else { diz(`${e.nome} foi descansar no mato.`); await dorme(420); a.foi = true; a.pressa = 2.4; a.tx = 74; a.arco = 1; const some = async () => { for (let k = 0; k < 12; k++) { a.some = 1 - k / 12; if (k % 4 === 0) a.arco = 0.9; await dorme(50); } a.some = 0; }; void some(); } mostra(); await dorme(620); }
      if (e.tipo === 'cura') { a.vida = e.vida; if (e.n) { som.toca('bom', lado(a)); numero(a, '+' + e.n, '#8cf09c', 26); brilha(a, 'folha', 14); toca(a, 'pulinho'); } mostra(); await dorme(300); }
      if (e.tipo === 'efeito') { som.toca(e.bom ? 'bom' : 'ruim', { v: 0.8, ...lado(a) }); numero(a, e.t, e.bom ? '#a8f0ff' : '#d8b0ff', 18); mostra(); await dorme(200); }
      if (e.tipo === 'abala') { a.firme = e.firme; som.toca('escudo', { v: 0.55, r: 1.5, ...lado(a) }); for (let q = 0; q < 7; q++) poe({ x: a.x, y: a.y - 4, vx: rd(90), vy: -40 - Math.random() * 70, g: 300, v: 0.45, r: 4, c: ['#fffbe0', '#a8dcff', '#4c86dc'] }); mostra(); const p = fichas[e.k].eq; p.classList.remove('bate'); void p.offsetWidth; p.classList.add('bate'); await dorme(e.firme ? 150 : 60); }
      if (e.tipo === 'tomba') { a.tonto = true; a.firmeza = L.u[e.k].firmeza; reto(a); toca(a, 'cansado'); congela = 0.16; treme = Math.max(treme, 0.8); clarao = Math.max(clarao, 0.35); som.toca('forte', { r: 0.7, ...lado(a) }); som.toca('ruim', { t: 0.08, ...lado(a) }); poe({ f: 'anel', x: a.x, y: a.y - 2, r: 60, v: 0.5, c: ['#fffbe0', '#a8dcff', '#4c86dc'] }); estoura(a, 'luz', 26, 1.2); numero(a, 'CAIU!', '#ffe060', 34); diz(e.perdeu ? `${e.nome} perdeu o equilíbrio e largou ${e.perdeu}!` : `${e.nome} perdeu o equilíbrio e caiu!`); mostra(); await dorme(900); }
      if (e.tipo === 'levanta') { a.tonto = false; a.firme = L.u[e.k].firme; a.firmeza = L.u[e.k].firmeza; toca(a, 'pulinho'); a.arco = 1; som.toca('acorda', { v: 0.7, ...lado(a) }); diz(`${e.nome} se levantou, mais firme.`); mostra(); await dorme(620); }
      if (e.tipo === 'fase') { a.firme = e.firme; a.firmeza = e.firme; reto(a); toca(a, 'junta'); escuroQuer = 0.55; diz(`${e.nome} respira fundo...`); voz(a.fig, { r: 0.8, ...lado(a) }); for (let q = 0; q < 5; q++) poe({ f: 'anel', x: a.x, y: a.y - 2, r: 90 - q * 9, t: -q * 0.14, v: 0.6, c: CORES[L.u[e.k].el] }); await dorme(850); treme = 1; clarao = 0.5; estoura(a, L.u[e.k].el, 60, 1.6); toca(a, 'solta'); numero(a, 'Mais firme!', '#ffe060', 26); diz(`${e.nome} não vai desistir! Ficou mais firme e mais rápido.`); mostra(); await dorme(1100); escuroQuer = 0; }
      if (e.tipo === 'acorda') { som.toca('acorda'); toca(a, 'pulinho'); a.branco = 0.3; }
      if (e.tipo === 'texto') { diz(e.t); await dorme(700); }
    }
    escuroQuer = 0;
    L.u.forEach((u, i) => { A[i].vida = u.vida; A[i].tonto = u.vida > 0 && !!u.ef.tombado; A[i].firme = u.firme; A[i].firmeza = u.firmeza; const a = A[i], quer = descansa(u); if (!a.foi) { volta(a); a.pressa = 10; a.tx = a.ty = 0; if (typeof ANIM[a.anim][2] !== 'string' && a.anim !== quer) toca(a, quer); } }); mostra(); await dorme(170);
  };

  // ── as escolhas ──
  let clicado = null; tela.addEventListener('click', (ev) => { if (!L) return; apressa = true; if (!clicado) return; const r = tela.getBoundingClientRect(), x = ((ev.clientX - r.left) * tela.width) / r.width, y = ((ev.clientY - r.top) * tela.height) / r.height; let m = null; for (const a of A) { if (!clicado.ks.includes(a.k)) continue; const d = Math.hypot(a.x - x, a.y - 22 - y); if (d < 34 && (!m || d < m[0])) m = [d, a.k]; } if (m) clicado.f(m[1]); });
  const aponta = (lista, sobre, titulo, extra, cede) => new Promise((ok) => {
    mira = lista.map((u) => u.k); foco = null; diz(titulo, '', ...(extra ? [extra] : [])); const fim = (k) => { mira = foco = null; clicado = null; limpa(); if (cede) mostra(); ok(k); }; cede?.(lista[0].k); clicado = { ks: mira, f: fim };
    botoes([...lista.map((u) => ({ t: u.nome, ...sobre(u), el: u.el, barra: u.vida / u.max, foto: u.fig, sobre: (q) => { foco = q ? u.k : null; if (q) cede?.(u.k); }, v: u.k })), { t: 'Voltar', ico: 'voltar', cl: 'aux', v: null }], fim, 'alvo');
  });
  // até o nível 5, uma linha ensina a ler a luta: quem caiu, quem prepara golpe pesado, e para que serve o golpe simples
  const conselho = (u) => {
    if (u.nivel > 5) return ''; const ds = L.u.filter((o) => !o.nosso && o.vida > 0), c = ds.find((o) => o.ef.tombado), p = ds.find((o) => R.pesado(o, o.plano.id));
    if (c) return `${c.nome} caiu: leva 60% a mais. Hora do golpe forte!`; if (p) return `${p.nome} prepara golpe pesado: proteja o alvo ou derrube antes.`; return 'Golpe simples tira as marcas azuis. Sem elas, o adversário cai.';
  };
  const minhaVez = async (u) => {
    let avisou = false;
    for (;;) {
      mostra(); diz(`O que ${u.nome} vai fazer?`); const c = conselho(u); avisoEl.hidden = !c; avisoEl.textContent = c; if (!avisou) { avisou = true; som.toca('vez'); }
      const ve = (ac) => { const r = R.previa(L, ac); pintaFila([u, ...r.fila], u); return r; }, primeiro = (id) => { const l = R.alvosDe(L, u, id); return { tipo: 'golpe', id, alvo: l && l[0].k }; }, olha = (ac) => (q) => { if (q) ve(ac()); else mostra(); };
      const ops = u.golpes.map((id) => { const x = R.GOLPES[id]; return { t: x.nome, s: x.poder ? `Dano ${x.poder}${x.alvo === 'todos' ? ' ×3' : ''}` : x.cura ? 'Cura' : 'Ajuda', dica: `${x.diz} ${x.custo ? `Gasta ${x.custo} de fôlego.` : 'Devolve 2 de fôlego.'}${R.abala(id) ? ` Abala ${R.abala(id)} do equilíbrio.` : ''}`, abala: R.abala(id), sobre: R.podeUsar(u, id) ? olha(() => primeiro(id)) : undefined, el: x.el, ico: x.el, custo: x.custo, nao: !R.podeUsar(u, id), v: { tipo: 'golpe', id } }; });
      const tem = Object.values(L.itens).reduce((a, b) => a + b, 0);
      ops.push({ t: 'Proteger', dica: 'Metade do dano até a próxima vez, e devolve 2 de fôlego. De um golpe pesado, passa só um terço.', sobre: olha(() => ({ tipo: 'defender' })), ico: 'defesa', cl: 'aux', v: { tipo: 'defender' } }, { t: 'Mochila', dica: `${tem} ${tem === 1 ? 'item' : 'itens'} para usar na luta.`, ico: 'mochila', cl: 'aux', nao: !tem, v: 'item' }, { t: 'Sair da luta', dica: 'Volta para o caminho, sem ganhar nada.', nao: L.semFuga, ico: 'sair', cl: 'aux', v: { tipo: 'fugir' } });
      let v = await escolhe(ops, 'golpes'); apressa = false;
      if (v === 'item') { diz('O que usar?'); const id = await escolhe([...Object.entries(R.ITENS).map(([k, x]) => ({ t: `${x.nome} ×${L.itens[k] ?? 0}`, s: x.diz, ico: k, nao: !L.itens[k] || !R.alvosItem(L, k).length, v: k })), { t: 'Voltar', ico: 'voltar', cl: 'aux', v: null }], 'alvo'); if (!id) continue; const k = await aponta(R.alvosItem(L, id), (o) => ({ s: `${o.vida}/${o.max} · fôlego ${o.folego}` }), 'Em quem?'); if (k === null) continue; v = { tipo: 'item', id, alvo: k }; }
      if (v.tipo === 'golpe') { const lista = R.alvosDe(L, u, v.id), x = R.GOLPES[v.id]; if (lista) { let k = lista[0].k; if (lista.length > 1) k = await aponta(lista, (o) => { if (x.alvo === 'aliado') return { s: `${o.vida}/${o.max} de vida` }; const r = R.previa(L, { ...v, alvo: o.k }), m = r.cansa.includes(o.k) ? 'Deve cansar!' : r.tomba.includes(o.k) ? 'Vai cair!' : o.ef.tombado ? 'Caído: +60%' : null; return { s: m ?? `${R.ELEMENTOS[o.el].nome}${{ [R.COMBINA]: ' · +10%', [R.RESISTE]: ' · −10%' }[R.encaixe(x.el, o.el)] ?? ''}`, bom: !!m }; }, `${x.nome}: em quem?`, x.diz, (k) => ve({ ...v, alvo: k })); if (k === null) continue; v.alvo = k; } }
      ativo = -1; avisoEl.hidden = true; await conta(R.age(L, v)); return;
    }
  };
  const evolucao = async (a, f, antes) => { // as formas ganhas são para sempre
    diz(`${antes} está brilhando...`); void som.vinheta('evolui'); const de = a.fig, para = R.figDe(f); toca(a, 'junta'); escuroQuer = 0.6; a.tx = a.ty = 0; poe({ f: 'anel', x: a.x, y: a.y, r: 60, v: 0.8, c: CORES.luz });
    for (let i = 0; i < 20; i++) { a.fig = i % 2 ? para : de; a.branco = 9; for (let j = 0; j < 7; j++) { const k = Math.random() * 6.283; pts.push({ x: a.x + Math.cos(k) * 56, y: a.y - 24 + Math.sin(k) * 42, vx: -Math.cos(k) * 130, vy: -Math.sin(k) * 100, g: 0, t: 0, v: 0.4, r: 3, c: CORES.luz }); } await dorme(300 - i * 9); }
    a.fig = para; a.branco = 0; voz(para, { t: 0.5 }); clarao = 1; treme = 0.5; estoura(a, 'luz', 90); for (let q = 0; q < 12; q++) poe({ f: 'estrela', x: a.x + rd(46), y: meio(a) + rd(40), r: 14, t: -q * 0.06, v: 0.45, c: ['#ffffff', '#fff4b0', '#ffd860'] }); escuroQuer = 0; toca(a, 'alegre'); diz(`${antes} evoluiu! Agora é ${R.nomeDe(f)}!`, '', `${R.nomeDe(f)} começa no nível 1 e cresce enquanto estiver em uso.`); await segue('Que lindo!'); toca(a, 'parado');
  };
  // cada nível dá um treino: é ele que desenha o caminho da evolução
  const treino = async (f) => { while (f.pontos > 0) { const hoje = R.FORMAS[R.viraria(f)].nome; diz(`O que ${R.nomeDe(f)} vai treinar?`, '', f.forma ? 'O treino também abre formas novas. Veja os caminhos no menu.' : `Do jeito que está, viraria ${R.caminhos(f)[0].id === R.viraria(f) ? hoje : 'uma forma ainda desconhecida'}. Veja os caminhos no menu.`); const n = R.numeros(f).map(Math.round), i = await escolhe(R.STATUS.map((t, k) => ({ t: `${t} ${n[k]}`, s: `+${R.TREINO[k]} · ${['aguenta mais', 'golpes de corpo', 'leva menos dano', 'age antes', 'skills e cura'][k]} · treinou ${f.treino[k]}`, ico: R.ICO_STATUS[k], som: 'treina', v: k })), 'tres treino'); R.treina(f, i); } };
  const decide = async (a, u, antes) => {
    const v = R.viraria(u.ref); diz(`${antes} está pronto para evoluir!`, '', 'A forma que ele ganhar é dele para sempre. Dá para esperar e treinar mais.');
    if (!(await escolhe([{ t: 'Evoluir agora', s: R.caminhos(u.ref)[0].id === v ? `Vai virar ${R.FORMAS[v].nome}` : 'Vai virar outra coisa...', ico: 'evoluir', cl: 'ouro acao', v: 1 }, { t: 'Esperar', s: 'Pergunto no próximo nível', ico: 'relogio', cl: 'aux', v: 0 }], 'tres'))) return;
    R.evolui(u.ref); await vira(a, u, antes); const x = R.GOLPES[R.FORMAS[v].golpe]; diz(`${u.nome} aprendeu ${x.nome}!`, '', `${R.ELEMENTOS[u.el].nome} · ${R.FORMAS[v].papel}`); await segue('Continuar', x.diz);
  };
  const vira = async (a, u, antes) => { await evolucao(a, u.ref, antes); u.nome = R.nomeDe(u.ref); u.fig = R.figDe(u.ref); u.el = R.dados(u.ref).el; u.max = R.vidaMax(u.ref); a.vida = R.vidaDe(u.ref); mostra(); };
  // uma forma a mais: ela é dele; usar agora ou depois, no menu
  const outraForma = async (a, u, id) => {
    const antes = u.nome, x = R.FORMAS[id]; R.ganhaForma(u.ref, id); void som.vinheta('nivel'); brilha(a, 'luz', 60); toca(a, 'alegre'); diz(x.fase === 2 ? `${antes} chegou à segunda evolução: ${x.nome}!` : `${antes} descobriu outra forma: ${x.nome}!`, '', `${R.ELEMENTOS[x.el].nome} · ${x.papel}. Cada forma tem o seu nível, e dá para trocar no menu, em Caminhos.`);
    const v = await escolhe([{ t: `Usar ${x.nome}`, s: `Começa no nível 1. Golpe: ${R.GOLPES[x.golpe].nome}`, ico: 'evoluir', cl: 'ouro acao', v: 1 }, { t: `Continuar como ${antes}`, s: 'Troco depois, no menu', ico: 'relogio', cl: 'aux', v: 0 }], 'tres'); if (v) { R.usa(u.ref, id); await vira(a, u, antes); } toca(a, 'parado');
  };
  // ── a festa e o resumo: quanto cada um ganhou, as moedas e o que se achou ──
  const resumo = async (p, ns, achou, extra) => {
    const cx = el('div', 'resumo'), tit = el('b', 'titulo', 'Vitória!'), linhas = el('div', 'linhas'), ganhos = el('div', 'ganhos'), passos_ = []; let pronto = false;
    for (const u of ns) {
      const c = el('div', 'quem'), cara = el('span', 'moldura'), tx = el('span', 'txt'), topo = el('span', 'topo'), nome = el('b', '', u.nome), nv = el('i', 'nv', 'Nv ' + u.nivel), mais = el('i', 'mais', '+0'), barra = el('span', 'vida xp'), en = el('span'), falta = el('small'), sobe = el('span', 'sobe', 'Subiu de nível!'); c.dataset.e = u.el; cara.append(rosto(u.fig)); barra.append(en); topo.append(nome, nv); tx.append(topo, barra, falta); c.append(cara, tx, mais, sobe); linhas.append(c); sobe.hidden = true;
      let n = u.ref.nivel, x = u.ref.xp, antes = 0; const q0 = u.ref.formas?.[u.ref.forma]; let nf = q0?.nivel ?? 0, xf = q0?.xp ?? 0; const pinta = () => { en.style.width = Math.min(100, (x / R.xpPara(n)) * 100) + '%'; falta.textContent = (n < R.NV_MAX ? `faltam ${Math.max(0, Math.ceil(R.xpPara(n) - x))} para o nível ${n + 1}` : 'nível máximo') + (nf ? ` · forma nível ${nf}` : ''); nv.textContent = 'Nv ' + n; }; pinta();
      passos_.push((q) => { const agora = Math.round(p.xp * q); x += agora - antes; xf += agora - antes; antes = agora; while (nf && nf < R.NV_MAX && xf >= R.xpPara(nf)) xf -= R.xpPara(nf++); mais.textContent = `+${agora} exp.`; while (n < R.NV_MAX && x >= R.xpPara(n)) { x -= R.xpPara(n); n++; if (sobe.hidden) { sobe.hidden = false; c.classList.add('subiu'); som.toca('ganhou', { v: 0.8 }); toca(A[u.k], 'pulinho'); brilha(A[u.k], 'luz', 30); } } pinta(); });
    }
    const moeda = el('span', 'ganho'), mo = el('b', '', '+0'); moeda.append(ico('moeda'), mo, ' moedas'); ganhos.append(moeda); passos_.push((q) => { mo.textContent = '+' + Math.round(p.moedas * q); });
    const caixas = achou.map((o) => { const e = R.EQUIPOS[o.id], g = el('span', 'ganho novo' + (e ? ' raro' : '')); g.append(ico(o.id), el('b', '', (e ?? R.ITENS[o.id]).nome), e ? el('small', '', R.textoEq(o.id) || e.diz) : ''); g.hidden = true; ganhos.append(g); return g; }); if (!achou.length) { const n = el('span', 'ganho nada', extra ?? 'Nenhum item desta vez.'); n.hidden = true; ganhos.append(n); caixas.push(n); }
    cx.append(tit, linhas, ganhos); arena.append(cx); arena.classList.add('fim'); som.toca('resumo', { v: 0.7 });
    const acaba = () => { if (pronto) return; pronto = true; for (const f of passos_) f(1); caixas.forEach((c) => { if (c.hidden && !c.classList.contains('nada')) som.toca('ganhou'); c.hidden = false; }); };
    void (async () => { await dorme(420); for (let i = 1; i <= 30 && !pronto; i++) { for (const f of passos_) f(i / 30); if (i % 2) som.toca('conta', { v: 0.5, r: 0.9 + i * 0.012 }); await dorme(42); } for (const c of caixas) { if (pronto) break; await dorme(260); if (pronto) break; c.hidden = false; if (!c.classList.contains('nada')) som.toca('ganhou'); } acaba(); })();
    diz(achou.length ? 'Olha só o que apareceu!' : 'Bom trabalho, time!'); await segue(); if (!pronto) { acaba(); diz('Bom trabalho, time!'); await segue(); } // o primeiro toque termina a contagem; o segundo segue viagem
    cx.remove(); arena.classList.remove('fim');
  };
  const confete = () => { const w = tela.width, h = tela.height; for (let i = 0; i < 70; i++) poe({ f: 'confete', s: i, x: Math.random() * w, y: -8, vx: rd(18), vy: 46 + Math.random() * 40, onda: 6, t: -Math.random() * 2.2, v: h / 60, c: ['#ffd84c', '#ff7c94', '#6cd0ff', '#8ce07c', '#ffffff', '#ff9c40'] }); };
  const colhe = async (campo) => {
    const p = R.premio(L), ns = L.u.filter((u) => u.nosso), achou = campo.premio ? [] : R.achados(L); R.contaLuta(L); R.guardaVida(L); for (const u of ns) { const a = A[u.k]; if (!u.vida) u.ref.vida = Math.round(u.max * 0.2); a.vida = R.vidaDe(u.ref); volta(a); } ativo = -1; mostra(); // quem cansou levanta com um pouco de vida
    som.musica(null, { s: 0.25 }); void som.vinheta('vitoria'); const tm = setTimeout(() => { if (L) som.musica('resumo', { s: 0.8, doComeco: true }); }, 7200); diz('Vocês venceram!'); apressa = false; arena.classList.add('festa'); await campo.festeja?.(); // o time corre para perto do herói, e todos pulam juntos
    for (const u of ns) { const a = A[u.k]; toca(a, 'festa'); a.t0 = T; voz(a.fig, { v: 0.6, t: a.k * 0.14, ...lado(a) }); } confete(); await dorme(1900); await resumo(p, ns, achou, campo.premio); for (const a of A) if (a.nosso) toca(a, 'parado'); campo.sossega?.();
    for (const u of ns) {
      const antes = u.nome, v0 = R.numeros(u.ref).map(Math.round), r = R.ganha(u.ref, p.xp), a = A[u.k]; u.max = R.vidaMax(u.ref); a.vida = R.vidaDe(u.ref);
      if (r.niveis) {
      const v1 = R.numeros(u.ref).map(Math.round); toca(a, 'alegre'); void som.vinheta('nivel'); voz(a.fig, { t: 0.35 }); brilha(a, 'luz', 40); u.nivel = u.ref.nivel; u.max = R.vidaMax(u.ref); a.vida = R.vidaDe(u.ref); mostra();
      const novos = r.aprendeu; diz(`${antes} chegou ao nível ${u.ref.nivel}!`, '', R.STATUS.map((n, i) => `${n} ${v0[i]} → ${v1[i]}`).join(' · ')); await segue('Continuar', novos.length ? 'Aprendeu ' + novos.map((id) => R.GOLPES[id].nome).join(' e ') : undefined); toca(a, 'parado');
      await treino(u.ref); if (!u.ref.forma && u.ref.nivel >= R.NV_EVOLUI) await decide(a, u, antes); u.max = R.vidaMax(u.ref); a.vida = R.vidaDe(u.ref); mostra();
      }
      if (r.estrela) { const x = R.GOLPES[R.FORMAS[u.ref.forma].golpe]; brilha(a, 'luz', 40); som.toca('bom'); diz(`${u.nome}, a forma, chegou ao nível ${R.nivelForma(u.ref)}!`, '', `${x.nome} ficou mais forte: ${'★'.repeat(R.estrelas(u.ref))}`); await segue(); }
      for (const id of R.abertas(u.ref).slice(0, 1)) await outraForma(a, u, id); // uma por luta
    }
    clearTimeout(tm); arena.classList.remove('festa'); return { ...p, achou };
  };
  const luta = async (time, mato, itens, campo, heroi) => { // campo.monta() some com todo mundo e devolve os seis atores já no lugar
    L = R.criaLuta(time, mato, itens); L.semFuga = !!campo.semFuga; nums = []; pts = []; impactos = []; escuro = escuroQuer = congela = 0; mira = null; ativo = -1; apressa = false; limpa(); semPainel();
    const ns = [...new Set(mato.map((m) => R.MATO[m.id]?.nome ?? ''))]; diz(campo.fala ?? `${ns.length > 1 ? ns.slice(0, -1).join(', ') + ' e ' + ns.at(-1) + ' querem' : `Três ${R.plural(ns[0])} querem`} brincar de luta!`);
    ativo = -1; montaFichas(); filaEl.replaceChildren(); cartoes((u) => [u.vida, u.fig]); arena.hidden = false; A = await campo.monta(L.u); A.forEach((a, k) => Object.assign(a, { k, nosso: k < 3, vida: L.u[k].vida, firme: L.u[k].firme, firmeza: L.u[k].firmeza, tonto: false, anim: L.u[k].vida > 0 ? 'parado' : 'cansado', t0: T - k * 0.21, quadro: 0, ox: k < 3 ? -70 : 70, oy: 0, tx: k < 3 ? -70 : 70, ty: 0, pressa: 7, branco: 0, some: 0, foi: false, tw: [], ...NEUTRO }));
    mostra();
    // cada time entra pelo seu lado, um depois do outro, correndo até o lugar
    const chega = async (a) => { a.tx = 0; a.arco = 1; if (a.vida > 0) { a.corre = true; toca(a, 'corrida'); } for (let i = 1; i <= 5; i++) { a.some = i / 5; await dorme(38); } await dorme(170); a.corre = false; if (a.vida > 0) { toca(a, 'pulinho'); voz(a.fig, { v: 0.6, ...lado(a) }); } a.pressa = 13; };
    for (const i of [0, 1, 2]) { void chega(A[i]); void chega(A[i + 3]); await dorme(120); } await dorme(440); diz(`${R.vez(L).nome} é mais rápido e começa.`); await dorme(560);
    while (!L.fim) { const u = R.vez(L); ativo = u.k; mostra(); if (u.nosso) await minhaVez(u); else { await dorme(260); ativo = -1; await conta(R.ageMato(L)); } }
    const como = L.fim; let p = null; if (como === 'venceu') p = await colhe(campo); else { R.contaLuta(L); R.guardaVida(L); if (como === 'perdeu') { som.musica(null, { s: 0.4 }); void som.vinheta('derrota'); diz(`Os três cansaram. ${heroi} leva todo mundo no colo para o Brás.`); await segue(); } }
    arena.hidden = true; L = null; A = []; return { como, moedas: p?.moedas ?? 0, achou: p?.achou ?? [] };
  };
  return { luta, passo, CENAS, conta: (ev) => conta(ev), A: () => A, porCima, porBaixo, get pts() { return pts; }, get leve() { return leve; }, dorme, estoura, brilha, get L() { return L; }, get treme() { return treme; }, get escuro() { return escuro; }, toca, get vel() { return vel; }, set vel(v) { vel = v; } };
}
