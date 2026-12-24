// A ARTE DE «BEM ENCERADO» (cap. 5, s9; docs/cap5/arte.md). O puzzle, as colisões e o bloco SALA ficam em c5bemencerado.ts; aqui, só o que se vê.
//  · O CHÃO: lajes grandes e escuras, de junta fina, enceradas. Devolve os tambores, a estela, as paredes e as chamas (conta no shader: nenhum desenho a
//    mais; na qualidade baixa, só o brilho das chamas). As faixas continuam a coisa mais clara dele.
//  · A PAREDE é polida até 2,35 m, numa linha reta demais para ter sido feita à mão. Dali para cima é rocha como a das outras salas.
//  · OS TAMBORES: a carcaça de ferro, os filetes e a roda de seis dentes de latão, e uma face só à vista: um mostrador claro com o número escuro. O claro é
//    igual em todos, sempre. Quando um cai em ZERO, o martelo dele bate uma vez.
//  · A LUZ: uma coroa de três chamas, pendurada em cima da máquina.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { aguaQual } from '../agua';
import { noise3 } from '../fundo';
import { fxDim } from '../fx';
import type { Kit } from '../kit';
import { chainGeometry, type Batch } from '../peso';
import { FLAME_H, FLAME_W } from '../textures';
import { chao5, pedraPendurada, rocha5, type Luz5, type Telas5 } from './c5arte';
import type { ParadaSala } from './c5kit';

const FORCA = 125; // (a luz da coroa)
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const f1 = (v: number) => v.toFixed(3);
type Sh = Parameters<THREE.Material['onBeforeCompile']>[0];
type Caixa = { X0: number; X1: number; Z0: number; Z1: number };
export const POLIDA = 2.35; // até onde a parede é polida (m)

// (o claro de perto para no lavanda: sem isto, a luz do jogador encostada numa peça clara a levava ao verde da cal)
export function segura<M extends THREE.Material>(m: M, max: number): M {
  const [antes, chave] = [m.onBeforeCompile, m.customProgramCacheKey()];
  m.onBeforeCompile = (sh: Sh, r) => {
    antes.call(m, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `{ float lc = dot(outgoingLight, vec3(0.3, 0.55, 0.15)); outgoingLight *= min(1.0, ${f1(max)} / max(lc, 0.001)); }\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `segura${max}|${chave}`;
  return m;
}

// as pedras soltas que entraram na sala de `de` em diante (os degraus), num desenho por material; continuam sendo pedra da sala
export function juntaPedra(kit: Kit, de: number) {
  const por = new Map<THREE.Material, THREE.Mesh[]>();
  for (const m of kit.surfaces.splice(de) as THREE.Mesh[]) por.set(m.material as THREE.Material, [...(por.get(m.material as THREE.Material) ?? []), m]);
  por.forEach((ms, mat) => {
    const junta = new THREE.Mesh(mergeGeometries(ms.map((m) => (m.updateMatrix(), m.geometry.clone().applyMatrix4(m.matrix))))!, mat);
    junta.castShadow = junta.receiveShadow = true;
    ms.forEach((m) => (kit.group.remove(m), m.geometry.dispose()));
    kit.group.add(junta);
    kit.surfaces.push(junta);
  });
}

// ══ A PEDRA ══ a «rocha5», polida embaixo
export function rocha9(U: Luz5) {
  const m = rocha5(U, { brilho: 1.6, sulcos: 0.6, claro: 1.12 });
  const antes = m.onBeforeCompile;
  m.onBeforeCompile = (sh: Sh, r) => {
    antes.call(m, sh, r);
    sh.fragmentShader = sh.fragmentShader
      .replace(
        'diffuseColor.rgb *= mix(liso, lav, l5);',
        `diffuseColor.rgb *= mix(liso, lav, l5);
        float w9 = 0.012 + 0.6 * fwidth(vP5.y);
        float en9 = (1.0 - smoothstep(-w9, w9, vP5.y - ${f1(POLIDA)})) * step(g5.y, 0.7);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuse * vec3(0.148, 0.137, 0.2) * (0.9 + 0.16 * smoothstep(0.0, ${f1(POLIDA)}, vP5.y)), 0.8 * en9);
        // (o beiço da linha: um fio claro embaixo, a sombra da rocha em cima)
        diffuseColor.rgb *= 1.0 + 0.75 * (1.0 - smoothstep(w9, 2.2 * w9 + 0.02, abs(vP5.y - ${f1(POLIDA - 0.03)}))) * en9;
        diffuseColor.rgb *= 1.0 - 0.3 * smoothstep(0.5, 0.0, vP5.y - ${f1(POLIDA)}) * (1.0 - en9) * step(g5.y, 0.7);`,
      )
      .replace('* (1.0 - l5) * uSulcos', '* (1.0 - l5) * (1.0 - en9) * uSulcos')
      .replace('* (c + f * 1.1 + r)', '* (c + f * 1.1 + r + en9 * 0.1)');
  };
  const chave = `rocha9|${m.customProgramCacheKey()}`;
  m.customProgramCacheKey = () => chave;
  return segura(m, 0.3); // (o teto, em cima da coroa, não vira um clarão)
}

// ══ O CHÃO ══
const pinta9 = ({ g, mg, px, pz, m, r }: Telas5, C: Caixa) => {
  // as lajes, em fiadas desencontradas: dois tons quase iguais, sem mancha nem rachadura (cobre a pedra áspera)
  const L = 1.85;
  for (let z = C.Z0, j = 0; z < C.Z1; z += L, j++)
    for (let x = C.X0 - (j % 2 ? 1.2 : 0); x < C.X1; x += 2.4) {
      const k = 0.94 + 0.12 * r();
      g.fillStyle = `rgb(${Math.round(47 * k)},${Math.round(42 * k)},${Math.round(62 * k)})`;
      g.fillRect(px(x), pz(z), 2.4 * m, L * m);
      // (o lustro: passadas longas, quase invisíveis)
      for (let q = 0; q < 26; q++) {
        g.fillStyle = r() < 0.5 ? 'rgba(18,15,27,0.12)' : 'rgba(150,140,182,0.05)';
        g.fillRect(px(x) + r() * 1.6 * m, pz(z) + r() * (L * m - 2), 0.8 * m * r(), 1 + r() * 2);
      }
      g.fillStyle = 'rgba(12,10,19,0.95)';
      g.fillRect(px(x), pz(z), 2.4 * m, 2);
      g.fillRect(px(x), pz(z), 2, L * m);
    }
  mg.fillStyle = '#8c8c8c';
  mg.fillRect(px(C.X0), pz(C.Z0), (C.X1 - C.X0) * m, (C.Z1 - C.Z0) * m);
};
export interface Corpo9 {
  x: number;
  z: number;
  graus: number;
}
export interface Estela9 {
  x0: number;
  x1: number;
  z: number;
  alto: number;
}
export function piso9(U: Luz5, C: Caixa, corpos: Corpo9[], es: Estela9, o: { paradas: ParadaSala[]; faixas: string[][]; larg: number; seed: number }) {
  const m = chao5(U, C, { ...o, pinta: (t) => pinta9(t, C) });
  if (aguaQual().q === 'baixa') return m;
  const antes = m.onBeforeCompile;
  const N = corpos.length + 1;
  const onde = [...corpos.map((c) => [c.x, c.z, c.graus]), [(es.x0 + es.x1) / 2, es.z + 0.2, 180]].map(([x, z, a]) => new THREE.Vector4(x, z, Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)));
  const tam = [...corpos.map(() => V(0.52, 0.56, 1.56)), V((es.x1 - es.x0) / 2, 0.2, es.alto)];
  m.onBeforeCompile = (sh: Sh, r) => {
    antes.call(m, sh, r);
    Object.assign(sh.uniforms, { uOnde: { value: onde }, uTam: { value: tam } });
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', `uniform vec4 uOnde[${N}]; uniform vec3 uTam[${N}];\nvoid main() {`).replace(
      'outgoingLight = frio5(outgoingLight, 0.9);',
      `outgoingLight = frio5(outgoingLight, 1.0);
      { float l9 = dot(outgoingLight, vec3(0.3, 0.55, 0.15)); outgoingLight = mix(outgoingLight, l9 * vec3(0.86, 0.86, 1.8), 1.0 - smoothstep(0.14, 0.34, l9)); }
      {
        // O ESPELHO: o raio devolvido até a parede (a linha do polido se vê nela) ou até a primeira peça da máquina
        vec3 R9 = normalize(vP5 - vE5); R9.y = -R9.y;
        R9.xz += 0.008 * vec2(sin(vP5.z * 9.0 + vP5.x * 2.0), sin(vP5.x * 8.0 - vP5.z * 3.0));
        vec2 i9 = 1.0 / (R9.xz + vec2(1e-5));
        vec2 b9 = max((vec2(${f1(C.X0)}, ${f1(C.Z0)}) - vP5.xz) * i9, (vec2(${f1(C.X1)}, ${f1(C.Z1)}) - vP5.xz) * i9);
        float t9 = min(b9.x, b9.y);
        float y9 = R9.y * t9;
        vec3 e9 = vec3(0.12, 0.11, 0.17) * (y9 < ${f1(POLIDA)} ? 1.0 : 0.42);
        for (int i = 0; i < ${N}; i++) {
          vec2 d9 = vP5.xz - uOnde[i].xy;
          vec2 cs = uOnde[i].zw;
          vec2 p9 = vec2(d9.x * cs.x - d9.y * cs.y, d9.x * cs.y + d9.y * cs.x);
          vec2 v9 = vec2(R9.x * cs.x - R9.z * cs.y, R9.x * cs.y + R9.z * cs.x);
          vec2 k9 = 1.0 / (v9 + vec2(1e-5));
          vec2 a0 = (-uTam[i].xy - p9) * k9; vec2 a1 = (uTam[i].xy - p9) * k9;
          vec2 lo = min(a0, a1); vec2 hi = max(a0, a1);
          float ta = max(lo.x, lo.y);
          if (min(hi.x, hi.y) < ta || ta < 0.0 || ta > t9 || ta * R9.y > uTam[i].z) continue;
          t9 = ta;
          vec2 q9 = vec2(p9.x + v9.x * ta, R9.y * ta);
          bool frente = lo.y > lo.x && v9.y < 0.0;
          e9 = i == ${N - 1} ? vec3(0.09, 0.083, 0.135) : vec3(0.035, 0.032, 0.05);
          if (i < ${N - 1} && frente && abs(q9.x) < 0.39 && q9.y > 0.67 && q9.y < 1.29) e9 = vec3(0.2, 0.19, 0.28);
        }
        outgoingLight += e9 * liso5 * (0.22 + 0.95 * pow(1.0 - max(normalize(R9).y, 0.0), 2.2)) * uDimA;
      }`,
    );
  };
  const chave = `piso9|${N}|${m.customProgramCacheKey()}`;
  m.customProgramCacheKey = () => chave;
  return m;
}

// ══ OS TAMBORES ══
const cor = (g: THREE.BufferGeometry, c: number) => {
  const q = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(q.attributes)) if (!['position', 'normal'].includes(k)) q.deleteAttribute(k);
  const k = new THREE.Color(c);
  q.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: q.attributes.position.count }, () => [k.r, k.g, k.b]).flat(), 3));
  return q;
};
const cx = (w: number, h: number, d: number, x: number, y: number, z: number) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const [FE, FE2, LATAO] = [0x4c465c, 0x37324a, 0xc09448];
export const LARG9 = 0.78; // a largura de uma face
// `ALT` = a altura de uma face, `AP` = do eixo a ela, `CY` = a altura do eixo; `numero(n)` = o desenho branco do número, 48 × 48
export function tambores9(o: { ALT: number; AP: number; CY: number; dentes: number; numero: (n: number) => HTMLCanvasElement }) {
  const { ALT, AP, CY, dentes: D } = o;
  // o desenho: os seis mostradores numa tela só, um em cima do outro, e embaixo o latão da roda
  const [w, h, pe] = [96, 76, 16];
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h * D + pe;
  const g = c.getContext('2d')!;
  const tinta = document.createElement('canvas');
  tinta.width = tinta.height = 48;
  const tg = tinta.getContext('2d')!;
  for (let n = 0; n < D; n++) {
    const y = n * h;
    g.fillStyle = '#c4bddc';
    g.fillRect(0, y, w, h);
    g.fillStyle = '#8f87ab'; // (a beira do esmalte)
    for (const q of [[0, y, w, 3], [0, y + h - 3, w, 3], [0, y, 3, h], [w - 3, y, 3, h]]) g.fillRect(q[0], q[1], q[2], q[3]);
    tg.globalCompositeOperation = 'copy';
    tg.drawImage(o.numero(n), 0, 0);
    tg.globalCompositeOperation = 'source-in';
    tg.fillStyle = '#0c0a14';
    tg.fillRect(0, 0, 48, 48);
    g.imageSmoothingEnabled = false;
    g.drawImage(tinta, (w - 72) / 2, y + 2, 72, 72);
  }
  g.fillStyle = '#c09448';
  g.fillRect(0, h * D, w, pe);
  const map = new THREE.CanvasTexture(c);
  map.magFilter = THREE.NearestFilter;
  map.minFilter = THREE.LinearFilter;
  map.generateMipmaps = false;
  map.colorSpace = THREE.SRGBColorSpace;
  const Ht = c.height;
  const gs: THREE.BufferGeometry[] = [];
  for (let n = 0; n < D; n++) {
    const p = new THREE.PlaneGeometry(LARG9, ALT).translate(0, 0, AP);
    const uv = p.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < 4; i++) uv.setY(i, 1 - ((n + 1 - uv.getY(i)) * h) / Ht);
    gs.push(p.rotateX((n * 2 * Math.PI) / D).toNonIndexed());
  }
  // a roda de dentes, por fora da carcaça, e o eixo
  const s = new THREE.Shape();
  for (let k = 0; k < D; k++) {
    const a = (k / D) * Math.PI * 2;
    const pt = (r: number, b: number) => [Math.cos(a + b) * r, Math.sin(a + b) * r] as const;
    if (k) s.lineTo(...pt(0.36, 0));
    else s.moveTo(...pt(0.36, 0));
    s.lineTo(...pt(0.36, 0.16));
    s.lineTo(...pt(0.25, 0.3));
    s.lineTo(...pt(0.25, Math.PI / 3 - 0.02));
  }
  for (const q of [new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: false }).rotateY(Math.PI / 2).translate(0.525, 0, 0), new THREE.CylinderGeometry(0.07, 0.07, 1.2, 8).rotateZ(Math.PI / 2)]) {
    const e = q.index ? q.toNonIndexed() : q;
    const uv = e.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5, pe / 2 / Ht);
    gs.push(e);
  }
  const roda = mergeGeometries(gs)!;
  // (o mostrador lê-se em qualquer luz; no escuro da Casa ele se apaga com o resto)
  const mRoda = new THREE.MeshLambertMaterial({ map });
  mRoda.onBeforeCompile = (sh: Sh) => {
    sh.uniforms.uDim9 = fxDim;
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform float uDim9;\nvoid main() {').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vec3(0.4, 0.4, 0.43) * uDim9;');
  };
  segura(mRoda, 0.5);

  // a carcaça: as duas faces de ferro, a coberta (fecha tudo menos a janela da frente), o pé e os filetes de latão nas beiras da janela
  const lado = new THREE.Shape();
  lado.moveTo(-0.58, 0);
  lado.lineTo(-0.58, 0.12);
  lado.lineTo(-0.5, 0.2);
  lado.lineTo(-0.56, CY - 0.2);
  lado.absarc(0, CY, 0.6, Math.PI, 0, true);
  lado.lineTo(0.56, CY - 0.2);
  lado.lineTo(0.5, 0.2);
  lado.lineTo(0.58, 0.12);
  lado.lineTo(0.58, 0);
  const cg: THREE.BufferGeometry[] = [];
  for (const x of [-0.52, 0.42]) cg.push(cor(new THREE.ExtrudeGeometry(lado, { depth: 0.1, bevelEnabled: false, curveSegments: 10 }).rotateY(Math.PI / 2).translate(x, 0, 0), FE));
  const RC = 0.64;
  const ab = 0.58; // (rad: metade da janela)
  cg.push(cor(new THREE.CylinderGeometry(RC, RC, 0.86, 14, 1, true, ab, 2 * Math.PI - 2 * ab).rotateZ(Math.PI / 2).translate(0, CY, 0), FE2));
  cg.push(cor(cx(0.86, 0.5, 1.02, 0, 0.25, 0), FE2));
  for (const k of [1, -1]) cg.push(cor(cx(0.88, 0.05, 0.05, 0, CY + k * RC * Math.sin(ab), RC * Math.cos(ab) + 0.005), LATAO));
  // (o apoio do martelo, no alto)
  cg.push(cor(cx(0.1, 0.09, 0.1, -0.2, CY + RC + 0.02, 0.02), FE), cor(new THREE.CylinderGeometry(0.075, 0.09, 0.07, 8).translate(0.17, CY + RC + 0.01, 0.02), LATAO));
  const casca = mergeGeometries(cg)!;
  const mCasca = segura(new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 40, specular: 0x2a263c, emissive: 0x07060a }), 0.24);
  const martelo = mergeGeometries([cx(0.37, 0.035, 0.035, 0.185, 0, 0), new THREE.CylinderGeometry(0.055, 0.055, 0.12, 8).translate(0.37, 0, 0)].map((q) => cor(q, LATAO)))!;
  const peca = (geo: THREE.BufferGeometry, m: THREE.Material, pai: THREE.Object3D) => {
    const q = new THREE.Mesh(geo, m);
    q.receiveShadow = true;
    q.userData.noCollide = q.userData.noPlan = true;
    pai.add(q);
    return q;
  };
  // um tambor no grupo dele: `roda` = o que gira (em x), `bate()` = o martelo
  return (pai: THREE.Object3D) => {
    const eixo = new THREE.Group();
    eixo.position.y = CY;
    pai.add(eixo);
    peca(roda, mRoda, eixo).castShadow = false;
    peca(casca, mCasca, pai).castShadow = true;
    const mt = new THREE.Group();
    mt.position.set(-0.2, CY + RC + 0.075, 0.02);
    pai.add(mt);
    peca(martelo, mCasca, mt);
    let t = 9;
    return {
      roda: eixo,
      bate: () => void (t = 0),
      anda(dt: number) {
        if (t > 0.6) return;
        t += dt;
        mt.rotation.z = t < 0.1 ? (t / 0.1) * 0.95 : t < 0.2 ? 0.95 * (1 - ((t - 0.1) / 0.1) ** 2) : 0.14 * Math.max(0, Math.sin((t - 0.2) * 24)) * Math.max(0, 1 - (t - 0.2) / 0.3);
      },
    };
  };
}

// ══ O RESTO ══
export interface Medidas9 {
  caixa: Caixa;
  H: number;
  pat: { x0: number; x1: number; z1: number; y: number };
  escX0: number;
  estela: Estela9;
  correntes: { x: number; z: number; y0: number; presa: boolean }[]; // o pé de cada pedra
}
export function arteBemEncerado(kit: Kit, U: Luz5, B: Batch, M: Medidas9, R: { estela: THREE.Material; ferro: THREE.Material }) {
  const latao = segura(new THREE.MeshPhongMaterial({ color: LATAO, shininess: 50, specular: 0x4a3c20, emissive: 0x140e06 }), 0.5);
  const solta = (g: THREE.BufferGeometry, m: THREE.Material) => {
    const q = new THREE.Mesh(g, m);
    q.userData.noCollide = q.userData.noPlan = true;
    q.receiveShadow = true;
    kit.group.add(q);
    return q;
  };
  // ── A ESTELA ── uma laje de ombros redondos (o plano da frente fica onde estava: o desenho está nele)
  {
    const { x0, x1, z, alto } = M.estela;
    const [b, r] = [0.035, 0.75];
    const s = new THREE.Shape();
    s.moveTo(x0 + b, 0);
    s.lineTo(x1 - b, 0);
    s.lineTo(x1 - b, alto - b - r);
    s.absarc(x1 - b - r, alto - b - r, r, 0, Math.PI / 2, false);
    s.lineTo(x0 + b + r, alto - b);
    s.absarc(x0 + b + r, alto - b - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(x0 + b, 0);
    B.add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.4 - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, z + b), R.estela));
  }
  // ── O PARAPEITO ── vazado: do patamar, a máquina se vê inteira por entre as barras. (as caixas que seguram o jogador e o dado são as de antes)
  {
    const { x0, z1, y } = M.pat;
    const fe: THREE.BufferGeometry[] = [];
    const lt: THREE.BufferGeometry[] = [];
    const corre = (a: THREE.Vector3, b: THREE.Vector3) => {
      const L = a.distanceTo(b);
      const emX = Math.abs(b.x - a.x) > 0.1;
      const m = a.clone().lerp(b, 0.5);
      lt.push(new THREE.CylinderGeometry(0.036, 0.036, L, 8).rotateZ(emX ? Math.PI / 2 : 0).rotateX(emX ? 0 : Math.PI / 2).translate(m.x, y + 0.58, m.z));
      fe.push(cx(emX ? L : 0.1, 0.05, emX ? 0.1 : L, m.x, y + 0.025, m.z));
      const n = Math.round(L / 0.42);
      for (let i = 0; i <= n; i++) {
        const p = a.clone().lerp(b, i / n);
        const g = i % 4 === 0 || i === n;
        fe.push(cx(g ? 0.07 : 0.032, 0.56, g ? 0.07 : 0.032, p.x, y + 0.29, p.z));
        if (g) lt.push(new THREE.SphereGeometry(0.06, 8, 5).translate(p.x, y + 0.62, p.z));
      }
    };
    corre(V(x0 + 0.07, 0, M.caixa.Z0 + 0.05), V(x0 + 0.07, 0, z1 - 0.07));
    corre(V(x0 + 0.07, 0, z1 - 0.07), V(M.escX0 - 0.05, 0, z1 - 0.07));
    B.add(new THREE.Mesh(mergeGeometries(fe)!, R.ferro));
    B.add(new THREE.Mesh(mergeGeometries(lt)!, latao));
  }
  // ── AS DUAS CORRENTES ── a mesma pedra bruta, duas vezes: uma no ar; a outra no chão, com o que lhe sobrou da corrente
  // (o ferro delas não segura o dado, como as correntes das outras salas: quem segura são as caixas das pedras)
  const elos: THREE.BufferGeometry[] = [];
  const elo = (g: THREE.BufferGeometry) => {
    const q = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(q.attributes)) if (!['position', 'normal'].includes(k)) q.deleteAttribute(k);
    elos.push(q);
  };
  for (const c of M.correntes) {
    const teto = c.presa ? M.H - c.y0 : 0.9;
    const p = pedraPendurada(U, R.ferro, 0.8, 0.8, 0.8, teto);
    p.grupo.position.set(c.x, c.y0, c.z);
    if (!c.presa) p.grupo.rotation.set(0, 0.5, 0);
    p.grupo.updateMatrixWorld(true);
    for (const q of [...p.grupo.children] as THREE.Mesh[]) {
      if (q !== p.corpo) elo(q.geometry.clone().applyMatrix4(q.matrixWorld));
    }
    p.grupo.remove(...p.grupo.children.filter((q) => q !== p.corpo));
    B.addGroup(p.grupo);
    if (c.presa) continue;
    // (a que partiu: um resto no teto, com o último elo torto; e o resto dela caído por cima da pedra e pelo chão)
    elo(chainGeometry([V(c.x, M.H - 0.02, c.z), V(c.x, 5.05, c.z)], 0.17, 0.032));
    elo(chainGeometry([V(c.x + 0.42, 0.5, c.z + 0.25), V(c.x + 0.52, 0.05, c.z + 0.36), V(c.x + 0.95, 0.04, c.z + 0.5), V(c.x + 1.2, 0.04, c.z + 0.2), V(c.x + 1.05, 0.04, c.z - 0.15)], 0.17, 0.032));
  }
  solta(mergeGeometries(elos)!, R.ferro).castShadow = true;
  // ── A COROA ── em cima da máquina, acima da linha que vai do patamar ao alto da estela
  const [lx, ly, lz] = [0.9, 6.05, -9.5];
  const fogo = new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false });
  const chamas: THREE.Sprite[] = [];
  {
    const lt: THREE.BufferGeometry[] = [new THREE.TorusGeometry(0.72, 0.045, 6, 20).rotateX(Math.PI / 2).translate(lx, ly, lz).toNonIndexed()];
    const fe: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 3; i++) {
      const a = 0.5 + (i * Math.PI * 2) / 3;
      const [x, z] = [lx + Math.cos(a) * 0.72, lz + Math.sin(a) * 0.72];
      lt.push(new THREE.CylinderGeometry(0.13, 0.05, 0.12, 8).translate(x, ly + 0.05, z).toNonIndexed());
      fe.push(chainGeometry([V(x, ly + 0.02, z), V(lx, M.H - 0.45, lz)], 0.2, 0.024));
      const s = new THREE.Sprite(fogo);
      s.scale.set(0.34, (0.34 * FLAME_H) / FLAME_W, 1);
      s.center.set(0.5, 0);
      s.position.set(x, ly + 0.09, z);
      kit.group.add(s);
      chamas.push(s);
    }
    fe.push(chainGeometry([V(lx, M.H - 0.45, lz), V(lx, M.H, lz)], 0.2, 0.03));
    for (const q of [...lt, ...fe]) q.deleteAttribute('uv');
    solta(mergeGeometries(lt)!, latao).userData.noShadow = true;
    solta(mergeGeometries(fe)!, R.ferro).userData.noShadow = true;
  }
  const brilho = kit.flameGlow(lx, ly + 0.25, lz, 2.6);
  const luz = kit.light(lx, ly - 0.35, lz, 0xffbe7c, FORCA);
  luz.shadow = true;
  return {
    anda(t: number) {
      const k = 1 + 0.05 * Math.sin(t * 4.3) + 0.03 * Math.sin(t * 10.7 + 1);
      luz.intensity = FORCA * k;
      fogo.map = kit.frame(t * 9, true);
      chamas.forEach((s, i) => (s.scale.y = ((0.34 * FLAME_H) / FLAME_W) * (0.95 + 0.07 * Math.sin(t * (8 + i) + i * 2))));
      brilho.material.opacity = 0.2 * k * fxDim.value + 0.02 * noise3(t, 0, 0, 1);
    },
  };
}
