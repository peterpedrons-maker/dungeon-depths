// A ABERTURA (DESIGN.md §32–33, refeita na §187): o dado caído que acorda (o rosto) e o Escrivão que, lá no alto do poço, se debruça, fala e
// solta o dado (startScribeDrop / updateScribeDrop), tudo visto de baixo, pelos olhos do jogador. Saiu do scene.ts (DESIGN.md §145); o estado compartilhado chega pelo contexto (cx).
import * as THREE from 'three';
import { T } from '../../i18n';
import { FACES } from '../../faces';
import { dieRostoBlend, type RostoLook } from '../dietex';
import { Sfx } from '../audio';
import { Place } from '../place';
import { dialogue } from '../../story/dialogue';
import { ui } from '../../story/ui';
import { progress } from '../../story/progress';
import { chatterStore } from '../../story/chatter';
import { wordMs } from '../../story/writing';
import type { DieState, Room } from '../types';
import type { Gesto, ScribePose } from '../scribe';
import { makeScribeRig } from '../scribeRig';
import { comPeso, naPalma, TOMBA } from '../scribeMao';
import { DIE_FACES } from './constants';

// o que o trecho usa do createScene (getters e setters lá no scene.ts)
export interface OpeningCtx {
  autoWalk: null | { x: number; z: number; speed: number };
  camTween: null | { y0: number; p0: number; y1: number; p1: number; t: number; dur: number };
  readonly clamp: (v: number, a: number, b: number) => number;
  readonly DIE_IN_HAND: number;
  readonly dieMats: THREE.MeshLambertMaterial[];
  readonly dieP: THREE.Vector3;
  dieRoom: number;
  dieState: DieState;
  dieThrown: boolean;
  readonly dieV: THREE.Vector3;
  readonly dieW: THREE.Vector3;
  dropWatch: { t: number; cb: () => void } | null;
  readonly FACE_N_LOCAL: THREE.Vector3[];
  readonly FACE_UP: THREE.Vector3[];
  readonly faceQ: (n: number) => THREE.Quaternion;
  fovCine: number;
  readonly fovBase: number;
  cineCam: null | { pos: THREE.Vector3; look: THREE.Vector3 };
  readonly camera: THREE.PerspectiveCamera;
  landQ: THREE.Quaternion | null;
  pitch: number;
  readonly places: Place[];
  readonly pos: THREE.Vector3;
  restTimer: number;
  readonly RIM_OUT: number;
  readonly rooms: Room[];
  readonly scene: THREE.Scene<THREE.Object3DEventMap>;
  readonly SCRIBE_AT: THREE.Vector3;
  scribeDie: THREE.Object3D | null;
  scribeDrop: null | { ph: number; t: number; done: () => void; thrown: boolean; pose: ScribePose; yaw: number; arrived: boolean; leanT?: number };
  readonly scribeHand: THREE.Vector3;
  readonly sfx: Sfx;
  readonly shaftWorld: () => THREE.Vector3;
  readonly sPos: THREE.Vector3;
  talkGlow: number;
  readonly talkSeq: (lines: { glyphs: string[]; pic?: string; joy?: boolean; }[], o?: { delay?: number; gap?: number; }) => number;
  thrownFace: number;
  readonly talkingNow: () => boolean;
  readonly tmpV: THREE.Vector3;
  readonly toL: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  topScribe: ReturnType<typeof makeScribeRig> | null;
  readonly toW: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  wakeHopV: number;
  readonly wellWorld: () => THREE.Vector3;
  readonly worldDie: THREE.Group<THREE.Object3DEventMap>;
  readonly worldModel: THREE.Group<THREE.Object3DEventMap>;
  readonly Y_AXIS: THREE.Vector3;
  yaw: number;
}

export function createOpening(cx: OpeningCtx) {
  // ── o ROSTO do dado caído (abertura): cai com o rosto para o jogador, de olhos fechados; acorda antes de falar ──
  let worldRosto: { i: number; b: ReturnType<typeof dieRostoBlend>; map: THREE.Texture | null; em: THREE.Texture | null } | null = null;
  const wakeFace = (i: number, q: THREE.Quaternion) => {
    endWorldRosto();
    const n = DIE_FACES[i];
    const f = FACES[n - 1];
    // quantos quartos de volta para o rosto ficar de pé (mesma conta do dado da mão, com a orientação em que ele vai parar)
    const nw = cx.FACE_N_LOCAL[i].clone().applyQuaternion(q);
    const up = cx.FACE_UP[i].clone().applyQuaternion(q);
    up.applyAxisAngle(cx.Y_AXIS, -Math.atan2(nw.x, nw.z));
    const k = Math.round(Math.atan2(up.x, up.y) / (Math.PI / 2));
    const turn = (4 - (((k % 4) + 4) % 4)) % 4;
    const b = dieRostoBlend(n, f.color, !f.unlocked, turn);
    const m = cx.dieMats[i];
    worldRosto = { i, b, map: m.map, em: m.emissiveMap };
    m.map = b.map;
    m.emissiveMap = b.glow;
    m.needsUpdate = true;
    b.set(1);
    b.setLook({ ex: 0, ey: 1, by: 1, closed: true });
  };
  // ACORDADO (Pedro, 28/12: «ele fica estático e não dá a entender que está falando»; DESIGN.md §327): dali até ir para a mão, o rosto do dado caído
  // vive. Enquanto cada símbolo se escreve no balão a boca abre e fecha em sílabas, a cada palavra as sobrancelhas sobem e o dado dá um pulinho e vira
  // um nada para o lado; em CAIR ele olha para o alto do poço; na pergunta, olha para quem joga e espera, piscando
  const V = { on: false, key: '', sylT: 0, goal: 0, mouth: 0, id: -1, t: 0, w: -1, wT: 9, blinkT: 1.6, blink: 0, yaw: 0, yawTo: 0, ex: 0, ey: 0 };
  const chaoY = new THREE.Vector3();
  const qInv = new THREE.Quaternion();
  const rostoVivo = (dt: number) => {
    if (!worldRosto || !V.on) return;
    const ch = chatterStore.get();
    const fala = cx.talkingNow() && !!ch;
    if (ch && ch.id !== V.id) Object.assign(V, { id: ch.id, t: 0, w: -1 });
    V.t += dt;
    V.wT += dt;
    // em que palavra ele está (o mesmo tempo de escrita do balão)
    let w = -1;
    if (fala) {
      let at = 0.15;
      ch.glyphs.forEach((g, i) => {
        if (V.t >= at) w = i;
        at += wordMs(g) / 1000;
      });
    }
    if (w >= 0 && w !== V.w) {
      V.wT = 0;
      V.sylT = 0;
      cx.wakeHopV = 1.5;
      V.yawTo = (w % 2 ? -1 : 1) * 0.09;
    }
    if (!fala) V.yawTo = 0;
    V.w = w;
    // a boca: sílabas
    if (w >= 0) {
      V.sylT -= dt;
      if (V.sylT <= 0) {
        V.sylT = 0.1 + Math.random() * 0.11;
        V.goal = V.goal > 1 ? 0 : Math.random() < 0.2 ? 2 : 3.1 + Math.random(); // (abaixo de 3 pixels o vão some no brilho do ouro)
      }
    } else V.goal = 0;
    V.mouth += (V.goal - V.mouth) * (1 - Math.exp(-dt * 26));
    // o piscar: de tempos em tempos, e nunca no meio de uma palavra que começou agora
    V.blinkT -= dt;
    if (V.blinkT <= 0 && V.wT > 0.4) {
      V.blinkT = 2 + Math.random() * 2.6;
      V.blink = 0.13;
    }
    V.blink -= dt;
    // o olhar: CAIR leva os olhos para cima (de onde ele veio); o resto é para quem joga
    const id = w >= 0 ? ch!.glyphs[w] : '';
    const triste = !!ch?.glyphs.includes('cair');
    const k = 1 - Math.exp(-dt * 14);
    V.ex += ((id === 'voce' ? 0 : id === 'cair' ? -1.4 : 0) - V.ex) * k;
    V.ey += ((id === 'cair' ? -3 : 0) - V.ey) * k;
    const salto = V.wT < 0.26 ? -2 : id === 'perg' ? -2 : 0;
    const cara = triste ? 'triste:1' : 'curioso:2';
    const look: RostoLook = {
      ex: Math.round(V.ex), ey: Math.round(V.ey), by: salto, closed: V.blink > 0, mo: Math.round(V.mouth), mw: V.mouth > 0.5 && V.w % 2 ? -1 : 0,
      pb: cara, pe: triste ? 'neutro:0' : 'curioso:1', pm: fala || triste ? 'neutro:0' : 'curioso:2',
    };
    if (id === 'cair' || id === 'voce' || fala) look.pe = 'neutro:0'; // (falando, ele olha de frente)
    const key = JSON.stringify(look);
    if (key !== V.key) {
      V.key = key;
      worldRosto.b.setLook(look);
    }
    // o corpo: vira um nada em volta do prumo, sem sair do chão
    V.yaw += (V.yawTo - V.yaw) * (1 - Math.exp(-dt * 9));
    chaoY.copy(cx.Y_AXIS).applyQuaternion(qInv.copy(cx.worldDie.quaternion).invert());
    cx.worldModel.quaternion.setFromAxisAngle(chaoY, V.yaw);
  };
  const endWorldRosto = () => {
    V.on = false;
    cx.worldModel.quaternion.identity();
    if (!worldRosto) return;
    const m = cx.dieMats[worldRosto.i];
    m.map = worldRosto.map;
    m.emissiveMap = worldRosto.em;
    m.needsUpdate = true;
    worldRosto.b.dispose();
    worldRosto = null;
  };
  const startScribeDrop = (done: () => void) => {
    const sh = cx.shaftWorld();
    if (!cx.topScribe) {
      cx.topScribe = makeScribeRig({ fog: false, wind: 0.7 }); // (lá fora venta: a roupa mexe mesmo com ele parado, DESIGN.md §114)
      // sem a névoa da sala e com o manto um pouco aceso: de baixo, a silhueta (capuz, vazio do rosto, braço) se lê contra o céu
      cx.topScribe.group.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.MeshLambertMaterial | undefined;
        if (!m) return;
        m.fog = false; // lá em cima ele se lê nítido contra a névoa (as cores dele já vêm do modelo)
        m.needsUpdate = true;
      });
      // CONTRALUZ (DESIGN.md §187): lá de baixo ele está contra o céu claro, sem luz que o alcance pela frente. O pano perde metade do brilho
      // próprio (0,25 → 0,12): o manto vira quase silhueta, o debrum dourado do capuz e as faixas da manga ainda desenham a forma, e os olhos
      // (que não dependem de luz) ficam como a coisa mais clara dele
      const top = cx.topScribe;
      void top.ready.then(() =>
        top.group.traverse((o) => {
          const m = (o as THREE.Mesh).material;
          if (m instanceof THREE.MeshLambertMaterial && m.emissiveMap) m.emissiveIntensity = 0.12;
        }),
      );
      cx.topScribe.group.scale.setScalar(1.0); // ~2,2 m com o capuz pontudo
      cx.scene.add(cx.topScribe.group);
      cx.scribeDie = cx.worldModel.clone();
      cx.topScribe.hand.add(cx.scribeDie);
      cx.scribeDie.position.set(0, 0, 0);
      cx.scribeDie.scale.setScalar(cx.DIE_IN_HAND); // na mão dele, do tamanho de um dado grande de verdade (no mundo ele tem 42 cm)
    }
    cx.topScribe.setAlpha(0); // ainda não chegou
    cx.scribeDie!.visible = false; // o dado está guardado dentro do manto
    cx.sfx.play('shaftRumble');
    ui.setBars(true);
    // um tranco curto da cabeça na direção do barulho (desconfiado), e fica parado um instante
    const wx = sh.x - cx.pos.x;
    const wz = sh.z - cx.pos.z;
    const y1 = Math.atan2(-wx, -wz);
    const dy = Math.atan2(Math.sin(y1 - cx.yaw), Math.cos(y1 - cx.yaw));
    cx.camTween = { y0: cx.yaw, p0: cx.pitch, y1: cx.yaw + Math.sign(dy || 1) * 0.32, p1: cx.pitch + 0.12, t: 0, dur: 0.25 };
    cx.scribeDrop = { ph: 0, t: 0, done, thrown: false, pose: {}, yaw: Math.PI, arrived: true };
    aimOn = false;
  };
  const lookPitch = (wx: number, wy: number, wz: number) => Math.atan2(wy - cx.pos.y, Math.hypot(wx - cx.pos.x, wz - cx.pos.z));
  const lookYaw = (wx: number, wz: number) => {
    const y1 = Math.atan2(-(wx - cx.pos.x), -(wz - cx.pos.z));
    return cx.yaw + Math.atan2(Math.sin(y1 - cx.yaw), Math.cos(y1 - cx.yaw));
  };
  const releaseDie = () => {
    const S = cx.scribeDrop!;
    S.thrown = true;
    cx.scribeDie!.visible = false;
    cx.scribeDie!.getWorldPosition(cx.scribeHand);
    cx.dieRoom = 0;
    cx.toL(0, cx.scribeHand, cx.dieP);
    {
      // garante que ele cai por DENTRO da coluna do poço (senão bateria na borda)
      const sl = cx.rooms[0].shaft!;
      const ox = cx.dieP.x - sl.x;
      const oz = cx.dieP.z - sl.z;
      const od = Math.hypot(ox, oz);
      if (od > 0.9) {
        // (só por segurança) nunca fora da boca do poço; normalmente ele já sai da mão por cima do furo e cai guiado para o meio
        cx.dieP.x = sl.x + (ox / od) * 0.9;
        cx.dieP.z = sl.z + (oz / od) * 0.9;
      }
    }
    cx.dieV.set(0, -0.3, 0);
    cx.dieW.set(4, 2.5, -3.5);
    cx.toW(0, cx.dieP, cx.worldDie.position);
    cx.worldModel.scale.setScalar(cx.DIE_IN_HAND); // sai da mão no tamanho da mão; cresce enquanto cai (parece só a perspectiva: ele vem na direção da câmera)
    cx.worldDie.visible = true;
    cx.thrownFace = 3;
    // onde ele vai parar: a face do Fogo para cima, de frente para o jogador (o giro da queda vai se acomodando nessa posição)
    cx.landQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)).multiply(cx.faceQ(cx.thrownFace));
    // ...e com uma face LATERAL virada exatamente para o jogador: nela, o ROSTO, de olhos fechados (ele cai "desmaiado" e só acorda depois)
    {
      const sl0 = cx.rooms[0].shaft!;
      const [landX, landZ] = cx.places[0].xz(sl0.x + 0.05, sl0.z + 0.3);
      const aP = Math.atan2(cx.pos.x - landX, cx.pos.z - landZ);
      let best = -1;
      let bestA = 0;
      cx.FACE_N_LOCAL.forEach((n, i) => {
        const nw = n.clone().applyQuaternion(cx.landQ!);
        if (Math.abs(nw.y) > 0.5) return;
        const a = Math.atan2(nw.x, nw.z);
        const d = Math.abs(Math.atan2(Math.sin(aP - a), Math.cos(aP - a)));
        if (best < 0 || d < bestA) {
          best = i;
          bestA = d;
        }
      });
      if (best >= 0) {
        const nw = cx.FACE_N_LOCAL[best].clone().applyQuaternion(cx.landQ);
        cx.landQ.premultiply(new THREE.Quaternion().setFromAxisAngle(cx.Y_AXIS, aP - Math.atan2(nw.x, nw.z)));
        wakeFace(best, cx.landQ);
      }
    }
    cx.dieThrown = true;
    cx.dieState = 'flying';
    cx.restTimer = 0;
    cx.sfx.play('shaftFall');
    cx.dropWatch = { t: 0, cb: () => cx.scribeDrop && ((cx.scribeDrop.ph = 9), (cx.scribeDrop.t = 0)) };
  };
  // (o olhar do jogador mira devagar um ponto do mundo, sem sair do corpo: a abertura toda é vista lá de baixo, DESIGN.md §187)
  const aim = new THREE.Vector3();
  // onde ele estende a mão com o dado (nas coordenadas dele: o braço erguido para fora da borda, sobre a boca do poço, e de lado, para que de
  // baixo a manga e o dado fiquem contra o céu e não na frente do capuz; o braço dele não alcança o meio do furo e se estica até onde dá)
  const HOLD_AT: [number, number, number] = [-0.5, 1.24, 1.25];
  const EIXO_X = new THREE.Vector3(1, 0, 0);
  const giroDoDado = new THREE.Quaternion();
  let aimOn = false;
  let aimRate = 2;
  // o zoom do olhar lá para cima (o círculo de céu enche a tela; ele, contra o céu). Na tela larga e baixa do celular deitado, um pouco mais
  // fechado: lá ele ficava pequeno demais
  let FOV_UP = 11;
  const LONGE_ESCRIVAO = 4.5; // (a câmera da queda nunca sobe mais que isto abaixo da boca do poço: ele não aparece de perto)
  const updateScribeDrop = (dt: number, t: number) => {
    rostoVivo(dt);
    const S = cx.scribeDrop;
    if (!S) return;
    const W = cx.wellWorld();
    const sh = cx.shaftWorld();
    const go = (ph: number) => {
      S.ph = ph;
      S.t = 0;
    };
    // ── o que acontece a cada quadro, mesmo durante conversas e movimentos de câmera ──
    // DO PONTO DE VISTA DO JOGADOR (DESIGN.md §187): nada de câmera lá fora. Ele está na boca do poço, encostado na mureta e virado para o furo;
    // de pé, a mureta o esconde de quem está lá embaixo; ele só aparece quando se debruça
    if (cx.topScribe && S.ph >= 4) {
      cx.sPos.copy(cx.SCRIBE_AT).add(W);
      cx.topScribe.group.position.copy(cx.sPos);
      cx.topScribe.group.rotation.set(0, Math.PI, 0);
      // o dado vem em cima da palma, com os dedos à volta: de baixo, vê-se a mão clara contra o preto dele (por baixo da palma, tapava-a toda). No fim, a mão inclina-se, ele escorrega
      // pelos dedos e cai (o instante da queda é o mesmo)
      const tomba = S.ph === 6 ? THREE.MathUtils.smoothstep(S.t, 2.2, 3.1) : S.ph >= 7 ? 1 : 0;
      const { p, vira } = naPalma(cx.DIE_IN_HAND / 2, tomba);
      const comEle = !!cx.scribeDie?.visible;
      const D: Gesto | undefined = S.pose.hold ? { forma: comEle ? 'palma' : 'larga', vira: comPeso(vira, S.pose.hold), leva: comEle ? { p, q: giroDoDado.setFromAxisAngle(EIXO_X, tomba * TOMBA), meio: cx.DIE_IN_HAND / 2 } : undefined } : undefined;
      cx.topScribe.animate(dt, t, { ...S.pose, maos: { D }, cotovelo: [-1.2, 0.9, 0.1], press: cx.SCRIBE_AT.z - cx.RIM_OUT - 0.01, ledgeY: 0.8 });
      if (cx.scribeDie) cx.scribeDie.position.set(...p), cx.scribeDie.quaternion.copy(giroDoDado);
      // (docs/som_escrivao.md) o tema dele, de quando o capuz começa a surgir até ele sumir atrás da mureta (a queda do dado é dentro disso: ele está lá em cima)
      if ((S.ph > 4 || S.t > 0.9) && !(S.ph === 9.2 && S.t > 2.2) && S.ph <= 9.2) cx.sfx.escrivao('longe');
    }
    if (S.ph === 8) {
      // A QUEDA (a câmera da abertura antiga, §33, pedido do Pedro na §187): desce POR BAIXO do dado, olhando para ele; o dado em cima,
      // girando, contra o círculo de céu, e as paredes do poço passando. Começa pelo menos LONGE_ESCRIVAO abaixo da boca do poço: lá em cima
      // ele fica pequeno no céu, nunca em close (antes ela nascia a 1,6 m do dado, quase colada nele)
      const dw = cx.worldDie.position;
      const kx = cx.clamp(dw.x + 0.28, sh.x - 0.6, sh.x + 0.6);
      const cz = cx.clamp(dw.z - 0.22, sh.z - 0.6, sh.z + 0.6);
      if (!cx.cineCam) {
        cx.cineCam = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
        // (é um CORTE: o campo de visão da queda entra de uma vez, sem desfazer o zoom do olhar lá para cima)
        cx.fovCine = 56;
        cx.camera.fov = 56;
        cx.camera.updateProjectionMatrix();
      }
      cx.cineCam.pos.set(kx, Math.min(dw.y - 1.6, W.y - LONGE_ESCRIVAO), cz);
      cx.cineCam.look.copy(dw);
    }
    if (aimOn && !cx.camTween && !cx.dropWatch) {
      const k = 1 - Math.exp(-dt * aimRate);
      const ty = lookYaw(aim.x, aim.z);
      cx.yaw += (ty - cx.yaw) * k;
      cx.pitch += (Math.min(1.53, lookPitch(aim.x, aim.y, aim.z)) - cx.pitch) * k;
    }
    // o capuz dele (para onde o olhar vai)
    const headAt = (out: THREE.Vector3) => (cx.topScribe ? cx.topScribe.head.getWorldPosition(out) : out.copy(W).setY(W.y + 1.2));

    if (ui.blocked() || cx.camTween) return; // as fases esperam a conversa e o movimento de câmera em curso
    S.t += dt;
    switch (S.ph) {
      case 0: // parado, escutando
        if (S.t > 0.7) {
          cx.camTween = { y0: cx.yaw, p0: cx.pitch, y1: lookYaw(sh.x, sh.z), p1: 0.02, t: 0, dur: 1.7 }; // vira devagar, desconfiado, para o poço
          go(1);
        }
        break;
      case 1:
        dialogue.say([{ who: 'thought', text: T('…Tem alguém aí?', '…Is anyone there?', '…¿Hay alguien ahí?') }], { block: true, onEnd: () => go(2) });
        S.ph = 1.5;
        break;
      case 2:
        // anda até um ponto FIXO quase embaixo do furo: quem está mais perto da porta anda mais, quem está mais longe anda menos
        cx.autoWalk = { x: sh.x + 0.1, z: sh.z - 0.45, speed: 1.6 };
        go(3);
        break;
      case 3:
        if (!cx.autoWalk) {
          // chegou: ergue os olhos devagar até a boca do poço (a luz, a trave, a corda). O zoom só vem DEPOIS, com o olhar já lá em cima
          // (pedido do Pedro: começando junto, ele "dava zoom" ainda olhando para o chão)
          cx.camTween = { y0: cx.yaw, p0: cx.pitch, y1: lookYaw(W.x, W.z), p1: lookPitch(W.x, W.y + 1.6, W.z + 0.05), t: 0, dur: 2.2 };
          go(3.5);
        }
        break;
      case 3.5:
        // (as fases só correm depois do movimento de câmera: aqui ele já está olhando para a luz) um zoom leve na boca do poço
        cx.fovCine = 44;
        if (S.t > 1.2) {
          // ele já está lá em cima, de pé atrás da mureta (de baixo não se vê): o olhar se firma no círculo de céu e o zoom aperta devagar
          S.pose = { lean: 0, rest: 0, headPitch: 0.1 };
          cx.topScribe!.setAlpha(1);
          if (cx.scribeDie) cx.scribeDie.visible = false;
          aim.set(W.x, W.y + 1.0, W.z + 0.35);
          aimOn = true;
          FOV_UP = innerWidth / Math.max(1, innerHeight) > 1.9 ? 9.5 : 11;
          aimRate = 1.6;
          cx.fovCine = 24;
          go(4);
        }
        break;
      case 4: {
        // A CABEÇA SURGE: ele se debruça devagar por cima da mureta, a mão esquerda apoiada na borda, e o capuz entra no círculo de céu,
        // olhando para baixo. O olhar acompanha o capuz e o zoom fecha nele (o jogador "foca"), sem close
        const u = THREE.MathUtils.smoothstep(S.t, 0.6, 3.4);
        S.pose = { lean: 1.05 * u, rest: Math.min(1, u * 1.6), headPitch: 0.1 + 0.25 * u };
        headAt(cx.tmpV);
        aim.set(W.x, W.y + 1.0, W.z + 0.35).lerp(cx.tmpV.set(cx.tmpV.x, cx.tmpV.y - 0.25, cx.tmpV.z + 0.18), u); // (um pouco além dele: na tela ele fica acima do meio, longe da conversa)
        if (S.t > 1.6) cx.fovCine = FOV_UP;
        if (S.t > 4.6) go(5);
        break;
      }
      case 5:
        if (S.t > 0.3) {
          dialogue.say(
            [
              { who: 'escrivao', glyphs: ['voce', 'viver', 'perg'] },
              { who: 'escrivao', glyphs: ['eu', 'dar', 'dado'] },
              { who: 'escrivao', glyphs: ['voce', 'ler'] },
              // (narrador, 19/12, docs/PENSAMENTOS_CAP1-3.md) a 1ª ligação com quem escreve: ele não entende o que foi dito, só para quem foi
              { who: 'thought', text: T('Era comigo.', 'That was meant for me.', 'Era conmigo.') },
            ],
            { block: true, onEnd: () => go(6) },
          );
          S.ph = 5.5;
        }
        break;
      case 6: {
        // O BRAÇO: a mão direita, que estava escondida atrás da mureta, vem com o dado preso nos dedos e se estende para fora da borda, sobre
        // o meio da boca do poço. Devagar, com peso; o olhar sobe um pouco, para a mão
        if (cx.scribeDie) cx.scribeDie.visible = true;
        // o dado tem um brilho fraco próprio ("Um dado… e ele brilha"): contra o céu, na mão escura dele, é o que se lê
        cx.talkGlow = 0.8 * THREE.MathUtils.smoothstep(S.t, 0, 1.2);
        S.pose = { lean: 1.05, rest: 1, headPitch: 0.4, hold: 0.02 + 0.98 * THREE.MathUtils.smoothstep(S.t, 0, 1.3), holdAt: HOLD_AT, grip: 1 };
        cx.topScribe!.hand.getWorldPosition(cx.scribeHand);
        headAt(cx.tmpV);
        aim.copy(cx.tmpV).lerp(cx.scribeHand, THREE.MathUtils.smoothstep(S.t, 0.3, 2.0) * 0.6);
        aimRate = 1.4;
        if (S.t > 3.0) go(7);
        break;
      }
      case 7:
        // um instante… e a mão se abre: o dado cai (e o olhar sai do jogador: a queda é a câmera de antes)
        S.pose = { lean: 1.05, rest: 1, headPitch: 0.4, hold: 1, holdAt: HOLD_AT, grip: 1, open: 1 };
        if (!S.thrown && S.t > 0.12) {
          releaseDie();
          aimOn = false;
          go(8);
        }
        break;
      case 8:
        // caindo (a câmera de cima): quando ele chega perto do teto da sala, corta para o olhar do jogador, que o vê bater no chão
        cx.fovCine = 56;
        S.pose = { lean: 1.05, rest: 1, headPitch: 0.55, hold: 0.25, holdAt: HOLD_AT, grip: 0, open: 1 };
        if (cx.worldDie.position.y < sh.y + 1.4) {
          cx.cineCam = null;
          const dw = cx.worldDie.position;
          cx.yaw = lookYaw(dw.x, dw.z);
          cx.pitch = lookPitch(dw.x, dw.y, dw.z);
          cx.fovCine = 0;
          go(8.5); // (o dropWatch, em frame.ts, segue o dado até o chão; parado, vem a fase 9: ele ainda está lá em cima)
        }
        break;
      case 9:
        // o dado parou no chão: o olhar volta lá para cima… e ele ainda está lá, olhando
        cx.talkGlow = 0;
        S.pose = { lean: 1.05, rest: 1, headPitch: 0.5 };
        headAt(cx.tmpV);
        cx.camTween = { y0: cx.yaw, p0: cx.pitch, y1: lookYaw(cx.tmpV.x, cx.tmpV.z), p1: Math.min(1.53, lookPitch(cx.tmpV.x, cx.tmpV.y - 0.25, cx.tmpV.z)), t: 0, dur: 1.5 };
        cx.fovCine = FOV_UP + 4;
        go(9.2);
        break;
      case 9.2:
        // um instante olhando; então se endireita e se afasta da borda: some atrás da mureta, e fica só o céu
        cx.fovCine = FOV_UP + 4;
        if (S.t > 1.1) S.pose = { lean: 0, rest: 0, headPitch: 0.1 };
        if (S.t > 3.4) {
          cx.topScribe?.setAlpha(0);
          dialogue.say([{ who: 'thought', text: T('Sumiu.', 'Gone.', 'Se fue.') }], { block: true, onEnd: () => go(10) });
          S.ph = 9.8;
        }
        break;
      case 10: {
        // de volta para a frente, com o olhar um pouco baixo: o dado caído aparece no meio da tela, um pouco mais perto (zoom leve: dá
        // para ver o rosto dormindo e o acordar; era 20°, mais de 3 vezes, e o Pedro achou demais)
        cx.fovCine = 42;
        const dw = cx.worldDie.position;
        cx.camTween = { y0: cx.yaw, p0: cx.pitch, y1: lookYaw(dw.x, dw.z), p1: lookPitch(dw.x, dw.y + 0.05, dw.z), t: 0, dur: 1.6 };
        go(11);
        break;
      }
      case 11:
        // ainda na cena (faixas): o dado caído ACORDA (abre os olhos, se assusta, olha em volta, olha para o jogador) e só então fala;
        // quando ele termina, a cena acaba e aparece o "Pegar o dado"
        if (worldRosto) {
          const r = worldRosto.b;
          // (as caras, §190: abre os olhos com SONO, pisca e acorda num SUSTO, pisca de novo e olha em volta CURIOSO; a cara só troca com o
          // olho fechado)
          if (S.t > 0.5 && S.t - dt <= 0.5) r.setLook({ ex: 0, ey: 1, by: 0, closed: false, expr: 'sono' }); // abre os olhos, devagar
          if (S.t > 0.8 && S.t - dt <= 0.8) r.setLook({ ex: 0, ey: 1, by: 1, closed: true, expr: 'medo' }); // pisca
          if (S.t > 0.95 && S.t - dt <= 0.95) {
            r.setLook({ ex: 0, ey: -1, by: -3, closed: false, expr: 'medo' }); // ACORDA: sobrancelhas lá em cima
            cx.wakeHopV = 2.6;
            cx.talkGlow = 0.6;
            cx.sfx.play('put', 0.5);
          }
          if (S.t > 1.38 && S.t - dt <= 1.38) r.setLook({ ex: 0, ey: 0, by: -1, closed: true, expr: 'curioso' }); // pisca (a cara troca)
          if (S.t > 1.5 && S.t - dt <= 1.5) r.setLook({ ex: -4, ey: 0, by: -1, closed: false, expr: 'curioso' }); // olha para um lado
          if (S.t > 1.95 && S.t - dt <= 1.95) r.setLook({ ex: 4, ey: 0, by: -1, closed: false, expr: 'curioso' }); // e para o outro
          if (S.t > 2.4 && S.t - dt <= 2.4) r.setLook({ ex: 0, ey: 0, by: -2, closed: false, expr: 'curioso' }); // e para o jogador
        }
        if (S.t > (worldRosto ? 2.8 : 0.3)) {
          Object.assign(V, { on: true, key: '', blinkT: 1.6, blink: 0 }); // (dali em diante o rosto vive: rostoVivo)
          const ms = cx.talkSeq([{ glyphs: ['eu', 'cair'] }, { glyphs: ['voce', 'ajudar', 'eu', 'perg'] }], { delay: 0 });
          go(11.5);
          S.t = -ms / 1000;
        }
        break;
      case 11.5:
        if (S.t > 0.1) {
          cx.fovCine = 0;
          ui.setBars(false);
          cx.scribeDrop = null;
          progress.set('caiu');
          S.done();
        }
        break;
    }
  };
  return { endWorldRosto, startScribeDrop, updateScribeDrop };

}
