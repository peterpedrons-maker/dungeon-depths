// CAPÍTULO 7 · SALA 3 · A PAREDE LISA, a arte (docs/cap7/arte.md). A pedra lisa do capítulo, sem quina a mais nem sinal nenhum: um chão, dois muros altos, e ao fundo a parede em que se escreve,
// que acaba à altura de 2,1 m numa mureta, ao alcance do braço dela. Atrás dela está ela, debruçada, com o giz na mão parado. A única luz vem das costas de quem entra (o Poço, a 40 m): a sombra dele cai na pedra em que ele
// vai escrever, e a dela na parede de trás, mais alta. As medidas e o enquadramento são os do plano dos finais (finais/lugares.ts, `lugarParede`), que começa aqui.
import * as THREE from 'three';
import type { Kit } from '../kit';
import { adoptLayers } from '../models';
import { worldUV } from '../fundo';
import { pathTexture, smoothTexture } from './cap7estilo';
import { BEIRAL, CINTURA, elaNaMureta, RECUO } from './maoDela';
import type { Ctx } from '../types';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const pedraParede7 = () => new THREE.MeshLambertMaterial({ map: smoothTexture(711, 176) });
export { BEIRAL, CINTURA, RECUO }; // (as do corpo dela: maoDela.ts)
export const GROSSO = 0.1; // (m) o beiral, do alto à parte de baixo: fino, para não tocar a moldura da casa

export const MURO = 0.17; // (m) a espessura da mureta: ela chega-se à frente até à pedra

export interface LugarParede7 {
  x0: number;
  x1: number;
  z0: number; // a face da parede
  z1: number; // a entrada
  h: number;
  mureta: number;
  M: THREE.Material;
}

// ══ AS PEÇAS QUE A SALA E AS CENAS DOS FINAIS TÊM IGUAIS ══ (finais/lugares.ts, `lugarParede`: o corte de uma para a outra não se nota)
export function beiralParede7(kit: Kit, { x0, x1, z0, Y, M }: { x0: number; x1: number; z0: number; Y: number; M: THREE.Material }) {
  const cx = (a: [number, number, number], b: [number, number, number]) => {
    const g = new THREE.BoxGeometry(b[0] - a[0], b[1] - a[1], b[2] - a[2]).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    worldUV(g, 3);
    const me = new THREE.Mesh(g, M);
    me.castShadow = me.receiveShadow = true;
    me.userData.noCollide = me.userData.noPlan = true;
    kit.add(me);
  };
  // o beiral, num degrau só, e a sombra que ele faz na parede
  cx([x0, Y - GROSSO, z0 - MURO - 0.02], [x1, Y, z0 + BEIRAL]);
  cx([x0, Y - 0.14, z0 - 0.1], [x1, Y - GROSSO, z0 - 0.002]); // (fecha a junta com a parede das cenas, que acaba um pouco mais abaixo)
  const veu = (w: number, h: number, cor: number, forca: number, soma: boolean, alfa: (u: number, v: number) => number) => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 32;
    const g = c.getContext('2d')!;
    const im = g.createImageData(64, 32);
    for (let y = 0; y < 32; y++) for (let x = 0; x < 64; x++) im.data.set([255, 255, 255, Math.round(255 * Math.max(0, Math.min(1, alfa((x + 0.5) / 32 - 1, (y + 0.5) / 32))))], (y * 64 + x) * 4);
    g.putImageData(im, 0, 0);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: cor, transparent: true, opacity: forca, depthWrite: false, blending: soma ? THREE.AdditiveBlending : THREE.NormalBlending, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
    m.userData.noCollide = m.userData.noPlan = m.userData.noShadow = true;
    kit.group.add(m);
    return m;
  };
  // (`v` = 0 em cima) a sombra debaixo do beiral
  veu(x1 - x0, 0.6, 0x000000, 0.62, false, (_u, v) => Math.pow(1 - v, 1.7)).position.set(0, Y - GROSSO - 0.3, z0 + 0.0215);
  // o chão liso devolve a parede: um reflexo largo e baço ao pé dela, que morre para cá e para os lados
  {
    const m = veu(8.5, 3.4, 0xb8bcc8, 0.17, true, (u, v) => Math.pow(1 - u * u, 2) * Math.pow(1 - v, 1.4) * Math.min(1, v * 9));
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = 0;
    m.position.set(0.3, 0.008, z0 + 1.72);
  }
}
// o chão gasto dos pés de todos os que pararam no mesmo sítio, antes de escrever
export function chaoGasto7(kit: Kit, z0: number, z1: number) {
  const Z = z1 - z0;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, Z - 0.7).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: pathTexture(), color: 0x9a9aa0, transparent: true, opacity: 0.16, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
  m.position.set(0.1, 0.006, (z0 + z1) / 2 + 0.35);
  m.userData.noCollide = m.userData.noPlan = m.userData.noShadow = true;
  kit.group.add(m);
}
// uma luz mais fraca, de cima, que desce pela pedra e morre para os lados: a parede é o que há de mais claro na sala, com a frase no meio
export function luzAlta7(kit: Kit, z0: number) {
  const alta = kit.light(0.3, 4.9, z0 + 1.7, 0xeceef4, 14);
  alta.range = 6.5;
  alta.shadow = false;
  return alta;
}

export function arteParede7(kit: Kit, ctx: Ctx, L: LugarParede7) {
  const { x0, x1, z0, z1, h } = L;
  const Y = L.mureta;
  const PISO = Y - CINTURA; // o chão de lá de cima
  const FUNDO = z0 - 4.4;
  const M2 = new THREE.MeshLambertMaterial({ map: smoothTexture(713, 150), color: 0x6a6a72 }); // (atrás dela, mais escuro: a figura solta-se)
  const cx = (a: [number, number, number], b: [number, number, number], m: THREE.Material, colide = false) => {
    const g = new THREE.BoxGeometry(b[0] - a[0], b[1] - a[1], b[2] - a[2]).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    worldUV(g, 3);
    const me = new THREE.Mesh(g, m);
    me.castShadow = me.receiveShadow = true;
    if (!colide) me.userData.noCollide = me.userData.noPlan = true;
    kit.add(me);
    return me;
  };
  // ══ A PAREDE, A MURETA E O LUGAR DELA ══ (em que ninguém chega: as caixas da parede vão até ao teto)
  cx([x0, 0, z0 - MURO], [x1, Y - 0.06, z0], L.M);
  beiralParede7(kit, { x0, x1, z0, Y, M: L.M });
  cx([x0, PISO - 0.3, FUNDO], [x1, PISO, z0 - MURO], M2);
  cx([x0, PISO, FUNDO - 0.4], [x1, h, FUNDO], M2);
  for (const s of [-1, 1]) cx([s < 0 ? x0 - 0.4 : x1, PISO - 0.3, FUNDO - 0.4], [s < 0 ? x0 : x1 + 0.4, h, z0], M2);
  cx([x0 - 0.4, h, FUNDO - 0.4], [x1 + 0.4, h + 0.3, z0], M2);

  chaoGasto7(kit, z0, z1);

  // ══ A LUZ ══ do Poço, pelas costas: entra por cima da porta (a luz de verdade está a 26 m da entrada; esta fica à entrada, para a sombra de quem escreve ter o tamanho dele)
  const luz = kit.light(0.9, 3.2, z1 + 0.2, 0xf4f2ea, 170);
  luz.range = 24;
  luz.sombraDe = 1.2;
  luz.shadow = true;

  luzAlta7(kit, z0);

  // ══ ELA ══ o corpo de sempre, com a chave: o que ela faz na mureta está em maoDela.ts
  let pe = false;
  const ela = elaNaMureta(kit.group, { z: z0 + 0.02, topo: Y, x: 0.15, x0, x1, pisa: (p) => ctx.sfx('lugar4', (pe = !pe) ? 'c7corre_l' : 'c7corre_r', p, 1), debruca: (p) => ctx.sfx('lugar4', 'c7debruca', p, 1) });
  void ela.rig.ready.then((ok) => ok && adoptLayers(kit.group, ela.rig.group));
  const olho = V();

  let t = 0;
  let sombraT = 0;
  let passo = 0;
  const andou = V(0, -9, 0);
  if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__arte7 = { ela, luz, estado: () => ({ t, mao: ela.estado() }) };
  return {
    luz,
    mao: ela.cena,
    gizComEla: () => ela.temGiz(),
    ela: ela.rig,
    update(dt: number) {
      const aqui = ctx.here();
      ela.mostra(true);
      if (!aqui && t > 0) return;
      t += dt;
      // (a luz fica longe da parede: a sala é que avisa quando a sombra dele, ou a dela, se mexeu)
      sombraT -= dt;
      if (sombraT <= 0 && (ela.mexe() || andou.distanceToSquared(ctx.player.pos) > 1e-4 || (passo = (passo + 1) % 10) === 0)) {
        andou.copy(ctx.player.pos);
        luz.mexe = true;
      }
      if (sombraT <= 0) sombraT = 0.1;
      const p = ctx.player.pos;
      ela.move(Math.max(1e-4, dt), t + 40, olho.set(p.x, p.y + 1.5, p.z));
    },
  };
}

// ══ A CASA VAZIA ══ a mesma pedra lisa, só um rebaixo fino: o quadrado riscado, com a beira de cima em sombra e a de baixo na luz, e as nove covinhas
let matCasa: THREE.MeshLambertMaterial | null = null;
export function pedraDaCasa(f: number, s: number) {
  if (matCasa) return matCasa;
  const N = 80;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  const im = g.createImageData(N, N);
  let k = 7177;
  const rnd = () => ((k = (k * 16807) % 2147483647) & 0xffff) / 0x10000;
  const tom = (x: number, y: number, v: number) => {
    const o = (y * N + x) * 4;
    im.data[o] = im.data[o + 1] = v;
    im.data[o + 2] = Math.min(255, v * 1.02);
    im.data[o + 3] = 255;
  };
  const px = (m: number) => Math.round(N / 2 + (m / (f + 0.03)) * (N / 2));
  const [a, b] = [px(-f), px(f)];
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      let v = 176 * (0.97 + rnd() * 0.05);
      const dentro = x > a && x < b && y > a && y < b;
      if (dentro) v *= 0.985;
      if ((y === a || x === a) && x >= a && x <= b && y >= a && y <= b) v *= 0.5;
      else if ((y === b || x === b) && x >= a && x <= b && y >= a && y <= b) v *= 1.1;
      else if (dentro && (y <= a + 2 || x <= a + 1)) v *= 0.8;
      tom(x, y, v);
    }
  for (let i = 0; i < 9; i++) {
    const [mx, my] = [px(((i % 3) - 1) * s), px((Math.floor(i / 3) - 1) * s)];
    for (let y = -2; y <= 2; y++)
      for (let x = -2; x <= 2; x++) if (Math.abs(x) + Math.abs(y) < 4) tom(mx + x, my + y, y >= 2 ? 196 : y < 0 ? 66 : 92);
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return (matCasa = new THREE.MeshLambertMaterial({ map: t }));
}

// ══ UM MONTINHO DE PÓ DE GIZ ══ o que caiu da parede da outra vez: um monte baixo e torto, encostado à pedra, o pó espalhado em volta e uns grãos que rolaram
export function monteDePo(seed: number) {
  let k = 911 + seed * 77;
  const rnd = () => ((k = (k * 16807) % 2147483647) & 0xffff) / 0x10000;
  const g = new THREE.Group();
  const GIZ = new THREE.MeshLambertMaterial({ color: 0xe9edf4, emissive: 0x8c919c });
  const R = 0.21;
  const A = 11;
  const n = 5;
  const p: number[] = [0, 0.15, 0];
  const ix: number[] = [];
  const fase = rnd() * 6;
  for (let j = 1; j <= n; j++)
    for (let i = 0; i < A; i++) {
      const an = (i / A) * Math.PI * 2;
      const r = (j / n) * R * (1 + 0.16 * Math.sin(an * 2 + fase) + 0.12 * (rnd() - 0.5));
      const h = 0.15 * Math.pow(1 - j / n, 1.25) * (0.9 + 0.2 * rnd());
      p.push(Math.cos(an) * r * 1.15, j === n ? 0 : h, Math.sin(an) * r * 0.9);
    }
  for (let i = 0; i < A; i++) ix.push(0, 1 + ((i + 1) % A), 1 + i);
  for (let j = 0; j < n - 1; j++)
    for (let i = 0; i < A; i++) {
      const [a, b, c, d] = [1 + j * A + i, 1 + j * A + ((i + 1) % A), 1 + (j + 1) * A + i, 1 + (j + 1) * A + ((i + 1) % A)];
      ix.push(a, b, c, b, d, c);
    }
  let geo: THREE.BufferGeometry = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  geo.setIndex(ix);
  geo = geo.toNonIndexed();
  geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, GIZ));
  // os grãos soltos e uns cacos de giz, numa malha só
  const q: number[] = [];
  const grao = (x: number, z: number, s: number, l = s) => {
    const b = new THREE.BoxGeometry(l, s, s).rotateY(rnd() * 3).translate(x, s / 2, z).toNonIndexed();
    q.push(...(b.attributes.position.array as Float32Array));
  };
  for (let i = 0; i < 15; i++) {
    const an = rnd() * 6.28;
    const r = R * (0.95 + rnd() * 0.85);
    grao(Math.cos(an) * r * 1.2, Math.abs(Math.sin(an)) * r * (rnd() < 0.75 ? 1 : -0.6), 0.012 + rnd() * 0.014);
  }
  for (let i = 0; i < 2; i++) grao((rnd() - 0.5) * 0.5, 0.1 + rnd() * 0.16, 0.026, 0.05 + rnd() * 0.03);
  const gg = new THREE.BufferGeometry();
  gg.setAttribute('position', new THREE.Float32BufferAttribute(q, 3));
  gg.computeVertexNormals();
  g.add(new THREE.Mesh(gg, GIZ));
  // o pó no chão, em volta
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const x2 = c.getContext('2d')!;
  for (let y = 0; y < 32; y++)
    for (let x = 0; x < 32; x++) {
      const d = Math.hypot(x - 15.5, y - 15.5) / 16;
      if (rnd() > (1 - d) * 1.5) continue;
      x2.fillStyle = `rgba(226,230,238,${(0.9 * Math.min(1, (1 - d) * 1.6)).toFixed(2)})`;
      x2.fillRect(x, y, 1, 1);
    }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  const po = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.72).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
  po.position.set(0, 0.008, 0.1);
  g.add(po);
  for (const m of g.children) m.userData.noCollide = m.userData.noPlan = m.userData.noShadow = true;
  return g;
}
