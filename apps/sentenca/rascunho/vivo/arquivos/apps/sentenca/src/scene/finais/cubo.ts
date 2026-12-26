// O CADERNO QUE SE DOBRA EM CUBO (o final que não pede nada): a cruz das 21 gemas, no fundo do caderno (book/bookart.ts), sai da capa, dobra-se num cubo, racha e acende por dentro. E o cubo
// grande, a rolar no escuro, até parar com o UM para cima. As faces são as da cruz: DOIS à frente, UM em cima, SEIS embaixo, TRÊS à esquerda, QUATRO à direita, CINCO atrás. O SEIS nunca se
// mostra no cubo: enquanto ele rola para longe, essa face vai do lado que a câmera não vê; na última aresta, vira-se para o chão.
import * as THREE from 'three';
import { BOARD_H, BOARD_W, diaryLeatherArt, drawGemBoard, gemSocketPx } from '../../book/bookart';
import { GEM_TOTAL } from '../../story/gems';
import { pxTex, usePalette } from '../fundo';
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
const [LUME, TOM] = [1.15, 0.62]; // (o dado das gemas tem um lume próprio, e apanha menos a luz dos lugares: o vermelho é o mesmo em todos)

interface Pele {
  mat: THREE.MeshLambertMaterial;
  racha: { value: number };
}
// a pele de cada face: o recorte da capa (couro, fio de ouro, furos), o brilho dos furos, e as rachas por onde sai a luz
function peles(quadro: HTMLCanvasElement, racha: { value: number }, luz: { value: number }, sempre: { value: number }): Pele[] {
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
      h.arc(x + E / 2 - E, y + E / 2 - E, 2.7 * E, 0, 7);
      h.fill();
    }
    const mat = new THREE.MeshLambertMaterial({ map: pxTex(c, false), emissive: 0xffffff, emissiveMap: pxTex(e, false) });
    mat.emissiveMap!.colorSpace = THREE.NoColorSpace;
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uRacha = racha;
      sh.uniforms.uLuz = luz;
      sh.uniforms.uSempre = sempre;
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uRacha; uniform float uLuz; uniform float uSempre;').replace(
        '#include <emissivemap_fragment>',
        `vec4 eT = texture2D(emissiveMap, vEmissiveMapUv);
         float abre = step(0.1, eT.r) * smoothstep(1.0 - uRacha, 1.02 - uRacha, eT.r);
         float furo = step(0.5, eT.g);
         diffuseColor.rgb *= (1.0 - abre) * (1.0 - furo * clamp(uLuz * 6.0, 0.0, 1.0));
         totalEmissiveRadiance = vec3(1.0, 0.97, 0.86) * abre * 1.1 + mix(vec3(0.22, 0.77, 0.91), vec3(1.0, 0.98, 0.9) * 1.6, clamp(uLuz * 6.0, 0.0, 1.0)) * furo * (0.35 + 1.2 * uLuz) + diffuseColor.rgb * uSempre * (1.0 - abre);`,
      );
    };
    mat.customProgramCacheKey = () => 'finais-pele';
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
  const p = peles(quadro, racha, luz, { value: LUME }).map((x) => x.mat); // (um lume próprio: o vermelho lê-se em qualquer sala)
  for (const m of p) m.color.setScalar(TOM);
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
  const lume = { value: 0 };
  const pele = peles(quadro, racha, acesa, lume);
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
      lume.value = 0;
      for (const m of pele) m.mat.color.setScalar(1);
      livro.visible = true;
      livro.position.set(0, 0, 0);
      const o = macio(limita((t - 0.3) / 1.5, 0, 1));
      poe({ o, v: limita((t - 0.9) / 1.5, 0, 1), sai: 0.16 * macio(limita((t - 3.0) / 1.7, 0, 1)), d: 0, r: 0, l: 0, t });
      c.cam(q, V(entre(-0.55, 0.1, o), 0.18 + 0.1 * Math.sin(t * 0.3), entre(3.3, 2.75, macio(q.u))), V(entre(-0.3, 0, o), 0, 0), 40, q.t === 0, 1.4);
    },
    // (`fim`: o segundo em que o cubo está como o dado que vai para a mão: a mesma pose, a mesma distância, a mesma lente)
    dobra(q: Quadro, fim: { t: number; giro: { x: number; y: number }; olho: THREE.Vector3; olha: THREE.Vector3; fov: number }) {
      const t = q.t;
      const s = macio(limita(t / 2.0, 0, 1));
      livro.visible = t < 2.6;
      livro.position.set(0, 0, -2.6 * macio(limita((t - 0.4) / 2.0, 0, 1))); // (o livro fica para trás, no escuro)
      const d = limita((t - 1.0) / 3.0, 0, 1);
      const l = 0.75 * macio(limita((t - 3.4) / 1.4, 0, 1));
      poe({ o: 1, v: 1, sai: entre(0.16, 1, s), d, r: 0, l, t: t + 5 });
      const perto = macio(limita((t - 2.6) / (fim.t - 2.6), 0, 1));
      cruz.rotation.set(entre(cruz.rotation.x, fim.giro.x, perto), entre(cruz.rotation.y, fim.giro.y, perto), cruz.rotation.z * (1 - perto));
      // (acaba igual ao dado que vai para a mão: o lume dele, sem o clarão, e o resto no escuro)
      const igual = passa(t, fim.t - 0.75, fim.t - 0.05);
      lume.value = LUME * igual;
      for (const m of pele) m.mat.color.setScalar(entre(1, TOM, igual));
      dentro.material.opacity *= 1 - igual;
      L3.intensity *= 1 - 0.7 * igual;
      cruz.updateWorldMatrix(true, false);
      const centro3 = cruz.localToWorld(meio.set(0, 0, -S / 2)).sub(c.g.getWorldPosition(orig)).clone();
      const de = V(0.1 - 0.1 * s, entre(0.18, 0.3, s), entre(2.75, 2.15, perto)).lerp(centro3.clone().add(fim.olho), perto);
      const para = V(0, 0, 0).lerp(centro3, Math.max(s * 0.4, macio(d))).lerp(centro3.add(fim.olha), perto);
      c.cam(q, de, para, entre(40, fim.fov, perto), q.t === 0, entre(1.2, 0.5, perto));
    },
  };
}
