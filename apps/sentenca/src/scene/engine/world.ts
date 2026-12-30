// O MUNDO: monta as salas e os corredores (buildWorld, pela planta: plan.ts), as gotas que se veem (DESIGN.md §100), o mapa do caderno
// (realWorld), em que sala está um ponto (roomAt) e quais salas ficam ativas, desenhadas ou escondidas (applyActive).
// Saiu do scene.ts (DESIGN.md §145); o estado do motor chega pelo contexto (cx).
import * as THREE from 'three';
import { makeInscription } from '../inscription';
import { ROOM_AUTOS } from '../../story/autos';
import { drip } from '../arch';
import { poca } from '../agua';
import { CORRIDOR, DW } from '../kit';
import { Place, QUARTER } from '../place';
import { vesteMateria } from '../materia';
import { poeVelas } from '../velas';
import { poePe } from '../pe';
import { setPatinaFloor } from '../patina';
import { fixCoplanar, type CoplanarStats } from '../coplanar';
import { buildConnector, corridorEnd, route, type Connector, type XZ } from '../connector';
import { CAP4, PLAN_ORIGIN, PLANTA_ON, PONTES, planPlace, nasLaminas, noAbismo, noCentro } from '../plan';
import { shortRoom, type MapLink, type MapRoom, type World } from '../../story/worldmap';
import { MAP_AREA } from '../../book/pages';
import type { Ctx, Room } from '../types';
import MAPA_METADES from '../mapa_metades.json';
import { diary } from '../../story/diary';
import { progress, type Flag } from '../../story/progress';

import { metadeDe, mundo, SALAS } from './constants';
import { marcaEstado0 } from './roomctx';
import type { Boca, Passagem } from './corteporta';
import { reparte } from '../fatias';
import { applyShadowFlags } from './shadowflags';

// (§275) uma metade do mundo para o mapa do caderno, em metros do mundo
interface MapaCru {
  salas: { k: string; n?: string; y: number[]; r: number[]; parts?: number[][]; holes?: number[][] }[];
  paths: { a: string; b: string; pts: XZ[]; y: number; se?: Parameters<typeof progress.has>[0] }[];
}

// o que o trecho usa do createScene (getters e setters lá no scene.ts)
export interface WorldCtx {
  readonly renderer: THREE.WebGLRenderer;
  readonly acordadas: { adormeceu(g: THREE.Object3D): void };
  readonly curRoom: number;
  readonly lutFor: (ch: number) => THREE.Data3DTexture;
  readonly makeCtx: (idx: number) => Ctx;
  readonly places: Place[];
  readonly rooms: Room[];
  readonly scene: THREE.Scene<THREE.Object3DEventMap>;
  readonly toL: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  readonly wtmp: THREE.Vector3;
}

// (DESIGN.md §211; `?coplanar=0` desliga, só para comparar nos testes)
const COPLANAR = new URLSearchParams(location.search).get('coplanar') !== '0';
export const copStats: CoplanarStats[] = [];
export function createWorld(cx: WorldCtx) {
  // a caixa de cada sala nas coordenadas DELA (para saber em que sala está um ponto: `roomAt`; e o mapa do caderno)
  const bounds: THREE.Box3[] = [];
  // AS GOTAS QUE SE VEEM (DESIGN.md §100): onde a sala diz que pinga (`ambience.drips`, que até aqui era só som), o motor acha o teto em cima
  // do ponto e põe a gota que cresce, cai e abre um anel numa pocinha. (Sem teto em cima, nada: é céu aberto.)
  const dripUpd: ((t: number) => void)[][] = [];
  const makeDrips = (room: Room) => {
    const out: ((t: number) => void)[] = [];
    const list = room.ambience?.drips;
    if (!list?.length) return out;
    room.group.updateMatrixWorld(true);
    const solid: THREE.Object3D[] = [];
    room.group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && !(Array.isArray(m.material) ? m.material[0] : m.material)?.transparent) solid.push(m);
    });
    const ray = new THREE.Raycaster();
    list.forEach((d, k) => {
      const fy = room.groundY(d.x, d.z, d.y);
      ray.set(new THREE.Vector3(d.x, fy + 0.5, d.z), new THREE.Vector3(0, 1, 0));
      ray.far = 16;
      const hit = ray.intersectObjects(solid, false)[0];
      if (!hit || hit.distance < 1.2) return;
      const pud = poca({ group: room.group }, () => room.emitters, d.x, fy + 0.012, d.z, 0.34);
      out.push(() => pud.update());
      out.push(drip(room.group, d.x, hit.point.y - 0.03, d.z, 2.3 + ((k * 0.7 + d.x * 0.13) % 1) * 1.6, fy));
    });
    return out;
  };
  const connectors: Connector[] = [];
  // AS PASSAGENS ENTRE SALAS VIZINHAS (DESIGN.md §106): a porta de saída de uma sala, o corredor e a entrada da seguinte, numa caixa. A sala
  // vizinha só se vê por ela; se a caixa está fora do campo de visão (ou além da névoa), a sala vizinha não é desenhada naquele quadro
  const portals: Passagem[] = [];
  // (§209) as ligações por alçapão (sem corredor): para o mapa
  const alcapoes: { a: number; b: number; pts: XZ[]; ya: number; yb: number; aberta?: () => boolean; se?: Flag }[] = [];
  // o corredor de ligação em que está um ponto (`y` = a altura dele: pés, ou o ponto da mira)
  const connectorAt = (p: THREE.Vector3, y = p.y): Connector | null => {
    for (const c of connectors) {
      if (y < c.y - 0.6 || y > c.y + 2.9) continue;
      for (const f of c.floors) if (p.x >= f[0] - 0.05 && p.x <= f[2] + 0.05 && p.z >= f[1] - 0.05 && p.z <= f[3] + 0.05) return c;
    }
    return null;
  };
  const bare = (n: string) => n.replace(/^Sala \d+ · /, '');
  const p0 = PLANTA_ON ? PLAN_ORIGIN : undefined;
  const ALTURA = new Map((MAPA_METADES as unknown as MapaCru[]).flatMap((m) => m.salas.map((r) => [r.k, r.y[0]] as [string, number])));
  // ── AS DUAS METADES (DESIGN.md §234): a sala da metade que não está montada é um FANTASMA (vazia, no mesmo índice) ──
  const ehFantasma = (r: Room | undefined) => !!r && (r as Room & { fantasma?: boolean }).fantasma === true;
  const LONGE = 1e9;
  const poeFantasma = (i: number) => {
    const r: Room & { fantasma: boolean } = {
      fantasma: true,
      name: '',
      subtitle: { pt: '', en: '', es: '' },
      group: new THREE.Group(),
      surfaces: [],
      emitters: [],
      doorZ: 0,
      entranceZ: 0,
      start: new THREE.Vector3(),
      startYaw: 0,
      fog: { color: '#000000', near: 1, far: 30 },
      ambient: { color: 0x000000, intensity: 0 },
      boxes: [],
      rects: () => [],
      clampDie: () => {},
      groundY: (_x, _z, feet) => feet ?? 0, // (o jogador parado numa viagem não cai)
      dieFloor: () => 0,
      update: () => {},
      holdsDie: () => false,
      reset: () => {},
      dispose: () => {},
    };
    cx.places[i] = new Place();
    cx.rooms[i] = r;
    dripUpd[i] = [];
    bounds[i] = new THREE.Box3(new THREE.Vector3(LONGE, LONGE, LONGE), new THREE.Vector3(LONGE + 1, LONGE + 1, LONGE + 1)); // (nenhum ponto do jogo cai nela: `roomAt`)
  };
  // OS TÍTULOS DOS AUTOS (HISTORIA.md, parte D; story/autos.ts): uma palavra a giz no alto da entrada de cada sala de puzzle, pelo lado de
  // dentro, em cima do arco. Vai para o caderno quando o jogador a lê, como toda escrita. Numa sala baixa demais (o teto logo acima do arco),
  // a palavra desce até onde couber; se não couber nada, a sala fica sem. O Poço não tem entrada: o dele fica no teto, ao lado do furo.
  const rc = new THREE.Raycaster();
  const up = new THREE.Vector3(0, 1, 0);
  const ceilAt = (room: Room, lx: number, ly: number, lz: number) => {
    room.group.updateMatrixWorld(true);
    rc.set(room.group.localToWorld(new THREE.Vector3(lx, ly, lz)), up);
    rc.far = 30;
    const meshes: THREE.Object3D[] = [];
    room.group.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && !(o as THREE.Mesh & { isSprite?: boolean }).isSprite && o.visible) meshes.push(o);
    });
    const hit = rc.intersectObjects(meshes, false)[0]; // (só malhas: sprites e pontos não são teto)
    return hit ? ly + hit.distance : Infinity;
  };
  // (A Placa e Os Quatro Pratos, cenógrafo 15/12: em cima do arco há a mancha de luz do lampião da entrada, que cobria o giz; o título vai para o lado)
  const AUTOS_SIDE: Record<string, number> = { 'A Lousa': 1.5, 'A Placa': 1.0, 'Os Quatro Pratos': 1.0 }; // metros para o lado, ao longo da parede da entrada

  const autosDa = (room: Room, i: number) => {
    const word = ROOM_AUTOS[bare(room.name)];
    if (!word || !room.inscriptions) return;
    if (room.inscriptions.some((x) => x.autos)) return; // (a sala já traz o título dela na parede: O Abismo, cap. 5)
    if (i === 0 || !(room.entry || room.entranceZ !== undefined)) {
      // no teto, ao lado do primeiro furo, virado para baixo (lido de pé, olhando para cima)
      const hole = room.skyHoles?.[0];
      if (!hole) return;
      const [hx, hz] = [hole[0], hole[1] - 1.9];
      const cy = ceilAt(room, hx, 1.6, hz);
      if (!Number.isFinite(cy)) return;
      const g = new THREE.Group();
      g.position.set(hx, cy - 0.015, hz);
      g.rotation.set(Math.PI / 2, 0, 0);
      room.group.add(g);
      const ins = makeInscription(g, { words: [word], x: 0, y: 0, z: 0, nx: 0, nz: 1, size: 0.34, age: 0.2, seed: 901, chalk: true }, []);
      ins.center.set(hx, cy, hz);
      ins.chalk = ins.autos = true;
      room.inscriptions.push(ins);
      return;
    }
    const e0 = entryOf(room);
    // (a Lousa tem o nicho alto do 4º braseiro bem em cima do arco: o título vai para o lado, para não ficar atrás dele)
    const side = AUTOS_SIDE[bare(room.name)] ?? 0;
    const en = { ...e0, x: e0.x + e0.dz * side, z: e0.z - e0.dx * side };
    const y0 = room.entranceY ?? 0;
    const cy = ceilAt(room, en.x + en.dx * 0.6, y0 + 2.2, en.z + en.dz * 0.6);
    // (o arco da entrada acaba em ~2,95 m; a palavra fica logo acima, do tamanho que couber até o teto, no máximo 0,5 m)
    const size = Math.min(0.5, cy - 0.06 - (y0 + 3.0));
    if (size < 0.22) return; // (sem lugar em cima do arco)
    const y = y0 + 3.0 + size / 2;
    const ins = makeInscription(room.group, { words: [word], x: en.x + en.dx * 0.025, y, z: en.z + en.dz * 0.025, nx: en.dx, nz: en.dz, size, age: 0.2, seed: 900 + i, chalk: true }, []);
    ins.chalk = ins.autos = true;
    room.inscriptions.push(ins);
  };
  // MONTAR UMA SALA no índice dela (o construtor, o lugar pela planta, as gotas, a caixa, as sombras, o título dos autos)
  const montaSala = (i: number) => {
    const build = SALAS[i];
    const pl = new Place();
    cx.places[i] = pl;
    if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__salaMontando = i; // (testes: de que sala é cada tocha movida)
    const room = build(cx.makeCtx(i));
    room.name = `Sala ${i + 1} · ${room.name.replace(/^Sala \d+ · /, '')}`; // numeração automática // i18n-ok (o nome da sala é o identificador dela; a tela traduz com roomTitle)
    dripUpd[i] = makeDrips(room);
    bounds[i] = footprint(room); // (a sala ainda está na origem, sem giro)
    // em fila: o corredor da porta de uma desemboca na entrada da próxima; salas que descem (fosso, banhos): a seguinte começa no nível
    // da porta de saída (também na planta: o andar de cada sala sai da anterior)
    if (i > 0 && !ehFantasma(cx.rooms[i - 1])) {
      const pv = cx.places[i - 1];
      pl.set(0, 0, pv.pos.y + (cx.rooms[i - 1].exitDy ?? 0) - (room.entranceY ?? 0), pv.pos.z + cx.rooms[i - 1].doorZ - CORRIDOR - room.entranceZ);
    }
    // (§317: montada antes da anterior, a altura do chão é a do mapa gravado: `tools/bake_mapa.mjs`)
    else if (i > 0) pl.set(0, 0, ALTURA.get(shortRoom(room.name)) ?? 0, 0);
    const e = planPlace(bare(room.name));
    // (§192: a planta do capítulo 3 também diz a ALTURA do chão, `y`: a sala fica nela mesmo que a anterior na fila ainda não exista)
    if (e && p0) pl.set(QUARTER[e.d] ?? 0, e.x - p0.x, e.y ?? pl.pos.y, e.z - p0.z); // (o Poço fica na origem: a abertura e a tela inicial contam com isso)
    else if (p0 && i > 0 && !ehFantasma(cx.rooms[i - 1])) {
      // FORA DA PLANTA (as salas do capítulo 2, até a planta dele existir: DESIGN.md §123): a sala segue reta a porta da anterior, com o mesmo
      // giro, a um corredor de distância (a porta da anterior, a direção dela, e a entrada desta no meio da parede da frente)
      const pv = cx.places[i - 1];
      const ex = exitOf(cx.rooms[i - 1]);
      const dW = pv.dirToWorld(new THREE.Vector3(ex.dx, 0, ex.dz));
      const q = (Math.round(Math.atan2(-dW.x, -dW.z) / (Math.PI / 2)) + 4) % 4; // (o giro em que o -z da sala nova aponta para fora da porta)
      const doorW = pv.toWorld(new THREE.Vector3(ex.x, 0, ex.z));
      const en = entryOf(room);
      const tmpP = new Place().set(q, 0, 0, 0);
      const enW = tmpP.toWorld(new THREE.Vector3(en.x, 0, en.z));
      pl.set(q, doorW.x + dW.x * CORRIDOR - enW.x, pl.pos.y, doorW.z + dW.z * CORRIDOR - enW.z);
    }
    pl.apply(room.group);
    setPatinaFloor(room.group, pl.pos.y); // (o pé das paredes ganha a faixa suja, DESIGN.md §188)
    vesteMateria(room.group); // (a madeira, o ferro e a pedra das peças de cor lisa, §266)
    if (COPLANAR) copStats[i] = fixCoplanar(room.group); // (as faces coplanares ganham dono: sem z-fighting, DESIGN.md §211)
    if (!room.group.userData.ownShadows) applyShadowFlags(room.group);
    poePe(room.group, bare(room.name), room.theme ?? 'crypt'); // (a terra e o cascalho no pé das paredes, §267; depois da conferência das faces: ela já tem dono)
    const vl = poeVelas(room.group, bare(room.name), room.emitters, [entryOf(room), exitOf(room)]); // (as velas nos cantos escuros, §268)
    if (vl) dripUpd[i].push(vl);
    reparte(room.group); // (as malhas grandes marcadas, em pedaços que o quadro pode deixar de fora: fatias.ts)
    cx.scene.add(room.group);
    cx.rooms[i] = room;
    mundo.versao++;
    marcaEstado0(i, room); // (L3, DESIGN.md §159) o estado do começo, para conferir o recomeçar depois de uma recusa
    cx.lutFor(room.chapter ?? 1); // (a paleta do capítulo já fica pronta no carregamento: nada de engasgo ao cruzar de um capítulo para o outro)
    if ((room.chapter === 6 || room.chapter === 7) && room.paleta) cx.lutFor(room.paleta(0, 0, 0).de); // (a s12 tem uns tons só dela)
    autosDa(room, i);
  };
  // tira da placa de vídeo as geometrias e as texturas de um pedaço do mundo (uma sala, um corredor)
  const soltaDaPlaca = (g0: THREE.Object3D) => {
    const geos = new Set<THREE.BufferGeometry>();
    const texs = new Set<THREE.Texture>();
    g0.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) geos.add(m.geometry);
      (o as THREE.SkinnedMesh).skeleton?.dispose(); // (o corpo de quem anda: a textura dos ossos)
      if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
      const mats = m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : [];
      for (const mt of mats) {
        for (const v of Object.values(mt as unknown as Record<string, unknown>)) if ((v as THREE.Texture)?.isTexture) texs.add(v as THREE.Texture);
        // (os dela e os que o jogo pôs no programa ao montá-lo, `onBeforeCompile`: o chão espelhado do capítulo 5)
        for (const u of [(mt as THREE.ShaderMaterial).uniforms, (cx.renderer.properties.get(mt) as { uniforms?: Record<string, THREE.IUniform> }).uniforms])
          if (u) for (const k in u) if ((u[k]?.value as THREE.Texture)?.isTexture) texs.add(u[k].value as THREE.Texture);
      }
    });
    geos.forEach((g) => g.dispose());
    texs.forEach((t) => !(t as THREE.Texture & { isRenderTargetTexture?: boolean }).isRenderTargetTexture && t.dispose());
  };
  // DESMONTAR UMA SALA: sai da cena, solta o que é dela e deixa o fantasma no lugar
  const desmontaSala = (i: number) => {
    const r = cx.rooms[i];
    if (!r || ehFantasma(r)) return;
    cx.scene.remove(r.group);
    idleGroups.delete(r.group);
    culledRooms.delete(i);
    activeRooms.delete(i);
    r.dispose();
    // (as salas nunca soltaram nada: o `dispose` delas é vazio) a memória da PLACA DE VÍDEO: as geometrias e as texturas da sala saem da placa.
    // Os MATERIAIS ficam (soltá-los faria a placa remontar os programas de quem os divide com a metade montada: um tranco). O que é dividido
    // com uma sala montada volta para a placa sozinho na próxima vez que for desenhado (a viagem esquenta isso antes de chegar)
    soltaDaPlaca(r.group);
    // e a memória do COMPUTADOR (28/12): bastava uma lista do jogo guardar UMA peça da sala velha para a sala inteira ficar presa, pela ligação de
    // cada peça com a de cima; a cada viagem sobravam salas inteiras. Desfeita a árvore, o que alguém ainda segurar é só a própria peça
    const pecas: THREE.Object3D[] = [];
    r.group.traverse((o) => pecas.push(o));
    for (const o of pecas) {
      o.children.length = 0;
      o.parent = null;
    }
    poeFantasma(i);
    mundo.versao++;
  };
  // LIGAR TUDO: solta os corredores e as passagens que houver e refaz os das salas montadas (os corredores da fila, as ligações fora da fila,
  // as vistas). Roda ao montar o mundo e de novo depois de trocar de metade
  const ligaTudo = () => {
    connectors.forEach((c) => {
      cx.scene.remove(c.group);
      c.dispose();
      soltaDaPlaca(c.group); // (o `dispose` deles também é vazio: a cada troca de metade ficavam na placa as pedras de todos os corredores, 29/12)
    });
    connectors.length = 0;
    portals.length = 0;
    alcapoes.length = 0;
    // os corredores de ligação: da ponta do corredor da porta de cada sala até a entrada da seguinte (em fila, as duas coincidem e não há nada)
    for (let i = 0; i + 1 < cx.rooms.length; i++) {
      const a = cx.rooms[i];
      const b = cx.rooms[i + 1];
      if (ehFantasma(a) || ehFantasma(b)) continue; // (§234: a divisa entre as metades não tem corredor da fila)
      if (b.linkedEntry) continue; // (a entrada dela vem por uma ligação fora da fila, §136: o corredor é o da ligação, mais abaixo)
      const pa = cx.places[i];
      const pb = cx.places[i + 1];
      const ex = exitOf(a);
      const en = entryOf(b);
      const door = pa.xz(ex.x, ex.z);
      const da = pa.dirToWorld(new THREE.Vector3(ex.dx, 0, ex.dz));
      const end = corridorEnd(door, [Math.round(da.x), Math.round(da.z)]);
      const ent = pb.xz(en.x, en.z);
      const db = pb.dirToWorld(new THREE.Vector3(en.dx, 0, en.dz));
      {
        // a caixa da passagem: a porta de saída de A, a entrada de B (e o corredor, se houver), da altura do chão até o alto de uma porta
        const y0 = pa.pos.y + (a.exitDy ?? 0);
        const yb = pb.pos.y + (b.entranceY ?? 0);
        const box = new THREE.Box3(
          new THREE.Vector3(Math.min(door[0], ent[0]) - 1.6, Math.min(y0, yb) - 0.5, Math.min(door[1], ent[1]) - 1.6),
          new THREE.Vector3(Math.max(door[0], ent[0]) + 1.6, Math.max(y0, yb) + 4.2, Math.max(door[1], ent[1]) + 1.6),
        );
        // (as bocas: a porta de A e a entrada de B, no sentido de A para B; engine/corteporta.ts)
        const porta: Boca = { x: door[0], y: y0, z: door[1], dx: Math.round(da.x), dz: Math.round(da.z) };
        const entrada: Boca = { x: ent[0], y: yb, z: ent[1], dx: Math.round(db.x), dz: Math.round(db.z) };
        portals.push({ a: i, b: i + 1, box, quando: a.vistaSeguinte, bocas: a.saidaLarga === 'boca' ? [entrada] : [porta, entrada], varanda: a.saidaLarga === 'varanda' ? porta : undefined });
      }
      // uma PONTE (plan.ts): o caminho passa pelos pontos dela (pela passarela da Biblioteca) antes de seguir até a entrada
      const pn = PONTES.find((p) => p.de === bare(a.name));
      if (pn && p0) {
        const via: XZ[] = pn.via.map(([x, z]) => [x - p0.x, z - p0.z]);
        const pts: XZ[] = [end];
        for (const v of via) if (Math.hypot(v[0] - pts[pts.length - 1][0], v[1] - pts[pts.length - 1][1]) > 0.05) pts.push(v);
        const last = pts[pts.length - 1];
        const prev = pts[pts.length - 2];
        const dl: XZ = [Math.sign(last[0] - prev[0]), Math.sign(last[1] - prev[1])];
        const tail = route(last, dl, ent, [Math.round(db.x), Math.round(db.z)], 0);
        pts.push(...tail.slice(1));
        // os trechos abertos: entre os pontos `aberto` da ponte
        const open = pts.slice(0, -1).map((p, k) => pn.aberto.some(([u, w]) => Math.hypot(p[0] - via[u][0], p[1] - via[u][1]) < 0.05 && Math.hypot(pts[k + 1][0] - via[w][0], pts[k + 1][1] - via[w][1]) < 0.05));
        const see = pn.ver.map((nm) => cx.rooms.findIndex((r) => bare(r.name) === nm)).filter((k) => k >= 0);
        const c = buildConnector(i, i + 1, pts, pa.pos.y + (a.exitDy ?? 0), a.theme ?? 'crypt', { open, openW: pn.largura, see });
        applyShadowFlags(c.group);
        if (COPLANAR) fixCoplanar(c.group);
        cx.scene.add(c.group);
        connectors.push(c);
        portals[portals.length - 1].box.union(new THREE.Box3().setFromObject(c.group));
        continue;
      }
      if (Math.hypot(end[0] - ent[0], end[1] - ent[1]) < 0.05) continue;
      const pts: XZ[] = route(end, [Math.round(da.x), Math.round(da.z)], ent, [Math.round(db.x), Math.round(db.z)]);
      // (a sala da porta pode vestir o corredor dela: o corredor de carga do Poço de Carga, DESIGN.md §126.1)
      const dress = a.dressCorridor?.(pts, pa.pos.y + (a.exitDy ?? 0), (v) => pa.toLocal(v.clone()));
      const c = buildConnector(i, i + 1, pts, pa.pos.y + (a.exitDy ?? 0), a.theme ?? 'crypt', { dress });
      applyShadowFlags(c.group);
        if (COPLANAR) fixCoplanar(c.group);
      cx.scene.add(c.group);
      connectors.push(c);
      portals[portals.length - 1].box.union(new THREE.Box3().setFromObject(c.group));
    }
    // (§191) cada sala fica sabendo se há outra depois dela (a descida do capítulo 3 tampa a boca do túnel enquanto a s1 não existe)
    // (§199: a seguinte da fila que entra por outra ligação, ou que espera uma sala que ainda não existe, `linkedEntry`, não conta: a Varanda fica
    // tampada enquanto a s6 e a s7 não existem, mesmo com a s8 «Ninguém em Casa» na fila)
    cx.rooms.forEach((r, i) => r.seguinte?.(i + 1 < cx.rooms.length && !ehFantasma(cx.rooms[i + 1]) && !cx.rooms[i + 1].linkedEntry));
    // AS LIGAÇÕES FORA DA FILA (DESIGN.md §135; `Room.links`): a s9 e a Biblioteca se ligam nos dois andares (do patamar à porta nova do térreo, do
    // alto ao vão da passarela de cima). A ponta `own` é a dona do corredor; o corredor sai reto de onde a geometria de cada sala acaba (com até
    // 10 cm de desvio de lado, que a planta arredonda) e vira uma passagem (o motor desenha uma sala vista da outra e junta as paredes das duas)
    cx.rooms.forEach((a, i) => {
      for (const la of a.links ?? []) {
        if (!la.own) continue;
        const j = cx.rooms.findIndex((r, k) => k !== i && (r.links ?? []).some((l) => l.id === la.id));
        if (j < 0) continue;
        const lb = cx.rooms[j].links!.find((l) => l.id === la.id)!;
        const s = cx.places[i].xz(la.at.x, la.at.z);
        const e = cx.places[j].xz(lb.at.x, lb.at.z);
        if (la.vertical) {
          // (§209) O ALÇAPÃO: sem corredor. A passagem é a caixa da boca dele, do chão de baixo até 3 m acima do chão de cima; no mapa, um ponto
          // em cada andar (quando a dona diz que está aberto)
          const ya = cx.places[i].pos.y + la.y;
          const yb = cx.places[j].pos.y + lb.y;
          const box = new THREE.Box3(new THREE.Vector3(Math.min(s[0], e[0]) - 1.4, Math.min(ya, yb) - 0.2, Math.min(s[1], e[1]) - 1.4), new THREE.Vector3(Math.max(s[0], e[0]) + 1.4, Math.max(ya, yb) + 3, Math.max(s[1], e[1]) + 1.4));
          portals.push({ a: i, b: j, box });
          alcapoes.push({ a: i, b: j, pts: [s, e], ya, yb, aberta: la.aberta, se: la.se });
          continue;
        }
        const da = cx.places[i].dirToWorld(new THREE.Vector3(la.at.dx, 0, la.at.dz));
        const db = cx.places[j].dirToWorld(new THREE.Vector3(-lb.at.dx, 0, -lb.at.dz));
        const dA: XZ = [Math.round(da.x), Math.round(da.z)];
        if (dA[0] !== 0 && Math.abs(e[1] - s[1]) < 0.1) e[1] = s[1];
        if (dA[1] !== 0 && Math.abs(e[0] - s[0]) < 0.1) e[0] = s[0];
        const pts = route(s, dA, e, [Math.round(db.x), Math.round(db.z)], 0);
        const y = cx.places[i].pos.y + la.y;
        const c = buildConnector(i, j, pts, y, a.theme ?? 'crypt', { dress: la.dress?.(pts, y, (v) => cx.places[i].toLocal(v.clone())) });
        if (la.se) c.group.userData.se = la.se; // (no mapa, só com o marco)
        applyShadowFlags(c.group);
        if (COPLANAR) fixCoplanar(c.group);
        cx.scene.add(c.group);
        connectors.push(c);
        const box = new THREE.Box3().setFromObject(c.group).expandByScalar(1.2);
        box.expandByPoint(new THREE.Vector3(s[0], y + 3, s[1])).expandByPoint(new THREE.Vector3(e[0], y + 3, e[1]));
        const bocas: Boca[] = [{ x: s[0], y, z: s[1], dx: dA[0], dz: dA[1] }, { x: e[0], y: cx.places[j].pos.y + lb.y, z: e[1], dx: Math.round(db.x), dz: Math.round(db.z) }];
        portals.push({ a: i, b: j, box, quando: la.quando, bocas });
      }
    });
    // AS SALAS VISTAS POR UMA ABERTURA (DESIGN.md §136.1; `Room.views`): só a passagem para o desenho (a grade do Arquivo Alto e a Balança lá
    // embaixo), sem corredor e sem caminho no mapa
    cx.rooms.forEach((a, i) => {
      for (const v of a.views ?? []) {
        const j = cx.rooms.findIndex((r, k) => k !== i && bare(r.name) === v.room);
        if (j < 0) continue;
        const [x0, y0, z0, x1, y1, z1] = v.box;
        const box = new THREE.Box3();
        for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) {
          const [wx, wz] = cx.places[i].xz(x, z);
          box.expandByPoint(new THREE.Vector3(wx, cx.places[i].pos.y + y0, wz)).expandByPoint(new THREE.Vector3(wx, cx.places[i].pos.y + y1, wz));
        }
        portals.push({ a: i, b: j, box, quando: v.quando, janela: true });
      }
    });
  };
  // (`so`: só estas salas; as outras da metade ficam fantasmas até o engine/aospoucos.ts as montar)
  const buildWorld = (so?: Set<number>) => {
    cx.rooms.forEach((r) => {
      cx.scene.remove(r.group);
      r.dispose();
    });
    cx.rooms.length = 0;
    cx.places.length = 0;
    bounds.length = 0;
    for (let i = 0; i < SALAS.length; i++) {
      if (metadeDe(i) === mundo.metade && (!so || so.has(i))) montaSala(i);
      else poeFantasma(i);
    }
    ligaTudo();
  };
  // O MAPA DO CADERNO SAI DO 3D (DESIGN.md §73): cada sala é a caixa dela, no lugar dela; cada corredor, o caminho dele (da porta até a
  // entrada da próxima). Deitado nas duas páginas: o norte do mundo (-z) fica para a direita e o oeste (-x) em cima. QUATRO andares (a planta
  // do capítulo 2, DESIGN.md §125): o 2º andar (de +5 m para cima), o térreo (com o claustro, 2,5 m acima; o corte desce a -3,5 m para A Placa,
  // a -3,9, sair dele), o subsolo (até -11 m) e o subsolo fundo; o fosso, a escadaria e o Poço de Carga aparecem em mais de um. Só aparecem as
  // abas que têm sala. Os índices ficam os de antes (T 0, S 1; os novos depois: F 2, 2º 3, e no capítulo 4 o templo G 4, até -80 m, e a cidade H 5: §275), porque os riscos do jogador guardam o índice.
  function realWorld(): World {
    const KEYS = ['T', 'S', 'F', '2', 'G', 'H', 'K', 'L', 'M']; // (M, 8: o capítulo 7; L, 7: o capítulo 6, também pela sala; K, 6: o abismo, o capítulo 5, pela sala e não pela altura: `noAbismo`)
    const HIGH = [3, 0, 1, 2, 4, 5, 6, 7, 8]; // (a ordem das abas, de cima para baixo no prédio)
    const flOf = (y: number) => (y >= 5 ? 3 : y >= -3.5 ? 0 : y >= -11 ? 1 : y >= -50 ? 2 : y >= -80 ? 4 : 5);
    // (§275) a metade montada, mais a OUTRA, gravada em `mapa_metades.json` (`tools/bake_mapa.mjs`): o mapa é sempre o do mundo inteiro, no mesmo
    // tamanho dos dois lados (os riscos do jogador ficam no lugar deles)
    const aqui = mapaCru();
    const tem = new Set(aqui.salas.map((r) => r.k));
    const fora = cx.rooms.some((r) => ehFantasma(r)) && CAP4 ? (MAPA_METADES as unknown as MapaCru[]) : [];
    const salas = [...aqui.salas, ...fora.flatMap((m) => m.salas.filter((r) => !tem.has(r.k)))];
    const paths = [...aqui.paths, ...fora.flatMap((m) => m.paths.filter((p) => !tem.has(p.a) && !tem.has(p.b) && (!p.se || progress.has(p.se))))];
    const em = tamanhoDoMapa(salas.filter((r) => !noCentro(r.k)));
    const { u0, v0, s } = em;
    diary.mapaDoMundo(em, CAP4 ? tamanhoDoMapa((MAPA_METADES as unknown as MapaCru[])[0].salas) : null);
    const U = (z: number) => (-z - u0) * s;
    // (a aba do capítulo 7 tem MOLDURA PRÓPRIA, na mesma escala: a sala do Juiz passa 35 m a oeste do resto do mundo; docs/cap7/planta.md §5)
    const xs7 = salas.filter((r) => noCentro(r.k)).flatMap((r) => [r.r[0], r.r[2]]);
    const dx7 = xs7.length ? v0 + em.ph / s / 2 - (Math.min(...xs7) + Math.max(...xs7)) / 2 : 0;
    const mrooms: MapRoom[] = salas.map(({ k, y, r: [x0, z0, x1, z1], parts: ps, holes: hs }) => {
      const V = (x: number) => (x + (noCentro(k) ? dx7 : 0) - v0) * s;
      const fl = noCentro(k) ? [8] : noAbismo(k) ? [6] : nasLaminas(k) ? [7] : [...new Set(y.map(flOf))].sort();
      // a forma de verdade (salas que não são um retângulo): cada retângulo da sala, no mundo e no mapa
      const parts = ps?.map(([ax, az, bx, bz]) => ({ x: U(Math.max(az, bz)), y: V(Math.min(ax, bx)), w: Math.abs(bz - az) * s, h: Math.abs(bx - ax) * s }));
      // os furos de luz do teto (DESIGN.md §73, passo 4): o mapa marca cada um, e os de um grupo de salas formam uma face do dado
      const holes = hs?.map(([wx, wz]) => ({ x: U(wz), y: V(wx) }));
      return { key: k, floor: fl[0], floors: fl.length > 1 ? fl : undefined, x: U(z1), y: V(x0), w: (z1 - z0) * s, h: (x1 - x0) * s, parts, holes };
    });
    const links: MapLink[] = paths.map((p) => ({ a: p.a, b: p.b, path: [], floor: noCentro(p.a) ? 8 : nasLaminas(p.a) || nasLaminas(p.b) ? 7 : noAbismo(p.a) || noAbismo(p.b) ? 6 : flOf(p.y), pts: p.pts.map(([x, z]) => [U(z), (x + (noCentro(p.a) ? dx7 : 0) - v0) * s] as [number, number]) }));
    const used = new Set(mrooms.flatMap((r) => r.floors ?? [r.floor]));
    used.add(0);
    const tabs = HIGH.filter((f) => used.has(f));
    // o poço de cada furo: nas abas que têm sala e ficam ACIMA do andar mais alto da sala do furo (ele sobe livre até o céu: a planta confere)
    const shafts = mrooms.flatMap((r) => {
      const top = Math.min(...(r.floors ?? [r.floor]).map((f) => HIGH.indexOf(f)));
      const above = tabs.filter((f) => HIGH.indexOf(f) < top);
      return above.length ? (r.holes ?? []).map((h) => ({ key: r.key, x: h.x, y: h.y, floors: above })) : [];
    });
    return { floors: KEYS.slice(0, Math.max(...tabs) + 1), tabs, shafts, cols: 0, rows: 0, rooms: mrooms, links, px: { pw: em.pw, ph: em.ph } };
  }
  // o canto e a escala do mapa que cabe nas duas páginas com estas salas (a origem é a mesma conta de `mapOrigin`, em book/pages.ts)
  function tamanhoDoMapa(salas: MapaCru['salas']) {
    let u0 = Infinity;
    let u1 = -Infinity;
    let v0 = Infinity;
    let v1 = -Infinity;
    for (const { r: [x0, z0, x1, z1] } of salas) {
      u0 = Math.min(u0, -z1);
      u1 = Math.max(u1, -z0);
      v0 = Math.min(v0, x0);
      v1 = Math.max(v1, x1);
    }
    const s = Math.min((MAP_AREA.w - 8) / (u1 - u0), (MAP_AREA.h - 6) / (v1 - v0));
    const pw = Math.ceil((u1 - u0) * s);
    const ph = Math.ceil((v1 - v0) * s);
    return { u0, v0, s, pw, ph, ox: MAP_AREA.x + Math.round((MAP_AREA.w - pw) / 2), oy: MAP_AREA.y + Math.round((MAP_AREA.h - ph) / 2) };
  }
  // A METADE MONTADA EM NÚMEROS DO MUNDO (§275): a caixa, os andares, a forma e os furos de cada sala, e o caminho de cada corredor. É o que o mapa
  // desenha e o que `tools/bake_mapa.mjs` grava para a outra metade
  function mapaCru(tudo = false): MapaCru {
    const salas: MapaCru['salas'] = cx.rooms.flatMap((r, i) => {
      if (ehFantasma(r)) return [];
      const b = bounds[i];
      const pl = cx.places[i];
      const [ax, az] = pl.xz(b.min.x, b.min.z);
      const [bx, bz] = pl.xz(b.max.x, b.max.z);
      const y = pl.pos.y;
      return [{
        k: shortRoom(r.name),
        n: r.name.replace(/^Sala \d+ · /, ''), // i18n-ok (a chave da sala: story/conquistas.ts confere por ela que todas foram visitadas)
        y: [y, y + (r.entranceY ?? 0), y + (r.exitDy ?? 0)],
        r: [Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz)],
        parts: r.mapRects?.map((q) => [...pl.xz(q[0], q[1]), ...pl.xz(q[2], q[3])]),
        holes: r.skyHoles?.map(([hx, hz]) => pl.xz(hx, hz)),
      }];
    });
    const nome = (i: number) => shortRoom(cx.rooms[i].name);
    const paths: MapaCru['paths'] = [];
    for (let i = 0; i + 1 < cx.rooms.length; i++) {
      if (ehFantasma(cx.rooms[i]) || ehFantasma(cx.rooms[i + 1])) continue;
      if (cx.rooms[i + 1].linkedEntry) continue; // (§136: o caminho até ela é o da ligação, que entra abaixo)
      const ex = exitOf(cx.rooms[i]);
      const en = entryOf(cx.rooms[i + 1]);
      const door = cx.places[i].xz(ex.x, ex.z);
      const ent = cx.places[i + 1].xz(en.x, en.z);
      const c = connectors.find((x) => x.from === i);
      paths.push({ a: nome(i), b: nome(i + 1), pts: c ? [door, ...c.pts] : [door, ent], y: cx.places[i].pos.y + (cx.rooms[i].exitDy ?? 0) });
    }
    for (const c of connectors) if (Math.abs(c.to - c.from) !== 1 && (tudo || !c.group.userData.se || progress.has(c.group.userData.se))) paths.push({ a: nome(c.from), b: nome(c.to), pts: c.pts, y: c.y, se: c.group.userData.se }); // (as ligações fora da fila, §135)
    // (§209) o alçapão: um ponto no andar de cada ponta, depois de aberto
    for (const v of alcapoes) if (tudo || !v.aberta || v.aberta()) for (const [p, y] of [[v.pts[0], v.ya], [v.pts[1], v.yb]] as [XZ, number][]) paths.push({ a: nome(v.a), b: nome(v.b), pts: [p, p], y, se: v.aberta ? (v.se ?? 'alcapao') : undefined });
    return { salas, paths };
  }
  // a porta e a entrada de uma sala (nas coordenadas dela): as que ela declarou, ou as de sempre (meio do fundo, meio da frente)
  function exitOf(r: Room) {
    return r.exit ?? { x: 0, z: r.doorZ, dx: 0, dz: -1 };
  }
  function entryOf(r: Room) {
    return r.entry ?? { x: 0, z: r.entranceZ, dx: 0, dz: -1 };
  }
  // o corredor que a própria sala faz atrás da porta (nas coordenadas dela), de `d0` a `d1` metros da parede, com `w` de folga de cada lado
  function inExitCorridor(r: Room, p: THREE.Vector3, d0 = 0, d1 = CORRIDOR, w = 0.1) {
    const e = exitOf(r);
    const along = (p.x - e.x) * e.dx + (p.z - e.z) * e.dz; // para fora
    const side = Math.abs((p.x - e.x) * e.dz - (p.z - e.z) * e.dx);
    return along >= d0 && along <= d1 && side <= DW + w;
  }
  // a planta de uma sala (nas coordenadas dela): a caixa do que é dela, sem o pátio lá fora do Poço, os céus e os corredores da porta e da entrada
  function footprint(r: Room) {
    if (r.caixa) return new THREE.Box3(new THREE.Vector3(...r.caixa.slice(0, 3)), new THREE.Vector3(...r.caixa.slice(3)));
    const box = new THREE.Box3();
    const b = new THREE.Box3();
    r.group.updateMatrixWorld(true);
    r.group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || !m.geometry || m.userData.corridor || m.userData.noPlan) return;
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      b.copy(m.geometry.boundingBox!).applyMatrix4(m.matrixWorld);
      const c = b.getCenter(cx.wtmp);
      const sx = b.max.x - b.min.x;
      const sz = b.max.z - b.min.z;
      if (c.y > 14 || c.y < -12 || sx > 60 || sz > 80 || Math.abs(c.x) > 500) return; // (o que uma sala guarda fora do mundo, a quilômetros, não é a planta dela)
      if (c.z < r.doorZ - 0.6 || c.z > r.entranceZ + 0.6) return;
      box.union(b);
    });
    if (box.isEmpty()) box.set(new THREE.Vector3(-3, 0, r.doorZ), new THREE.Vector3(3, 4, r.entranceZ));
    return box;
  }

  // em que sala está um ponto do mundo (o corredor da porta pertence à sala da porta). Pela caixa da sala nas coordenadas dela: entre a
  // entrada e o fim do corredor da porta, e dentro da largura e da altura dela (`feet` = a altura dos pés; há salas umas por cima das outras,
  // DESIGN.md §73). Duas salas no mesmo ponto: fica a do jogador. Fora de todas: a mais perto.
  const rA = new THREE.Vector3();
  // (duas salas no mesmo ponto: fica a do jogador e, depois dela, uma VIZINHA dela, que é para onde ele pode ter andado. As salas do capítulo 2,
  // fora da planta, passam por baixo de salas do capítulo 1 que não são vizinhas: a Galeria, a Sombra; DESIGN.md §123.1)
  const near = (i: number) => (i === cx.curRoom ? 2 : Math.abs(i - cx.curRoom) === 1 ? 1 : 0);
  const roomAt = (p: THREE.Vector3, feet = p.y) => {
    const cn = connectorAt(p, feet + 0.1);
    if (cn) return cn.from; // (o corredor de ligação é a saída da sala da porta)
    for (let i = 0; i < cx.rooms.length; i++) if (cx.rooms[i].minha && (cx.toL(i, p, rA), cx.rooms[i].minha!(rA.x, rA.z, feet - cx.places[i].pos.y))) return i;
    let hit = -1;
    let loose = -1;
    for (let i = 0; i < cx.rooms.length; i++) {
      const r = cx.rooms[i];
      cx.toL(i, p, rA);
      const b = bounds[i];
      const fy = feet - cx.places[i].pos.y;
      if (fy < b.min.y - 2 || fy > b.max.y + 1) continue;
      // (§209: duas salas ligadas por um alçapão dividem a coluna dele no plano do piso)
      if (r.faixaY && ((r.faixaY.min !== undefined && fy < r.faixaY.min) || (r.faixaY.max !== undefined && fy > r.faixaY.max))) continue;
      if (r.fora?.(rA.x, rA.z, fy)) continue;
      // o corredor da porta (em qualquer parede) é da sala
      if (inExitCorridor(r, rA)) {
        if (hit < 0 || near(i) > near(hit)) hit = i;
        continue;
      }
      // a sala: entre a frente e o fundo (com o corredor, se a porta é no fundo); dos lados, a caixa dela
      const zLo = exitOf(r).dz === -1 ? r.doorZ - CORRIDOR : r.doorZ - 0.3;
      if (rA.z > r.entranceZ || rA.z <= zLo) continue;
      if (loose < 0 || near(i) > near(loose)) loose = i;
      if (rA.x < b.min.x - 1 || rA.x > b.max.x + 1) continue;
      if (hit < 0 || near(i) > near(hit)) hit = i;
    }
    if (hit >= 0) return hit;
    if (loose >= 0) return loose;
    let best = 0;
    let bd = Infinity;
    for (let i = 0; i < cx.rooms.length; i++) {
      cx.toL(i, p, rA);
      const b = bounds[i];
      const d = Math.hypot(Math.max(b.min.x - rA.x, 0, rA.x - b.max.x), Math.max(b.min.z - rA.z, 0, rA.z - b.max.z), Math.max(b.min.y - rA.y, 0, rA.y - b.max.y));
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    return best;
  };
  // Só as salas vizinhas são desenhadas/atualizadas. As LUZES continuam acesas (se o número de
  // luzes mudasse, o three recompilaria o shader e daria um tranco); só as malhas vão pra
  // uma camada que a câmera não enxerga.
  let surfCache: THREE.Object3D[] = [];
  const activeRooms = new Set<number>();
  // AS POSIÇÕES DAS PEÇAS (DESIGN.md §106): o Three.js recalculava, todo quadro, a posição de cada peça das 24 salas (~8 mil objetos, quase
  // 2 ms por quadro num PC, o triplo num celular), mesmo das salas longe. Agora a cena calcula tudo uma vez ao montar o mundo e, depois, a
  // cada quadro, só a parte geral e as salas ativas; as outras ficam paradas (nada nelas se mexe; quando uma volta a ficar ativa, o que
  // mudou se recalcula sozinho)
  const idleGroups = new Set<THREE.Object3D>();
  const updateWorld = () => {
    for (const ch of cx.scene.children) if (!idleGroups.has(ch)) ch.updateMatrixWorld();
  };
  // (§341: só quem muda; percorrer as peças das 61 salas a cada porta era um engasgo por porta)
  const camadaDe = new WeakMap<THREE.Object3D, number>();
  const setLayer = (g: THREE.Object3D, layer: number) => {
    if (camadaDe.get(g) === layer) return;
    camadaDe.set(g, layer);
    if (layer === 1) cx.acordadas.adormeceu(g);
    g.traverse((o) => {
      if ((o as THREE.Mesh).isMesh || (o as THREE.Sprite).isSprite || (o as THREE.Points).isPoints) o.layers.set(layer);
    });
  };
  // fora do quadro: longe, ou perto mas cortada (§106)
  const dorme = (g: THREE.Object3D) => {
    const k = camadaDe.get(g);
    return k !== undefined && k !== 0;
  };
  // as salas vizinhas CORTADAS (a passagem fora da vista, §106): iam para `visible = false`, e com elas as luzes de verdade da sala (a lua do
  // Vestíbulo, a chama do nicho da Lousa); o número de luzes mudava e o three remontava TODOS os materiais na hora, no meio do jogo
  // (DESIGN.md §144). Agora só as malhas vão para uma camada que a câmera não vê (2); a sala e as luzes dela ficam
  const culledRooms = new Set<number>();
  const setCulled = (i: number, hide: boolean) => {
    const g = cx.rooms[i].group;
    if (!g.visible) g.visible = true;
    if (hide === culledRooms.has(i)) return;
    if (hide) culledRooms.add(i);
    else culledRooms.delete(i);
    setLayer(g, hide ? 2 : 0);
  };
  // uma sala montada agora, longe do jogador: fora do desenho e do relógio até uma troca de sala a chamar
  const emEspera = (i: number) => {
    const g = cx.rooms[i].group;
    g.updateMatrixWorld(true);
    if (activeRooms.has(i)) return;
    setLayer(g, 1);
    idleGroups.add(g);
  };
  const applyActive = () => {
    activeRooms.clear();
    surfCache = [];
    for (let i = Math.max(0, cx.curRoom - 1); i <= Math.min(cx.rooms.length - 1, cx.curRoom + 1); i++) {
      // (DESIGN.md §138) a vizinha da lista SEM passagem não conta: entre uma sala de entrada ligada (`linkedEntry`, o Arquivo Alto) e a anterior
      // (a s9) não há corredor da fila; ativa, a s9 era desenhada o tempo todo do Arquivo e as lamparinas dela tomavam luzes reais da sala (e
      // a iluminavam através da parede). Se elas se ligam por outro caminho, as `portals` abaixo as põem de volta
      if ((i === cx.curRoom - 1 && cx.rooms[cx.curRoom].linkedEntry) || (i === cx.curRoom + 1 && cx.rooms[i].linkedEntry)) continue;
      activeRooms.add(i);
    }
    // (DESIGN.md §135) e as ligadas por uma passagem fora da fila (a s9 e a Biblioteca); as da fila já entraram acima
    for (const pt of portals) if (pt.a === cx.curRoom || pt.b === cx.curRoom) activeRooms.add(pt.a === cx.curRoom ? pt.b : pt.a);
    // (e as salas que se veem de um caminho especial: a Biblioteca, da passarela)
    for (const c of connectors) if (c.from === cx.curRoom) for (const k of c.see) activeRooms.add(k);
    activeRooms.forEach((i) => surfCache.push(...cx.rooms[i].surfaces));
    cx.rooms.forEach((r, i) => setLayer(r.group, activeRooms.has(i) ? 0 : 1));
    culledRooms.clear(); // (as ativas voltaram para a camada 0: o corte abaixo recomeça do zero)
    connectors.forEach((c) => setLayer(c.group, activeRooms.has(c.from) || activeRooms.has(c.to) ? 0 : 1));
    // (as salas que não estão sendo desenhadas nem rodando não recalculam a posição das peças a cada quadro: ver `updateWorld`)
    idleGroups.clear();
    cx.rooms.forEach((r, i) => !activeRooms.has(i) && idleGroups.add(r.group));
    connectors.forEach((c) => !(activeRooms.has(c.from) || activeRooms.has(c.to)) && idleGroups.add(c.group));
  };
  const nearSurfaces = () => surfCache;
  return { mapaCru, bounds, dripUpd, connectors, portals, connectorAt, buildWorld, realWorld, exitOf, entryOf, inExitCorridor, roomAt, activeRooms, updateWorld, dorme, culledRooms, setCulled, applyActive, emEspera, montaSala, desmontaSala, ligaTudo, ehFantasma, nearSurfaces };

}
