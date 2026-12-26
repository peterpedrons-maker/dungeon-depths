// CAPÍTULO 7 · SALA 3 · A PAREDE LISA, a arte (docs/cap7/arte.md). A pedra lisa do capítulo, sem quina a mais nem sinal nenhum: um chão, dois muros altos, e ao fundo a parede em que se escreve,
// que acaba à altura de 3,1 m numa mureta. Atrás dela está ela, debruçada, com o giz na mão parado. A única luz vem das costas de quem entra (o Poço, a 40 m): a sombra dele cai na pedra em que ele
// vai escrever, e a dela na parede de trás, mais alta. As medidas e o enquadramento são os do plano dos finais (finais/lugares.ts, `lugarParede`), que começa aqui.
import * as THREE from 'three';
import type { Kit } from '../kit';
import { adoptLayers } from '../models';
import { worldUV } from '../fundo';
import { makeScribeRig } from '../scribeRig';
import { fazGiz } from '../finais/base';
import { pathTexture, smoothTexture } from './cap7estilo';
import { maoDela } from './maoDela';
import type { Ctx } from '../types';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const pedraParede7 = () => new THREE.MeshLambertMaterial({ map: smoothTexture(711, 176) });
const PASSO = { corre: 3.4, anda: 0.7 }; // (m/s) ela, ao longo da mureta

export interface LugarParede7 {
  x0: number;
  x1: number;
  z0: number; // a face da parede
  z1: number; // a entrada
  h: number;
  mureta: number;
  M: THREE.Material;
}

export function arteParede7(kit: Kit, ctx: Ctx, L: LugarParede7) {
  const { x0, x1, z0, z1, h } = L;
  const Y = L.mureta;
  const PISO = Y - 0.8; // o chão de lá de cima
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
  cx([x0, 0, z0 - 0.43], [x1, Y - 0.1, z0], L.M);
  cx([x0, Y - 0.1, z0 - 0.47], [x1, Y, z0 + 0.05], L.M);
  cx([x0, PISO - 0.3, FUNDO], [x1, PISO, z0 - 0.43], M2);
  cx([x0, PISO, FUNDO - 0.4], [x1, h, FUNDO], M2);
  for (const s of [-1, 1]) cx([s < 0 ? x0 - 0.4 : x1, PISO - 0.3, FUNDO - 0.4], [s < 0 ? x0 : x1 + 0.4, h, z0], M2);
  cx([x0 - 0.4, h, FUNDO - 0.4], [x1 + 0.4, h + 0.3, z0], M2);

  // ══ O CHÃO GASTO ══ dos pés de todos os que pararam no mesmo sítio, antes de escrever
  {
    const Z = z1 - z0;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, Z - 0.7).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: pathTexture(), color: 0x9a9aa0, transparent: true, opacity: 0.16, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
    m.position.set(0.1, 0.006, (z0 + z1) / 2 + 0.35);
    m.userData.noCollide = m.userData.noPlan = m.userData.noShadow = true;
    kit.group.add(m);
  }

  // ══ A LUZ ══ do Poço, pelas costas: entra por cima da porta (a luz de verdade está a 26 m da entrada; esta fica à entrada, para a sombra de quem escreve ter o tamanho dele)
  const luz = kit.light(0.9, 3.2, z1 + 0.2, 0xf4f2ea, 170);
  luz.range = 24;
  luz.sombraDe = 1.2;
  luz.shadow = true;

  // ══ ELA ══ o corpo de sempre, com a chave
  const r = makeScribeRig({ fog: false });
  r.setKey?.(true);
  void r.ready.then((ok) => ok && adoptLayers(kit.group, r.group));
  const CASA_X = 0.15;
  r.group.position.set(CASA_X, PISO, z0 - 0.62);
  kit.group.add(r.group);
  const giz = fazGiz();
  giz.userData.noCollide = giz.userData.noPlan = true;
  kit.group.add(giz);
  let chama: number | null = null;
  let braco = 0; // 0 = olha para ele; 1 = debruçada, com o braço pela frente da parede
  const q = V();
  // o pulso dela, quando se debruça (nas coordenadas do corpo): por cima do beiral e já do lado de cá
  const pulso = V(-0.16, 0.5, 0.88);
  const mao = maoDela(kit.group, {
    z: z0 + 0.02,
    topo: Y,
    manga: (out) => {
      r.hand.updateWorldMatrix(true, false);
      kit.group.worldToLocal(r.hand.getWorldPosition(out));
      out.y += 0.04;
      out.z = Math.max(out.z, z0 + 0.2);
      return out;
    },
    chama: (x) => (chama = x),
  });

  let t = 0;
  let sombraT = 0;
  let passo = 0;
  const andou = V(0, -9, 0);
  if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__arte7 = { mao, r, luz, estado: () => ({ t, braco, chama, x: r.group.position.x, mao: mao.estado() }) };
  return {
    luz,
    mao,
    gizComEla: () => mao.temGiz(),
    ela: r,
    update(dt: number) {
      const aqui = ctx.here();
      r.group.visible = giz.visible = true;
      if (!aqui && t > 0) return;
      t += dt;
      // (a luz fica longe da parede: a sala é que avisa quando a sombra dele, ou a dela, se mexeu)
      sombraT -= dt;
      if (sombraT <= 0 && (mao.visivel() || andou.distanceToSquared(ctx.player.pos) > 1e-4 || (passo = (passo + 1) % 10) === 0)) {
        andou.copy(ctx.player.pos);
        luz.mexe = true;
      }
      if (sombraT <= 0) sombraT = 0.1;
      const P = r.group.position;
      // ela corre ao longo da mureta quando ele escreve a palavra; e volta devagar
      const quer = chama === null ? CASA_X : THREE.MathUtils.clamp(chama + 0.2, x0 + 0.5, x1 - 0.5);
      const falta = quer - P.x;
      const v = Math.sign(falta) * Math.min(chama === null ? PASSO.anda : PASSO.corre, Math.abs(falta) * 6);
      if (chama !== null || !mao.visivel()) P.x += v * dt;
      braco += ((chama !== null ? 1 : 0) - braco) * (1 - Math.exp(-dt * (chama !== null ? 9 : 2.4)));
      // ele, e não a casa vazia
      const p = ctx.player.pos;
      q.set(p.x - P.x, p.y + 1.5 - (P.y + 1.62), p.z - P.z);
      const yaw = THREE.MathUtils.clamp(Math.atan2(q.x, q.z), -0.9, 0.9);
      const baixo = THREE.MathUtils.clamp(-Math.atan2(q.y, Math.hypot(q.x, q.z)), 0.1, 1.15);
      r.group.rotation.y = 0.35 * yaw * (1 - braco);
      r.animate(Math.max(1e-4, dt), t + 40, {
        walk: Math.abs(v) > 0.25 && !mao.visivel() ? Math.abs(v) : 0,
        lean: 0.35 + 0.65 * braco,
        headYaw: 0.65 * yaw,
        headPitch: baixo * (1 - 0.1 * braco) - 0.2,
        rest: 1,
        ledgeY: 0.8,
        press: 0.16,
        hold: 1,
        holdAt: [THREE.MathUtils.lerp(-0.2, pulso.x, braco), THREE.MathUtils.lerp(0.98, pulso.y, braco), THREE.MathUtils.lerp(0.42, pulso.z, braco)],
        grip: 0.8,
      });
      // o giz, na mão direita, parado; quando ela desce o braço, é o dele que a mão segura
      giz.visible = braco < 0.25;
      r.hand.updateWorldMatrix(true, false);
      giz.position.copy(kit.group.worldToLocal(r.hand.getWorldPosition(q)));
      giz.position.x -= 0.02;
      giz.position.y += 0.05;
      giz.position.z += 0.07;
      giz.rotation.set(0.5, 0, 0.45);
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
