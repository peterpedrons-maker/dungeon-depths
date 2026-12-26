// OS DOIS PORTÕES DA ESCADA DE SERVIÇO DO POÇO, DE VOLTA COM O NÃO (docs/cap6/puzzles.md §19; docs/REGRAS_FACES.md §7). Só com ?cap6=1.
// O do PÉ é de «Sempre Embaixo da Luz» (rooms/c3sempreembaixo.ts); o do ALTO, da ponte 5→6, que a Varanda monta (rooms/c3ponte.ts). A regra e as medidas:
// ../escadaRegra.js. Aqui: o pilar com FECHAR talhado nas duas faces, a folha que corre para dentro da parede, o trinco do lado da escada e a coisa riscável.
// O estado é um só, visto das duas salas: o dado é da sala de quem o arremessa, e o portão do alto se risca da ponte e dos últimos degraus.
import * as THREE from 'three';
import type { Kit } from '../kit';
import { DA, DEG, DESVIO, ESPIRAL, PORTOES, aberto, deDentro, type PortaoId } from '../escadaRegra';
import type { EstadoNao } from '../naoRegra';
import { Batch } from '../peso';
import { c3Mats } from './c3kit';
import type { Box, Ctx, Interactable, Rect, Riscavel } from '../types';
import { T } from '../../i18n';

export const CORRIMAO = { de: 7, ate: 61, raio: 4.31, alto: 0.88 }; // fim do CORRIMAO
const MARCO = { pe: 'escada3pe', alto: 'escada3alto' } as const;
// o que cada sala sabe da palavra (a sala que a tem riscada): refeito quando a sala é montada
const riscas: Record<PortaoId, Map<string, EstadoNao>> = { pe: new Map(), alto: new Map() };
const estadoDe = (id: PortaoId): EstadoNao => [...riscas[id].values()].find((e) => e === 'nao') ?? [...riscas[id].values()].find((e) => e !== 'e') ?? 'e';
export const portaoAberto = (ctx: Ctx, id: PortaoId) => aberto({ preso: ctx.flag(MARCO[id]), estado: estadoDe(id) });

type Sala = 'poco' | 'varanda';
const LOCAL = { poco: [0, 0, 0], varanda: [-DESVIO.x, -DESVIO.y, -DESVIO.z] } as const;
const cx3 = (s: Sala, c: number[]): Box => {
  const [x, y, z] = LOCAL[s];
  return { min: new THREE.Vector3(c[0] + x, c[1] + y, c[2] + z), max: new THREE.Vector3(c[3] + x, c[4] + y, c[5] + z) };
};

// A PALAVRA, riscável desta sala
export function palavraDoPortao(ctx: Ctx, sala: Sala, id: PortaoId): () => Riscavel {
  riscas[id].delete(sala);
  const P = PORTOES[id];
  const [ox, oy, oz] = LOCAL[sala];
  const alvo = new THREE.Vector3();
  const r: Riscavel = {
    id: `fechar-${id}`,
    caixa: cx3(sala, P.palavra.caixa),
    solido: [cx3(sala, P.vao)],
    semPontos: true, // (o portão não some: abre)
    alvo,
    riscar: (on) => void riscas[id].set(sala, on ? 'nao' : 'e'),
    espera: (on) => void (on && riscas[id].set(sala, 'espera')),
  };
  return () => {
    // (a mira gruda na face que ele vê)
    const z = ctx.player.pos.z - oz;
    const [a, b] = P.palavra.faces;
    alvo.set(P.palavra.x + ox, P.palavra.y + oy, (z < (a + b) / 2 ? a - 0.05 : b + 0.05) + oz);
    return r;
  };
}

export interface Portao {
  rects(): Rect[];
  trinco: Interactable;
  update(dt: number): void;
}
// O PORTÃO, na sala dona. `folha`: o ferro que corre; `barra`: a caixa dele para o dado (a mesma instância que está nas `boxes` da sala)
export function makePortao(o: { ctx: Ctx; kit: Kit; sala: Sala; id: PortaoId; folha: THREE.Object3D; barra: Box; ferro: THREE.Material; seed: number }): Portao {
  const { ctx, kit, sala, id, folha, barra } = o;
  const P = PORTOES[id];
  const [ox, oy, oz] = LOCAL[sala];
  const { palavra, vao } = P;
  for (const [k, z] of palavra.faces.entries()) {
    const ins = kit.inscribe({ words: ['fechar'], x: palavra.x + ox, y: palavra.y + oy, z: z + oz + (k ? 0.012 : -0.012), nx: 0, nz: k ? 1 : -1, size: 0.25, age: 0.06, seed: o.seed + k });
    kit.surfaces.push(...ins.panels.map((p) => p.mesh)); // (na ponte nada é superfície: sem isto, não se posicionava o dado na palavra)
  }
  // o TRINCO: a chapa de ferro chumbada na parede e a língua, que cai no caminho da folha (dentro da parede) e não a deixa voltar
  const tr = new THREE.Vector3(P.trinco[0] + ox, P.trinco[1] + oy, P.trinco[2] + oz);
  const M = c3Mats();
  const D = P.dentro;
  const peca = (g: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    p.position.set(x, y, z);
    g.add(p);
    return p;
  };
  const junta = (g: THREE.Group) => {
    const b = new Batch();
    b.addGroup(g);
    g.clear();
    g.add(...b.flush(kit, false)); // (uma malha por material)
  };
  const caixa = new THREE.Group();
  peca(caixa, o.ferro, 0.12, 0.4, 0.2, -0.06, 0.03, 0); // (a chapa, metida na pedra)
  for (const y of [-0.13, 0.19]) for (const z of [-0.07, 0.07]) peca(caixa, M.chain, 0.02, 0.035, 0.035, 0.008, y, z); // (os rebites)
  for (const z of [-0.055, 0.055]) peca(caixa, o.ferro, 0.12, 0.11, 0.03, 0.05, 0, z); // (as duas orelhas do eixo)
  peca(caixa, M.chain, 0.035, 0.035, 0.18, 0.075, 0, 0); // (o eixo)
  peca(caixa, o.ferro, 0.1, 0.03, 0.05, 0.05, 0.2, D * 0.1); // (o descanso, onde a língua encosta enquanto espera)
  junta(caixa);
  caixa.position.copy(tr);
  // a LÍNGUA: uma barra de ferro com o punho de madeira. De pé, espera; caída, atravessa-se no caminho da folha
  const lingua = new THREE.Group();
  peca(lingua, M.chain, 0.04, 0.2, 0.06, 0, 0.08, 0);
  const punho = new THREE.MeshLambertMaterial({ color: 0x4c483f }); // (madeira cinzenta: a castanha, com a luz do NÃO por perto, ia para o laranja das brasas)
  peca(lingua, punho, 0.06, 0.15, 0.075, 0, 0.25, 0);
  peca(lingua, o.ferro, 0.07, 0.03, 0.085, 0, 0.17, 0);
  peca(lingua, o.ferro, 0.07, 0.035, 0.085, 0, 0.335, 0);
  junta(lingua);
  lingua.position.copy(tr).add(new THREE.Vector3(0.075, 0, 0));
  for (const m of [caixa, lingua]) {
    m.userData.noCollide = true;
    kit.group.add(m);
  }
  const x0 = folha.position.x;
  const corre = vao[3] - vao[0] + 0.12; // (para dentro da parede, a leste)
  const by = [barra.min.y, barra.max.y];
  const meio = new THREE.Vector3((vao[0] + vao[3]) / 2 + ox, (vao[1] + vao[4]) / 2 + oy, (vao[2] + vao[5]) / 2 + oz);
  let k = portaoAberto(ctx, id) ? 1 : 0;
  let q = ctx.flag(MARCO[id]) ? 1 : 0; // (a língua)
  let era = k === 1;
  const perto = () => Math.hypot(ctx.player.pos.x - meio.x, ctx.player.pos.z - meio.z) < 9 && Math.abs(ctx.feetY() - meio.y) < 5;
  const poe = () => {
    const u = k * k * (3 - 2 * k);
    folha.position.x = x0 - corre * u;
    folha.visible = k < 1; // (toda dentro da parede)
    const livre = k > 0.6;
    barra.min.y = livre ? -900 : by[0];
    barra.max.y = livre ? -899 : by[1];
    lingua.rotation.x = D * (0.2 - (Math.PI / 2 + 0.2) * q * q); // (cai para o lado do portão)
  };
  poe();
  if (import.meta.env.DEV) ((globalThis as Record<string, unknown>).__portoes ??= {} as Record<string, unknown>) && (((globalThis as Record<string, unknown>).__portoes as Record<string, unknown>)[id] = () => ({ k, preso: ctx.flag(MARCO[id]), aberto: portaoAberto(ctx, id), estado: estadoDe(id) }));
  return {
    // (com `top` e `bottom`: a escada passa por cima dele, uma volta depois)
    rects: () => (k > 0.6 ? [] : [[vao[0] + ox, vao[2] + oz, vao[3] + ox, vao[5] + oz, vao[4] + oy, vao[1] + oy]]),
    trinco: {
      pos: tr,
      r: 2.3, // (o do alto alcança-se também dos últimos degraus)
      label: T('Prender o portão', 'Latch the gate', 'Trabar el portón'),
      enabled: () => !ctx.flag(MARCO[id]) && portaoAberto(ctx, id) && k > 0.6 && deDentro(id, ctx.player.pos.z - oz) && Math.abs(ctx.feetY() - (vao[1] + oy)) < 1.2,
      use: () => {
        if (!ctx.milestone(MARCO[id])) return;
        ctx.sfx('latchShut', undefined, tr);
        if (ctx.flag('escada3pe') && ctx.flag('escada3alto')) ctx.milestone('escada3'); // (as duas pontas: o caminho entra no mapa)
      },
    },
    update(dt) {
      const ab = portaoAberto(ctx, id);
      if (ab !== era) {
        era = ab;
        if (perto()) ctx.sfx(ab ? 'latchOpen' : 'latchShut', 'grade', meio);
      }
      const ka = k;
      const qa = q;
      k = Math.max(0, Math.min(1, k + (ab ? dt : -dt) / 0.6));
      if (ctx.flag(MARCO[id])) q = Math.min(1, q + dt / 0.18);
      if (k !== ka || q !== qa) poe();
    },
  };
}

// O CORRIMÃO, do lado do poço: um ferro delgado em prumos, um a cada três degraus. Falta de propósito junto das duas palavras (`CORRIMAO`: os degraus que o têm), para nada passar à frente
// delas nem do arremesso (tools/verify_c6_portoes.mjs mede-o); e é só desenho: quem segura os pés é a regra da escada, e o dado passa por ele
export function corrimao(B: Batch) {
  const M = c3Mats();
  const { de, ate, raio, alto } = CORRIMAO;
  const em = (k: number): THREE.Vector3 => {
    const a = ((ESPIRAL.a1 - DA * (k + 0.5)) * Math.PI) / 180;
    return new THREE.Vector3(ESPIRAL.cx + raio * Math.cos(a), ESPIRAL.yBot + DEG * (k + 1), ESPIRAL.cz + raio * Math.sin(a));
  };
  const pau = (a: THREE.Vector3, b: THREE.Vector3, l: number, m: THREE.Material) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(l, l, a.distanceTo(b) + l * 0.6), m);
    p.position.copy(a).add(b).multiplyScalar(0.5);
    p.lookAt(b);
    B.add(p);
  };
  const cima = (k: number) => em(k).setY(em(k).y + alto);
  for (let k = de; k < ate; k++) pau(cima(k), cima(k + 1), 0.05, M.chain);
  for (let k = de; k <= ate; k += 3) {
    const [p, q] = [em(k), cima(k)];
    pau(p, q, 0.035, M.iron);
    for (const [y, l, h] of [[0.02, 0.1, 0.04], [alto * 0.5, 0.06, 0.05]]) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(l, h, l), M.iron); // (o pé, chumbado na pisada, e o nó)
      s.position.set(p.x, p.y + y, p.z);
      s.rotation.y = -((ESPIRAL.a1 - DA * (k + 0.5)) * Math.PI) / 180;
      B.add(s);
    }
  }
  for (const k of [de, ate]) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), M.chain); // (as pontas, em botão)
    s.position.copy(cima(k));
    B.add(s);
  }
}
// o PILAR do pé (o do alto é o pedestal da balaustrada, que já lá estava): o mesmo desenho, plinto, fuste e capitel
export function pilarDoPe(B: Batch, pedra: THREE.Material): { boxes: Box[]; rect: Rect } {
  const [x0, y0, z0, x1, y1, z1] = PORTOES.pe.pilar;
  const [x, z] = [(x0 + x1) / 2, (z0 + z1) / 2];
  B.stone(x1 - x0, y1 - y0 - 0.1, z1 - z0, pedra, x, (y0 + y1 - 0.1) / 2, z);
  B.stone(x1 - x0 + 0.08, 0.1, z1 - z0 + 0.04, pedra, x, y1 - 0.05, z);
  return { boxes: [cx3('poco', PORTOES.pe.pilar), cx3('poco', [x0 - 0.04, y1 - 0.1, z0 - 0.02, x1 + 0.04, y1, z1 + 0.02])], rect: [x0, z0, x1, z1, y1] };
}
