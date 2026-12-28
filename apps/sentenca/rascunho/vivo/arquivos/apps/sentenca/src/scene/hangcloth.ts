// O PANO COM PESO (DESIGN.md §151, pedido do Pedro, 03/12). Os panos pendurados (os de BOATO que o Fogo queima, os estandartes, os livros
// cobertos da Biblioteca, o trapo da entrada do Pano) eram uma placa rígida colada na parede. Agora cada um é uma GRADE pequena de 6×8 pontos
// (Verlet, como as correntes do §124.1 e o manto do Escrivão, só que muito mais barata), com a fileira de cima presa na vara:
//  · a gravidade o deixa pender; o ar da sala o mexe (uma corrente de ar fraca dentro de casa, que vem e vai em rajadas e às vezes para; o vento
//    forte do Claustro, que vira com o cata-vento); quem passa perto empurra o ar, e o corpo e o dado o empurram de verdade;
//  · com PAREDE atrás, um plano o segura a 2,5 cm dela (não atravessa, e também não fica colado); SOLTO (`free`, pendurado numa viga ou dentro
//    de uma gaiola), ele balança para os dois lados até `free` metros do prumo;
//  · ele NÃO ESTICA (cada coluna é refeita de cima para baixo com o comprimento certo) e quase não dobra (vizinhos de dois em dois e as diagonais
//    seguram a forma), e uma mola fraca o puxa para a forma de repouso: os símbolos bordados são pista de puzzle e continuam legíveis.
//  · A QUEIMA segue o pano deformado: o material apaga (`discard`) o que está abaixo da linha do fogo, com a borda irregular, um fio em brasa e a
//    faixa chamuscada acima dela; as chamas andam na borda do pano de verdade (`at`).
// O CUSTO (celular, §144): 48 pontos, duas voltas de restrições por passo de 1/60 s (no máximo dois passos por quadro), nada alocado por quadro;
// só anda quando o pano foi DESENHADO no quadro anterior (fora da tela, numa sala escondida ou atrás da névoa ele congela); longe (> 18 m) congela;
// sem vento e parado, ele DORME até algo o acordar. Nenhuma luz nova. O teste de queima do dado continua no plano de repouso (quem chama decide).
import * as THREE from 'three';
import type { Ctx } from './types';

// (só em desenvolvimento) `?panofisica=0` desliga a simulação (os panos ficam no prumo, rígidos): para medir o custo dela, antes e depois
export const PANO_FISICA = !(import.meta.env.DEV && new URLSearchParams(location.search).get('panofisica') === '0');

const NX = 6; // pontos por fileira
const NY = 8; // fileiras (a 0 é a de cima, presa na vara)
const NP = NX * NY;
const STEP = 1 / 60;
const GRAV = 9.8;
const DAMP = 0.035; // atrito do ar por passo (pano pesado: assenta logo, sem tremer)
const K_REST = 5; // a mola fraca de volta à forma de repouso (1/s²)
const WIND_A = 3.4; // aceleração (m/s²) do vento de força 1

// a malha das restrições (a mesma para todos os panos): pares de pontos e o tipo (0 = vizinho de lado, 1 = diagonal, 2 = dois de lado,
// 3 = dois para baixo). A vertical simples é refeita à parte (de cima para baixo), sem esticar.
const CA: number[] = [];
const CB: number[] = [];
const CT: number[] = [];
const con = (a: number, b: number, t: number) => {
  CA.push(a);
  CB.push(b);
  CT.push(t);
};
for (let j = 0; j < NY; j++)
  for (let i = 0; i < NX; i++) {
    const k = j * NX + i;
    if (i + 1 < NX) con(k, k + 1, 0);
    if (i + 2 < NX) con(k, k + 2, 2);
    if (j + 1 < NY) con(k, k + NX, 4);
    if (j + 2 < NY) con(k, k + 2 * NX, 3);
    if (j + 1 < NY && i + 1 < NX) {
      con(k, k + NX + 1, 1);
      con(k + 1, k + NX, 1);
    }
  }
const NC = CA.length;
const CAi = Uint8Array.from(CA);
const CBi = Uint8Array.from(CB);
const CTi = Uint8Array.from(CT);
const STIFF = [1, 0.55, 0.5, 0.35, 1];
// u (0 = esquerda, 1 = direita) e v (0 = em cima, 1 = embaixo) de cada ponto
const PU = new Float32Array(NP);
const PV = new Float32Array(NP);
for (let k = 0; k < NP; k++) {
  PU[k] = (k % NX) / (NX - 1);
  PV[k] = Math.floor(k / NX) / (NY - 1);
}

// O MATERIAL do pano: o de sempre (Lambert, a textura bordada, os dois lados), mais a QUEIMA no shader. Todos os panos usam o MESMO programa
// (a mesma chave), então nada se monta no meio do jogo (§144): queimar só muda o número `uBurn` (0 = inteiro, 1 = queimado).
const BURN_GLSL = `#include <map_fragment>
  if (uBurn > 0.0) {
    float cn = fract(sin(floor(vMapUv.x * 23.0) * 12.9898) * 43758.5453);
    float e = vMapUv.y - (uBurn * 1.08 - 0.04 + (cn - 0.5) * 0.05);
    if (e < 0.0) discard;
    diffuseColor.rgb *= mix(0.14, 1.0, smoothstep(0.0, 0.07, e));
    totalEmissiveRadiance += vec3(1.0, 0.42, 0.1) * (1.0 - smoothstep(0.0, 0.016, e)) * 1.4;
  }`;
export function clothMaterial(map: THREE.Texture) {
  const burn = { value: 0 };
  const mat = new THREE.MeshLambertMaterial({ map, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uBurn = burn;
    sh.fragmentShader = 'uniform float uBurn;\n' + sh.fragmentShader.replace('#include <map_fragment>', BURN_GLSL);
  };
  mat.customProgramCacheKey = () => 'pano-queima';
  return { mat, burn };
}

export interface HangOpts {
  w: number;
  h: number;
  top: THREE.Vector3; // o meio da borda de cima (na vara), local da sala
  n: THREE.Vector3; // para onde o pano olha (para fora da parede)
  map: THREE.Texture;
  wall?: number; // a parede fica a esta distância ATRÁS do pano (padrão 0,06); ignorado com `free`
  free?: number; // SOLTO (viga, gaiola): balança para os dois lados até esta distância do prumo
  wind?: number; // a força do ar parado da sala (0 = nada; ~0,1 dentro de casa; ~0,4 num pátio; o Claustro manda o dele com `setWind`)
  seed?: number;
}

const _v = new THREE.Vector3();
// (só em desenvolvimento) `__panos()`: cada pano (desenhado? dormindo? quanto saiu do prumo, em cm) e o custo da simulação (ms somados, passos)
const ALL: WeakRef<HangCloth>[] = [];
const COST = { ms: 0, steps: 0, frames: 0 };
if (import.meta.env.DEV)
  (globalThis as Record<string, unknown>).__panos = (reset = false) => {
    const out = { ...COST, panos: ALL.flatMap((w) => w.deref()?.debug() ?? []) };
    if (reset) COST.ms = COST.steps = COST.frames = 0;
    return out;
  };

export class HangCloth {
  readonly mesh: THREE.Mesh;
  readonly burn: { value: number };
  private P = new Float32Array(NP * 3);
  private Q = new Float32Array(NP * 3); // a posição no passo anterior (Verlet)
  private R = new Float32Array(NP * 3); // a forma de repouso
  private L = new Float32Array(NC); // o comprimento de cada restrição
  private pos: THREE.BufferAttribute;
  private nor: THREE.BufferAttribute;
  private nx: number;
  private nz: number;
  private rx: number; // a direção "para a direita" do pano
  private rz: number;
  private dy: number; // a distância entre fileiras
  private cx: number; // o meio do pano em repouso
  private cy: number;
  private cz: number;
  private plane: number; // n·p do plano da parede (com a folga) ou do prumo (solto)
  private free: number;
  private base: number;
  private ph: number;
  private acc = 0;
  private seen = false;
  private asleep = false;
  private calm = 0;
  private dirty = false;
  private ppx = NaN; // onde o jogador estava (para o ar que ele empurra ao passar)
  private ppz = NaN;
  // o vento que a sala manda (direção no chão e força); sem isso, o ar parado da sala (`wind`)
  private wdx = 0;
  private wdz = 0;
  private ws = -1;
  heat = 0; // ar quente embaixo (um braseiro aceso): o pano tremula mais

  constructor(readonly o: HangOpts) {
    const { w, h, top, n } = o;
    this.nx = n.x;
    this.nz = n.z;
    this.rx = n.z;
    this.rz = -n.x;
    this.dy = h / (NY - 1);
    this.cx = top.x;
    this.cy = top.y - h / 2;
    this.cz = top.z;
    this.free = o.free ?? 0;
    this.plane = this.free ? top.x * n.x + top.z * n.z : top.x * n.x + top.z * n.z - (o.wall ?? 0.06) + 0.025;
    this.base = o.wind ?? 0.1;
    this.ph = (o.seed ?? (top.x * 7.3 + top.z * 3.1)) % 100;
    const dx = w / (NX - 1);
    for (let k = 0; k < NP; k++) {
      const s = (PU[k] - 0.5) * w;
      this.R[k * 3] = top.x + this.rx * s;
      this.R[k * 3 + 1] = top.y - PV[k] * h;
      this.R[k * 3 + 2] = top.z + this.rz * s;
    }
    const LEN = [dx, Math.hypot(dx, this.dy), 2 * dx, 2 * this.dy, this.dy];
    for (let c = 0; c < NC; c++) this.L[c] = LEN[CTi[c]];
    const geo = new THREE.PlaneGeometry(w, h, NX - 1, NY - 1); // (a ordem dos pontos é a da grade: fileira de cima primeiro; o UV já vem certo)
    this.pos = geo.attributes.position as THREE.BufferAttribute;
    this.nor = geo.attributes.normal as THREE.BufferAttribute;
    this.pos.setUsage(THREE.DynamicDrawUsage);
    this.nor.setUsage(THREE.DynamicDrawUsage);
    // a esfera de recorte fica fixa (a do repouso, com folga para o balanço): nada de recalcular a cada quadro
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(this.cx, this.cy, this.cz), Math.hypot(w, h) / 2 + 0.3 + this.free);
    const { mat, burn } = clothMaterial(o.map);
    this.burn = burn;
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.userData.noCollide = true; // (fino; o Fogo o queima pela distância: §124)
    // ele só simula se foi desenhado no quadro anterior (o motor não desenha o que está fora da tela, numa sala escondida ou atrás da névoa)
    this.mesh.onBeforeRender = () => {
      this.seen = true;
    };
    this.reset();
    if (import.meta.env.DEV) ALL.push(new WeakRef(this));
  }

  // (testes) o maior desvio do prumo (cm), dormindo?, o desvio da borda de baixo para fora da parede (cm, + = para a frente)
  debug() {
    let m = 0;
    for (let k = 0; k < NP * 3; k += 3) m = Math.max(m, Math.hypot(this.P[k] - this.R[k], this.P[k + 1] - this.R[k + 1], this.P[k + 2] - this.R[k + 2]));
    const b = (NP - NX / 2) * 3;
    const out = (this.P[b] - this.R[b]) * this.nx + (this.P[b + 2] - this.R[b + 2]) * this.nz;
    return { at: [+this.cx.toFixed(2), +this.cy.toFixed(2), +this.cz.toFixed(2)], vis: this.mesh.visible, asleep: this.asleep, cm: +(m * 100).toFixed(1), out: +(out * 100).toFixed(1), burn: +this.burn.value.toFixed(2) };
  }

  // de volta ao prumo, parado (a Casa pendura de novo; o jogador saiu da sala)
  reset() {
    this.P.set(this.R);
    this.Q.set(this.R);
    this.acc = 0;
    this.asleep = false;
    this.calm = 0;
    this.write();
  }

  // o vento da sala (direção no chão, não precisa ser unitária) e a força (0 a 1); `s < 0` volta ao ar parado da sala
  setWind(dx: number, dz: number, s: number) {
    this.wdx = dx;
    this.wdz = dz;
    this.ws = s;
  }

  // o ponto do pano DEFORMADO em (u, v): u de 0 (esquerda) a 1 (direita), v de 0 (embaixo) a 1 (em cima), como o UV
  at(u: number, v: number, out: THREE.Vector3) {
    const gx = Math.min(NX - 1.0001, Math.max(0, u * (NX - 1)));
    const gy = Math.min(NY - 1.0001, Math.max(0, (1 - v) * (NY - 1)));
    const i = Math.floor(gx);
    const j = Math.floor(gy);
    const fx = gx - i;
    const fy = gy - j;
    const P = this.P;
    const a = (j * NX + i) * 3;
    const b = a + 3;
    const c = a + NX * 3;
    const d = c + 3;
    for (let q = 0; q < 3; q++) {
      const top = P[a + q] + (P[b + q] - P[a + q]) * fx;
      const bot = P[c + q] + (P[d + q] - P[c + q]) * fx;
      out.setComponent(q, top + (bot - top) * fy);
    }
    return out;
  }

  // a força do ar parado da sala agora: rajadas que vêm e vão; dentro de casa (força baixa) há momentos de calma, em que o pano assenta e dorme
  private draft(t: number) {
    const g = 1.25 * Math.sin(t * 0.17 + this.ph) + 0.55 * Math.sin(t * 0.43 + this.ph * 1.7) + 0.35;
    const floor = this.base >= 0.3 ? 0.45 : 0;
    return this.base * (floor + (1 - floor) * Math.min(1, Math.max(0, g)));
  }

  step(dt: number, t: number, ctx: Ctx) {
    if (!import.meta.env.DEV) return this.run(dt, t, ctx);
    const t0 = performance.now();
    const n = this.run(dt, t, ctx);
    if (n) {
      COST.ms += performance.now() - t0;
      COST.steps += n;
      COST.frames++;
    }
  }

  // (devolve quantos passos andou)
  private run(dt: number, t: number, ctx: Ctx): number {
    const seen = this.seen;
    this.seen = false;
    if (!this.mesh.visible || !seen || dt <= 0) return 0;
    const pl = ctx.player.pos;
    const ddx = pl.x - this.cx;
    const ddz = pl.z - this.cz;
    const far = ddx * ddx + ddz * ddz;
    if (far > 18 * 18) return 0;
    // o ar que o jogador empurra ao passar (a velocidade dele, pelo quanto andou desde o quadro anterior)
    let pvx = 0;
    let pvz = 0;
    if (this.ppx === this.ppx) {
      pvx = (pl.x - this.ppx) / dt;
      pvz = (pl.z - this.ppz) / dt;
      if (pvx * pvx + pvz * pvz > 100) pvx = pvz = 0; // (um salto de lugar, não um passo)
    }
    this.ppx = pl.x;
    this.ppz = pl.z;
    const reach = this.o.w / 2 + 1.2;
    const near = far < reach * reach && pl.y > this.cy - this.o.h / 2 - 0.2 && pl.y - 1.75 < this.cy + this.o.h / 2;
    const passing = near && pvx * pvx + pvz * pvz > 0.25;
    const d = ctx.die;
    const dieNear = (d.state === 'flying' || d.state === 'returning' || d.state === 'placing') && d.pos.distanceToSquared(_v.set(this.cx, this.cy, this.cz)) < (this.o.w / 2 + this.o.h / 2 + 0.4) ** 2;
    const burning = this.burn.value > 0 && this.burn.value < 1;
    // o vento deste quadro (no chão): o da sala, se ela manda; senão o ar parado, que sai da parede e anda um pouco de lado
    let wx: number;
    let wz: number;
    let ws: number;
    if (this.ws >= 0) {
      const l = Math.hypot(this.wdx, this.wdz) || 1;
      ws = this.ws * (0.7 + 0.3 * Math.sin(t * 0.9 + this.ph) * Math.sin(t * 0.31 + this.ph));
      wx = this.wdx / l;
      wz = this.wdz / l;
    } else {
      ws = this.draft(t);
      const side = 0.7 * Math.sin(t * 0.23 + this.ph * 2.3);
      wx = this.nx * 0.8 + this.rx * side;
      wz = this.nz * 0.8 + this.rz * side;
    }
    ws += this.heat * 0.35 + (burning ? 0.3 : 0);
    if (this.asleep) {
      if (ws < 0.005 && !passing && !dieNear) return 0; // (parado ao lado de um pano dormindo, nada o acorda)
      this.asleep = false;
      this.calm = 0;
    }
    this.acc = Math.min(this.acc + dt, 2 * STEP);
    let moved = 0;
    let steps = 0;
    const P = this.P;
    const Q = this.Q;
    const R = this.R;
    const nx = this.nx;
    const nz = this.nz;
    const rx = this.rx;
    const rz = this.rz;
    // o vento no plano do pano: o que bate de frente o empurra muito; o que corre de lado, pouco (e deformaria os símbolos)
    const wn = (wx * nx + wz * nz) * ws * WIND_A;
    const wr = (wx * rx + wz * rz) * ws * WIND_A * 0.4;
    const flap = ws * WIND_A * 0.3;
    // o ar que o jogador empurra (cai com a distância)
    let ax0 = 0;
    let az0 = 0;
    if (passing) {
      const k = 0.9 * Math.max(0, 1 - Math.sqrt(far) / reach);
      ax0 = pvx * k;
      az0 = pvz * k;
    }
    const feet = ctx.feetY();
    while (this.acc >= STEP) {
      this.acc -= STEP;
      steps++;
      const h2 = STEP * STEP;
      for (let k = NX; k < NP; k++) {
        const o = k * 3;
        const u = PU[k];
        const v = PV[k];
        const fl = Math.sin(t * 3.1 - v * 4.2 + u * 2.3 + this.ph) * (0.35 + 0.65 * v);
        const an = wn * (0.8 + 0.2 * fl) + flap * fl;
        const ar = wr * (0.85 + 0.15 * fl);
        const fx = nx * an + rx * ar + ax0 + (R[o] - P[o]) * K_REST;
        const fy = -GRAV + (R[o + 1] - P[o + 1]) * K_REST;
        const fz = nz * an + rz * ar + az0 + (R[o + 2] - P[o + 2]) * K_REST;
        for (let q = 0; q < 3; q++) {
          const p = P[o + q];
          const vel = (p - Q[o + q]) * (1 - DAMP);
          Q[o + q] = p;
          P[o + q] = p + vel + (q === 0 ? fx : q === 1 ? fy : fz) * h2;
        }
      }
      // a forma: vizinhos de lado, diagonais e de dois em dois (a fileira de cima não sai da vara)
      for (let it = 0; it < 2; it++)
        for (let c = 0; c < NC; c++) {
          const a = CAi[c];
          const b = CBi[c];
          const ia = a * 3;
          const ib = b * 3;
          const ex = P[ib] - P[ia];
          const ey = P[ib + 1] - P[ia + 1];
          const ez = P[ib + 2] - P[ia + 2];
          const l = Math.sqrt(ex * ex + ey * ey + ez * ez);
          if (l < 1e-6) continue;
          const lt = this.L[c];
          const s = CTi[c] === 3 ? (l < lt ? (l - lt) / l : 0) : (l - lt) / l; // (de dois para baixo: só não deixa dobrar, não estica)
          if (s === 0) continue;
          const ka = a < NX ? 0 : 1;
          const kb = b < NX ? 0 : 1;
          const sum = ka + kb;
          if (!sum) continue;
          const f = (s * STIFF[CTi[c]]) / sum;
          P[ia] += ex * f * ka;
          P[ia + 1] += ey * f * ka;
          P[ia + 2] += ez * f * ka;
          P[ib] -= ex * f * kb;
          P[ib + 1] -= ey * f * kb;
          P[ib + 2] -= ez * f * kb;
        }
      // não estica: cada coluna, de cima para baixo, não passa de 3% a mais entre fileiras (só corta o excesso que sobrou das voltas)
      for (let k = NX; k < NP; k++) {
        const o = k * 3;
        const u = o - NX * 3;
        const ex = P[o] - P[u];
        const ey = P[o + 1] - P[u + 1];
        const ez = P[o + 2] - P[u + 2];
        const l = Math.sqrt(ex * ex + ey * ey + ez * ez) || 1e-6;
        if (l <= this.dy * 1.03) continue;
        const s = (this.dy * 1.03) / l;
        P[o] = P[u] + ex * s;
        P[o + 1] = P[u + 1] + ey * s;
        P[o + 2] = P[u + 2] + ez * s;
      }
      // a parede atrás (ou o limite do balanço, solto), o corpo do jogador e o dado
      const dx0 = d.pos.x;
      const dy0 = d.pos.y;
      const dz0 = d.pos.z;
      const dr = d.R + 0.05;
      for (let k = NX; k < NP; k++) {
        const o = k * 3;
        let x = P[o];
        const y = P[o + 1];
        let z = P[o + 2];
        const s = x * nx + z * nz - this.plane;
        if (this.free) {
          if (s > this.free || s < -this.free) {
            const m = (s > 0 ? this.free : -this.free) - s;
            x += nx * m;
            z += nz * m;
          }
        } else if (s < 0) {
          x -= nx * s;
          z -= nz * s;
          Q[o] -= nx * s * 0.5; // (encostou: perde metade do que vinha contra a parede)
          Q[o + 2] -= nz * s * 0.5;
        }
        if (near && y > feet && y < pl.y + 0.15) {
          const hx = x - pl.x;
          const hz = z - pl.z;
          const hd = hx * hx + hz * hz;
          if (hd < 0.34 * 0.34 && hd > 1e-8) {
            const m = 0.34 / Math.sqrt(hd);
            x = pl.x + hx * m;
            z = pl.z + hz * m;
          }
        }
        if (dieNear) {
          const ex = x - dx0;
          const ey = P[o + 1] - dy0;
          const ez = z - dz0;
          const dd = ex * ex + ey * ey + ez * ez;
          if (dd < dr * dr && dd > 1e-8) {
            const m = dr / Math.sqrt(dd);
            x = dx0 + ex * m;
            P[o + 1] = dy0 + ey * m;
            z = dz0 + ez * m;
          }
        }
        P[o] = x;
        P[o + 2] = z;
        const mx = x - Q[o];
        const my = P[o + 1] - Q[o + 1];
        const mz = z - Q[o + 2];
        const mm = mx * mx + my * my + mz * mz;
        if (mm > moved) moved = mm;
      }
      this.dirty = true;
    }
    // sem vento e parado por ~1 s: dorme (não custa nada até algo o acordar)
    if (ws < 0.005 && !passing && !dieNear && moved < 1e-9) {
      if (++this.calm > 60) this.asleep = true;
    } else this.calm = 0;
    if (this.dirty) this.write();
    return steps;
  }

  // a grade vai para a malha (no lugar, sem alocar) e as normais saem dos vizinhos
  private write() {
    this.dirty = false;
    const P = this.P;
    const pa = this.pos.array as Float32Array;
    const na = this.nor.array as Float32Array;
    pa.set(P);
    for (let j = 0; j < NY; j++)
      for (let i = 0; i < NX; i++) {
        const l = (j * NX + Math.max(0, i - 1)) * 3;
        const r = (j * NX + Math.min(NX - 1, i + 1)) * 3;
        const u = (Math.max(0, j - 1) * NX + i) * 3;
        const b = (Math.min(NY - 1, j + 1) * NX + i) * 3;
        const ax = P[r] - P[l];
        const ay = P[r + 1] - P[l + 1];
        const az = P[r + 2] - P[l + 2];
        const bx = P[u] - P[b];
        const by = P[u + 1] - P[b + 1];
        const bz = P[u + 2] - P[b + 2];
        let cx = ay * bz - az * by;
        let cy = az * bx - ax * bz;
        let cz = ax * by - ay * bx;
        let m = Math.sqrt(cx * cx + cy * cy + cz * cz) || 1;
        // (metade da normal de repouso: com a paleta fixa, a luz de cada quadradinho da grade virava faixas diagonais por cima do bordado; assim
        // a dobra ainda escurece um pouco, sem riscar os símbolos)
        cx = (cx / m) * 0.5 + this.nx * 0.5;
        cy = (cy / m) * 0.5;
        cz = (cz / m) * 0.5 + this.nz * 0.5;
        m = Math.sqrt(cx * cx + cy * cy + cz * cz) || 1;
        cx /= m;
        cy /= m;
        cz /= m;
        const o = (j * NX + i) * 3;
        na[o] = cx;
        na[o + 1] = cy;
        na[o + 2] = cz;
      }
    this.pos.needsUpdate = true;
    this.nor.needsUpdate = true;
  }
}
