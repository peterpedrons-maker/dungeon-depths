// O CADERNO QUE SE DOBRA EM CUBO (o final que não pede nada): a cruz das 21 gemas, no fundo do caderno (book/bookart.ts), sai da capa, dobra-se num cubo, racha e acende por dentro. E o cubo
// grande, a rolar no escuro, até parar com o UM para cima. As faces são as da cruz: DOIS à frente, UM em cima, SEIS embaixo, TRÊS à esquerda, QUATRO à direita, CINCO atrás. O SEIS nunca se
// mostra no cubo: enquanto ele rola para longe, essa face vai do lado que a câmera não vê; na última aresta, vira-se para o chão.
import * as THREE from 'three';
import { BOARD_H, BOARD_W, diaryLeatherArt, drawGemBoard, gemSocketPx } from '../../book/bookart';
import { GEM_TOTAL } from '../../story/gems';
import { pxTex, usePalette } from '../fundo';
import { smoothTexture } from '../rooms/cap7estilo';
import type { Palco, Quadro } from '../engine/finais';
import { HER_PAGES, HER_RELATO } from '../../story/herpages';
import { tx } from '../../i18n';
import { folhaDela } from './fora';
import { acaso, Cena, clarao, entre, limita, macio, passa, V } from './base';

const LADO = 34; // o lado de uma face da cruz, em pixels da capa (bookart.ts)
const [NX, NY] = [19, 18];
const REDE: Record<number, [number, number]> = { 1: [1, 0], 3: [0, 1], 2: [1, 1], 4: [2, 1], 6: [1, 2], 5: [1, 3] };
const face0 = (f: number) => (f * (f - 1)) / 2; // a primeira gema da face
const RACHA = 1.4;
const R1 = 3.5; // (o furo do UM no cubo grande, em pixels: come a gema inteira)

interface Pele {
  mat: THREE.MeshLambertMaterial;
  racha: { value: number };
}
// a pele de cada face: o recorte da capa (couro, fio de ouro, furos), o brilho dos furos, e as rachas por onde sai a luz
function peles(quadro: HTMLCanvasElement, racha: { value: number }, luz: { value: number }, uma = false, sempre = 0): Pele[] {
  return [1, 2, 3, 4, 5, 6].map((f) => {
    const [cx, cy] = REDE[f];
    const E = 4; // (4 px do quadro por pixel da capa: a racha é mais fina que o couro)
    const N = LADO * E;
    const c = document.createElement('canvas');
    const e = document.createElement('canvas');
    c.width = c.height = e.width = e.height = N;
    const g = c.getContext('2d')!;
    const h = e.getContext('2d')!;
    g.imageSmoothingEnabled = false;
    g.drawImage(quadro, NX + cx * LADO + 1, NY + cy * LADO + 1, LADO - 1, LADO - 1, 0, 0, N, N);
    h.fillStyle = '#000';
    h.fillRect(0, 0, N, N);
    // as rachas: três raízes que saem de uma quina e se partem. O tom guarda a hora em que cada pedaço abre (o brilho acende-as por ordem)
    const risco = (x: number, y: number, a: number, n: number, t: number, w: number) => {
      for (let i = 0; i < n; i++) {
        a += (acaso(i + f * 31, w * 7 + n) - 0.5) * 1.1;
        x += Math.cos(a) * 2;
        y += Math.sin(a) * 2;
        const v = Math.round(255 * (1 - 0.75 * Math.min(1, t + i / 90)));
        h.fillStyle = `rgb(${v},0,0)`;
        h.fillRect(Math.round(x), Math.round(y), w, w);
        if (acaso(i, f + n) < 0.05 && w > 1) risco(x, y, a + (acaso(i, 3) < 0.5 ? 0.9 : -0.9), Math.round(n * 0.45), t + i / 90, w - 1);
      }
    };
    if (f === 1) (risco(2, 6, 0.9, 24, 0, 3), risco(N - 3, N - 9, 4.0, 20, 0.1, 3)); // (na face do UM só se partem as quinas: o que se vê é o ponto)
    else (risco(2, N * acaso(f, 1), 0.2, 74, 0, 3), risco(N * acaso(f, 2), 2, 1.5, 60, 0.1, 3));
    if (f > 1) risco(N - 3, N * (0.3 + 0.5 * acaso(f, 3)), 3.3, 46, 0.25, 2);
    // os furos (no verde): por eles sai a luz
    for (let k = 0; k < f; k++) {
      const p = gemSocketPx(face0(f) + k);
      const x = (p.x - NX - cx * LADO + 0.0) * E;
      const y = (p.y - NY - cy * LADO + 0.0) * E;
      h.fillStyle = 'rgb(0,255,0)';
      h.beginPath();
      const rf = uma && f === 1 ? R1 : 2.7;
      h.arc(x + E / 2 - E, y + E / 2 - E, rf * E, 0, 7);
      h.fill();
      if (uma && f === 1) {
        g.globalCompositeOperation = 'destination-out';
        g.beginPath();
        g.arc(x + E / 2 - E, y + E / 2 - E, rf * E, 0, 7);
        g.fill();
        g.globalCompositeOperation = 'source-over';
      }
    }
    const mat = new THREE.MeshLambertMaterial({ map: pxTex(c, false), emissive: 0xffffff, emissiveMap: pxTex(e, false), alphaTest: uma ? 0.5 : 0 });
    mat.emissiveMap!.colorSpace = THREE.NoColorSpace;
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uRacha = racha;
      sh.uniforms.uLuz = luz;
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uRacha; uniform float uLuz;').replace(
        '#include <emissivemap_fragment>',
        `vec4 eT = texture2D(emissiveMap, vEmissiveMapUv);
         float abre = step(0.1, eT.r) * smoothstep(1.0 - uRacha, 1.02 - uRacha, eT.r);
         float furo = step(0.5, eT.g);
         diffuseColor.rgb *= (1.0 - abre) * (1.0 - furo * clamp(uLuz * 6.0, 0.0, 1.0));
         totalEmissiveRadiance = vec3(1.0, 0.97, 0.86) * abre * 1.1 + mix(vec3(0.22, 0.77, 0.91), vec3(1.0, 0.98, 0.9) * 1.6, clamp(uLuz * 6.0, 0.0, 1.0)) * furo * (0.35 + 1.2 * uLuz)${sempre ? ` + diffuseColor.rgb * ${sempre.toFixed(2)} * (1.0 - abre)` : ''};`,
      );
    };
    mat.customProgramCacheKey = () => `finais-pele${uma ? 1 : 0}${sempre || ''}`;
    return { mat, racha };
  });
}

// ══ O DADO DAS GEMAS ══ o cubo já fechado, para a mão e para o ar: uma caixa de 1 m, com as faces da cruz (o UM em cima, o DOIS à frente, o SEIS embaixo). Inteiro (`racha` 0), a luz sai pelos furos
export function fazDadoGemas() {
  const quadro = document.createElement('canvas');
  quadro.width = BOARD_W;
  quadro.height = BOARD_H;
  drawGemBoard(quadro.getContext('2d')!, GEM_TOTAL);
  const racha = { value: 0 };
  const luz = { value: 1 };
  const p = peles(quadro, racha, luz, false, 1.15).map((x) => x.mat); // (um lume próprio: o vermelho lê-se em qualquer sala)
  for (const m of p) m.color.setScalar(0.62);
  const g = new THREE.Group();
  const caixa = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), [p[3], p[2], p[0], p[5], p[1], p[4]]);
  caixa.castShadow = true;
  g.add(caixa);
  return { g, caixa, racha, luz };
}

// ══ O CADERNO E A DOBRA ══
export function* fazCadernoCubo(palco: Palco) {
  usePalette(1);
  const c = new Cena(palco, palco.cenas);
  const g = c.g;
  const U = 0.01; // (um pixel da capa = 1 cm)
  const quadro = document.createElement('canvas');
  quadro.width = BOARD_W;
  quadro.height = BOARD_H;
  drawGemBoard(quadro.getContext('2d')!, GEM_TOTAL);
  const W = BOARD_W * U;
  const H = BOARD_H * U;
  const couroT = diaryLeatherArt();
  couroT.repeat.set(1, 1.3);
  const couro = new THREE.MeshLambertMaterial({ map: couroT });
  couro.color.setRGB(1.5, 1.35, 1.2);
  const papel = new THREE.MeshLambertMaterial({ color: 0xd8b880 });
  const livro = new THREE.Group();
  g.add(livro);
  // a capa de trás, com a cruz; e, quando a cruz sai, o rebaixo vazio que ela deixa
  const oco = document.createElement('canvas');
  oco.width = BOARD_W;
  oco.height = BOARD_H;
  {
    const x = oco.getContext('2d')!;
    x.drawImage(quadro, 0, 0);
    for (let f = 1; f <= 6; f++) {
      const [a, b] = [NX + REDE[f][0] * LADO, NY + REDE[f][1] * LADO];
      for (let j = 0; j < LADO; j++) for (let i = 0; i < LADO; i++) (x.fillStyle = acaso(i * 41 + j, f) < 0.2 ? '#2a0f0a' : '#1c0906'), x.fillRect(a + i, b + j, 1, 1);
    }
  }
  yield;
  const tQ = pxTex(quadro, false);
  const tO = pxTex(oco, false);
  const fundo = new THREE.MeshLambertMaterial({ map: tQ });
  const capa = new THREE.Mesh(new THREE.BoxGeometry(W + 0.06, H + 0.06, 0.05), couro);
  capa.position.z = -0.03;
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(W, H), fundo);
  quad.position.z = 0.002;
  livro.add(capa, quad);
  // o resto do livro, que se abre para a esquerda: o miolo e a capa da frente
  const lombo = new THREE.Group();
  lombo.position.set(-W / 2 - 0.03, 0, 0.01);
  livro.add(lombo);
  const [pE, pD] = [HER_RELATO[HER_RELATO.length - 1], HER_PAGES.find((p) => p.id === 'nota')!.body].map((b, i) => folhaDela(b.map((p) => tx(p)), i === 0));
  yield;
  const escrita = (map: THREE.Texture) => new THREE.MeshLambertMaterial({ map, color: 0xb4a898 });
  const mio = new THREE.Mesh(new THREE.BoxGeometry(W - 0.02, H - 0.03, 0.16).translate(W / 2 + 0.03, 0, 0.09), [papel, papel, papel, papel, papel, escrita(pE)]);
  const cpF = new THREE.Mesh(new THREE.BoxGeometry(W + 0.06, H + 0.06, 0.05).translate(W / 2 + 0.03, 0, 0.2), couro);
  lombo.add(mio, cpF);
  // as folhas que ainda se viram depois
  const folhas = [0, 1, 2].map((i) => {
    const p = new THREE.Group();
    p.position.set(-W / 2 - 0.02, 0, 0.012 + i * 0.004);
    p.add(new THREE.Mesh(new THREE.PlaneGeometry(W - 0.04, H - 0.04).translate(W / 2, 0, 0), escrita(pD)));
    // (o verso da folha: a página da esquerda)
    p.add(new THREE.Mesh(new THREE.PlaneGeometry(W - 0.04, H - 0.04).rotateY(Math.PI).translate(W / 2, 0, -0.002), escrita(pE)));
    void i;
    livro.add(p);
    return p;
  });

  yield;
  // a cruz: as faces penduradas umas nas outras pelas dobradiças
  const racha = { value: 0 };
  const acesa = { value: 0 };
  const pele = peles(quadro, racha, acesa);
  const S = LADO * U;
  const E = 0.026;
  const placa = (f: number) => new THREE.Mesh(new THREE.BoxGeometry(S * 0.995, S * 0.995, E).translate(0, 0, -E / 2), [couro, couro, couro, couro, pele[f - 1].mat, couro]);
  const cruz = new THREE.Group();
  const centro = V((REDE[2][0] + 0.5) * S + NX * U - W / 2, H / 2 - NY * U - (REDE[2][1] + 0.5) * S, 0.006);
  g.add(cruz);
  cruz.add(placa(2));
  const dobra = (pai: THREE.Object3D, x: number, y: number, f: number, mx: number, my: number) => {
    const d = new THREE.Group();
    d.position.set(x, y, 0);
    const p = placa(f);
    p.position.set(mx, my, 0);
    d.add(p);
    pai.add(d);
    return d;
  };
  const d1 = dobra(cruz, 0, S / 2, 1, 0, S / 2);
  const d3 = dobra(cruz, -S / 2, 0, 3, -S / 2, 0);
  const d4 = dobra(cruz, S / 2, 0, 4, S / 2, 0);
  const d6 = dobra(cruz, 0, -S / 2, 6, 0, -S / 2);
  const d5 = dobra(d6, 0, -S, 5, 0, -S / 2);
  // a luz que sai pelos furos: um clarão em cada um, e fachos
  const raios: { s: THREE.Sprite; f: number }[] = [];
  const planos: Record<number, THREE.Object3D> = { 1: d1.children[0], 2: cruz.children[0], 3: d3.children[0], 4: d4.children[0], 5: d5.children[0], 6: d6.children[0] };
  for (let f = 1; f <= 6; f++)
    for (let k = 0; k < f; k++) {
      const p = gemSocketPx(face0(f) + k);
      const s = clarao(0xfff6dc, 0.16, 0);
      s.position.set((p.x - NX - (REDE[f][0] + 0.5) * LADO) * U, -(p.y - NY - (REDE[f][1] + 0.5) * LADO) * U, 0.03);
      planos[f].add(s);
      raios.push({ s, f });
    }
  const dentro = clarao(0xfff2d0, 1.5, 0);
  g.add(dentro);

  const L1 = c.kit.light(-1.2, 1.5, 2.3, 0xffdcb0, 0);
  L1.range = 7;
  const L2 = c.kit.light(0, 0, 1.1, 0x9fe6f4, 0);
  L2.range = 3.4;
  const L3 = c.kit.light(0, 0, 0, 0xfff2d0, 0);
  L3.range = 6;
  c.pronta();
  const HP = Math.PI / 2;
  const meio = V();
  const orig = V();
  // `o` 0..1 abre o livro; `v` 0..1 vira as folhas; `sai` 0..1 a cruz sai da capa; `d` os cinco graus da dobra; `r` a racha; `l` a luz de dentro
  const poe = (o: { o: number; v: number; sai: number; d: number; r: number; l: number; t: number }) => {
    lombo.rotation.y = -Math.PI * 0.97 * o.o;
    lombo.position.z = 0.01 + 0.1 * Math.sin(Math.PI * o.o);
    folhas.forEach((p, i) => (p.rotation.y = -Math.PI * 0.96 * macio(limita(o.v * 1.7 - (2 - i) * 0.35, 0, 1))));
    const tO2 = o.sai > 0.002 ? tO : tQ;
    if (fundo.map !== tO2) (fundo.map = tO2), (fundo.needsUpdate = true);
    cruz.visible = o.sai > 0.002;
    cruz.position.copy(centro).add(V(-centro.x * o.sai, (-centro.y + 0.02) * o.sai, 0.85 * o.sai));
    const k = (i: number) => macio(limita(o.d * 2.2 - i * 0.3, 0, 1));
    // (a de baixo recolhe-se logo; a última a fechar é a tampa, o UM)
    d6.rotation.x = HP * k(0);
    d5.rotation.x = HP * k(0.8);
    d3.rotation.y = -HP * k(1.9);
    d4.rotation.y = HP * k(2.6);
    d1.rotation.x = -HP * k(4);
    // (o cubo gira em volta do meio dele, e não da face da frente)
    const g1 = passa(o.d, 0.5, 1);
    cruz.rotation.set(0.42 * g1 + 0.03 * Math.sin(o.t * 0.9), -0.5 * g1 - 0.12 * o.l, 0.02 * Math.sin(o.t * 0.7));
    racha.value = o.r * RACHA;
    acesa.value = o.l;
    for (const { s } of raios) (s.material.opacity = 0.18 * Math.min(1, o.o * 1.2) * (o.sai > 0.002 ? 1 : 0) * Math.max(0, 1 - o.d * 6));
    dentro.position.copy(cruz.position).add(V(0, 0, -S * 0.4));
    dentro.material.opacity = 0.42 * o.l;
    dentro.scale.setScalar(1.6 + 1.4 * o.l);
    L1.pos.set(entre(-1.2, 0.9, o.o), 1.4, entre(2.3, 1.9, o.o));
    L1.intensity = 7 * (1 - 0.75 * passa(o.sai, 0.2, 1));
    L2.pos.set(cruz.position.x, cruz.position.y, cruz.position.z + 0.9);
    L2.intensity = 1.5 * o.o * (1 - o.l) + 0.7;
    L3.pos.copy(cruz.position).add(V(-0.5, 0.65, 0.75));
    L3.intensity = 2.6 * passa(o.sai, 0.4, 1) + 5 * o.l;
  };
  return {
    c,
    abre(q: Quadro) {
      const t = q.t;
      livro.visible = true;
      livro.position.set(0, 0, 0);
      const o = macio(limita((t - 0.3) / 1.5, 0, 1));
      poe({ o, v: limita((t - 0.9) / 1.5, 0, 1), sai: 0.16 * macio(limita((t - 3.0) / 1.7, 0, 1)), d: 0, r: 0, l: 0, t });
      c.cam(q, V(entre(-0.55, 0.1, o), 0.18 + 0.1 * Math.sin(t * 0.3), entre(3.3, 2.75, macio(q.u))), V(entre(-0.3, 0, o), 0, 0), 40, q.t === 0, 1.4);
    },
    dobra(q: Quadro) {
      const t = q.t;
      const s = macio(limita(t / 2.0, 0, 1));
      livro.visible = t < 2.6;
      livro.position.set(0, 0, -2.6 * macio(limita((t - 0.4) / 2.0, 0, 1))); // (o livro fica para trás, no escuro)
      const d = limita((t - 1.0) / 3.0, 0, 1);
      const l = 0.75 * macio(limita((t - 3.4) / 1.4, 0, 1));
      poe({ o: 1, v: 1, sai: entre(0.16, 1, s), d, r: 0, l, t: t + 5 });
      const perto = macio(limita((t - 3.0) / 2.4, 0, 1));
      c.cam(q, V(0.1 - 0.1 * s, entre(0.18, 0.3, s), entre(2.75, 2.15, perto)), V(0, 0, 0).lerp(cruz.localToWorld(meio.set(0, 0, -S / 2)).sub(c.g.getWorldPosition(orig)), Math.max(s * 0.4, macio(d))).add(V(0, -0.04 * perto, 0)), entre(40, 36, perto), q.t === 0, 1.2);
    },
  };
}

// ══ O CUBO QUE ROLA ══ 3 m de lado, no escuro. Quatro voltas para longe de quem olha, e uma para o lado, que hesita na aresta antes de cair
const L = 3;
const HP = Math.PI / 2;
const X = V(1, 0, 0);
const Z = V(0, 0, 1);
export const BATE = [1.0, 2.75, 4.7, 6.3, 9.15]; // (os segundos em que ele bate no chão)
const COMECA = [0.0, 1.55, 3.3, 5.2, 6.75];
export function* fazRola(palco: Palco) {
  usePalette(64);
  const c = new Cena(palco, palco.cenas);
  const g = c.g;
  const quadro = document.createElement('canvas');
  quadro.width = BOARD_W;
  quadro.height = BOARD_H;
  drawGemBoard(quadro.getContext('2d')!, GEM_TOTAL);
  const racha = { value: 0.74 };
  const luz = { value: 1 };
  const p = peles(quadro, racha, luz, true).map((x) => x.mat);
  for (const m of p) m.color.setRGB(1.5, 1.45, 1.4);
  yield;
  const cubo = new THREE.Group();
  g.add(cubo);
  // (a caixa do Three: +x, −x, +y, −y, +z, −z)
  const caixa = new THREE.Mesh(new THREE.BoxGeometry(L, L, L), [p[3], p[2], p[0], p[5], p[1], p[4]]);
  caixa.castShadow = true;
  cubo.add(caixa);
  // o furo do UM: um poço a sério, para dentro, com o branco no fundo
  const RF = (R1 / (LADO - 1)) * L;
  const poco = new THREE.CylinderGeometry(RF * 1.02, RF * 1.02, L * 0.98, 20, 8, true).translate(0, L * 0.01, 0);
  {
    const q = poco.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(q.count * 3);
    for (let i = 0; i < q.count; i++) {
      const v = 1 - (q.getY(i) + L / 2) / L;
      const k = 0.1 + 0.9 * v * v;
      col.set([k, k, k * 0.97], i * 3);
    }
    poco.setAttribute('color', new THREE.BufferAttribute(col, 3));
  }
  const parede = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false });
  cubo.add(new THREE.Mesh(poco, parede));
  const fim = new THREE.Mesh(new THREE.CircleGeometry(RF * 1.02, 20).rotateX(-HP).translate(0, -L * 0.47, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }));
  cubo.add(fim);
  yield;
  // o chão: a mesma pedra lisa, sem fim, e o que ela devolve da luz
  const chao = new THREE.PlaneGeometry(90, 90).rotateX(-HP);
  const uv = chao.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 26, uv.getY(i) * 26);
  const pedra = new THREE.Mesh(chao, new THREE.MeshLambertMaterial({ map: smoothTexture(771, 120) }));
  pedra.receiveShadow = true;
  g.add(pedra);
  const cima = c.kit.light(3, 9, 5, 0xf2efe6, 0);
  cima.range = 26;
  cima.shadow = true;
  const furos = c.kit.light(0, 1.5, 0, 0xfff0cc, 0);
  furos.range = 11;
  const lado = c.kit.light(0, 1.5, 0, 0xfff0cc, 0);
  lado.range = 9;
  const topo = c.kit.light(0, 6, 0, 0xf2efe6, 0); // (no fim: a face de cima)
  topo.range = 6.5;
  // o pó de cada batida
  const N = 260;
  const pos = new Float32Array(N * 3).fill(-99);
  const gp = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mp = new THREE.PointsMaterial({ color: 0xd6d6de, size: 2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false });
  const pp = new THREE.Points(gp, mp);
  pp.frustumCulled = false;
  g.add(pp);
  c.pronta();

  // as poses paradas, contadas de trás para a frente: no fim, o UM em cima
  const Q: THREE.Quaternion[] = [];
  const C: THREE.Vector3[] = [];
  Q[5] = new THREE.Quaternion();
  C[5] = V(0, L / 2, 0);
  Q[4] = new THREE.Quaternion().setFromAxisAngle(Z, -HP).multiply(Q[5]);
  C[4] = V(L, L / 2, 0);
  for (let i = 3; i >= 0; i--) {
    Q[i] = new THREE.Quaternion().setFromAxisAngle(X, HP).multiply(Q[i + 1]);
    C[i] = C[i + 1].clone().add(V(0, 0, L));
  }
  const giro = new THREE.Quaternion();
  const onde = V();
  const pivo = V();
  // o ângulo de cada volta: sobe a perder força, e cai a ganhá-la; a última fica na aresta
  const ang = (i: number, t: number) => {
    const u = limita((t - COMECA[i]) / (BATE[i] - COMECA[i]), 0, 1);
    if (i < 4) return HP * (0.42 * u + 0.58 * Math.pow(u, 2.6));
    const A = HP * 0.5;
    if (u < 0.42) return A * 0.97 * (1 - Math.pow(1 - u / 0.42, 2.2));
    if (u < 0.8) {
      const k = (u - 0.42) / 0.38;
      return A * (0.97 + 0.035 * k + 0.022 * Math.sin(k * 9.5) * (1 - k * 0.6));
    }
    const k = (u - 0.8) / 0.2;
    return A * 1.005 + (HP - A * 1.005) * Math.pow(k, 2.3);
  };
  const poe = (t: number) => {
    let i = 0;
    while (i < 5 && t >= BATE[i]) i++;
    if (i === 5) (cubo.position.copy(C[5]), cubo.quaternion.copy(Q[5]));
    else {
      const a = t < COMECA[i] ? 0 : ang(i, t);
      const eixo = i < 4 ? X : Z;
      const sg = i < 4 ? -1 : 1;
      if (i < 4) pivo.set(C[i].x, 0, C[i].z - L / 2);
      else pivo.set(C[i].x - L / 2, 0, C[i].z);
      giro.setFromAxisAngle(eixo, sg * a);
      cubo.position.copy(onde.copy(C[i]).sub(pivo).applyQuaternion(giro)).add(pivo);
      cubo.quaternion.copy(giro).multiply(Q[i]);
    }
    return i;
  };
  const po = (t: number) => {
    let j = -1;
    BATE.forEach((b, k) => t >= b && (j = k));
    if (j < 0) return void (mp.opacity = 0);
    const s = t - BATE[j];
    const m = C[j + 1];
    const forca = [1, 0.95, 0.9, 0.8, 1][j];
    mp.opacity = 0.85 * (1 - passa(s, 0.7, 2.1));
    for (let k = 0; k < N; k++) {
      const a = acaso(k, 1) * 4;
      const e = Math.floor(a);
      const f = (a - e - 0.5) * L;
      const r = L / 2 + (0.2 + 2.2 * acaso(k, 2)) * (1 - Math.exp(-s * 2.4)) * forca;
      const [x, z] = [[r, f], [f, r], [-r, f], [f, -r]][e];
      pos.set([m.x + x, 0.05 + (0.15 + 0.7 * acaso(k, 3)) * (1 - Math.exp(-s * 3)) * Math.exp(-s * 0.9) * forca, m.z + z], k * 3);
    }
    gp.attributes.position.needsUpdate = true;
  };
  const tremor = (t: number) => {
    let k = 0;
    for (const b of BATE) if (t >= b) k = Math.max(k, Math.exp(-(t - b) * 5));
    return k;
  };
  const luzes = (t: number) => {
    const d = cubo.position;
    furos.pos.set(d.x + 2.4, 1.7, d.z + 2.6);
    furos.intensity = 15;
    lado.pos.set(d.x - 0.6, 1.2, d.z + 3.1);
    lado.intensity = 7;
    topo.pos.set(d.x + 1.2, 6.4, d.z + 1.6);
    topo.intensity = 46 * passa(t, 8.8, 10.6);
    cima.pos.set(d.x + 4.2, 8, d.z + 7.5);
    cima.intensity = entre(130, 150, passa(t, 8.6, 10.5));
  };
  const segue = V();
  return {
    c,
    // (`t` = os segundos da rolagem) a câmera vai rente ao chão atrás dele; quando ele pára, sobe até se ver a face de cima
    anda(q: Quadro, t: number, corta: boolean) {
      poe(t);
      po(t);
      parede.color.setScalar(9); // (de longe, o ponto é só luz)
      luzes(t);
      const z = entre(C[0].z, 0, macio(limita(t / 6.6, 0, 1)) * 0.94 + 0.06 * passa(t, 5, 8));
      const x = entre(L, 0, macio(limita((t - 7.6) / 2.4, 0, 1)));
      const sobe = macio(limita((t - 7.4) / 4.4, 0, 1));
      const tr = tremor(t) * 0.09;
      segue.set(x, entre(1.55, 1.5, sobe) + tr * Math.sin(t * 71), z);
      c.cam(q, V(x + entre(5.6, 4.9, sobe) + tr * Math.sin(t * 57), entre(1.15, 8.0, sobe) + tr * Math.sin(t * 63), z + entre(7.4, 6.4, sobe)), segue, entre(46, 40, sobe), corta, 0.8);
    },
    // a câmera desce para o ponto, e o ponto é um furo
    desce(q: Quadro) {
      poe(99);
      po(99);
      luzes(20);
      const s = macio(limita(q.t / 2.6, 0, 1));
      const u = limita((q.t - 1.9) / 2.7, 0, 1);
      const y = entre(entre(8.0, 7.8, s), 1.0, Math.pow(u, 2.0));
      const px = entre(4.9, 0, s);
      const pz = entre(6.4, 0.02, s);
      const vira = 0.5 * q.t;
      parede.color.setScalar(entre(9, 1, passa(q.t, 0.6, 2.6))); // (de perto, vê-se que é um furo)
      if (s > 0.6) cx3.set(Math.sin(vira) * (s - 0.6), 1 - (s - 0.6) * 2.4, -Math.cos(vira) * (s - 0.6)).normalize();
      else cx3.set(0, 1, 0);
      c.cam(q, V(px, y, pz), V(0, Math.min(1.5, y - 2), 0), entre(40, 46, u), q.t === 0, 0.25 * (1 - u));
      return { alto: cx3, u };
    },
  };
}
const cx3 = new THREE.Vector3(0, 1, 0);
