// A LUZ FRIA DAS SALAS (o capítulo 4 em diante; DIRECAO_DE_ARTE.md §4.2b; cenógrafo, 20/12, DESIGN.md §248): o LÍQUIDO QUE BRILHA e o CRISTAL.
// Pedido do Pedro: «e se esse líquen fosse realmente um líquido, um líquido que brilha… e também em cristal, cristalizado. Aí dá para colocar em
// lugares mais altos, que faça mais sentido, mas não precisa ser sempre um pontinho solto». Substitui o líquen (o `liquen.ts` de §247).
//  · O LÍQUIDO: sai das rachas da rocha e ESCORRE de verdade pela pedra (um fio que corre devagar, grosso, com os bolos de luz descendo nele e as
//    contas paradas onde ele junta), pinga das pontas e JUNTA em poças no pé (a poça respira devagar, a beirada mais clara). Pixel art no shader:
//    a grade de 64 px por metro, nada liso. As poças grandes são a `superficie` da água (agua.ts) com a cor dele (`corLiquido`), e as gotas o
//    `gotejo` com a cor dele.
//  · O CRISTAL: CACHOS de cristal BRUTO (prismas de cinco ou seis faces tortas, a ponta fora do eixo, umas quebradas; nunca lapidado, nunca uma
//    gema) que crescem onde o líquido secou: nas rachas do teto, nos capitéis, nas cornijas, na boca de uma fenda, na linha d'água que baixou
//    (`crosta`). O brilho é de dentro (mais forte no pé, onde ele ainda bebe), as faces em três tons chapados, as arestas claras; um PULSO muito
//    lento e fraco (nunca pisca). É ele a fonte da luz fria: a ÚNICA luz fria de verdade de cada sala fica junto do cacho maior (a sala põe a
//    `kit.light`); o resto é brilho próprio, sem luz.
// Regras do narrador (HISTORIA.md B12): o cristal é VERDE-COBRE (não ciano: não se confunde com as gemas), BRUTO, em CACHOS, não se pega; o
// líquido e o cristal nunca acendem nada (nem fogo, nem frase). Regras do cenógrafo: nunca a menos de 1,3 a 1,5 m de uma casa (o ✕ da Troca é
// verde: a sala passa `longe`), de uma escrita, de uma lousa ou de um soquete; nunca no caminho dos arremessos nem acompanhando o caminho do
// puzzle; no ESCURO da Casa apaga junto (`fxDim`). Dois desenhos por sala (o cristal; o líquido), opacos, sem luz nova.
import * as THREE from 'three';
import { fxClock, fxDim } from './fx';
import { configStore } from '../story/config';

// as cores (verde-cobre: o verde do cobre velho, puxado para o verde, nunca o ciano das gemas)
export const corLiquido = { fundo: 0x0c2219, corpo: 0x2a6e4e, claro: 0x8cd8a6, env: 0x1e4836, espuma: 0xa8e8bc, gota: 0x7cc898 };
const C = (h: number) => new THREE.Color(h);

// ── O CRISTAL ──
const CR_VS = /* glsl */ `
  attribute vec3 aB; attribute float aT; attribute float aPh;
  varying vec3 vN; varying vec3 vB; varying float vT; varying float vPh; varying vec3 vV;
  void main(){
    vN = normalize(mat3(modelMatrix) * normal);
    vB = aB; vT = aT; vPh = aPh;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vV = normalize(cameraPosition - w.xyz);
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const CR_FS = /* glsl */ `
  uniform vec3 uC0; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3; uniform float uT; uniform float uDim; uniform float uMov; uniform float uK;
  varying vec3 vN; varying vec3 vB; varying float vT; varying float vPh; varying vec3 vV;
  void main(){
    vec3 N = normalize(vN);
    // TONS CHAPADOS, os quatro do verde-cobre da paleta (nada de mistura: misturado, o verde caía nos cinzas da água): a face pelo lado para
    // que olha (uma luz de dentro e de cima, fixa: o cristal tem a sua luz, não a da sala), um degrau a mais no PÉ (onde ele ainda bebe o
    // líquido e brilha mais) e nas ARESTAS; a ponta no claro
    float f = dot(N, normalize(vec3(-0.35, 0.8, 0.45))) * 0.5 + 0.5;
    float lv = f > 0.7 ? 2.0 : f > 0.42 ? 1.0 : 0.0;
    if (vT < 0.3) lv += 1.0;
    float e = min(min(vB.x, vB.y), vB.z);
    if (e < fwidth(e) * 1.2) lv += 1.0;
    if (vT > 0.93) lv = 3.0;
    lv = min(lv, 3.0);
    vec3 c = lv < 0.5 ? uC0 : lv < 1.5 ? uC1 : lv < 2.5 ? uC2 : uC3;
    // o pulso: muito lento e fraco (nunca pisca), cada cacho no seu tempo
    float p = 1.0 + 0.05 * sin(uT * 0.28 * uMov + vPh);
    gl_FragColor = vec4(c * p * max(uDim, 0.1) * uK, 1.0);
  }`;

// ── O LÍQUIDO (o fio e a poça pequena) ──
const LQ_VS = /* glsl */ `
  attribute vec4 aL; // x: de través (0..1, no fio) ou x local (m, na poça); y: o comprimento (m, do alto) ou z local (m); z: a largura (m) ou o raio; w: 0 fio, 1 poça
  attribute float aPh; attribute float aE;
  varying vec4 vL; varying float vPh; varying float vE;
  void main(){
    vL = aL; vPh = aPh; vE = aE;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;
const LQ_FS = /* glsl */ `
  uniform vec3 uFundo; uniform vec3 uCorpo; uniform vec3 uClaro; uniform float uT; uniform float uDim; uniform float uMov; uniform float uK;
  varying vec4 vL; varying float vPh; varying float vE;
  float h1(float n){ return fract(sin(n * 12.9898 + 4.1) * 43758.5453); }
  float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main(){
    vec3 c;
    float t = uT * uMov;
    if (vL.w < 0.5) {
      // O FIO: a grade de 64 px por metro. Por fora, a PEDRA MOLHADA (quase preta, a borda pontilhada); por dentro, a película do líquido, que
      // brilha pouco onde é fina e muito onde é grossa (os trechos mudam pelo caminho); as contas paradas; os bolos que descem
      float py = floor(vL.y * 64.0);
      float wpx = vL.z * 64.0;
      float cx = floor((vL.x - 0.5) * wpx) + 0.5;
      float hw = 0.5 * wpx * (0.55 + 0.45 * h1(floor(py / 4.0) + vPh * 7.0));
      // (o alto do fio, onde a pedra ainda seca, é fino e falha)
      float topo = smoothstep(0.0, 0.6, vL.y);
      hw *= 0.5 + 0.5 * topo;
      float ed = abs(cx) - hw;
      if (ed > 0.0) discard;
      if (ed > -1.6 && h2(vec2(py, cx) + vPh) > 0.45) discard;
      if (topo < 0.9 && h1(py + vPh) > topo + 0.3) discard;
      float grosso = smoothstep(0.3, 0.75, h1(floor(py / 7.0) + vPh * 5.0));
      float miolo = mix(0.6, max(1.1, hw * 0.5), grosso);
      c = uFundo * 0.7;
      if (abs(cx) < miolo) c = mix(mix(uFundo, uCorpo, 0.4), uCorpo, grosso);
      // as CONTAS: onde a pedra segura, o líquido junta e engrossa (paradas)
      float conta = step(0.88, h1(floor(py / 9.0) + vPh * 3.0));
      if (conta > 0.5 && abs(cx) < miolo + 1.0) c = mix(uCorpo, uClaro, 0.45);
      // os BOLOS que descem: o líquido é grosso, corre devagar (0,3 a 0,45 m/s), um bolo a cada ~0,7 m
      float sp = 0.3 + 0.15 * h1(vPh);
      float f = fract(vL.y * 1.45 - t * sp * 1.45 + vPh);
      if (f < 0.08 && abs(cx) < miolo + 0.6) c = mix(uCorpo, uClaro, 0.85 - f * 4.0);
    } else {
      // A POÇA: a grade de 64 px por metro no chão; a beirada mais clara (o menisco), a superfície que respira devagar, uns brilhos parados
      vec2 q = floor(vL.xy * 64.0);
      float r = length(vL.xy) / max(vL.z, 0.01);
      c = mix(uFundo, uCorpo, 0.75);
      float onda = sin(r * 18.0 - t * 0.9 + vPh);
      if (onda > 0.82) c = mix(c, uCorpo, 0.8);
      if (vE > 0.78) c = mix(uCorpo, uClaro, 0.35);
      if (h2(q + floor(vPh * 9.0)) > 0.985) c = mix(c, uClaro, 0.6 + 0.3 * sin(t * 0.7 + h2(q) * 6.28));
    }
    gl_FragColor = vec4(c * max(uDim, 0.1) * uK, 1.0);
  }`;

const PXL = 64; // px por metro do líquido

export interface LuzFria {
  // um CACHO de cristal na superfície de normal `n` (unitária), com o pé em `p`; `tam` = o comprimento do cristal maior (m)
  cacho(p: THREE.Vector3, n: THREE.Vector3, tam: number, o?: { quantos?: number; abre?: number; deitado?: number }): void;
  // uma CROSTA de cristais miúdos ao longo de uma linha (onde o líquido secou: a linha d'água que baixou, a beira de uma poça)
  crosta(a: THREE.Vector3, b: THREE.Vector3, n: THREE.Vector3, o?: { tam?: number; passo?: number; falhas?: number }): void;
  // um FIO do líquido que escorre pela pedra de `a` (a racha) a `b` (onde ele junta), serpenteando; `poca` = o raio da poça no pé (0 = sem poça)
  fio(a: THREE.Vector3, b: THREE.Vector3, n: THREE.Vector3, o?: { w?: number; poca?: number; chao?: number }): void;
  // um FIO numa COLUNA redonda: o meio em (cx, cz), o raio em cada altura `r(y)`, de y1 (no alto) a y0 (o pé), no ângulo `ang` (rad; 0 = +x)
  fioColuna(cx: number, cz: number, r: (y: number) => number, y0: number, y1: number, ang: number, o?: { w?: number; poca?: number }): void;
  // uma POÇA pequena do líquido no chão (ou numa laje), em y
  poca(x: number, y: number, z: number, raio: number): void;
  malhas(): THREE.Mesh[];
  readonly n: number;
}

// `longe`: pontos (x, y, z, r) que o líquido e o cristal evitam (as casas, as escritas); `seed` deixa cada sala com o seu desenho
export function criaLuzFria(o: { seed: number; longe?: [number, number, number, number][]; forca?: number }): LuzFria {
  const cfg = configStore.get();
  const COARSE = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;
  const pouco = cfg.quality === 'baixa' ? 0.55 : cfg.quality === 'media' || COARSE ? 0.8 : 1;
  let s = o.seed >>> 0 || 1;
  const r = () => ((s = (s * 16807) % 2147483647) & 0xffffff) / 0x1000000;
  const livre = (p: THREE.Vector3) => !(o.longe ?? []).some(([x, y, z, rr]) => Math.hypot(p.x - x, p.y - y, p.z - z) < rr);
  let feitos = 0;
  // ── as listas do cristal (sem índice: as faces chapadas) ──
  const CP: number[] = [];
  const CB: number[] = [];
  const CT: number[] = [];
  const CF: number[] = [];
  // ── as do líquido ──
  const LP: number[] = [];
  const LL: number[] = [];
  const LF: number[] = [];
  const LE: number[] = [];
  const LI: number[] = [];
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const eixos = (d: THREE.Vector3) => {
    const ref = Math.abs(d.y) > 0.85 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    e1.crossVectors(d, ref).normalize();
    e2.crossVectors(d, e1).normalize();
  };
  // UM CRISTAL: o prisma de 5 ou 6 faces tortas, um pouco mais fino em cima, a ponta fora do eixo (ou quebrada)
  const BX = [1, 1, 0];
  const BY = [0, 1, 0];
  const BZ = [0, 1, 1];
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, ta: number, tb: number, tc: number, ph: number, esconde: boolean) => {
    CP.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    // (a aresta a–c é a diagonal de uma face: escondida)
    if (esconde) CB.push(...BX, ...BY, ...BZ);
    else CB.push(1, 0, 0, 0, 1, 0, 0, 0, 1);
    CT.push(ta, tb, tc);
    CF.push(ph, ph, ph);
  };
  const umCristal = (pe: THREE.Vector3, d: THREE.Vector3, L: number, raio: number, ph: number) => {
    eixos(d);
    const n = r() < 0.5 ? 5 : 6;
    const a0 = r() * 6.28;
    const ang = Array.from({ length: n }, (_, i) => a0 + (i / n) * Math.PI * 2 + (r() - 0.5) * 0.35);
    const rad = ang.map(() => raio * (0.75 + r() * 0.4));
    const kTopo = 0.7 + r() * 0.15;
    const afina = 0.82 + r() * 0.15;
    const baixo = ang.map((a, i) => pe.clone().addScaledVector(d, -0.06).addScaledVector(e1, Math.cos(a) * rad[i]).addScaledVector(e2, Math.sin(a) * rad[i]));
    const cima = ang.map((a, i) => pe.clone().addScaledVector(d, L * kTopo).addScaledVector(e1, Math.cos(a) * rad[i] * afina).addScaledVector(e2, Math.sin(a) * rad[i] * afina));
    const quebrada = r() < 0.22;
    const ponta = pe.clone().addScaledVector(d, quebrada ? L * (kTopo + 0.05) : L).addScaledVector(e1, (r() - 0.5) * raio * 0.6).addScaledVector(e2, (r() - 0.5) * raio * 0.6);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      tri(baixo[i], baixo[j], cima[j], 0, 0, kTopo, ph, true);
      tri(cima[j], cima[i], baixo[i], kTopo, kTopo, 0, ph, true);
      tri(cima[i], cima[j], ponta, kTopo, kTopo, 1, ph, false);
    }
  };
  const L: LuzFria = {
    get n() {
      return feitos;
    },
    cacho(p, nrm, tam, op = {}) {
      if (!livre(p)) return;
      feitos++;
      const n = nrm.clone().normalize();
      const ph = r() * 6.28;
      const quantos = Math.max(2, Math.round((op.quantos ?? 3 + Math.floor(r() * 3)) * (0.6 + 0.4 * pouco)));
      const abre = op.abre ?? 0.6;
      // a base do cacho na superfície (os eixos dela)
      const ref = Math.abs(n.y) > 0.85 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
      const t1 = new THREE.Vector3().crossVectors(n, ref).normalize();
      const t2 = new THREE.Vector3().crossVectors(n, t1).normalize();
      const dir = new THREE.Vector3();
      for (let i = 0; i < quantos; i++) {
        const maior = i === 0;
        const k = maior ? 1 : 0.28 + r() * 0.5;
        const Lc = tam * k;
        const az = r() * 6.28;
        const inc = maior ? r() * 0.15 : 0.15 + r() * abre;
        dir.copy(n).multiplyScalar(Math.cos(inc)).addScaledVector(t1, Math.sin(inc) * Math.cos(az)).addScaledVector(t2, Math.sin(inc) * Math.sin(az));
        // (`deitado`: puxa os cristais para um lado da superfície, como os que crescem de uma racha para fora e para baixo)
        if (op.deitado) dir.addScaledVector(new THREE.Vector3(0, -1, 0), op.deitado).normalize();
        const off = maior ? 0 : tam * (0.12 + r() * 0.28);
        const pe = p.clone().addScaledVector(t1, Math.cos(az) * off).addScaledVector(t2, Math.sin(az) * off);
        umCristal(pe, dir.clone().normalize(), Lc, Lc * (0.17 + r() * 0.08), ph);
      }
      // os miúdos no pé (o cacho cresce em volta, nunca um pau só)
      for (let i = 0; i < Math.round(2 * pouco); i++) {
        const az = r() * 6.28;
        const off = tam * (0.25 + r() * 0.3);
        const pe = p.clone().addScaledVector(t1, Math.cos(az) * off).addScaledVector(t2, Math.sin(az) * off);
        dir.copy(n).addScaledVector(t1, Math.cos(az) * 0.8).addScaledVector(t2, Math.sin(az) * 0.8).normalize();
        const Lc = tam * (0.12 + r() * 0.12);
        umCristal(pe, dir.clone(), Lc, Lc * 0.22, ph);
      }
    },
    crosta(a, b, nrm, op = {}) {
      const n = nrm.clone().normalize();
      const tam = op.tam ?? 0.12;
      const passo = (op.passo ?? 0.4) / pouco;
      const len = a.distanceTo(b);
      const m = Math.max(1, Math.round(len / passo));
      const p = new THREE.Vector3();
      const ph = r() * 6.28;
      for (let i = 0; i < m; i++) {
        if (r() < (op.falhas ?? 0.3)) continue;
        p.copy(a).lerp(b, (i + r()) / m);
        if (!livre(p)) continue;
        feitos++;
        const k = 0.5 + r() * 0.8;
        const quantos = 1 + Math.floor(r() * 3);
        const ref = Math.abs(n.y) > 0.85 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
        const t1 = new THREE.Vector3().crossVectors(n, ref).normalize();
        const t2 = new THREE.Vector3().crossVectors(n, t1).normalize();
        for (let j = 0; j < quantos; j++) {
          const az = r() * 6.28;
          const d = n.clone().addScaledVector(t1, Math.cos(az) * 0.6 * r()).addScaledVector(t2, Math.sin(az) * 0.6 * r()).normalize();
          const Lc = tam * k * (0.5 + r() * 0.6);
          umCristal(p.clone().addScaledVector(t1, (r() - 0.5) * tam).addScaledVector(t2, (r() - 0.5) * tam * 0.5), d, Lc, Lc * (0.18 + r() * 0.08), ph + i * 0.4);
        }
      }
    },
    fio(a, b, nrm, op = {}) {
      if (!livre(a) && !livre(b)) return;
      if (r() > pouco + 0.15) return;
      feitos++;
      const n = nrm.clone().normalize();
      const w = op.w ?? 0.18;
      const ph = r() * 6.28;
      const len = a.distanceTo(b);
      const m = Math.max(2, Math.round(len / 0.06));
      const down = new THREE.Vector3().subVectors(b, a).normalize();
      const side = new THREE.Vector3().crossVectors(n, down).normalize();
      // o caminho: serpenteia (pouco no alto, mais embaixo) e dá um ou dois DEGRAUS (onde bate numa camada que sai, corre de lado um palmo)
      const fa = [1.1 + r() * 1.4, 2.9 + r() * 2.2, 6 + r() * 4];
      const pa = [r() * 6.28, r() * 6.28, r() * 6.28];
      const degraus = Array.from({ length: 1 + Math.floor(r() * 2) }, () => ({ t: 0.2 + r() * 0.6, d: (r() < 0.5 ? -1 : 1) * (0.06 + r() * 0.12) }));
      const lado = (t: number) => {
        let l = (0.08 * Math.sin(t * fa[0] * 3.1 + pa[0]) + 0.035 * Math.sin(t * fa[1] * 3.1 + pa[1]) + 0.015 * Math.sin(t * fa[2] * 3.1 + pa[2])) * (0.35 + 0.65 * t);
        for (const dg of degraus) l += dg.d * Math.min(1, Math.max(0, (t - dg.t) / 0.04));
        return l;
      };
      const bi = LP.length / 3;
      const p = new THREE.Vector3();
      for (let i = 0; i <= m; i++) {
        const t = i / m;
        p.copy(a).lerp(b, t).addScaledVector(side, lado(t)).addScaledVector(n, 0.012);
        const ww = w * (0.7 + 0.3 * t);
        for (const k of [0, 1]) {
          const q = p.clone().addScaledVector(side, (k - 0.5) * ww);
          LP.push(q.x, q.y, q.z);
          LL.push(k, t * len, ww, 0);
          LF.push(ph);
          LE.push(0);
        }
        if (i > 0) {
          const v = bi + i * 2;
          LI.push(v - 2, v - 1, v + 1, v - 2, v + 1, v);
        }
      }
      if (op.poca) L.poca(b.x + n.x * 0.04, op.chao ?? b.y, b.z + n.z * 0.04, op.poca);
    },
    fioColuna(cx, cz, rr, y0, y1, ang, op = {}) {
      if (r() > pouco + 0.15) return;
      const w = op.w ?? 0.13;
      const ph = r() * 6.28;
      const m = Math.max(2, Math.round((y1 - y0) / 0.08));
      const len = y1 - y0;
      const bi = LP.length / 3;
      const nn = new THREE.Vector3();
      const tg = new THREE.Vector3();
      for (let i = 0; i <= m; i++) {
        const t = i / m;
        const y = y1 - t * len;
        const a = ang + 0.1 * Math.sin(t * 7 + ph);
        const R = rr(y) + 0.012;
        nn.set(Math.cos(a), 0, Math.sin(a));
        tg.set(-Math.sin(a), 0, Math.cos(a));
        const ww = w * (0.7 + 0.3 * t);
        for (const k of [0, 1]) {
          // (a largura segue a pedra curva: as duas bordas no mesmo raio)
          const da = ((k - 0.5) * ww) / R;
          LP.push(cx + Math.cos(a + da) * R, y, cz + Math.sin(a + da) * R);
          LL.push(k, t * len, ww, 0);
          LF.push(ph);
          LE.push(0);
        }
        if (i > 0) {
          const v = bi + i * 2;
          LI.push(v - 2, v - 1, v + 1, v - 2, v + 1, v);
        }
      }
      feitos++;
      if (op.poca) L.poca(cx + Math.cos(ang) * (rr(y0) + 0.25), 0.004, cz + Math.sin(ang) * (rr(y0) + 0.25), op.poca);
      void tg;
    },
    poca(x, y, z, raio) {
      const p = new THREE.Vector3(x, y, z);
      if (!livre(p)) return;
      feitos++;
      const N = 14;
      const ph = r() * 6.28;
      const bi = LP.length / 3;
      LP.push(x, y + 0.006, z);
      LL.push(0, 0, raio, 1);
      LF.push(ph);
      LE.push(0);
      const sd = r() * 10;
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2;
        const k = 0.72 + 0.28 * Math.sin(a * 3 + sd) * Math.cos(a * 2 - sd * 0.7) + (r() - 0.5) * 0.12;
        const dx = Math.cos(a) * raio * k;
        const dz = Math.sin(a) * raio * k * (0.75 + 0.25 * Math.sin(sd));
        LP.push(x + dx, y + 0.006, z + dz);
        LL.push(dx, dz, raio, 1);
        LF.push(ph);
        LE.push(1);
      }
      for (let i = 0; i < N; i++) LI.push(bi, bi + 1 + ((i + 1) % N), bi + 1 + i);
    },
    malhas() {
      const out: THREE.Mesh[] = [];
      const mov = { value: cfg.reduceMotion ? 0 : 1 };
      const k = { value: o.forca ?? 1 };
      if (CP.length) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(CP, 3));
        g.setAttribute('aB', new THREE.Float32BufferAttribute(CB, 3));
        g.setAttribute('aT', new THREE.Float32BufferAttribute(CT, 1));
        g.setAttribute('aPh', new THREE.Float32BufferAttribute(CF, 1));
        g.computeVertexNormals();
        g.computeBoundingSphere();
        const m = new THREE.ShaderMaterial({
          uniforms: { uC0: { value: C(0x17442c) }, uC1: { value: C(0x2a744d) }, uC2: { value: C(0x4fb880) }, uC3: { value: C(0xa6f0c9) }, uT: fxClock, uDim: fxDim, uMov: mov, uK: k },
          vertexShader: CR_VS,
          fragmentShader: CR_FS,
        });
        const me = new THREE.Mesh(g, m);
        me.userData.noPlan = true;
        me.userData.noCollide = true;
        out.push(me);
      }
      if (LI.length) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(LP, 3));
        g.setAttribute('aL', new THREE.Float32BufferAttribute(LL, 4));
        g.setAttribute('aPh', new THREE.Float32BufferAttribute(LF, 1));
        g.setAttribute('aE', new THREE.Float32BufferAttribute(LE, 1));
        g.setIndex(LI);
        g.computeBoundingSphere();
        const m = new THREE.ShaderMaterial({
          uniforms: { uFundo: { value: C(corLiquido.fundo) }, uCorpo: { value: C(corLiquido.corpo) }, uClaro: { value: C(corLiquido.claro) }, uT: fxClock, uDim: fxDim, uMov: mov, uK: k },
          vertexShader: LQ_VS,
          fragmentShader: LQ_FS,
          side: THREE.DoubleSide,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        });
        const me = new THREE.Mesh(g, m);
        me.userData.noPlan = true;
        me.userData.noCollide = true;
        me.renderOrder = 1;
        out.push(me);
      }
      return out;
    },
  };
  void PXL;
  return L;
}

// a POÇA GRANDE do líquido (a `superficie` da água com a cor dele): as opções para `superficie(kit, { geo, ...poçaQueBrilha })`
export const pocaQueBrilha = {
  flow: [0, 0] as [number, number],
  turb: 0.06,
  scale: 1.8,
  deep: corLiquido.fundo,
  lit: corLiquido.corpo,
  env: corLiquido.env,
  foamColor: corLiquido.espuma,
  f0: 0.12,
  turva: 40, // (o líquido tem cor própria: num dedo dele já não se vê o chão)
};
