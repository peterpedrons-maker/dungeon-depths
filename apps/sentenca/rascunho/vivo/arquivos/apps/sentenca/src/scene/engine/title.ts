// TELA INICIAL (INTERFACE.md §3.1): o dado caído no entulho do Poço, a câmera que respira, os gestos do dado, o véu e a
// transição em pontilhado. Saiu do scene.ts (DESIGN.md §145); o estado compartilhado chega pelo contexto (cx).
import * as THREE from 'three';
import { blobShadowTexture } from '../textures';
import { Sfx } from '../audio';
import { Place } from '../place';
import { ui } from '../../story/ui';
import { progress } from '../../story/progress';
import { saves } from '../../story/save';
import { DieLife, type LifeTarget } from '../dielife';
import { configStore } from '../../story/config';
import type { Room } from '../types';
import type { TitleAct } from './kinds';

// o que o trecho usa do createScene (getters e setters lá no scene.ts)
export interface TitleCtx {
  readonly begin: (load?: boolean) => void;
  readonly blendAtmosphere: (dt: number, snap?: boolean) => void;
  readonly camera: THREE.PerspectiveCamera;
  readonly clamp: (v: number, a: number, b: number) => number;
  readonly curQ: THREE.Quaternion;
  curRoom: number;
  dieCineTarget: number;
  readonly dieGroup: THREE.Group<THREE.Object3DEventMap>;
  readonly dieHolder: THREE.Group<THREE.Object3DEventMap>;
  dieInWorld: boolean;
  readonly dieNdc: THREE.Vector3;
  readonly dieOnScreen: (out: THREE.Vector3) => THREE.Vector3;
  disDir: number;
  disT: number;
  eyesShut: boolean;
  readonly fadeMat: THREE.MeshBasicMaterial;
  readonly fadeQuad: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial, THREE.Object3DEventMap>;
  feetY: number;
  readonly fill: THREE.DirectionalLight;
  readonly key: THREE.DirectionalLight;
  readonly life: DieLife;
  mode: 'title' | 'play' | 'load';
  pitch: number;
  readonly places: Place[];
  readonly pos: THREE.Vector3;
  readonly postMat: THREE.ShaderMaterial;
  readonly rooms: Room[];
  readonly scene: THREE.Scene<THREE.Object3DEventMap>;
  readonly sfx: Sfx;
  snapWant: 'frame' | 'black' | null;
  readonly spawnIn: (i: number) => void;
  tAct: TitleAct | null;
  tActIn: number;
  readonly targetQ: THREE.Quaternion;
  readonly TB: { blur: number; };
  readonly titleCreditsOn: boolean;
  titleGone: boolean;
  titleIdle: number;
  readonly titleRim: THREE.DirectionalLight;
  titleTarget: LifeTarget | null;
  titleTr: { k: 'new' | 'go' | 'out'; t: number; done?: () => void; snapped?: boolean; aqui?: boolean } | null;
  titleY: number;
  readonly toW: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  veil: number;
  veilGo: boolean;
  veilQuad: boolean;
  yaw: number;
}

export function createTitle(cx: TitleCtx) {
  // ── TELA INICIAL (INTERFACE.md §3.1): o dado caído no entulho do Poço, no instante em que caiu ──
  // O dado é o do HUD (tem o rosto e a vida de dielife.ts), deitado de lado um pouco à direita do centro, com o entulho em volta; atrás, a sala 1
  // desfocada (uBlur), o feixe do poço com a poeira. A câmera respira. O olho segue o mouse, a opção marcada ou o dedo; cochila em 30 s.
  // Depois do capítulo 1, o fundo é o último lugar salvo.
  let titleT = 0;
  let titleOrbit = 0; // créditos: a câmera gira em volta do dado
  let disDone: (() => void) | null = null;
  const titlePlace = (): { room: number; x: number; z: number; yaw: number } | null => {
    const m = saves.meta();
    if (!progress.has('cap1') || !m || m.room < 0 || m.room >= cx.rooms.length) return null;
    // (a lista de salas pode ter mudado desde o salvo: vale o NOME, como ao continuar, engine/boot.ts)
    const bare = (n: unknown) => String(n ?? '').replace(/^Sala \d+ · /, '');
    let room = m.room;
    if (bare(cx.rooms[room].name) !== bare(m.roomName)) {
      const k = cx.rooms.findIndex((r) => bare(r.name) === bare(m.roomName));
      if (k >= 0) room = k;
    }
    return { room, x: m.x, z: m.z, yaw: m.yaw };
  };
  const titleBase = new THREE.Vector3();
  // onde o dado está caído NO CHÃO DA SALA (o dado é o do HUD, desenhado por cima exatamente nesse ponto, no tamanho certo para a distância)
  const titleFocus = new THREE.Vector3();
  // enquadramento do jogo novo, relativo ao ponto do dado (dieLie da sala 1): a câmera baixa, de quem acordou no chão, olhando o feixe do poço
  // nx/ny: onde o dado fica na tela (fração da meia-tela; a câmera é apontada para ele cair ali, à direita do menu e abaixo do logo)
  // (a câmera fica quase no chão, à esquerda do dado: atrás dele, o cone de luz do poço; no celular, um pouco mais longe para o dado não ficar enorme)
  const TT = { cx: -1.0, cy: 0.18, cz: 0.9, nx: 0.3, nxNarrow: 0.38, ny: -0.5, far: 1.25, turn: -0.5 };
  // a sombra do dado no chão da sala (só na tela inicial)
  const titleShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.5), new THREE.MeshBasicMaterial({ map: blobShadowTexture(), transparent: true, depthWrite: false, opacity: 0.85, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 }));
  titleShadow.rotation.x = -Math.PI / 2;
  titleShadow.visible = false;
  cx.scene.add(titleShadow);
  const titleCam = () => {
    const place = titlePlace();
    const breath = Math.sin(titleT * 0.9) * 0.015; // a câmera "respira" 1 a 2 cm
    if (place) {
      // depois do capítulo 1: baixo, no lugar salvo, olhando para onde o jogador olhava; o dado no chão, um pouco à frente e à direita
      cx.curRoom = place.room;
      const pr = place.room;
      const gy0 = cx.rooms[pr].groundY(place.x, place.z, 0);
      cx.feetY = cx.places[pr].pos.y + gy0;
      cx.toW(pr, titleBase.set(place.x, gy0 + 0.62, place.z));
      const fx = place.x - Math.sin(place.yaw) * 1.25 + Math.cos(place.yaw) * 0.35;
      const fz = place.z - Math.cos(place.yaw) * 1.25 - Math.sin(place.yaw) * 0.35;
      cx.toW(pr, titleFocus.set(fx, cx.rooms[pr].groundY(fx, fz, 0), fz));
    } else {
      const lie = cx.rooms[0].dieLie;
      if (!lie) return;
      cx.curRoom = 0;
      cx.feetY = cx.places[0].pos.y;
      // o ponto em que o dado cai na abertura, no meio do entulho de verdade embaixo do poço
      cx.toW(0, lie, titleFocus);
      const k = cx.camera.aspect < 1.5 || window.innerHeight < 500 ? TT.far : 1;
      titleBase.set(titleFocus.x + TT.cx * k, titleFocus.y + TT.cy, titleFocus.z + TT.cz * k);
    }
    titleDieYaw = Math.atan2(titleBase.x - titleFocus.x, titleBase.z - titleFocus.z); // o rosto do dado para a câmera
    // créditos: a câmera gira devagar em volta do dado
    if (titleOrbit !== 0) {
      const px = titleFocus.x;
      const pz = titleFocus.z;
      const dx = titleBase.x - px;
      const dz = titleBase.z - pz;
      const ca = Math.cos(titleOrbit);
      const sa = Math.sin(titleOrbit);
      titleBase.x = px + dx * ca - dz * sa;
      titleBase.z = pz + dx * sa + dz * ca;      titleBase.y += 0.3 * Math.min(1, Math.abs(Math.sin(titleOrbit / 2)) * 4); // sobe um pouco para não roçar o entulho
    }
    cx.pos.copy(titleBase);
    cx.pos.y += breath;
    // aponta a câmera para o dado e desvia o olhar o bastante para ele cair no lugar dele na composição
    const tf = Math.tan((cx.camera.fov * Math.PI) / 360);
    const nx = cx.camera.aspect < 1.5 ? TT.nxNarrow : TT.nx;
    const fx = titleFocus.x - cx.pos.x;
    const fy = titleFocus.y + 0.26 - cx.pos.y;
    const fz = titleFocus.z - cx.pos.z;
    cx.yaw = Math.atan2(-fx, -fz) + Math.atan(nx * tf * cx.camera.aspect) + Math.sin(titleT * 0.11) * 0.015;
    cx.pitch = Math.atan2(fy, Math.hypot(fx, fz)) - Math.atan(TT.ny * tf) + Math.sin(titleT * 0.08) * 0.01;
    // jogo novo: a câmera sobe pelo feixe de luz até o branco
    if (cx.titleTr?.k === 'new' && cx.titleTr.t > 0.9) {
      const u = cx.clamp((cx.titleTr.t - 0.9) / 2.2, 0, 1);
      const e = u * u * (3 - 2 * u);
      const sh = cx.rooms[0].shaft;
      if (sh) {
        const c = cx.toW(0, sh.clone());
        const a = cx.clamp(e * 1.8, 0, 1);
        cx.pos.x += (c.x - cx.pos.x) * a;
        cx.pos.z += (c.z - cx.pos.z) * a;
        cx.pos.y += e * e * (cx.rooms[0].wellTop ? cx.rooms[0].wellTop.y - 4 : 12);
        cx.pitch += (1.5 - cx.pitch) * cx.clamp(e * 1.6, 0, 1);
      }
      cx.fadeMat.color.setHex(0xffffff);
      cx.fadeQuad.visible = true;
      cx.fadeMat.opacity = cx.clamp((u - 0.45) / 0.5, 0, 1);
    }
    cx.titleY = cx.pos.y;
  };
  // o dado da tela inicial: deitado de lado NO CHÃO DA SALA, no meio do entulho de verdade. É o dado da mão (com o rosto e a vida de dielife.ts),
  // desenhado com a câmera do mundo no ponto do chão em que ele caiu; as luzes dele (chave, preenchimento, contraluz do poço) andam junto com a
  // câmera, para ele ser iluminado como antes. A orientação é presa ao giro da câmera SEM os créditos: nos créditos a câmera gira em volta dele.
  const titleV = new THREE.Vector3();
  const titleQ = new THREE.Quaternion();
  const titleUp = new THREE.Vector3(0, 1, 0);
  let titleDieYaw = 0;
  const DIE_W = 0.42; // o lado do dado de verdade (worldModel)
  const lightHome = new Map<THREE.DirectionalLight, THREE.Vector3>();
  // O DADO SOZINHO NA TELA INICIAL (pedido do Pedro, DESIGN.md §80): de tempos em tempos, sem ninguém mexer no mouse, ele faz alguma coisa:
  // TENTA ROLAR (força, balança de lado sobre a quina, cai de volta com um baque, duas ou três vezes, e desiste com um suspiro), OLHA EM VOLTA
  // (vira o corpo um pouco para um lado, olha, volta), OLHA O FEIXE de luz lá em cima (inclina para trás; a íris se fecha) ou dá um PULINHO.
  // Sempre volta a ficar reto no chão, de rosto para a câmera.
  let tRock = 0; // ângulos aplicados agora (rad)
  let tTurn = 0;
  let tUp = 0;
  const sm = (u: number) => {
    const v = cx.clamp(u, 0, 1);
    return v * v * (3 - 2 * v);
  };
  const titleActTick = (dt: number) => {
    if (cx.titleTr) cx.tAct = null;
    if (!cx.tAct) {
      const calmNow = !cx.titleTr && !cx.titleCreditsOn && titleOrbit === 0 && !cx.veilGo && cx.veil <= 0 && cx.titleIdle > 1.2 && cx.titleIdle < 29;
      if (calmNow) cx.tActIn -= dt;
      if (cx.tActIn <= 0) {
        const r = Math.random();
        const k = r < 0.36 ? 'rock' : r < 0.66 ? 'turn' : r < 0.86 ? 'up' : 'hop';
        cx.tAct = { k, t: 0, dir: Math.random() < 0.5 ? -1 : 1, n: 2 + (Math.random() < 0.5 ? 1 : 0), hit: 0 };
        cx.tActIn = 5 + Math.random() * 5;
        if (k === 'rock') cx.life.effort(0.55 * cx.tAct.n + 0.2);
        else if (k === 'turn') cx.life.glance(cx.tAct.dir * 0.95, 0.1 + Math.random() * 0.2, 1.7);
        else if (k === 'up') cx.life.glance(0.15, 1, 1.9);
        else cx.life.hop(3.4);
      }
    }
    let rock = 0;
    let turn = 0;
    let up = 0;
    if (cx.tAct) {
      const A = cx.tAct;
      A.t += dt;
      if (A.k === 'rock') {
        // cada empurrão: sobe em 0,26 s, cai em 0,2 s (acelerando) e bate; o próximo vem um pouco mais forte
        const P = 0.55;
        const i = Math.floor(A.t / P);
        const u = A.t - i * P;
        if (i < A.n) {
          const amp = 0.09 + i * 0.05;
          rock = u < 0.26 ? amp * (1 - (1 - u / 0.26) ** 2) : u < 0.46 ? amp * (1 - ((u - 0.26) / 0.2) ** 2) : 0;
          if (u >= 0.46 && A.hit <= i) {
            A.hit = i + 1;
            cx.life.react('thump');
            cx.sfx.play('rest', 0.18 + i * 0.06);
          }
        } else if (A.t > A.n * P + 0.25) {
          cx.life.sighNow(); // desiste: um leve suspiro
          cx.tAct = null;
        }
        rock *= A.dir;
      } else if (A.k === 'turn') {
        turn = A.dir * 0.32 * (sm(A.t / 0.5) - sm((A.t - 1.7) / 0.6));
        if (A.t > 2.4) cx.tAct = null;
      } else if (A.k === 'up') {
        up = 0.13 * (sm(A.t / 0.6) - sm((A.t - 1.8) / 0.6));
        if (A.t > 2.5) cx.tAct = null;
      } else if (A.t > 1.2) cx.tAct = null;
    }
    // (com a transição ou mexendo no mouse, volta para o lugar)
    const k = Math.min(1, dt * 14);
    tRock += (rock - tRock) * (cx.tAct?.k === 'rock' ? 1 : k);
    tTurn += (turn - tTurn) * k;
    tUp += (up - tUp) * k;
  };
  const actC = new THREE.Vector3();
  const tmpP = new THREE.Vector3();
  const axF = new THREE.Vector3();
  const axR = new THREE.Vector3();
  const qAct = new THREE.Quaternion();
  const titlePose = (dt: number, lo: { dx: number; dy: number; scale: number }) => {
    cx.dieInWorld = true;
    const x0 = titleFocus.x;
    const z0 = titleFocus.z;
    let y = titleFocus.y + DIE_W * 0.5 + Math.max(0, lo.dy - cx.life.sighDy) * DIE_W * 3.4; // reto no chão, apoiado numa face (só sai do chão nos pulinhos; o suspiro é só o tamanho)
    let side = 0;
    // pulinho para fora do quadro (continuar): rola para a direita da câmera
    if (cx.titleTr?.k === 'go' || cx.titleTr?.k === 'out' || cx.titleGone) {
      const u = cx.clamp((cx.titleTr?.t ?? 1) / 0.5, 0, 1);
      side = u * u * 2.2;
      y += Math.sin(Math.PI * Math.min(1, u * 1.3)) * 0.35;
    }
    cx.dieGroup.position.set(x0 + Math.cos(titleDieYaw) * side, y, z0 - Math.sin(titleDieYaw) * side);
    cx.dieGroup.scale.setScalar(DIE_W * lo.scale);
    cx.dieGroup.quaternion.copy(titleQ.setFromAxisAngle(titleUp, titleDieYaw + TT.turn + tTurn)); // um pouco virado no chão: aparece a lateral e ele lê como cubo
    // tentando rolar (gira sobre a quina de baixo, do lado da câmera) e olhando para cima (inclina para trás sobre a quina de trás)
    if (Math.abs(tRock) > 1e-4 || tUp > 1e-4) {
      const h = DIE_W * 0.5 * lo.scale;
      axF.set(-Math.sin(titleDieYaw), 0, -Math.cos(titleDieYaw)); // para longe da câmera
      axR.set(Math.cos(titleDieYaw), 0, -Math.sin(titleDieYaw)); // direita da câmera
      actC.copy(cx.dieGroup.position);
      if (Math.abs(tRock) > 1e-4) {
        const sgn = Math.sign(tRock);
        qAct.setFromAxisAngle(axF, tRock);
        tmpP.copy(actC).addScaledVector(axR, sgn * h).addScaledVector(titleUp, -h);
        actC.sub(tmpP).applyQuaternion(qAct).add(tmpP);
        cx.dieGroup.quaternion.premultiply(qAct);
      }
      if (tUp > 1e-4) {
        qAct.setFromAxisAngle(axR, -tUp);
        tmpP.copy(actC).addScaledVector(axF, h).addScaledVector(titleUp, -h);
        actC.sub(tmpP).applyQuaternion(qAct).add(tmpP);
        cx.dieGroup.quaternion.premultiply(qAct);
      }
      cx.dieGroup.position.copy(actC);
    }
    // RETO no chão (pedido do Pedro): sem a inclinação da mão nem a "respiração" de girar; só o rosto e os olhos vivem
    cx.dieHolder.quaternion.copy(cx.curQ);
    // as luzes do dado: a mesma direção de antes, só que relativa à câmera do mundo
    cx.camera.updateMatrixWorld();
    for (const L of [cx.key, cx.fill, cx.titleRim]) {
      if (!lightHome.has(L)) lightHome.set(L, L.position.clone());
      L.position.copy(lightHome.get(L)!).applyQuaternion(cx.camera.quaternion).add(cx.dieGroup.position);
      L.target.position.copy(cx.dieGroup.position);
      L.target.updateMatrixWorld();
    }
    // foco: no dado (o que está longe dele fica desfocado)
    titleV.copy(cx.dieGroup.position).applyMatrix4(cx.camera.matrixWorldInverse);
    cx.postMat.uniforms.uFocus.value = Math.max(0.05, -titleV.z);
    titleShadow.visible = cx.mode === 'title' && !cx.titleGone;
    titleShadow.position.set(titleFocus.x + 0.02, titleFocus.y + 0.012, titleFocus.z + 0.03);
    void dt;
  };
  // de volta ao HUD (o jogo começou)
  const titleDieHome = () => {
    cx.dieInWorld = false;
    cx.dieGroup.quaternion.identity();
    for (const [L, p] of lightHome) {
      L.position.copy(p);
      L.target.position.set(0, 0, 0);
      L.target.updateMatrixWorld();
    }
  };
  const enterTitle = () => {
    cx.mode = 'title';
    ui.setMenu('title');
    cx.sfx.scene('title'); // a música da tela inicial, "O Poço" (DESIGN.md §79)
    const place = titlePlace();
    if (place) {
      for (let i = 0; i < place.room; i++) cx.rooms[i].skip?.();
      cx.spawnIn(place.room);
    } else cx.spawnIn(0);
    cx.dieCineTarget = 1; // o rosto de frente, sem a inclinação da mão
    cx.blendAtmosphere(0, true);
    titleCam();
    // começa no PRETO: a imagem só aparece quando a cena já desenhou e os modelos chegaram (titleReveal, depois da tela da editora).
    // Antes, o menu subia sobre a tela preta e o cenário surgia segundos depois (os programas de sombreamento compilam no 1º desenho).
    cx.veil = 1;
    cx.veilGo = false;
    cx.veilQuad = false;
  };
  // O VÉU PRETO da tela inicial e da tela de carregamento. Na tela inicial ele escurece a imagem inteira (o brilho do pós-processo: o dado
  // some junto com o cenário); na de carregamento, só o MUNDO (o plano colado na câmera), e o dado do canto aparece sobre o preto.
  const veilE = () => cx.veil * cx.veil * (3 - 2 * cx.veil);
  const veilTick = (dt: number) => {
    if (cx.veilGo && cx.veil > 0) cx.veil = Math.max(0, cx.veil - dt / 1.1);
    if (cx.veilGo && cx.veil <= 0) cx.veilGo = false;
    if (cx.veilQuad) {
      cx.fadeMat.color.setHex(0x000000);
      cx.fadeQuad.visible = cx.veil > 0;
      cx.fadeMat.opacity = veilE();
      if (cx.veil <= 0) cx.veilQuad = false;
    }
  };
  const titleReveal = () => {
    if (cx.mode !== 'title' || cx.veilGo) return;
    cx.veilGo = true;
    cx.titleIdle = 0;
    cx.life.settle(); // o dado já está no lugar dele (nada de girar até a posição no 1º quadro)
    cx.curQ.copy(cx.targetQ);
  };
  // a vida do olho: mouse, toque e teclado acordam e dizem para onde olhar
  const titleInput = (px: number, py: number) => {
    cx.titleIdle = 0;
    cx.dieOnScreen(cx.dieNdc);
    const nx = (px / window.innerWidth) * 2 - 1;
    const ny = -((py / window.innerHeight) * 2 - 1);
    // (antes do 1º quadro o dado ainda não tem lugar na tela: usa o lugar dele de sempre)
    const ok = Number.isFinite(cx.dieNdc.x + cx.dieNdc.y) && Math.abs(cx.dieNdc.x) < 1.5 && Math.abs(cx.dieNdc.y) < 1.5;
    const ox = ok ? cx.dieNdc.x : 0.3;
    const oy = ok ? cx.dieNdc.y : -0.4;
    cx.titleTarget = { dx: (nx - ox) * 1.4, dy: (ny - oy) * 1.4 };
  };
  let touchLookT = 0;
  const onTitleMove = (e: PointerEvent) => {
    if (cx.mode !== 'title' || e.pointerType === 'touch') return;
    titleInput(e.clientX, e.clientY);
  };
  const onTitleDown = (e: PointerEvent) => {
    if (cx.mode !== 'title') return;
    titleInput(e.clientX, e.clientY);
    if (e.pointerType === 'touch') touchLookT = 2.5; // no celular, olha para onde o dedo tocou e depois volta a vaguear
  };
  const onTitleKey = () => {
    if (cx.mode === 'title') cx.titleIdle = 0;
  };
  window.addEventListener('pointermove', onTitleMove);
  window.addEventListener('pointerdown', onTitleDown);
  window.addEventListener('keydown', onTitleKey);
  const titleTick = (dt: number) => {
    titleT += dt;
    cx.titleIdle += dt;
    titleActTick(dt);
    if (touchLookT > 0) {
      touchLookT -= dt;
      if (touchLookT <= 0) cx.titleTarget = null;
    }
    if (cx.titleCreditsOn) titleOrbit += dt * 0.12;
    else if (titleOrbit !== 0) {
      // volta para o lugar pelo caminho mais curto
      const a = ((titleOrbit % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
      titleOrbit = Math.abs(a) < 0.002 ? 0 : a * (1 - Math.min(1, dt * 1.5));
    }
    // a luz do poço "respira"
    cx.postMat.uniforms.uBright.value = (1 + configStore.get().brightness * 0.07) * (1 + Math.sin(titleT * 0.7) * 0.03) * (1 - veilE());
    cx.postMat.uniforms.uBlur.value = cx.titleTr?.k === 'new' ? Math.max(0, cx.TB.blur - cx.titleTr.t * 1.6) : cx.TB.blur;
    cx.titleRim.intensity = 1.6;
    if (cx.titleTr) {
      cx.titleTr.t += dt;
      if (cx.titleTr.k === 'new') {
        cx.eyesShut = cx.titleTr.t > 0.15 && cx.titleTr.t < 0.95; // pisca devagar
        if (cx.titleTr.t > 3.2 && cx.titleTr.done) {
          const d = cx.titleTr.done;
          cx.titleTr.done = undefined;
          if (cx.titleTr.aqui) {
            // (§317) o jogo novo no espaço vazio: sem recarregar a página (o mundo já está montado, ou quase); o branco dá na tela de carregamento, como sempre
            cx.titleTr = null;
            cx.titleGone = false;
            cx.eyesShut = false;
            d();
            cx.begin(true);
          } else d();
        }
      } else if (cx.titleTr.t > 0.5 && !cx.titleTr.snapped) {
        cx.titleTr.snapped = true;
        cx.titleGone = true;
        if (cx.titleTr.k === 'go') {
          // continuar no mesmo espaço: o quadro se desfaz em pontilhado para o PRETO e vem a tela de carregamento (o lugar salvo é preparado
          // por baixo do véu; o jogo começa com loadGo)
          cx.snapWant = 'black';
          cx.disT = 0;
          cx.disDir = -1;
          const done = cx.titleTr.done;
          disDone = () => {
            cx.titleTr = null;
            cx.titleGone = false;
            cx.begin(true);
            cx.postMat.uniforms.uDis.value = -1;
            done?.();
          };
        } else {
          // outro espaço: some em pontilhado para o preto e recarrega
          cx.snapWant = 'black';
          cx.disT = 0;
          cx.disDir = -1;
          disDone = cx.titleTr.done ?? null;
        }
      }
    }
  };
  const disTick = (dt: number) => {
    if (cx.disT < 0) return;
    cx.disT = Math.min(1, cx.disT + dt / 0.9);
    cx.postMat.uniforms.uDis.value = cx.disDir > 0 ? cx.disT : 1 - cx.disT;
    if (cx.disT >= 1) {
      cx.postMat.uniforms.uDis.value = -1;
      cx.disT = -1;
      if (cx.disDir < 0) cx.postMat.uniforms.uDis.value = 0; // fica no preto até recarregar
      const d = disDone;
      disDone = null;
      d?.();
    }
  };
  return { titleFocus, TT, titleShadow, titleCam, titleActTick, titlePose, titleDieHome, enterTitle, veilTick, titleReveal, titleInput, onTitleMove, onTitleDown, onTitleKey, titleTick, disTick };

}
