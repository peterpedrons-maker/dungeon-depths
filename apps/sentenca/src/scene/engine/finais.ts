// OS FINAIS DO JOGO (docs/cap7/textos.md §5; HISTORIA.md, parte G). A parede lisa (rooms/c7parede.ts) lê a frase e pede um final (`ctx.fim`); aqui corre a cena, plano a plano, com a
// câmera solta do jogador, e no fim entram o cartão, os créditos e o último glifo (ui/final/FinalScreen.tsx, por cima do jogo). O que se VÊ em cada plano mora em `scene/finais/<id>.ts`.
//
// REGRAS
//   · o jogador NÃO muda de sala nem de metade do mundo: ele fica diante da parede, e o jogo salvo é o de lá. Os lugares de longe (o Museu, o Poço, a boca do poço) são PALCOS: um grupo
//     montado longe do mundo, com as luzes dele, feito com os mesmos construtores das salas; com um palco à vista, nenhuma sala é desenhada;
//   · pula-se como a abertura («Segure para pular»), menos o último plano: pular leva a ele;
//   · NUNCA se espera por uma cena: o palco monta-se aos poucos (engine/preparo.ts) enquanto ele anda pela parede lisa; ao pedir-se o final, o plano 1 entra nesse quadro;
//   · o marco do final (`fimconf`…) entra no começo do último plano; depois de tudo a página volta à tela inicial (toTitle, que recarrega), por isso nada aqui precisa ser desfeito.
import * as THREE from 'three';
import { C7_FINS, type FimId } from '../../story/c7textos';
import { finalStore } from '../../story/final';
import { dialogue } from '../../story/dialogue';
import { chatter } from '../../story/chatter';
import { progress, type Flag } from '../../story/progress';
import { ui } from '../../story/ui';
import type { Tx } from '../../i18n';
import type { Sfx } from '../audio';
import type { Place } from '../place';
import type { Ctx, Room } from '../types';
import { Emitter } from '../kit';
import { NOMES7 } from '../rooms/c7nomes';
import { agora, chega, criaAquecedor, pesa, solta, type Passo, type Placa } from './preparo';

export interface FinaisCtx {
  readonly rooms: Room[];
  readonly places: Place[];
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly sfx: Sfx;
  readonly curRoom: number;
  readonly fadeMat: THREE.MeshBasicMaterial;
  readonly fadeQuad: THREE.Mesh;
  cineCam: null | { pos: THREE.Vector3; look: THREE.Vector3 };
  fovCine: number;
  holds: number;
  saveIn: number;
  roomSkip: { room: number; f: () => void } | null;
  readonly say: (glyphs: string[], o?: { delay?: number; joy?: boolean }) => void; // o dado da mão fala (o balão dele)
  readonly makeCtx: (i: number) => import('../types').Ctx;
  readonly saveGame: (then?: () => void) => void;
  // (o cenógrafo) a cara do plano, no lugar da da sala: o ar (névoa, luz de todo lado, paleta) e o dado e o giz da mão fora da imagem
  ar: Ar | null;
  palMix: { de: number; para: number; k: number } | null;
  semMao: boolean;
  readonly poeAr: () => void; // aplica o ar JÁ (o corte e a cor no mesmo quadro)
  readonly rt: THREE.WebGLRenderTarget; // a imagem da sala, antes do pós-processo
  readonly lutFor: (ch: number) => THREE.Data3DTexture;
  readonly renderer: THREE.WebGLRenderer;
  readonly mode: string;
  readonly quente: () => boolean; // a placa de vídeo já preparou o mundo (só depois disto se prepara o palco)
  readonly sombras: () => number; // quantas luzes com sombra a cena vai ter
  readonly comSombra: () => void; // (com as sombras desligadas nas Configurações) acende UMA luz com sombra, a mais barata, até ao fim da cena
}
// o AR de um plano: a cor e o alcance da névoa, a luz que vem de todo lado, e a paleta (a chave de `PALETTES`)
export interface Ar {
  cor: number;
  perto: number;
  longe: number;
  luz: number; // a cor da luz de todo lado
  forca: number;
  paleta: number;
  traco?: number; // o contorno escuro das coisas (1 = o do jogo)
  vaza?: number; // quanto a luz forte vaza para os vizinhos (1 = o do jogo)
  contato?: number; // a sombra de contato que o pós-processo põe em tudo (1 = a do jogo; 0 = nenhuma, para uma coisa filmada fora da escala dela)
}

// o que um plano tem na mão, a cada quadro
export interface Quadro {
  t: number; // segundos neste plano
  dt: number;
  u: number; // 0..1 do plano
  readonly palco: Palco;
  // a câmera, no MUNDO (`corta`: o campo de visão muda de uma vez). Sem chamar isto no plano, vê-se pelos olhos do jogador, com o dado na mão
  cam(pos: THREE.Vector3, look: THREE.Vector3, fov?: number, corta?: boolean): void;
  // um ponto de uma sala montada (pelo nome da planta), no mundo
  de(sala: string, x: number, y: number, z: number, out?: THREE.Vector3): THREE.Vector3;
  sala(nome: string): Room | undefined;
  veu(cor: number, k: number): void; // a tela coberta de uma cor (0 = nada, 1 = toda); fica até mudar
  pensa(s: Tx): void; // a linha de pensamento, sem travar; sai sozinha com o plano
  dado(glyphs: string[]): void; // o dado da mão diz, uma vez
  som(k: string, v?: number): void; // o som do plano (audio.ts `final`): a chave e a força
  ar(a: Ar): void; // (vale até o plano seguinte dizer outro)
  // alguém fala em glifos na tira de papel; `notas`: embaixo de cada um, o que o jogador anotou no caderno. Sai sozinha com o plano
  fala(quem: 'escrivao' | 'eco', glyphs: string[], notas?: boolean): void;
  balao(p: THREE.Vector3): void; // o balão do dado sai deste ponto do mundo (o dado da cena, não o da mão)
}
export interface Plano {
  nome: string; // só para os testes e para o som
  dur: number; // segundos
  palco?: boolean; // o plano passa-se no palco: as salas não se desenham
  entra?(q: Quadro): void;
  quadro?(q: Quadro): void;
  sai?(q: Quadro): void;
}
// o palco: um grupo longe do mundo. `monta` põe nele uma sala inteira do jogo, com a cara dela (o `update` dela corre enquanto o palco está à vista)
export interface Palco {
  readonly grupo: THREE.Group;
  readonly O: THREE.Vector3; // a origem dele no mundo
  // ela corre com um contexto MUDO: não fala, não toca, não marca nada, e acha que tudo já foi feito
  monta(constroi: (ctx: Ctx) => Room, x?: number, y?: number, z?: number): Room;
  mudo(): Ctx; // (o mesmo contexto, para as peças que pedem um)
  acende(luzes: readonly Emitter[], pai: THREE.Object3D): void; // as chamas e luzes de `pai` (locais dele) entram no rodízio do motor quando ele está à vista
  corta(): void; // as luzes trocam de lugar de uma vez neste quadro (um corte dentro de um plano)
  tira(o: THREE.Object3D): void;
  readonly cenas: { readonly g: THREE.Group }[]; // os cenários montados (finais/base.ts `Cena`): só um à vista de cada vez
  comum<T>(nome: string, faz: () => Passo<T>): Passo<T>; // uma peça que mais de um final usa: monta-se uma vez, antes de se saber qual é
  ensaia(c: { readonly g: THREE.Group }, de: THREE.Vector3, olha: THREE.Vector3): void; // desenha um cenário uma vez às escondidas (coordenadas dele), para o corte para ele não travar
  paleta(n: number): void; // faz já a tabela de cor desta paleta (a primeira vez que se usa custa um quadro inteiro)
  frio(o: THREE.Object3D): void; // (mudou-se o programa de uma peça já pronta: aquece-se outra vez)
}
// UM FINAL MONTA-SE AOS POUCOS (engine/preparo.ts): dá primeiro os planos, e depois, a cada peça pronta, o número do primeiro plano que AINDA não se pode mostrar. O que os finais têm em
// comum (a sala do Juiz e a parede) já lá está: por isso o plano 1 começa logo, e o resto acaba de se montar por trás dele
export type Final = (cx: FinaisCtx, palco: Palco) => Generator<undefined | void | 'espera' | number | Plano[], void, unknown>;

const LONGE = new THREE.Vector3(0, 4000, 0);
const tela = new THREE.Vector3();
const MARCO: Record<FimId, Flag> = { conf: 'fimconf', nao: 'fimnao', denovo: 'fimdenovo', lancar: 'fimlancar' };
declare const __ATE__: number; // (o playtest vai sem os finais: ../../demo.ts)
const TODOS = (__ATE__ < 7 ? {} : {
  conf: () => import('../finais/conf'),
  nao: () => import('../finais/nao'),
  denovo: () => import('../finais/denovo'),
  lancar: () => import('../finais/lancar'),
}) as Record<FimId, () => Promise<{ default: Final }>>;

export function createFinais(cx: FinaisCtx) {
  let F: null | { id: FimId; planos: Plano[]; i: number; t: number; pensou: boolean; montadas: Room[]; q: Quadro; quer: null | { i: number; ate: number; para: boolean } } = null; // `quer`: o plano para onde saltar, assim que estiver pronto
  let parado = false; // (testes)
  delete document.documentElement.dataset.final; // (o caderno e a pausa, no celular: story.css)
  let chamou = false; // (o arquivo do final a chegar: um por jogo aberto)
  const bare = (n: string) => n.replace(/^Sala \d+ · /, '');
  // ── as LUZES do palco: as das peças à vista, levadas ao mundo a cada quadro (o motor empresta as de verdade, como às das salas) ──
  let luzes: { e: Emitter; m: Emitter; pai: THREE.Object3D }[] = [];
  let corte = true;
  const vistas: Emitter[] = [];
  const naVista = (o: THREE.Object3D | null) => {
    for (; o; o = o.parent) if (!o.visible) return false;
    return true;
  };
  const levaLuzes = () => {
    vistas.length = 0;
    for (const l of luzes) {
      if (l.m.lit !== l.e.lit) l.e.lit = l.m.lit;
      l.m.lit = 0;
      if (l.e.intensity < 0.5 || !naVista(l.pai)) continue;
      l.pai.updateWorldMatrix(true, false);
      l.m.pos.copy(l.e.pos).applyMatrix4(l.pai.matrixWorld);
      l.m.jit.copy(l.e.jit);
      [l.m.color, l.m.intensity, l.m.range, l.m.shadow, l.m.ouve, l.m.sombraDe] = [l.e.color, l.e.intensity, l.e.range, l.e.shadow, l.e.ouve, l.e.sombraDe];
      l.m.mexe = true; // (nas cenas alguém se mexe sempre: a sombra é refeita no rodízio)
      vistas.push(l.m);
    }
  };
  // o contexto mudo das peças do palco: nada fala, toca, trava nem se marca
  const mudoNovo = (): Ctx => {
    const base = cx.makeCtx(cx.curRoom);
    const nada = () => undefined;
    const fixos: Record<string, unknown> = {
      flag: () => true, have: () => ({ die: true, chalk: true }), milestone: () => false, here: () => false, paused: () => false, stage: () => 0, feetY: () => 0, introGen: () => 0,
      player: { pos: new THREE.Vector3(0, 1.6, 0), corpo: undefined },
      aim: () => ({ o: new THREE.Vector3(0, 1.6, 0), d: new THREE.Vector3(0, 0, -1) }),
    };
    return new Proxy(base, { get: (t, k: string) => (k in fixos ? fixos[k] : typeof t[k as keyof Ctx] === 'function' ? nada : t[k as keyof Ctx]) });
  };
  const palcoNovo = (montadas: Room[]): Palco => {
    let mudo: Ctx | null = null;
    const grupo = new THREE.Group();
    grupo.position.copy(LONGE);
    grupo.visible = false;
    cx.scene.add(grupo);
    const comuns = new Map<string, unknown>();
    return {
      cenas: [],
      *comum(nome, faz) {
        if (!comuns.has(nome)) comuns.set(nome, yield* faz());
        return comuns.get(nome) as never;
      },
      frio: (o) => aq.frio(o),
      paleta: (n) => cx.renderer.initTexture(cx.lutFor(n)),
      ensaia(c, de, olha) {
        if (obra?.pressa) return;
        // como há de aparecer: a mesma cena, a mesma câmera, a mesma imagem (o quadro que vem a seguir desenha-se por cima, ninguém o vê), e as sombras também
        const [K, R] = [cx.camera, cx.renderer];
        const era = { f: K.fov, p: K.position.clone(), q: K.quaternion.clone(), v: grupo.visible, cs: grupo.children.map((o) => o.visible) };
        grupo.visible = true;
        for (const o of grupo.children) o.visible = o === c.g;
        K.position.copy(de).add(c.g.position).add(LONGE);
        K.fov = 125; // (o que está em volta também: a câmera anda e roda)
        K.updateProjectionMatrix();
        K.lookAt(olha.clone().add(c.g.position).add(LONGE));
        for (const o of cx.scene.children) if ((o as THREE.PointLight).isPointLight && o.castShadow) (o as THREE.PointLight).shadow.needsUpdate = true;
        R.shadowMap.needsUpdate = true;
        R.setRenderTarget(cx.rt);
        try {
          R.render(cx.scene, K);
        } catch {
          /* (prepara-se na primeira vez que aparecer) */
        }
        R.setRenderTarget(null);
        K.fov = era.f;
        K.updateProjectionMatrix();
        K.position.copy(era.p);
        K.quaternion.copy(era.q);
        grupo.visible = era.v;
        grupo.children.forEach((o, k) => (o.visible = era.cs[k]));
        corte = true; // (as sombras eram as do outro cenário: refazem-se já)
      },
      grupo,
      O: LONGE.clone(),
      monta(constroi, x = 0, y = 0, z = 0) {
        const r = constroi(this.mudo());
        r.group.position.set(x, y, z);
        grupo.add(r.group);
        montadas.push(r);
        this.acende(r.emitters, r.group);
        return r;
      },
      mudo: () => (mudo ??= mudoNovo()),
      acende(es, pai) {
        for (const e of es) luzes.push({ e, m: new Emitter(new THREE.Vector3(), e.color, 0), pai });
      },
      corta: () => void (corte = true),
      tira: (o) => void o.removeFromParent(),
    };
  };
  // ══ O PREPARO ══ `obra`: o palco a ser montado. Começa quando ele entra na parede lisa (o que os quatro têm em comum) e continua com o final pedido
  interface Obra { id: FimId | null; palco: Palco; montadas: Room[]; planos: Plano[]; prontos: number; passos: Passo<void> | null; ms: number; quadros: number; maior: number; lentas: [string, number][]; onde: string; falhou: boolean; pressa: boolean; parado: number }
  let obra: Obra | null = null;
  let fora = 0; // há quanto tempo ele saiu de perto
  let frio = 0; // há quanto tempo ele está na parede com o mundo ainda por aquecer
  let trabalhou = 0;
  let quadroAntes = 0;
  let quadro = 0; // (ms) o último quadro, até 400
  let desde = 0; // (relógio) quando se começou a esperar por um plano; 0: não se espera
  const placa: Placa = {
    renderer: cx.renderer,
    scene: cx.scene,
    camera: cx.camera,
    deSala: (o) => cx.rooms.some((r) => r.group === o),
    sombras: () => cx.sombras(),
  };
  const aq = criaAquecedor(placa);
  const aquece = (o: Obra) => aq.aquece(o.palco.grupo, () => o.pressa);
  function* comum(o: Obra): Passo<void> {
    const m = yield* chega(__ATE__ < 7 ? Promise.reject(new Error('fora')) : import('../finais/lugares'));
    if (!m) return void (o.falhou = true);
    o.onde = 'juiz';
    yield* o.palco.comum('juiz', () => m.lugarJuiz(o.palco));
    yield* aquece(o);
    o.onde = 'parede';
    yield* o.palco.comum('parede', () => m.lugarParede(o.palco));
    yield* aquece(o);
    for (const k of Object.values(TODOS)) void k().catch(() => undefined); // (os arquivos dos quatro: nada a esperar da rede depois da frase)
  }
  function* proprio(o: Obra, id: FimId): Passo<void> {
    o.onde = id;
    const m = yield* chega(TODOS[id]());
    if (!m) return void (o.falhou = true);
    const g = m.default(cx, o.palco);
    for (let v = g.next(); !v.done; v = g.next()) {
      if (Array.isArray(v.value)) o.planos.push(...v.value);
      else if (typeof v.value === 'number') {
        yield* aquece(o);
        o.prontos = v.value;
        o.onde = `${id} ${v.value}`;
      } else {
        aq.esconde(o.palco.grupo); // (o cenário pode já estar à vista: o que nasce nele só aparece depois de aquecido)
        yield v.value;
      }
    }
    yield* aquece(o);
    o.prontos = Infinity;
  }
  function* junta(a: Passo<void> | null, b: Passo<void>): Passo<void> {
    if (a) yield* a;
    yield* b;
  }
  const comecaObra = () => {
    const montadas: Room[] = [];
    aq.limpa();
    obra = { id: null, palco: palcoNovo(montadas), montadas, planos: [], prontos: 0, passos: null, ms: 0, quadros: 0, maior: 0, lentas: [], onde: '', falhou: false, pressa: false, parado: 0 };
    obra.passos = comum(obra);
  };
  const larga = () => {
    if (!obra) return;
    obra.palco.grupo.removeFromParent();
    solta(obra.palco.grupo, cx.scene.children);
    obra = null;
    luzes = [];
  };
  // (`ctx.fimVem`: a parede já sabe o que leu e ainda está a ler) o que é só daquele final
  const prepara = (id: FimId) => {
    if (obra?.id && obra.id !== id) larga();
    if (!obra) comecaObra();
    const o = obra!;
    if (o.id === id) return;
    o.id = id;
    o.passos = junta(o.passos, proprio(o, id));
  };
  const trabalha = (ms: number) => {
    const o = obra;
    if (!o || (!o.passos && !aq.faltam())) return;
    const t0 = performance.now();
    o.quadros++;
    let t = t0;
    const conta = () => {
      const n = performance.now();
      if (n - t > o.maior) o.maior = n - t;
      if (n - t > 4) o.lentas.push([`${o.onde} ${agora.faz}`, Math.round((n - t) * 10) / 10]);
      t = n;
      return n - t0 < ms;
    };
    // primeiro o que já devia estar à vista e ficou para trás
    let cabe = true;
    while (cabe && aq.resto(o.palco.grupo, naVista)) cabe = conta();
    while (o.passos && (cabe || o.pressa)) {
      let v: IteratorResult<unknown, void>;
      try {
        v = o.passos.next();
      } catch (e) {
        console.error('[finais] uma peça não se montou:', o.onde, e); // i18n-ok
        o.falhou = true;
        v = { done: true, value: undefined };
      }
      cabe = conta();
      if (v.done) o.passos = null;
      if (v.value === 'espera') {
        // (uma espera que não anda: o arquivo não veio. Conta-se em quadros, e não de relógio: um quadro parado não é culpa dela)
        o.parado += Math.min(500, quadro);
        if (F && o.parado > 15000) (o.falhou = true), (o.passos = null);
        break;
      }
      o.parado = 0;
      if (!cabe && !o.pressa) break;
      if (t - t0 > 120) break;
    }
    trabalhou = performance.now();
    o.ms += trabalhou - t0;
  };
  const nome = () => bare(cx.rooms[cx.curRoom]?.name ?? '');
  const cuida = (dt: number) => {
    if (performance.now() - trabalhou < 5 && F?.i !== -1) return; // (num quadro com mais de um passo de simulação, uma vez só)
    // (uma parte do quadro, e não um número fixo: num aparelho que já desenha devagar, 5 ms por quadro nunca acabavam)
    const agoraMs = performance.now();
    quadro = Math.min(400, agoraMs - quadroAntes);
    quadroAntes = agoraMs;
    if (F) {
      // O LIMITE: por relógio, nunca se espera mais do que isto por um plano; depois monta-se o que falta de uma vez, sem esperar pela placa, e a cena segue com o que houver pronto
      const espera = F.i < 0 || !!F.quer || F.t > (F.planos[F.i]?.dur ?? Infinity);
      if (!espera) desde = 0;
      else if (!desde) desde = agoraMs;
      if (obra) obra.pressa = espera && agoraMs - desde > (F.i < 0 ? 3000 : 2500);
      return trabalha(espera ? Math.max(16, quadro * 0.6) : Math.max(5, quadro * 0.25));
    }
    if (cx.mode !== 'play') return;
    const n = nome();
    if (n === NOMES7[3]) {
      fora = 0;
      if (!cx.quente() && (frio += dt) < 10) return; // (o mundo ainda a preparar-se: deixa-se-lhe a placa, mas não para sempre)
      if (!obra) comecaObra();
      trabalha(Math.max(3, quadro * 0.15));
    } else if (obra && (fora += dt) > (n === NOMES7[2] ? 90 : 8)) larga(); // (foi-se embora: a memória volta)
  };
  const veu = (cor: number, k: number) => {
    cx.fadeMat.color.setHex(cor);
    cx.fadeMat.opacity = k;
    cx.fadeQuad.visible = k > 0.002;
  };
  // um erro num plano não pára a cena: o tempo dele corre na mesma e vem o seguinte
  let queixou = '';
  const tenta = (f: () => void) => {
    try {
      f();
    } catch (e) {
      const onde = `${F?.id} ${F?.planos[F.i]?.nome}`;
      if (queixou !== onde) console.error('[finais] um plano falhou:', onde, e); // i18n-ok
      queixou = onde;
    }
  };
  const entraNo = (i: number) => {
    const f = F!;
    f.i = i;
    f.t = 0;
    f.q.t = f.q.dt = f.q.u = 0;
    if (f.pensou) dialogue.clear();
    f.pensou = false;
    chatter.clear();
    cx.cineCam = null;
    cx.fovCine = 0;
    cx.camera.up.set(0, 1, 0); // (um plano pode ter torcido a câmera)
    corte = true;
    const p = f.planos[i];
    f.q.palco.grupo.visible = !!p.palco;
    if (i === f.planos.length - 1) {
      // o último plano: não se pula, e o final fica visto
      cx.roomSkip = null;
      progress.set(MARCO[f.id]);
      cx.saveGame();
      cx.saveIn = Infinity;
    }
    tenta(() => p.entra?.(f.q));
    tenta(() => p.quadro?.(f.q));
    depois();
  };
  const depois = () => {
    cx.semMao = !!cx.cineCam; // (com a câmera solta, o dado e o giz da mão não estão ali)
    if (cx.ar) {
      cx.poeAr();
      cx.palMix = { de: cx.ar.paleta, para: cx.ar.paleta, k: 0 };
    }
    levaLuzes();
  };
  const comeca = (id: FimId) => {
    if (F || chamou) return;
    chamou = true;
    cx.holds++;
    cx.saveIn = Infinity;
    ui.setBars(true);
    document.documentElement.dataset.final = id;
    cx.comSombra();
    chatter.clear();
    prepara(id);
    const { palco, montadas, planos } = obra!;
    const q: Quadro = {
      t: 0,
      dt: 0,
      u: 0,
      palco,
      cam(pos, look, fov, corta) {
        if (!cx.cineCam) {
          cx.cineCam = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
          corta = true;
        }
        cx.cineCam.pos.copy(pos);
        cx.cineCam.look.copy(look);
        if (fov) cx.fovCine = fov;
        if (corta && fov) {
          cx.camera.fov = fov;
          cx.camera.updateProjectionMatrix();
        }
      },
      de(sala, x, y, z, out = new THREE.Vector3()) {
        const i = cx.rooms.findIndex((r) => bare(r.name) === sala);
        return out.copy(cx.places[Math.max(0, i)].toWorld(new THREE.Vector3(x, y, z)));
      },
      sala: (nome) => cx.rooms.find((r) => bare(r.name) === nome),
      veu,
      pensa(text) {
        F!.pensou = true;
        dialogue.say([{ who: 'thought', text }], { block: false });
      },
      dado: (glyphs) => cx.say(glyphs, { delay: 0 }),
      som: (k, v = 1) => cx.sfx.final(id, k, v),
      ar: (a) => void (cx.ar = a),
      fala(quem, glyphs, notas) {
        F!.pensou = true;
        dialogue.say([{ who: quem, glyphs, notas }], { block: false });
      },
      balao(p) {
        const v = tela.copy(p).project(cx.camera);
        const st = document.documentElement.style;
        st.setProperty('--die-x', `${Math.max(14, Math.min(86, (v.x + 1) * 50)).toFixed(2)}%`);
        st.setProperty('--die-y', `${Math.max(26, Math.min(92, (1 - v.y) * 50)).toFixed(2)}%`);
        st.setProperty('--die-up', '2vh');
      },
    };
    F = { id, planos, i: -1, t: 0, pensou: false, montadas, q, quer: null };
    cx.roomSkip = {
      room: cx.curRoom,
      f: () => {
        if (!F || F.i < 0) return;
        tenta(() => F?.planos[F.i]?.sai?.(F.q));
        cx.sfx.final(id, 'pula', 1); // (o som do último plano, sem o que ficou para trás)
        vaiPara(F.planos.length - 1);
      },
    };
  };
  const pronto = (i: number) => !!obra && obra.planos.length > i && obra.prontos > i;
  // salta para um plano; se ele ainda se está a montar, fica o preto até estar
  const vaiPara = (i: number, ate = 0, para = false) => {
    if (!F) return;
    parado = false;
    if (F.i < 0 || !pronto(i)) {
      F.quer = { i, ate, para };
      if (F.i >= 0) veu(0x000000, 1);
      return;
    }
    if (F.quer) veu(0x000000, 0);
    F.quer = null;
    entraNo(i);
    for (let k = 0.05; k <= ate + 1e-6 && F.i === i; k += 0.05) anda(0.05, performance.now() / 1000 - ate + k);
    if (ate && cx.fovCine) (cx.camera.fov = cx.fovCine), cx.camera.updateProjectionMatrix();
    parado = para;
  };
  // a cada quadro, depois de o motor pôr a câmera e a cor do lugar
  const tick = (dt: number, t: number) => {
    cuida(dt);
    if (F?.i === -1 && pronto(0)) {
      cx.sfx.final(F.id, 'comeca', 1);
      entraNo(0);
    }
    if (F && obra?.falhou && (F.i < 0 || (F.quer && !pronto(F.quer.i)))) return acaba();
    if (F?.quer && F.i >= 0) {
      if (pronto(F.quer.i)) vaiPara(F.quer.i, F.quer.ate, F.quer.para);
      return;
    }
    anda(dt, t);
  };
  const anda = (dt: number, t: number) => {
    const f = F;
    if (!f || f.i < 0 || f.i >= f.planos.length) return; // (−1: ainda a preparar)
    if (parado) dt = 0;
    const p = f.planos[f.i];
    f.t += dt;
    f.q.t = f.t;
    f.q.dt = dt;
    f.q.u = Math.min(1, f.t / p.dur);
    tenta(() => {
      if (p.palco) for (const r of f.montadas) if (naVista(r.group)) r.update(dt, t);
      p.quadro?.(f.q);
    });
    depois();
    if (f.t < p.dur) return;
    if (f.i + 1 < f.planos.length && !pronto(f.i + 1) && !obra?.falhou) return; // (aparelho muito lento: o plano dura mais um pouco)
    tenta(() => p.sai?.(f.q));
    if (f.i + 1 < f.planos.length && pronto(f.i + 1)) return entraNo(f.i + 1);
    acaba();
  };
  // acabou: a imagem fica coberta, e entram o cartão, os créditos e o último glifo; depois, a tela inicial
  const acaba = () => {
    const f = F!;
    if (f.i < f.planos.length - 1) { // (uma peça não se montou: o final fica visto na mesma)
      cx.roomSkip = null;
      progress.set(MARCO[f.id]);
      cx.saveGame();
    }
    f.i = Math.max(1, f.planos.length);
    f.quer = null;
    if (f.pensou) dialogue.clear();
    veu(f.id === 'lancar' ? 0xffffff : 0x000000, 1);
    cx.sfx.final(f.id, 'creditos', 1);
    finalStore.set({ id: f.id, marca: C7_FINS[f.id].marca, som: (k, v = 1) => cx.sfx.final(f.id, k, v) });
  };
  return {
    comeca,
    prepara: (id: FimId) => void (F || prepara(id)),
    tick,
    ativo: () => chamou, // (com um final a correr, o mundo não volta a ver-se: boot.ts deixa de o preparar)
    noPalco: () => !!F && !!F.planos[F.i]?.palco, // (nenhuma sala precisa ser desenhada)
    // (testes) larga o final que corre, para começar outro na mesma página
    larga() {
      if (F?.pensou) dialogue.clear();
      larga();
      F = null;
      delete document.documentElement.dataset.final;
      chamou = parado = false;
    },
    // (testes) onde está a cena, e saltar para um plano
    estado: () => (F ? { id: F.id, i: F.i, plano: F.i < 0 ? 'prepara' : (F.planos[F.i]?.nome ?? 'fim'), t: +F.t.toFixed(2), planos: F.planos.map((p) => [p.nome, p.dur]) } : null),
    // (`ate`: e anda até aquele segundo dele, em passos de 1/20 s, sem desenhar; `para`: e fica ali, para a fotografia)
    vai: vaiPara,
    // (para filmar, quadro a quadro) anda este tempo e volta a parar
    passo(dt: number, t: number) {
      parado = false;
      anda(dt, t);
      parado = true;
      if (cx.fovCine) (cx.camera.fov = cx.fovCine), cx.camera.updateProjectionMatrix();
    },
    // (testes) o que o preparo gastou, em ms de trabalho, e o que pesa
    preparo() {
      if (!obra) return null;
      const p = pesa(obra.palco.grupo);
      return { id: obra.id, acabou: !obra.passos, faltam: aq.faltam(), pressa: obra.pressa, falhou: obra.falhou, faz: agora.faz, onde: obra.onde, prontos: obra.prontos, ms: Math.round(obra.ms), quadros: obra.quadros, maior: Math.round(obra.maior * 10) / 10, lentas: obra.lentas, malhasMB: +(p.malhas / 1e6).toFixed(2), imagensMB: +(p.imagens / 1e6).toFixed(2), grandes: [...p.texs].map((t) => t.image as { width: number; height: number }).map((i) => [i?.width ?? 0, i?.height ?? 0]).sort((a, b) => b[0] * b[1] - a[0] * a[1]).slice(0, 14).map((v) => v.join('x')), placa: { ...cx.renderer.info.memory, programas: cx.renderer.info.programs?.length } };
    },
    // as luzes do palco para o motor (com ele à vista, só elas); `ja` = um corte: trocam de lugar neste quadro
    luzes() {
      if (!F || !F.planos[F.i]?.palco) return null;
      const ja = corte;
      corte = false;
      return { luzes: vistas, so: true, ja };
    },
  };
}
