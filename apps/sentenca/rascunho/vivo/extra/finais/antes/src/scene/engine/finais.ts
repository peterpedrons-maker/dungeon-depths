// OS FINAIS DO JOGO (docs/cap7/textos.md §5; HISTORIA.md, parte G). A parede lisa (rooms/c7parede.ts) lê a frase e pede um final (`ctx.fim`); aqui corre a cena, plano a plano, com a
// câmera solta do jogador, e no fim entram o cartão, os créditos e o último glifo (ui/final/FinalScreen.tsx, por cima do jogo). O que se VÊ em cada plano mora em `scene/finais/<id>.ts`.
//
// REGRAS
//   · o jogador NÃO muda de sala nem de metade do mundo: ele fica diante da parede, e o jogo salvo é o de lá. Os lugares de longe (o Museu, o Poço, a boca do poço) são PALCOS: um grupo
//     montado longe do mundo, com as luzes dele, feito com os mesmos construtores das salas; com um palco à vista, nenhuma sala é desenhada;
//   · pula-se como a abertura («Segure para pular»), menos o último plano: pular leva a ele;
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
  readonly renderer: THREE.WebGLRenderer;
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
}
export type Final = (cx: FinaisCtx, palco: Palco) => Plano[];

const LONGE = new THREE.Vector3(0, 4000, 0);
const tela = new THREE.Vector3();
// (montar os programas de tudo, também do que começa escondido)
const mostraTudo = <T>(g: THREE.Object3D, f: () => T): T => {
  const esc: THREE.Object3D[] = [];
  g.traverse((o) => {
    if (!o.visible) esc.push(o), (o.visible = true);
  });
  try {
    return f();
  } finally {
    esc.forEach((o) => (o.visible = false));
  }
};
const MARCO: Record<FimId, Flag> = { conf: 'fimconf', nao: 'fimnao', denovo: 'fimdenovo', lancar: 'fimlancar' };
const TODOS: Record<FimId, () => Promise<{ default: Final }>> = {
  conf: () => import('../finais/conf'),
  nao: () => import('../finais/nao'),
  denovo: () => import('../finais/denovo'),
  lancar: () => import('../finais/lancar'),
};

export function createFinais(cx: FinaisCtx) {
  let F: null | { id: FimId; planos: Plano[]; i: number; t: number; pensou: boolean; montadas: Room[]; q: Quadro } = null;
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
    return {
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
  const veu = (cor: number, k: number) => {
    cx.fadeMat.color.setHex(cor);
    cx.fadeMat.opacity = k;
    cx.fadeQuad.visible = k > 0.002;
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
    p.entra?.(f.q);
    p.quadro?.(f.q);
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
    void TODOS[id]().then((m) => {
      const montadas: Room[] = [];
      const palco = palcoNovo(montadas);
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
      const _m0 = performance.now(); const _i0 = [cx.renderer.info.programs!.length, cx.renderer.info.memory.textures, cx.renderer.info.memory.geometries];
      F = { id, planos: m.default(cx, palco), i: -1, t: 0, pensou: false, montadas, q };
      cx.roomSkip = {
        room: cx.curRoom,
        f: () => {
          if (!F) return;
          F.planos[F.i].sai?.(F.q);
          cx.sfx.final(id, 'pula', 1); // (o som do último plano, sem o que ficou para trás)
          entraNo(F.planos.length - 1);
        },
      };
      // o que as cenas pedem à placa de vídeo é montado AGORA, no segundo parado depois da leitura, e não no meio de um plano
      const _m1 = performance.now();
      palco.grupo.visible = true;
      const pronto = () => {
        const _m3 = performance.now(); let _n = 0; const _q = [performance.now()]; const _f = () => { _q.push(performance.now()); if (++_n < 6) requestAnimationFrame(_f); else console.info('MEDE ' + JSON.stringify({ id, montar: _m1 - _m0, compilaSinc: _m2 - _m1, espera: _m3 - _m2, quadros: _q.slice(1).map((v, i) => Math.round(v - _q[i])), antes: _i0, depois: [cx.renderer.info.programs!.length, cx.renderer.info.memory.textures, cx.renderer.info.memory.geometries] })); }; requestAnimationFrame(_f);
        palco.grupo.visible = false;
        cx.sfx.final(id, 'comeca', 1);
        entraNo(0);
      };
      const teto = new Promise<void>((r) => window.setTimeout(r, 4000)); // (nunca mais que isto)
      void Promise.race([mostraTudo(palco.grupo, () => cx.renderer.compileAsync(palco.grupo, cx.camera, cx.scene)).catch(() => undefined), teto]).then(pronto, pronto);
      const _m2 = performance.now();
    });
  };
  // a cada quadro, depois de o motor pôr a câmera e a cor do lugar
  const tick = (dt: number, t: number) => {
    const f = F;
    if (!f || f.i < 0 || f.i >= f.planos.length) return; // (−1: ainda a preparar)
    if (parado) dt = 0;
    const p = f.planos[f.i];
    f.t += dt;
    f.q.t = f.t;
    f.q.dt = dt;
    f.q.u = Math.min(1, f.t / p.dur);
    if (p.palco) for (const r of f.montadas) if (naVista(r.group)) r.update(dt, t);
    p.quadro?.(f.q);
    depois();
    if (f.t < p.dur) return;
    p.sai?.(f.q);
    if (f.i + 1 < f.planos.length) return entraNo(f.i + 1);
    // acabou: a imagem fica coberta, e entram o cartão, os créditos e o último glifo; depois, a tela inicial
    f.i = f.planos.length;
    if (f.pensou) dialogue.clear();
    veu(f.id === 'lancar' ? 0xffffff : 0x000000, 1);
    cx.sfx.final(f.id, 'creditos', 1);
    finalStore.set({ id: f.id, marca: C7_FINS[f.id].marca, som: (k, v = 1) => cx.sfx.final(f.id, k, v) });
  };
  return {
    comeca,
    tick,
    ativo: () => chamou,
    noPalco: () => !!F && !!F.planos[F.i]?.palco, // (nenhuma sala precisa ser desenhada)
    // (testes) larga o final que corre, para começar outro na mesma página
    larga() {
      if (F?.pensou) dialogue.clear();
      F?.q.palco.grupo.removeFromParent();
      F = null;
      delete document.documentElement.dataset.final;
      chamou = parado = false;
      luzes = [];
    },
    // (testes) onde está a cena, e saltar para um plano
    estado: () => (F ? { id: F.id, i: F.i, plano: F.planos[F.i]?.nome ?? 'fim', t: +F.t.toFixed(2), planos: F.planos.map((p) => [p.nome, p.dur]) } : null),
    // (`ate`: e anda até aquele segundo dele, em passos de 1/20 s, sem desenhar; `para`: e fica ali, para a fotografia)
    vai(i: number, ate = 0, para = false) {
      if (!F) return;
      parado = false;
      entraNo(i);
      for (let k = 0.05; k <= ate + 1e-6 && F.i === i; k += 0.05) tick(0.05, performance.now() / 1000 - ate + k);
      if (ate && cx.fovCine) (cx.camera.fov = cx.fovCine), cx.camera.updateProjectionMatrix();
      parado = para;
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
