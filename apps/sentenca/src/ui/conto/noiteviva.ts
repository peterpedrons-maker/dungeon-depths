// A NOITE DA ESTRELA, NA TELA CHEIA (DESIGN.md §261): a criança aponta («VER»), a estrela enorme, os que a seguem com a cabeça; ela bate no canto da
// Casa, de perto e em câmera lenta (o clarão, a lasca, os blocos que voam, as rachaduras que descem pelas faces); a onda de poeira por cima da
// cidade; e o silêncio, com a luz fria dela escorrendo para dentro das rachaduras. NENHUM fogo na Casa (HISTORIA.md B9, B12): só o clarão.
import { rnd } from '../../scene/chalkdraw';
import { casaDado3d, cidade3d, lente, pontoCasa, Risco, type Cam } from './cidadeviva';
import { ceu, estrela, nuvens, plano3, plano4 } from './estrelaviva';
import { ABERTA, costas, mao3, PUNHO, tubo } from './gente';
import { caco, gx, gy, gz, junta, massa, rolo } from './pecasvivas';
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
  c.g[0].i = [...ceu(t, { anda: 0.6, esc: 1.5, ate: 60 }), ...nuvens(t + 34)];
  if (s > 0) c.g.splice(1, 0, { i: estrela(ex, ey, 0.2, 0.35 + s * 0.4, t, (0.35 + s * 0.4) * 11, 8) });
  const om = [82.6, 47];
  const co = [mix(87, 90, u), mix(52, 37.5, u)];
  const mao = [mix(85, 85.5, u) - u * 0.4 * t, mix(57, 26.5, u)];
  // o parapeito do terraço
  const par: VItem[] = [{ f: [[-4, 54], [124, 52], [124, 64], [-4, 64]], k: 0 }, { f: [[-4, 54], [124, 52], [124, 64], [-4, 64]], k: 0.2, t: 5 }, { p: [[-4, 54], [124, 52]], e: 0.9 }];
  for (let k = 0; k < 26; k++) par.push({ p: [[-4 + k * 5.2, 57.4], [-1.4 + k * 5.2, 55.4], [1.2 + k * 5.2, 57.4]], t: 1 });
  c.g.push(
    { i: par, ferve: 0 },
    // a criança, com o braço no ar (a manga e o corpo são uma coisa só), e a mão que aponta: só o indicador esticado
    { i: costas(76, 37 - 0.6 * u, 5.2, { cab: mix(4, -12, u), cabelo: 'coque', bordado: 1, vento: v, t, crianca: true, pano: [tubo([[om[0] - 2.4, om[1] + 1.6, 3], [mix(om[0], co[0], 0.5), mix(om[1], co[1], 0.5), 2.5], [...co, 2.2], [mix(co[0], mao[0], 0.2), mix(co[1], mao[1], 0.2), 2.25]])], pele: [tubo([[...co, 1.5], [mix(co[0], mao[0], 0.35), mix(co[1], mao[1], 0.35), 1.55], [...mao, 1]])] }), ferve: 2 },
    { i: [...(() => { const h = mao3(mao[0] - 1.2 * u, mao[1] - 2.2 * u + (1 - u) * 2.2, 3.1, { m: junta(gz(mix(180, 40, u)), junta(gx(12), gy(180))), dedos: [[6, 6, 4, 0], ...PUNHO.slice(1).map((d) => [d[0], d[1], d[2], d[3]] as [number, number, number, number])], pol: [[0.5, -0.3, 0.36], [0.3, -0.05, 0.6], [0.1, 0, 0.66]], manga: 0 }); return [...h.tras, ...h.frente]; })()], ferve: 3, treme: 0.1 },
    // o adulto, com o braço por cima dela e a mão no ombro
    { i: costas(42, 28 + 0.25 * Math.sin(t * 2), 8, { cab: mix(2, -9, de(t, 1.0, 1.6)), cabelo: 'tranca', bordado: 2, vento: v, t, pano: [tubo([[50, 43, 5], [55.5, 46.6, 4.2], [60.5, 48.6, 3.6], [62.6, 48.7, 3.4]])], pele: [tubo([[60.5, 48.6, 2.3], [64.5, 48.4, 2], [67.8, 47.2, 1.5]])] }), ferve: 2 },
    { i: [...(() => { const h = mao3(70.6, 46.6, 4.1, { m: junta(gz(-82), junta(gx(26), gy(180))), dedos: ABERTA.map(([p, q, r, a], n) => [p + 22, q + 16, r + 8, a * 0.4 + n * 0]), pol: [[0.55, -0.4, 0.16], [0.72, -0.12, 0.26], [0.74, 0.12, 0.36]], manga: 0 }); return [...h.tras, ...h.frente]; })()], ferve: 3, treme: 0.1 },
  );
  c.b = [{ w: ['ver'], x: 97, y: 15, tx: 82, ty: 31, s: 1.35, k: salta(t, 1.35, 1.65) }];
  return c;
};
// 2 · a estrela enorme
export const cometa = (t: number): VCena => ({ ...plano3(t), luz: 0.05 + 0.03 * Math.sin(t * 13) });
// 3 · ela passa por cima deles, da esquerda para a direita, e SAI pela direita: a Casa não aparece aqui (fica fora do quadro, para o lado de onde
// ela vai cair). Pedro, 22/12: com a Casa atrás, a estrela passava por cima dela e, no plano seguinte, «voltava e caía de novo»
export const passa = (t: number): VCena => {
  const q = plano4(t);
  const c = cidade3d(t + 33, { p: [-7, 13, -7], yaw: -47, pitch: -1, f: 60 }, -99, { so: true }).cena;
  const [céu, est, so, gente] = q.g;
  const E: [number, number, number] = [1.2, 60, 2];
  const chao: VItem[] = [{ f: [[-6, 50], [126, 50], [126, 64], [-6, 64]], k: 0 }, { f: [[-6, 50], [126, 50], [126, 64], [-6, 64]], k: 0.1, t: 4 }, { p: [[-6, 50], [126, 50]], t: 5 }];
  for (let k = 0; k < 9; k++) chao.push({ p: [[60 + (k - 4) * 15, 50], [60 + (k - 4) * 26, 64]], fino: true, t: 4 });
  // (só as casas longe: as de perto, no chão dos da frente, saem)
  return { g: [{ i: [...céu.i, ...nuvens(t + 41), ...est.i] }, ...c.g.slice(1), { i: chao, ferve: 0 }, { ...so, esc: E }, { ...gente, esc: E }], luz: (q.luz ?? 0) * 1.1 };
};
// 4 · do alto: ela entra pela esquerda, já descendo, e vai para a Casa. O corte vem ANTES do toque; o plano seguinte começa dali
const DO_ALTO: Cam = { p: [-3, 15, -12], yaw: 3, pitch: -4.5, f: 66 };
const VAI = 0.95;
export const vaiBater = (t: number): VCena => {
  const { cena, canto } = cidade3d(20 + t, DO_ALTO);
  const u = cl(t / VAI);
  const k = 0.26 + 0.57 * (0.6 * u + 0.4 * u * u); // (já entra na tela desde o 1º quadro)
  const [x0, y0] = [-10, -17];
  const x = mix(x0, canto.x, k);
  const y = mix(y0, canto.y, k);
  cena.g[0].i = [...ceu(20 + t, { ate: 40 }), ...nuvens(t + 43)];
  cena.g.push({ i: estrela(x, y, Math.atan2(canto.y - y0, canto.x - x0), mix(2.3, 1.7, k), t, 44, 18) });
  cena.luz = 0.05 + 0.08 * u;
  return cena;
};

// 5 · O GOLPE, de perto e devagar
const TOCA = 0.3;
export const golpe = (t: number, passo: number): VCena => {
  const b = t - TOCA;
  const canto = pontoCasa(0, 0, 40);
  const tr = b >= 0 ? 1.7 * Math.exp(-b * 4.2) : 0; // (treme no susto, e logo se aquieta)
  const c: Cam = { p: [canto[0] - 9 - 0.5 * t, canto[1] + 9 + 0.6 * t, canto[2] - 32 - 1.0 * t], yaw: 15, pitch: -21, f: 60 };
  const R = new Risco(c);
  const L = lente(c);
  const p0 = L.ponto(canto)!;
  const casa = casaDado3d(R, b > 0 ? { dano: cl(0.34 + 0.66 * suave(b / 2.2)), frio: 0.45 * suave((b - 1.3) / 2.6) } : {}, true);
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
  g.push({ i: [...ceu(t + 4, { ate: 60, esc: 1.3 }), ...nuvens(t + 44, b > 0 ? { furo: { x: p0.x, y: p0.y, r: 60 * (1 - Math.exp(-b * 1.6)), k: 1 } } : {}), ...baixo], ferve: 0 });
  // a luz que sai de dentro do canto (atrás dos cacos, na frente da Casa)
  g.push({ i: casa, ferve: 4, treme: 0.06 });
  const i: VItem[] = [];
  const fr: VItem[] = [];
  if (b < 0) {
    // (ela já vem perto: é a mesma descida do plano de antes, vista daqui)
    const k = mix(0.4, 1, cl(t / TOCA) ** 1.25);
    i.push(...estrela(mix(p0.x - 70, p0.x, k), mix(p0.y - 40, p0.y, k), Math.atan2(40, 70), 5.2, t, 74, 24));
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
    // a poeira que ferve no canto: rolos claros que se abrem e se desmancham
    for (let k = 0; k < 11; k++) {
      const a = -Math.PI * (0.02 + 0.96 * q());
      const d = (8 + 34 * q()) * (1 - Math.exp(-b * 1.3));
      const r = (3 + 5.5 * q()) * (0.45 + 0.75 * (1 - Math.exp(-b * 1.7)));
      const kk = cl(b * 7) * Math.exp(-b * 0.75);
      if (kk > 0.06) i.push(...rolo(p0.x + Math.cos(a) * d, p0.y + Math.sin(a) * d * 0.62 + 1.6 * b, r, k + 3, b, kk * 0.95));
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
// 6 · do alto, do mesmo lugar do plano 4: a ONDA. Um rolo de poeira nasce ao pé da Casa, vem por cima dos telhados, engole a praça e passa por nós;
// na frente dela voam os panos e as telhas; as nuvens se abrem em roda. (Pedro, 22/12: antes eram borrões pretos que pareciam pedras)
const CHEGA = 1.75; // (quando ela passa pela câmera)
export const onda = (t: number, passo: number): VCena => {
  const tr = 0.5 * Math.exp(-(((t - CHEGA) / 0.35) ** 2)) + 0.35 * Math.exp(-t * 3);
  const c: Cam = { ...DO_ALTO, yaw: 3 + tr * 0.5 * Math.sin(passo * 2.4), pitch: -4.5 + tr * 0.4 * Math.cos(passo * 3.1) };
  const b = t - 0.95; // (a gente se abaixa quando ela chega à praça)
  const { cena, canto, L } = cidade3d(20.95 + Math.min(t, 0.95), c, b, { dano: 1, frio: 0.45 + 0.05 * t });
  cena.g[0].i = [...ceu(20.95 + t, { ate: 40 }), ...nuvens(t + 46, { furo: { x: canto.x, y: canto.y, r: 34 + 26 * (1 - Math.exp(-t * 1.4)), k: 1 } })];
  const q = rnd(313);
  // a coluna de pó em cima do canto partido: uma coisa só, que sobe, se dobra no vento e se abre
  const cl0: [number, number, number][] = [];
  for (let k = 0; k < 15; k++) {
    const u = k / 14;
    const al = 5 + 11 * (1 - Math.exp(-t * 0.8));
    cl0.push([canto.x - 0.5 + Math.sin(k * 2.4 + t * 0.5) * (0.6 + 2.6 * u) - u * u * 5 * (0.4 + t * 0.35), canto.y - 0.6 - u * al, 1 + 2.5 * u + 0.3 * Math.sin(k * 3 + t)]);
  }
  cena.g.splice(2, 0, { i: massa(cl0, 0.9 * Math.exp(-t * 0.16), t * 0.6, { tons: [5, 0], e: 0.35 }), ferve: 4 });
  // a FRENTE da onda: um paredão de poeira que cresce ao se aproximar, em três fileiras que rolam; atrás dela, a cidade some no pó
  const i: VItem[] = [];
  const frente = mix(112, -10, suave(t / (CHEGA + 0.2)) ** 1.1);
  const forca = 1 - de(t, CHEGA - 0.15, CHEGA + 0.35);
  if (forca > 0.03)
    for (let f = 2; f >= 0; f--) {
      const z = frente + f * 5;
      if (z < c.p[2] + 4) continue;
      const alt = (3 + 14 * suave((55 - z) / 60)) * (0.62 + 0.28 * f);
      const passoX = 2.6 + 0.035 * Math.max(0, z);
      const lar = 18 + z * 1.05;
      const bs: [number, number, number][] = [];
      for (let m = -Math.ceil(lar / passoX); m <= Math.ceil(lar / passoX); m++) {
        const h = alt * (0.7 + 0.36 * Math.sin(m * 1.7 + f * 2) + 0.16 * Math.sin(m * 4.3 + t * 5));
        const p = L.ponto([m * passoX, h, z + 1.5 * Math.sin(m * 2.9 + f)]);
        if (p && p.x > -22 && p.x < 142) bs.push([p.x, p.y, Math.min(24, passoX * p.k * (0.78 + 0.3 * Math.abs(Math.sin(m * 5.1 + f))))]);
      }
      const ch = L.ponto([0, 0, z]);
      i.push(...massa(bs, 0.96 * forca, t * 2.2 + f, { tons: f === 0 ? [5, 2] : [5, 1], chao: ch ? ch.y + 1.5 : 70, e: 0.5 }));
    }
  // (o pó que já passou por cima dos telhados, entre a Casa e a frente)
  const hz = L.ponto([0, 6, Math.max(6, frente + 14)]);
  if (hz && t < CHEGA) cena.g.push({ i: [{ f: [[-6, 22], [126, 22], [126, hz.y], [-6, hz.y]], k: 0.3 * de(t, 0.1, 0.8), t: 5, v: true }], ferve: 0 });
  cena.g.push({ i, ferve: 3 });
  // o que ela arranca e traz na frente: panos, telhas, folhas; cada coisa com o risco do vento
  const v: VItem[] = [];
  for (let k = 0; k < 26; k++) {
    const t0 = CHEGA - 0.75 + q() * 0.9;
    const u = (t - t0) / 0.85;
    const a = (k / 26) * TAU + q();
    const g = q();
    if (u <= 0 || u >= 1) continue;
    const d = 6 + 88 * u * u;
    const x = 60 + Math.cos(a) * d;
    const y = 27 + Math.sin(a) * d * 0.62;
    const r = (0.35 + 2.3 * u) * (0.6 + 0.7 * g);
    v.push({ p: [[60 + Math.cos(a) * d * 0.86, 27 + Math.sin(a) * d * 0.62 * 0.86], [60 + Math.cos(a) * d * 0.97, 27 + Math.sin(a) * d * 0.62 * 0.97]], fino: true, reto: true, t: 5 });
    if (k % 3 === 0) {
      // (um pano que se dobra)
      const w = Math.sin(t * 17 + k);
      v.push({ f: [[x - r * 1.4, y - r * 0.6 * w], [x, y - r * 0.8], [x + r * 1.5, y + r * 0.5 * w], [x + r * 1.1, y + r], [x - r * 0.2, y + r * 0.5], [x - r * 1.2, y + r * 0.9]], k: 0.75, t: 1 }, { p: [[x - r * 1.4, y - r * 0.6 * w], [x, y - r * 0.8], [x + r * 1.5, y + r * 0.5 * w]], c: true });
    } else {
      const g2 = t * 9 + k;
      const f = [[-1, -0.55], [1, -0.55], [1, 0.55], [-1, 0.55]].map(([m, n]) => [x + (m * Math.cos(g2) - n * Math.sin(g2)) * r * 0.8, y + (m * Math.sin(g2) + n * Math.cos(g2)) * r * 0.8]);
      v.push({ f, k: 0.85, t: k % 3 === 1 ? 1 : 5 }, { p: [...f, f[0]], fino: true });
    }
  }
  // dentro dela: a tela inteira fica só grão claro, com riscos que passam; e vai limpando
  const den = Math.exp(-(((t - CHEGA - 0.1) / (t < CHEGA + 0.1 ? 0.22 : 0.62)) ** 2));
  if (den > 0.03) {
    v.push({ f: [[-6, -12], [126, -12], [126, 62], [-6, 62]], k: 0.62 * den, t: 5, v: true }, { f: [[-6, -12], [126, -12], [126, 62], [-6, 62]], k: 0.4 * den, t: 1, v: true });
    for (let k = 0; k < 46 * den; k++) {
      const a = q() * TAU;
      const d0 = 12 + 70 * ((q() + t * 1.9) % 1);
      v.push({ p: [[60 + Math.cos(a) * d0, 27 + Math.sin(a) * d0 * 0.62], [60 + Math.cos(a) * d0 * 1.2, 27 + Math.sin(a) * d0 * 0.75]], fino: true, reto: true, t: 2 });
    }
  }
  // e o pó que fica no ar e assenta
  if (t > CHEGA) for (let k = 0; k < 70; k++) v.push({ dot: [q() * 124 - 2 + 2 * Math.sin(t + k), ((q() * 72 + (t - CHEGA) * 5 * q()) % 72) - 10, 0.16 + 0.22 * q()], t: k % 3 ? 5 : 1 });
  cena.g.push({ i: v });
  cena.luz = 0.32 * Math.exp(-t * 2.6);
  return cena;
};

// 7 · o silêncio: de costas, os três; a Casa ao fundo, com o canto partido; a luz fria escorre pelas rachaduras e some lá dentro
export const silencio = (t: number): VCena => {
  const v = 0.1 + 0.08 * Math.sin(t * 1.5);
  const c = cidade3d(40, { p: [1, 11, 45 + 0.5 * t], yaw: 7.5, pitch: 7.5, f: 80 }, 9, { dano: 1, frio: cl(0.62 + t / 7), so: true }).cena;
  c.g[0].i = [...ceu(t, { ate: 60, anda: 0.3, esc: 1.3 }), ...nuvens(t + 52, { furo: { x: 52, y: 8, r: 58 - 3 * t, k: 1 } })];
  const r = rnd(58);
  const po: VItem[] = Array.from({ length: 80 }, () => {
    const x = r() * 124 - 2 + 1.5 * Math.sin(t * 0.9 + r() * 9);
    const y = ((r() * 72 + t * (1.6 + r() * 2.6)) % 72) - 10;
    return { dot: [x, y, 0.16 + r() * 0.24], t: r() < 0.5 ? 5 : 1 };
  });
  const vira = de(t, 1.9, 2.6);
  const vira2 = de(t, 2.5, 3.2);
  // (a criança dá um passo para junto dela, e o braço dela a envolve)
  const ab = de(t, 1.7, 2.8);
  const kx = 81 + 3.5 * de(t, 1.5, 2.6);
  const ky = 45 - 2.4 * de(t, 0.9, 1.9);
  const mo = [mix(90, kx - 1.6, ab), mix(66, ky + 11.6, ab)];
  const cv = [mix(88, 90.5, ab), mix(58, 53.5, ab)];
  c.g.push(
    { i: po, ferve: 0 },
    { i: costas(17, 33 - 1.6 * de(t, 0.2, 1.4), 8, { cab: mix(8, -4, de(t, 0.2, 1.2)) + 14 * vira, cabelo: 'coque', bordado: 2, vento: v, t }), ferve: 3 },
    { i: costas(kx, ky, 5.2, { cab: mix(16, 0, de(t, 0.9, 1.8)) + 12 * ab, cabelo: 'curto', bordado: 1, vento: v, t, crianca: true }), ferve: 3 },
    { i: costas(105, 31 - 1.8 * de(t, 0.4, 1.6), 8.6, { cab: mix(-10, 0, de(t, 0.4, 1.4)) - 13 * vira2, cabelo: 'tranca', bordado: 2, vento: v, t, pano: ab > 0 ? [tubo([[95.5, 49, 5.2], [mix(95, 91.5, ab), 52.5, 4.4], [...cv, 3.8], [mix(cv[0], mo[0], 0.25), mix(cv[1], mo[1], 0.25), 3.5]])] : undefined, pele: ab > 0 ? [tubo([[mix(cv[0], mo[0], 0.2), mix(cv[1], mo[1], 0.2), 2.3], [mix(cv[0], mo[0], 0.6), mix(cv[1], mo[1], 0.6), 2], [...mo, 1.6]])] : undefined }), ferve: 3 },
    { i: ab > 0 ? (() => { const h = mao3(mo[0] - 2.6, mo[1] - 0.6, 4.2, { m: junta(gz(-98), junta(gx(26), gy(180))), dedos: ABERTA.map(([p, q, r, z]) => [p + 22, q + 16, r + 8, z * 0.4]), pol: [[0.55, -0.4, 0.16], [0.72, -0.12, 0.26], [0.74, 0.12, 0.36]], manga: 0, esq: true } as Parameters<typeof mao3>[3]); return [...h.tras, ...h.frente]; })() : [], ferve: 3, treme: 0.1 },
  );
  c.luz = 0.06 * (1 - suave(t / 2));
  return c;
};
