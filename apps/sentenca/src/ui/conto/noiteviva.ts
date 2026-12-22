// A NOITE DA ESTRELA, NA TELA CHEIA (DESIGN.md §261): a criança aponta («VER»), a estrela enorme, os que a seguem com a cabeça; ela bate no canto da
// Casa, de perto e em câmera lenta (o clarão, a lasca, os blocos que voam, as rachaduras que descem pelas faces); a onda de poeira por cima da
// cidade; e o silêncio, com a luz fria dela escorrendo para dentro das rachaduras. NENHUM fogo na Casa (HISTORIA.md B9, B12): só o clarão.
import { rnd } from '../../scene/chalkdraw';
import { bateNaCidade, BATE, casaDado3d, cidade3d, lente, pontoCasa, Risco, type Cam } from './cidadeviva';
import { bracoGrosso, ceu, costas, estrela, plano3, plano4 } from './estrelaviva';
import { caco } from './pecasvivas';
import { cl, de, mix, roda, salta, suave, type VCena, type VGrupo, type VItem } from './vivo';

const TAU = Math.PI * 2;
const vento = (t: number, f = 1) => f * (0.28 + 0.22 * Math.sin(t * 3.1 - 3.6) + 0.1 * Math.sin(t * 7.3 - 9));

// 1 · de costas, num terraço por cima da cidade: a criança levanta o braço; a estrela aparece e começa a andar
export const vejam = (t: number): VCena => {
  const c = cidade3d(t + 30, { p: [-1, 12.5, -5], yaw: -9, pitch: 0.5, f: 62 }).cena;
  const u = salta(t, 0.7, 1.15);
  const v = vento(t, 1.3);
  const s = Math.max(0, t - 0.5);
  const ex = 10 + s * 5 + s * s * 3.4;
  const ey = 2 + s * 1.1 + s * s * 0.4;
  c.g[0].i = [...ceu(t, { anda: 0.6, esc: 1.5, ate: 60 })];
  if (s > 0) c.g.splice(1, 0, { i: estrela(ex, ey, 0.2, 0.35 + s * 0.4, t, (0.35 + s * 0.4) * 11, 8) });
  const om = [82.6, 47];
  const co = [mix(87, 90, u), mix(52, 37.5, u)];
  const mao = [mix(85, 85.5, u) - u * 0.4 * t, mix(57, 26.5, u)];
  // o parapeito do terraço
  const par: VItem[] = [{ f: [[-4, 54], [124, 52], [124, 64], [-4, 64]], k: 0 }, { f: [[-4, 54], [124, 52], [124, 64], [-4, 64]], k: 0.2, t: 5 }, { p: [[-4, 54], [124, 52]], e: 0.9 }];
  for (let k = 0; k < 26; k++) par.push({ p: [[-4 + k * 5.2, 57.4], [-1.4 + k * 5.2, 55.4], [1.2 + k * 5.2, 57.4]], t: 1 });
  c.g.push(
    { i: par, ferve: 0 },
    { i: costas(42, 28 + 0.25 * Math.sin(t * 2), 8, { cab: mix(2, -9, de(t, 1.0, 1.6)), cabelo: 'tranca', bordado: 2, vento: v, t }), ferve: 2 },
    { i: costas(76, 37 - 0.6 * u, 5.2, { cab: mix(4, -12, u), cabelo: 'coque', bordado: 1, vento: v, t, crianca: true }), ferve: 2 },
    { i: [...bracoGrosso([om, co, mao], 1.9), { f: roda(mao[0], mao[1], 1.35, 10), k: 1 }, { p: [mao, [mao[0] - 2.6 * u, mao[1] - 2.4 * u + (1 - u) * 1.5]], e: 0.75 }], ferve: 2 },
    { i: [...bracoGrosso([[54.5, 42], [61.5, 48.6], [68.4, 47.2]], 2.8), { f: roda(69.2, 46.9, 1.9, 10), k: 1 }, { p: [[69.4, 46.2], [72.4, 46.6]], e: 0.8 }, { p: [[69.4, 47.4], [72.2, 48]], e: 0.8 }], ferve: 2 },
  );
  c.b = [{ w: ['ver'], x: 97, y: 15, tx: 82, ty: 31, s: 1.35, k: salta(t, 1.35, 1.65) }];
  return c;
};
// 2 · a estrela enorme
export const cometa = (t: number): VCena => ({ ...plano3(t), luz: 0.05 + 0.03 * Math.sin(t * 13) });
// 3 · ela passa por cima deles
export const passa = (t: number): VCena => {
  const q = plano4(t);
  const c = cidade3d(t + 33, { p: [-3, 2.2, 3], yaw: 2, pitch: 7, f: 60 }, -99, { so: true }).cena;
  const [céu, est, so, gente] = q.g;
  const E: [number, number, number] = [1.2, 60, 2];
  const chao: VItem[] = [{ f: [[-6, 50], [126, 50], [126, 64], [-6, 64]], k: 0 }, { f: [[-6, 50], [126, 50], [126, 64], [-6, 64]], k: 0.1, t: 4 }, { p: [[-6, 50], [126, 50]], t: 5 }];
  return { g: [{ i: [...céu.i, ...est.i] }, ...c.g.slice(1), { i: chao, ferve: 0 }, { ...so, esc: E }, { ...gente, esc: E }], luz: (q.luz ?? 0) * 1.1 };
};
// 4 · do alto: ela vai cair na Casa
export const vaiBater = (t: number, passo: number): VCena => bateNaCidade(Math.min(t, BATE - 0.02), passo);

// 5 · O GOLPE, de perto e devagar
const TOCA = 0.5;
export const golpe = (t: number, passo: number): VCena => {
  const b = t - TOCA;
  const canto = pontoCasa(0, 0, 40);
  const tr = b >= 0 ? 2.4 * Math.exp(-b * 2.3) : 0;
  const c: Cam = { p: [canto[0] - 9 - 0.6 * t, canto[1] + 9 + 0.7 * t, canto[2] - 31 - 1.1 * t - (b > 0 ? 3 * (1 - Math.exp(-b * 5)) : 0)], yaw: 15, pitch: -21, f: 60 };
  const R = new Risco(c);
  const L = lente(c);
  const p0 = L.ponto(canto)!;
  const casa = casaDado3d(R, b > 0 ? { dano: cl(0.12 + 0.88 * (1 - Math.exp(-b * 1.15))), frio: cl((b - 1.1) / 2.4) } : {}, true);
  const g: VGrupo[] = [];
  const q = rnd(6161);
  // a cidade lá embaixo, pequena: as janelas e os telhados
  const baixo: VItem[] = [];
  const blocos = Array.from({ length: 170 }, () => [canto[0] - 95 + q() * 230, canto[2] - 26 + q() * 190, 4 + q() * 5, 3 + q() * 4, q()]).sort((m, n) => n[1] - m[1]);
  for (const [x, z, w, h, l] of blocos) {
    const ps = [L.ponto([x, 0, z]), L.ponto([x, h, z]), L.ponto([x + w, h, z]), L.ponto([x + w, 0, z]), L.ponto([x + w, h, z + 5]), L.ponto([x, h, z + 5])];
    if (ps.some((p) => !p || p.z < 14)) continue;
    const [a, d, e, f, m, n] = ps.map((p) => [p!.x, p!.y]);
    if (d[1] > 66) continue;
    const far = z > canto[2] + 60;
    baixo.push({ f: [a, d, n, m, e, f], k: 0 }, { f: [d, n, m, e], k: 0.22, t: 4 }, { p: [a, d, n, m, e, f], fino: true, t: far ? 4 : 5 }, { p: [d, e], fino: true, t: far ? 4 : 5 });
    if (l < 0.6) baixo.push({ f: [[mix(a[0], f[0], l * 0.9 + 0.15), mix(a[1], d[1], 0.4)], [mix(a[0], f[0], l * 0.9 + 0.15), mix(a[1], d[1], 0.75)], [mix(a[0], f[0], l * 0.9 + 0.3), mix(a[1], d[1], 0.75)], [mix(a[0], f[0], l * 0.9 + 0.3), mix(a[1], d[1], 0.4)]], k: 1, t: 6 });
  }
  g.push({ i: ceu(t + 4, { ate: 60, esc: 1.3 }).concat(baixo), ferve: 0 });
  // a luz que sai de dentro do canto (atrás dos cacos, na frente da Casa)
  g.push({ i: casa, ferve: 4, treme: 0.06 });
  const i: VItem[] = [];
  const fr: VItem[] = [];
  if (b < 0) {
    const k = cl(t / TOCA) ** 1.6;
    i.push(...estrela(mix(-34, p0.x, k), mix(-30, p0.y, k), Math.atan2(p0.y + 30, p0.x + 34), 5.2, t, 74, 24));
    // (a sombra dos blocos já se acende antes do toque)
  } else {
    const F = Math.exp(-b * 1.5);
    // os raios que saltam do canto
    for (let k = 0; k < 40; k++) {
      const a = (k / 40) * TAU + (q() - 0.5) * 0.16;
      const l1 = mix(5, 34 + 60 * q(), 1 - Math.exp(-b * 6));
      const l0 = l1 * mix(0.1, 0.95, 1 - Math.exp(-b * 1.9));
      if (l1 - l0 > 1.2 && F > 0.12) i.push({ p: [[p0.x + Math.cos(a) * l0, p0.y + Math.sin(a) * l0], [p0.x + Math.cos(a) * l1, p0.y + Math.sin(a) * l1]], e: 1.5 * F * (0.4 + q()), reto: true });
    }
    // duas rodas de choque
    for (const [at, v] of [[0, 90], [0.16, 64]]) {
      const bb = b - at;
      if (bb < 0 || bb > 1.1) continue;
      const r = v * (1 - Math.exp(-bb * 2.2));
      const p = roda(p0.x, p0.y, r, 60, r * 0.7);
      for (let n = 0; n + 1 < p.length; n++) if ((n * 7 + passo) % 5) i.push({ p: [p[n], p[n + 1]], e: 1.1 * (1 - bb / 1.1), reto: true, t: bb > 0.5 ? 5 : 1 });
    }
    // a poeira que ferve no canto
    for (let k = 0; k < 26; k++) {
      const a = q() * TAU;
      const d = (6 + 34 * q()) * (1 - Math.exp(-b * 1.5));
      const r = (1.5 + 4.6 * q()) * (0.5 + 0.7 * (1 - Math.exp(-b * 2)));
      const kk = 0.5 * Math.exp(-b * 0.95) * cl(b * 9);
      if (kk > 0.05) i.push({ f: roda(p0.x + Math.cos(a) * d, p0.y + Math.sin(a) * d * 0.7 + 2.4 * b, r, 10, r * 0.85), k: kk, t: k % 3 ? 0 : 5 });
    }
    // os blocos: três grandes, muitos médios, e a farinha
    const bl = 1 - Math.exp(-b * 1.25); // (o susto passa e eles ficam boiando, em câmera lenta)
    for (let k = 0; k < 34; k++) {
      const a = -Math.PI * (0.02 + 1.12 * q()) - 0.05;
      const v = (18 + 62 * q()) * (k < 3 ? 0.55 : 1);
      const r = k < 3 ? 5.4 - k : k < 14 ? 1.7 + 1.6 * q() : 0.6 + 0.8 * q();
      const x = p0.x + Math.cos(a) * v * bl;
      const y = p0.y + Math.sin(a) * v * 0.72 * bl + 7.5 * b * b;
      (r > 1.6 ? fr : i).push(...caco(x, y, r, b * (1 + 2.4 * q()) + k, k + 40));
      // (cada bloco grande arrasta um fio de pó)
      if (r > 1.6) for (let m = 1; m < 5; m++) i.push({ dot: [x - Math.cos(a) * m * 2.2, y - Math.sin(a) * m * 1.8, 0.5 - m * 0.07], t: 5 });
    }
    for (let k = 0; k < 90; k++) {
      const a = q() * TAU;
      const v = (14 + 70 * q()) * bl;
      i.push({ dot: [p0.x + Math.cos(a) * v, p0.y + Math.sin(a) * v * 0.75 + 5 * b * b * q(), 0.2 + 0.4 * q()], t: b > 1.4 ? 5 : k % 9 ? 1 : 7 });
    }
    if (b < 0.25) i.push({ f: roda(p0.x, p0.y, 30 - b * 70, 26), k: 1, t: 9 });
  }
  g.push({ i }, { i: fr, ferve: 2 });
  const dx = tr * Math.sin(passo * 2.4);
  const dy = tr * Math.cos(passo * 3.1);
  for (const x of g) (x.dx = dx), (x.dy = dy);
  return { g, luz: b < 0 ? 0.14 * cl(t / TOCA) : b < 0.17 ? 1 : 0.8 * Math.exp(-(b - 0.17) * 2.3) };
};
// 6 · do alto outra vez: a onda chega à cidade
export const onda = (t: number, passo: number): VCena => bateNaCidade(BATE + 0.22 + t, passo);

// 7 · o silêncio: de costas, os três; a Casa ao fundo, com o canto partido; a luz fria escorre pelas rachaduras e some lá dentro
export const silencio = (t: number): VCena => {
  const v = 0.1 + 0.08 * Math.sin(t * 1.5);
  const c = cidade3d(40, { p: [1, 11, 45 + 0.5 * t], yaw: 7.5, pitch: 7.5, f: 80 }, 9, { dano: 1, frio: cl(0.25 + t / 3.6), so: true }).cena;
  c.g[0].i = ceu(t, { ate: 60, anda: 0.3, esc: 1.3 });
  const r = rnd(58);
  const po: VItem[] = Array.from({ length: 80 }, () => {
    const x = r() * 124 - 2 + 1.5 * Math.sin(t * 0.9 + r() * 9);
    const y = ((r() * 72 + t * (1.6 + r() * 2.6)) % 72) - 10;
    return { dot: [x, y, 0.16 + r() * 0.24], t: r() < 0.5 ? 5 : 1 };
  });
  const vira = de(t, 1.9, 2.6);
  const vira2 = de(t, 2.5, 3.2);
  c.g.push(
    { i: po, ferve: 0 },
    { i: costas(17, 33 - 1.6 * de(t, 0.2, 1.4), 8, { cab: mix(8, -4, de(t, 0.2, 1.2)) + 14 * vira, cabelo: 'coque', bordado: 2, vento: v, t }), ferve: 3 },
    { i: costas(105, 31 - 1.8 * de(t, 0.4, 1.6), 8.6, { cab: mix(-10, 0, de(t, 0.4, 1.4)) - 13 * vira2, cabelo: 'tranca', bordado: 2, vento: v, t }), ferve: 3 },
    { i: costas(81, 45 - 2.4 * de(t, 0.9, 1.9), 5.2, { cab: mix(16, 0, de(t, 0.9, 1.8)) + 8 * vira2, cabelo: 'curto', bordado: 1, vento: v, t, crianca: true }), ferve: 3 },
  );
  c.luz = 0.06 * (1 - suave(t / 2));
  return c;
};
