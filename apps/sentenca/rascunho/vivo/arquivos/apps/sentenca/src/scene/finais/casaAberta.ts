// A CASA ABRE-SE (o final secreto, docs/cap7/secreto.md, plano 10): a sala lisa é um dado, e as faces dele são as da cruz do caderno (cubo.ts): o DOIS à frente, o UM no tecto, o TRÊS à esquerda, o
// QUATRO à direita, o CINCO atrás, e o chão, que é o SEIS. A do CINCO cai para trás; as do TRÊS e do QUATRO rodam nas quinas da do DOIS, como portas; e a do DOIS cai para a frente e leva o tecto. No fim, de
// cima, é o desenho do fundo do caderno: 1, 2, 6 e 5 em coluna, com o 3 e o 4 aos lados do 2. As pintas são furos na pedra, como todos os da Casa.
// LÁ FORA AMANHECE. (0;0;0) é o meio do chão; a erva está meio metro abaixo. O sol nasce em +z, atrás da encosta: é a face do CINCO que o deixa entrar.
import * as THREE from 'three';
import { fbm, noise3, pxTex, usePalette, worldUV } from '../fundo';
import { gemSocketPx } from '../../book/bookart';
import { pedraParede7 } from '../rooms/c7paredeArte';
import type { Ar, FinaisCtx, Palco, Quadro } from '../engine/finais';
import { erva, folha, ONDA, plantas, tela, tinta, uT } from './campo';
import { acaso, Cena, entre, limita, macio, passa, V } from './base';
import { DUR, PAREDES } from './lancarTempos';

const L = 7; // (m) o lado de cada face, por dentro
const E = 0.5; // a grossura da pedra
const HP = Math.PI / 2;
const RAIO = 34; // (m) o céu anda com a câmera, que só vê a 40 m
export const CHAO = -E; // a erva
export const TOMBA = 1.5; // (s) o que cada parede leva a cair: começa em PAREDES[n], bate em PAREDES[n] + TOMBA

export const AR_AMANHECE: Ar = { cor: 0xb3aecb, perto: 16, longe: 74, luz: 0x8f98c4, forca: 1.25, paleta: 75 };

// a encosta: sobe para o lado do sol; no resto, ondas baixas
export function encosta(x: number, z: number) {
  const r = Math.hypot(x, z);
  const longe = passa(r, 9, 26);
  const sobe = passa(z, 12, 30) * (1 - 0.6 * passa(Math.abs(x + 3), 7, 24));
  return CHAO + 3.9 * sobe + longe * (0.7 * noise3(x * 0.06, z * 0.06, 3, 5) - 0.1) + 0.05 * noise3(x * 0.5, z * 0.5, 7, 2) - 0.03;
}
const TONS = ['#131f22', '#1d3230', '#2a483e', '#3d624a', '#5a7f56', '#85a068'];

function ceu() {
  const [W, H] = [256, 96];
  const T = tinta(W, H);
  const k = document.createElement('canvas');
  k.width = W;
  k.height = H;
  const c = new THREE.Color();
  const cor = (h: string) => new THREE.Color(h);
  // (ao pé: ouro e rosa do lado do sol; do outro lado, violeta; em cima, o azul da noite que ainda lá está)
  const sol: [number, THREE.Color][] = [[0, cor('#fff6dc')], [0.06, cor('#ffd2a4')], [0.16, cor('#f0c4b8')], [0.32, cor('#b3aecb')], [0.55, cor('#6476a4')], [1, cor('#2c3a60')]];
  const noite: [number, THREE.Color][] = [[0, cor('#b3aecb')], [0.1, cor('#8c95bd')], [0.3, cor('#6476a4')], [0.6, cor('#435683')], [1, cor('#1c2542')]];
  const em = (f: [number, THREE.Color][], h: number, out: THREE.Color) => {
    const n = Math.max(1, f.findIndex((x) => h <= x[0]) as number);
    return out.copy(f[n - 1][1]).lerp(f[n][1], limita((h - f[n - 1][0]) / (f[n][0] - f[n - 1][0]), 0, 1));
  };
  const b = new THREE.Color();
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const h = Math.min(1, Math.max(0, 1 - (j + 0.5) / H));
      const p = ((i + 0.5) / W) * Math.PI * 2;
      const [x, z] = [-Math.cos(p), Math.sin(p)]; // (a esfera do Three)
      const lado = passa(z / Math.hypot(x, z), -0.5, 0.95);
      em(noite, h, c).lerp(em(sol, h, b), lado);
      // riscos finos de nuvem, acesos por baixo
      const n = fbm(x * 2.2, z * 2.2 + h * 1.5, 3);
      const risco = passa(noise3(x * 3, h * 26 + n, z * 3, 8), 0.28, 0.6) * passa(h, 0.05, 0.12) * (1 - passa(h, 0.3, 0.5));
      c.lerp(b.set(lado > 0.5 ? '#e89a86' : '#8a5f86'), 0.6 * risco);
      c.convertLinearToSRGB();
      T.p[j * W + i] = (0xff000000 | (Math.round(c.b * 255) << 16) | (Math.round(c.g * 255) << 8) | Math.round(c.r * 255)) >>> 0;
    }
  T.poe(k);
  const t = pxTex(k, false);
  t.magFilter = THREE.LinearFilter;
  t.wrapS = THREE.RepeatWrapping;
  const m = new THREE.Mesh(new THREE.SphereGeometry(RAIO, 32, 14, 0, Math.PI * 2, 0, HP + 0.1), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.renderOrder = -5;
  // as últimas estrelas
  const N = 130;
  const pos: number[] = [];
  const cr: number[] = [];
  for (let i = 0; i < N; i++) {
    const a = acaso(i, 1) * 6.283;
    const y = 0.32 + 0.66 * acaso(i, 2);
    const r = Math.sqrt(1 - y * y);
    pos.push(Math.cos(a) * r * (RAIO - 1), y * (RAIO - 1), Math.sin(a) * r * (RAIO - 1));
    const v = limita((0.45 + 0.75 * y - 0.3 * Math.sin(a)) * (0.5 + 0.7 * acaso(i, 3)), 0, 1);
    cr.push(v, v, v);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cr, 3));
  const est = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, fog: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  est.renderOrder = -4;
  return [m, est];
}
// os montes ao longe e a neblina entre eles: duas silhuetas e dois lençóis
function* longe(g: THREE.Group) {
  const monte = (raio: number, alto: number, s: number, tons: string[]) => {
    const [W, H] = [768, 48];
    const k = document.createElement('canvas');
    k.width = W;
    k.height = H;
    const x = k.getContext('2d')!;
    for (let i = 0; i < W; i++) {
      const a = (i / W) * Math.PI * 2;
      const f = 0.42 + 0.34 * noise3(Math.cos(a) * 2.2, Math.sin(a) * 2.2, s, 4) + 0.12 * noise3(Math.cos(a) * 8, Math.sin(a) * 8, s, 6) + 0.05 * noise3(Math.cos(a) * 40, Math.sin(a) * 40, s, 9);
      const y0 = Math.round(H * (1 - limita(f, 0.1, 0.95)));
      for (let j = y0; j < H; j++) (x.fillStyle = tons[Math.min(tons.length - 1, Math.floor(((j - y0) / H) * 4.5))]), x.fillRect(i, j, 1, 1);
    }
    const m = tela(raio, CHAO - 1.5, alto, 360, k);
    m.renderOrder = -3 + s * 0.1;
    g.add(m);
  };
  monte(32, 5.6, 1, ['#8c95bd', '#8c95bd', '#b3aecb', '#d8bccb']);
  yield;
  monte(29, 3.6, 2, ['#6476a4', '#6476a4', '#8c95bd', '#b3aecb']);
  yield;
  for (const [r, y1, s] of [[30.5, 2.8, 3], [27, 1.9, 8]]) {
    const [W, H] = [512, 24];
    const k = document.createElement('canvas');
    k.width = W;
    k.height = H;
    const x = k.getContext('2d')!;
    const d = x.createImageData(W, H);
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const a = (i / W) * Math.PI * 2;
        const f = 0.6 + 0.8 * noise3(Math.cos(a) * 3, Math.sin(a) * 3 + j * 0.03, s, 3);
        d.data.set([216, 200, 214, Math.round(limita(f, 0, 1) * passa(j / H, 0.05, 0.7) * 4) * 46], (j * W + i) * 4);
      }
    x.putImageData(d, 0, 0);
    const m = tela(r, CHAO - 1, y1, 360, k, true);
    m.renderOrder = -2.5 + s * 0.05;
    g.add(m);
  }
}
// a névoa do ar, na erva: não a perde de vista tão cedo
const nevoa = (sh: { fragmentShader: string }, k: number) => void (sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', THREE.ShaderChunk.fog_fragment.replace('gl_FragColor.rgb = mix(', `fogFactor *= ${k.toFixed(2)};\n\tgl_FragColor.rgb = mix(`)));
const dentro = (x: number, z: number, f = 0.4) => {
  // a cruz deitada: 1, 2, 6, 5 em coluna, 3 e 4 aos lados do 2 (`f`: a folga)
  const h = L / 2 + f;
  return (Math.abs(x) < h && z > -2.5 * L - f && z < 1.5 * L + f) || (Math.abs(x) < 1.5 * L + f && Math.abs(z + L) < h);
};
function* terra(g: THREE.Group) {
  const k = folha(128, 128, 1, (x) => {
    for (let j = 0; j < 128; j++)
      for (let i = 0; i < 128; i++) {
        const v = 1.7 + 1.7 * noise3(i * 0.09, j * 0.09, 1, 3) + (acaso(i * 131 + j) - 0.5) * 2;
        x.fillStyle = TONS[limita(Math.round(v), 0, 4)];
        x.fillRect(i, j, 1, 1);
      }
  });
  yield;
  const geo = new THREE.PlaneGeometry(92, 92, 80, 80).rotateX(-HP);
  const p = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    p.setY(i, encosta(p.getX(i), p.getZ(i)));
    uv.setXY(i, p.getX(i) / 5, p.getZ(i) / 5);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({ map: pxTex(k), emissive: 0x141c20, color: 0xe8e8f0 });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uT = uT;
    nevoa(sh, 0.85);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vChao;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvChao = position.xz;');
    // (o orvalho: o vento deita a erva, e ela mostra o lado claro)
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vChao;\n${ONDA}`).replace('#include <map_fragment>', '#include <map_fragment>\n{ float o = onda(vChao); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.3 + vec3(0.10, 0.09, 0.08), o * 0.7); }');
  };
  mat.customProgramCacheKey = () => 'finais-orvalho';
  const m = new THREE.Mesh(geo, mat);
  m.receiveShadow = true;
  g.add(m);
  yield;
  // a erva: em volta da cruz e pela encosta acima
  const poe = (n: number, r0: number, r1: number, s: number) =>
    Array.from({ length: n }, (_, i) => {
      const a = acaso(i, s) * 6.283;
      const r = Math.sqrt(r0 * r0 + (r1 * r1 - r0 * r0) * acaso(i, s + 1));
      return { x: Math.cos(a) * r, z: Math.sin(a) * r, i };
    }).filter(({ x, z }) => !dentro(x, z));
  const doLugar = (x: number, z: number, i: number) => {
    const v = 0.85 + 0.35 * noise3(x * 0.14, z * 0.14, 4, 6) + 0.2 * (acaso(i, 77) - 0.5);
    const s = passa(z, -10, 30);
    return new THREE.Color(v * (1 + 0.2 * s), v, v * (1.05 - 0.1 * s));
  };
  const alta = folha(48, 32, 3, (x, v) => {
    for (let i = 0; i < 24; i++) erva(x, 5 + acaso(i, v + 1) * 38, 32, 10 + acaso(i, v + 5) * 18, (acaso(i, v + 9) - 0.35) * 11, acaso(i, v + 13) < 0.35 ? 2 : 1, acaso(i, v + 17) * 2.4, TONS.slice(1).concat('#b6c186'));
  });
  g.add(plantas(5, alta, 3, 1.05, 0.62, poe(1500, 2, 19, 21).map(({ x, z, i }) => ({ x, z, e: 0.6 + 0.55 * acaso(i, 25), gira: acaso(i, 26) * 3.14, c: doLugar(x, z, i), v: i % 3 })), 0.24, encosta, nevoa));
  yield;
  const larga = folha(80, 18, 2, (x, v) => {
    for (let i = 0; i < 70; i++) erva(x, 1 + acaso(i, v + 51) * 77, 18, 5 + acaso(i, v + 55) * 11, (acaso(i, v + 59) - 0.3) * 5, 1, 0.6 + acaso(i, v + 63) * 2.4, TONS.slice(1).concat('#b6c186'));
  });
  g.add(plantas(3, larga, 2, 2.6, 0.6, poe(1200, 16, 33, 61).map(({ x, z, i }) => ({ x, z, e: 0.7 + 0.6 * acaso(i, 65), gira: (acaso(i, 66) - 0.5) * 1.2, c: doLugar(x, z, i), v: i % 2 })), 0.18, encosta, nevoa));
}

// uma face: a laje com as pintas furadas de lado a lado. No plano xy (a face de dentro em z = 0, virada para +z), a crescer para +y a partir da dobradiça
function face(f: number, M: THREE.Material, meio: [number, number], furada = true) {
  const s = new THREE.Shape();
  const g = 0.02; // (a junta)
  const [x0, x1] = [-L / 2 + g, L / 2 - g];
  s.moveTo(x0, g).lineTo(x1, g).lineTo(x1, L - g).lineTo(x0, L - g).closePath();
  const pintas: [number, number][] = [];
  if (furada) {
    const p = Array.from({ length: f }, (_, k) => gemSocketPx((f * (f - 1)) / 2 + k));
    const cx = CELULA[f];
    for (const q of p) {
      const u = ((q.x - 19) / 34 - cx[0] - 0.5) * L;
      const v = (0.5 - ((q.y - 18) / 34 - cx[1])) * L;
      pintas.push([u, v]);
      const h = new THREE.Path();
      h.absarc(u, v + L / 2, 0.56, 0, Math.PI * 2, true);
      s.holes.push(h);
    }
  }
  const geo = new THREE.ExtrudeGeometry(s, { depth: E, bevelEnabled: false, curveSegments: 10 }).translate(meio[0], meio[1], -E);
  worldUV(geo, 3);
  const m = new THREE.Mesh(geo, M);
  m.castShadow = m.receiveShadow = true;
  // (deitada a pedra, cada furo é uma poça de orvalho com o céu dentro: de cima, as pintas são de luz)
  if (furada) {
    const d = new THREE.InstancedMesh(new THREE.CircleGeometry(0.6, 14), POCA, pintas.length);
    pintas.forEach(([u, v], i) => d.setMatrixAt(i, new THREE.Matrix4().makeTranslation(u + meio[0], v + L / 2 + meio[1], -E * 0.8)));
    d.userData.poca = true;
    m.add(d);
  }
  return m;
}
const POCA = new THREE.MeshBasicMaterial({ color: 0xffd2a4 });
const CELULA: Record<number, [number, number]> = { 1: [1, 0], 3: [0, 1], 2: [1, 1], 4: [2, 1], 6: [1, 2], 5: [1, 3] };

export function* fazCasaAberta(cx: FinaisCtx, palco: Palco) {
  usePalette(75);
  const c = new Cena(palco, palco.cenas);
  const g = c.g;
  const ar = new THREE.Group(); // (o céu, os montes e a neblina: longe de mais para mudarem quando ele anda)
  g.add(ar);
  for (const o of ceu()) ar.add(o);
  yield;
  yield* longe(ar);
  yield* terra(g);
  yield;
  // ── a Casa ──
  const M = pedraParede7();
  const chao = new THREE.Mesh(new THREE.BoxGeometry(L, E, L).translate(0, -E / 2, 0), M);
  worldUV(chao.geometry, 3);
  chao.receiveShadow = true;
  g.add(chao);
  const casa = new THREE.Group();
  g.add(casa);
  const dois = new THREE.Group();
  dois.position.set(0, 0, -L / 2);
  dois.add(face(2, M, [0, 0]));
  const tres = new THREE.Group();
  tres.position.set(-L / 2, 0, 0);
  tres.add(face(3, M, [-L / 2, 0]));
  const quatro = new THREE.Group();
  quatro.position.set(L / 2, 0, 0);
  quatro.add(face(4, M, [L / 2, 0]));
  const um = new THREE.Group();
  um.position.set(0, L, 0);
  um.add(face(1, M, [0, 0]));
  dois.add(tres, quatro, um);
  const cinco = new THREE.Group();
  cinco.position.set(0, 0, L / 2);
  cinco.rotation.order = 'YXZ';
  cinco.rotation.y = Math.PI;
  cinco.add(face(5, M, [0, 0]));
  casa.add(dois, cinco);
  yield;
  // ── a luz: o sol, rente à encosta; o que o céu devolve; e a do meio (a do dado que se partiu), que de cima cobre o chão ──
  const sol = c.kit.light(5, 9, 26, 0xffdcb4, 0);
  sol.range = 90;
  sol.shadow = true;
  const cimaL = c.kit.light(0, 5, 0, 0xbcc8f0, 0);
  cimaL.range = 18;
  const meioL = c.kit.light(0, 2.2, 0, 0xfff2d8, 0);
  meioL.range = 9;
  // o pó de cada pancada
  const N = 420;
  const pos = new Float32Array(N * 3).fill(-99);
  const po = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)), new THREE.PointsMaterial({ color: 0xe6d8d4, size: 1.5, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false }));
  po.frustumCulled = false;
  g.add(po);
  // de cima, o chão é só luz (o SEIS não se mostra)
  const claro = new THREE.Mesh(new THREE.PlaneGeometry(L * 1.42, L * 1.42).rotateX(-HP).translate(0, 0.06, 0), new THREE.MeshBasicMaterial({ map: brilho(), transparent: true, opacity: 0, depthWrite: false, fog: false }));
  claro.renderOrder = 8;
  g.add(claro);
  c.pronta();
  const pocas: THREE.Object3D[] = [];
  casa.traverse((o) => o.userData.poca && pocas.push(o));

  // o ângulo de quem tomba: parte de quase nada, ganha peso, bate, e ainda salta um dedo
  const tomba = (t: number, n: number) => {
    const s = t - PAREDES[n];
    if (s <= 0) return 0;
    if (s < TOMBA) return HP * (0.06 * passa(s, 0, 0.3) + 0.94 * Math.pow(s / TOMBA, 2.7));
    const b = s - TOMBA;
    return HP * (1 - 0.018 * Math.exp(-b * 6) * Math.abs(Math.sin(b * 14)));
  };
  const abre = (t: number, n: number) => {
    // (as portas: devagar, e param sem bater)
    const u = limita((t - PAREDES[n]) / (TOMBA * 1.05), 0, 1);
    return HP * macio(u);
  };
  const poe = (t: number) => {
    const a5 = tomba(t, 0);
    const a34 = abre(t, 1);
    const a2 = tomba(t, 2);
    cinco.rotation.x = -a5;
    dois.rotation.x = -a2;
    tres.rotation.y = HP - a34;
    quatro.rotation.y = -(HP - a34);
    um.rotation.x = HP - HP * macio(limita((t - PAREDES[2]) / (TOMBA * 0.96), 0, 1));
    for (const o of pocas) o.visible = o.parent!.parent === cinco ? t > PAREDES[1] : t > PAREDES[2] + TOMBA;
    const luz = passa(a5, 0.05, 1.2);
    sol.intensity = 3400 * luz;
    cimaL.intensity = 26 * passa(t, PAREDES[2], PAREDES[2] + TOMBA);
    const j: number = t >= PAREDES[2] + TOMBA ? 2 : t >= PAREDES[0] + TOMBA ? 0 : -1;
    const mp = po.material as THREE.PointsMaterial;
    if (j < 0) mp.opacity = 0;
    else {
      const s = t - PAREDES[j as 0 | 2] - TOMBA;
      mp.opacity = 0.8 * (1 - passa(s, 0.8, 2.6));
      for (let k = 0; k < N; k++) {
        const lado = acaso(k, 1);
        const r = (0.3 + 2.8 * acaso(k, 2)) * (1 - Math.exp(-s * 2.2));
        const y = CHAO + 0.2 + (0.3 + 1.6 * acaso(k, 3)) * (1 - Math.exp(-s * 2.6)) * Math.exp(-s * 0.7);
        if (j === 0) {
          const [x, z] = lado < 0.5 ? [(acaso(k, 4) - 0.5) * L, 1.5 * L + r] : [(acaso(k, 5) < 0.5 ? -1 : 1) * (L / 2 + r), L / 2 + acaso(k, 4) * L];
          pos.set([x, y, z], k * 3);
        } else {
          const [x, z] = lado < 0.35 ? [(acaso(k, 4) - 0.5) * L, -2.5 * L - r] : lado < 0.75 ? [(acaso(k, 5) < 0.5 ? -1 : 1) * (1.5 * L + r), -L + (acaso(k, 4) - 0.5) * L] : [(acaso(k, 5) < 0.5 ? -1 : 1) * (L / 2 + r), -2 * L + (acaso(k, 4) - 0.5) * L];
          pos.set([x, y, z], k * 3);
        }
      }
      po.geometry.attributes.position.needsUpdate = true;
    }
  };
  const ALTO = PAREDES[2] + TOMBA + 0.75; // (o corte para o plano do alto)
  return {
    c,
    poe,
    ALTO,
    vento: (t: number) => void (uT.value = t),
    noSitio: (x: number, z: number) => void (ar.position.set(x, 0, z), (ar.visible = true)),
    abre(q: Quadro) {
      const t = q.t;
      uT.value = t + 60;
      poe(t);
      const sg = (n: number) => (t >= PAREDES[n] + TOMBA ? Math.exp(-(t - PAREDES[n] - TOMBA) * 5) : 0);
      const tr = 0.07 * (sg(0) + sg(2));
      const treme = V(tr * Math.sin(t * 71), tr * Math.sin(t * 83), 0);
      meioL.intensity = 5 * (1 - passa(t, 1.2, 3));
      const m = claro.material as THREE.MeshBasicMaterial;
      m.opacity = 0;
      ar.visible = t < ALTO; // (de cima, o anel dos montes via-se por fora)
      if (t < PAREDES[1] - 0.15) {
        // de dentro, virado para o CINCO: a fresta em cima enche-se de luz, e a parede vai-se embora
        const u = t / (PAREDES[1] - 0.15);
        c.cam(q, V(-0.5, 1.75, -1.9 - 0.35 * u).add(treme), V(0.15, entre(3.1, 2.2, passa(t, 0.9, 2.1)), 3.5), 66, t === 0, 0.6);
      } else if (t < ALTO) {
        // o contracampo: as costas viradas ao sol. As duas de lado abrem-se; depois a da frente cai e leva o tecto
        const s = t - (PAREDES[1] - 0.15);
        const corta = s - q.dt < 0;
        if (corta) palco.corta();
        const u = s / (ALTO - PAREDES[1] + 0.15);
        c.cam(q, V(0.35 - 0.3 * u, 1.75, 3.1 + 1.0 * u).add(treme), V(0, entre(3.0, 2.3, passa(t, PAREDES[2] + 0.5, PAREDES[2] + 1.6)), -3.5), 74, corta, 0.6);
      } else {
        // DO ALTO: a cruz na erva
        const s = t - ALTO;
        const corta = s - q.dt < 0;
        if (corta) palco.corta();
        // (sobe do clarão do meio até caber a cruz inteira, direita como no caderno)
        const u = passa(s, 0, (DUR.abre - ALTO) * 0.85);
        m.opacity = 0.95;
        if (corta) q.ar({ ...AR_AMANHECE, perto: 40, longe: 120, forca: 2.1 });
        c.cam(q, V(0, entre(15, 36, u), -L / 2 + entre(L / 2 + 1.4, 0.5, u)), V(0, 0, entre(0, -L / 2, u)), 62, corta, 0.3);
        cx.camera.up.set(0, 0, -1);
      }
    },
  };
}
function brilho() {
  const k = document.createElement('canvas');
  k.width = k.height = 64;
  const x = k.getContext('2d')!;
  const d = x.createImageData(64, 64);
  for (let j = 0; j < 64; j++)
    for (let i = 0; i < 64; i++) {
      const m = Math.max(Math.abs(i - 31.5), Math.abs(j - 31.5)) / 32;
      const r = Math.hypot(i - 31.5, j - 31.5) / 32;
      d.data.set([255, 246, 220, 255 * (1 - passa(0.5 * m + 0.5 * r, 0.5, 0.95))], (j * 64 + i) * 4);
    }
  x.putImageData(d, 0, 0);
  const t = pxTex(k, false);
  t.magFilter = THREE.LinearFilter;
  return t;
}
