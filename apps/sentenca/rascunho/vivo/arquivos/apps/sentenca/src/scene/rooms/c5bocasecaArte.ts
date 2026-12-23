// A ARTE DE «BOCA SECA» (cap. 5, s7; docs/cap5/arte.md). O puzzle, as colisões e o bloco SALA ficam em c5bocaseca.ts; aqui, só o que se vê.
//  · A BOCA: por um buraco redondo no alto da parede do sul entrava a água da Casa. Não entra mais: ficou a língua de calcário que ela deixou ao cair, os
//    dentes de cima e, onde caía água, um fio de pó.
//  · O CHÃO: a bacia em que ela batia e a calha por onde ia embora, até o ralo debaixo do patamar. Lama partida e, em cada beira, o sal.
//  · AS ÁGUAS QUE BAIXARAM: riscos de sal nas paredes, cada vez mais juntos, até o chão. A parede do leste, a das pedras, não tem nenhum: é lisa e escura,
//    para o lugar de uma pedra que subiu se ler vazio.
//  · AS PEDRAS-FRASE: lascadas em volta, lisas na frente; duas cintas de ferro e as correntes, que sobem com elas.
//  · QUEM PASSOU: três cântaros esperando em fila, um já caído. Mais nada.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { bocaGeo, type Boca } from '../abismo';
import { noise3, rng } from '../fundo';
import { fxClock, fxDim } from '../fx';
import type { Kit } from '../kit';
import { chainGeometry, type Batch } from '../peso';
import { folha } from './c5aguaparadaArte';
import { rocha5, type Luz5, type Telas5 } from './c5arte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const ss = THREE.MathUtils.smoothstep;
const mix = THREE.MathUtils.lerp;
const f1 = (v: number) => v.toFixed(3);
type Sh = Parameters<THREE.Material['onBeforeCompile']>[0];

// ══ AS MEDIDAS ══
export const BOCA7: Boca = { c: V(1.1, 3.0, 0), n: [0, -1], w: 3.1, h: 2.5, prof: 3, janela: true, aro: 0.7 };
const BACIA = { x: 1.1, z: -1.9, rx: 3.0, rz: 2.3, f: 0.34 };
const CALHA: [number, number][] = [[-0.6, -2.5], [-2.6, -3.3], [-4.1, -5.2], [-4.6, -7.6], [-4.6, -15.6]];
const CALHA_L = 0.54;
// o trecho do chão que é uma folha com relevo (o resto é plano)
export const FOLHA7 = [-5.4, -15.4, 4.4, 0];
const daCalha = (x: number, z: number) => {
  let d = 99;
  for (let i = 1; i < CALHA.length; i++) {
    const [a, b] = [CALHA[i - 1], CALHA[i]];
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
    d = Math.min(d, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t));
  }
  return d;
};
// a altura do chão (0 = o chão de sempre): a bacia e a calha, rasas, de beira macia: anda-se por elas
export function fundo7(x: number, z: number) {
  if (x <= FOLHA7[0] || x >= FOLHA7[2] || z <= FOLHA7[1]) return 0;
  const q = 1 - ((x - BACIA.x) / BACIA.rx) ** 2 - ((z - BACIA.z) / BACIA.rz) ** 2;
  const c = daCalha(x, z);
  return -Math.max(BACIA.f * ss(q, 0, 0.6), c < CALHA_L ? 0.17 * ss(CALHA_L - c, 0, 0.42) : 0);
}

// ══ A PEDRA ══ a «rocha5» sem a água: fosca e quase sem o violeta. «sal» = com os riscos das águas; «local» = o desenho é da peça (ela sobe com ele)
const NIVEIS = [2.98, 2.12, 1.42, 0.9, 0.52];
export function rocha7(U: Luz5, o: { claro?: number; sulcos?: number; brilho?: number; sal?: boolean; local?: boolean; cor?: boolean; seca?: number } = {}) {
  const m = rocha5(U, { claro: o.claro ?? 1, brilho: o.brilho ?? 0.15, sulcos: o.sulcos ?? 1 });
  if (o.cor) m.vertexColors = true;
  const antes = m.onBeforeCompile;
  const riscos = NIVEIS.map((h, i) => {
    const e = mix(0.045, 0.03, i / 4);
    // (cada risco falha nos lugares dele; de alguns pontos, o sal escorreu um pouco)
    return `{ float d = y7 - ${f1(h)}; float w7 = q5.x + ${f1(i * 7.3)}; float falha = smoothstep(-0.75, -0.2, sin(w7 * 0.9 + 2.0 * sin(w7 * 0.37)) + 0.35 * sin(w7 * 4.1)); float k = smoothstep(${f1(e * 1.5)}, ${f1(e * 0.6)}, abs(d)); float e7 = smoothstep(0.8, 1.0, sin(w7 * 4.3 + 5.0 * sin(w7 * 0.7))); k = max(k, 0.55 * smoothstep(-0.32 * e7 - 0.01, 0.0, d) * step(d, 0.0)); sal7 = max(sal7, k * falha * ${f1(0.62 + 0.07 * i)}); }`;
  }).join(' ');
  const sal = !o.sal
    ? ''
    : `if (g5.y < 0.75 && vP5.y < 3.2) {
          float n7 = texture2D(uStrata, vec2(q5.x * 0.11, 0.37 + q5.y * 0.05)).g * 3.0;
          float y7 = vP5.y + (n7 - 1.2) * 0.03 + 0.03 * sin(q5.x * 0.7);
          float sal7 = 0.0;
          ${riscos}
          // (embaixo, a crosta; e, para o leste, nada: a parede das pedras é lisa)
          sal7 = max(sal7, 0.55 * smoothstep(0.24, 0.0, y7));
          sal7 *= smoothstep(6.4, 3.4, vP5.x);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.395, 0.5) * diffuse, sal7);
        }`;
  m.onBeforeCompile = (sh: Sh, r) => {
    antes.call(m, sh, r);
    if (o.local) sh.vertexShader = sh.vertexShader.replace('(modelMatrix * vec4(transformed, 1.0)).xyz - uOrig', 'transformed');
    sh.fragmentShader = sh.fragmentShader.replace(
      'diffuseColor.rgb *= mix(liso, lav, l5);',
      `liso = mix(liso, vec3(dot(liso, vec3(0.34))) * vec3(1.09, 1.0, 1.08), ${f1(o.seca ?? 0.55)});
        diffuseColor.rgb *= mix(liso, lav, l5);
        ${sal}`,
    );
  };
  const chave = `rocha7|${m.customProgramCacheKey()}|${o.local ? 1 : 0}${o.sal ? 1 : 0}|${o.seca ?? 0.55}`;
  m.customProgramCacheKey = () => chave;
  return m;
}

// ══ O CHÃO ══ o que se pinta por cima das lajes: a poeira, a lama partida onde houve água e o sal nas beiras
export function pinta7({ g, mg, px, pz, m, r }: Telas5) {
  for (let i = 0; i < 40; i++) {
    g.fillStyle = r() < 0.6 ? 'rgba(128,118,142,0.10)' : 'rgba(18,15,26,0.12)';
    g.beginPath();
    g.ellipse(px(-8 + r() * 16), pz(-r() * 18), 50 + r() * 90, 26 + r() * 40, r() * 3, 0, 7);
    g.fill();
  }
  const [x0, z0, x1, z1] = [Math.round(px(FOLHA7[0])), Math.round(pz(FOLHA7[1])), Math.round(px(FOLHA7[2])), Math.round(pz(FOLHA7[3]))];
  const [W, H] = [x1 - x0, z1 - z0];
  const im = g.getImageData(x0, z0, W, H);
  const d = im.data;
  // (as placas da lama: um ponto por casa de 0,4 m; a rachadura é onde dois pontos ficam à mesma distância)
  const P = 0.4;
  const [nx, nz] = [Math.ceil(W / m / P) + 3, Math.ceil(H / m / P) + 3];
  const pts = Array.from({ length: nx * nz }, (_, k) => [((k % nx) - 1 + 0.15 + r() * 0.7) * P, (Math.floor(k / nx) - 1 + 0.15 + r() * 0.7) * P, r()]);
  const pe = (i: number, j: number) => fundo7(FOLHA7[0] + (i + 0.5) / m, FOLHA7[1] + (j + 0.5) / m);
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const [x, z] = [(i + 0.5) / m, (j + 0.5) / m];
      const y = pe(i, j);
      const q = (j * W + i) * 4;
      const n = noise3((x + FOLHA7[0]) * 1.7, 2, (z + FOLHA7[1]) * 1.7, 71) * 0.5 + noise3(x * 5, 3, z * 5, 72) * 0.3;
      if (y > -0.012 + n * 0.012) {
        // (rente à beira, por fora: a franja de sal que a água deixou ao transbordar)
        const w = Math.min(pe(Math.max(0, i - 7), j), pe(Math.min(W - 1, i + 7), j), pe(i, Math.max(0, j - 7)), pe(i, Math.min(H - 1, j + 7)));
        if (w < -0.012 && n > -0.12) for (let c = 0; c < 3; c++) d[q + c] = mix(d[q + c], [150, 143, 166][c], 0.55);
        continue;
      }
      const [ci, cj] = [Math.floor(x / P) + 1, Math.floor(z / P) + 1];
      let [a, b, tom] = [9, 9, 0];
      for (let u = -1; u <= 1; u++)
        for (let v = -1; v <= 1; v++) {
          const p = pts[Math.max(0, Math.min(pts.length - 1, (cj + v) * nx + ci + u))];
          const e = Math.hypot(p[0] - x, p[1] - z);
          if (e < a) [b, a, tom] = [a, e, p[2]];
          else if (e < b) b = e;
        }
      const k = b - a;
      const funda = Math.min(1, -y / 0.3);
      let c = [92 + 22 * tom, 84 + 20 * tom, 102 + 22 * tom];
      const sombra = 0.86 - 0.22 * funda + 0.16 * n;
      c = c.map((h) => h * sombra);
      if (Math.abs(-y - 0.03) < 0.018 + n * 0.02 || Math.abs(-y - 0.27) < 0.02 * (n + 0.6)) c = [158, 150, 174];
      if (k < 0.05) c = [20, 17, 27];
      else if (k < 0.09) c = c.map((h) => h * 1.22);
      [d[q], d[q + 1], d[q + 2]] = c;
    }
  g.putImageData(im, x0, z0);
  void mg; // (nada aqui é liso: a pedra seca não brilha)
}
// a folha do chão, com o relevo
export function chaoGeo7() {
  const [x0, z0, x1, z1] = FOLHA7;
  const [nx, nz] = [Math.round((x1 - x0) / 0.2), Math.round((z1 - z0) / 0.24)];
  return folha(nx, nz, (i, j) => {
    const [x, z] = [mix(x0, x1, i / nx), mix(z0, z1, j / nz)];
    return [x, i === 0 || i === nx || j === 0 || j === nz ? 0 : fundo7(x, z), z];
  }, (c) => V(c.x, c.y + 5, c.z));
}

// ══ UMA PEDRA-FRASE ══ x: da face (lisa, exata) ao fundo; y0..y1; w = a largura. A borda é lascada, sempre para dentro da caixa dela, e longe das casas
export function pedraFraseGeo(L: { w: number; y0: number; y1: number; face: number; fundo: number }, z: number, seed: number) {
  const [h, d] = [L.y1 - L.y0, L.fundo - L.face];
  const g = new THREE.BoxGeometry(d, h, L.w, 2, 11, 9);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const [x, y, c] = [p.getX(i), p.getY(i), p.getZ(i)];
    const lasca = (q: number, s: number) => Math.max(0, 0.45 + 0.75 * noise3(q * 3.1, s, z, seed)) * (0.55 + 0.45 * Math.abs(noise3(q * 7, s + 4, z, seed)));
    let [ny, nz] = [y, c];
    if (Math.abs(c) > L.w / 2 - 1e-3) nz -= Math.sign(c) * 0.085 * lasca(y, c > 0 ? 1 : 2);
    if (y > h / 2 - 1e-3) ny -= 0.09 * lasca(c, 3);
    if (y < -h / 2 + 1e-3) ny += 0.17 * lasca(c, 5);
    // (atrás e na quina da frente ela come um pouco mais: a face tem beira, não corte)
    const quina = Math.abs(c) > L.w / 2 - 1e-3 || Math.abs(y) > h / 2 - 1e-3;
    p.setXYZ(i, x < 0 && quina ? x + 0.035 : x, ny, nz);
  }
  const s = g.toNonIndexed(); // (facetas: pedra lascada)
  g.dispose();
  s.computeVertexNormals();
  return s.translate((L.face + L.fundo) / 2, (L.y0 + L.y1) / 2, z);
}
const junta = (gs: THREE.BufferGeometry[]) =>
  mergeGeometries(
    gs.map((g) => {
      const q = g.index ? g.toNonIndexed() : g;
      for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k);
      return q;
    }),
  )!;
const cx = (w: number, h: number, d: number, x: number, y: number, z: number) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const fe = (g: THREE.BufferGeometry | THREE.BufferGeometry[], mat: THREE.Material, em: THREE.Object3D) => {
  const m = new THREE.Mesh(Array.isArray(g) ? junta(g) : g, mat);
  m.userData.noCollide = m.userData.noPlan = m.userData.noShadow = true;
  em.add(m);
  return m;
};
export const ferro7 = () => new THREE.MeshLambertMaterial({ color: 0x5a5566, emissive: 0x08070b });
// as duas cintas, as argolas e as correntes até o teto (tudo sobe com a pedra)
export function ferragem7(L: { y1: number; face: number; fundo: number }, z: number, teto: number, ferro: THREE.Material, em: THREE.Object3D) {
  const x = (L.face + L.fundo) / 2;
  return fe([-0.72, 0.72].flatMap((d) => [
    cx(0.02, 0.24, 0.11, L.face - 0.004, L.y1 - 0.12, z + d),
    cx(L.fundo - L.face + 0.03, 0.03, 0.11, x, L.y1 + 0.004, z + d),
    cx(0.05, 0.05, 0.05, L.face - 0.012, L.y1 - 0.18, z + d),
    new THREE.TorusGeometry(0.075, 0.022, 4, 8).translate(x, L.y1 + 0.09, z + d),
    chainGeometry([V(x, L.y1 + 0.15, z + d), V(x, teto + 0.2, z + d)], 0.2, 0.026),
  ]), ferro, em);
}
// uma LAMPARINA de ferro (a chama é da sala, no meio dela): o gancho, a tampa, quatro varas, o fundo. «rodas» = o carrinho em cima do trilho, a «rodas» m
export function lamparinaGeo7(s: number, rodas = 0) {
  const g: THREE.BufferGeometry[] = [
    new THREE.CylinderGeometry(0.035, 0.17, 0.1, 6).translate(0, 0.15, 0),
    new THREE.CylinderGeometry(0.15, 0.12, 0.05, 6).translate(0, -0.16, 0),
    new THREE.TorusGeometry(0.05, 0.016, 4, 8).translate(0, 0.23, 0),
    ...[0, 1, 2, 3].map((k) => cx(0.02, 0.28, 0.02, 0.115 * Math.cos(k * 1.571 + 0.785), 0, 0.115 * Math.sin(k * 1.571 + 0.785))),
  ];
  for (const q of g) q.scale(s, s, s);
  if (rodas) {
    g.push(cx(0.03, rodas - 0.2, 0.03, 0, rodas / 2 + 0.11, 0), cx(0.11, 0.03, 0.22, 0, rodas - 0.1, 0));
    for (const z of [-0.08, 0.08]) for (const x of [-0.055, 0.055]) g.push(cx(0.018, 0.18, 0.04, x, rodas, z), new THREE.CylinderGeometry(0.05, 0.05, 0.03, 8).rotateZ(Math.PI / 2).translate(x, rodas + 0.08, z));
  }
  return junta(g);
}
// o TRILHO: a viga de duas abas, os braços chumbados na parede e as escoras
export function trilhoGeo7(x: number, y: number, z0: number, z1: number, parede: number, bracos: number[]) {
  const [L, c] = [z1 - z0, (z0 + z1) / 2];
  const g = [cx(0.11, 0.025, L, x, y + 0.05, c), cx(0.11, 0.025, L, x, y - 0.05, c), cx(0.035, 0.1, L, x, y, c), cx(0.16, 0.2, 0.05, x, y, z0), cx(0.16, 0.2, 0.05, x, y, z1)];
  for (const z of bracos) {
    g.push(cx(parede - x + 0.05, 0.07, 0.07, (parede + x) / 2, y + 0.1, z), cx(0.05, 0.34, 0.24, parede - 0.02, y + 0.16, z));
    const e = parede - x - 0.1;
    g.push(cx(Math.hypot(e, 0.5), 0.045, 0.045, 0, 0, 0).rotateZ(Math.atan2(0.5, e)).translate((parede + x) / 2 + 0.03, y + 0.38, z));
  }
  return junta(g);
}

// ══ A SALA ══
export function arteBocaSeca(kit: Kit, U: Luz5, B: Batch, ROCHA: THREE.Material, sala: { X0: number; X1: number; H: number; patZ: number }) {
  const { X0, X1, H } = sala;
  const b = BOCA7;
  // a parede do sul, com o buraco da boca (a borda dela tapa o recorte)
  const [a0, a1, y0, y1] = [b.c.x - b.w / 2 - 0.3, b.c.x + b.w / 2 + 0.3, b.c.y - 0.3, b.c.y + b.h + 0.3];
  const parede = (x0: number, x1: number, ya: number, yb: number) => void B.stone(x1 - x0, yb - ya, 0.6, ROCHA, (x0 + x1) / 2, (ya + yb) / 2, 0.3);
  parede(X0 - 0.6, a0, 0, H);
  parede(a1, X1 + 0.6, 0, H);
  parede(a0, a1, -0.5, y0);
  parede(a0, a1, y1, H);
  const poe = (g: THREE.BufferGeometry, mat: THREE.Material) => {
    const m = new THREE.Mesh(g, mat);
    m.receiveShadow = true;
    m.userData.noShadow = m.userData.noCollide = true;
    kit.group.add(m);
    return m;
  };
  const claros = rocha7(U, { claro: 1.45, sulcos: 0, cor: true, seca: 0.8 });
  // A LÍNGUA: de dentro da boca, por cima da beira, até a bacia; franzida de cima a baixo, mais larga embaixo
  const pf: [number, number, number][] = [[3.06, 1.0, -1.7], [3.1, 1.08, -0.5], [3.1, 1.12, 0.1], [2.98, 1.16, 0.34], [2.7, 1.2, 0.46], [2.2, 1.16, 0.5], [1.7, 1.22, 0.6], [1.25, 1.32, 0.76], [0.85, 1.44, 0.9], [0.45, 1.6, 1.1], [0.1, 1.78, 1.32], [-0.4, 1.9, 1.5]];
  const N = 34;
  const lingua = folha(N, pf.length - 1, (i, j) => {
    const [y, rx, rz] = pf[j];
    const a = Math.PI * (i / N);
    const cai = j < 3 ? 0 : 1;
    const f = 1 + cai * (0.1 * Math.abs(Math.sin(a * 6 + noise3(a * 2, y * 0.5, 0, 31) * 2)) - 0.07 + 0.08 * noise3(a * 3, y * 1.3, 1, 32));
    const lado = Math.cos(a);
    if (j < 3) return [b.c.x - lado * rx, y - 0.1 + 0.14 * lado * lado + 0.03 * noise3(lado * 4, j, 0, 9), -rz];
    return [b.c.x - lado * rx * f, y - (j === 3 ? 0.16 * lado * lado : 0), -Math.max(0.02, Math.sin(a)) * rz * f];
  }, (c) => V(c.x, c.y + 3, c.z - 4));
  const tom = (g: THREE.BufferGeometry, k: (x: number, y: number, z: number) => number) => {
    const p = g.attributes.position;
    const c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) c.fill(k(p.getX(i), p.getY(i), p.getZ(i)), i * 3, i * 3 + 3);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    return g;
  };
  tom(lingua, (x, y, z) => (z > 0 ? mix(0.75, 0.08, Math.min(1, z / 1.7)) : 0.86 + 0.3 * noise3(x * 5, y * 0.7, 2, 33) + (y < 0.5 ? 0.12 : 0)));
  // OS DENTES de cima, e três tocos no pé da língua
  const r = rng(7707);
  const dentes: THREE.BufferGeometry[] = [];
  const cone = (x: number, y: number, z: number, R: number, L: number) => {
    const q = new THREE.CylinderGeometry(R * 0.12, R, L, 6, 3).toNonIndexed();
    const p = q.attributes.position;
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + 0.12 * R * Math.sin(p.getY(i) * 9 + x * 5));
    q.computeVertexNormals();
    return tom(q.translate(x, y, z), () => 0.8 + 0.3 * r());
  };
  for (const [u, L, z] of [[-0.86, 0.42, -0.02], [-0.62, 0.8, -0.1], [-0.36, 0.5, 0.06], [-0.1, 1.05, -0.05], [0.16, 0.44, -0.14], [0.4, 0.7, 0.05], [0.68, 0.95, -0.08], [0.88, 0.36, 0]]) {
    const alto = b.c.y + b.h * (0.42 + 0.58 * Math.sqrt(1 - Math.min(0.98, u * u)));
    dentes.push(cone(0, 0, 0, 0.1 + L * 0.07, L).rotateX(Math.PI).translate(b.c.x + u * (b.w / 2), alto + 0.1 - L / 2, z));
  }
  const lg = lingua.toNonIndexed();
  lg.deleteAttribute('uv');
  for (const d of dentes) d.deleteAttribute('uv');
  const aro = bocaGeo(b).toNonIndexed();
  aro.deleteAttribute('uv');
  const tudo = mergeGeometries([lg, ...dentes, aro])!;
  tudo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(tudo.attributes.position.count * 2), 2));
  poe(tudo, claros).userData.noPlan = true;

  // O RALO, no pé do patamar: a calha acaba num arco baixo, com três barras
  {
    const [x, z] = [-4.6, sala.patZ];
    const arco = new THREE.Shape();
    arco.moveTo(-0.46, -0.22);
    arco.lineTo(0.46, -0.22);
    arco.lineTo(0.46, 0.2);
    arco.absarc(0, 0.2, 0.46, 0, Math.PI, false);
    arco.closePath();
    const breu = new THREE.Mesh(new THREE.ShapeGeometry(arco, 7).translate(x, 0, z + 0.012), new THREE.MeshBasicMaterial({ color: 0x05040a }));
    breu.userData.noCollide = breu.userData.noPlan = breu.userData.noShadow = true;
    kit.group.add(breu);
    const volta = new THREE.TorusGeometry(0.54, 0.1, 4, 9, Math.PI).translate(x, 0.2, z + 0.02);
    for (const s of [-1, 1]) B.stone(0.2, 0.44, 0.12, ROCHA, x + s * 0.54, 0, z + 0.02);
    B.add(new THREE.Mesh(volta, ROCHA));
    fe([-0.23, 0, 0.23].map((d) => cx(0.035, 0.9, 0.035, x + d, 0.2, z + 0.04)), ferro7(), kit.group);
  }
  // OS CÂNTAROS
  {
    const perfil = [[0.001, 0], [0.1, 0], [0.17, 0.12], [0.2, 0.26], [0.16, 0.42], [0.075, 0.52], [0.07, 0.6], [0.1, 0.65], [0.085, 0.65], [0.055, 0.59], [0.05, 0.5]].map(([x, y]) => new THREE.Vector2(x, y));
    const jarro = (s: number) => {
      const asa = new THREE.TorusGeometry(0.1, 0.02, 4, 7, 3.4).rotateZ(-1.7).translate(0.12, 0.47, 0);
      return junta([new THREE.LatheGeometry(perfil, 11), asa]).scale(s, s, s);
    };
    const m = poe(junta([jarro(1).rotateY(0.6).translate(-2.45, 0, -0.5), jarro(0.86).rotateY(2.6).translate(-3.02, 0, -0.42), jarro(0.95).rotateZ(1.42).rotateY(0.9).translate(-3.5, 0.17, -0.85)]), new THREE.MeshLambertMaterial({ color: 0x86604f, side: THREE.DoubleSide }));
    m.userData.noPlan = true;
  }
  // O FIO DE PÓ: onde caía a água, cai pó, e nem sempre
  {
    const n = 70;
    const q = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) q.set([r(), r(), r()], i * 3);
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(q, 3));
    g.boundingSphere = new THREE.Sphere(V(b.c.x, 4, -0.5), 3);
    const mat = new THREE.ShaderMaterial({
      uniforms: { uT: fxClock, uDim: fxDim },
      transparent: true,
      depthWrite: false,
      vertexShader: `uniform float uT; varying float vA;
        void main(){
          float t = uT * 0.62 + position.x;
          float f = fract(t); float volta = floor(t);
          // (rajadas: ora um fio, ora quase nada)
          float cai = 0.35 + 0.65 * smoothstep(-0.2, 0.7, sin(volta * 1.7 + 0.6) + 0.4 * sin(uT * 0.21));
          vA = step(position.y, cai) * smoothstep(1.0, 0.85, f);
          vec3 p = vec3(${f1(b.c.x - 0.42)} + (position.z - 0.5) * 0.1 * (1.0 + f), 5.15 - f * f * 2.2 - f * 0.25, -0.2 - 0.1 * f + (position.y - 0.5) * 0.08);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = 1.0;
        }`,
      fragmentShader: 'uniform float uDim; varying float vA; void main(){ if (vA < 0.1) discard; gl_FragColor = vec4(vec3(0.24, 0.22, 0.32) * uDim, 1.0); }',
    });
    const po = new THREE.Points(g, mat);
    po.userData.noCollide = po.userData.noPlan = true;
    kit.group.add(po);
  }
  return {
    // o que segura o jogador e o dado: o ralo, a língua e os cântaros
    solidos: [[-5.26, -0.3, sala.patZ, -3.94, 0.85, sala.patZ + 0.12], [b.c.x - 1.35, -0.5, -1.0, b.c.x + 1.35, 3.0, 0], [-3.7, 0, -1.1, -2.2, 0.6, 0]] as [number, number, number, number, number, number][],
  };
}
