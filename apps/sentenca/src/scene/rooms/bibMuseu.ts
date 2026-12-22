// O MUSEU DOS NOMES DE VOLTA (docs/cap4/puzzles.md §18; PUZZLES.md, Sala 79; HISTORIA.md B10): a folha p22, com o Peso, e a gema `museu` do
// capítulo 4, com a Troca. SÓ COM `CAP4`: sem ele a Biblioteca nem chama este arquivo (os pedestais são os de sempre). A regra: ../museuNomes.js.
//  · CADA PEDESTAL É UMA BALANÇA entre a coisa (o prato, em cima) e o nome (a lápide da frente, num vão da pedra, pendurada do outro lado). Antes do
//    marco `peso` está tudo travado no meio: o Museu de sempre. Com ele, o mais pesado desce: a coisa e o nome dela pesam igual; a CHAVE que falta
//    pende para o nome. O dado de Peso (ou o eco dele) no prato vazio: a lápide sobe, e no vão está a folha dela.
//  · Com o Peso, também, a lei na parede do norte e a CONTA do Museu na do leste (um nome, zero coisa, sete igual: como ele está).
//  · COM A TROCA: o PLINTO no Átrio (o mesmo prato, sem nome nem balança), o nicho da gema com a argola e, em cima dele, a conta que ele quer.
//    As coisas de seis pedestais e o plinto são casas (o colar «prato»); os dois pedestais CHAVE quicam. «Tentar abrir» o nicho: a conta é
//    aquela? Abre. Senão, a recusa, e só o Museu volta ao lugar.
//  · As coisas voltam sozinhas quando o jogador sai da Biblioteca (o Museu ensina os nomes: nunca fica trocado de uma visita para outra). Nada disso
//    se salva: só a folha e a gema, no caderno.
//  · UM ECO, atrás do pedestal vazio, olhando o prato (planta §7; sem função no puzzle).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { argola } from '../argola';
import { makeEco, type EcoPose } from '../ecos';
import { makeGemNiche } from '../firegrid';
import { makeInscription, type Inscription } from '../inscription';
import { lambert, type Kit } from '../kit';
import * as R from '../museuNomes';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';
import { T } from '../../i18n';
import type { Box, Casa, Ctx, Interactable, Rect, Socket } from '../types';

export interface Peca {
  nome: string; // '' = o pedestal vazio da CHAVE
  x: number;
  z: number;
  s: number; // a frente: +1 = para +z, -1 = para -z
  poe: (x: number, y: number, z: number) => void; // põe a peça no `kit.group` (o pé dela em `y`)
}

const NIVEL = 0.92; // o alto do prato, no meio
const PRATO = { w: 0.64, h: 0.04, curso: 0.08 };
const LAPIDE = { w: 0.42, h: 0.32, y: 0.42, curso: 0.17 }; // embaixo de tudo ela tapa o vão da folha; em cima, o mostra
const VEL = 1.9; // do meio à ponta, por segundo
const PLINTO = { x: 5.35, z: -4.35 }; // no Átrio, encostado na parede do Museu, ao lado da passagem
const NICHO_Z = -5.2;
const CONTA_Z = -8.8; // (a do Museu: do outro lado da tocha da ala)

export function museuDeVolta(kit: Kit, ctx: Ctx, o: { pecas: Peca[]; boxes: Box[]; WX: number; Z0: number; cx: number }) {
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const iron = lambert(null, 0x55555e);
  const fundo = lambert(null, 0x1a1816);
  const interactables: Interactable[] = [];
  const LONGE = V(1e5, 1e5, 1e5);

  // ══ os pratos (os oito dos pedestais e o do plinto) ══
  interface Lugar {
    x: number;
    z: number;
    s: number;
    prato: THREE.Group;
    lapide: THREE.Group | null;
    ins: Inscription | null;
    box: Box;
    k: number; // -1 (o nome desceu) .. 1 (a coisa desceu)
    topo: number;
  }
  const pratoGeo = new THREE.BoxGeometry(PRATO.w, PRATO.h, PRATO.w);
  {
    const uv = pratoGeo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.53, uv.getY(i) * 0.53);
  }
  const hasteGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.3, 8);
  const poePrato = (x: number, z: number, pai: THREE.Object3D) => {
    const g = new THREE.Group();
    g.position.set(x, NIVEL, z);
    const p = new THREE.Mesh(pratoGeo, kit.slab);
    p.position.y = -PRATO.h / 2;
    const h = new THREE.Mesh(hasteGeo, iron);
    h.position.y = -PRATO.h - 0.15;
    g.add(p, h);
    pai.add(g);
    kit.surfaces.push(p); // (o Posicionar põe o dado nele)
    return g;
  };
  const lugares: Lugar[] = o.pecas.map((q, i) => {
    const { x, z, s } = q;
    // o pedestal: a pedra com o vão na frente, onde a lápide do nome corre; dois cravos marcam o meio
    kit.box(0.6, 0.8, 0.48, kit.slab, x, 0.4, z - s * 0.06);
    for (const e of [-1, 1]) {
      kit.box(0.07, 0.8, 0.12, kit.slab, x + e * 0.265, 0.4, z + s * 0.24, false);
      kit.box(0.045, 0.022, 0.02, iron, x + e * 0.262, LAPIDE.y, z + s * 0.305, false);
    }
    kit.box(0.46, 0.08, 0.12, kit.slab, x, 0.04, z + s * 0.24, false);
    kit.box(0.46, 0.04, 0.12, kit.slab, x, 0.78, z + s * 0.24, false);
    kit.box(0.46, 0.68, 0.01, fundo, x, 0.42, z + s * 0.184, false);
    const prato = poePrato(x, z, kit.group);
    const lapide = new THREE.Group();
    lapide.position.set(x, LAPIDE.y, z);
    const pedra = new THREE.Mesh(new THREE.BoxGeometry(LAPIDE.w, LAPIDE.h, 0.05), kit.slab);
    pedra.position.z = s * 0.272;
    lapide.add(pedra);
    for (const e of [-1, 1]) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.022, 0.012), iron); // (os cravos da lápide: no meio, batem com os da pedra)
      c.position.set(e * (LAPIDE.w / 2 - 0.012), 0, s * 0.3);
      lapide.add(c);
    }
    kit.group.add(lapide);
    const ins = makeInscription(lapide, { words: [q.nome || 'chave'], x: 0, y: 0, z: s * 0.3, nx: 0, nz: s, size: 0.24, age: q.nome ? 0.12 : 0.5, seed: 331 + i, frame: true }, []);
    ins.center.set(x, LAPIDE.y, z + s * 0.305);
    kit.inscriptions.push(ins);
    const box: Box = { min: V(x - 0.3, 0, z - 0.3), max: V(x + 0.3, NIVEL, z + 0.3) };
    o.boxes.push(box);
    return { x, z, s, prato, lapide, ins, box, k: 0, topo: NIVEL };
  });

  // ══ as coisas: cada peça num grupo que anda com o prato (as malhas de um material só viram uma) ══
  const coisa: Record<string, { g: THREE.Group; min: THREE.Vector3; max: THREE.Vector3; box: Box }> = {};
  o.pecas.forEach((q) => {
    if (!q.nome) return;
    const n0 = kit.group.children.length;
    q.poe(q.x, 0, q.z);
    kit.lightPool(q.x, q.z, 0.5, -0.02, 0xffc070); // (a luz de peça de museu vai com a peça)
    const filhos = kit.group.children.slice(n0);
    const g = new THREE.Group();
    g.name = `museu-${q.nome}`;
    const b = new THREE.Box3();
    const porMat = new Map<THREE.Material, THREE.BufferGeometry[]>();
    const casa = new THREE.Matrix4().makeTranslation(-q.x, 0, -q.z);
    for (const f of filhos) {
      kit.group.remove(f);
      f.updateMatrixWorld(true); // (sem pai: o mundo dele é o da sala)
      f.traverse((m) => {
        const me = m as THREE.Mesh;
        if (!me.isMesh) return;
        const geo = (me.geometry.index ? me.geometry.toNonIndexed() : me.geometry.clone()).applyMatrix4(me.matrixWorld).applyMatrix4(casa);
        const poca = me.renderOrder === 4;
        if (!poca) {
          geo.computeBoundingBox();
          b.union(geo.boundingBox!);
        }
        if (Array.isArray(me.material) || poca) {
          const c = new THREE.Mesh(geo, me.material);
          c.renderOrder = me.renderOrder;
          if (poca) c.userData.noCollide = true;
          else geo.groups = me.geometry.groups.map((x) => ({ ...x }));
          g.add(c);
        } else porMat.set(me.material, [...(porMat.get(me.material) ?? []), geo]);
      });
    }
    porMat.forEach((gs, m) => {
      const junto = mergeGeometries(gs);
      if (junto) g.add(new THREE.Mesh(junto, m));
    });
    kit.group.add(g);
    const box: Box = { min: LONGE.clone(), max: LONGE.clone() };
    o.boxes.push(box);
    coisa[q.nome] = { g, min: b.min.clone(), max: b.max.clone(), box };
  });

  // ══ COM O PESO: a lei e a conta do Museu, talhadas ══
  const grupoPeso = new THREE.Group();
  const grupoTroca = new THREE.Group();
  kit.group.add(grupoPeso, grupoTroca);
  const talha = (pai: THREE.Group, words: string[], x: number, y: number, z: number, nx: number, nz: number, size: number, seed: number, plaque = false) => {
    const ins = makeInscription(pai, { words, x, y, z, nx, nz, size, age: 0.12, seed, plaque }, []);
    ins.hidden = true; // (só se lê com o grupo à vista)
    kit.inscriptions.push(ins);
    return ins;
  };
  const num = (n: number) => (n >= 6 ? [`n${Math.floor(n / 6)}`] : []).concat(`n${n % 6}`); // (os Contáveis contam de seis em seis)
  const escura = kit.slab.clone(); // (a tábua escura: a cal dos números, que são só pontos, tem de saltar dela)
  escura.color.multiplyScalar(0.42);
  const contaTalhada = (pai: THREE.Group, c: R.Conta, z: number, seed: number) => {
    const tabua = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.42, 1.72), escura);
    tabua.position.set(o.WX - 0.025, 2.75, z);
    pai.add(tabua);
    return (['nome', 'coisa', 'igual'] as const).map((w, i) => talha(pai, [...num(c[w]), w], o.WX - 0.055, 3.18 - i * 0.43, z, -1, 0, 0.31, seed + i));
  };
  const insPeso = [talha(grupoPeso, ['nome', 'igual', 'coisa', 'conf'], o.cx, 2.8, o.Z0 + 0.025, 0, 1, 0.3, 841, true), ...contaTalhada(grupoPeso, R.CONTA_MUSEU, CONTA_Z, 843)];

  // ══ A FOLHA p22, no vão da lápide do pedestal vazio ══
  const pg = HER_PAGES.find((p) => p.id === 'p22');
  let pega = !pg || pg.body.length === 0 || (diaryStore.get().pages ?? []).includes('p22');
  const LV = lugares[R.VAZIO];
  const folha = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.22, 0.006), lambert(null, 0xd8b880));
  folha.position.set(LV.x + 0.02, 0.212, LV.z + LV.s * 0.2);
  folha.rotation.set(0, 0, 0.07);
  folha.userData.noCollide = true;
  kit.group.add(folha);
  interactables.push({
    pos: V(LV.x, 0.7, LV.z + LV.s * 0.45),
    r: 1.7,
    label: T('Pegar a folha', 'Take the page', 'Tomar la hoja'),
    enabled: () => comPeso && !pega && LV.k > 0.9,
    use: () => {
      pega = true;
      folha.visible = false;
      diary.addPage('p22');
      ctx.sfx('gem');
    },
  });

  // ══ COM A TROCA: o plinto do Átrio, o nicho e a conta dele ══
  const rectsTroca: Rect[] = [];
  const boxesTroca: { b: Box; min: THREE.Vector3; max: THREE.Vector3 }[] = [];
  const guarda = (b: Box) => boxesTroca.push({ b, min: b.min.clone(), max: b.max.clone() });
  {
    const { x, z } = PLINTO;
    for (const [w, h, y] of [[0.6, 0.76, 0.38], [0.7, 0.12, 0.06]] as const) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), kit.slab);
      m.position.set(x, y, z);
      grupoTroca.add(m);
    }
    const box: Box = { min: V(x - 0.32, 0, z - 0.32), max: V(x + 0.32, NIVEL, z + 0.32) };
    o.boxes.push(box);
    guarda(box);
    rectsTroca.push([x - 0.35, z - 0.35, x + 0.35, z + 0.35, 1.9]); // (a passarela de cima passa por cima dele)
    lugares.push({ x, z, s: 1, prato: poePrato(x, z, grupoTroca), lapide: null, ins: null, box, k: 0, topo: NIVEL });
  }
  const insTroca = contaTalhada(grupoTroca, R.CONTA_NICHO, NICHO_Z, 851);
  const nK = kit.group.children.length;
  const nR = kit.rects.length;
  const nB = kit.boxes.length;
  const nicho = makeGemNiche(kit, ctx, o.WX, 1.25, NICHO_Z, -1, 0, undefined, 'museu');
  argola(nicho.slab, 0, 0.12, 0.065, 0, { chapa: true }); // (o nicho que julga, como o do Pátio Partido)
  for (const c of kit.group.children.slice(nK)) grupoTroca.add(c);
  rectsTroca.push(...(kit.rects.splice(nR) as Rect[]));
  for (const b of kit.boxes.splice(nB)) {
    o.boxes.push(b);
    guarda(b);
  }
  const jaTinha = nicho.taken; // (a gema de outra visita: o nicho fica aberto e vazio, e não julga mais)
  let aberto = jaTinha;
  if (jaTinha) nicho.slab.visible = false;
  interactables.push(nicho.interactable, {
    pos: V(o.WX - 0.7, 1.25, NICHO_Z),
    r: 1.8,
    label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
    enabled: () => comTroca && !aberto && ctx.aim().d.x > 0.3,
    use: () => {
      if (!comTroca || aberto || ctx.dark() > 0) return;
      if (R.abre(em, extras())) {
        aberto = true;
        ctx.troca.limpar();
        nicho.open();
      } else ctx.recusa();
    },
  });

  // ══ o estado ══
  let em = [...R.INICIO];
  let comPeso = false;
  let comTroca = false;
  let pronto = false; // (o 1º quadro põe tudo no lugar sem animar)
  let dentro = false; // o jogador está na Biblioteca
  const sobre = (i: number, p: THREE.Vector3) => Math.abs(p.x - lugares[i].x) < 0.36 && Math.abs(p.z - lugares[i].z) < 0.36 && p.y > lugares[i].topo - 0.02 && p.y < 2.4;
  const extras = () => {
    const e: Record<number, number> = {};
    const poe = (p: THREE.Vector3) => {
      const i = lugares.findIndex((_, k) => sobre(k, p));
      if (i >= 0) e[i] = (e[i] ?? 0) + R.DADO;
    };
    if (ctx.die.state === 'rest' && ctx.die.face === 2) poe(ctx.die.pos);
    if (ctx.eco.here && ctx.eco.face === 2) poe(ctx.eco.pos);
    return e;
  };
  const arruma = () => {
    for (const c of Object.values(coisa)) c.box.min.copy(LONGE), c.box.max.copy(LONGE);
    lugares.forEach((l, i) => {
      l.topo = NIVEL - l.k * PRATO.curso;
      l.prato.position.y = l.topo;
      if (l.lapide && l.ins) {
        l.lapide.position.y = LAPIDE.y + l.k * LAPIDE.curso;
        l.ins.center.y = l.lapide.position.y;
      }
      if (i !== R.PLINTO || comTroca) l.box.max.y = l.topo;
      const c = em[i] ? coisa[em[i]!] : null;
      if (!c) return;
      c.g.position.set(l.x, l.topo, l.z);
      c.box.min.copy(c.min).add(c.g.position);
      c.box.max.copy(c.max).add(c.g.position);
    });
  };
  const volta = () => {
    em = [...R.INICIO];
    ctx.troca.limpar();
    arruma();
  };
  const marcos = () => {
    comPeso = ctx.flag('peso');
    comTroca = comPeso && ctx.flag('troca');
    grupoPeso.visible = comPeso;
    grupoTroca.visible = comTroca;
    for (const i of insPeso) i.hidden = !comPeso;
    for (const i of insTroca) i.hidden = !comTroca;
    folha.visible = comPeso && !pega;
    const pp = lugares[R.PLINTO].prato;
    pp.position.x = comTroca ? PLINTO.x : 1e4; // (o prato dele é uma superfície do Posicionar: sem a Troca, fica longe)
    for (const b of boxesTroca) {
      b.b.min.copy(comTroca ? b.min : LONGE);
      b.b.max.copy(comTroca ? b.max : LONGE);
    }
  };
  marcos();
  arruma(); // (já no lugar antes do 1º quadro: a sala pode ser vista de longe sem rodar)

  // ══ as casas da Troca: o prato (e a peça em cima dele) ══
  const casas: Casa[] = lugares.map((l, i) => ({
    id: i === R.PLINTO ? 'plinto' : `m${i}`,
    especie: 'coisa',
    colar: 'prato',
    nunca: R.FIXOS.includes(i),
    ponto: V(l.x, 1.12, l.z),
    caixa: [l.x - 0.36, 0.8, l.z - 0.36, l.x + 0.36, 1.6, l.z + 0.36],
    conteudo: () => em[i],
    corpo: () => [l.prato, ...(em[i] ? [coisa[em[i]!].g] : [])],
  }));
  const qual = (id: string) => casas.findIndex((c) => c.id === id);

  // ══ O ECO (planta §7): um dos Contáveis, atrás do pedestal vazio, de cabeça baixa, lê a lápide; as mãos paradas (narrador, 22/12: com
  // a mão no prato ele se leria como quem pegou a chave) ══
  const olha: EcoPose = { lean: 0.12, head: 0.5, armR: [0.15, 0.1, 0.3], armL: [0.15, 0.1, 0.3] };
  const eco = makeEco({ x: LV.x, z: LV.z - LV.s * 0.86, yaw: LV.s > 0 ? 0 : Math.PI, period: 11, n: 220, seed: 1871, gain: 1.4, limbs: 2.4, keys: [[0, olha], [0.4, { ...olha, lean: 0.24, head: 0.72 }], [0.62, { ...olha, lean: 0.2, head: 0.62, headYaw: 0.12 }], [0.85, olha]] });
  kit.group.add(eco.points);

  const estado = () => ({ em: [...em] });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__museu = () => ({ em: [...em], conta: R.conta(em, extras()), k: lugares.map((l) => +l.k.toFixed(2)), comPeso, comTroca, aberto, folha: pega, gema: nicho.taken });

  return {
    interactables,
    casas: () => (comTroca && !aberto ? casas : []),
    get troca() {
      return comTroca;
    },
    trocar(a: string, b: string) {
      const i = qual(a);
      const j = qual(b);
      [em[i], em[j]] = [em[j], em[i]];
      arruma();
      return { a: em[i] ? [coisa[em[i]!].g] : [], b: em[j] ? [coisa[em[j]!].g] : [] };
    },
    // (o Posicionar: o dado vai para o meio do prato VAZIO; sem puxar a mira: é o segredo)
    socks: (): Socket[] => (comPeso ? lugares.flatMap((l, i) => (em[i] || (i === R.PLINTO && !comTroca) ? [] : [{ x: l.x, y: l.topo, z: l.z, r: 0.34, face: 2 as const, autoAim: false }])) : []),
    // o dado de Peso num prato fica (é o peso)
    segura: () => ctx.die.state === 'rest' && ctx.die.face === 2 && Object.keys(extras()).length > 0 && lugares.some((_, i) => i !== R.PLINTO && sobre(i, ctx.die.pos)),
    rects: () => (comTroca ? rectsTroca : []),
    estado,
    update(dt: number, t: number) {
      marcos();
      eco.points.visible = ctx.flag('eco');
      if (eco.points.visible && ctx.here()) eco.update(t);
      if (jaTinha) nicho.slab.visible = false;
      else nicho.update(dt, t);
      // ele saiu da Biblioteca (a sala ainda roda, de vizinha) ou acabou de voltar: as coisas estão no lugar
      const aqui = ctx.here();
      if (aqui !== dentro && em.some((c, i) => c !== R.INICIO[i])) volta();
      dentro = aqui;
      const e = extras();
      lugares.forEach((l, i) => {
        const quer = comPeso ? R.pende(i, em, e[i] ?? 0) : 0;
        if (l.k === quer) return;
        const antes = l.k;
        l.k = pronto ? l.k + Math.sign(quer - l.k) * Math.min(Math.abs(quer - l.k), dt * VEL) : quer;
        // (o dado parado no prato vai com ele)
        if (ctx.die.state === 'rest' && sobre(i, ctx.die.pos)) ctx.die.pos.y -= (l.k - antes) * PRATO.curso;
        if (pronto && l.k === quer && ctx.here()) ctx.sfx('scaleSettle', undefined, V(l.x, 0.9, l.z));
      });
      pronto = true;
      arruma();
    },
    // (L3) a recusa: só o Museu volta ao lugar
    recomecar: volta,
    reset() {
      volta();
      if (!jaTinha) aberto = false;
      nicho.reset();
    },
  };
}
