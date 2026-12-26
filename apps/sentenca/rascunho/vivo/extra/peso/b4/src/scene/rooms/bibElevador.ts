// O ELEVADOR DA CIDADE NA BIBLIOTECA (§271; docs/cap4/planta.md §2, o cruzamento E; só com o capítulo 4): uma porta na parede oeste do Átrio, no
// fundo, embaixo da passarela, FECHADA até o jogador chegar por ela (o marco `elevador`); atrás, 5,5 m de corredor de serviço e a boca do poço. A
// cabine de verdade é do motor (engine/viagem.ts, `Room.cabines`); aqui, sem ela, fica a grade fechada na frente do escuro.
import * as THREE from 'three';
import { ARCH_TOP, buildDoor, doorFrame, DW, type Kit } from '../kit';
import { T } from '../../i18n';
import type { Box, Ctx, Interactable, Rect, Room } from '../types';
import { corredorServico } from './bibMuseuArte';

export const BIB_ELE_Z = -24.55; // (35,5 no mundo: ELEV da planta)
const L = 1.2; // a meia largura do corredor
const HC = 2.75;
const X_POCO = -11.75; // a boca do poço

export function bibElevador(kit: Kit, ctx: Ctx, o: { AX: number; Z0: number; Z1: number; H: number; WT: number; T: number; wallMat: THREE.Material; boxes: Box[] }) {
  const { AX, WT } = o;
  const z = BIB_ELE_Z;
  const x1 = -AX - WT;
  const V = (x: number, y: number, zz: number) => new THREE.Vector3(x, y, zz);
  // a porta de sempre, fechada: a parede do trecho do fundo é a dela
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: o.H, lamps: 1, connected: true, wallMat: o.wallMat, uvScale: o.T, thick: WT, frame: doorFrame('L', z, -AX, AX, o.Z0, o.Z1) });
  let k = 0;
  // o corredor: o tijolo do Átrio, o chão de laje, e no fim a boca do poço numa moldura de pedra lavrada
  const len = x1 - X_POCO;
  const cx = (x1 + X_POCO) / 2;
  for (const s of [-1, 1]) {
    kit.box(len, HC, 0.3, o.wallMat, cx, HC / 2, z + s * (L + 0.15));
    o.boxes.push({ min: V(X_POCO, 0, s < 0 ? z - L - 0.3 : z + L), max: V(x1, HC, s < 0 ? z - L : z + L + 0.3) });
    kit.box(0.24, 2.5, 0.16, kit.slab, X_POCO + 0.12, 1.25, z + s * (L - 0.02), false);
  }
  kit.box(len, 0.2, 2 * L + 0.6, kit.slab, cx, -0.1, z, false);
  kit.box(len, 0.2, 2 * L + 0.6, kit.slab, cx, HC + 0.1, z, false);
  kit.box(0.24, HC - 2.5, 2 * L, kit.slab, X_POCO + 0.12, 2.5 + (HC - 2.5) / 2, z, false);
  o.boxes.push({ min: V(X_POCO - 0.3, 0, z - L), max: V(X_POCO, HC, z + L) }, { min: V(X_POCO, HC, z - L), max: V(x1, HC + 0.2, z + L) });
  // (o dado: a verga da boca do poço, e os dois cantos de pedra por cima do arco da porta, em degrau por dentro da curva)
  o.boxes.push({ min: V(X_POCO, 2.5, z - L), max: V(X_POCO + 0.24, HC, z + L) });
  for (const s of [-1, 1])
    for (const [a, y] of [[0.5, 2.5], [0.6, 2.42], [0.7, 2.32], [0.8, 2.18]]) o.boxes.push({ min: V(x1 - 0.09, y, s < 0 ? z - DW : z + a), max: V(-AX, ARCH_TOP, s < 0 ? z - a : z + DW) });
  // o escoramento, o lampião (a luz do corredor é a dele), o caixote e os sacos: bibMuseuArte.ts
  const cargaR: Rect[] = [];
  const arte = corredorServico(kit, { x0: X_POCO + 0.24, x1, z, L, HC, boxes: o.boxes, rects: cargaR });
  const luz = kit.light(arte.luz.x, arte.luz.y, arte.luz.z, 0xffa850, 0);
  luz.range = 5;
  // sem a cabine: o escuro do poço e a grade
  const vazio = new THREE.Group();
  vazio.userData.merge = false;
  const preto = new THREE.Mesh(new THREE.PlaneGeometry(2 * L, HC), new THREE.MeshBasicMaterial({ color: 0x050404 }));
  preto.position.set(X_POCO - 0.2, HC / 2, z);
  preto.rotation.y = Math.PI / 2;
  const ferro = new THREE.MeshLambertMaterial({ color: 0x3c3a40 });
  vazio.add(preto);
  for (let u = -L + 0.12; u < L; u += 0.17) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.5, 0.04), ferro);
    b.position.set(X_POCO - 0.05, 1.25, z + u);
    vazio.add(b);
  }
  vazio.traverse((m) => ((m.userData.noCollide = true), (m.userData.noPlan = true), (m.userData.merge = false)));
  kit.group.add(vazio);

  const aberta = () => ctx.flag('elevador');
  const cabine: NonNullable<Room['cabines']>[number] = {
    x: X_POCO - 1.75,
    z,
    y: 0,
    dx: 1,
    dz: 0,
    alvo: 'Os Que Ficaram', // i18n-ok (a chave da sala)
    sobe: false,
    pronta: aberta,
    parada: (on) => {
      vazio.visible = !on;
    },
  };
  const interactable: Interactable = {
    pos: V(X_POCO + 0.5, 1.2, z),
    r: 1.6,
    label: T('Entrar na cabine', 'Step into the cage', 'Entrar en la cabina'),
    enabled: () => aberta() && k > 0.9 && ctx.aim().d.x < -0.3,
    use: () => void ctx.viaja?.(),
  };
  return {
    cabine,
    interactable,
    // no mapa e para o motor: o corredor e o poço
    mapa: [[X_POCO, z - L, -AX, z + L], [X_POCO - 3.5, z - 1.75, X_POCO, z + 1.75]] as Rect[],
    rects: (): Rect[] => [...door.rects(k > 0.85), [X_POCO - 3.5, z - 1.75, X_POCO, z + 1.75], [X_POCO, z - L - 0.4, x1, z - L], [X_POCO, z + L, x1, z + L + 0.4], ...cargaR],
    // (o dado passa pela porta aberta)
    vao: (p: THREE.Vector3, R: number) => k > 0.85 && p.x < 0 && Math.abs(p.z - z) < DW - R && p.y < ARCH_TOP - R,
    update(dt: number) {
      const quer = aberta() ? 1 : 0;
      if (k !== quer) {
        k = quer; // (abre enquanto ele ainda está no poço: chega com a porta já aberta)
        door.setOpen(k);
      }
      luz.intensity = k * 7;
      arte.update(k, dt);
    },
  };
}
