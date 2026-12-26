// O QUE A PORTA NÃO DEIXA VER NÃO SE DESENHA (docs/cap6/peso.md). O motor já só desenha a sala vizinha quando a passagem até ela está no quadro (§106); mas aí desenhava-a
// inteira, e por uma porta de 1,9 m vê-se um cone estreito dela. Aqui, de cada malha da vizinha pergunta-se se a caixa dela toca o cone que sai do olho e passa pelas bocas da
// passagem (a porta de uma, a entrada da outra). A que não toca não é desenhada NESTE quadro: a camada dela apaga-se enquanto o three escolhe o que desenhar e volta logo a
// seguir, antes dos mapas de sombra e dos reflexos. Nada na sala muda (nem `visible`, nem a sombra), e o que se mexe é medido onde está em cada quadro.
// Só para quem está nas salas dos capítulos 5 em diante, e nas que o pedem (`cortaVizinhas`); por uma passagem sem bocas (um poço) nada se corta.
import * as THREE from 'three';
import { DH, DW } from '../kit';
import type { Room } from '../types';

// uma boca, no mundo: o meio dela no chão, o sentido de quem a atravessa (da sala `a` para a `b` da passagem)
export interface Boca { x: number; y: number; z: number; dx: number; dz: number }
// (`janela`: uma abertura de `views`, e a boca é a caixa dela; `varanda`: a porta de uma sala cujo corredor de saída é aberto dos lados)
export interface Passagem { a: number; b: number; box: THREE.Box3; quando?: () => boolean; bocas?: Boca[]; janela?: boolean; varanda?: Boca }

const F = 0.25; // a folga à volta da boca (m)
const LADO = 0.6; // e a dos lados da porta: atrás da guarnição há vãos mais largos que ela
const GRAO = 0.8; // e a mais dos halos, que não têm tamanho certo
type Peca = THREE.Mesh | THREE.Points | THREE.Sprite;
interface Ficha { o: Peca; g: THREE.BufferGeometry; c: THREE.Vector3; e: THREE.Vector3; v: number; solta: boolean }

// o espelho da água (agua.ts) desenha o mundo outra vez: a mesma conta, da câmera dele (`agua`: a malha da água; `y`: a altura dela no mundo)
export const corteDoReflexo: { antes: (camera: THREE.Camera, agua: THREE.Object3D, y: number) => void; volta: () => void } = { antes: () => {}, volta: () => {} };

export function cortaPelasPortas(cx: { readonly rooms: Room[]; readonly portals: Passagem[]; readonly curRoom: number; readonly activeRooms: Set<number>; readonly culledRooms: Set<number>; readonly renderer: THREE.WebGLRenderer; readonly pos: THREE.Vector3; readonly mode: string }) {
  const estado: { on: boolean; cortadas: number; quais?: Peca[] } = { on: true, cortadas: 0 }; // (`quais`: só nos testes, a lista do último quadro)
  const fichas = new Map<number, { g: THREE.Object3D; l: Ficha[]; q: number }>();
  const caixa = new THREE.Box3();
  const ficha = (o: Peca): Ficha => {
    const g = o.geometry;
    const pos = g?.attributes.position as THREE.BufferAttribute | undefined;
    const f: Ficha = { o, g, c: new THREE.Vector3(), e: new THREE.Vector3(), v: pos?.version ?? 0, solta: false };
    // (os grãos, a névoa e o mais que o shader leva para longe do lugar, os corpos com ossos e as peças repetidas que mudam de lugar ficam sempre)
    if (!o.frustumCulled || (o as THREE.Points).isPoints || (o.material as THREE.ShaderMaterial).isShaderMaterial || (o as unknown as THREE.SkinnedMesh).isSkinnedMesh || (o as unknown as THREE.InstancedMesh).isInstancedMesh || !pos || !pos.count) {
      f.solta = true;
      return f;
    }
    if ((o as THREE.Sprite).isSprite) f.e.setScalar(0.75);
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
  let espelho: number | null = null; // (a altura da água, quando ela está na sala de lá: a vista passa a porta antes de dobrar, e a boca dobra-se com ela)
  const cone = (b: Boca, s: 1 | -1): Cone | null => {
    const [dx, dz] = [b.dx * s, b.dz * s];
    const falta = (b.x - olho.x) * dx + (b.z - olho.z) * dz;
    if (falta < 0.6) return null; // (já na boca, ou para lá dela)
    const canto = (l: number, y: number, v: THREE.Vector3) => v.set(b.x - dz * l - olho.x, (espelho === null ? b.y + y : 2 * espelho - b.y - y) - olho.y, b.z + dx * l - olho.z);
    const [w, h] = [DW + LADO, DH + DW + F];
    const c = [canto(-w, -F, new THREE.Vector3()), canto(w, -F, new THREE.Vector3()), canto(w, h, new THREE.Vector3()), canto(-w, h, new THREE.Vector3())];
    canto(0, 1.3, p0);
    const lados = c.map((q, i) => {
      const n = new THREE.Vector3().crossVectors(q, c[(i + 1) % 4]).normalize();
      return n.dot(p0) < 0 ? n.negate() : n;
    });
    return { nx: dx, nz: dz, d: b.x * dx + b.z * dz, lados };
  };
  // e o de uma janela: o cone que abraça a caixa inteira dela, à volta da linha do olho ao meio
  const coneDaCaixa = (b: THREE.Box3): Cone | null => {
    caixa.copy(b).expandByScalar(F);
    if (caixa.distanceToPoint(olho) < 0.6) return null;
    const eixo = caixa.getCenter(new THREE.Vector3()).sub(olho).normalize();
    const u = new THREE.Vector3().crossVectors(eixo, Math.abs(eixo.y) > 0.9 ? p0.set(1, 0, 0) : p0.set(0, 1, 0)).normalize();
    const v = new THREE.Vector3().crossVectors(u, eixo);
    const m = [Infinity, -Infinity, Infinity, -Infinity];
    for (let i = 0; i < 8; i++) {
      p0.set(i & 1 ? caixa.max.x : caixa.min.x, i & 2 ? caixa.max.y : caixa.min.y, i & 4 ? caixa.max.z : caixa.min.z).sub(olho);
      const w = p0.dot(eixo);
      if (w < 0.15) return null; // (perto demais, de lado: não há cone)
      const [a, c] = [p0.dot(u) / w, p0.dot(v) / w];
      m[0] = Math.min(m[0], a);
      m[1] = Math.max(m[1], a);
      m[2] = Math.min(m[2], c);
      m[3] = Math.max(m[3], c);
    }
    const lado = (e: THREE.Vector3, k: number, s: number) => e.clone().multiplyScalar(s).addScaledVector(eixo, -k * s).normalize();
    const x = Math.abs(eixo.x) > Math.abs(eixo.z);
    const s = Math.sign(x ? eixo.x : eixo.z) || 1;
    const face = x ? (s > 0 ? caixa.min.x : caixa.max.x) : s > 0 ? caixa.min.z : caixa.max.z; // (a face de cá da caixa)
    return { nx: x ? s : 0, nz: x ? 0 : s, d: face * s, lados: [lado(u, m[0], 1), lado(u, m[1], -1), lado(v, m[2], 1), lado(v, m[3], -1)] };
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
  let livre = false;
  const tirou: { o: Peca; m: number }[] = [];
  // logo antes de o mundo ser desenhado (com a câmera e o corte das vizinhas já no lugar)
  // (`agua`: a câmera é a do espelho dessa água, por baixo dela: a linha de vista é a mesma, dobrada na água)
  const antes = (camera: THREE.Camera, agua?: THREE.Object3D, y = 0) => {
    const reflexo = !!agua;
    espelho = null;
    if (!reflexo) quadro++;
    olho.setFromMatrixPosition(camera.matrixWorld);
    if (!reflexo) livre = estado.on && cx.mode === 'play' && olho.distanceToSquared(cx.pos) <= 1; // (numa cena com a câmera longe do corpo, nada se corta)
    if (estado.quais && !reflexo) estado.quais = [];
    if (!livre) return;
    const a = cx.curRoom;
    const naVaranda = cx.portals.some((p) => p.a === a && p.varanda && (olho.x - p.varanda.x) * p.varanda.dx + (olho.z - p.varanda.z) * p.varanda.dz > -0.6);
    const so = (cx.rooms[a]?.chapter ?? 0) < 5 ? (cx.rooms[a]?.cortaVizinhas ?? []) : null;
    if (so && !so.length) return;
    let dela = a; // (a sala da água do reflexo)
    if (agua) {
      let o: THREE.Object3D | null = agua;
      while (o && !cx.rooms.some((r) => r.group === o)) o = o.parent;
      dela = cx.rooms.findIndex((r) => r.group === o);
      if (dela !== a) espelho = y;
    }
    cx.activeRooms.forEach((i) => {
      if (i === a || cx.culledRooms.has(i) || (so && !so.some((n) => cx.rooms[i].name.endsWith(n)))) return;
      if (dela !== a && i !== dela) return; // (por duas portas e uma água: a sala inteira)
      const cs: Cone[][] = [];
      for (const p of cx.portals) {
        if (!((p.a === a && p.b === i) || (p.b === a && p.a === i)) || (p.quando && !p.quando())) continue;
        if (p.janela && dela !== a) return;
        if (naVaranda && (p.b === a || p.janela)) return; // (da varanda, a sala de trás e o abismo veem-se pelo ar)
        const k = (p.janela ? [coneDaCaixa(p.box)] : (p.bocas ?? []).map((b) => cone(b, p.a === a ? 1 : -1))).filter((v) => v !== null);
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
    if (estado.quais && !reflexo) estado.quais = tirou.map((t) => t.o);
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
  corteDoReflexo.antes = (camera, agua, y) => antes(camera, agua, y);
  corteDoReflexo.volta = volta;
  return { antes, volta, estado };
}
