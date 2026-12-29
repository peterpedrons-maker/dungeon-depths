// O CARREGAMENTO (DESIGN.md §80, §105, §144): begin, as telas de carregamento (abertura e Novo jogo), o aquecimento da placa de vídeo
// (materiais e texturas pagos antes de o jogo começar) e as texturas das salas longe saindo da placa (VRAM, celular).
// Saiu do scene.ts (DESIGN.md §145); o estado compartilhado chega pelo contexto (cx).
import { aviso } from '../../story/avisos';
import { bootGuard } from '../../story/bootguard';
import * as THREE from 'three';
import { preparoStore } from '../../story/preparo';
import type { Text } from '../../i18n';
import { roomTitle } from '../../story/roomnames';
import { Sfx } from '../audio';
import { Place } from '../place';
import { createDiaryBook } from '../../book/book3d';
import { diary } from '../../story/diary';
import { ui } from '../../story/ui';
import { progress } from '../../story/progress';
import { prologo } from '../../story/prologo';
import { mundo } from './constants';
import { saves } from '../../story/save';
import { DURO } from '../plan';
import { FACES } from '../../faces';
import { DieLife, type LifeTarget } from '../dielife';
import { configStore } from '../../story/config';
import type { Room } from '../types';
import { makeGemScene } from '../gemscene';
import { loading } from '../../story/loading';
import { makeLoadArt } from '../../ui/loadart';
import { makeLoadVida } from '../../ui/loadvida';
import type { TelaViva } from '../../ui/loadviva';
import type { Sombras } from './sombras';
import type { AosPoucos } from './aospoucos';
import type { SceneOptions } from './api';

// o que o trecho usa do createScene (getters e setters lá no scene.ts)
export interface BootCtx {
  readonly telaViva: TelaViva | null;
  readonly sombras: Sombras;
  readonly activeRooms: Set<number>;
  readonly aosPoucos: AosPoucos;
  readonly lugarDoMundo: number; // (§317: a sala em volta da qual a primeira leva foi montada)
  readonly titleIdle: number;
  readonly titleTr: object | null;
  readonly announced: Set<number>;
  readonly applyFace: (n: number) => void;
  readonly blendAtmosphere: (dt: number, snap?: boolean) => void;
  readonly book: ReturnType<typeof createDiaryBook>;
  readonly bookRenderer: THREE.WebGLRenderer;
  readonly bookScene: THREE.Scene<THREE.Object3DEventMap>;
  booting: boolean;
  readonly camera: THREE.PerspectiveCamera;
  readonly caption: (title: Text, sub: Text, color: string, kind?: 'room' | 'recusa') => void | undefined;
  readonly CHALK_OK: boolean;
  readonly COARSE: boolean;
  readonly curRoom: number;
  readonly dieCam: THREE.PerspectiveCamera;
  dieCine: number;
  dieCineTarget: number;
  readonly dieScene: THREE.Scene<THREE.Object3DEventMap>;
  drawn: number;
  readonly EYE: number;
  eyesShut: boolean;
  readonly fadeMat: THREE.MeshBasicMaterial;
  feetY: number;
  readonly gemFx: ReturnType<typeof makeGemScene>;
  readonly finais: { ativo(): boolean };
  goT: number;
  hasChalk: boolean;
  hasDie: boolean;
  readonly life: DieLife;
  loadT: number;
  mode: 'title' | 'play' | 'load';
  readonly opts: SceneOptions;
  readonly places: Place[];
  readonly pos: THREE.Vector3;
  readonly postMat: THREE.ShaderMaterial;
  readySent: boolean;
  readonly renderer: THREE.WebGLRenderer;
  readonly requestLock: () => void;
  readonly rooms: Room[];
  readonly rt: THREE.WebGLRenderTarget<THREE.Texture<unknown, THREE.TextureEventMap>>;
  readonly rtHud: THREE.WebGLRenderTarget<THREE.Texture<unknown, THREE.TextureEventMap>>;
  readonly scene: THREE.Scene<THREE.Object3DEventMap>;
  readonly sfx: Sfx;
  shadowsDirty: boolean;
  readonly trocaAgora: (para: number, fora?: string[]) => boolean;
  readonly trocando: () => boolean;
  holds: number; // (quantas cenas seguram o jogador parado: o prólogo em mural segura uma, §233)
  readonly spawnIn: (i: number) => void;
  readonly startIntro: () => void;
  readonly titleDieHome: () => void;
  readonly titleRim: THREE.DirectionalLight;
  readonly titleShadow: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial, THREE.Object3DEventMap>;
  readonly toW: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  veil: number;
  veilGo: boolean;
  veilQuad: boolean;
  vramRoom: number;
  warmState: 'no' | 'going' | 'done';
  warmT0: number;
  yaw: number;
}

// (DESIGN.md §182) as salas que têm duas versões (a publicada antes de 08/12 e a dura, §163): um salvo dentro delas feito com a outra versão
// começa na entrada (`begin`)
const DURO_ROOMS = ['O Claustro do Vento', 'A Memória da Casa', 'O Tribunal dos Rumores']; // i18n-ok

export function createBoot(cx: BootCtx) {
  // sai da tela inicial: continua de onde o espaço ativo parou (ou acorda, num jogo novo).
  // `load`: passa antes pela TELA DE CARREGAMENTO (DESIGN.md §80): o lugar é preparado por baixo do véu preto, o mundo fica parado e o jogo
  // só começa com loadGo() (o clique ou toque do fim do carregamento, que também libera o som e prende o mouse)
  let begun = false;
  let goPending: { cap: (() => void) | null; intro: boolean } | null = null;
  let espera = false; // (§317) o jogador ainda não foi posto no lugar dele: o mundo está a acabar de se montar
  const begin = (load = false) => {
    if (begun) return;
    begun = true;
    // a música do jogo começa em silêncio e entra devagar: vindo da tela inicial, logo depois que a do menu some; num jogo novo, só depois
    // de o jogador acordar (o poço, o vento e as gotas primeiro). (Com o som ainda preso, ela espera o 1º gesto: o clique do fim do carregamento)
    cx.sfx.scene('game', { wait: !progress.has('intro') ? 22 : cx.mode === 'title' ? 2.5 : 5 });
    cx.mode = load ? 'load' : 'play';
    ui.setMenu(load ? 'loading' : null);
    cx.dieCineTarget = 0;
    cx.dieCine = 0;
    cx.titleShadow.visible = false;
    cx.titleDieHome();
    cx.titleRim.intensity = 0;
    cx.postMat.uniforms.uBlur.value = 0;
    cx.postMat.uniforms.uBright.value = 1 + configStore.get().brightness * 0.07;
    cx.fadeMat.color.setHex(0x000000);
    cx.eyesShut = false;
    cx.hasDie = progress.has('dado');
    cx.hasChalk = cx.CHALK_OK && progress.has('giz');
    // (§317) o mundo ainda está entrando por partes: a tela de carregamento abre já, e o jogador vai para o lugar dele quando a última sala chegar (`resto`)
    if (load && cx.aosPoucos.faltam() && metadeSalva() === mundo.metade) {
      espera = true;
      if (cx.lugarDoMundo !== cx.curRoom) cx.spawnIn(cx.lugarDoMundo);
      cx.blendAtmosphere(0, true);
    } else lugar();
    if (load) {
      // o véu preto cobre o mundo; o dado fica no canto, de rosto para o jogador (loadPose)
      cx.veil = 1;
      cx.veilGo = false;
      cx.veilQuad = true;
      cx.loadT = 0;
      cx.drawn = 0;
      barShown = 0;
      loadArt.reset();
      if (cx.telaViva?.boa()) cx.telaViva.mostra(true, true);
      loading.set(0, false, cx.sfx.unlocked); // (o "pronto" da tela da abertura não vale para esta)
      cx.dieCineTarget = 1;
      cx.dieCine = 1;
      cx.life.settle();
    } else loadGo();
  };
  const metadeSalva = () => {
    const x = saves.meta()?.metade;
    return Number.isFinite(x) ? (x ?? 0) : mundo.metade;
  };
  // põe o jogador (e o mundo) como o espaço ativo diz: as salas resolvidas, a posição, a face na mão
  const lugar = () => {
    espera = false;
    const m = saves.meta();
    // (DESIGN.md §182) um salvo feito DENTRO de uma das três salas que o capítulo 1 duro trocou (o Claustro, a Memória e o Tribunal, §163) com
    // a outra versão delas (os salvos de antes da publicação do capítulo 2 não têm `duro`): a posição era de outra sala (outros braseiros, outro
    // chão), então o jogador começa na ENTRADA dela. O resto vale como sempre: a sala resolvida continua resolvida (quem terminou o capítulo 1
    // segue do Tribunal para o capítulo 2), e a não resolvida já começa limpa (o salvo não guarda o meio de um puzzle).
    let stale = false;
    // (Pedro, 16/12: o jogo travava na primeira tela até apagar o salvo) UM SALVO ESTRANHO NUNCA PARA O JOGO: qualquer campo faltando ou de
    // outro tipo vira o valor de sempre, e um erro de uma sala ao ser pulada fica só naquela sala (o resto do carregar segue)
    if (m) {
      m.room = Number.isFinite(m.room) ? Math.floor(m.room) : -1;
      m.x = Number.isFinite(m.x) ? m.x : NaN;
      m.z = Number.isFinite(m.z) ? m.z : NaN;
      m.feet = Number.isFinite(m.feet) ? m.feet : 0;
      m.yaw = Number.isFinite(m.yaw) ? m.yaw : 0;
      if (!Array.isArray(m.done)) m.done = [];
    }
    // (DESIGN.md §234) o jogo salvo é da OUTRA metade do mundo: o motor troca de metade aqui, na tela de carregamento, antes de procurar a
    // sala salva (a tela inicial sempre abre com a metade do Poço)
    if (m && Number.isFinite(m.metade) && (m.metade ?? 0) !== mundo.metade) {
      cx.aosPoucos.esquece(); // (o que faltava desta metade já não interessa)
      fase = 'pronto';
      cx.trocaAgora(m.metade ?? 0);
    }
    const skipSafe = (i: number) => {
      try {
        cx.rooms[i].skip?.();
      } catch (e) {
        console.error('[salvo] a sala não pulou:', cx.rooms[i].name, e); // i18n-ok
        aviso(`salvo: pular ${cx.rooms[i].name}`, e); // i18n-ok
      }
    };
    if (m) {
      // a lista de salas pode ter mudado (uma sala nova no meio): procura a sala salva pelo NOME
      const bare = (n: unknown) => String(n ?? '').replace(/^Sala \d+ · /, '');
      if (cx.rooms[m.room] && bare(cx.rooms[m.room].name) !== bare(m.roomName)) {
        const k = cx.rooms.findIndex((r) => bare(r.name) === bare(m.roomName));
        if (k >= 0) m.room = k;
      }
      stale = (m.duro ?? false) !== DURO && DURO_ROOMS.includes(bare(m.roomName)); // i18n-ok
    }
    try {
      if (m && progress.has('intro') && m.room >= 0 && m.room < cx.rooms.length && saves.saving()) {
        for (let i = 0; i < m.room; i++) skipSafe(i);
        if (m.solvedHere) skipSafe(m.room);
        // (DESIGN.md §182) e as salas adiante que já estavam resolvidas (salvo numa sala de antes, no caminho de volta do capítulo 2)
        const ahead = new Set(m.done ?? []);
        for (let i = m.room + 1; i < cx.rooms.length; i++) if (ahead.has(cx.rooms[i].name.replace(/^Sala \d+ · /, ''))) skipSafe(i);
        cx.spawnIn(m.room);
        const r = cx.rooms[m.room];
        let gy = NaN;
        try {
          gy = r.groundY(m.x, m.z, m.feet);
        } catch {
          /* sem chão ali: o começo da sala */
        }
        // a posição salva só vale se ainda há chão ali (senão, o começo da sala)
        if (!stale && Number.isFinite(gy) && Math.abs(gy - m.feet) < 1.2) {
          cx.toW(m.room, cx.pos.set(m.x, gy, m.z));
          cx.feetY = cx.pos.y;
          cx.pos.y = cx.feetY + cx.EYE;
          cx.yaw = m.yaw + cx.places[m.room].yaw;
        }
        for (let i = 0; i <= m.room; i++) cx.announced.add(i);
        diary.visitRoom(r.name);
        goPending = { cap: () => cx.caption(roomTitle(r.name), r.subtitle, '#ffd36b', 'room'), intro: false };
      } else {
        cx.spawnIn(0);
        cx.announced.add(0);
        diary.visitRoom(cx.rooms[0].name);
        goPending = { cap: null, intro: !progress.has('intro') };
      }
    } catch (e) {
      // (Pedro, 16/12) a última rede: se mesmo assim o salvo não carregar, o jogo abre no começo da sala salva (ou na 1ª), nunca parado
      console.error('[salvo] não carregou; o jogo segue do começo da sala:', e); // i18n-ok
      aviso('salvo: carregar', e); // i18n-ok
      const k = m && m.room >= 0 && m.room < cx.rooms.length ? m.room : 0;
      cx.spawnIn(k);
      cx.announced.add(k);
      goPending = { cap: null, intro: !progress.has('intro') };
    }
    // (DESIGN.md §185) a face que estava na mão quando salvou, se o jogador ainda a tem (o marco dela: peso, eco...); sem o campo, o Fogo
    const fs = m?.face;
    if (cx.hasDie && typeof fs === 'number' && FACES[fs - 1]?.unlocked) cx.applyFace(fs);
    cx.blendAtmosphere(0, true);
    cx.opts.onInventory?.({ die: cx.hasDie, chalk: cx.hasChalk });
  };
  // a abertura: a tela de carregamento por cima da tela inicial (que segue no preto, se preparando); no fim o dado sai pulando como no Novo jogo
  const bootTick = (rdt: number) => {
    bootT += rdt;
    if (cx.goT >= 0) {
      cx.goT += rdt;
      if (cx.goT >= 0.5) {
        cx.goT = -1;
        cx.booting = false;
        cx.telaViva?.mostra(false);
        cx.postMat.uniforms.uBack.value = 0; // (a tela inicial está no preto: o véu dela só se abre depois da editora)
        cx.opts.onBooted?.();
        return;
      }
    }
    cx.postMat.uniforms.uBright.value = 1 + configStore.get().brightness * 0.07; // (a tela inicial apaga o brilho enquanto está no preto)
    loadBackTick(rdt);
  };
  const bootGo = () => {
    if (!cx.booting || cx.goT >= 0) return;
    cx.goT = 0;
    cx.life.hop(3.6);
    cx.telaViva?.vai();
  };
  // o clique de começar: o dado sai pulando para a direita e a parede escurece (0,5 s); depois, o jogo (finishGo)
  const loadGo = () => {
    if (!goPending) return;
    if (cx.mode === 'load') {
      if (cx.goT >= 0) return;
      cx.goT = 0;
      cx.requestLock(); // (ainda dentro do clique: sem gesto o navegador recusa prender o mouse)
      cx.life.hop(3.6);
      cx.telaViva?.vai();
      return;
    }
    finishGo(true);
  };
  const finishGo = (lock: boolean) => {
    const g = goPending;
    if (!g) return;
    goPending = null;
    cx.postMat.uniforms.uBack.value = 0;
    cx.telaViva?.mostra(false);
    cx.titleRim.intensity = 0;
    cx.titleRim.color.setHex(0xc8d6ff);
    cx.titleRim.position.set(-0.4, 1.2, -1.6);
    cx.titleRim.target.position.set(0, 0, 0);
    cx.titleRim.target.updateMatrixWorld();
    if (cx.mode === 'load') {
      cx.mode = 'play';
      ui.setMenu(null);
      cx.dieCineTarget = 0;
      cx.dieCine = 0;
      cx.titleDieHome();
    }
    if (g.intro) {
      const acorda = () => {
        cx.veil = 0;
        cx.veilGo = false;
        cx.veilQuad = false;
        cx.startIntro(); // a cena de acordar começa no preto e abre sozinha (toma o plano preto para si)
      };
      // (DESIGN.md §233) O PRÓLOGO EM MURAL, na 1ª vez: o mundo fica no preto e parado enquanto a tela dele conta a história (§261); no fim
      // (ou pulado), a cena de acordar começa como sempre
      cx.holds++;
      const tocou = prologo.play(
        () => {
          cx.holds = Math.max(0, cx.holds - 1);
          acorda();
        },
        // (§238) o som do prólogo: a música dele e os efeitos do mural; o mundo cala enquanto ele toca
        { ev: (e, n) => cx.sfx.prologo(e, n), cena: (c) => cx.sfx.prologoCena(c), fx: (n) => cx.sfx.proFx(n), destrava: () => cx.sfx.unlock() },
      );
      if (tocou) {
        cx.veil = 1;
        cx.veilGo = false;
        cx.veilQuad = true;
      } else {
        cx.holds = Math.max(0, cx.holds - 1);
        acorda();
      }
    } else if (cx.veil > 0) {
      cx.veilGo = true;
      window.setTimeout(() => g.cap?.(), 700);
    } else g.cap?.();
    if (lock) cx.requestLock();
  };
  // pronto? (a tela inicial espera o cenário; a de carregamento espera também o som). O tempo máximo evita esperar para sempre por um
  // arquivo que não vem
  let readyT = 0;
  // A TELA DE CARREGAMENTO DA ABERTURA (pedido do Pedro, DESIGN.md §105): ao abrir o jogo, antes do idioma, da editora e da tela inicial, a
  // MESMA tela do Novo jogo (a parede, a frase que a luz enche, o dado 2D) espera tudo chegar: modelos, fonte, sons e a placa de vídeo com os
  // materiais de todas as salas. Por baixo, a tela inicial já se prepara no preto. Antes, a escolha do idioma subia vazia (a fonte ainda vindo)
  let bootT = 0;
  let barAlvo = 0;
  let barShown = 0; // a barra como o jogador a vê (anda macio até o valor de verdade)
  // PREPARAR A PLACA DE VÍDEO (DESIGN.md §104): na primeira vez que uma sala aparecia, a placa de vídeo montava os materiais dela (os
  // "shaders") e recebia as texturas, e o quadro engasgava (a Biblioteca, quase 1 s num aparelho lento). Agora, assim que os modelos chegam:
  //  · os MATERIAIS de todas as salas são montados de uma vez (em paralelo quando o navegador deixa: compileAsync), montados para a imagem do
  //    pós-processo, onde a sala é desenhada; a tela de carregamento espera isso terminar;
  //  · as TEXTURAS (~100 MB no capítulo 1) sobem aos poucos, das salas mais perto do jogador para as mais longe: ~10 ms por quadro nas
  //    telas de carregamento e inicial (nada a jogar ali), ~2 ms durante o jogo. Uma sala que aparece antes de a fila chegar nela sobe as
  //    dela na hora, como antes.
  const texQueue: THREE.Texture[] = [];
  const texOf = (o: THREE.Object3D, out: Set<THREE.Texture>) => {
    const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
    if (!m) return;
    for (const mt of Array.isArray(m) ? m : [m]) {
      for (const v of Object.values(mt as unknown as Record<string, unknown>)) if ((v as THREE.Texture)?.isTexture) out.add(v as THREE.Texture);
      const u = (mt as THREE.ShaderMaterial).uniforms;
      if (u) for (const k in u) if ((u[k]?.value as THREE.Texture)?.isTexture) out.add(u[k].value as THREE.Texture);
    }
  };
  // A MEMÓRIA DA PLACA NO CELULAR (DESIGN.md §144). A fila acima punha na placa as texturas de TODAS as salas: ~1700 texturas, ~140 MB no
  // capítulo 1 e ~225 MB com o capítulo 2, para sempre, mais o contexto do caderno. No celular, é essa conta que derruba a placa de vídeo
  // quando um segundo contexto entra (a gema, o caderno). Agora, no celular (toque), só sobem as texturas das salas PERTO do jogador (a
  // caixa da sala a menos de 15 m da caixa da sala atual, ou a anterior e a seguinte na lista), e as das salas LONGE (mais de 35 m e fora
  // da vizinhança da lista) saem da placa quando ele muda de sala. Uma textura usada por qualquer sala perto, ou por nada de sala (o HUD, o
  // corredor), fica. Se uma sala longe aparecer, o motor sobe as dela na hora, como antes do §104. `?vram=tudo` volta ao de antes.
  // (`?vram=perto` liga o mesmo no PC, para testar)
  const VRAM_Q = new URLSearchParams(location.search).get('vram');
  const VRAM = (cx.COARSE || VRAM_Q === 'perto') && VRAM_Q !== 'tudo' ? { keep: 15, drop: 35 } : null;
  const roomBoxes: THREE.Box3[] = [];
  const texOwners = new Map<THREE.Texture, number[]>();
  const vramStats = { dropped: 0, kept: 0, queued: 0, geoOut: 0, asleep: 0, woke: 0, sleepMB: 0 };
  // AS SALAS LONGE DORMEM (Pedro, 16/12: «carregar só as salas próximas»; o celular congelava com ~1,7 GB). Além das texturas na placa (acima),
  // no celular as salas longe também soltam:
  //  · as MALHAS na placa de vídeo (a forma fica na memória do jogo; o three a sobe de novo sozinho quando a sala volta a ser desenhada);
  //  · a IMAGEM das texturas desenhadas (os canvases): ela vai para um PNG compacto e o canvas encolhe para 0×0; quando a sala fica perto, o PNG
  //    volta para o canvas (alguns ms, fora do quadro) e a textura sobe de novo. Só as imagens PARADAS (que ninguém redesenhou desde o começo:
  //    `version` igual à de quando o índice foi feito) dormem; as que a sala redesenha (lousas, giz, o que se acende) ficam acordadas.
  // A LÓGICA da sala (o puzzle, o estado, o que já foi resolvido) não muda nada: a sala continua montada, só a parte pesada dorme.
  // (testes) `?vramgeo=0` deixa as malhas na placa; `?vramimg=0` não deixa as imagens dormirem; `?vramwarm=0` põe as salas longe no quadro de tudo
  const VQ = new URLSearchParams(location.search);
  const V_GEO = VQ.get('vramgeo') !== '0';
  // (16/12, bug do Pedro: paredes pretas na Balança e cenário faltando na sala da piscina) o dormir das IMAGENS fica DESLIGADO até a causa ser
  // achada; `?vramimg=1` liga para testar. As malhas fora da placa e as salas longe fora do quadro de tudo continuam
  const V_IMG = VQ.get('vramimg') === '1';
  const V_WARM = VQ.get('vramwarm') !== '0';
  const geoOwners = new Map<THREE.BufferGeometry, number[]>();
  const geoOut = new Set<THREE.BufferGeometry>();
  // (16/12, bug do Pedro: «partes do cenário faltando») quem usa cada imagem é contado DE NOVO a cada troca de sala, varrendo a cena inteira (e
  // a do dado e a do caderno): um objeto criado depois da abertura (um pano, uma marca, uma coisa que a sala monta na hora) com a mesma imagem
  // de uma sala longe fazia a imagem dormir debaixo dele, e ele aparecia preto ou sumia
  type CvInfo = { tex: Set<THREE.Texture>; own: Set<number>; ver: Map<THREE.Texture, number> };
  const cvOwners = new Map<HTMLCanvasElement, CvInfo>();
  const isCanvas = (v: unknown): v is HTMLCanvasElement => typeof HTMLCanvasElement !== 'undefined' && v instanceof HTMLCanvasElement;
  const scanCanvases = () => {
    for (const e of cvOwners.values()) e.own.clear();
    const tset = new Set<THREE.Texture>();
    const add = (o: THREE.Object3D, i: number) => {
      tset.clear();
      texOf(o, tset);
      tset.forEach((tx) => {
        const cv = tx.image;
        if (!isCanvas(cv)) return;
        let e = cvOwners.get(cv);
        if (!e) cvOwners.set(cv, (e = { tex: new Set(), own: new Set(), ver: new Map() }));
        e.tex.add(tx);
        if (!e.ver.has(tx)) e.ver.set(tx, tx.version);
        e.own.add(i);
      });
    };
    const roomGroups = new Set<THREE.Object3D>(cx.rooms.map((r) => r.group));
    cx.rooms.forEach((r, i) => r.group.traverse((o) => add(o, i)));
    cx.scene.children.forEach((c) => !roomGroups.has(c) && c.traverse((o) => add(o, -1)));
    cx.dieScene.traverse((o) => add(o, -1));
    cx.bookScene.traverse((o) => add(o, -1));
  };
  type Sleep = { w: number; h: number; blob: Blob | null; cancel: boolean; waking: boolean };
  const asleep = new Map<HTMLCanvasElement, Sleep>();
  let waking = 0;
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__vramDbg = { asleep, cvOwners: () => cvOwners, wake: (cv: HTMLCanvasElement) => { const e = cvOwners.get(cv); if (e) wakeCanvas(cv, e); } }; // (testes)
  let activeSig = -1;
  let lastWatch = 0;
  const changed = (e: CvInfo) => [...e.tex].some((tx) => tx.version !== e.ver.get(tx));
  const sleepCanvas = (cv: HTMLCanvasElement, e: CvInfo) => {
    if (!V_IMG) return;
    if (asleep.has(cv) || cv.width * cv.height < 32 * 32) return;
    if (changed(e)) return; // (alguém redesenhou: fica acordada)
    const z: Sleep = { w: cv.width, h: cv.height, blob: null, cancel: false, waking: false };
    asleep.set(cv, z);
    try {
      cv.toBlob((b) => {
        if (z.cancel || !b) {
          asleep.delete(cv);
          return;
        }
        if (changed(e)) {
          asleep.delete(cv); // (redesenhada enquanto o PNG se fazia: fica acordada)
          return;
        }
        z.blob = b;
        for (const tx of e.tex) tx.dispose();
        cv.width = 0;
        cv.height = 0;
        vramStats.asleep++;
        vramStats.sleepMB += (z.w * z.h * 4) / 1048576;
      }, 'image/png');
    } catch {
      asleep.delete(cv);
    }
  };
  const wakeCanvas = (cv: HTMLCanvasElement, e: CvInfo) => {
    const z = asleep.get(cv);
    if (!z || z.waking) return;
    if (!z.blob) {
      z.cancel = true; // (o PNG ainda nem ficou pronto: ela nem chegou a dormir)
      asleep.delete(cv);
      return;
    }
    z.waking = true;
    waking++;
    const done = () => {
      waking--;
      asleep.delete(cv);
    };
    createImageBitmap(z.blob)
      .then((bmp) => {
        cv.width = z.w;
        cv.height = z.h;
        cv.getContext('2d')?.drawImage(bmp, 0, 0);
        bmp.close?.();
        for (const tx of e.tex) {
          tx.needsUpdate = true;
          e.ver.set(tx, tx.version); // (a nova versão é a «parada» daqui em diante)
        }
        vramStats.woke++;
        vramStats.sleepMB -= (z.w * z.h * 4) / 1048576;
      })
      .catch((err) => aviso('salas longe: acordar imagem', err)) // i18n-ok
      .finally(done);
  };
  const boxGap = (a: THREE.Box3, b: THREE.Box3) => {
    if (a.isEmpty() || b.isEmpty()) return Infinity;
    const dx = Math.max(0, a.min.x - b.max.x, b.min.x - a.max.x);
    const dy = Math.max(0, a.min.y - b.max.y, b.min.y - a.max.y);
    const dz = Math.max(0, a.min.z - b.max.z, b.min.z - a.max.z);
    return Math.hypot(dx, dy, dz);
  };
  // (o mundo mudou de salas: outra metade, ou as que faltavam chegaram) a conta de quem usa o quê recomeça
  const vramZera = () => {
    roomBoxes.length = 0;
    texOwners.clear();
    geoOwners.clear();
  };
  const vramIndex = () => {
    if (roomBoxes.length) return;
    cx.rooms.forEach((r, i) => {
      roomBoxes[i] = new THREE.Box3().setFromObject(r.group);
      const set = new Set<THREE.Texture>();
      r.group.traverse((o) => texOf(o, set));
      set.forEach((tx) => {
        const own = texOwners.get(tx);
        if (own) own.push(i);
        else texOwners.set(tx, [i]);
      });
    });
    // as malhas e as imagens (canvases) de cada sala
    cx.rooms.forEach((r, i) =>
      r.group.traverse((o) => {
        const g = (o as THREE.Mesh).geometry as THREE.BufferGeometry | undefined;
        if (g?.isBufferGeometry) {
          const own = geoOwners.get(g);
          if (own) own.push(i);
          else geoOwners.set(g, [i]);
        }
      }),
    );
    // o que não é de sala nenhuma (corredores, HUD, efeitos soltos na cena) conta como sempre perto (-1)
    const roomGroups = new Set<THREE.Object3D>(cx.rooms.map((r) => r.group));
    cx.scene.children.forEach(
      (c) =>
        !roomGroups.has(c) &&
        c.traverse((o) => {
          const g = (o as THREE.Mesh).geometry as THREE.BufferGeometry | undefined;
          if (g?.isBufferGeometry) geoOwners.get(g)?.push(-1);
        }),
    );
    const loose = new Set<THREE.Texture>();
    cx.scene.children.forEach((c) => !roomGroups.has(c) && c.traverse((o) => texOf(o, loose)));
    loose.forEach((tx) => {
      const own = texOwners.get(tx);
      if (own) own.push(-1);
    });
  };
  // perto (`r` = keep) ou não-longe (`r` = drop) da sala atual
  const vramNear = (cur: number, r: number) => {
    // (e as salas ATIVAS, as que se veem de onde ele está: a Biblioteca vista da passarela, as ligadas por passagem fora da fila)
    const n = cx.rooms.map((_, i) => Math.abs(i - cur) <= 1 || cx.activeRooms.has(i) || boxGap(roomBoxes[i], roomBoxes[cur]) < r);
    return Object.assign(n, { [-1]: true }) as boolean[];
  };
  const onCard = (tx: THREE.Texture) => (cx.renderer.properties.get(tx) as { __webglInit?: boolean }).__webglInit === true;
  const vramMove = () => {
    cx.vramRoom = cx.curRoom;
    vramIndex();
    const near = vramNear(cx.curRoom, VRAM!.keep);
    const notFar = vramNear(cx.curRoom, VRAM!.drop);
    const want: THREE.Texture[] = [];
    // as imagens: as das salas perto acordam; as só de salas longe dormem (quem usa cada uma é contado agora, na cena inteira)
    scanCanvases();
    cvOwners.forEach((e, cv) => {
      const own = [...e.own];
      if (own.some((i) => near[i])) wakeCanvas(cv, e);
      else if (!own.some((i) => notFar[i])) sleepCanvas(cv, e);
    });
    texOwners.forEach((own, tx) => {
      const cv = tx.image as HTMLCanvasElement | undefined;
      if (cv && asleep.has(cv)) return; // (dormindo ou acordando: sobe quando a imagem voltar)
      if (own.some((i) => near[i])) {
        if (!onCard(tx)) want.push(tx);
      } else if (!own.some((i) => notFar[i]) && onCard(tx)) {
        tx.dispose(); // (sai da placa; a imagem fica na memória e sobe de novo se a sala voltar a ficar perto)
        vramStats.dropped++;
      }
    });
    // as malhas só de salas longe saem da placa (voltam sozinhas quando a sala é desenhada de novo)
    geoOwners.forEach((own, g) => {
      if (own.some((i) => notFar[i])) geoOut.delete(g);
      else if (V_GEO && !geoOut.has(g)) {
        g.dispose();
        geoOut.add(g);
        vramStats.geoOut++;
      }
    });
    // a fila passa a ser só a das salas perto, as da sala atual por último (pop tira do fim)
    want.sort((a, b) => Math.min(...texOwners.get(b)!.map((i) => Math.abs(i - cx.curRoom))) - Math.min(...texOwners.get(a)!.map((i) => Math.abs(i - cx.curRoom))));
    texQueue.length = 0;
    texQueue.push(...want);
    vramStats.queued += want.length;
  };
  // deixa visível, só durante `fn`, tudo o que está escondido embaixo de `root`. As LUZES ficam como estavam (uma luz a mais muda a conta dos
  // materiais, e o material montado com ela não serviria): a luz de uma sala escondida que ficaria acesa com a sala é apagada nesse meio-tempo
  const showAll = <R,>(root: THREE.Object3D, fn: () => R): R => {
    cx.sombras.estado.pula++; // (§341: os blocos juntos são do mundo como ele está; aqui está tudo à mostra)
    const lit = new Set<THREE.Object3D>();
    root.traverseVisible((o) => (o as THREE.Light).isLight && lit.add(o));
    const hidden: THREE.Object3D[] = [];
    const dark: THREE.Object3D[] = [];
    root.traverse((o) => {
      if ((o as THREE.Light).isLight) {
        if (o.visible && !lit.has(o)) {
          dark.push(o);
          o.visible = false;
        }
      } else if (!o.visible) {
        hidden.push(o);
        o.visible = true;
      }
    });
    try {
      return fn();
    } finally {
      cx.sombras.estado.pula--;
      for (const o of hidden) o.visible = false;
      for (const o of dark) o.visible = true;
    }
  };
  // UM QUADRO DE TUDO, na tela de carregamento (DESIGN.md §144, pedido do Pedro: pagar ali toda "primeira vez"). Montar os materiais não basta:
  // a primeira vez que algo é DESENHADO ainda sobe as malhas para a placa, e as sombras montam os materiais delas (a sombra de cada chama).
  // Então o mundo inteiro (todas as salas, o escondido também, sem cortar o que está fora da câmera) é desenhado uma vez na imagem do
  // pós-processo, com as sombras, e o dado e o giz do HUD também. O quadro seguinte desenha por cima; o jogador nunca vê este
  const fullWarm = () => {
    const t0 = performance.now();
    const culled: THREE.Object3D[] = [];
    const prevRt = cx.renderer.getRenderTarget();
    // (celular, DESIGN.md §225) o quadro de tudo subia para a placa as texturas de TODAS as salas (~150 MB com os três capítulos) e só no 1º
    // quadro de jogo as das salas longe saíam: na tela inicial e no carregamento a placa ficava no pico. Agora as texturas das salas longe
    // ficam de fora deste quadro (a versão 0 diz ao three «ainda sem imagem»: ele desenha sem subir nada); os materiais, as malhas e as
    // sombras se preparam igual, e as texturas sobem pela fila quando a sala fica perto, como já era
    const held: [THREE.Texture, number][] = [];
    // (Pedro, 16/12) e as salas longe nem entram neste quadro: as malhas delas não sobem para a placa na abertura (o pico que travava o celular)
    // (fora da cena durante o quadro: o `showAll` abaixo acende tudo o que está escondido, então esconder não bastava)
    const farHidden: THREE.Object3D[] = [];
    const sceneOrder = cx.scene.children.slice();
    if (VRAM) {
      vramIndex();
      const near = vramNear(cx.curRoom, VRAM.keep);
      cx.rooms.forEach((r, i) => {
        if (V_WARM && !near[i] && r.group.parent === cx.scene) {
          cx.scene.remove(r.group);
          farHidden.push(r.group);
        }
      });
      texOwners.forEach((own, tx) => {
        if (!own.some((i) => near[i]) && !onCard(tx) && tx.version > 0) {
          held.push([tx, tx.version]);
          tx.version = 0;
        }
      });
    }
    try {
      showAll(cx.scene, () => {
        cx.scene.traverse((o) => {
          if (o.frustumCulled) {
            culled.push(o);
            o.frustumCulled = false;
          }
        });
        cx.renderer.shadowMap.needsUpdate = true;
        // (e todas as luzes com sombra refazem o mapa: as chamas do pool e a luz principal de cada sala montam os materiais da sombra)
        cx.scene.traverse((o) => {
          const l = o as THREE.PointLight;
          if (l.isLight && l.castShadow && l.shadow) l.shadow.needsUpdate = true;
        });
        cx.renderer.setRenderTarget(cx.rt);
        // (as salas longe e as vizinhas cortadas ficam nas camadas 1 e 2, que a câmera não vê: neste quadro ela vê)
        const mask = cx.camera.layers.mask;
        cx.camera.layers.enable(1);
        cx.camera.layers.enable(2);
        try {
          cx.renderer.render(cx.scene, cx.camera);
        } finally {
          cx.camera.layers.mask = mask;
        }
      });
      showAll(cx.dieScene, () => {
        cx.renderer.setRenderTarget(cx.rtHud);
        cx.renderer.render(cx.dieScene, cx.dieCam);
      });
      // (§341: e os blocos de sombra das salas desta primeira leva; as outras têm os delas no quadro de cada uma)
      const longe = new Set(farHidden);
      cx.sombras.sobe(cx.rooms.map((r) => r.group as THREE.Object3D).filter((g) => !longe.has(g)), cx.camera, cx.rt);
      for (const r of cx.rooms) if (!longe.has(r.group)) r.antesDoQuadro?.(cx.renderer);
    } catch (e) {
      if (import.meta.env.DEV) console.warn('[placa de vídeo] o quadro de tudo falhou (cada coisa se prepara na primeira vez):', e);
    } finally {
      for (const o of culled) o.frustumCulled = true;
      for (const [tx, v] of held) tx.version = v;
      if (farHidden.length) {
        for (const g of farHidden) cx.scene.add(g);
        cx.scene.children.splice(0, cx.scene.children.length, ...sceneOrder); // (a ordem de antes)
      }
      cx.renderer.setRenderTarget(prevRt);
      cx.shadowsDirty = true;
    }
    if (import.meta.env.DEV) console.info(`[placa de vídeo] um quadro de tudo em ${Math.round(performance.now() - t0)} ms (${cx.renderer.info.memory.geometries} malhas na placa)`);
  };
  const warmUp = () => {
    cx.warmState = 'going';
    cx.warmT0 = performance.now();
    try {
      cx.scene.updateMatrixWorld(true);
      // a fila das texturas: a sala do jogador e as vizinhas primeiro
      const seen = new Set<THREE.Texture>();
      const order = cx.rooms.map((_, i) => i).sort((a, b) => Math.abs(a - cx.curRoom) - Math.abs(b - cx.curRoom));
      const queue: THREE.Texture[] = [];
      const take = (g: THREE.Object3D) => {
        const set = new Set<THREE.Texture>();
        g.traverse((o) => texOf(o, set));
        set.forEach((tx) => {
          if (seen.has(tx) || (tx as THREE.Texture & { isRenderTargetTexture?: boolean }).isRenderTargetTexture || (tx as THREE.DepthTexture).isDepthTexture) return;
          seen.add(tx);
          queue.push(tx);
        });
      };
      order.forEach((i) => take(cx.rooms[i].group));
      take(cx.scene);
      let warmList = queue;
      if (VRAM) {
        // (celular, §144: só as texturas das salas perto, e as que não são de sala nenhuma)
        vramIndex();
        cx.vramRoom = cx.curRoom;
        const near = vramNear(cx.curRoom, VRAM.keep);
        warmList = queue.filter((tx) => {
          const own = texOwners.get(tx);
          return !own || own.some((i) => near[i]);
        });
        vramStats.kept = warmList.length;
      }
      texQueue.push(...warmList.reverse()); // (pop tira do fim: o fim é o mais perto)
      // os materiais: montados para a imagem do pós-processo (a sala é desenhada nela, não direto na tela; senão a placa de vídeo monta
      // tudo de novo na primeira vez de cada sala)
      const prevRt = cx.renderer.getRenderTarget();
      cx.renderer.setRenderTarget(cx.rt);
      // (DESIGN.md §144) com TUDO visível durante a chamada: o three só monta o que está visível, e o que nasce escondido (a gema no nicho, o
      // pilar que sobe, a cal, a chama do dado queimando, os efeitos) montava o material na primeira vez que aparecia, no meio do jogo
      let job: Promise<unknown>;
      try {
        job = showAll(cx.scene, () => cx.renderer.compileAsync(cx.scene, cx.camera));
      } finally {
        cx.renderer.setRenderTarget(prevRt);
      }
      // O CADERNO TAMBÉM (DESIGN.md §144): o contexto gráfico do caderno só montava os materiais e recebia as texturas na primeira vez que
      // aparecia, e numa partida continuada essa primeira vez era a cena da gema (9 materiais e 8 texturas no meio dela). Agora tudo dele (o
      // livro, as folhas que viram, a placa do fundo, a gema, o halo e o pó) é montado aqui, com tudo visível só durante a chamada
      const bookJob = (() => {
        try {
          const j = showAll(cx.bookScene, () => cx.bookRenderer.compileAsync(cx.bookScene, cx.dieCam));
          const bt = new Set<THREE.Texture>();
          cx.bookScene.traverse((o) => texOf(o, bt));
          bt.forEach((tx) => cx.bookRenderer.initTexture(tx));
          // e desenha o caderno uma vez, escondido (o canvas dele está fora da tela), para subir as malhas: a primeira vez que ele aparece
          // (a tecla J, a gema) já não monta nada
          return j
            .catch(() => undefined)
            .then(() => {
              showAll(cx.bookScene, () => cx.bookRenderer.render(cx.bookScene, cx.dieCam));
              cx.bookRenderer.clear();
            })
            .catch(() => undefined);
        } catch {
          return Promise.resolve(); // (se falhar, o caderno se prepara na primeira vez, como antes)
        }
      })();
      Promise.all([job.catch(() => undefined), bookJob])
        .catch(() => undefined)
        .finally(() => {
          if (!cx.finais.ativo()) fullWarm(); // (um final já pedido: o mundo não volta a ver-se, e este quadro trava a cena)
          // (no celular, o quadro de tudo subiu as texturas de todas as salas: as das salas longe saem da placa no 1º quadro de jogo)
          if (VRAM) cx.vramRoom = -1;
          cx.warmState = 'done';
          if (import.meta.env.DEV) console.info(`[placa de vídeo] materiais de todas as salas prontos em ${Math.round(performance.now() - cx.warmT0)} ms; ${texQueue.length} texturas na fila`);
        });
    } catch {
      cx.warmState = 'done'; // (se falhar, o jogo segue como antes: cada sala se prepara na primeira vez)
    }
  };
  const warmTex = () => {
    // (também na tela inicial: as salas longe já dormem ali; e de novo quando muda o conjunto das salas ativas, que pode vir um quadro depois)
    if (VRAM && cx.warmState === 'done') {
      let sig = cx.activeRooms.size;
      cx.activeRooms.forEach((i) => (sig = sig * 31 + i + 1));
      if (cx.vramRoom !== cx.curRoom || sig !== activeSig) {
        activeSig = sig;
        vramMove();
      } else if (asleep.size && performance.now() - lastWatch > 1000) {
        // a vigia: uma vez por segundo, o que está nas salas ativas (e fora de sala) e usa uma imagem dormindo a acorda na hora
        lastWatch = performance.now();
        const tset = new Set<THREE.Texture>();
        const look = (o: THREE.Object3D) => {
          tset.clear();
          texOf(o, tset);
          tset.forEach((tx) => {
            const cv = tx.image;
            if (isCanvas(cv) && asleep.has(cv)) {
              const e = cvOwners.get(cv);
              if (e) {
                e.tex.add(tx);
                if (!e.ver.has(tx)) e.ver.set(tx, tx.version);
                wakeCanvas(cv, e);
              }
            }
          });
        };
        const roomGroups = new Set<THREE.Object3D>(cx.rooms.map((r) => r.group));
        cx.activeRooms.forEach((i) => cx.rooms[i]?.group.traverse(look));
        cx.scene.children.forEach((c) => !roomGroups.has(c) && c.traverse(look));
      }
    }
    if (!texQueue.length || cx.finais.ativo()) return;
    // (§144: nada sobe para a placa no meio da cena da gema nem com o caderno na mão)
    if (cx.gemFx.active() || cx.book.isOut()) return;
    const budget = cx.mode === 'load' ? (fase === 'pronto' ? 12 : folga) : cx.mode === 'title' ? 6 : 2; // (na tela inicial o dado ainda se mexe: menos de uma vez)
    const t0 = performance.now();
    do {
      const tx = texQueue.pop()!;
      try {
        cx.renderer.initTexture(tx);
      } catch {
        /* uma textura que não sobe agora sobe quando aparecer */
      }
    } while (texQueue.length && performance.now() - t0 < budget);
    if (import.meta.env.DEV && !texQueue.length) console.info(`[placa de vídeo] texturas de todas as salas na placa em ${Math.round(performance.now() - cx.warmT0)} ms`);
  };
  // ── O RESTO DO MUNDO, POR PARTES (DESIGN.md §317; engine/aospoucos.ts) ──
  // Com a primeira leva pronta (montada, com os materiais e desenhada uma vez), as outras salas entram uma por passo: a sala é montada e os materiais dela começam a
  // ser preparados ao lado (em paralelo); no fim, os corredores; depois as texturas (a fila do `warmTex`) e um quadro por sala (o `fullWarm` aos pedaços: as malhas na
  // placa e os materiais das sombras). Quando o jogo começa, tudo isso já passou, como antes
  let fase: 'salas' | 'texturas' | 'quadros' | 'pronto' = cx.aosPoucos.faltam() ? 'salas' : 'pronto';
  let jobs = 0;
  let ritmo: 'para' | 'devagar' | 'livre' = 'devagar'; // (a interface diz: a abertura da editora não pode engasgar; App.tsx)
  let tPasso = performance.now(); // o último passo dado
  const quadros: THREE.Object3D[] = [];
  const naPlaca = new WeakSet<THREE.Object3D>(); // (o que já foi desenhado uma vez, no quadro da primeira leva)
  if (fase === 'salas') cx.rooms.forEach((r) => naPlaca.add(r.group));
  const materiaisDe = (g: THREE.Object3D) => {
    const prevRt = cx.renderer.getRenderTarget();
    cx.renderer.setRenderTarget(cx.rt);
    jobs++;
    try {
      showAll(g, () => cx.renderer.compileAsync(g, cx.camera, cx.scene))
        .catch(() => undefined)
        .finally(() => jobs--);
    } catch {
      jobs--;
    } finally {
      cx.renderer.setRenderTarget(prevRt);
    }
  };
  // A QUALIDADE MUDOU NO MEIO (DESIGN.md §339, 29/12): o número de luzes e o tipo da sombra entram no programa de cada material, então mudar um deles remonta TODOS. Isso
  // acontecia no quadro seguinte, um material de cada vez, com o jogo parado (segundos no Windows; e o teste de desempenho troca quatro vezes: era ele que travava).
  // Agora: primeiro o que está à vista, em paralelo, com a última imagem segura na tela; depois as outras salas, uma de cada vez, com o jogo andando
  let remontaN = 0;
  let segura = false; // o que está à vista ainda se monta: o mundo não é redesenhado (a última imagem fica)
  let remontando = false; // alguma sala ainda por montar
  const montaMateriais = (gs: THREE.Object3D[]) => {
    const prevRt = cx.renderer.getRenderTarget();
    cx.renderer.setRenderTarget(cx.rt);
    try {
      return Promise.all(gs.map((g) => showAll(g, () => cx.renderer.compileAsync(g, cx.camera, cx.scene)).catch(() => undefined)));
    } catch {
      return Promise.resolve([]); // (se falhar, cada material se monta quando aparecer, como antes)
    } finally {
      cx.renderer.setRenderTarget(prevRt);
    }
  };
  const remonta = () => {
    if (cx.warmState === 'no') return; // (ainda não montou nada: a montagem de sempre já sai com a qualidade nova)
    const n = ++remontaN;
    const vale = () => n === remontaN;
    remontando = true;
    if (cx.warmState === 'going') {
      window.setTimeout(() => vale() && remonta(), 150); // (a montagem da chegada acaba primeiro)
      return;
    }
    segura = true;
    preparoStore.set(true);
    const salas = new Set(cx.rooms.map((r) => r.group as THREE.Object3D));
    const perto = [...cx.scene.children.filter((o) => !salas.has(o) && !(o as THREE.Light).isLight), ...[...cx.activeRooms].map((i) => cx.rooms[i].group)];
    const solta = () => {
      if (!vale() || !segura) return;
      segura = false;
      preparoStore.set(false);
    };
    window.setTimeout(solta, 45000); // (a rede: a imagem nunca fica presa)
    void (async () => {
      await montaMateriais(perto);
      solta();
      const ja = new Set(perto);
      const ordem = cx.rooms.map((_, i) => i).sort((a, b) => Math.abs(a - cx.curRoom) - Math.abs(b - cx.curRoom));
      for (const i of ordem) {
        if (!vale()) return;
        const g = cx.rooms[i].group;
        if (ja.has(g)) continue;
        await montaMateriais([g]);
        await new Promise((r) => window.setTimeout(r, 0));
      }
      if (vale()) remontando = false;
    })();
  };
  // UM QUADRO DE UMA SALA (a camada 3 é só dela): as malhas sobem para a placa e as sombras montam os materiais delas
  const showTodos = (gs: THREE.Object3D[], fn: () => void): void => (gs.length ? showAll(gs[0], () => showTodos(gs.slice(1), fn)) : fn());
  const quadroDe = (gs: THREE.Object3D[]) => {
    const prevRt = cx.renderer.getRenderTarget();
    const mask = cx.camera.layers.mask;
    const vista = cx.rt.viewport.clone();
    cx.rt.viewport.set(0, 0, 4, 4); // (o que interessa é subir e montar, não pintar: num canto de 4 por 4 pontos)
    const volta: [THREE.Object3D, number, boolean][] = [];
    try {
      showTodos(gs, () => {
        for (const g of gs) g.traverse((o) => {
          if (!(o as THREE.Mesh).isMesh && !(o as THREE.Sprite).isSprite && !(o as THREE.Points).isPoints) return;
          volta.push([o, o.layers.mask, o.frustumCulled]);
          o.layers.set(3);
          o.frustumCulled = false;
        });
        // (só elas são desenhadas; as luzes todas contam, porque o número delas faz parte do material)
        cx.scene.traverse((o) => {
          if ((o as THREE.Light).isLight) o.layers.enable(3);
        });
        cx.camera.layers.set(3);
        // (uma luz de cada tipo que faz sombra chega para montar os materiais da sombra)
        const tipos = new Set<string>();
        cx.scene.traverseVisible((o) => {
          const l = o as THREE.PointLight;
          if (!l.isLight || !l.castShadow || !l.shadow || tipos.has(l.type)) return;
          tipos.add(l.type);
          l.shadow.needsUpdate = true;
        });
        cx.renderer.shadowMap.needsUpdate = true;
        cx.renderer.setRenderTarget(cx.rt);
        cx.renderer.render(cx.scene, cx.camera);
      });
    } catch (e) {
      if (import.meta.env.DEV) console.warn('[mundo aos poucos] o quadro de uma sala falhou:', e);
    } finally {
      cx.camera.layers.mask = mask;
      for (const [o, l, f] of volta) {
        o.layers.mask = l;
        o.frustumCulled = f;
      }
      cx.rt.viewport.copy(vista);
      cx.renderer.setRenderTarget(prevRt);
      cx.shadowsDirty = true;
    }
  };
  cx.aosPoucos.ouve({
    aoChegar: (i) => materiaisDe(cx.rooms[i].group),
    aoFim: () => {
      vramZera();
      if (espera) lugar();
      fase = 'texturas';
      tFase = performance.now();
      const seen = new Set<THREE.Texture>();
      const perto = VRAM ? (vramIndex(), vramNear(cx.curRoom, VRAM.keep)) : null;
      // (os corredores nasceram agora: os materiais são os das salas)
      cx.scene.children.forEach((c) => !cx.rooms.some((r) => r.group === c) && c.userData.connector && quadros.push(c));
      const ordem = cx.rooms.map((_, i) => i).sort((a, b) => Math.abs(b - cx.curRoom) - Math.abs(a - cx.curRoom)); // (as mais longe primeiro: as filas tiram do fim)
      for (const i of ordem) {
        const g = cx.rooms[i].group;
        if (cx.aosPoucos.vazia(i) || naPlaca.has(g) || (perto && V_WARM && !perto[i])) continue;
        quadros.push(g);
        if (!VRAM) g.traverse((o) => texOf(o, seen)); // (no celular, a fila é a do `vramMove`: só as das salas perto)
      }
      texQueue.unshift(...[...seen].filter((tx) => !onCard(tx) && !(tx as THREE.Texture & { isRenderTargetTexture?: boolean }).isRenderTargetTexture && !(tx as THREE.DepthTexture).isDepthTexture));
      if (VRAM) cx.vramRoom = -1;
    },
  });
  const restoTick = () => {
    const t0 = performance.now();
    // (num aparelho em que o quadro já demora, por causa da placa a montar os materiais, dar um passo curto por quadro seria esperar à toa: o passo cresce com o quadro)
    folga = Math.max(45, Math.min(1200, (t0 - tQuadro - gasto) * 2));
    tQuadro = t0;
    // (na tela de carregamento, os passos curtos vão juntos no mesmo quadro)
    while (restoPasso() && cx.mode === 'load' && performance.now() - t0 < folga);
    gasto = performance.now() - t0;
  };
  let leva = 1; // (salas por quadro, atrás da tela de carregamento)
  let deQuadros = 0; // (quantas eram, para a barra)
  let tFase = 0; // (quando a última sala entrou)
  let cerca: WebGLSync | null = null; // (a última leva de salas, ainda na placa)
  let tCerca = 0;
  let folga = 45;
  let tQuadro = performance.now();
  let gasto = 0; // (o que o próprio passo tomou do quadro passado)
  // um passo; true = andou, e pode dar outro já
  const restoPasso = (): boolean => {
    if (fase === 'pronto' || cx.warmState === 'going') return false;
    const agora = performance.now();
    if (cx.mode === 'play') {
      if (fase !== 'salas') fase = 'pronto';
      return false;
    } // (alguém entrou no jogo sem esperar: o resto se prepara na primeira vez de cada sala)
    if (cx.warmState !== 'done' && !(cx.mode === 'load' && cx.loadT > 12)) return false;
    if (cx.booting && (cx.goT >= 0 || cx.sfx.progress >= 1)) return false; // (na abertura: só enquanto a barra espera os sons; com eles prontos, a tela inicial vem já)
    const livre = (cx.mode === 'load' && cx.goT < 0) || cx.booting;
    if (!livre) {
      if (ritmo === 'para' || cx.titleTr || cx.goT >= 0) return false;
      // (só com as mãos paradas, também na escolha do idioma: um passo tapava o mouse, e a opção acendia atrasada, §341)
      if (cx.titleIdle < 0.9) return false;
      // (na tela inicial, com folga entre um passo e outro; o véu a abrir não engasga)
      if (ritmo === 'devagar' && (cx.veilGo || agora - tPasso < 320)) return false;
      if (ritmo === 'livre' && agora - tPasso < 90) return false;
    }
    if (fase === 'salas') {
      tPasso = agora;
      cx.aosPoucos.passo();
    } else if (fase === 'texturas') {
      // (os materiais e as texturas primeiro: um quadro que tivesse de esperar por eles parava a página inteira)
      if (texQueue.length || (jobs > 0 && agora - tFase < 60000)) tPasso = agora;
      else {
        fase = 'quadros';
        deQuadros = quadros.length;
      }
      return false;
    } else {
      if (cerca) {
        const gl = cx.renderer.getContext() as WebGL2RenderingContext;
        if (gl.getSyncParameter(cerca, gl.SYNC_STATUS) !== gl.SIGNALED && agora - tCerca < 30000) {
          tPasso = agora; // (não está parado: é a placa que trabalha)
          return false;
        }
        gl.deleteSync(cerca);
        cerca = null;
      }
      // (atrás da tela de carregamento, várias salas por quadro; os corredores, que são pequenos e ficam para o fim, todos juntos)
      const soCorredores = cx.mode === 'load' && !!quadros.length && !!quadros[quadros.length - 1].userData.connector;
      // (§341) quantas de cada vez: tantas quantas couberem num instante curto; dezesseis de uma vez paravam tudo por segundos
      const gs = quadros.splice(-(cx.mode !== 'load' ? 1 : soCorredores ? leva * 3 : leva)).reverse();
      if (gs.length) {
        const q0 = performance.now();
        quadroDe(gs);
        cx.sombras.sobe(gs, cx.camera, cx.rt);
        for (const r of cx.rooms) if (gs.includes(r.group)) r.antesDoQuadro?.(cx.renderer);
        const ms = performance.now() - q0;
        leva = Math.max(1, Math.min(12, Math.round(ms > 70 ? leva / 2 : ms < 30 ? leva + 1 : leva)));
        // (e a leva seguinte espera que a placa acabe esta, sem travar a página: a barra continua a andar num aparelho lento)
        const gl = cx.renderer.getContext() as WebGL2RenderingContext;
        cerca = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        tCerca = performance.now();
        gl.flush();
      } else fase = 'pronto';
      tPasso = performance.now();
      if (import.meta.env.DEV && fase === 'pronto') console.info(`[mundo aos poucos] pronto ${Math.round(performance.now())} ms depois de a página abrir`); // i18n-ok
    }
    return true;
  };
  // 0..1: quanto falta para o jogo poder começar (a barra)
  const quantoResto = () => (fase === 'salas' ? 0.7 * cx.aosPoucos.quanto() : fase === 'texturas' ? 0.75 : fase === 'quadros' ? 0.8 + 0.2 * (1 - (quadros.length + (cerca ? 1 : 0)) / Math.max(1, deQuadros + 1)) : 1);
  // a tela de carregamento cobre tudo e o mundo ainda não está inteiro (engine/frame.ts não o pinta)
  // (e, já inteiro, depois dos primeiros quadros dele: enquanto a frase da tela acaba de se encher, pintar o mundo que ninguém vê só fazia um aparelho lento esperar mais)
  const tapado = () => cx.mode === 'load' && cx.goT < 0 && cx.warmState !== 'going' && cx.drawn >= 2 && (fase !== 'pronto' || (inteiroDesde >= 0 && cx.drawn >= inteiroDesde + 3));
  let inteiroDesde = -1; // (quantos quadros já havia quando o mundo ficou inteiro: uns poucos têm de ser pintados antes de o jogo abrir)
  const emRitmo = (r: 'para' | 'devagar' | 'livre') => {
    ritmo = r;
  };
  let guardT = 0;
  if (bootGuard.safe) aviso(`a abertura anterior não terminou (${bootGuard.fails} seguida(s)); esta abre em modo seguro`); // i18n-ok
  const readyTick = (dt: number) => {
    readyT += dt;
    // (story/bootguard.ts) a abertura deu certo: 20 s jogando, ou 20 s na tela inicial já pronta
    if (cx.mode === 'play' || (cx.mode === 'title' && !cx.booting && cx.readySent)) {
      guardT += dt;
      if (guardT > 20) bootGuard.ok();
    }
    const models = loading.models();
    const fonts = loading.fonts();
    if (cx.warmState === 'no' && models >= 1 && cx.drawn >= 2 && !cx.trocando()) warmUp(); // (§234: no meio de uma troca de metade, espera a metade nova)
    else if (cx.warmState !== 'no') warmTex();
    restoTick();
    if (!cx.readySent && ((cx.drawn >= 4 && models >= 1 && fonts) || readyT > 10)) {
      cx.readySent = true;
      cx.opts.onReady?.();
    }
    if (cx.mode === 'load' || cx.booting) {
      const a = cx.sfx.progress;
      const p0 = 0.2 * Math.min(1, cx.drawn / 6) + 0.3 * models + 0.5 * a;
      const p = cx.booting ? p0 : 0.4 * p0 + 0.6 * quantoResto();
      barAlvo = p;
      barShown = Math.min(p, barShown + dt / 1.4); // (no mínimo ~1,4 s de barra: dá tempo de ver o fogo correr)
      // (o mundo tem de estar inteiro e o jogador no lugar dele antes de o jogo poder começar; se nada anda há 6 s, o que falta entra de uma vez)
      if (!cx.booting && fase !== 'pronto' && cx.loadT > 15 && performance.now() - tPasso > 6000) {
        cx.aosPoucos.agora();
        if (espera) lugar();
        fase = 'pronto';
      }
      const inteiro = cx.booting || (fase === 'pronto' && !espera);
      if (!inteiro) inteiroDesde = -1;
      else if (inteiroDesde < 0) inteiroDesde = cx.drawn;
      const ready = inteiro && cx.drawn >= inteiroDesde + 3 && ((barShown >= 0.999 && cx.drawn >= 6 && fonts && (viva?.boa() ? viva.acesa() : loadArt.allDone()) && cx.warmState === 'done' && waking === 0) || (cx.booting ? bootT : cx.loadT) > 15); // (waking: as imagens das salas perto ainda voltando) // (pronto: a frase inteira acesa e a placa de vídeo preparada)
      loading.set(ready ? 1 : barShown, ready, cx.sfx.unlocked);
    }
  };
  // o fundo da tela de carregamento (ui/loadart.ts): a parede, os desenhos a giz, a frase talhada que a luz enche (a barra)
  const loadArt = makeLoadArt();
  const backTex = new THREE.CanvasTexture(loadArt.canvas);
  backTex.magFilter = THREE.NearestFilter;
  backTex.minFilter = THREE.NearestFilter;
  backTex.generateMipmaps = false;
  backTex.colorSpace = THREE.NoColorSpace;
  cx.postMat.uniforms.tBack.value = backTex;
  // (§341) a tela que anda sozinha, numa linha separada: aqui só se diz até onde a barra pode ir
  const viva = cx.telaViva;
  const simboloAceso = (i: number, n: number) => cx.sfx.unlocked && cx.sfx.glyph(i, n, -0.3 + (0.6 * i) / Math.max(1, n - 1));
  if (viva) viva.aoSimbolo = simboloAceso;
  const loadBackTick = (dt: number) => {
    if (viva?.boa()) {
      viva.tam(cx.rt.width, cx.rt.height);
      viva.paleta((cx.postMat.uniforms.tLut.value as THREE.Data3DTexture).image.data as Uint8Array<ArrayBuffer>);
      viva.p(barAlvo, cx.postMat.uniforms.uBright.value as number);
      viva.mostra(true);
      return;
    }
    const w0 = loadArt.canvas.width;
    const h0 = loadArt.canvas.height;
    loadArt.resize(cx.rt.width, cx.rt.height);
    // (13/12, bug do Pedro) a tela mudou de tamanho no meio do carregamento (a tela cheia entrando, a janela maximizada): a textura antiga guarda o
    // tamanho velho na placa de vídeo e só a parte dela era atualizada; o resto da tela (a faixa da direita) ficava parado. Joga fora e refaz.
    if (loadArt.canvas.width !== w0 || loadArt.canvas.height !== h0) backTex.dispose();
    const goK = cx.goT >= 0 ? Math.min(1, cx.goT / 0.45) : 0;
    const ev = loadArt.paint(dt, barShown, goK, cx.life.out);
    backTex.needsUpdate = true;
    cx.postMat.uniforms.uBack.value = 1;
    // a cada símbolo em que a luz chega, a nota dele (celesta e harpa, a mesma das frases do jogo) e o dado espia o desenho que apareceu; com a
    // frase inteira acesa, ele se anima
    if (ev.glyph >= 0) {
      simboloAceso(ev.glyph, ev.n);
      loadVida.chegou();
    }
    if (ev.done) cx.life.react('perk');
  };
  const loadVida = makeLoadVida(loadArt);
  const loadTarget = (): LifeTarget | null => loadVida.alvo(barShown);
  return { begin, bootTick, bootGo, loadGo, finishGo, texQueue, vramZera, tapado, remonta, segura: () => segura, remontando: () => remontando, emRitmo, resto: () => ({ fase, quanto: +quantoResto().toFixed(2), jobs, espera }), VRAM, vramStats, readyTick, loadBackTick, loadTarget };

}
