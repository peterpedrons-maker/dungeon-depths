// CAPÍTULO 5 · SALA 4 · A BEIRA (docs/cap5/planta.md §§1, 2, 5 e 7; DESIGN.md §284). RESPIRO 1: sem puzzle.
// O LUGAR: uma faixa de pedra de 24 × 4,5 m na parede norte do abismo, sem mureta. O jogador vem do leste, sai pelo oeste e, no meio, olha: lá embaixo o
// lago, as calhas, os braseiros apagados e as portas onde ele ainda não chegou, já com os títulos a giz (rooms/c5abismo.ts, a sala vista daqui).
// O ATALHO: na parede do norte, uma escada sobe para o oeste até uma passagem que dá na s1 (a tampa de lá abre-se por baixo; a ligação `atalho-cap5`).
// O SINO da cidade toca uma vez, quando ele chega à borda (o filme da estrela; docs/cap5/historia_estrela.md).
import * as THREE from 'three';
import { AB, bloco, type Boca, bocaGeo, folhaGeo, fundoY, juntaPedras, pedraDoAbismo, pinta, TITULOS } from '../abismo';
import { noise3 } from '../fundo';
import { fogFade, fxClock, share, withFog } from '../fx';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { ST } from '../arch';
import { planPlace } from '../plan';
import { andaLuz5, comeca5, luz5, rocha5, TEMA5 } from './c5arte';
import { dadoNoAbismo } from './c5abismo';
import type { Ambience, Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';
import { C5_BEIRA } from '../../story/c5textos';

const [X0, X1, Z0, Z1, H] = [-12, 12, -4.5, 0, 7];
const DO_ABISMO = { y: 24, z: -26 }; // (desta sala para o abismo: some; as duas têm o mesmo x)
const BORDA = -0.42; // até onde o pé vai
// a escada do atalho, encostada na parede do norte: sobe para o oeste até o patamar em frente à passagem (x -9, a mesma da s1)
const ESC = { z1: -3.1, xLow: -3.9, xHigh: -7.9, n: 12, y: 2.5, x0: -10.2 };
const VAO = { x: -9, w: 1.5, h: 2.6 };
const BANCO = { x0: 5.8, x1: 9.2 };
const PILHA = { x: 9.3, z: -0.95 };
const PARADOS = [-1.6, 5.2, -8.2]; // onde mais se parou para olhar
const FIO = { x: 3.1 };
const fioX = (z: number) => FIO.x + 0.22 * Math.sin(z * 1.5 + 0.4) + 0.08 * Math.sin(z * 3.7);
const SM = (v: number, a: number, b: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// uma fita que acompanha o rego, dobra a quina da borda e cai 9 m. Um desenho, sem luz
function fioDagua() {
  const pts: [number, number, number, number, number][] = []; // (x, y, z, meia largura, quanto já caiu 0..1)
  pts.push([fioX(-4.6), 0.3, -4.62, 0.05, 0], [fioX(-4.5), 0.1, -4.5, 0.08, 0]);
  for (let z = -4.35; z < -0.42; z += 0.18) pts.push([fioX(z), z < -0.95 ? -0.028 : 0.006, z, 0.13, 0]);
  const xb = fioX(-0.42);
  for (const [z, y] of [[-0.42, 0.02], [-0.16, -0.03], [0.04, -0.2], [0.16, -0.5]]) pts.push([xb, y, z, 0.12, 0]);
  for (let i = 1; i <= 14; i++) pts.push([xb, -0.5 - (i / 14) ** 1.6 * 8.5, 0.15 + 0.5 * Math.sqrt(i / 14), 0.1 + 0.08 * (i / 14), i / 14]);
  const pos: number[] = [];
  const uv: number[] = [];
  const cai: number[] = [];
  const idx: number[] = [];
  let v = 0;
  pts.forEach(([x, y, z, w, c], i) => {
    if (i) v += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1], z - pts[i - 1][2]);
    pos.push(x - w, y, z, x + w, y, z);
    uv.push(-1, v, 1, v);
    cai.push(c, c);
    if (i) idx.push(2 * i - 2, 2 * i, 2 * i - 1, 2 * i - 1, 2 * i, 2 * i + 1);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('cai', new THREE.Float32BufferAttribute(cai, 1));
  g.setIndex(idx);
  const mat = share(
    new THREE.ShaderMaterial({
      uniforms: withFog({ uT: fxClock, uDim: { value: 1 } }),
      side: THREE.DoubleSide,
      fog: true,
      vertexShader: 'attribute float cai; varying vec2 vU; varying float vC; varying float vZ; void main(){ vU = uv; vC = cai; vec4 mv = modelViewMatrix * vec4(position, 1.0); vZ = -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: `
        uniform float uT; uniform float uDim; uniform vec3 fogColor; uniform float fogNear; uniform float fogFar;
        varying vec2 vU; varying float vC; varying float vZ;
        float h2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 4375.5); }
        float n2(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + 1.0), f.x), f.y); }
        void main(){
          float anda = vC > 0.0 ? uT * 4.2 : uT * 0.9;
          float a = n2(vec2(vU.x * 1.6 + 3.0, vU.y * (vC > 0.0 ? 1.3 : 2.6) - anda));
          float b = n2(vec2(vU.x * 3.2 - 7.0, vU.y * (vC > 0.0 ? 2.9 : 6.0) - anda * 1.25));
          if (abs(vU.x) > 0.62 + 0.38 * n2(vec2(vU.y * 2.3, 5.0))) discard;
          if (vC > 0.02 && a * 0.6 + b * 0.4 < 0.18 + 0.52 * vC) discard;
          float k = smoothstep(0.5, 0.78, a * 0.55 + b * 0.45);
          vec3 c = mix(vec3(0.075, 0.066, 0.14), vec3(0.62, 0.59, 0.8), mix(k, 0.45 + 0.55 * k, smoothstep(0.0, 0.2, vC)));
          gl_FragColor = vec4(mix(fogColor, c * uDim, ${fogFade('vZ')}), 1.0);
        }`,
    }),
  );
  const m = new THREE.Mesh(g, mat);
  m.userData.noCollide = m.userData.noShadow = m.userData.noPlan = true;
  return m;
}

export function buildC5Beira(ctx: Ctx): Room {
  comeca5();
  const kit = new Kit(TEMA5);
  const U = luz5({ frio: 1.7 });
  const ROCHA = rocha5(U, { brilho: 1.6, sulcos: 0.7 });
  const ABIS = pedraDoAbismo();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ A PEDRA DE TUDO: a do abismo, na luz dele (a geometria nas coordenadas de lá; a malha é que se desloca). Um desenho só ══
  const pedras: THREE.BufferGeometry[] = [];
  const PZ = DO_ABISMO.z;
  const PY = DO_ABISMO.y;
  // (uma caixa nas medidas DESTA sala)
  const laje = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, k: number | ((x: number, y: number, z: number) => number), seg = 0.5) =>
    pedras.push(bloco(x0, x1, y0 + PY, y1 + PY, z0 + PZ, z1 + PZ, typeof k === 'number' ? k : (x, y, z) => k(x, y - PY, z - PZ), seg));
  // O CHÃO, gasto por quem passou: a faixa clara de porta a porta, que se abre até a borda onde se para (em três lugares, mais), e o rego do fio d'água
  {
    const xs: number[] = [];
    for (let x = X0 - 0.3; x < X1 + 0.3; x += Math.abs(x - FIO.x) < 0.8 ? 0.08 : 0.25) xs.push(x);
    xs.push(X1 + 0.3);
    const zs: number[] = [];
    for (let z = Z0 - 0.45; z < -0.42; z += 0.17) zs.push(z);
    zs.push(-0.42);
    const pos: number[] = [];
    const cor: number[] = [];
    const idx: number[] = [];
    for (const z of zs)
      for (const x of xs) {
        const d = Math.abs(x - fioX(z));
        pos.push(x, PY - 0.06 * Math.exp(-((d / 0.15) ** 2)), z + PZ);
        const faixa = Math.exp(-(((z + 2.05 + 0.25 * Math.sin(x * 0.5)) / 0.75) ** 2));
        let k = 1.0 + 0.75 * faixa + 0.55 * SM(z, -1.8, -0.5) * (0.6 + 0.4 * Math.sin(x * 0.7 + 1)) + 0.16 * noise3(x * 0.9, 0, z * 1.4, 77);
        for (const p of PARADOS) k += 0.8 * Math.exp(-((((x - p) / 0.55) ** 2) + ((z + 0.62) / 0.5) ** 2));
        k *= 1 - 0.5 * SM(z, -3.9, -4.6); // (o pé da parede, onde ninguém pisa)
        k += (1.28 - k) * SM(z, -1.0, -0.45); // (encosta no tom da quina da borda, que é do abismo: sem emenda)
        k *= 1 - 0.62 * Math.exp(-((d / 0.17) ** 2)) + 0.3 * Math.exp(-(((d - 0.32) / 0.09) ** 2));
        cor.push(k, k, k);
      }
    for (let j = 0; j < zs.length - 1; j++)
      for (let i = 0; i < xs.length - 1; i++) {
        const q = j * xs.length + i;
        idx.push(q, q + xs.length, q + 1, q + 1, q + xs.length, q + xs.length + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    pinta(g, 1);
    g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
    pedras.push(g);
  }
  pedras.push(folhaGeo({ o: V(X0 - 0.3, PY + H - 0.4, PZ + Z0 - 0.6), u: V(1, 0, 0), v: V(0, 0, 1), lu: 24.6, lv: 5.5, cell: 0.9, amp: 0.5, seed: 32, k: 0.65 })); // (o teto)

  // ══ AS PAREDES: a do norte, com a boca do atalho no alto; as duas pontas, com a entrada e a saída ══
  const [vx0, vx1] = [VAO.x - VAO.w / 2, VAO.x + VAO.w / 2];
  const yv = ESC.y + VAO.h;
  for (const [x0, y0, x1, y1] of [[X0 - 0.6, 0, X1 + 0.6, ESC.y], [X0 - 0.6, ESC.y, vx0, yv], [vx1, ESC.y, X1 + 0.6, yv], [X0 - 0.6, yv, X1 + 0.6, H]]) boxes.push({ min: V(x0, y0, Z0 - 0.6), max: V(x1, y1, Z0) });
  rects.push([X0 - 0.6, Z0 - 0.78, vx0, Z0], [vx1, Z0 - 0.78, X1 + 0.6, Z0], [vx0, Z0 - 0.6, vx1, Z0, ESC.y]); // (0,78: a rocha da boca do atalho tem 0,75 de fundo)
  {
    const boca: Boca = { c: V(VAO.x, ESC.y + PY, Z0 + PZ), n: [0, 1], w: VAO.w, h: VAO.h, prof: 0.75, aro: 0.3, reto: 0.45, tom: 0.35 };
    pedras.push(
      folhaGeo({ o: V(X0 - 0.3, PY - 0.2, Z0 + PZ - 0.16), u: V(1, 0, 0), v: V(0, 1, 0), lu: 24.6, lv: H + 0.6, cell: 0.6, amp: 0.3, seed: 31, furos: [boca], k: (x, y) => (0.72 + 0.4 * SM(y - PY, 0, 1.6) - 0.05 * (y - PY)) * (1 + 0.25 * noise3(x * 0.3, y * 0.9, 3, 78)) }),
      bocaGeo(boca, true),
    );
  }
  for (const [a, b] of [[X0 - 0.6, X0], [X1, X1 + 0.6]]) laje(a, b, -0.1, H, Z0 - 0.8, Z0 + 0.03, 0.8, 1.2); // (as quinas do fundo: a parede do norte recua um palmo atrás delas)
  // (os dois cantos onde a faixa acaba no abismo: a rocha engrossa num pilar gasto, que fecha a junta com a parede de lá)
  for (const s of [-1, 1]) {
    const pf = [1.05, 0.86, 0.72, 0.66, 0.68, 0.8, 1.1, 1.5].map((q, i) => new THREE.Vector2(q, -1.4 + i * 1.35));
    pedras.push(pinta(new THREE.LatheGeometry(pf, 10).translate(s * (X1 + 0.32), PY, PZ + 0.12), (_x, y) => 1.25 - 0.08 * Math.abs(y - PY - 2)));
    rects.push(s > 0 ? [X1 - 0.5, -0.7, X1 + 0.6, 0.6] : [X0 - 0.6, -0.7, X0 + 0.5, 0.6]);
    for (const [y0, y1, q] of [[0, 1.3, 0.84], [1.3, H, 0.7]]) {
      const cx = s * (X1 + 0.32);
      boxes.push({ min: V(cx - q, y0, 0.12 - q), max: V(cx + q, y1, 0.12 + q) });
    }
  }
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: 0, h: H, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: entryFrame('R', -2.25, X0, X1, Z0, Z1) });
  const comS5 = !!planPlace('Ferrugem'); // i18n-ok (chave da planta: sem a s5, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 0, connected: comS5, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: doorFrame('L', -2.25, X0, X1, Z0, Z1) });

  door.setOpen(1); // (respiro: aberta desde o começo)

  // ══ A ESCADA DO ATALHO ══ degraus da mesma rocha, claros no meio, onde se pisa
  const dx = (ESC.xLow - ESC.xHigh) / ESC.n;
  const meio = (Z0 + ESC.z1) / 2;
  const pisado = (z: number) => 0.85 + 0.75 * Math.exp(-(((z - meio) / 0.4) ** 2));
  for (let k = 0; k < ESC.n; k++) {
    const xa = ESC.xLow - (k + 1) * dx;
    const top = ((k + 1) * ESC.y) / ESC.n;
    laje(xa, xa + dx, -0.05, top - 0.07, Z0 - 0.35, ESC.z1, 0.5);
    laje(xa, xa + dx + 0.05, top - 0.07, top, Z0 - 0.35, ESC.z1 + 0.03, (_x, _y, z) => pisado(z), 0.2);
    boxes.push({ min: V(xa, 0, Z0), max: V(xa + dx, top, ESC.z1) }, { min: V(xa, top - 0.07, Z0), max: V(xa + dx + 0.05, top, ESC.z1) });
    rects.push([xa, ESC.z1 - 0.08, xa + dx, ESC.z1, top]);
  }
  laje(ESC.x0, ESC.xHigh, -0.05, ESC.y, Z0 - 0.35, ESC.z1, (_x, y, z) => (y > ESC.y - 0.1 ? pisado(z) : 0.55 + 0.1 * y), 0.35); // (o patamar)
  boxes.push({ min: V(ESC.x0, 0, Z0), max: V(ESC.xHigh, ESC.y, ESC.z1) });
  rects.push([ESC.x0, Z0, ESC.xHigh, ESC.z1, ESC.y]);
  // (o parapeito baixo do patamar e da ponta dele, com a borda de cima gasta de mão)
  for (const [a0, b0, a1, b1] of [[ESC.x0, ESC.z1 - 0.14, ESC.xHigh, ESC.z1], [ESC.x0, Z0, ESC.x0 + 0.14, ESC.z1 - 0.14]]) {
    laje(a0, a1, ESC.y, ESC.y + 0.62, b0, b1, 0.8);
    laje(a0 - 0.03, a1 + 0.03, ESC.y + 0.6, ESC.y + 0.7, b0 - 0.03, b1 + 0.03, 1.5);
    boxes.push({ min: V(a0, ESC.y, b0), max: V(a1, ESC.y + 0.7, b1) });
    rects.push([a0, b0, a1, b1]);
  }

  // ══ QUEM PASSOU POR AQUI: o banco de rocha gasto, encostado na parede e de frente para o vazio, com uma manta enrolada; e, na beira, as pedras
  // empilhadas de quem ficou esperando ══
  {
    const g = new THREE.CapsuleGeometry(0.42, BANCO.x1 - BANCO.x0 - 0.84, 4, 10).rotateZ(Math.PI / 2).scale(1, 0.9, 1).translate((BANCO.x0 + BANCO.x1) / 2, PY + 0.07, PZ + Z0 + 0.12);
    pedras.push(pinta(g, (x, y) => (0.85 + 3 * Math.max(0, y - PY - 0.1)) * (1 + 0.5 * Math.exp(-((((x - 7) / 0.5) ** 2))) + 0.5 * Math.exp(-((((x - 8.3) / 0.45) ** 2))))));
    boxes.push({ min: V(BANCO.x0, 0, Z0), max: V(BANCO.x1, 0.44, Z0 + 0.52) });
    rects.push([BANCO.x0, Z0, BANCO.x1, Z0 + 0.54, 0.44]);
    const manta = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.62, 9).rotateX(Math.PI / 2).rotateY(0.25), new THREE.MeshLambertMaterial({ color: 0x9a6a7a, emissive: 0x24161e }));
    manta.position.set(BANCO.x0 + 0.42, 0.56, Z0 + 0.24);
    manta.userData.noCollide = true;
    kit.add(manta);
    let y = 0;
    [[0.3, 0.17], [0.24, 0.15], [0.2, 0.13], [0.12, 0.12]].forEach(([q, h], i) => {
      const p = new THREE.IcosahedronGeometry(1, 1).scale(q, h * 0.62, q * 0.85).rotateY(i * 1.3).rotateZ((i % 2 ? -1 : 1) * 0.07);
      pedras.push(pinta(p.toNonIndexed().translate(PILHA.x + (i % 2 ? 0.03 : -0.02), PY + y + h * 0.5, PZ + PILHA.z), 1.15 + 0.15 * i));
      y += h;
    });
    boxes.push({ min: V(PILHA.x - 0.24, 0, PILHA.z - 0.2), max: V(PILHA.x + 0.24, y, PILHA.z + 0.2) });
    rects.push([PILHA.x - 0.26, PILHA.z - 0.24, PILHA.x + 0.26, PILHA.z + 0.24]);
  }
  {
    // (tudo num desenho: as geometrias sem índice, para as pedras da pilha entrarem facetadas)
    const m = new THREE.Mesh(juntaPedras(pedras.map((g) => (g.index ? g.toNonIndexed() : g))), ABIS);
    m.position.set(0, -PY, -PZ);
    m.userData.noShadow = true;
    m.receiveShadow = true;
    kit.add(m);
  }
  // ══ O FIO D'ÁGUA: brota do pé da parede, corre pelo rego e cai da borda, desfazendo-se em gotas ══
  kit.group.add(fioDagua());

  // ══ A BORDA: não se cai. (o dado cai: `clampDie` e `dieFloor` seguem para o abismo) ══
  rects.push([X0 - 0.6, BORDA, X1 + 0.6, Z1 + 1]);

  // (o único fogo da sala: em cima da escada, no fim dela. A borda fica na luz fria que sobe do abismo; o quente chama para o atalho)
  kit.torch(-6.3, 4.0, Z0 - 0.06, 0, 1, 0.7, 0xff9a3c, 24);
  kit.bake();

  const groundY = (x: number, z: number) => {
    if (z > ESC.z1 || x > ESC.xLow || x < ESC.x0) return 0;
    return x <= ESC.xHigh ? ESC.y : Math.min(ESC.y, (Math.ceil((ESC.xLow - x) / dx - 1e-6) * ESC.y) / ESC.n);
  };
  const noVazio = (z: number) => z > Z1 + 0.05;
  const tmp = new THREE.Vector3();
  // O SOM (docs/cap5/som.md): a queda sai da pedra debaixo dos pés e bate no lago, 24 m abaixo. Encostado na parede do norte, a borda a tapa (fica o grave);
  // na borda ela se abre
  const queda: NonNullable<Ambience['fontes']>[number] = { som: 'queda', x: 0, y: -23, z: 3, r: 60, v: 0.5, lp: 400 };
  const ouveQueda = () => {
    const k = ctx.feetY() > 0.5 ? 0 : SM(ctx.player.pos.z, -3.6, -0.6);
    queda.v = 0.38 + 0.34 * k;
    queda.lp = 380 + 1500 * k * k;
  };
  // o dado que cai da borda, ouvido daqui: no lago, a água; na pedra, um choque longe. A cada passo do voo (`clampDie`)
  let [afundou, vyDado] = [false, 0];
  const ouveDado = (p: THREE.Vector3, vy: number) => {
    const longe = Math.min(1, Math.hypot(Math.max(0, p.z), Math.min(0, p.y)) / 24);
    if (longe > 0.15) {
      const agua = AB.AGUA - DO_ABISMO.y;
      const la = p.y < agua + 0.3 && fundoY(p.x, p.z + DO_ABISMO.z) < AB.AGUA;
      const v = Math.max(Math.abs(vy), Math.abs(vyDado)); // (o fundo pode ser raso: a batida já virou a velocidade)
      if (la && !afundou && v > 3) ctx.sfx('cap5', 'dadoAgua', p, Math.min(1, v / 16));
      afundou = la;
      ctx.sfx('cap5', 'dadoFundo', p, la ? 0 : 1 - 0.4 * longe);
    }
    vyDado = vy;
  };
  // «JÁ ESTÁ ESCRITO.» E O SINO (docs/cap5/textos.md §§3.1 e 5): na borda, com um título a giz no meio da tela por 1,5 s (ou depois de 8 s ali, com
  // algum à vista), ele pensa. Três segundos depois de a fala sair, três badaladas da cidade, uma vez: vêm do vão do atalho, às costas dele
  const giz = Object.values(TITULOS).map((q) => V(q.p.x, q.p.y - DO_ABISMO.y, q.p.z - DO_ABISMO.z));
  let [naBorda, mirou, calado] = [0, 0, 0];
  let pensou = ctx.flag('beira5');
  let sinoEm = -1e9;
  const naBeira = (dt: number) => {
    if (!ctx.here() || ctx.paused()) return;
    if (!pensou) {
      const p = ctx.player.pos;
      if (p.z < BORDA - 1.4 || ctx.feetY() > 0.5) return void (naBorda = mirou = 0);
      naBorda += dt;
      const olhar = ctx.aim().d;
      let melhor = -1;
      for (const g of giz) melhor = Math.max(melhor, tmp.set(g.x - p.x, g.y - (ctx.feetY() + 1.6), g.z - p.z).normalize().dot(olhar));
      mirou = melhor > 0.97 ? mirou + dt : 0;
      if (mirou < 1.5 && !(naBorda > 8 && melhor > 0.8)) return;
      pensou = true;
      ctx.milestone('beira5');
      ctx.say([{ who: 'thought', text: C5_BEIRA }], { block: false });
    } else if (!ctx.flag('sino5')) {
      calado += dt;
      if (calado < 7.5) return; // (a fala dura uns 4 s)
      ctx.milestone('sino5');
      ctx.sfx('sino', 'a3', V(VAO.x, ESC.y + 1.5, Z0 - 6), 0.5);
      sinoEm = performance.now();
    }
  };

  return {
    chapter: 5,
    name: 'A Beira', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('A água demora a cair.', 'The water takes its time falling.', 'El agua tarda en caer.'), // (narrador, docs/cap5/textos.md)
    theme: TEMA5,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    entry: entrance.entry,
    links: [{ id: 'atalho-cap5', at: { x: VAO.x, z: Z0 - 0.6, dx: 0, dz: -1 }, y: ESC.y, own: true }],
    views: [{ room: 'O Abismo', box: [X0, -10, Z1 - 0.3, X1, H, Z1 + 0.3] }], // i18n-ok (chave da planta)
    start: V(X1 - 1.2, 0, -2.25),
    startYaw: Math.PI * 0.62, // (de quem vem do leste: a borda e o vazio à esquerda)
    fog: { color: '#0a0814', near: 27, far: 39.2 },
    ambient: { color: 0x6e6890, intensity: 1.3 },
    boxes: [...boxes, ...kit.boxes],
    // (docs/cap5/som.md) o lugar mais aberto do capítulo: o ar sobe pela borda inteira e quase some junto da parede; o fio d'água corre no rego, e de vez em
    // quando um gole dele cai (quem bate no lago chega 2,2 s depois). A tocha da escada soa sozinha (o fogo é do motor)
    ambience: {
      size: 1,
      quiet: true, // (respiro: menos música)
      wind: (_x, z, f) => 0.04 + (f > 0.5 ? 0 : 0.22 * SM(z, -3.6, -0.6)),
      fontes: [
        { som: 'sopro', x: X0, y: 1.6, z: 0, ate: [X1, 1.6, 0], r: 5.5 },
        { som: 'bica', x: FIO.x, y: 0, z: Z0, ate: [fioX(BORDA), 0, 0], r: 6.5, v: 0.8, lp: 3000, tom: 1.12 },
        queda,
      ],
      raros: [{ som: 'c5gole', cada: [7, 13], x: fioX(BORDA), y: 0, z: 0.1, r: 17, quando: () => performance.now() - sinoEm > 11000 }],
    },
    surfaceAt: () => 'stone',
    interactables: [],
    rects: () => [...rects, ...kit.rects, ...door.rects(true), ...entrance.rects()],
    clampDie(p, vel, e, R) {
      if (noVazio(p.z)) {
        // (caiu da borda: o abismo decide, nas coordenadas dele)
        tmp.set(p.x, p.y + DO_ABISMO.y, p.z + DO_ABISMO.z);
        dadoNoAbismo(tmp, vel, e, R);
        p.set(tmp.x, tmp.y - DO_ABISMO.y, tmp.z - DO_ABISMO.z);
        ouveDado(p, vel.y);
        return;
      }
      const bb = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y < -0.4) return bb('z', Z1 + R, 1); // (já lá embaixo: não volta por dentro da parede)
      if (p.y > H - R) bb('y', H - R, -1);
      if (p.x < X0 + R) bb('x', X0 + R, 1);
      else if (p.x > X1 - R) bb('x', X1 - R, -1);
      if (p.z < Z0 + R) bb('z', Z0 + R, 1);
    },
    groundY,
    dieFloor: (x, z) => (noVazio(z) ? fundoY(x, z + DO_ABISMO.z) - DO_ABISMO.y : groundY(x, z)),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      andaLuz5(U, kit, t);
      door.setOpen(1);
      naBeira(dt);
      if (ctx.here()) ouveQueda();
    },
    reset() {},
    isSolved: () => true, // (respiro: nada a resolver)
    skip() {},
    dispose() {},
  };
}
