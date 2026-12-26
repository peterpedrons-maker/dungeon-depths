// O MOTOR DE LUZ (DESIGN.md §64): as luzes reais emprestadas às chamas mais relevantes, as sombras (as mais perto) e o som do fogo.
// Saiu do scene.ts (DESIGN.md §145); o estado do motor chega pelo contexto (cx).
import * as THREE from 'three';
import { Sfx } from '../audio';
import { lightEnv, type Emitter } from '../kit';
import { configStore } from '../../story/config';
import type { Room } from '../types';
import type { Slot } from './kinds';
import type { Corpo } from '../corpo';

// quantas luzes por qualidade (Configurações → Imagem)
export const BUDGET: Record<string, { pool: number }> = {
  alta: { pool: 12 },
  media: { pool: 10 },
  baixa: { pool: 6 },
};
// AS SOMBRAS (Configurações → Imagem → Sombras; DESIGN.md §66): quantas chamas fazem sombra, o tamanho do mapa (nitidez), a borda (suave =
// PCF, que o pontilhado do pós-processo transforma numa penumbra de pixel; dura = o filtro básico) e o mapa da luz principal da sala
// (a fresta da lua, a chama do nicho). `perFrame`: quantos mapas podem ser refeitos por quadro quando o jogador se mexe.
// `ao`: a força da oclusão de ambiente no pós-processo (os cantos e o pé dos objetos mais escuros; barata, porque a imagem é pequena)
export const SHADOWS: Record<string, { n: number; size: number; pcf: boolean; radius: number; room: number; perFrame: number; ao: number }> = {
  altas: { n: 4, size: 512, pcf: true, radius: 2.5, room: 1024, perFrame: 2, ao: 1 },
  medias: { n: 2, size: 256, pcf: true, radius: 1.6, room: 512, perFrame: 1, ao: 0.85 },
  baixas: { n: 1, size: 256, pcf: false, radius: 1, room: 0, perFrame: 1, ao: 0.7 },
  desligadas: { n: 0, size: 256, pcf: false, radius: 1, room: 0, perFrame: 0, ao: 0 },
};

// o que o trecho usa do createScene (getters e setters lá no scene.ts)
export interface LightsCtx {
  readonly activeRooms: Set<number>;
  readonly body: THREE.Group<THREE.Object3DEventMap>;
  readonly corpo: Corpo;
  budget: { pool: number; };
  readonly camera: THREE.PerspectiveCamera;
  readonly lightScale: () => number;
  readonly panOf: (wx: number, wz: number) => number;
  readonly renderer: THREE.WebGLRenderer;
  readonly rooms: Room[];
  readonly scene: THREE.Scene<THREE.Object3DEventMap>;
  readonly sfx: Sfx;
  shadowCfg: { n: number; size: number; pcf: boolean; radius: number; room: number; perFrame: number; ao: number; };
  shadowsDirty: boolean;
  slots: Slot[];
  sslots: (Slot & { fresh: boolean; lastBody: THREE.Vector3; lastDie: THREE.Vector3; pose?: number })[];
  readonly toW: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  readonly worldDie: THREE.Group<THREE.Object3DEventMap>;
  // (§239) as luzes da VIAGEM (a lanterna da cabine e o líquen do poço; posição no MUNDO): entram no mesmo rodízio das chamas das salas, sem
  // luz nova na cena (o número de luzes não muda, os programas não recompilam). `so`: a cabine dentro do poço fechado, só elas contam
  readonly luzesViagem: () => { luzes: readonly Emitter[]; so: boolean; ja?: boolean } | null; // (`ja`, os finais: um corte de câmera, as luzes trocam de lugar neste quadro)
}

export function createLights(cx: LightsCtx) {
  // ── O MOTOR DE LUZ (DESIGN.md §64): luzes reais emprestadas às chamas mais relevantes (perto e fortes). Toda chama perto do jogador acende
  // o próprio pedaço da sala; as mais perto ganham SOMBRA de verdade (mapa pequeno, filtro duro, combina com o pixel); as longe ficam com um
  // brilho barato na parede (o kit apaga esse brilho quando a luz de verdade chega: `Emitter.lit`). Quantas luzes e sombras: a qualidade escolhe.
  // O número de luzes só muda quando a qualidade muda (assim os shaders não recompilam ao trocar de sala).
  let POOL = cx.budget.pool;
  let SHADOW_POOL = cx.shadowCfg.n;
  const buildLightPools = (q: string, sh: string) => {
    cx.budget = BUDGET[q] ?? BUDGET.alta;
    cx.shadowCfg = SHADOWS[sh] ?? SHADOWS.altas;
    POOL = cx.budget.pool;
    SHADOW_POOL = cx.shadowCfg.n;
    const type = cx.shadowCfg.pcf ? THREE.PCFShadowMap : THREE.BasicShadowMap;
    if (cx.renderer.shadowMap.type !== type) {
      cx.renderer.shadowMap.type = type;
      cx.scene.traverse((o) => {
        const m = (o as THREE.Mesh).material;
        if (m) for (const x of Array.isArray(m) ? m : [m]) x.needsUpdate = true;
      });
    }
    for (const sl of [...cx.slots, ...cx.sslots]) {
      cx.scene.remove(sl.light);
      sl.light.dispose();
    }
    cx.slots = Array.from({ length: POOL }, () => {
      const light = new THREE.PointLight(0xffffff, 0, 0, 2);
      cx.scene.add(light);
      return { light, em: null, room: 0, w: 0, leaving: false };
    });
    cx.sslots = Array.from({ length: SHADOW_POOL }, () => {
      const light = new THREE.PointLight(0xffffff, 0, 0, 2);
      light.castShadow = true;
      light.shadow.mapSize.set(cx.shadowCfg.size, cx.shadowCfg.size);
      light.shadow.radius = cx.shadowCfg.radius;
      light.shadow.camera.near = 0.08;
      light.shadow.camera.far = 12;
      // (mapa maior: menos desvio, e a sombra encosta no objeto em vez de "descolar" do pé dele)
      light.shadow.bias = cx.shadowCfg.size >= 512 ? -0.003 : -0.006;
      light.shadow.normalBias = cx.shadowCfg.size >= 512 ? 0.012 : 0.02;
      light.shadow.autoUpdate = false;
      cx.scene.add(light);
      return { light, em: null, room: 0, w: 0, leaving: false, fresh: false, lastBody: new THREE.Vector3(), lastDie: new THREE.Vector3() };
    });
  };
  buildLightPools(configStore.get().quality, configStore.get().shadows);
  let shadowTurn = 0;
  let lightTick = 0;
  const wp = new THREE.Vector3();
  // (a sala -1 é a viagem, §239: a posição já está no mundo)
  const posW = (room: number, v: THREE.Vector3, out: THREE.Vector3) => (room < 0 ? out.copy(v) : cx.toW(room, v, out));
  const updateLights = (dt: number) => {
    lightTick -= dt;
    const lv = cx.luzesViagem();
    if (lv?.ja) {
      lightTick = 0;
      for (const sl of [...cx.slots, ...cx.sslots]) (sl.em = null), (sl.w = 0), (sl.leaving = false);
    }
    if (lightTick <= 0) {
      lightTick = 0.1;
      const cand: { e: Emitter; room: number; score: number }[] = [];
      if (!lv?.so)
        cx.activeRooms.forEach((i) => {
          for (const e of cx.rooms[i].emitters) {
            if (e.intensity < 0.5) continue;
            cx.toW(i, e.pos, wp);
            cand.push({ e, room: i, score: e.intensity / (1 + wp.distanceToSquared(cx.camera.position)) });
          }
        });
      // (§239: as da viagem, já no mundo; `room` -1)
      if (lv) for (const e of lv.luzes) if (e.intensity >= 0.5) cand.push({ e, room: -1, score: e.intensity / (1 + e.pos.distanceToSquared(cx.camera.position)) });
      cand.sort((p, q) => q.score - p.score);
      // as chamas marcadas mais fortes vão para as luzes com sombra; as outras (e todas, sem sombras) para o pool comum
      const shadowTop = SHADOW_POOL > 0 ? cand.filter((c) => c.e.shadow).slice(0, SHADOW_POOL) : [];
      cx.sslots.forEach((sl) => {
        if (sl.em && !shadowTop.some((c) => c.e === sl.em)) sl.leaving = true;
      });
      for (const c of shadowTop) {
        const had = cx.sslots.find((sl) => sl.em === c.e);
        if (had) {
          had.leaving = false;
          continue;
        }
        const free = cx.sslots.find((sl) => !sl.em);
        if (free) {
          free.em = c.e;
          free.room = c.room;
          free.w = lv?.ja ? 1 : 0;
          free.leaving = false;
          free.fresh = true;
        }
      }
      // (DESIGN.md §211) quem entrou no topo das sombras mas ainda não achou luz com sombra (a que sai ainda está apagando) fica com uma luz
      // comum até lá: antes ela ficava sem luz nenhuma por uns quadros, e a chama "piscava" quando o jogador andava e a ordem mudava
      const top = cand.filter((c) => !cx.sslots.some((sl) => sl.em === c.e && !sl.leaving)).slice(0, POOL);
      cx.slots.forEach((sl) => {
        if (sl.em && !top.some((c) => c.e === sl.em)) sl.leaving = true; // saiu do top: apaga aos poucos
      });
      for (const c of top) {
        if (cx.slots.some((sl) => sl.em === c.e)) continue;
        const free = cx.slots.find((sl) => !sl.em);
        if (free) {
          free.em = c.e;
          free.room = c.room;
          free.w = lv?.ja ? 1 : 0;
          free.leaving = false;
        }
      }
    }
    let fireNear = 0;
    let panSum = 0;
    let kSum = 0;
    // o fogo que se ouve: só as luzes de FOGO (laranja: braseiros, tochas, panos, canaletas) crepitam; céu, porta e a luz mágica das frases não
    const hearFire = (sl: Slot) => {
      const c = sl.em!.color;
      const ouve = sl.em!.ouve ?? 1; // (um fogo de luz mais clara, que a cor não acusa, diz ele mesmo quanto se ouve)
      if (sl.em!.ouve === undefined && (((c >> 16) & 255) < 0xf0 || ((c >> 8) & 255) > 0xa8)) return;
      const k = ouve * sl.w * Math.min(1, sl.em!.intensity / (40 * (1 + 0.12 * sl.light.position.distanceToSquared(cx.camera.position))));
      fireNear = Math.max(fireNear, k);
      // o lado do som: a média dos fogos, pesada pelo quanto cada um se ouve (dois iguais, um de cada lado, soam no meio)
      panSum += k * k * cx.panOf(sl.light.position.x, sl.light.position.z);
      kSum += k * k;
    };
    lightEnv.scale = cx.lightScale();
    // quanto cada chama já tem de luz de verdade (o kit esconde o brilho falso dela na mesma medida)
    cx.activeRooms.forEach((i) => {
      for (const e of cx.rooms[i].emitters) e.lit = 0;
    });
    for (const sl of cx.slots) {
      if (!sl.em) {
        sl.light.intensity = 0;
        continue;
      }
      sl.w += (sl.leaving ? -1 : 1) * dt * 7;
      if (sl.leaving && sl.w <= 0) {
        sl.em = null;
        sl.w = 0;
        sl.light.intensity = 0;
        continue;
      }
      sl.w = Math.min(1, sl.w);
      posW(sl.room, wp.copy(sl.em.pos).add(sl.em.jit), sl.light.position);
      sl.light.color.setHex(sl.em.color);
      sl.light.distance = sl.em.range;
      sl.light.intensity = sl.em.intensity * sl.w * cx.lightScale();
      sl.em.lit = Math.max(sl.em.lit, sl.w);
      hearFire(sl);
    }
    // as luzes com sombra: só se movem (o tremor da chama) quando o mapa delas é refeito, para a sombra nunca "descolar" da luz.
    // Rodízio: `perFrame` mapas por quadro (os recém-chegados na hora)
    const turn0 = shadowTurn;
    shadowTurn = SHADOW_POOL ? (shadowTurn + cx.shadowCfg.perFrame) % SHADOW_POOL : 0;
    cx.shadowsDirty = false;
    cx.sslots.forEach((sl, k) => {
      if (!sl.em) {
        sl.light.intensity = 0;
        return;
      }
      sl.w += (sl.leaving ? -1 : 1) * dt * 5;
      if (sl.leaving && sl.w <= 0) {
        sl.em = null;
        sl.w = 0;
        sl.light.intensity = 0;
        return;
      }
      sl.w = Math.min(1, sl.w);
      // o mapa da sombra só é refeito quando precisa: luz recém-chegada, ou o jogador/o dado se mexeram perto dela (parado, custo zero)
      posW(sl.room, sl.em.pos, sl.light.position);
      const cam = sl.light.shadow.camera as THREE.PerspectiveCamera;
      const perto = sl.em.sombraDe ?? 0.08;
      const longe = sl.em.sombraAte ?? 12;
      if (cam.near !== perto || cam.far !== longe) (cam.near = perto), (cam.far = longe), cam.updateProjectionMatrix();
      // (uma luz rasante de muito longe risca o chão com a sombra dele mesmo: mais desvio)
      const desvio = (cx.shadowCfg.size >= 512 ? -0.003 : -0.006) * (longe > 40 ? 4 : 1);
      if (sl.light.shadow.bias !== desvio) sl.light.shadow.bias = desvio;
      const near = sl.light.position.distanceToSquared(cx.body.position) < 100 || sl.light.position.distanceToSquared(cx.worldDie.position) < 100;
      const moved = near && (sl.pose !== cx.corpo.versao() || sl.lastBody.distanceToSquared(cx.body.position) > 0.0025 || sl.lastDie.distanceToSquared(cx.worldDie.position) > 0.0025);
      // (`mexe`: a sala avisa que alguém que ela move, um personagem, saiu do lugar; sem isto a sombra dele ficava parada na parede)
      if (sl.fresh || ((moved || sl.em.mexe) && (k - turn0 + SHADOW_POOL) % SHADOW_POOL < cx.shadowCfg.perFrame)) {
        sl.light.shadow.needsUpdate = true;
        sl.fresh = false;
        sl.em.mexe = false;
        sl.pose = cx.corpo.versao();
        sl.lastBody.copy(cx.body.position);
        sl.lastDie.copy(cx.worldDie.position);
        cx.shadowsDirty = true;
      }
      sl.light.color.setHex(sl.em.color);
      sl.light.distance = sl.em.range;
      sl.light.intensity = sl.em.intensity * sl.w * cx.lightScale();
      sl.em.lit = Math.max(sl.em.lit, sl.w);
      hearFire(sl);
    });
    cx.sfx.fire(fireNear * cx.lightScale(), kSum > 0 ? panSum / kSum : 0); // (no escuro da Casa o fogo também cala)
  };
  return { buildLightPools, updateLights };

}
