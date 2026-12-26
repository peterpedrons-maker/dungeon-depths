// O QUE VEM DEPOIS DA PORTA da s15 (docs/cap6/puzzles.md §16.8; docs/cap6/textos.md §17.7), em forma simples: OS VINTE LANCES que saem da parede escrita e sobem os 15 m até à
// fresta, e a VOLTA à s1 por ela (a abertura nesta sala, o corredor de 4 m; a abertura do lado da s1 é a de c6papelempe.ts, com o mesmo marco `cap6`).
// Os lances encostam-se a três paredes da metade do norte: a de trás do muro (1 a 4), a do oeste (5 a 8) e a do norte (9 a 20, por cima da porta da luz, a 12 m). Cada um tem a
// altura da sua fileira (0,75 m) e leva na frente a frase dela. 38 graus.
import * as THREE from 'three';
import type { CorridorDress } from '../connector';
import type { Kit } from '../kit';
import type { Box, Rect } from '../types';
import { fxDim } from '../fx';
import { rng } from '../fundo';
import { FIADA, folhaDaParede, fraseDaFileira } from './c6parede';
import { enfeite, Luz6, pedra6 } from './c6arte';
import { Malha } from './c5quasesemsomArte';
import type { ArteS15 } from './c6vintepassosArte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export interface SalaEscada {
  n: number; // vinte
  corre: number; // o comprimento de cada lance (m)
  degraus: number; // por lance
  beira: number; // a altura da beira de fora
  tramos: { lances: number[]; eixo: string; de: number; dir: number; dentro: number; fora: number }[]; // `dentro` = a parede; `fora` = a beira
  patamares: { depois: number; rect: number[]; y: number }[];
}
interface Piso {
  r: [number, number, number, number];
  y: number;
  k: number; // o lance dele
}

export function osVinteLances(kit: Kit, S: SalaEscada, A: ArteS15) {
  const pisos: Piso[] = [];
  const caixas: { b: Box; k: number; y0: number; y1: number }[] = [];
  const barras: { r: Rect; k: number }[] = [];
  const lances: { k: number; meio: THREE.Vector3 }[] = [];
  const M = new Malha(9150);
  const kk: number[] = [];
  const dd: number[] = [];
  const letras = { pos: [] as number[], uv: [] as number[], kk: [] as number[], dd: [] as number[] };
  const F = folhaDaParede();
  // um bloco do lance `k`; recolhido, está achatado contra a parede (`plano` no eixo `e`)
  const bloco = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, k: number, e: 'x' | 'z', plano: number, o: { k?: number; q?: number } = {}) => {
    const n0 = M.pos.length;
    M.caixa(x0, y0, z0, x1, y1, z1, { k: (o.k ?? 1) * (0.92 + M.r() * 0.16), q: o.q ?? 0.018, fundo: true });
    for (let i = n0; i < M.pos.length; i += 3) {
      kk.push(k);
      dd.push(e === 'x' ? M.pos[i] - plano : 0, 0, e === 'z' ? M.pos[i + 2] - plano : 0);
    }
  };
  for (const T of S.tramos) {
    const e = T.eixo === 'x' ? 'z' : 'x'; // (corre em x: sai da parede em z)
    T.lances.forEach((k, i) => {
      const yb = (k - 1) * FIADA;
      const c = (u: number) => T.de + T.dir * (i * S.corre + u);
      const ret = (u0: number, u1: number, a: number, b: number): [number, number, number, number] => {
        const [p, q] = [Math.min(c(u0), c(u1)), Math.max(c(u0), c(u1))];
        const [m, n] = [Math.min(a, b), Math.max(a, b)];
        return T.eixo === 'x' ? [p, m, q, n] : [m, p, n, q];
      };
      const passo = S.corre / S.degraus;
      for (let j = 0; j < S.degraus; j++) {
        const y = +(yb + (FIADA / S.degraus) * (j + 1)).toFixed(4);
        const r = ret(j * passo, (j + 1) * passo, T.dentro, T.fora);
        pisos.push({ r, y, k });
        // (o piso claro, e o corpo do degrau mais escuro por baixo: de lance em lance lê-se cada degrau)
        bloco(r[0], y - 0.05, r[1], r[2], y, r[3], k, e, T.dentro, { k: 1.25 });
        bloco(r[0] + 0.004, yb - 0.1, r[1], r[2] - 0.004, y - 0.048, r[3], k, e, T.dentro, { k: 0.62, q: 0.006 });
        caixas.push({ b: { min: V(r[0], -500, r[1]), max: V(r[2], -499.9, r[3]) }, k, y0: yb - 0.1, y1: y });
      }
      // a beira de fora
      const s = Math.sign(T.fora - T.dentro);
      const b = ret(0, S.corre, T.fora - s * 0.12, T.fora);
      bloco(b[0], yb - 0.1, b[1], b[2], yb + FIADA + S.beira, b[3], k, e, T.dentro, { k: 0.9, q: 0.025 });
      caixas.push({ b: { min: V(b[0], -500, b[1]), max: V(b[2], -499.9, b[3]) }, k, y0: yb - 0.1, y1: yb + FIADA + S.beira });
      barras.push({ r: [...b, yb + FIADA + 0.9, yb + 0.3], k });
      // (quem está no chão não entra por baixo dos primeiros; quem está em cima deles não é barrado)
      const inteiro = ret(0, S.corre, T.dentro, T.fora);
      if (yb > 0.5) barras.push({ r: [...inteiro, yb - 0.15, yb - 1.4], k });
      const [x, z] = [(inteiro[0] + inteiro[2]) / 2, (inteiro[1] + inteiro[3]) / 2];
      lances.push({ k, meio: V(x, yb + FIADA, z) });
      // a frase da fileira, inteira, na face de fora
      const li = F.linha.get(fraseDaFileira(k).join())!;
      const larg = F.cheio[li];
      const h = Math.min(0.42, ((S.corre - 0.08) / (larg * F.periodo[li])) * 0.54);
      const w = (h / 0.54) * larg * F.periodo[li];
      const v0 = 1 - (li + 1) / 8;
      // (`w` da esquerda para a direita de quem lê, de fora)
      const dirL = T.eixo === 'x' ? s : -s;
      const m = c(S.corre / 2);
      const yy = yb + 0.42;
      const canto = (a: number, y: number) => (T.eixo === 'x' ? V(m + dirL * a, y, T.fora + s * 0.006) : V(T.fora + s * 0.006, y, m + dirL * a));
      const q = [canto(-w / 2, yy - h / 2), canto(w / 2, yy - h / 2), canto(w / 2, yy + h / 2), canto(-w / 2, yy + h / 2)];
      const uv = [[0, 0], [larg, 0], [larg, 1], [0, 1]].map(([a, b2]) => [a, v0 + ((b2 - 0.5) * F.alt[li] + 0.5) / 8]);
      for (const t of [0, 1, 2, 0, 2, 3]) {
        letras.pos.push(...q[t].toArray());
        letras.uv.push(...uv[t]);
        letras.kk.push(k);
        letras.dd.push(e === 'x' ? q[t].x - T.dentro : 0, 0, e === 'z' ? q[t].z - T.dentro : 0);
      }
    });
  }
  for (const p of S.patamares) {
    const [x0, z0, x1, z1] = p.rect;
    const ultimo = S.tramos.find((t) => t.lances.includes(p.depois))!;
    const e = ultimo.eixo === 'x' ? 'z' : 'x';
    pisos.push({ r: [x0, z0, x1, z1], y: p.y, k: p.depois });
    bloco(x0, p.y - 0.5, z0, x1, p.y, z1, p.depois, e, ultimo.dentro);
    caixas.push({ b: { min: V(x0, -500, z0), max: V(x1, -499.9, z1) }, k: p.depois, y0: p.y - 0.5, y1: p.y });
    barras.push({ r: [x0, z0, x1, z1, p.y - 0.3, p.y - 1.8], k: p.depois });
  }
  // (o último patamar, à boca da fresta: a beira dos dois lados abertos)
  {
    const p = S.patamares[S.patamares.length - 1];
    const T = S.tramos[S.tramos.length - 1];
    const [x0, , x1, z1] = p.rect;
    for (const r of [[x0, T.fora, x0 + 0.12, z1], [x0, z1 - 0.12, x1, z1]] as [number, number, number, number][]) {
      bloco(r[0], p.y - 0.5, r[1], r[2], p.y + S.beira, r[3], p.depois, 'z', T.dentro);
      barras.push({ r: [...r, p.y + 0.9, p.y - 0.2], k: p.depois });
      caixas.push({ b: { min: V(r[0], -500, r[1]), max: V(r[2], -499.9, r[3]) }, k: p.depois, y0: p.y - 0.5, y1: p.y + S.beira });
    }
  }
  // ── O DESENHO: um para as pedras, um para a escrita; cada lance sai da parede quando `uK` chega a ele ──
  const uK = { value: 0 };
  const SAI = 'attribute float aK; attribute vec3 aSai; uniform float uK;';
  const MEXE = 'float ks = clamp(uK - aK + 1.0, 0.0, 1.0); ks = ks * ks * (3.0 - 2.0 * ks); transformed -= aSai * (1.0 - ks);';
  const geo = (p: number[], k: number[], d: number[]) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('aK', new THREE.Float32BufferAttribute(k, 1));
    g.setAttribute('aSai', new THREE.Float32BufferAttribute(d, 3));
    return g;
  };
  const poe = (m: THREE.Material) => {
    const [antes, chave] = [m.onBeforeCompile, m.customProgramCacheKey];
    m.onBeforeCompile = (s, r) => {
      antes.call(m, s, r);
      s.uniforms.uK = uK;
      s.vertexShader = `${SAI}\n${s.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>\n${MEXE}`);
    };
    m.customProgramCacheKey = () => `${chave.call(m)}|lances15`; // i18n-ok (chave)
    return m;
  };
  const gP = M.geo();
  gP.setAttribute('aK', new THREE.Float32BufferAttribute(kk, 1));
  gP.setAttribute('aSai', new THREE.Float32BufferAttribute(dd, 3));
  const pedra = new THREE.Mesh(gP, poe(pedra6(A.U, { geo: true, luz: 0, alto: [30, 60], tom: 1.15, amb: 0.3 })));
  const gL = geo(letras.pos, letras.kk, letras.dd);
  gL.setAttribute('uv', new THREE.Float32BufferAttribute(letras.uv, 2));
  const tinta = new THREE.Mesh(gL, poe(new THREE.MeshBasicMaterial({ alphaMap: F.t, color: 0xf2eee4, transparent: true, alphaTest: 0.3, depthWrite: false })));
  for (const m of [pedra, tinta]) {
    enfeite(m);
    m.visible = false;
    kit.group.add(m);
  }
  // O PÓ de cada fileira que sai: cai da junta dela, e assenta (um desenho, e só enquanto há pó no ar)
  const uPk = { value: 0 };
  const r = rng(9160);
  const gr: number[] = [];
  const gk: number[] = [];
  const ga: number[] = [];
  for (const T of S.tramos)
    T.lances.forEach((k, i) => {
      const s = Math.sign(T.fora - T.dentro);
      for (let j = 0; j < 14; j++) {
        const u = T.de + T.dir * (i + r()) * S.corre;
        const d = T.dentro + s * (0.3 + r() * (Math.abs(T.fora - T.dentro) - 0.2));
        const y = (k - 1) * FIADA - 0.1 + (r() < 0.4 ? FIADA : 0);
        gr.push(...(T.eixo === 'x' ? [u, y, d] : [d, y, u]));
        gk.push(k);
        ga.push(r());
      }
    });
  const gG = new THREE.BufferGeometry();
  gG.setAttribute('position', new THREE.Float32BufferAttribute(gr, 3));
  gG.setAttribute('aK', new THREE.Float32BufferAttribute(gk, 1));
  gG.setAttribute('aR', new THREE.Float32BufferAttribute(ga, 1));
  const po = new THREE.Points(
    gG,
    new THREE.ShaderMaterial({
      uniforms: { uPk, uDim: fxDim },
      transparent: true,
      depthWrite: false,
      vertexShader: `attribute float aK; attribute float aR; uniform float uPk; varying float vA; void main(){
        float u = (uPk - aK + 0.4 - aR * 0.5) * 0.4; // (s)
        vA = u < 0.0 ? 0.0 : smoothstep(1.7, 0.5, u) * (0.45 + 0.5 * aR);
        vec3 p = position; p.y -= max(u, 0.0) * max(u, 0.0) * (0.5 + 1.1 * aR); p.xz += (vec2(fract(aR * 17.0), fract(aR * 31.0)) - 0.5) * 0.3 * max(u, 0.0);
        gl_PointSize = aR > 0.72 ? 2.0 : 1.0; gl_Position = vA > 0.0 ? projectionMatrix * modelViewMatrix * vec4(p, 1.0) : vec4(0.0, 0.0, 2.0, 1.0); }`,
      fragmentShader: 'uniform float uDim; varying float vA; void main(){ gl_FragColor = vec4(vec3(0.5) * uDim, vA); }',
    }),
  );
  po.frustumCulled = false;
  po.visible = false;
  kit.group.add(enfeite(po));
  const assentou = S.n + 7;
  const tick = (dt: number) => {
    if (fora <= 0 || uPk.value >= assentou) return void (po.visible = false);
    uPk.value = fora < S.n ? fora : Math.min(assentou, Math.max(uPk.value, S.n - 2) + dt / 0.4);
    po.visible = true;
  };
  let fora = 0; // quantos já saíram (inteiros; a fração está a sair)
  // (`feito`: num jogo carregado, sem pó)
  const poeFora = (k: number, feito = false) => {
    uPk.value = feito ? assentou : k <= 0 ? 0 : uPk.value;
    fora = k;
    uK.value = k;
    pedra.visible = tinta.visible = k > 0;
    for (const c of caixas) {
      const on = c.k <= k + 1e-6;
      c.b.min.y = on ? c.y0 : -500;
      c.b.max.y = on ? c.y1 : -499.9;
    }
  };
  return {
    boxes: caixas.map((c) => c.b),
    lances,
    poeFora,
    tick,
    fora: () => fora,
    // o piso em cima dos lances (null = nenhum): o mais alto a que um passo chega
    piso(x: number, z: number, pes: number): Piso | null {
      if (fora <= 0) return null;
      let m: Piso | null = null;
      for (const p of pisos) if (p.k <= fora + 1e-6 && x >= p.r[0] - 1e-3 && x <= p.r[2] + 1e-3 && z >= p.r[1] - 1e-3 && z <= p.r[3] + 1e-3 && p.y <= pes + 0.5 && (!m || p.y > m.y)) m = p;
      return m;
    },
    rects: () => barras.filter((b) => b.k <= fora + 1e-6).map((b) => b.r),
  };
}

// O CORREDOR DA VOLTA (4 m, da s15 à s1): só existe com o marco. Vai na ligação (`Room.links`), que é desta sala; `on()` liga o desenho
export function corredorDaVolta(alto: number) {
  let g: THREE.Group | null = null;
  let quer = false;
  return {
    mostra(on: boolean) {
      quer = on;
      if (g) g.visible = on;
    },
    dress: (pts: [number, number][], y: number): CorridorDress => ({
      plain: true,
      bare: true,
      build(c) {
        const grupo = (g = new THREE.Group());
        grupo.visible = quer;
        const W = c.w / 2;
        // (a claridade da s1 passa por aqui)
        const U = new Luz6(1);
        const M = { rocha: pedra6(U, { luz: 0, tom: 1.2, amb: 1.1, alto: [900, 999] }), clara: pedra6(U, { luz: 0, tom: 1.3, amb: 0.6, lajes: [1.1, 0.95], alto: [900, 999] }) };
        const [a, b] = [pts[0], pts[pts.length - 1]];
        const [x0, x1] = [Math.min(a[0], b[0]) - 0.02, Math.max(a[0], b[0]) + 0.02];
        const z = a[1];
        const p = (w: number, h: number, d: number, x: number, yy: number, zz: number, mat: THREE.Material) => {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
          m.position.set(x, yy, zz);
          grupo.add(m);
        };
        const L = x1 - x0;
        p(L, 0.2, 2 * W, (x0 + x1) / 2, y - 0.1, z, M.clara);
        for (const s of [-1, 1]) {
          p(L, alto, 0.2, (x0 + x1) / 2, y + alto / 2, z + s * (W + 0.1), M.rocha);
          c.rects.push([x0, z + s * (W + 0.1) - 0.1, x1, z + s * (W + 0.1) + 0.1]);
        }
        p(L, 0.2, 2 * W, (x0 + x1) / 2, y + alto + 0.1, z, M.rocha);
        c.kit.group.add(grupo);
      },
    }),
  };
}
