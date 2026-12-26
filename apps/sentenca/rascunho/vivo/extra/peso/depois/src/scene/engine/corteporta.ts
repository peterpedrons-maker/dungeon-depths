// O QUE A PORTA NÃO DEIXA VER NÃO SE DESENHA (docs/cap6/peso.md). O motor já só desenha a sala vizinha quando a passagem até ela está no quadro (§106); mas aí desenhava-a
// inteira, e por uma porta de 1,9 m vê-se um cone estreito dela. Aqui, de cada malha da vizinha pergunta-se se a caixa dela toca o cone que sai do olho e passa pelas bocas da
// passagem (a porta de uma, a entrada da outra). A que não toca não é desenhada NESTE quadro: a camada dela apaga-se enquanto o three escolhe o que desenhar e volta logo a
// seguir, antes dos mapas de sombra e dos reflexos. Nada na sala muda (nem `visible`, nem a sombra), e o que se mexe é medido onde está em cada quadro.
// Só as salas dos capítulos 5 em diante; as passagens sem bocas (uma janela, um poço, `views`) não cortam.
import * as THREE from 'three';
import { DH, DW } from '../kit';
import type { Room } from '../types';

// uma boca, no mundo: o meio dela no chão e o sentido de quem a atravessa (da sala `a` para a `b` da passagem)
export interface Boca { x: number; y: number; z: number; dx: number; dz: number }
export interface Passagem { a: number; b: number; box: THREE.Box3; quando?: () => boolean; bocas?: Boca[] }

const F = 0.15; // a folga à volta da boca (m)
const GRAO = 0.8; // e a mais do que não tem tamanho certo: grãos, faíscas, halos
type Peca = THREE.Mesh | THREE.Points | THREE.Sprite;
interface Ficha { o: Peca; g: THREE.BufferGeometry; c: THREE.Vector3; e: THREE.Vector3; v: number; solta: boolean }

export function cortaPelasPortas(cx: { readonly rooms: Room[]; readonly portals: Passagem[]; readonly curRoom: number; readonly activeRooms: Set<number>; readonly culledRooms: Set<number>; readonly renderer: THREE.WebGLRenderer; readonly pos: THREE.Vector3; readonly mode: string }) {
  const estado: { on: boolean; cortadas: number; quais?: Peca[] } = { on: true, cortadas: 0 }; // (`quais`: só nos testes, a lista do último quadro)
  const fichas = new Map<number, { g: THREE.Object3D; l: Ficha[]; q: number }>();
  const caixa = new THREE.Box3();
  const ficha = (o: Peca): Ficha => {
    const g = o.geometry;
    const pos = g?.attributes.position as THREE.BufferAttribute | undefined;
    const f: Ficha = { o, g, c: new THREE.Vector3(), e: new THREE.Vector3(), v: pos?.version ?? 0, solta: false };
    // (o que o shader leva para longe do lugar, os corpos com ossos e as peças repetidas que mudam de lugar ficam sempre)
    if ((!o.frustumCulled && !(o as THREE.Points).isPoints) || (o as unknown as THREE.SkinnedMesh).isSkinnedMesh || (o as unknown as THREE.InstancedMesh).isInstancedMesh || !pos || !pos.count) {
      f.solta = true;
      return f;
    }
    if ((o as THREE.Points).isPoints && !o.frustumCulled) f.solta = true;
    else if ((o as THREE.Sprite).isSprite) f.e.setScalar(0.75);
    else {
      caixa.setFromBufferAttribute(pos);
      caixa.getCenter(f.c);
      caixa.getSize(f.e).multiplyScalar(0.5);
    }
    return f;
  };
  let quadro = 0;
  const daSala = (i: number) => {
    const g = cx.rooms[i].group;
    let l = fichas.get(i);
    // (a lista refaz-se de vez em quando: uma peça nova na sala até lá é desenhada sempre)
    if (!l || l.g !== g || quadro - l.q > 240) {
      const velhas = new Map((l?.g === g ? l.l : []).map((f) => [f.o, f]));
      const n: Ficha[] = [];
      g.traverse((o) => {
        const p = o as Peca;
        if (!(p as THREE.Mesh).isMesh && !(p as THREE.Points).isPoints && !(p as THREE.Sprite).isSprite) return;
        const v = velhas.get(p);
        n.push(v && v.g === p.geometry ? v : ficha(p));
      });
      fichas.set(i, (l = { g, l: n, q: quadro }));
    }
    return l.l;
  };
  // os planos do cone: quatro por boca, todos pelo olho, com a normal para dentro; e o plano da própria boca (só se corta o que está inteiro para lá dela)
  const olho = new THREE.Vector3();
  const p0 = new THREE.Vector3();
  interface Cone { nx: number; nz: number; d: number; lados: THREE.Vector3[] }
  const cone = (b: Boca, s: 1 | -1): Cone | null => {
    const [dx, dz] = [b.dx * s, b.dz * s];
    const falta = (b.x - olho.x) * dx + (b.z - olho.z) * dz;
    if (falta < 0.6) return null; // (já na boca, ou para lá dela)
    const canto = (l: number, y: number, v: THREE.Vector3) => v.set(b.x - dz * l - olho.x, b.y + y - olho.y, b.z + dx * l - olho.z);
    const c = [canto(-DW - F, -F, new THREE.Vector3()), canto(DW + F, -F, new THREE.Vector3()), canto(DW + F, DH + DW + F, new THREE.Vector3()), canto(-DW - F, DH + DW + F, new THREE.Vector3())];
    canto(0, 1.3, p0);
    const lados = c.map((q, i) => {
      const n = new THREE.Vector3().crossVectors(q, c[(i + 1) % 4]).normalize();
      return n.dot(p0) < 0 ? n.negate() : n;
    });
    return { nx: dx, nz: dz, d: b.x * dx + b.z * dz, lados };
  };
  const fora = (f: Ficha, cs: Cone[]) => {
    const m = f.o.matrixWorld.elements;
    const { c, e } = f;
    const [x, y, z] = [m[0] * c.x + m[4] * c.y + m[8] * c.z + m[12], m[1] * c.x + m[5] * c.y + m[9] * c.z + m[13], m[2] * c.x + m[6] * c.y + m[10] * c.z + m[14]];
    const extra = (f.o as THREE.Mesh).isMesh ? 0 : GRAO;
    const raio = (nx: number, ny: number, nz: number) => Math.abs(nx * m[0] + ny * m[1] + nz * m[2]) * e.x + Math.abs(nx * m[4] + ny * m[5] + nz * m[6]) * e.y + Math.abs(nx * m[8] + ny * m[9] + nz * m[10]) * e.z + extra;
    for (const k of cs) {
      if (k.nx * x + k.nz * z - k.d - raio(k.nx, 0, k.nz) < -0.05) continue; // (vem para cá da boca: pode ver-se sem ser por ela)
      for (const n of k.lados) if (n.x * (x - olho.x) + n.y * (y - olho.y) + n.z * (z - olho.z) + raio(n.x, n.y, n.z) < 0) return true;
    }
    return false;
  };
  const tirou: { o: Peca; m: number }[] = [];
  // logo antes de o mundo ser desenhado (com a câmera e o corte das vizinhas já no lugar)
  const antes = (camera: THREE.Camera) => {
    quadro++;
    estado.cortadas = 0;
    olho.setFromMatrixPosition(camera.matrixWorld);
    if (!estado.on || cx.mode !== 'play' || olho.distanceToSquared(cx.pos) > 1) return; // (numa cena com a câmera longe do corpo, nada se corta)
    const a = cx.curRoom;
    cx.activeRooms.forEach((i) => {
      if (i === a || cx.culledRooms.has(i) || Math.min(cx.rooms[i]?.chapter ?? 0, cx.rooms[a]?.chapter ?? 0) < 5) return;
      const cs: Cone[][] = [];
      for (const p of cx.portals) {
        if (!((p.a === a && p.b === i) || (p.b === a && p.a === i)) || (p.quando && !p.quando())) continue;
        const k = p.bocas?.map((b) => cone(b, p.a === a ? 1 : -1)).filter((v) => v !== null) ?? [];
        if (!k.length) return; // (uma passagem sem boca, ou já dentro dela: a sala inteira)
        cs.push(k);
      }
      if (!cs.length) return;
      for (const f of daSala(i)) {
        if (f.solta || !(f.o.layers.mask & 1)) continue;
        const pos = f.o.geometry.attributes.position as THREE.BufferAttribute | undefined;
        if (f.o.geometry !== f.g || pos?.version !== f.v) {
          f.solta = true; // (a malha refaz-se: a caixa dela já não vale)
          continue;
        }
        if (!cs.every((k) => fora(f, k))) continue;
        tirou.push({ o: f.o, m: f.o.layers.mask });
        f.o.layers.mask = 0;
      }
    });
    estado.cortadas = tirou.length;
    if (estado.quais) estado.quais = tirou.map((t) => t.o);
  };
  const volta = () => {
    for (const t of tirou) t.o.layers.mask = t.m;
    tirou.length = 0;
  };
  // (o three escolhe o que desenhar e, logo depois, chama os mapas de sombra: é aí que as camadas voltam)
  const mapas = cx.renderer.shadowMap as unknown as { render(luzes: THREE.Light[], cena: THREE.Scene, camera: THREE.Camera): void };
  const render = mapas.render;
  mapas.render = (luzes, cena, camera) => {
    volta();
    render.call(mapas, luzes, cena, camera);
  };
  return { antes, volta, estado };
}
