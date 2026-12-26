// O CAMPO DE MANHÃ (o final Absolver; a única vez que se vê o mundo lá fora): o céu com as nuvens, as colinas com a névoa baixa entre elas, as árvores, o capim que o vento penteia,
// as flores raras e três pássaros. Nada disto usa luz de verdade: o sol está pintado (baixo, à direita, à frente de quem olha), e por isso cada coisa tem um lado claro e um escuro.
// Quem olha está em volta de (0;1,6;0) e olha para −z. Os azimutes contam-se de −z, positivos para a direita (+x).
import * as THREE from 'three';
import { fbm, noise3, pxTex } from '../fundo';
import { acaso, limita, passa, V } from './base';

export const uT = { value: 0 };
const RAD = Math.PI / 180;
const SOL_AZ = 30; // (graus) onde o céu é mais claro
const SOL = V(0.8, 0.5, -0.34).normalize(); // de onde vem a luz pintada
const cor = (h: string | number) => new THREE.Color(h);

// o terreno: raso no pátio, e depois ondas largas
export function relevo(x: number, z: number) {
  const r = Math.hypot(x, z);
  return passa(r, 4.2, 16) * (0.9 * noise3(x * 0.07, z * 0.07, 2, 4) - 0.25) + passa(r, 12, 24) * 0.7 * noise3(x * 0.11, z * 0.11, 6, 9) - 0.02;
}
// o vento em ondas: a mesma conta no chão e no capim, para a mancha clara e o capim deitado andarem juntos
export const ONDA = `uniform float uT;
float onda(vec2 p){ float n = sin(dot(p, vec2(0.40, 0.16)) - uT * 1.55 + 1.3 * sin(p.y * 0.21 + uT * 0.2) + 0.9 * sin(p.x * 0.13 - p.y * 0.17));
  return smoothstep(0.2, 1.0, n) * (0.6 + 0.4 * sin(p.x * 0.31 + p.y * 0.47 + uT * 0.37)); }`;

// uma tela em arco à volta de quem olha: `pinta` recebe o azimute (graus) e a altura (m) de cada ponto e devolve a cor, ou null para o vazio
export function arco(raio: number, y0: number, y1: number, abre: number, W: number, H: number, pinta: (az: number, y: number, px: number, py: number) => string | null) {
  const k = document.createElement('canvas');
  k.width = W;
  k.height = H;
  const T = tinta(W, H);
  for (let i = 0; i < W; i++)
    for (let j = 0; j < H; j++) {
      const c = pinta((0.5 - (i + 0.5) / W) * abre, y1 - ((j + 0.5) / H) * (y1 - y0), i, j);
      if (c) T.p[j * W + i] = abgr(c);
    }
  T.poe(k);
  return tela(raio, y0, y1, abre, k);
}
// pintar ponto a ponto num bloco de memória (um `fillRect` por ponto custava dez vezes mais)
const CORES = new Map<string, number>();
function abgr(h: string) {
  let v = CORES.get(h);
  if (v === undefined) {
    const n = parseInt(h.slice(1), 16);
    CORES.set(h, (v = (0xff000000 | ((n & 0xff) << 16) | (n & 0xff00) | (n >> 16)) >>> 0));
  }
  return v;
}
export function tinta(W: number, H: number) {
  const d = new ImageData(W, H);
  return { p: new Uint32Array(d.data.buffer), poe: (k: HTMLCanvasElement) => k.getContext('2d')!.putImageData(d, 0, 0) };
}
export function tela(raio: number, y0: number, y1: number, abre: number, k: HTMLCanvasElement, transp = false) {
  const geo = new THREE.CylinderGeometry(raio, raio, y1 - y0, 48, 1, true, Math.PI - (abre * RAD) / 2, abre * RAD).translate(0, (y0 + y1) / 2, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: pxTex(k, false), side: THREE.BackSide, fog: false, ...(transp ? { transparent: true, depthWrite: false } : { alphaTest: 0.5 }) }));
  m.frustumCulled = false;
  return m;
}

// ══ O CÉU ══
function ceu() {
  const [W, H] = [256, 96];
  const k = document.createElement('canvas');
  k.width = W;
  k.height = H;
  const x = k.getContext('2d')!;
  const d = x.createImageData(W, H);
  const faixas: [number, THREE.Color][] = [[0, cor('#ecf2f0')], [0.09, cor('#d3e3ea')], [0.28, cor('#b4cddb')], [0.6, cor('#92b1c6')], [1, cor('#6d8da6')]];
  const quente = cor('#ffe6b0');
  const c = new THREE.Color();
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const h = Math.max(0, 1 - ((j + 0.5) / H) * 1.04); // 0 no horizonte, 1 no alto
      const n = faixas.findIndex((f) => h <= f[0]);
      const [a, b] = [faixas[Math.max(0, n - 1)], faixas[Math.max(0, n)]];
      c.copy(a[1]).lerp(b[1], limita((h - a[0]) / Math.max(1e-4, b[0] - a[0]), 0, 1));
      // (a esfera: u = 0,25 é −z... para +x)
      const p = ((i + 0.5) / W) * Math.PI * 2;
      const az = Math.atan2(-Math.cos(p), Math.sin(p) * -1) / RAD;
      const da = ((az - SOL_AZ + 540) % 360) - 180;
      c.lerp(quente, Math.exp(-((da / 34) ** 2) - (h / 0.24) ** 2) * 0.95);
      c.convertLinearToSRGB();
      d.data.set([c.r * 255, c.g * 255, c.b * 255, 255], (j * W + i) * 4);
    }
  x.putImageData(d, 0, 0);
  const t = pxTex(k, false);
  t.magFilter = THREE.LinearFilter; // (o passo do jogo pontilha os degraus)
  t.wrapS = THREE.RepeatWrapping;
  const m = new THREE.Mesh(new THREE.SphereGeometry(37, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2 + 0.06), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.renderOrder = -4;
  return m;
}

// ══ AS NUVENS ══ montes de bolas com a base direita: de cada ponto sabe-se para onde a nuvem está virada, e daí o tom
function* nuvens() {
  const [W, H, ABRE, Y0, Y1, R] = [1024, 192, 200, 1.5, 24, 36];
  const k = document.createElement('canvas');
  k.width = W;
  k.height = H;
  const tt = tinta(W, H);
  const poe = (x: number, y: number, c: string) => void (x >= 0 && x < W && y >= 0 && y < H && (tt.p[y * W + x] = abgr(c)));
  const pm = W / (ABRE * RAD * R); // pontos por metro
  const TOM = ['#b4cddb', '#bccfe0', '#d3e3ea', '#ecf2f0', '#ffffff', '#ffe9bf'];
  // [azimute, altura da base, largura, altura (m), semente]
  for (const [az, y, w, h, s] of [
    [-62, 9, 15, 5.4, 1], [-27, 7.6, 17, 6.2, 2], [-7, 12.6, 8, 2.6, 3], [13, 6.4, 10, 3.6, 4], [44, 9.4, 17, 6, 5], [76, 7, 13, 4.6, 6], [-44, 5.2, 7, 2, 7], [27, 12.8, 6, 1.8, 8],
  ]) {
    const cx = (0.5 - az / ABRE) * W;
    const base = ((Y1 - y) / (Y1 - Y0)) * H;
    const [hw, hh] = [(w / 2) * pm, h * pm];
    const lado = -Math.sign(SOL_AZ - az) * 0.75; // (no pano, x cresce para a esquerda de quem olha)
    const bolas: [number, number, number][] = [];
    for (let i = 0; i < 26; i++) {
      const u = acaso(s * 31 + i, 1) * 2 - 1;
      const alto = (1 - u * u) * (0.65 + 0.35 * acaso(s * 31 + i, 4)); // a silhueta: alta no meio, com torres
      const v = acaso(s * 31 + i, 2) * alto;
      bolas.push([u * hw, -v * hh * 0.8, hh * (0.15 + 0.2 * (1 - Math.abs(u)) * (0.5 + acaso(s * 31 + i, 3)))]);
    }
    for (let j = Math.floor(-hh * 1.3); j <= 2; j++)
      for (let i = Math.floor(-hw * 1.2); i <= hw * 1.2; i++) {
        let [peso, nx, ny] = [0, 0, 0];
        const t = 1 + 0.16 * noise3(i * 0.16, j * 0.16, s, 7);
        for (const [bx, by, br] of bolas) {
          const r = br * t;
          const q = r * r - (i - bx) ** 2 - (j - by) ** 2;
          if (q <= 0) continue;
          const w = Math.exp((Math.sqrt(q) + br * 0.3) / (hh * 0.055)); // (as bolas fundem-se: manda a que está mais à frente)
          peso += w;
          nx += (w * (i - bx)) / r;
          ny += (w * (j - by)) / r;
        }
        nx /= peso || 1;
        ny /= peso || 1;
        if (!peso || j > 0.7 * noise3(i * 0.1, 0, s, 3) * 3) continue;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const altura = -j / hh; // 0 na base
        const l = 0.42 * nx * lado + 0.5 * -ny + 0.2 * nz + 0.62 * altura + 0.1 * noise3(i * 0.3, j * 0.3, s, 5);
        const borda = nz < 0.5 && nx * lado - ny * 0.8 > 0.32;
        const n = borda && altura > 0.2 ? 5 : l < 0.16 ? 0 : l < 0.32 ? 1 : l < 0.5 ? 2 : l < 0.74 ? 3 : 4;
        poe(Math.round(cx + i), Math.round(base + j), TOM[n]);
      }
    yield;
  }
  // as compridas, rentes ao horizonte: o sol pinta-as por baixo
  for (const [az, y, w, s] of [[24, 4.6, 14, 1], [36, 5.6, 10, 2], [12, 5.5, 8, 3], [-14, 4.9, 12, 4], [52, 4.3, 12, 5], [-58, 5.4, 12, 6]]) {
    const perto = Math.abs(az - SOL_AZ) < 30;
    for (let i = -Math.round((w / 2) * pm); i <= (w / 2) * pm; i++) {
      const u = i / ((w / 2) * pm);
      const e = (1 - u * u) * 3.4 * (0.6 + 0.5 * noise3(i * 0.08, s, 0, 11));
      for (let j = Math.round(-e); j < e * 0.6; j++) {
        poe(Math.round((0.5 - az / ABRE) * W + i), Math.round(((Y1 - y) / (Y1 - Y0)) * H + j), j > e * 0.1 ? (perto ? '#ffe9bf' : '#ecf2f0') : perto ? '#ecd3a4' : '#bccfe0');
      }
    }
  }
  tt.poe(k);
  const m = tela(R, Y0, Y1, ABRE, k);
  m.renderOrder = -3;
  return m;
}

// ══ AS COLINAS ══ quatro planos, cada um mais claro; a crista tem mato e o lado do sol debruado, e o pé perde-se na névoa
function* colinas(g: THREE.Group) {
  const T: { r: number; base: number; amp: number; f: number; s: number; tons: string[]; mato: number; W: number }[] = [
    { r: 35.4, base: 3.2, amp: 2.4, f: 2.4, s: 5, tons: ['#ecf2f0', '#b4cddb', '#b4cddb', '#bccfe0', '#d3e3ea', '#ecf2f0'], mato: 0, W: 1100 },
    { r: 34.2, base: 2.2, amp: 1.8, f: 3.2, s: 9, tons: ['#d3e3ea', '#92b1c6', '#92b1c6', '#b4cddb', '#d3e3ea', '#ecf2f0'], mato: 0.16, W: 1300 },
    { r: 33, base: 1.25, amp: 1.25, f: 4, s: 14, tons: ['#b6cc7e', '#7f9c98', '#7f9c98', '#9fbdb8', '#d3e3ea', '#ecf2f0'], mato: 0.36, W: 1500 },
    { r: 31.6, base: 0.5, amp: 0.8, f: 5, s: 21, tons: ['#c8c680', '#68864f', '#74946a', '#9fbdb8', '#d3e3ea', '#ecf2f0'], mato: 0.62, W: 1700 },
  ];
  for (const [n, c] of T.entries()) {
    const y1 = c.base + c.amp + 1.2;
    const passo = (Math.PI * 2 * c.r) / c.W; // (m) um ponto
    const H = Math.ceil((y1 + 2) / passo);
    const crista = Array.from({ length: c.W + 3 }, (_, i) => {
      const a = ((0.5 - i / c.W) % 1) * Math.PI * 2;
      return c.base + c.amp * fbm(Math.cos(a) * c.f, Math.sin(a) * c.f, 0, c.s, 3) * 0.9;
    });
    // o mato da crista: copas redondas, em bosques com clareiras
    const chao = crista.slice();
    if (c.mato)
      for (let k = 0; k < c.W / 5; k++) {
        const i0 = Math.floor(acaso(k, c.s + 50) * c.W);
        const a = (i0 / c.W) * Math.PI * 2;
        if (noise3(Math.cos(a) * 4, Math.sin(a) * 4, c.s, 31) < 0.02) continue;
        const rr = c.mato * (0.35 + 1.0 * acaso(k, c.s + 51) ** 1.6);
        const w = Math.ceil(rr / passo);
        for (let d = -w; d <= w; d++) {
          const i = i0 + d;
          if (i < 0 || i > c.W + 2) continue;
          const u = (d * passo) / rr;
          if (Math.abs(u) < 1) crista[i] = Math.max(crista[i], chao[Math.max(0, Math.min(c.W + 2, i0))] - rr * 0.25 + rr * 1.15 * Math.sqrt(1 - u * u));
        }
      }
    const m = arco(c.r, -2, y1, 360, c.W, H, (_az, y, i) => {
      const alto = crista[i + 1];
      if (y > alto) return null;
      const f = alto - y;
      if (f < passo * 1.6 && crista[i] < alto - passo * 0.2) return c.tons[0]; // (o lado do sol, que desce para a direita de quem olha: i − 1)
      const a = (i / c.W) * Math.PI * 2;
      const pe = limita((f + 0.3 * noise3(Math.cos(a) * 9, Math.sin(a) * 9, y * 1.6 + n * 7, 41)) / (c.base * 0.55 + 0.9), 0, 1);
      return c.tons[Math.min(5, 1 + Math.floor(pe * 4.6))];
    });
    m.renderOrder = -2 + n * 0.1;
    g.add(m);
    yield;
  }
}
// a névoa baixa, em lençóis entre os planos; anda devagar
function nevoas(g: THREE.Group) {
  return [[34.8, 0.2, 3.4, 3, 0.34], [32.4, -0.4, 2.0, 8, 0.6], [27, -0.5, 1.25, 13, 0.55]].map(([r, y0, y1, s, forca], n) => {
    const [W, H] = [512, 32];
    const k = document.createElement('canvas');
    k.width = W;
    k.height = H;
    const x = k.getContext('2d')!;
    const d = x.createImageData(W, H);
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const v = j / H;
        const u = i / W;
        const f = 0.5 + 0.75 * noise3(i * 0.028, j * 0.1, s, s) + 0.3 * noise3(i * 0.09, j * 0.22, s, s + 3);
        const a = limita(f, 0, 1) * passa(v, 0.05, 0.6) * (1 - passa(v, 0.86, 1)) * passa(u, 0, 0.1) * (1 - passa(u, 0.9, 1));
        d.data.set([240, 243, 236, Math.round(a * forca * 5) * 51], (j * W + i) * 4); // (em degraus)
      }
    x.putImageData(d, 0, 0);
    const m = tela(r, y0, y1, 250, k, true);
    m.renderOrder = n === 2 ? 1 : -1.95 + (n ? 0.2 : 0);
    g.add(m);
    return m;
  });
}

// ══ O CHÃO ══
function chao() {
  const k = document.createElement('canvas');
  k.width = k.height = 128;
  const x2 = k.getContext('2d')!;
  const tons = ['#3c4a2a', '#586a35', '#586a35', '#7a8a45', '#7a8a45', '#a0a95c'];
  for (let y = 0; y < 128; y++)
    for (let x = 0; x < 128; x++) {
      const v = 2.2 + 2 * noise3(x * 0.09, y * 0.09, 1, 3) + (acaso(x * 131 + y) - 0.5) * 2.4;
      x2.fillStyle = tons[limita(Math.round(v), 0, 5)];
      x2.fillRect(x, y, 1, 1);
    }
  const geo = new THREE.PlaneGeometry(74, 74, 56, 56).rotateX(-Math.PI / 2);
  const p = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    p.setY(i, relevo(p.getX(i), p.getZ(i)));
    uv.setXY(i, p.getX(i) / 5, p.getZ(i) / 5);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({ map: pxTex(k), emissive: 0x2a3418 });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uT = uT;
    nevoaVerde(sh, 0.9);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vChao;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvChao = position.xz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec2 vChao;\n${ONDA}`)
      .replace('#include <map_fragment>', '#include <map_fragment>\n{ float o = onda(vChao) * smoothstep(5.0, 11.0, length(vChao)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.35 + vec3(0.09, 0.09, 0.02), o); }');
  };
  return new THREE.Mesh(geo, mat);
}

// ══ O CAPIM E AS FLORES ══ cartões num só desenho por camada; `aV` diz qual das figuras da folha
// a névoa do verde: a do ar é azul e, misturada, a paleta devolvia cinza e lilás; aqui puxa para o verde. `k` = quanto pesa (a árvore ao longe perde-se menos do que o chão: quer-se o recorte)
export const nevoaVerde = (sh: { fragmentShader: string }, k: number) =>
  void (sh.fragmentShader = sh.fragmentShader.replace(
    '#include <fog_fragment>',
    THREE.ShaderChunk.fog_fragment.replace('gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor,', `fogFactor *= ${k.toFixed(2)};\n\tgl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor * vec3( 0.80, 0.97, 0.66 ),`),
  ));
// (as plantas não escrevem profundidade: o contorno do jogo riscava de preto cada folha. Por isso desenham-se de longe para perto, as camadas pela `ordem`)
export function plantas(ordem: number, k: HTMLCanvasElement, figuras: number, w: number, h: number, lugares: { x: number; z: number; e: number; gira: number; c: THREE.Color; v: number }[], dobra: number, alto = relevo, nevoa = nevoaVerde) {
  lugares.sort((a, b) => Math.hypot(b.x, b.z) - Math.hypot(a.x, a.z));
  const geo = new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0);
  geo.setAttribute('aV', new THREE.InstancedBufferAttribute(new Float32Array(lugares.map((l) => l.v)), 1));
  const mat = new THREE.MeshBasicMaterial({ map: pxTex(k, false), alphaTest: 0.5, side: THREE.DoubleSide, transparent: true, depthWrite: false });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uT = uT;
    nevoa(sh, 0.9);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nattribute float aV; varying float vO;\n${ONDA}`)
      .replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv.x = (vMapUv.x + aV) / ${figuras.toFixed(1)};`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         { vec4 o = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); float v = onda(o.xz); float a = position.y / ${h.toFixed(2)};
           transformed.x += a * a * (${dobra.toFixed(2)} * (0.15 + v) + 0.05 * sin(uT * 3.6 + o.x * 2.3 + o.z)); transformed.y -= a * v * ${(dobra * 0.4).toFixed(2)}; vO = v * a; }`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vO;')
      .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.35 + vec3(0.16, 0.15, 0.04), vO);');
  };
  mat.customProgramCacheKey = () => `finais-planta ${figuras} ${h} ${dobra}${nevoa === nevoaVerde ? '' : ' a'}`; // (os números estão escritos no programa)
  const im = new THREE.InstancedMesh(geo, mat, lugares.length);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const Y = V(0, 1, 0);
  lugares.forEach((l, i) => {
    im.setMatrixAt(i, m.compose(V(l.x, alto(l.x, l.z) - 0.03, l.z), q.setFromAxisAngle(Y, l.gira), V(l.e, l.e, l.e)));
    im.setColorAt(i, l.c);
  });
  im.frustumCulled = false;
  im.renderOrder = ordem;
  return im;
}
export function folha(w: number, h: number, n: number, desenha: (x: CanvasRenderingContext2D, i: number) => void) {
  const k = document.createElement('canvas');
  k.width = w * n;
  k.height = h;
  const x = k.getContext('2d')!;
  for (let i = 0; i < n; i++) {
    x.save();
    x.beginPath();
    x.rect(i * w, 0, w, h);
    x.clip();
    x.translate(i * w, 0);
    desenha(x, i);
    x.restore();
  }
  return k;
}
// uma folha de erva: curva, mais escura ao pé e clara na ponta
export const erva = (x: CanvasRenderingContext2D, x0: number, H: number, alt: number, cai: number, larg: number, claro: number, tons?: string[]) => {
  const T = tons ?? ['#3c4a2a', '#586a35', '#7a8a45', '#a0a95c', '#c8c680', '#e6dfa6'];
  for (let y = 0; y < alt; y++) {
    const u = y / alt;
    x.fillStyle = T[limita(Math.floor(u * 2.6 + claro), 0, 5)];
    x.fillRect(Math.round(x0 + cai * u * u), H - 1 - y, u < 0.55 ? larg : 1, 1);
  }
};
// à volta, com mais densidade para o lado que se olha
const roda = (n: number, r0: number, r1: number, s: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = acaso(i, s) < 0.68 ? (acaso(i, s + 1) - 0.5) * 2.5 : acaso(i, s + 1) * 6.283; // (azimute)
    const r = Math.sqrt(r0 * r0 + (r1 * r1 - r0 * r0) * acaso(i, s + 2));
    return { x: Math.sin(a) * r, z: -Math.cos(a) * r, r, a, i };
  });
// a cor do lugar: manchas largas, mais quente para o lado do sol
const doLugar = (x: number, z: number, i: number) => {
  const m = 0.5 + 0.5 * noise3(x * 0.16, z * 0.16, 4, 6);
  const s = Math.exp(-(((Math.atan2(x, -z) / RAD - SOL_AZ) / 45) ** 2));
  const v = 0.82 + 0.5 * m + 0.14 * (acaso(i, 77) - 0.5) + 0.12 * s;
  return new THREE.Color(v * (1 + 0.14 * s), v, v * (0.95 - 0.1 * s));
};
function* capim(g: THREE.Group) {
  const perto = folha(48, 40, 3, (x, v) => {
    for (let i = 0; i < 26; i++) erva(x, 5 + acaso(i, v + 1) * 38, 40, 12 + acaso(i, v + 5) * (v === 2 ? 26 : 20), (acaso(i, v + 9) - 0.35) * 13, acaso(i, v + 13) < 0.35 ? 2 : 1, acaso(i, v + 17) * 2.6);
    if (v === 2) for (const [a, b] of [[14, 4], [27, 7], [36, 3]]) (x.fillStyle = '#c8c680'), x.fillRect(a, b, 1, 34), (x.fillStyle = '#e6dfa6'), x.fillRect(a - 1, b, 3, 6), x.fillRect(a, b - 2, 1, 2); // (as espigas)
  });
  g.add(plantas(5, perto, 3, 1.05, 0.86, roda(1150, 4.95, 10.5, 21).map(({ x, z, r, a, i }) => ({ x, z, e: (0.5 + 0.55 * acaso(i, 25)) * (0.5 + 0.5 * passa(r, 4.9, 7)), gira: -a + (acaso(i, 26) - 0.5) * 1.3, c: doLugar(x, z, i), v: acaso(i, 27) < 0.12 ? 2 : i % 2 })), 0.34));
  yield;
  const meio = folha(64, 28, 2, (x, v) => {
    for (let i = 0; i < 46; i++) erva(x, 3 + acaso(i, v + 31) * 58, 28, 8 + acaso(i, v + 35) * 17, (acaso(i, v + 39) - 0.35) * 8, 1, 0.5 + acaso(i, v + 43) * 2.6);
  });
  g.add(plantas(3, meio, 2, 1.9, 0.8, roda(1250, 10, 20, 41).map(({ x, z, a, i }) => ({ x, z, e: 0.62 + 0.5 * acaso(i, 45), gira: -a + (acaso(i, 46) - 0.5) * 0.7, c: doLugar(x, z, i), v: i % 2 })), 0.3));
  yield;
  const longe = folha(96, 16, 2, (x, v) => {
    for (let i = 0; i < 110; i++) erva(x, 1 + acaso(i, v + 51) * 93, 16, 5 + acaso(i, v + 55) * 10, (acaso(i, v + 59) - 0.3) * 4, 1, 1.2 + acaso(i, v + 63) * 2.4);
  });
  g.add(plantas(2, longe, 2, 3.6, 0.62, roda(620, 19, 31, 61).map(({ x, z, a, i }) => ({ x, z, e: 0.7 + 0.6 * acaso(i, 65), gira: -a + (acaso(i, 66) - 0.5) * 0.4, c: doLugar(x, z, i), v: i % 2 })), 0.16));
  yield;
  // as flores: raras, em manchas; brancas, amarelas, lilases
  const flor = folha(9, 24, 3, (x, v) => {
    x.fillStyle = '#586a35';
    x.fillRect(4, 6, 1, 18);
    x.fillRect(3, 15, 1, 2);
    x.fillRect(5, 12, 1, 2);
    x.fillStyle = ['#ffffff', '#e6c04e', '#9486c2'][v];
    if (v === 2) for (let i = 0; i < 6; i++) x.fillRect(3 + (i % 2), i * 1.6, 2, 2);
    else x.fillRect(2, 2, 5, 3), x.fillRect(3, 1, 3, 5);
    if (v === 0) (x.fillStyle = '#e6c04e'), x.fillRect(4, 3, 1, 1);
  });
  const onde = roda(900, 5.2, 19, 81).filter(({ x, z, i }) => noise3(x * 0.3, z * 0.3, 2, 19) > 0.26 + 0.5 * acaso(i, 85));
  g.add(plantas(6, flor, 3, 0.2, 0.52, onde.map(({ x, z, a, i }) => ({ x, z, e: 0.9 + 0.45 * acaso(i, 86), gira: -a, c: cor(0xffffff), v: noise3(x * 0.13, z * 0.13, 9, 23) > 0.12 ? 0 : noise3(x * 0.17, z * 0.17, 5, 29) > 0 ? 1 : 2 })), 0.2));
}

// ══ AS ÁRVORES ══ os galhos partem-se e nas pontas nascem as nuvens de folhas; a copa inteira tem um lado do sol
interface Forma { alto: number; r: number; abre: number; anda: number; vezes: number; filhos: number; bola: number; chata: number; vento: number }
const FORMAS: Record<'carvalho' | 'esguia' | 'torta', Forma> = {
  carvalho: { alto: 1.5, r: 0.17, abre: 0.78, anda: 0.8, vezes: 3, filhos: 3, bola: 0.72, chata: 0.78, vento: 0 },
  esguia: { alto: 1.3, r: 0.1, abre: 0.36, anda: 0.86, vezes: 4, filhos: 2, bola: 0.5, chata: 1.15, vento: 0.04 },
  torta: { alto: 1.15, r: 0.15, abre: 0.7, anda: 0.84, vezes: 3, filhos: 3, bola: 0.62, chata: 0.5, vento: 0.42 },
};
function* arvores(g: THREE.Group, onde: { f: keyof typeof FORMAS; x: number; z: number; e: number; s: number; perto?: boolean }[]) {
  const [lp, lc, li]: number[][] = [[], [], []]; // a lenha
  const [fp, fc, fu, fi]: number[][] = [[], [], [], []]; // as folhas
  const RAMPA = ['#2f4020', '#3d5228', '#4a6230', '#5f7a38', '#7f9648', '#9fb664', '#c8c680', '#ece4b0'].map(cor);
  const LENHA = ['#2c2a2c', '#3a2418', '#645e58', '#a89f91'].map(cor);
  const eixo = V(0, 1, 0);
  for (const o of onde) {
    const F = FORMAS[o.f];
    let n = 0;
    const sorte = () => acaso(n++, o.s * 97);
    const bolas: { p: THREE.Vector3; r: number }[] = [];
    const galho = (p: THREE.Vector3, d: THREE.Vector3, len: number, r: number, falta: number) => {
      // em três troços, com um cotovelo
      const LADOS = 5;
      const a = p.clone();
      const dir = d.clone();
      for (let t = 0; t < 3; t++) {
        const b = a.clone().addScaledVector(dir, len / 3);
        const lado = V().crossVectors(dir, V(0.3, 0.1, 1)).normalize();
        const frente = V().crossVectors(dir, lado).normalize();
        const i0 = lp.length / 3;
        for (const [c, rr] of [[a, r * (1 - t * 0.13)], [b, r * (1 - (t + 1) * 0.13)]] as const)
          for (let k = 0; k < LADOS; k++) {
            const w = (k / LADOS) * 6.283;
            const nn = lado.clone().multiplyScalar(Math.cos(w)).addScaledVector(frente, Math.sin(w));
            lp.push(...c.clone().addScaledVector(nn, rr).toArray());
            const l = nn.dot(SOL);
            lc.push(...LENHA[l < -0.35 ? 0 : l < 0.3 ? 1 : l < 0.72 ? 2 : 3].toArray());
          }
        for (let k = 0; k < LADOS; k++) {
          const q = (k + 1) % LADOS;
          li.push(i0 + k, i0 + q, i0 + LADOS + k, i0 + q, i0 + LADOS + q, i0 + LADOS + k);
        }
        a.copy(b);
        dir.add(V((sorte() - 0.5) * 0.4 + F.vento * 0.35, falta === F.vezes ? 0.1 : (sorte() - 0.45) * 0.25, (sorte() - 0.5) * 0.4)).normalize();
      }
      if (falta <= 1) bolas.push({ p: a.clone(), r: F.bola * o.e * (0.75 + 0.5 * sorte()) });
      if (falta <= 0) return;
      const g0 = sorte() * 6.283;
      for (let k = 0; k < F.filhos; k++) {
        const w = g0 + (k / F.filhos) * 6.283 + (sorte() - 0.5) * 0.7;
        const q = dir.clone().multiplyScalar(Math.cos(F.abre)).add(V(Math.cos(w), 0.12, Math.sin(w)).multiplyScalar(Math.sin(F.abre)));
        q.x += F.vento;
        galho(a, q.normalize(), len * F.anda * (0.8 + 0.35 * sorte()), r * 0.6, falta - 1);
      }
    };
    const y0 = relevo(o.x, o.z) - 0.3;
    galho(V(o.x, y0, o.z), V((sorte() - 0.5) * 0.15 + F.vento * 0.3, 1, 0).normalize(), F.alto * o.e, F.r * o.e, F.vezes);
    // a caixa da copa, para a luz do conjunto
    const cx = new THREE.Box3().setFromPoints(bolas.map((b) => b.p)).expandByScalar(F.bola * o.e);
    const [meio, tam] = [cx.getCenter(V()), cx.getSize(V())];
    const paraNos = V(-o.x, 0, -o.z).normalize();
    for (const b of bolas) {
      const N = Math.round((o.perto ? 34 : 15) * (0.7 + 0.6 * sorte()));
      for (let k = 0; k < N; k++) {
        const nn = V(sorte() - 0.5, sorte() - 0.5, sorte() - 0.5).normalize();
        const p = b.p.clone().add(V(nn.x, nn.y * F.chata, nn.z).multiplyScalar(b.r * (0.55 + 0.45 * sorte())));
        const w = p.clone().sub(meio).divide(tam).multiplyScalar(2); // −1..1 na copa
        const l = 0.44 + 0.27 * nn.dot(SOL) + 0.36 * w.dot(SOL) + 0.12 * (sorte() - 0.5);
        const c = RAMPA[limita(Math.floor(l * 8), 0, 7)];
        // o cartão, meio virado para fora e meio para quem olha
        const f = nn.clone().multiplyScalar(0.5).addScaledVector(paraNos, 0.9).normalize();
        const ld = V().crossVectors(eixo, f).normalize();
        const ci = V().crossVectors(f, ld);
        const gira = sorte() * 6.283;
        const h = b.r * (o.perto ? 0.42 : 0.62) * (0.8 + 0.4 * sorte());
        const i0 = fp.length / 3;
        for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const [cu, cv] = [u * Math.cos(gira) - v * Math.sin(gira), u * Math.sin(gira) + v * Math.cos(gira)];
          fp.push(...p.clone().addScaledVector(ld, cu * h).addScaledVector(ci, cv * h).toArray());
          fc.push(c.r, c.g, c.b);
          fu.push((u + 1) / 2, (v + 1) / 2);
        }
        fi.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
      }
    }
    yield;
  }
  const geo = (p: number[], c: number[], i: number[], u?: number[]) => {
    const b = new THREE.BufferGeometry();
    b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    b.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    if (u) b.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
    b.setIndex(i);
    return b;
  };
  const lenha = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  lenha.onBeforeCompile = (sh) => nevoaVerde(sh, 0.28);
  g.add(new THREE.Mesh(geo(lp, lc, li), lenha));
  const tufo = folha(32, 32, 1, (x) => {
    for (let i = 0; i < 46; i++) {
      const a = acaso(i, 91) * 6.283;
      const r = 13 * Math.sqrt(acaso(i, 92));
      x.fillStyle = ['#ffffff', '#ffffff', '#dcdcd0', '#b4b8a8'][Math.floor(acaso(i, 93) * 4)];
      const deitada = acaso(i, 94) < 0.5;
      x.fillRect(Math.round(15 + Math.cos(a) * r), Math.round(15 + Math.sin(a) * r), deitada ? 4 : 2, deitada ? 2 : 4);
    }
  });
  const mat = new THREE.MeshBasicMaterial({ map: pxTex(tufo, false), alphaTest: 0.45, vertexColors: true, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uT = uT;
    nevoaVerde(sh, 0.28);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\n{ float b = sin(uT * 1.3 + position.x * 0.6 + position.z * 0.4) + 0.5 * sin(uT * 2.9 + position.y * 2.1 + position.x); transformed.x += 0.035 * b * max(0.0, position.y - 1.2); transformed.y += 0.02 * b; }',
    );
  };
  g.add(new THREE.Mesh(geo(fp, fc, fi, fu), mat));
}

// ══ TRÊS PÁSSAROS ══ longe, altos; batem as asas umas vezes e depois planam
function passaros(g: THREE.Group) {
  const N = 3;
  const p = new THREE.BufferAttribute(new Float32Array(N * 12 * 3), 3);
  const geo = new THREE.BufferGeometry().setAttribute('position', p);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x46423f, side: THREE.DoubleSide, fog: false }));
  m.frustumCulled = false;
  g.add(m);
  return (t: number) => {
    for (let i = 0; i < N; i++) {
      const s = t + i * 1.7;
      const x = 3.9 - 0.46 * t + [0, 1.5, 2.3][i] + 0.3 * Math.sin(t * 0.31 + i);
      const y = 6.2 + [0, 0.75, -0.35][i] + 0.35 * Math.sin(t * 0.23 + i * 2);
      const z = -25 + i * 0.8;
      const bate = passa((s * 0.23) % 1, 0.05, 0.15) * (1 - passa((s * 0.23) % 1, 0.5, 0.6));
      const a = 0.34 + bate * 0.62 * Math.sin(s * 8.5);
      const e = 0.74 - i * 0.06;
      let n = i * 12;
      const tri = (...v: number[]) => { for (let k = 0; k < 9; k += 3) p.setXYZ(n++, x + v[k] * e, y + v[k + 1] * e, z + v[k + 2] * e); };
      for (const l of [-1, 1]) {
        const [mx, my, px, py] = [l * 0.42, 0.42 * a, l * 0.95, 0.42 * a + 0.5 * (a * 0.6 - 0.18)];
        tri(0, -0.07, 0, 0, 0.09, 0, mx, my, 0);
        tri(mx, my + 0.05, 0, mx, my - 0.08, 0, px, py, 0);
      }
    }
    p.needsUpdate = true;
  };
}

// AS PEÇAS, uma de cada vez (o motor monta-as aos poucos). `g` = o grupo do pátio; devolve o que se mexe
export function* fazCampo(g: THREE.Group): Generator<void, (t: number) => void> {
  g.add(ceu());
  yield;
  const nu = yield* nuvens();
  g.add(nu);
  yield;
  yield* colinas(g);
  const ne = nevoas(g);
  yield;
  g.add(chao());
  yield;
  yield* capim(g);
  yield;
  yield* arvores(g, [
    { f: 'carvalho', x: -5.3, z: -5.4, e: 1.12, s: 3, perto: true },
    { f: 'esguia', x: 7.6, z: -9.2, e: 1.15, s: 5, perto: true },
    { f: 'carvalho', x: -9.5, z: -21, e: 1.35, s: 8 },
    { f: 'esguia', x: -13, z: -23.5, e: 1.1, s: 11 },
    { f: 'esguia', x: -14.6, z: -22.4, e: 0.9, s: 12 },
    { f: 'torta', x: 9.5, z: -24, e: 1.35, s: 16 },
    { f: 'carvalho', x: 21, z: -13, e: 1.2, s: 20 },
    { f: 'torta', x: -22, z: 4, e: 1.3, s: 23 },
    { f: 'carvalho', x: 9, z: 22, e: 1.2, s: 27 },
  ]);
  const voa = passaros(g);
  yield;
  return (t: number) => {
    uT.value = t;
    nu.rotation.y = -0.0016 * t;
    ne.forEach((m, i) => (m.rotation.y = (i % 2 ? -1 : 1) * (0.05 - 0.004 * t)));
    voa(t);
  };
}
