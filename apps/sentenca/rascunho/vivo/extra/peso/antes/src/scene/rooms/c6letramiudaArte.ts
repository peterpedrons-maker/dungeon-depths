// A ARTE DE «LETRA MIÚDA» (cap. 6, s7; docs/cap6/arte.md). O puzzle, as colisões e o bloco SALA ficam em c6letramiuda.ts; a regra, em ../leisRegra.js.
//  · UMA PEÇA SÓ: a parede do oeste inteira é a máquina. O quadro das leis é o lado raso dela; os três poços, o lado fundo; e por cima dos dois corre a mesma verga, com o
//    mesmo eixo de ferro. De cada linha do quadro sobe uma haste até uma roda do eixo; de cada poço, as correntes dele. A portinhola do quadro corre para dentro da máquina.
//  · A CASA LÊ, O EIXO RODA; cumprida uma lei, a haste dela desce (é o mesmo que a linha acesa já diz: nada aqui diz se a escolha foi boa).
//  · A LUZ: a escrita, como no capítulo inteiro; e um claro frio que cai por dentro dos poços, igual nos três, para se ver da alavanca o que cada um tem. Fogo, um só: aquece o poço dele.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Kit } from '../kit';
import { enfeite, fora6, lascas, Luz6, paredeDeFolhas, pedra6 } from './c6arte';
import { aquece } from './c6retratoArte';
import { saidaS6 } from './c6correnteArte';
import { Malha, type Em } from './c5quasesemsomArte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const n3 = (v: number) => v.toFixed(3);

export interface SalaS7 {
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  planta: { teto: number };
  mundo: { entrada: { x: number; y: number }; saida: { x: number } };
  patamar: { rect: number[]; y: number };
  quadro: { rect: number[]; z: number; alto: number; ys: number[] };
  maquina: { rect: number[]; largura: number; base: number; porta: number; placa: number; boca: number };
  pocos: { z: number; fogo?: boolean }[];
  alavanca: number[];
}
// a casa das rodas, por cima da verga; e o eixo
const VERGA = 5.22;
const FRISO = 6.34;
const EIXO = { d: 1.2, y: 5.76 };
const RODA = 0.37; // (o raio das rodas das leis)
const FERRO = 0.34;

export function comecaS7(S: SalaS7) {
  const U = new Luz6(16);
  const [mx0, mz0, mx1, mz1] = S.maquina.rect;
  const meio = S.maquina.largura / 2 + 0.01;
  const f = S.pocos.find((p) => p.fogo)!;
  const FOGO = `vec3(${n3(mx0 + 0.42)}, ${n3(S.maquina.base + 0.62)}, ${n3(f.z + 0.52)})`;
  const [ax, az] = S.alavanca;
  {
    // (um claro na porta por onde se entra, para se achar a volta)
    const { x, y } = S.mundo.entrada;
    U.linha(V(x - 0.7, y + 2.9, S.caixa.Z0), V(x + 0.7, y + 2.9, S.caixa.Z0), V(0, 0, 1), { forca: 0.75, alcance: 3.6 });
  }
  // (dentro de cada poço: o claro que desce; e no do fogo, o fogo)
  const DENTRO = `{
        float a = smoothstep(${n3(S.maquina.base)}, ${n3(S.maquina.boca)}, P6.y);
        ex6 += mix(0.5, 1.15, a) * (0.42 + 1.15 * max(N6.y, 0.0) + 0.6 * max(N6.x, 0.0));`; // i18n-ok
  const ARDE = `
        vec3 l = ${FOGO} - P6; float d = max(length(l), 0.12);
        ex6 += 1.7 * exp(-1.9 * d) * (0.35 + 0.65 * max(dot(N6, l / d), 0.0));`; // i18n-ok
  const POCOS = S.pocos.map((p) => 'else if (abs(P6.z - (' + n3(p.z) + ')) < ' + n3(meio) + ' && P6.y > ' + n3(S.maquina.base - 0.01) + ') ' + DENTRO + (p.fogo ? ARDE : '') + '\n      }').join(' ');
  U.extra = /* glsl */ `
    if (P6.x < ${n3(mx1 - 0.015)} && P6.z > ${n3(mz0 - 0.02)}) {
      if (P6.y > ${n3(VERGA - 0.01)}) ex6 += P6.x < ${n3(mx0 + 0.1)} || (N6.y < -0.5 && P6.x < ${n3(mx1 - 0.35)}) ? 1.3 * mix(0.55, 1.0, ru6(P6.zy * vec2(0.7, 1.1))) : 0.5 * (0.3 + 0.7 * max(N6.y, 0.0));
      else if (P6.z > ${n3(mz1)} && P6.y > ${n3(S.quadro.alto + 0.1)}) ex6 += 1.1 * smoothstep(${n3(S.quadro.alto - 0.1)}, ${n3(VERGA + 0.1)}, P6.y); // (e o que escorre por trás da verga, para cima do quadro)
      ${POCOS}
    }
    // (a frente dela, de cima para baixo: o que chega da escrita e do alto)
    else if (P6.x < ${n3(mx1 + 0.09)} && P6.z > ${n3(mz0 - 0.02)}) ex6 += 0.07 * smoothstep(-0.5, 5.5, P6.y) + 0.12 * max(N6.y, 0.0);
    // (onde se fica a mandar)
    if (P6.y < 0.3) { vec2 q = (P6.xz - vec2(${n3(ax - 0.5)}, ${n3(az)})) * vec2(0.62, 0.8); ex6 += 0.3 * exp(-dot(q, q)); }`;
  // o chão, gasto entre a alavanca e a máquina
  const GASTO = /* glsl */ `{ vec2 q = (P6.xz - vec2(${n3((ax + mx1) / 2)}, ${n3(az - 1.2)})) * vec2(0.27, 0.42); float g = smoothstep(0.25, 0.8, exp(-dot(q, q)) + 0.35 * (ru6(P6.xz * 1.1) - 0.5)); alb6 = mix(alb6, 0.29 * uTom * 1.3, g * 0.6); }`;
  const quente = `(P6.x < ${n3(mx1)} && abs(P6.z - (${n3(f.z)})) < ${n3(meio)} ? 0.95 * smoothstep(0.16, 0.6, exp(-1.05 * length(P6 - ${FOGO}))) : 0.0)`;
  return {
    U,
    rocha: pedra6(U, { tom: 0.78 }),
    parede: pedra6(U, { geo: true, alto: [4, 9], veios: { v: new THREE.Vector2(0.4, 4.4), k: 0.35, raro: 0.6 } }),
    chao: pedra6(U, { chao: true, lajes: [1.15, 1.15], tom: 0.86, amb: 0.05, extra: GASTO }),
    degrau: pedra6(U, { tom: 1.15, amb: 0.08 }),
    pecas: pedra6(U, { geo: true, amb: 0.075 }),
    maquina: aquece(pedra6(U, { geo: true, amb: 0.085, alto: [6, 12] }), quente),
    anda(kit: Kit) {
      U.anda(kit);
    },
  };
}
export type ArteS7 = ReturnType<typeof comecaS7>;

// uma geometria qualquer, com o tom e o liso que a pedra pede
export function comTom(g: THREE.BufferGeometry, k: number, liso = 0.5) {
  const q = g.index ? g.toNonIndexed() : g;
  const n = q.attributes.position.count;
  q.setAttribute('tom5', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [k, liso]).flat(), 2));
  for (const a of Object.keys(q.attributes)) if (!['position', 'normal', 'uv', 'tom5'].includes(a)) q.deleteAttribute(a);
  return q;
}

// ══ A SALA ══ quieta e escura: o que se vê é a máquina
export function caixaS7(kit: Kit, A: ArteS7, S: SalaS7) {
  const { X0, X1, Z0, Z1 } = S.caixa;
  const H = S.planta.teto;
  const [px0, pz0, px1, pz1] = S.patamar.rect;
  const [, mz0, mx1] = S.maquina.rect;
  const M = new Malha(7100);
  const norte: Em = (a, h, d) => V(a, h, Z0 + d);
  const sul: Em = (a, h, d) => V(a, h, Z1 - d);
  const leste: Em = (a, h, d) => V(X1 - d, h, a);
  const oeste: Em = (a, h, d) => V(X0 + d, h, a);
  const [xe, xs] = [S.mundo.entrada.x, S.mundo.saida.x];
  paredeDeFolhas(M, norte, X0, X1, 0, H, { alt: 3.2, tem: fora6([[xe - 1.75, 0, xe + 1.75, S.mundo.entrada.y + 4.4]]) });
  paredeDeFolhas(M, sul, mx1 + 0.06, X1, 0, H, { alt: 3, tem: fora6([[xs - 1.75, 0, xs + 1.75, 3.1], [xs - 3.4, 2.9, xs + 3.4, 4.1]]) });
  paredeDeFolhas(M, leste, Z0, Z1, 0, H, { alt: 3.4 });
  paredeDeFolhas(M, oeste, Z0, mz0 - 0.03, 0, H, { larg: 0.8, alt: 3 });
  lascas(M, leste, -17.2, 4, 7101, { alt: 1.1 });
  lascas(M, oeste, -17.4, 4, 7102, { alt: 1.3 });
  kit.group.add(M.malha(A.parede));

  const D = new Malha(7103);
  // duas traves de pedra seguram a máquina à parede do outro lado: passam por cima, entre as lâminas
  for (const z of [-8.1, mz0 + 0.24])
    for (let x = mx1 + 0.02; x < X1 - 0.01; ) {
      const w = X1 - x < 2.6 ? X1 - x : 1.6 + D.r() * 1;
      D.caixa(x + 0.004, H - 0.42 - D.r() * 0.03, z - 0.24, x + w - 0.004, H + 0.02, z + 0.24, { k: 0.95 + D.r() * 0.15, q: 0.03, fundo: true });
      x += w;
    }
  // o patamar: a beira em pedras gastas, e a face dele
  const lados: [Em, number, number][] = [[(a, h, d) => V(px1 - 0.34 + d, h, a), pz0, pz1], [(a, h, d) => V(px0 + 0.34 - d, h, a), pz0, pz1]];
  for (const [em, a, b] of lados)
    for (let u = a; u < b - 0.01; ) {
      const w = b - u < 1.2 ? b - u : 0.6 + D.r() * 0.5;
      D.ret(u, u + w, S.patamar.y - 0.17, S.patamar.y + 0.012, 0, 0.375, em, { k: 1.15 + D.r() * 0.15, q: 0.03 });
      for (const [h0, h1] of [[0, 0.62], [0.62, 1.2], [1.2, S.patamar.y - 0.18]]) D.ret(u, u + w, h0, h1, 0.3, 0.35, em, { k: 0.85 + D.r() * 0.2, q: 0.02 });
      u += w;
    }
  // O REGO DA ALAVANCA: da sapata dela à máquina, uma calha rente ao chão, com a barra de ferro dentro
  const [ax, az] = S.alavanca;
  const rego: Em = (a, h, d) => V(a, d, az + h);
  for (let x = mx1; x < ax - 0.25; ) {
    const w = ax - 0.22 - x < 1.1 ? ax - 0.22 - x : 0.6 + D.r() * 0.6;
    for (const s of [-1, 1]) D.ret(x, x + w, s < 0 ? -0.25 : 0.09, s < 0 ? -0.09 : 0.25, -0.02, 0.014, rego, { k: 1.25 + D.r() * 0.25, q: 0.012 });
    x += w;
  }
  D.face([V(mx1, 0.003, az - 0.1), V(ax - 0.2, 0.003, az - 0.1), V(ax - 0.2, 0.003, az + 0.1), V(mx1, 0.003, az + 0.1)], V(0, 1, 0), 0.08, [[0, 0], [1, 0], [1, 0.1], [0, 0.1]], 1);
  D.caixa(mx1, 0.004, az - 0.035, ax - 0.2, 0.02, az + 0.035, { k: 0.6, q: 0.006, liso: 0.8 });
  kit.group.add(enfeite(D.malha(A.pecas)));
}

// ══ A MÁQUINA ══ `d` = a distância da parede do oeste. O corpo fica dentro da caixa dela (c6letramiuda.ts); o que passa são as quinas, uns centímetros
// o que é sólido por cima do quadro (para o dado; ninguém chega lá a pé): a verga, o eixo com as rodas e o friso, com as medidas do desenho. Entre uma e outra não cabe um
// dado, e nenhuma faz beirada à frente da de baixo: ele não tem onde pousar. (Por cima dos poços, o bloco da máquina já vai até o teto)
export function vergaS7(S: SalaS7) {
  const [x0, , x1, z0] = S.maquina.rect;
  const de = (a: number, y0: number, b: number, y1: number) => ({ min: V(a, y0, z0), max: V(b, y1, S.caixa.Z1) });
  return [
    de(x0 + 0.46, S.maquina.boca, x1 + 0.04, VERGA),
    de(x0, EIXO.y - RODA, x0 + EIXO.d + RODA, EIXO.y + RODA), // (até à parede do fundo: atrás das rodas não há onde ele fique)
    de(x1 - 0.2, FRISO, x1 + 0.04, S.planta.teto),
    de(x0, S.quadro.alto, S.quadro.rect[2], S.planta.teto), // (e a fenda das hastes, no plano do quadro: no topo dele, estreito, e atrás da verga, o dado pousava)
  ];
}
export function maquinaS7(kit: Kit, A: ArteS7, S: SalaS7) {
  const [mx0, mz0, mx1, mz1] = S.maquina.rect;
  const { base, porta, boca, largura } = S.maquina;
  const Z1 = S.caixa.Z1;
  const H = S.planta.teto;
  const Q = S.quadro;
  const meio = largura / 2;
  const F = mx1 - mx0; // (a frente)
  const M = new Malha(7110);
  const r = M.r;
  const cx = (d0: number, y0: number, z0: number, d1: number, y1: number, z1: number, o: Parameters<Malha['caixa']>[6] = {}) => M.caixa(mx0 + d0, y0, z0, mx0 + d1, y1, z1, { q: 0.03, ...o });
  const muros = [mz1, ...S.pocos.flatMap((p) => [p.z + meio, p.z - meio]), mz0];
  // de `a` a `b`, em pedras de uns `w` metros
  const reparte = (a: number, b: number, w: number, f: (a: number, b: number, i: number) => void) => {
    const n = Math.max(1, Math.round((b - a) / w));
    const xs = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n + (i && i < n ? (r() - 0.5) * w * 0.3 : 0));
    for (let i = 0; i < n; i++) f(xs[i] + 0.004, xs[i + 1] - 0.004, i);
  };

  // O EMBASAMENTO dos poços: duas fiadas e o peitoril
  reparte(mz0, mz1, 1.5, (a, b) => cx(0, 0, a, F + 0.035, 0.4, b, { k: 0.92 + r() * 0.14, q: 0.035 }));
  reparte(mz0, mz1, 1.1, (a, b) => cx(0, 0.405, a, F, base - 0.13, b, { k: 0.84 + r() * 0.16 }));
  reparte(mz0, mz1, 1.9, (a, b) => cx(0, base - 0.125, a, F + 0.05, base, b, { k: 1.14 + r() * 0.12, q: 0.025 }));
  // OS PILARES, de uma pedra por trecho; e em cada um, à altura da portinhola, a cinta de ferro com o trilho
  for (let i = 0; i < muros.length; i += 2) {
    const [b, a] = [muros[i], muros[i + 1]];
    const hs = [base, 1.95 + r() * 0.2, porta - 0.24, porta + 0.24, 4.2 + r() * 0.15, boca];
    for (let k = 0; k < hs.length - 1; k++) {
      if (k === 2) cx(0, hs[k] + 0.003, a - 0.012, F + 0.03, hs[k + 1] - 0.003, b + 0.012, { k: FERRO * 1.15, q: 0.03, liso: 0.55 });
      else cx(0, hs[k] + 0.003, a, F, hs[k + 1] - 0.003, b, { k: 0.96 + r() * 0.16 });
    }
    for (const z of b - a > 0.6 ? [a + 0.14, b - 0.14] : [(a + b) / 2]) for (const y of [porta - 0.15, porta + 0.15]) cx(F + 0.02, y - 0.04, z - 0.04, F + 0.055, y + 0.04, z + 0.04, { k: FERRO * 2.2, q: 0.014, liso: 0.6 });
  }
  // A VERGA, uma só: por cima do quadro e por cima dos poços
  reparte(mz0, mz1, 2.3, (a, b) => cx(0, boca, a, F + 0.04, VERGA, b, { k: 1.12 + r() * 0.12, fundo: true }));
  reparte(mz1, Z1, 2.7, (a, b) => cx(0.46, boca, a, F + 0.04, VERGA, b, { k: 1.12 + r() * 0.12, fundo: true }));
  // e o friso, junto do teto
  reparte(mz0, Z1, 2.4, (a, b) => cx(F - 0.2, FRISO, a, F + 0.04, H + 0.03, b, { k: 0.95 + r() * 0.12, fundo: true }));
  // os mancais do eixo, em cima de cada pilar e na ponta
  const PILARES = [...Array.from({ length: muros.length / 2 }, (_, i) => (muros[2 * i] + muros[2 * i + 1]) / 2), Z1 - 0.17];
  PILARES.forEach((z, i) => {
    const w = i && i < 3 ? 0.3 : 0.17;
    cx(EIXO.d - 0.24, VERGA, z - w, EIXO.d + 0.37, EIXO.y - 0.16, z + w, { k: 1.02 });
    cx(EIXO.d - 0.17, EIXO.y - 0.16, z - w * 0.7, EIXO.d + 0.2, EIXO.y + 0.14, z + w * 0.7, { k: FERRO * 1.3, liso: 0.5 });
    cx(EIXO.d - 0.24, EIXO.y + 0.14, z - w, EIXO.d + 0.37, H, z + w, { k: 0.98 });
  });
  // o fundo da casa das rodas
  reparte(mz0, Z1, 1.7, (a, b) => cx(0, VERGA, a, 0.035, H, b, { k: 0.9 + r() * 0.2, q: 0.015 }));

  // OS POÇOS: o fundo em fiadas, a boca por onde a Casa empurra a pedra, a grade
  for (const p of S.pocos) {
    const [a, b] = [p.z - meio, p.z + meio];
    const zb = p.z - 0.28;
    const [ba, bb, by0, by1] = [zb - 0.5, zb + 0.5, porta + 0.1, porta + 1.36];
    for (const [y0, y1] of [[base, 1.7], [1.7, 2.45], [2.45, by0 - 0.02]]) reparte(a, b, 0.9, (u, v) => cx(0, y0 + 0.004, u, 0.045, y1 - 0.004, v, { k: 0.66 + r() * 0.16, q: 0.018 }));
    cx(0, by0 - 0.02, a, 0.045, by1, ba - 0.12, { k: 0.7, q: 0.018 });
    cx(0, by0 - 0.02, bb + 0.12, 0.045, by1, b, { k: 0.7, q: 0.018 });
    cx(0, by1 + 0.004, a, 0.045, boca, b, { k: 0.68, q: 0.018 });
    M.face([V(mx0 + 0.02, by0, ba), V(mx0 + 0.02, by0, bb), V(mx0 + 0.02, by1, bb), V(mx0 + 0.02, by1, ba)], V(1, 0, 0), 0.03, [[0, 0], [1, 0], [1, 1], [0, 1]], 1); // (a boca: escuro)
    for (const [z0, z1] of [[ba - 0.12, ba], [bb, bb + 0.12]]) cx(0, by0 - 0.02, z0, 0.11, by1, z1, { k: 1.15, q: 0.02 });
    cx(0, by1 - 0.02, ba - 0.14, 0.14, by1 + 0.14, bb + 0.14, { k: 1.2, q: 0.025, fundo: true });
    // o caixilho da placa: a pedra afunda dentro dele
    for (const s of [-1, 1]) cx(F - 1.16, base, zb + s * 0.535 - 0.03, F - 0.09, base + 0.075, zb + s * 0.535 + 0.03, { k: FERRO * 1.4, q: 0.012, liso: 0.6 });
    // a grade: quatro varões, chumbados no peitoril e na verga, e as duas barras
    for (let k = 1; k < 5; k++) cx(F - 0.058, base, a + (k * largura) / 5 - 0.018, F - 0.022, boca, a + (k * largura) / 5 + 0.018, { k: FERRO, q: 0.008, liso: 0.6 });
    for (const y of [2.3]) cx(F - 0.07, y - 0.03, a, F - 0.01, y + 0.03, b, { k: FERRO * 1.2, q: 0.01, liso: 0.6 });
    // as correntes, da roda aos trilhos, rentes aos pilares
    for (const s of [-1, 1]) for (let y = porta + 0.22; y < boca; y += 0.135) {
      const par = Math.round(y / 0.135) % 2;
      cx(0.72 - (par ? 0.03 : 0.012), y, p.z + s * (meio - 0.07) - (par ? 0.012 : 0.03), 0.72 + (par ? 0.03 : 0.012), y + 0.15, p.z + s * (meio - 0.07) + (par ? 0.012 : 0.03), { k: FERRO * 1.5, q: 0.006, liso: 0.7 });
    }
  }

  // O QUADRO: uma laje para cada lei, de ponta a ponta, do canto da sala à máquina; e por baixo os cachorros que o seguram
  const D0 = Q.rect[2] - mx0;
  const ys = Q.ys;
  const cortes = [Q.alto, ...ys.slice(1).map((y, i) => (y + ys[i]) / 2), 0.8];
  for (let i = 0; i < ys.length; i++) M.caixa(mx0, cortes[i + 1] + 0.004, mz1 + 0.004, Q.rect[2], cortes[i] - 0.004, Z1 - 0.004, { k: 0.88 + (i % 2) * 0.07, q: 0.016, liso: 0.45, fundo: i === ys.length - 1 });
  cx(0, Q.alto, mz1, D0 + 0.05, Q.alto + 0.13, Z1, { k: 1.15, q: 0.025, fundo: true });
  for (const z of [-0.5, -1.93, -3.37, -4.8]) {
    cx(0, 0.52, z - 0.14, D0 - 0.03, 0.8, z + 0.14, { k: 1.05, q: 0.03, fundo: true });
    cx(0, 0.3, z - 0.1, D0 - 0.13, 0.525, z + 0.1, { k: 0.95, q: 0.03, fundo: true });
  }
  reparte(mz1, Z1, 1.2, (a, b) => cx(0, 0, a, 0.03, 0.8, b, { k: 0.62 + r() * 0.12, q: 0.015 }));
  reparte(mz1, Z1, 1.6, (a, b) => cx(0, Q.alto + 0.13, a, 0.03, VERGA, b, { k: 0.72 + r() * 0.12, q: 0.015 }));
  // os trilhos da portinhola do quadro (as pontas entram na parede e na máquina)
  const yt = ys[2];
  for (const s of [-1, 1]) {
    cx(D0, yt + s * 0.33 - 0.022, mz1, D0 + 0.05, yt + s * 0.33 + 0.022, Z1, { k: FERRO * 1.2, q: 0.01, liso: 0.6, fundo: true });
  }
  const mesh = M.malha(A.maquina);
  kit.add(mesh);
  mesh.userData.noPlan = mesh.userData.noCollide = true;

  // O EIXO E AS RODAS (um desenho): cinco, uma por lei, e três maiores, uma por poço
  const roda = (R: number, n: number, esp: number) => {
    const s = new THREE.Shape();
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2;
      const da = (Math.PI * 2) / n;
      for (const [q, k] of [[0, 0.8], [0.28, 0.8], [0.36, 1], [0.72, 1], [0.8, 0.8]]) {
        const [x, y] = [Math.cos(t + q * da) * R * k, Math.sin(t + q * da) * R * k];
        if (!i && !q) s.moveTo(x, y);
        else s.lineTo(x, y);
      }
    }
    for (let i = 0; i < 4; i++) {
      const h = new THREE.Path();
      const [t0, t1] = [(i + 0.14) * (Math.PI / 2), (i + 0.86) * (Math.PI / 2)];
      h.moveTo(Math.cos(t0) * R * 0.3, Math.sin(t0) * R * 0.3);
      h.lineTo(Math.cos(t0 - 0.06) * R * 0.62, Math.sin(t0 - 0.06) * R * 0.62);
      h.lineTo(Math.cos((t0 + t1) / 2) * R * 0.64, Math.sin((t0 + t1) / 2) * R * 0.64);
      h.lineTo(Math.cos(t1 + 0.06) * R * 0.62, Math.sin(t1 + 0.06) * R * 0.62);
      h.lineTo(Math.cos(t1) * R * 0.3, Math.sin(t1) * R * 0.3);
      s.holes.push(h);
    }
    return new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -esp / 2);
  };
  const L = Z1 - mz0 - 0.1;
  const zm = (mz0 + Z1) / 2;
  const zl = LEIS_Z(S);
  const partes = [comTom(new THREE.CylinderGeometry(0.06, 0.06, L, 8).rotateX(Math.PI / 2), FERRO * 1.6)];
  for (const z of zl) partes.push(comTom(roda(RODA, 10, 0.12).translate(0, 0, z - zm), FERRO * 1.25));
  for (const p of S.pocos) partes.push(comTom(roda(0.4, 12, 0.24).translate(0, 0, p.z - zm), FERRO * 1.25), comTom(new THREE.CylinderGeometry(0.15, 0.15, 0.9, 10).rotateX(Math.PI / 2).translate(0, 0, p.z - zm), FERRO));
  const eixo = enfeite(new THREE.Mesh(mergeGeometries(partes)!, A.maquina));
  eixo.position.set(mx0 + EIXO.d, EIXO.y, zm);
  kit.group.add(eixo);

  // AS HASTES: do alto do quadro, por trás da verga, ao dente da roda
  const h = new Malha(7114);
  const hd = D0 - 0.1;
  h.caixa(-0.028, -0.75, -0.028, 0.028, 0.92, 0.028, { k: FERRO * 1.2, q: 0.008, liso: 0.6 });
  h.caixa(-0.05, -0.42, -0.06, 0.05, -0.3, 0.06, { k: FERRO * 2.3, q: 0.014, liso: 0.6, fundo: true });
  h.caixa(-0.028, 0.86, -0.035, EIXO.d - hd - 0.3, 0.93, 0.035, { k: FERRO * 1.9, q: 0.01, liso: 0.6, fundo: true });
  const hg = h.geo();
  const hastes = zl.map((z) => {
    const m = enfeite(new THREE.Mesh(hg, A.maquina));
    m.position.set(mx0 + hd, Q.alto + 0.62, z);
    kit.group.add(m);
    return m;
  });
  const y0 = hastes[0].position.y;
  const baixa = hastes.map(() => 0);
  let vel = 0;
  return {
    // `lendo` = a Casa está lendo; `feitas(i)` = a lei `i` já se cumpriu nesta leitura
    anda(dt: number, lendo: boolean, feitas: (i: number) => boolean) {
      vel += ((lendo ? 1.5 : 0) - vel) * Math.min(1, dt * (lendo ? 6 : 2.5));
      if (vel > 0.004) eixo.rotation.z = (eixo.rotation.z - vel * dt) % (Math.PI * 2);
      hastes.forEach((m, i) => {
        const quer = feitas(i) ? 1 : 0;
        if (baixa[i] === quer) return;
        baixa[i] = quer ? Math.min(1, baixa[i] + dt / 0.16) : Math.max(0, baixa[i] - dt / 0.5);
        m.position.y = y0 - 0.13 * baixa[i];
      });
    },
  };
}
// a saída: o mesmo corredor em folhas, com o fecho frio, da s6 (só lê a caixa, a saída e a pedra das peças)
export const saida78 = (kit: Kit, A: { pecas: THREE.Material }, S: { caixa: SalaS7['caixa']; mundo: { saida: { x: number } } }, fecha: boolean) => saidaS6(kit, A as unknown as Parameters<typeof saidaS6>[1], S as unknown as Parameters<typeof saidaS6>[2], fecha);
const LEIS_Z = (S: SalaS7) => S.quadro.ys.map((_, i) => S.quadro.z + (2 - i) * 1.02);

// ══ AS PEÇAS QUE SE MOVEM ══
// UMA FOLHA de portinhola, no meio do zero: a chapa com as nervuras, e na beira em que ela encontra a outra um montante claro. As duas juntas ou afastadas são o desenho.
// `s` = para que lado (em z) ela se abre; `emPe` = a do quadro (a chapa em pé)
export function folhaS7(A: ArteS7, fundo: number, alto: number, larg: number, s: number, seed: number, emPe: boolean) {
  const M = new Malha(seed);
  const [x, y, z] = [fundo / 2, alto / 2, larg / 2];
  M.caixa(-x, -y, -z, x, y, z, { k: FERRO * 1.1, q: 0.012, liso: 0.45, fundo: true });
  const beira = -s * z;
  const mont = (y0: number, y1: number, x0: number, x1: number) => M.caixa(x0, y0, Math.min(beira, beira + s * 0.085), x1, y1, Math.max(beira, beira + s * 0.085), { k: 2.3, q: 0.012, liso: 0.7, fundo: true });
  if (emPe) {
    mont(-y, y, 0, x + 0.03);
    for (const h of [-0.17, 0.17]) M.caixa(0, h - 0.035, -z + 0.09, x + 0.018, h + 0.035, z - 0.09, { k: FERRO * 1.5, q: 0.012, liso: 0.5, fundo: true });
    for (const h of [-0.17, 0.17]) for (let k = 0; k < 5; k++) M.caixa(x, h - 0.03, -z + 0.22 + (k * (larg - 0.44)) / 4 - 0.03, x + 0.035, h + 0.03, -z + 0.22 + (k * (larg - 0.44)) / 4 + 0.03, { k: FERRO * 2.6, q: 0.012, liso: 0.6 });
  } else {
    mont(-y - 0.2, y + 0.02, x - 0.06, x + 0.035);
    for (const u of [-0.45, 0, 0.45]) M.caixa(u - 0.05, -y - 0.03, -z + 0.02, u + 0.05, -y + 0.01, z - 0.02, { k: FERRO * 1.7, q: 0.01, liso: 0.5, fundo: true });
    for (const w of [0.25, 0.6]) M.caixa(x, -0.035, beira + s * (w * larg + 0.06) - 0.035, x + 0.03, 0.035, beira + s * (w * larg + 0.06) + 0.035, { k: FERRO * 2.6, q: 0.012, liso: 0.6 });
  }
  const m = new THREE.Mesh(M.geo(), A.maquina);
  m.castShadow = true;
  return m;
}
// a placa: uma laje clara, de beira gasta
export function placaS7(A: ArteS7, seed: number) {
  const M = new Malha(seed);
  M.caixa(-0.5, -0.06, -0.5, 0.5, 0.06, 0.5, { k: 1.5, q: 0.03, liso: 0.35 });
  return new THREE.Mesh(M.geo(), A.maquina);
}
// A PEDRA, em duas metades que encaixam em degrau (três riscos, como no glifo): inteira, não se vê por onde ela parte. `s` = a metade do lado do +z ou do −z
const DEGRAU: [number, number, number][] = [[0.13, 0.5, -0.12], [-0.13, 0.13, 0], [-0.5, -0.13, 0.12]]; // de que altura a que altura, e onde passa a racha
export function meiaPedra(A: ArteS7, lado: number, s: 1 | -1, seed: number) {
  const M = new Malha(seed);
  const r = lado / 2;
  const q = 0.045;
  const TOM = 2.15;
  const h = (v: number) => (Math.abs(v) === 0.5 ? Math.sign(v) * r : v);
  const uv = (z: number, y: number): [number, number] => [z / 4 + 0.31 + seed * 0.13, y / 4 + 0.2];
  const cara = (ps: [number, number, number][], fora: THREE.Vector3, k: number) => M.face(ps.map((p) => V(...p)), fora, k, ps.map((p) => (Math.abs(fora.x) > 0.5 ? uv(p[2], p[1]) : Math.abs(fora.z) > 0.5 ? uv(p[0] + 1, p[1]) : uv(p[2], p[0] + 2))));
  for (const [b0, b1, c] of DEGRAU) {
    const [y0, y1] = [h(b0), h(b1)];
    const [i0, i1] = [y0 === -r ? y0 + q : y0, y1 === r ? y1 - q : y1]; // (as quinas quebradas, só por fora)
    const [zr, zf] = [c, s * r];
    const zi = s * (r - q);
    for (const e of [-1, 1]) {
      const [xf, xi] = [e * r, e * (r - q)];
      cara([[xf, i0, zr], [xf, i0, zi], [xf, i1, zi], [xf, i1, zr]], V(e, 0, 0), TOM);
      cara([[xf, i0, zi], [xi, i0, zf], [xi, i1, zf], [xf, i1, zi]], V(e, 0, s), TOM * 1.12);
      if (y1 === r) cara([[xf, i1, zr], [xf, i1, zi], [xi, r, zi], [xi, r, zr]], V(e, 1, 0), TOM * 1.25), cara([[xf, i1, zi], [xi, i1, zf], [xi, r, zi]], V(e, 1, s), TOM * 1.25);
      if (y0 === -r) cara([[xf, i0, zr], [xf, i0, zi], [xi, -r, zi], [xi, -r, zr]], V(e, -1, 0), TOM * 0.65), cara([[xf, i0, zi], [xi, i0, zf], [xi, -r, zi]], V(e, -1, s), TOM * 0.65);
    }
    const xi = r - q;
    cara([[-xi, i0, zf], [xi, i0, zf], [xi, i1, zf], [-xi, i1, zf]], V(0, 0, s), TOM * 0.95);
    if (y1 === r) cara([[-xi, r, zr], [xi, r, zr], [xi, r, zi], [-xi, r, zi]], V(0, 1, 0), TOM * 1.15), cara([[-xi, i1, zf], [xi, i1, zf], [xi, r, zi], [-xi, r, zi]], V(0, 1, s), TOM * 1.25);
    if (y0 === -r) cara([[-xi, -r, zr], [xi, -r, zr], [xi, -r, zi], [-xi, -r, zi]], V(0, -1, 0), TOM * 0.55);
    // (a face partida, que só se vê depois)
    cara([[-xi, y0, zr], [xi, y0, zr], [xi, y1, zr], [-xi, y1, zr]], V(0, 0, -s), TOM * 0.6);
  }
  for (const [y, a, b] of [[0.13, -0.12, 0], [-0.13, 0, 0.12]]) cara([[-r + q, y, a], [r - q, y, a], [r - q, y, b], [-r + q, y, b]], V(0, s, 0), TOM * (s > 0 ? 0.8 : 0.5));
  const m = new THREE.Mesh(M.geo(), A.maquina);
  m.castShadow = true;
  return m;
}
