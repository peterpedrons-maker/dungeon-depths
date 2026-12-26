// OS LUGARES DAS CENAS DOS FINAIS que mais de um final usa: a parede lisa com ela por cima, a sala do Juiz e o Poço. Cada um é uma `Cena` do palco (base.ts), com liberdade de câmera; as salas
// de verdade não se mexem. As medidas da parede são as da sala 3 do capítulo 7 (rooms/c7parede.ts), a luz do Poço pelas costas de quem lê.
import * as THREE from 'three';
import { makeScribeRig } from '../scribeRig';
import { comPeso, VIRA } from '../scribeMao';
import { smoothTexture } from '../rooms/cap7estilo';
import { bocaLisa7, concha7, mudos7, pedraLisa7 } from '../rooms/c7juizArte';
import { makeJuizSet } from '../rooms/juiz';
import { BEIRAL, beiralParede7, CINTURA, chaoGasto7, luzAlta7, MURO, pedraDaCasa, pedraParede7, RECUO } from '../rooms/c7paredeArte';
import { CASA_F, CASA_S, PALAVRA_SIZE } from '../rooms/c4casaPontos';
import { SALA as PAREDE } from '../rooms/c7parede';
import { CASA7 } from '../paredeMedidas';
import { LEX } from '../../story/lexicon';
import { buildVestibulo } from '../rooms/vestibulo';
import { usePalette, worldUV } from '../fundo';
import { makeCorpo } from '../corpo';
import type { Ar, Palco, Quadro } from '../engine/finais';
import type { Gesto, ScribePose } from '../scribe';
import { chega, type Feito } from '../engine/preparo';
import { Cena, fazGiz, V } from './base';

// ── os ares ──
export const AR = {
  juiz: { cor: 0x020203, perto: 18, longe: 66, luz: 0x8a8a92, forca: 0.3, paleta: 7 },
  parede: { cor: 0x050506, perto: 14, longe: 44, luz: 0x9a9aa4, forca: 0.2, paleta: 64 },
  preto: { cor: 0x000000, perto: 6, longe: 40, luz: 0x9a9aa4, forca: 0.3, paleta: 7 },
} satisfies Record<string, Ar>;

// ══ ELA ══ o corpo de sempre, com a chave no cinto. `poe` diz a pose a cada quadro
const PULSO_ALTO = 0.006; // (m) do osso do pulso à pedra, com a palma deitada nela e os dedos a dobrar por cima da beira
export function fazEla(c: Cena, o: { vento?: number; contraluz?: boolean; chave?: boolean } = {}) {
  const r = makeScribeRig({ fog: !o.contraluz, wind: o.vento ?? 0 });
  r.setKey?.(o.chave ?? true);
  c.g.add(r.group);
  if (o.contraluz)
    void r.ready.then(() =>
      r.group.traverse((x) => {
        // (como na abertura: contra o céu, o pano perde metade do brilho próprio e vira quase silhueta)
        const m = (x as THREE.Mesh).material;
        if (m instanceof THREE.MeshLambertMaterial && m.emissiveMap) m.emissiveIntensity = 0.12;
      }),
    );
  return {
    ...r,
    // (a mão esquerda no alto da mureta: mais para o lado quanto mais ela se debruça, fora do peito; e por cima da beira quando a tira)
    pose(q: Quadro, p: ScribePose) {
      if (p.espalma) {
        const d = THREE.MathUtils.clamp(((p.lean ?? 0) - 0.45) / 0.5, 0, 1);
        const w = p.rest ?? 0;
        p = { ...p, restAt: [0.25 + 0.33 * d, CINTURA + 0.003 + PULSO_ALTO + 0.034 * d * d + 0.5 * w * (1 - w), 0.21 + 0.05 * d - 0.12 * (1 - w)] };
      }
      r.animate(Math.max(1e-4, q.dt), q.t + 40, p);
    },
  };
}

// ══ A PAREDE LISA ══ (0;0;0) é o pé da parede, no meio; a parede olha para +z e ela está em cima, atrás da mureta. A luz do Poço vem de +z, de longe
// (as alturas são as da SALA, rooms/c7parede.ts: mudando lá, os quatro finais seguem. Os planos medem-se a partir de MURETA)
export const MURETA = PAREDE.mureta.y;
export const FRASE_Y = PAREDE.frase.y;
export const LETRA = 0.28; // (as frases que se escrevem sozinhas; a de cima e a dele têm o tamanho das da sala)
export { BEIRAL, CINTURA, MURO };
export const GIZ_Z = (BEIRAL - MURO) / 2; // (o giz pousado: ao meio do alto da mureta)
// o que a pose leva quando ela está ali: o pano fica do lado dela da pedra (ou passa por cima), e a mão esquerda pousa espalmada no alto
export const NA_MURETA: Pick<ScribePose, 'ledgeY' | 'press' | 'parapeito' | 'espalma'> = {
  ledgeY: CINTURA,
  press: RECUO - MURO,
  parapeito: [CINTURA, RECUO + BEIRAL],
  espalma: true,
};
// ela atrás da mureta, no sítio em que está na sala
export const noMuro = (L: { ela: { group: THREE.Group } }, x = 0.15, recua = 0) => L.ela.group.position.set(x, MURETA - CINTURA, -RECUO - recua);
export function* lugarParede(palco: Palco) {
  const todas = palco.cenas;
  usePalette(64);
  const c = new Cena(palco, todas);
  const M = pedraParede7();
  const M2 = new THREE.MeshLambertMaterial({ map: smoothTexture(713, 150), color: 0x6a6a72 }); // (atrás dela, mais escuro: a figura solta-se)
  const cx = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m = M) => {
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    worldUV(g, 3);
    const me = new THREE.Mesh(g, m);
    me.receiveShadow = me.castShadow = true;
    c.kit.add(me);
    return me;
  };
  const face = cx(-6, 0, -MURO, 6, MURETA - 0.06, 0); // a parede, até o alto da mureta; o beiral, o reflexo do chão e o gasto dos pés são os da sala
  beiralParede7(c.kit, { x0: -6, x1: 6, z0: 0, Y: MURETA, M });
  chaoGasto7(c.kit, 0, 14);
  cx(-6, 0, -4.4, 6, MURETA - CINTURA, -MURO, M2); // o chão lá de cima
  cx(-6, 0, -5, 6, 10, -4.4, M2);
  for (const s of [-1, 1]) cx(s < 0 ? -6.6 : 6, 0, -5, s < 0 ? -6 : 6.6, 10, 16, M);
  cx(-6.6, -0.4, -5, 6.6, 0, 16, M);
  yield;
  // a luz do Poço, das costas; e a que devolve o chão
  const luz = c.kit.light(0.7, 4.7, 6.4, 0xf4f2ea, 64);
  luz.range = 15;
  luz.sombraDe = 2;
  luz.shadow = true;
  luzAlta7(c.kit, 0);
  const ela = fazEla(c);
  yield* chega(ela.ready);
  for (const o of ela.group.children) if ((o as THREE.Mesh).isMesh) o.visible = false; // (a sombra de contato aos pés dela saía da pedra do lado de cá)
  noMuro({ ela });
  const giz = fazGiz();
  giz.children[0].scale.set(0.72, 1, 0.72); // (3 cm: cabe entre três dedos)
  c.g.add(giz);
  // a sombra dele na parede: o corpo de sempre (corpo.ts), que ninguém vê, entre a luz e a pedra
  const corpo = makeCorpo(new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }));
  const pe = new THREE.Group();
  pe.add(corpo.malha);
  c.g.add(pe);
  pe.position.set(-0.75, 0, 2.6);
  c.pronta();
  return { c, face, luz, ela, giz, corpo, pe, M, M2 };
}
export type LugarParede = Feito<typeof lugarParede>;
// A FRASE, com a casa e a palavra dele (null: vazia), no sítio, no tamanho e na cor em que a sala a deixa (rooms/paredeCena.ts): a parede acabou de a ler, e está acesa
export const ACESA = new THREE.Color(0xf2c458);
const K = CASA7.s / CASA_S;
const F = CASA7.f;
const simbolos = (id: string): number => {
  const w = (LEX as unknown as Record<string, { c?: string[] }>)[id];
  return w?.c ? w.c.reduce((n, x) => n + simbolos(x), 0) : 1;
};
export function escreve(P: LugarParede, words: (string | null)[], x: number, y: number, z = 0.006) {
  const ins = P.c.kit.inscribe({ words, x, y, z, nx: 0, nz: 1, size: PALAVRA_SIZE * K, age: 0.1, seed: 7301, chalk: true });
  // (a cor acesa não depende da luz do plano: a mesma escrita, em dourado, como na sala)
  const luz = ins.panels.map((p) => {
    const m = new THREE.MeshBasicMaterial({ map: p.mat.map, color: ACESA, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -10 });
    p.mesh.material = m;
    return m;
  });
  return { panels: ins.panels, luz };
}
export function casaDaParede(P: LugarParede, x: number, y: number, aro: boolean) {
  const lado = (2 * CASA_F + 0.06) * K;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(lado, lado), pedraDaCasa(CASA_F, CASA_S));
  m.position.set(x, y, 0.012);
  m.receiveShadow = true;
  P.c.g.add(m);
  if (!aro) return;
  const o = F + 0.075;
  const barra = (w: number, h: number, bx: number, by: number) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), P.M);
    worldUV(b.geometry, 3);
    b.position.set(bx, by, 0.03);
    b.castShadow = b.receiveShadow = true;
    P.c.g.add(b);
  };
  for (const s of [-1, 1]) (barra(0.06, 2 * o + 0.06, x + s * o, y), barra(2 * o - 0.06, 0.06, x, y + s * o));
}
export function poeFrase(P: LugarParede, marca: string | null) {
  const ins = escreve(P, ['voce', 'condenado'], -0.5, FRASE_Y);
  const u = ins.panels[ins.panels.length - 1].mesh;
  const vaga = V(u.position.x + (u.geometry as THREE.PlaneGeometry).parameters.width / 2 + 0.16 + F, FRASE_Y, 0);
  casaDaParede(P, vaga.x, vaga.y, true);
  if (marca) escreve(P, [marca], vaga.x, vaga.y, 0.018);
  return { ins, vaga };
}
// as palavras que ele escreveu embaixo, cada símbolo na sua casa
export function poeOrdem(P: LugarParede, words: string[], x: number, y: number) {
  const ins = escreve(P, words, x, y, 0.018);
  for (const p of ins.panels) {
    const n = simbolos(p.id!);
    const w = (p.mesh.geometry as THREE.PlaneGeometry).parameters.width;
    for (let i = 0; i < n; i++) casaDaParede(P, p.mesh.position.x - w / 2 + (w / n) * (i + 0.5), y, false);
  }
  return ins;
}
// o giz na mão direita dela, na pinça dos três dedos: `k` = quanto a mão ainda o segura (largando-o, ela volta ao natural)
const _p = V();
const _r = new THREE.Quaternion();
export const comGiz = (k = 1): Gesto => ({ forma: k > 0.5 ? 'gizGrosso' : 'larga', vira: comPeso(VIRA.giz, k) });
// O DADO preso por baixo da palma, os dedos à volta: `m` = a metade do lado; `q` = o giro dele. O alto dele encosta à palma
export const SOB_A_PALMA = (m: number): [number, number, number] => [0, -0.083 - m, 0.03];
export const comDado = (m: number, q?: THREE.Quaternion, k = 1): Gesto => ({ forma: k > 0.5 ? 'dado' : 'larga', vira: VIRA.porCima, leva: k > 0.5 ? { p: SOB_A_PALMA(m), q, meio: m } : undefined });
export function gizNaMao(L: { c: Cena; ela: ReturnType<typeof fazEla>; giz: THREE.Group }) {
  L.ela.hand.updateWorldMatrix(true, false);
  // (segura-o perto do bico)
  L.giz.position.copy(L.c.g.worldToLocal(L.ela.giz!.localToWorld(_p.set(0, -0.03, 0))));
  L.giz.quaternion.copy(L.ela.giz!.getWorldQuaternion(_r)).premultiply(L.c.g.getWorldQuaternion(_r.clone()).invert());
}

// ══ A SALA DO JUIZ ══ a do capítulo 7 (rooms/c7juizArte.ts): a mesma concha, a mesma cátedra, os três mudos no banco deles. As marcas acendem e apagam quando o plano manda
export function* lugarJuiz(palco: Palco) {
  const todas = palco.cenas;
  usePalette(7);
  const c = new Cena(palco, todas);
  const S = pedraLisa7();
  concha7(c.g, S);
  yield;
  const boca = bocaLisa7(c.g);
  const set = makeJuizSet(c.kit, { ela: false, ecos: false, poco: { x: 0, z: 0, r: 2.5, top: 40 }, luzes: c.g });
  yield;
  const mudos = mudos7(c.g, S);
  yield;
  // a luz que o disco devolve à sala, e a do banco (as da sala)
  const larga = c.kit.light(0, 6.5, 1.5, 0xdedee4, 26);
  larga.range = 30;
  const banco = c.kit.light(-4.6, 2.4, -1.4, 0xd8d8de, 9);
  banco.range = 8;
  const [conf, boato] = set.marks;
  // a luz de cada marca na pedra em volta
  const lc = c.kit.light(-5.9, 4.9, -8.4, 0xffc870, 0);
  const lb = c.kit.light(5.9, 4.9, -8.4, 0xffc870, 0);
  lc.range = lb.range = 9;
  c.pronta();
  return {
    c,
    set,
    conf,
    boato,
    boca,
    mudos,
    larga,
    banco,
    // `sopro` 0..1: a luz marfim do assento; `luz` a do Poço; `ecos` 0..1 à vista
    anda(q: Quadro, o: { sopro?: number; luz?: number; ecos?: number; fala?: number } = {}) {
      set.update(q.dt, q.t + 20, { E: -1, breath: o.sopro ?? 0.2, puff: 0, luz: o.luz ?? 1, snap: true });
      mudos.update(q.t + 20, o.ecos ?? 1);
      larga.intensity = 26 * (o.luz ?? 1);
      lc.intensity = 30 * conf.level();
      lb.intensity = 30 * boato.level();
    },
  };
}

// ══ O POÇO ══ a sala 1 do jogo e a boca lá em cima (rooms/vestibulo.ts), com ela na mureta. Os olhos dele e os enquadramentos são os da abertura (engine/opening.ts)
const RIM_OUT = 1.63;
export function* lugarPoco(palco: Palco, o: { ela?: boolean } = {}) {
  const c = new Cena(palco, palco.cenas);
  const sala = palco.monta((ctx) => buildVestibulo(ctx, 1));
  palco.grupo.remove(sala.group);
  c.g.add(sala.group);
  yield;
  const ela = o.ela === false ? null : fazEla(c, { vento: 0.7, contraluz: true });
  if (ela) yield* chega(ela.ready);
  const W = sala.wellTop!.clone();
  const sh = sala.shaft!.clone().setY(sala.shaft!.y - 2.5);
  if (ela) {
    ela.group.position.set(W.x, W.y, W.z + RIM_OUT + 0.12);
    ela.group.rotation.y = Math.PI;
  }
  const ar: Ar = { cor: new THREE.Color(sala.fog.color).getHex(), perto: sala.fog.near, longe: sala.fog.far, luz: sala.ambient.color, forca: sala.ambient.intensity, paleta: 1 };
  return { c, sala, ela, W, sh, ar, olhos: V(sh.x + 0.1, 1.6, sh.z - 0.45), press: 0.11 };
}
