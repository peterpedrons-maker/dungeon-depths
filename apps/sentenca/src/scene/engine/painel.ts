// AUTO-MIRA E LOUSAS-PAINEL (DESIGN.md §184; ideia aprovada no ROTEIRO.md, «Depois das salas do cap. 2»). Só com `?painel=1`: sem a chave
// nada daqui roda e o jogo fica exatamente como era (o capítulo 1 está publicado e o Pedro quer ver antes).
//  · AUTO-MIRA: de perto (até `raio`, o alcance do posicionar), quando a mira passa a menos de `ang` graus de um alvo válido À VISTA (braseiro,
//    soquete, cesto, placa, casa de lousa), o raio da mira GRUDA nele: o fantasma do posicionar assenta no alvo, a mira de Fogo realça o alvo e o
//    arremesso vai até ele (o arco calculado). Nada novo aparece na tela: só o que a mira já mostra. O arremesso de longe não muda. Nunca em
//    segredo, gema ou alvo escondido: o alvo tem de estar marcado (sockets com `r > 0`, `userData.alvos`) e a sala ou o alvo podem desligar
//    (`Room.autoAim = false`, `Socket.autoAim = false`, `autoAim: false` na lousa e na placa).
//  · LOUSA-PAINEL (como no The Witness): com a mira numa lousa ao alcance, «Tocar a lousa» (E / AGIR / clique). A câmera desliza para a frente
//    dela, o jogador toca/clica na casa e o dado faz o POSICIONAR de hoje até ela (a mesma animação curta e o mesmo caminho lógico: a sala vê o
//    dado chegar na casa como vê hoje). Esc / o botão de voltar saem. O relógio não para (não entra no `busy`) e o mundo continua desenhado.
//    A lousa se registra em `userData.painel` (makeWallBoard faz sozinha); `painel: false` na lousa ou `Room.painel = false` desligam.
import * as THREE from 'three';
import type { DieState, Painel, PainelAlvo, PainelDica, Room } from '../types';
import type { Place } from '../place';
import type { Tool } from './api';
import { ecoAoRecolher } from './eco';
import { trocaAlvos } from './troca';
import { entaoAlvos } from './entao';
import { naoAlvos } from './nao';
import { padNow } from '../../input/gamepad';

// (pedido do Pedro, 09/12: vira o PADRÃO para todos; `?painel=0` desliga, só para teste)
export const PAINEL = typeof location !== 'undefined' && new URLSearchParams(location.search).get('painel') !== '0';

// os parâmetros padrão (uma sala muda com `Room.autoAim = { raio, ang }`)
export const AUTOMIRA = {
  raio: 3.2, // m: o alcance do posicionar (PLACE_RANGE); mais longe a mira é a de sempre
  ang: 6, // graus (PC)
  angToque: 9, // graus (celular)
  solta: 1.25, // o alvo grudado só solta além de ang × solta (sem tremer na borda)
  folga: 0.6, // m: um obstáculo no raio até o alvo só esconde o alvo se estiver a mais disso na frente dele
};
export const PAINEL_CFG = {
  alcance: 3.2, // m: de onde se pode tocar a lousa (o mesmo do posicionar)
  entra: 0.5, // s: a câmera deslizando até a lousa
  sai: 0.35,
  margem: 1.18, // a lousa ocupa ~85% da altura da tela
  colunaToque: 0.15, // (§223) no celular, a fração da largura da tela que a coluna de botões da direita ocupa (só nas peças largas, `largura`)
};

export interface PainelCtx {
  readonly camera: THREE.PerspectiveCamera;
  readonly canvas: HTMLCanvasElement;
  readonly rooms: Room[];
  readonly places: Place[];
  readonly curRoom: number;
  readonly pos: THREE.Vector3;
  yaw: number;
  pitch: number;
  readonly ray: THREE.Raycaster;
  readonly ndc0: THREE.Vector2;
  readonly nearSurfaces: () => THREE.Object3D[];
  readonly busy: () => boolean;
  readonly lookLocked: () => boolean;
  readonly mode: 'title' | 'play' | 'load';
  readonly complete: boolean;
  readonly hasDie: boolean;
  readonly tool: Tool;
  readonly setTool: (t: Tool) => void;
  readonly dieState: DieState;
  readonly recall: () => void;
  readonly placeDieAt: (a: { p: THREE.Vector3; n: THREE.Vector3; room: number; obj: THREE.Object3D | null }) => void;
  readonly toW: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  readonly toL: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  readonly coarse: boolean;
  readonly R: number; // o raio do dado
  readonly locked: () => boolean;
  readonly onPainel?: (on: boolean, dica?: PainelDica) => void;
  readonly blocked: () => boolean; // conversa, caderno, menu
  readonly face: number; // a face na mão
  readonly darkK: number; // o escuro da Casa (0 = luz)
  readonly darkHold: number;
  readonly darkQ: unknown; // (o escuro pedido, esperando a conversa acabar)
}

interface RoomReg {
  paineis: { obj: THREE.Object3D; p: Painel }[];
  alvos: THREE.Object3D[]; // objetos com userData.alvos (casas de lousa, placas)
}

const V = () => new THREE.Vector3();

export function createPainel(cx: PainelCtx) {
  // o escuro da Casa (a recusa, o escuro de uma sala) já começou ou foi pedido
  const dark = () => cx.darkK > 0 || cx.darkHold > 0 || cx.darkQ !== null;
  const regs = new WeakMap<Room, RoomReg>(); // (fraco: uma sala que saiu com a metade dela não fica presa aqui)
  const reg = (r: Room): RoomReg => {
    let g = regs.get(r);
    if (!g) {
      g = { paineis: [], alvos: [] };
      const gg = g;
      r.group.traverse((o) => {
        const p = o.userData.painel as Painel | undefined;
        if (p) gg.paineis.push({ obj: o, p });
        if (o.userData.alvos) gg.alvos.push(o);
      });
      regs.set(r, g);
    }
    return g;
  };
  // tudo o que está pendurado num grupo invisível (a porta-lousa escondida) não conta
  const shown = (o: THREE.Object3D) => {
    for (let q: THREE.Object3D | null = o; q; q = q.parent) if (!q.visible && !q.userData.aimOnly) return false;
    return true;
  };

  // ── AUTO-MIRA ────────────────────────────────────────────────────────────
  // As regras (docs/AUTOMIRA_PAINEL.md §1, enigmista): só no que a mira crua já alcançaria (o mesmo alcance, os mesmos testes do posicionar, o
  // mesmo arco); PELA FACE (o Fogo só em alvos de Fogo, o Peso só em alvos de Peso); a mira exata ganha (se o raio cru bate, antes do alvo, em
  // outra coisa, ou está numa corda, frase ou tábua da mira de Fogo, não gruda); nada novo na tela; fora segredos, gemas e o que se tem de notar;
  // desligada no escuro, nas cenas e com o caderno.
  interface Alvo {
    p: THREE.Vector3; // local
    face: number; // 2 = Peso, 3 = Fogo
    own: THREE.Object3D[]; // o próprio objeto do alvo (só ele pode estar "na frente" do ponto: a borda da cesta, a laje da placa)
    sock: boolean; // encaixe: o posicionar assenta nele
    outros?: THREE.Object3D[]; // (a Troca) o que está nas OUTRAS casas da sala: também esconde (essas peças andam, e nem sempre são superfícies)
  }
  const eye = V();
  const look = V();
  const tv = V();
  const tw = V();
  const magnet = V(); // (mundo)
  let magnetOn = false;
  let scanT = 0;
  const isOwn = (o: THREE.Object3D, own: THREE.Object3D[]) => {
    for (let q: THREE.Object3D | null = o; q; q = q.parent) if (own.includes(q)) return true;
    return false;
  };
  // a linha do olho até o ponto livre de ponta a ponta: qualquer coisa na frente esconde o alvo (a lona da C8, as barras da janela da s1, o
  // peitoril do vão do Contrapeso), menos o próprio objeto dele
  const visible = (p: THREE.Vector3, d: number, own: THREE.Object3D[], outros?: THREE.Object3D[]) => {
    cx.ray.set(eye, tv.copy(p).sub(eye).normalize());
    cx.ray.far = d;
    if (outros && !(import.meta.env.DEV && (globalThis as Record<string, unknown>).__miraAntiga))
      for (const h of cx.ray.intersectObjects(outros, true)) if (h.distance < d - 0.02 && (h.object as THREE.Mesh).isMesh && h.object.visible && !isOwn(h.object, own)) return false;
    for (const h of cx.ray.intersectObjects(cx.nearSurfaces(), false)) {
      if (h.distance > d - 0.02) break;
      if (!isOwn(h.object, own)) return false;
    }
    return true;
  };
  const sockOwn = new WeakMap<Room, Map<object, THREE.Object3D[]>>();
  const ownOf = (r: Room, sk: object) => {
    let m = sockOwn.get(r);
    if (!m) {
      const mm = new Map<object, THREE.Object3D[]>();
      r.group.traverse((o) => {
        const k = o.userData.socket as object | undefined;
        if (k) mm.set(k, [...(mm.get(k) ?? []), o]);
      });
      sockOwn.set(r, (m = mm));
    }
    return m.get(sk) ?? [];
  };
  // os alvos da sala agora (pontos LOCAIS), só os da face na mão. O encaixe: o centro do dado em cima dele, como no posicionar
  const alvosDe = (ri: number, face: number, out: Alvo[]) => {
    const r = cx.rooms[ri];
    for (const s of r.sockets ?? []) if (s.r > 0 && s.autoAim !== false && (s.face ?? 3) === face) out.push({ p: V().set(s.x, s.y + cx.R + 0.02, s.z), face, own: ownOf(r, s), sock: true });
    for (const o of reg(r).alvos) {
      if (!shown(o) || ((o.userData.alvoFace as number | undefined) ?? 3) !== face) continue;
      const f = o.userData.alvos as () => THREE.Vector3[];
      for (const p of f()) out.push({ p, face, own: [o], sock: false });
    }
    if (face === 3) for (const p of r.alvos?.() ?? []) out.push({ p, face, own: [], sock: false });
    // (docs/cap4/puzzles.md §M.7) A TROCA: com a face 4 na mão, as casas da sala (todas as que têm forma, inclusive as `nunca`) são alvos; o
    // posicionar leva o dado ao meio da casa (o encaixe: o ponto da mira menos o raio do dado; o toque acontece lá: engine/troca.ts)
    if (face === 4) {
      const cs = trocaAlvos(ri).map((c) => ({ c, own: c.corpo?.() ?? [] }));
      const outros = cs.flatMap((x) => x.own);
      for (const { c, own } of cs) out.push({ p: c.ponto.clone(), face, own, sock: true, outros });
    }
    // (docs/REGRAS_FACES.md §3.6) O DESLIZAR: com a face 5 na mão, as paradas são alvos (o encaixe: o dado assenta no chão delas)
    if (face === 5) for (const p of entaoAlvos(ri)) out.push({ p: p.ponto.clone().setY(p.ponto.y + cx.R + 0.02), face, own: p.corpo?.() ?? [], sock: true });
    // (docs/REGRAS_FACES.md §4) O ATRAVESSAR: com a face 6 na mão, as coisas com escrita de tamanho de alvo (as confirmadas também: nada diz qual)
    if (face === 6) for (const c of naoAlvos(ri)) out.push({ p: c.alvo!.clone(), face, own: [...(c.corpo?.() ?? []), ...(c.junto?.() ?? [])], sock: false });
  };
  const pts: Alvo[] = [];
  const raw = new THREE.Vector2();
  let forced = false; // (só o verify_automira)
  const scanMagnet = (dt: number) => {
    if (forced) return;
    const ri = cx.curRoom;
    const r = cx.rooms[ri];
    const want =
      PAINEL && !painelAny() && cx.mode === 'play' && cx.hasDie && cx.tool === 'die' && cx.dieState === 'hand' && (cx.face === 2 || cx.face === 3 || (cx.face === 4 && !!r?.troca) || (cx.face === 5 && !!r?.entao) || (cx.face === 6 && !!r?.nao)) && !cx.busy() && !cx.lookLocked() && !cx.blocked() && !dark() && r && r.autoAim !== false;
    if (!want) {
      magnetOn = false;
      return;
    }
    if ((scanT -= dt) > 0 && !magnetOn) return;
    scanT = 0.05;
    const cfg = typeof r.autoAim === 'object' ? r.autoAim : {};
    const raio = cfg.raio ?? AUTOMIRA.raio;
    const ang = ((cfg.ang ?? (cx.coarse || padNow() ? AUTOMIRA.angToque : AUTOMIRA.ang)) * Math.PI) / 180; // (§222: com o controle, o cone do toque: o analógico mira menos fino que o mouse)
    eye.copy(cx.camera.position);
    cx.camera.getWorldDirection(look);
    pts.length = 0;
    alvosDe(ri, cx.face, pts);
    // o raio CRU (o meio da tela): o que ele acerta antes do alvo ganha
    cx.camera.updateMatrixWorld();
    cx.ray.setFromCamera(raw.set(0, 0), cx.camera);
    cx.ray.far = raio;
    const h0 = cx.ray.intersectObjects(cx.nearSurfaces(), false)[0];
    let best = -1;
    let ba = Infinity;
    for (let i = 0; i < pts.length; i++) {
      cx.toW(ri, pts[i].p, tw);
      const d = tw.distanceTo(eye);
      if (d > raio || d < 0.3) continue;
      const a = look.angleTo(tv.copy(tw).sub(eye));
      // o que já estava grudado só solta mais longe (sem tremer na borda do cone)
      const lim = magnetOn && tw.distanceTo(magnet) < 0.05 ? ang * AUTOMIRA.solta : ang;
      if (a > lim || a >= ba) continue;
      if (h0 && h0.distance < d - 0.05 && !isOwn(h0.object, pts[i].own)) continue; // (a mira exata ganha)
      if (!visible(tw, d, pts[i].own, pts[i].outros)) continue;
      ba = a;
      best = i;
    }
    if (best < 0) {
      magnetOn = false;
      return;
    }
    cx.toW(ri, pts[best].p, magnet);
    magnetOn = true;
    // num encaixe, o posicionar assenta direto nele (o raio até o ponto acima da cesta passaria por cima dela)
    magnetSock = pts[best].sock;
    if (magnetSock) cx.toW(ri, sockP.copy(pts[best].p).setY(pts[best].p.y - cx.R - 0.02));
  };
  // (a mira de Fogo de hoje achou uma corda, frase ou tábua com o raio cru: a mira exata ganha, nada gruda neste quadro)
  const suppress = () => {
    magnetOn = false;
  };
  let magnetSock = false;
  const sockP = V();
  // (o posicionar com a mira grudada num encaixe: o ponto do encaixe, mundo; null = a mira segue o raio até o alvo)
  const magnetSocket = (): THREE.Vector3 | null => (magnetOn && magnetSock ? sockP : null);
  // o ponto (mundo) em que a mira está grudada agora, ou null
  const aimMagnet = (): THREE.Vector3 | null => (magnetOn ? magnet : null);
  // a direção da mira (mundo): a do olhar, ou a do alvo grudado
  const aimDir = (out: THREE.Vector3) => {
    if (magnetOn) return out.copy(magnet).sub(cx.camera.position).normalize();
    return cx.camera.getWorldDirection(out);
  };

  // ── LOUSA-PAINEL ─────────────────────────────────────────────────────────
  interface Cur {
    room: number;
    p: Painel;
    k: number; // 0 = olhar do jogador, 1 = de frente para a lousa
    dir: 1 | -1;
    cam: THREE.Vector3; // (mundo)
    yaw0: number;
    pitch0: number;
    yaw1: number;
    pitch1: number;
    pos0: THREE.Vector3;
    pend: PainelAlvo | null; // a casa tocada, esperando o dado voltar para a mão
    handFrames: number;
  }
  let cur: Cur | null = null;
  const painelOn = () => !!cur && cur.dir === 1;
  const painelAny = () => !!cur;

  // a lousa sob a mira, ao alcance (para o aviso «Tocar a lousa»); no celular, também a que está debaixo do dedo (`em`: input.ts)
  const candidate = (em = cx.ndc0): { room: number; p: Painel } | null => {
    if (!PAINEL || cur || cx.mode !== 'play' || !cx.hasDie || dark()) return null; // (não entra no escuro)
    const ri = cx.curRoom;
    const r = cx.rooms[ri];
    if (!r || r.painel === false) return null;
    const g = reg(r);
    if (!g.paineis.length) return null;
    cx.camera.updateMatrixWorld();
    cx.ray.setFromCamera(em, cx.camera);
    cx.ray.far = PAINEL_CFG.alcance;
    const hit = cx.ray.intersectObjects(cx.nearSurfaces(), false)[0];
    if (!hit) return null;
    for (let o: THREE.Object3D | null = hit.object; o; o = o.parent) {
      const p = o.userData.painel as Painel | undefined;
      if (p) return p.ativo(em !== cx.ndc0) && shown(o) ? { room: ri, p } : null;
    }
    return null;
  };

  const ctr = V();
  const nW = V();
  const enter = (c: { room: number; p: Painel }) => {
    if (cur) return;
    const { room, p } = c;
    p.center(ctr);
    cx.toW(room, ctr);
    cx.places[room].dirToWorld(nW.copy(p.normal)).normalize();
    // a distância que enquadra a lousa (a altura e a largura da tela)
    const tanV = Math.tan((cx.camera.fov * Math.PI) / 360);
    const tanH = tanV * cx.camera.aspect;
    // (§223) a peça larga e baixa (o ábaco): enquadra-se pela medida que pedir mais; no celular, fora da coluna de botões da direita (`res` da
    // largura da tela): a câmera anda para o lado e a peça fica no meio do que sobra
    const res = p.largura !== undefined && cx.coarse ? PAINEL_CFG.colunaToque : 0;
    const dist = p.largura !== undefined ? PAINEL_CFG.margem * Math.max(p.span / tanV, p.largura / (tanH * (1 - res))) : (p.span * PAINEL_CFG.margem) / Math.min(tanV, tanH);
    const dir = V().copy(nW).negate();
    const cam = V().copy(ctr).addScaledVector(nW, dist);
    if (res > 0) cam.addScaledVector(V().crossVectors(dir, V().set(0, 1, 0)).normalize(), res * tanH * dist);
    let yaw1 = Math.atan2(-dir.x, -dir.z);
    yaw1 = cx.yaw + Math.atan2(Math.sin(yaw1 - cx.yaw), Math.cos(yaw1 - cx.yaw)); // (o caminho mais curto)
    const pitch1 = Math.atan2(dir.y, Math.hypot(dir.x, dir.z));
    cur = { room, p, k: 0, dir: 1, cam, yaw0: cx.yaw, pitch0: cx.pitch, yaw1, pitch1, pos0: V().copy(cx.pos), pend: null, handFrames: 0 };
    magnetOn = false;
    if (cx.tool !== (p.giz ? 'chalk' : 'die')) cx.setTool(p.giz ? 'chalk' : 'die'); // (cada painel pede a sua mão: ninguém tem de a trocar antes)
    p.aberto?.(true);
    cx.onPainel?.(true, p.dica); // (antes de soltar o mouse: soltar não pausa o jogo, input.ts)
    if (!cx.coarse && cx.locked()) document.exitPointerLock();
  };
  const exit = () => {
    if (!cur || cur.dir === -1) return;
    cur.dir = -1;
    cur.pend = null;
    cur.p.aberto?.(false);
    padFocus = -1;
    cx.canvas.style.cursor = '';
    cx.onPainel?.(false);
  };

  // (cap. 7, s3) «Gravar»: fecha o painel e dá por escrito o que lá está; `false` = este painel não tem isso
  const grava = () => {
    const p = cur?.dir === 1 ? cur.p : null;
    if (!p?.grava) return false;
    exit();
    p.grava();
    return true;
  };

  // ── O CONTROLE NA LOUSA-PAINEL (DESIGN.md §222): o direcional anda de casa em casa (a vizinha mais perto naquela direção, na tela), A toca a
  // casa escolhida (o mesmo toque do clique) e um anel de ouro em degraus marca a casa (o mesmo papel da mãozinha do mouse). Só com o controle.
  let padFocus = -1;
  const ring = document.createElement('div');
  ring.className = 'painel-foco';
  ring.setAttribute('aria-hidden', 'true');
  ring.style.display = 'none';
  cx.canvas.parentElement?.appendChild(ring);
  const scr = (i: number, out: THREE.Vector2): boolean => {
    if (!cur) return false;
    const a = cur.p.alvos()[i];
    if (!a) return false;
    const q = cx.toW(cur.room, tw.copy(a.ve ?? a.p)).project(cx.camera);
    const r = cx.canvas.getBoundingClientRect();
    out.set(r.left + ((q.x + 1) / 2) * r.width, r.top + ((1 - q.y) / 2) * r.height);
    return q.z < 1;
  };
  const s0 = new THREE.Vector2();
  const s1 = new THREE.Vector2();
  // a casa mais perto do meio da tela (a 1ª escolhida)
  const centerCell = () => {
    if (!cur) return -1;
    const r = cx.canvas.getBoundingClientRect();
    let best = -1;
    let bd = Infinity;
    const n = cur.p.alvos().length;
    for (let i = 0; i < n; i++) {
      if (!scr(i, s1)) continue;
      const d = Math.hypot(s1.x - (r.left + r.width / 2), s1.y - (r.top + r.height / 2));
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    return best;
  };
  const padNav = (dx: number, dy: number) => {
    if (!cur || cur.dir !== 1 || cur.k < 0.9) return;
    const n = cur.p.alvos().length;
    if (padFocus < 0 || padFocus >= n || !scr(padFocus, s0)) {
      padFocus = centerCell();
      return;
    }
    // (§223) a sala sabe a vizinha (o ábaco: a vareta de cima/baixo, a conta ao lado)
    if (cur.p.nav) {
      const k = cur.p.nav(padFocus, dx, dy);
      if (k >= 0 && k < n) padFocus = k;
      return;
    }
    // a vizinha naquela direção: a distância, com o desvio para o lado pesando o dobro
    let best = -1;
    let bs = Infinity;
    for (let i = 0; i < n; i++) {
      if (i === padFocus || !scr(i, s1)) continue;
      const vx = s1.x - s0.x;
      const vy = s1.y - s0.y;
      const along = vx * dx + vy * dy;
      if (along < 4) continue;
      const side = Math.abs(vx * dy - vy * dx);
      const sc = along + side * 2;
      if (sc < bs) {
        bs = sc;
        best = i;
      }
    }
    if (best >= 0) padFocus = best;
  };
  const padPick = () => {
    if (!cur || cur.dir !== 1 || cur.k < 0.9) return;
    if (padFocus < 0 || padFocus >= cur.p.alvos().length) {
      padFocus = centerCell();
      return;
    }
    const a = cur.p.alvos()[padFocus];
    if (cur.p.toque && cur.p.toque(padFocus) !== false) return;
    cur.pend = a;
    cur.handFrames = 0;
  };
  const ringTick = () => {
    const show = !!cur && cur.dir === 1 && cur.k >= 0.9 && padNow();
    if (show && padFocus < 0) padFocus = centerCell();
    if (!show || padFocus < 0 || !scr(padFocus, s0)) {
      if (ring.style.display !== 'none') ring.style.display = 'none';
      return;
    }
    // o tamanho: um pouco menos que a distância até a casa vizinha mais perto
    let nd = Infinity;
    const n = cur!.p.alvos().length;
    for (let i = 0; i < n; i++) if (i !== padFocus && scr(i, s1)) nd = Math.min(nd, s0.distanceTo(s1));
    const pr = cx.canvas.parentElement!.getBoundingClientRect();
    const sz = Math.round(Math.max(28, Math.min(140, (nd === Infinity ? 90 : nd) * 0.66)));
    ring.style.display = 'block';
    ring.style.width = ring.style.height = `${sz}px`;
    ring.style.transform = `translate(${Math.round(s0.x - pr.left - sz / 2)}px, ${Math.round(s0.y - pr.top - sz / 2)}px)`;
  };

  const ease = (u: number) => u * u * (3 - 2 * u);
  const camPos = V();
  // a cada quadro, DEPOIS de a câmera ter sido posta no olhar do jogador (frame.ts): desliza para a lousa (ou de volta)
  const frame = (dt: number) => {
    ringTick();
    if (!cur) return;
    const c = cur;
    // sai sozinho: uma cena, o caderno, a conversa que segura, o jogador levado para outro lugar (a recusa da Casa), a lousa que sumiu
    if (c.dir === 1 && (cx.lookLocked() || cx.blocked() || cx.mode !== 'play' || cx.complete || cx.curRoom !== c.room || Math.hypot(c.pos0.x - cx.pos.x, c.pos0.z - cx.pos.z) > 0.3 || !c.p.ativo() || dark())) exit(); // (a luz apagou: solta a câmera na hora, §184; O Escuro)
    c.k = Math.max(0, Math.min(1, c.k + (c.dir * dt) / (c.dir === 1 ? PAINEL_CFG.entra : PAINEL_CFG.sai)));
    const e = ease(c.k);
    cx.yaw = c.yaw0 + (c.yaw1 - c.yaw0) * e;
    cx.pitch = c.pitch0 + (c.pitch1 - c.pitch0) * e;
    cx.camera.rotation.set(cx.pitch, cx.yaw, 0);
    camPos.copy(cx.camera.position).lerp(c.cam, e);
    cx.camera.position.copy(camPos);
    if (c.dir === -1 && c.k <= 0) {
      cx.yaw = c.yaw0;
      cx.pitch = c.pitch0;
      cur = null;
      return;
    }
    // a casa tocada: o dado volta para a mão (se estava fora) e, um quadro depois de a sala o ver na mão (o "um arremesso, um toque" se
    // rearma), faz o posicionar de hoje até a casa
    if (c.pend && c.dir === 1) {
      if (cx.dieState === 'hand') c.handFrames++;
      else {
        c.handFrames = 0;
        if (cx.dieState === 'flying' || cx.dieState === 'rest') {
          ecoAoRecolher(); // (§192: com o DE NOVO na mão, fica o eco)
          cx.recall();
        }
      }
      if (c.handFrames >= 2 && c.k >= 1 && !cx.busy()) {
        const a = c.pend;
        c.pend = null;
        const pw = cx.toW(c.room, V().copy(a.p));
        const nw = cx.places[c.room].dirToWorld(V().copy(a.n)).normalize();
        cx.placeDieAt({ p: pw, n: nw, room: c.room, obj: a.obj ?? null });
      }
    }
  };

  // o toque/clique na tela (ndc): a casa mais perto do ponto em que o raio corta o plano da lousa
  const plane = new THREE.Plane();
  const hitP = V();
  const ndc = new THREE.Vector2();
  const pick = (x: number, y: number): PainelAlvo | null => {
    if (!cur || cur.dir !== 1 || cur.k < 0.9) return null;
    const r = cx.canvas.getBoundingClientRect();
    if (cur.p.naTela) {
      // (§243) as casas não estão num plano (as palavras nos espelhos dos degraus): vale a casa mais perto do toque NA TELA, até ~60% da
      // distância dela à vizinha mais perto (o alvo é o maior possível sem ficar ambíguo)
      const n = cur.p.alvos().length;
      let best = -1;
      let bd = Infinity;
      for (let i = 0; i < n; i++) {
        if (!scr(i, s1)) continue;
        const d = Math.hypot(s1.x - x, s1.y - y);
        if (d < bd) {
          bd = d;
          best = i;
        }
      }
      if (best < 0 || !scr(best, s0)) return null;
      let nd = 140;
      for (let i = 0; i < n; i++) if (i !== best && scr(i, s1)) nd = Math.min(nd, s0.distanceTo(s1));
      return bd <= nd * 0.6 ? cur.p.alvos()[best] : null;
    }
    ndc.set(((x - r.left) / r.width) * 2 - 1, -(((y - r.top) / r.height) * 2 - 1));
    cx.camera.updateMatrixWorld();
    cx.ray.setFromCamera(ndc, cx.camera);
    cur.p.center(ctr);
    cx.toW(cur.room, ctr);
    cx.places[cur.room].dirToWorld(nW.copy(cur.p.normal)).normalize();
    plane.setFromNormalAndCoplanarPoint(nW, ctr);
    if (!cx.ray.ray.intersectPlane(plane, hitP)) return null;
    if (cur.p.escolhe) {
      // (§223) a sala escolhe pelo ponto (o ábaco: a vareta mais perto, a conta mais perto nela)
      const k = cur.p.escolhe(cx.toL(cur.room, tw.copy(hitP)));
      return k >= 0 ? (cur.p.alvos()[k] ?? null) : null;
    }
    let best: PainelAlvo | null = null;
    let bd = cur.p.pick;
    for (const a of cur.p.alvos()) {
      const d = cx.toW(cur.room, tw.copy(a.p)).distanceTo(hitP);
      if (d < bd) {
        bd = d;
        best = a;
      }
    }
    return best;
  };
  const tap = (x: number, y: number) => {
    const a = pick(x, y);
    if (!a || !cur) return;
    // (§199) o painel de ligar pontos: a sala cuida do toque (o traço anda de ponto em ponto; o dado fica onde está)
    // (docs/cap4/puzzles.md §17: `false` = este alvo não é da sala, é do dado, como nos outros painéis)
    if (cur.p.toque && cur.p.toque(cur.p.alvos().indexOf(a)) !== false) return;
    cur.pend = a;
    cur.handFrames = 0;
  };
  const hover = (x: number, y: number) => {
    if (!cur || cx.coarse) return;
    cx.canvas.style.cursor = pick(x, y) ? 'var(--cur-mao, pointer)' : '';
  };

  // Esc sai do painel (antes de a pausa ouvir: fase de captura)
  const onKey = (e: KeyboardEvent) => {
    if (!painelOn() || e.key !== 'Escape') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    exit();
  };
  if (PAINEL) window.addEventListener('keydown', onKey, true);
  const dispose = () => {
    window.removeEventListener('keydown', onKey, true);
    ring.remove();
  };

  // (testes) o estado: o painel (a sala, quanto já deslizou, a casa esperando) e o alvo grudado (mundo)
  const debug = () => ({
    on: painelOn(),
    k: cur ? +cur.k.toFixed(2) : 0,
    room: cur?.room ?? -1,
    pend: !!cur?.pend,
    foco: padFocus, // (§222) a casa escolhida pelo controle
    magnet: magnetOn ? magnet.toArray().map((v) => +v.toFixed(2)) : null,
    cand: !!candidate(),
    // (verify_automira) todos os alvos possíveis da sala i, ligados ou não: [x, y, z (mundo), face, ligado]
    todos: (i: number) => {
      const r = cx.rooms[i];
      const out: [number, number, number, number, boolean][] = [];
      const w = (p: THREE.Vector3) => cx.toW(i, p.clone()).toArray().map((v) => +v.toFixed(3)) as [number, number, number];
      for (const s of r.sockets ?? []) out.push([...w(V().set(s.x, s.y + cx.R + 0.02, s.z)), s.face ?? 3, s.r > 0 && s.autoAim !== false]);
      r.group.traverse((o) => {
        const f = o.userData.alvoTeste as (() => THREE.Vector3[]) | undefined;
        if (f) for (const p of f()) out.push([...w(p), (o.userData.alvoFace as number | undefined) ?? 3, !!o.userData.alvos]);
      });
      return out;
    },
    // (testes) de frente para a lousa-painel k da sala i, a `d` m: [x, z, giro, inclinação] do mundo para __mdd.place
    frente: (i: number, k: number, d = 1.8) => {
      const g = reg(cx.rooms[i]).paineis[k];
      if (!g) return null;
      const c = cx.toW(i, g.p.center(V()));
      const n = cx.places[i].dirToWorld(V().copy(g.p.normal)).normalize();
      const at = c.clone().addScaledVector(n, d);
      return [at.x, at.z, Math.atan2(n.x, n.z), Math.atan2(c.y - (cx.pos.y), d), c.y];
    },
    // (verify_automira) quantas lousas-painel a sala i tem
    paineis: (i: number) => reg(cx.rooms[i]).paineis.length,
    // (verify_automira) força a mira grudada num ENCAIXE em (x, y, z) do mundo (o ponto do encaixe), até o próximo quadro de varredura
    force: (x: number, y: number, z: number) => {
      sockP.set(x, y, z);
      magnet.set(x, y + cx.R + 0.02, z);
      magnetOn = true;
      magnetSock = true;
      forced = true;
    },
    unforce: () => {
      forced = false;
      magnetOn = false;
    },
    // a câmera do painel aberto (mundo)
    cam: () => (cur ? cur.cam.toArray().map((v) => +v.toFixed(2)) : null),
    // onde a casa i do painel aberto aparece na janela (px), para o teste tocar nela
    tela: (i: number) => {
      if (!cur) return null;
      const a = cur.p.alvos()[i];
      if (!a) return null;
      const q = cx.toW(cur.room, V().copy(a.ve ?? a.p)).project(cx.camera);
      const r = cx.canvas.getBoundingClientRect();
      return [r.left + ((q.x + 1) / 2) * r.width, r.top + ((1 - q.y) / 2) * r.height];
    },
  });
  // quanto a câmera já deslizou para a lousa (0..1, suavizado): o dado e o giz da mão descem para fora da lousa (frame.ts)
  const kNow = () => (cur ? ease(cur.k) : 0);
  // (§223) quanto o dado da mão desce para o canto: o de sempre, ou para fora da tela (`maoFora`)
  const maoK = () => kNow() * (cur?.p.maoFora ? 2.6 : 1);
  return { kNow, maoK, scanMagnet, suppress, aimMagnet, magnetSocket, aimDir, candidate, enter, exit, grava, frame, tap, hover, padNav, padPick, painelOn, painelAny, dispose, debug };
}
export type PainelApi = ReturnType<typeof createPainel>;
