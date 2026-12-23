// A ARTE DE «FRIO NOS PÉS» (capítulo 5, s3; docs/cap5/arte.md): as peças da balança, as pedras brutas, os marcos dos pinos, o bafo. A sala (o puzzle, a física,
// as posições) é c5frionospes.ts; aqui só há formas.
//  · A BALANÇA é uma coisa só: um espigão de pedra em cima da porta, o travessão de ferro forjado no alto dele, o fiel que desce pela frente do espigão, e, em
//    cada ponta, a corrente, o quadro de ferro com a palavra e o prato.
//  · O QUE MOSTRA O NÍVEL são coisas PARADAS ao lado das que se mexem: a banqueta de pedra atrás de cada prato (no nível, as duas bordas são uma linha só), o
//    veio reto no meio do espigão (no nível, o fiel o cobre). Nenhuma marca diz até onde se pode pender.
//  · AS PEDRAS são o que há de bruto na sala. Todas iguais no tamanho e com um vão de corrente entre elas: contam-se de longe.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { fbm } from '../fundo';
import { BAYER4, fxClock, share, withFog } from '../fx';
import { chainGeometry } from '../peso';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type Cor = readonly [number, number, number];
const FERRO: Cor = [0.2, 0.19, 0.265]; // o ferro frio: um degrau acima da parede escura de trás, um abaixo das pedras
const GASTO: Cor = [0.5, 0.48, 0.62]; // as quinas que a mão e a corrente lustraram
const PLACA: Cor = [0.045, 0.04, 0.065]; // o fundo da palavra
const BRONZE: Cor = [0.5, 0.33, 0.13];

// (um material só para tudo que é de ferro: a cor está nos vértices)
let ferro: THREE.MeshLambertMaterial | null = null;
export function ferroFrio() {
  if (ferro) return ferro;
  ferro = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x06060b });
  // (colado no olho, o ferro sob a luz do jogador passava do claro e caía no verde da cal, que é outra coisa: o claro se comprime, e o ferro fica frio)
  ferro.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <opaque_fragment>',
      `{
        float l = dot(outgoingLight, vec3(0.3, 0.55, 0.15));
        float cinza = 1.0 - smoothstep(0.02, 0.12, vColor.r - vColor.b);
        outgoingLight = mix(outgoingLight, l * vec3(0.95, 0.88, 1.5), 0.75 * cinza) * (l > 0.13 ? (0.13 + (l - 0.13) * 0.2) / l : 1.0);
      }
      #include <opaque_fragment>`,
    );
  };
  ferro.customProgramCacheKey = () => 'ferro5';
  return ferro;
}
const cor = (g0: THREE.BufferGeometry, c: Cor) => {
  const g = g0.index ? g0.toNonIndexed() : g0;
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  const n = g.attributes.position.count;
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set(c, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
};
export class Forja {
  private gs: THREE.BufferGeometry[] = [];
  geo(g: THREE.BufferGeometry, c: Cor = FERRO) {
    this.gs.push(cor(g, c));
    return this;
  }
  caixa(w: number, h: number, d: number, x: number, y: number, z: number, c: Cor = FERRO) {
    return this.geo(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c);
  }
  // uma barra chata de a até b
  barra(a: THREE.Vector3, b: THREE.Vector3, w: number, d: number, c: Cor = FERRO) {
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
    return this.geo(new THREE.BoxGeometry(w, a.distanceTo(b), d).applyQuaternion(q).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), c);
  }
  corrente(a: THREE.Vector3, b: THREE.Vector3, elo: number, fio: number, c: Cor = FERRO) {
    return this.geo(chainGeometry([a, b], elo, fio), c);
  }
  malha(sombra = true) {
    const m = new THREE.Mesh(mergeGeometries(this.gs)!, ferroFrio());
    this.gs.forEach((g) => g.dispose());
    m.castShadow = sombra;
    m.receiveShadow = true;
    m.userData.noCollide = true;
    return m;
  }
}

// O TRAVESSÃO e o FIEL (giram juntos; a origem é o eixo): fundo no meio e fino nas pontas; a borda de cima, lustrada, é a linha que se vê pender de longe
export function travessaoGeo(braco: number, desce: number) {
  const F = new Forja();
  const L = braco + 0.22;
  const D = 0.24;
  const cima = (u: number) => 0.16 + 0.36 * (1 - u) ** 2 * (1 + 0.6 * u);
  const baixo = (u: number) => -0.14 - 0.34 * (1 - u) ** 1.6;
  const N = 14;
  const s = new THREE.Shape();
  for (let i = -N; i <= N; i++) s[i === -N ? 'moveTo' : 'lineTo']((i / N) * L, cima(Math.abs(i / N)));
  for (let i = N; i >= -N; i--) s.lineTo((i / N) * L, baixo(Math.abs(i / N)));
  F.geo(new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false }).translate(0, 0, -D / 2));
  for (let i = -N; i < N; i++) {
    const [a, b] = [i / N, (i + 1) / N];
    F.barra(V(a * L, cima(Math.abs(a)) + 0.02, 0), V(b * L, cima(Math.abs(b)) + 0.02, 0), 0.075, D + 0.06, GASTO);
  }
  // as cintas, o cubo do eixo, os olhais das pontas
  for (const x of [-2.7, -1.35, 1.35, 2.7]) {
    const u = Math.abs(x) / L;
    F.caixa(0.13, cima(u) - baixo(u) + 0.1, D + 0.1, x, (cima(u) + baixo(u)) / 2, 0);
  }
  F.geo(new THREE.CylinderGeometry(0.36, 0.36, D + 0.16, 14).rotateX(Math.PI / 2));
  F.geo(new THREE.CylinderGeometry(0.17, 0.17, D + 0.34, 10).rotateX(Math.PI / 2), GASTO);
  for (const q of [-1, 1]) F.geo(new THREE.TorusGeometry(0.17, 0.055, 6, 12).translate(q * braco, -0.06, 0), GASTO);
  // o fiel: uma lâmina que desce do eixo e afina, com a ponta em gota
  const z = -(D / 2 + 0.06); // (rente à régua de pedra: afastado dela, de lado o fiel parecia pender)
  F.barra(V(0, -0.2, z), V(0, -desce + 0.3, z), 0.1, 0.05, BRONZE);
  F.geo(new THREE.ConeGeometry(0.13, 0.42, 4).rotateY(Math.PI / 4).rotateX(Math.PI).scale(1, 1, 0.4).translate(0, -desce + 0.1, z), BRONZE);
  F.geo(new THREE.SphereGeometry(0.13, 8, 5).scale(1, 0.8, 0.4).translate(0, -desce + 0.3, z), BRONZE); // (de bronze: o ferro sumia na pedra do espigão)
  return F.malha();
}

// O PRATO e o que o segura até a ponta do travessão. A origem é o meio da face de cima do prato; `alto` = daí ao olhal do travessão; `zt` = o z do travessão.
export const ABA = 0.1; // a aba do prato acima da face dele
export const QUADRO = { y0: 1.32, y1: 2.66, w: 1.4 }; // o quadro da palavra (acima do prato)
export function pratoGeo(mx: number, mz: number, alto: number, zt: number) {
  const F = new Forja();
  const zq = zt + 0.08;
  const ym = (QUADRO.y0 + QUADRO.y1) / 2;
  // o aro do prato: a banda de ferro com o fio de cima gasto (é a linha que se compara com a banqueta)
  for (const s of [-1, 1]) {
    F.caixa(2 * mx + 0.06, 0.2, 0.06, 0, -0.02, s * (mz + 0.005));
    F.caixa(0.06, 0.2, 2 * mz, s * (mx + 0.005), -0.02, 0);
    F.caixa(2 * mx + 0.1, 0.045, 0.1, 0, ABA - 0.022, s * mz, GASTO);
    F.caixa(0.1, 0.045, 2 * mz, s * mx, ABA - 0.022, 0, GASTO);
    // as barras do lado: do prato ao quadro
    F.barra(V(s * (mx - 0.02), -0.05, zq), V(s * (QUADRO.w / 2), QUADRO.y0 + 0.1, zq), 0.09, 0.07);
    F.corrente(V(s * (mx - 0.05), 0.04, -mz + 0.07), V(s * (QUADRO.w / 2), ym + 0.2, zq - 0.03), 0.15, 0.026);
    for (const e of [-1, 1]) F.caixa(0.2, 0.26, 0.2, s * (mx - 0.02), 0.01, e * (mz - 0.02));
    // do quadro ao anel
    F.corrente(V(s * (QUADRO.w / 2 - 0.05), QUADRO.y1 + 0.02, zq), V(s * 0.06, QUADRO.y1 + 0.72, zt), 0.2, 0.036);
  }
  // o quadro, com a chapa escura da palavra
  F.caixa(QUADRO.w, QUADRO.y1 - QUADRO.y0, 0.06, 0, ym, zq, PLACA);
  for (const s of [-1, 1]) {
    F.caixa(0.1, QUADRO.y1 - QUADRO.y0 + 0.1, 0.12, s * (QUADRO.w / 2), ym, zq);
    F.caixa(QUADRO.w + 0.1, 0.1, 0.12, 0, s > 0 ? QUADRO.y1 : QUADRO.y0, zq);
  }
  F.geo(new THREE.TorusGeometry(0.16, 0.05, 6, 12).translate(0, QUADRO.y1 + 0.82, zt), GASTO);
  F.corrente(V(0, QUADRO.y1 + 0.94, zt), V(0, alto - 0.18, zt), 0.26, 0.055);
  return { ferro: F.malha(), z: zq - 0.034, ym };
}

// O ESPIGÃO: a língua de rocha que a Casa deixou em cima da porta para segurar o eixo (perfil em y, simétrico em x; as faces são lisas)
export function espigaoGeo(y0: number, y1: number, w0: number, w1: number, prof: number) {
  const s = new THREE.Shape();
  const N = 10;
  const w = (u: number) => w1 + (w0 - w1) * (1 - u) ** 2.2;
  for (let i = 0; i <= N; i++) s[i ? 'lineTo' : 'moveTo'](w(i / N) / 2, y0 + (y1 - y0) * (i / N));
  s.absarc(0, y1, w1 / 2, 0, Math.PI, false);
  for (let i = N; i >= 0; i--) s.lineTo(-w(i / N) / 2, y0 + (y1 - y0) * (i / N));
  const g = new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 2, curveSegments: 8 });
  return g.translate(0, 0, -prof);
}

// UMA PEDRA dos cachos: bruta, lascada, com um olhal de ferro em cima e outro embaixo. Todas do mesmo tamanho (cabem em `c`); só a forma muda
export function pedraDoCacho(c: number, seed: number) {
  const g0 = new THREE.BoxGeometry(2, 2, 2, 3, 3, 3);
  const p = g0.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const e = Math.pow(Math.abs(x) ** 4 + Math.abs(y) ** 4 + Math.abs(z) ** 4, 1 / 4);
    const k = (c / 2) * (1.06 - 0.24 * Math.max(0, Math.min(1, 0.5 + fbm((x / e) * 1.3, (y / e) * 1.3, (z / e) * 1.3, seed, 2))));
    p.setXYZ(i, (x / e) * k * 0.84, (y / e) * k * 0.98, (z / e) * k * 0.84); // (mais altas que largas: o vão entre um cacho e outro também se vê)
  }
  const g = g0.toNonIndexed(); // (facetas: ninguém a gastou)
  g.computeVertexNormals();
  const a = cor(g, [1, 1, 1]);
  const col = a.attributes.color as THREE.BufferAttribute;
  for (let i = 0; i < col.count; i += 3) {
    const v = 0.86 + 0.2 * Math.abs(Math.sin(i * 12.9 + seed));
    for (let k = 0; k < 3; k++) col.setXYZ(i + k, v, v * 0.985, v);
  }
  return a;
}
export const pedraMat = (claro: number) => new THREE.MeshLambertMaterial({ color: new THREE.Color(0xc8c3c4).multiplyScalar(claro), vertexColors: true, emissive: new THREE.Color(0x34333e).multiplyScalar(claro > 0.8 ? 1 : 0.15) });

// O FIO DO CACHO: a corrente do teto até a pedra de baixo (ela aparece nos vãos entre as pedras). A origem é o pé do cacho.
export const fioGeo = (alto: number) => new Forja().corrente(V(0, 0.2, 0), V(0, alto, 0), 0.15, 0.03).malha(false);

// O PINO: a gola (parada, no chão) e o corpo com a argola (o que afunda)
export const golaGeo = (F: Forja, x: number, z: number) => F.geo(new THREE.CylinderGeometry(0.125, 0.14, 0.05, 10).translate(x, 0.025, z), GASTO).geo(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 10).translate(x, 0.026, z), PLACA);
export const pinoGeo = () =>
  new Forja()
    .geo(new THREE.CylinderGeometry(0.075, 0.075, 0.3, 8).translate(0, 0.0, 0), BRONZE)
    .geo(new THREE.CylinderGeometry(0.12, 0.1, 0.07, 8).translate(0, 0.17, 0), [0.7, 0.5, 0.22])
    .geo(new THREE.TorusGeometry(0.085, 0.024, 5, 10).translate(0, 0.27, 0), BRONZE)
    .malha();

// O MARCO DE UM PINO: a pedra baixa e inclinada em que o nome do cacho se lê de quem vem de longe (deitado no chão, o nome sumia a 4 m). A origem é o meio,
// no chão; a face olha para +z, e sobe `ang` a partir do chão
export const MARCO = { w: 1.0, fundo: 0.5, frente: 0.07, ang: 0.6 };
export function marcoGeo() {
  const { w, fundo: d, frente: h, ang } = MARCO;
  const H = h + d * Math.tan(ang);
  const s = new THREE.Shape();
  s.moveTo(-d / 2, 0);
  s.lineTo(d / 2, 0);
  s.lineTo(d / 2, H);
  s.lineTo(d / 2 - 0.05, H);
  s.lineTo(-d / 2, h);
  s.closePath();
  return { g: new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2).rotateY(Math.PI / 2), H, meio: h + (d / 2) * Math.tan(ang) };
}

// O BAFO: o ar que sai da boca de quem olha, a cada tantos segundos: uma nuvem só, em pontilhado, embaixo do meio da vista, que abre e some. Fraca e curta:
// nunca na frente do que se lê
export function bafo() {
  const u = { uDe: { value: V(0, 0, 0) }, uDir: { value: V(0, 0, -1) }, uK: { value: 0 }, uT: fxClock, uDim: { value: 1 } };
  const mat = share(
    new THREE.ShaderMaterial({
      uniforms: withFog(u as unknown as Record<string, THREE.IUniform>),
      fog: true,
      transparent: true,
      depthWrite: false,
      vertexShader: `uniform vec3 uDe; uniform vec3 uDir; uniform float uK; varying vec2 vQ;
        void main(){
          vQ = position.xy;
          float anda = 1.0 - exp(-2.2 * uK);
          vec4 mv = modelViewMatrix * vec4(uDe + uDir * 0.35 * anda + vec3(0.0, 0.03 * uK, 0.0), 1.0);
          mv.xy += position.xy * vec2(1.4, 0.8) * (0.025 + 0.085 * sqrt(uK));
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `${BAYER4} uniform float uK; uniform float uT; uniform float uDim; varying vec2 vQ;
        float h2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 4375.5); }
        float n2(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + 1.0), f.x), f.y); }
        void main(){
          float n = 0.6 * n2(vQ * 2.6 + vec2(3.0, 7.0 - uT * 0.25)) + 0.4 * n2(vQ * 6.0 + vec2(uT * 0.2, 1.0));
          float a = (1.0 - smoothstep(0.15, 1.0, length(vQ) + (n - 0.5) * 0.9)) * (0.35 + 0.8 * n) * smoothstep(0.0, 0.15, uK) * pow(1.0 - uK, 1.4);
          if (a * 0.62 <= bayer4(gl_FragCoord.xy) * 0.9 + 0.05) discard;
          gl_FragColor = vec4(vec3(0.56, 0.56, 0.74) * uDim, 0.3);
        }`,
    }),
  );
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  m.frustumCulled = false;
  m.renderOrder = 7;
  m.userData.noPlan = m.userData.noCollide = m.userData.noShadow = true;
  let rel = 1.5;
  m.visible = false;
  return {
    m,
    // `de` = os olhos (na sala), `dir` = para onde se olha
    anda(dt: number, de: THREE.Vector3, dir: THREE.Vector3) {
      rel += dt;
      const k = (rel % 5.2) / 1.7;
      if (!m.visible) {
        // (sempre embaixo na vista, para onde quer que se olhe)
        const baixo = V(0, 1, 0).cross(dir).normalize().cross(dir).normalize();
        mat.uniforms.uDe.value.copy(de).addScaledVector(dir, 0.5).addScaledVector(baixo, 0.28);
        mat.uniforms.uDir.value.copy(dir);
      }
      m.visible = k < 1;
      mat.uniforms.uK.value = k;
    },
  };
}
