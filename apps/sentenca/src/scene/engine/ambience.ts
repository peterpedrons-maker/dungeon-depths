// O LUGAR A CADA QUADRO: o som do lugar (DESIGN.md §60), a cor do capítulo, os pontos quentes, o pó do teto e o sino do resolvido.
// Saiu do scene.ts (DESIGN.md §146); o estado do motor chega pelo contexto (cx).
import * as THREE from 'three';
import { dialogueStore } from '../../story/dialogue';
import { chatterStore } from '../../story/chatter';
import { FRENTE_VIVA, frentes } from '../trilha';
import { mundo, QUARTO } from './constants';
import { lightEnv, type Emitter } from '../kit';
import { MOTH_EACH, MOTH_SLOTS, mothSwarm } from '../fx';
import { configStore } from '../../story/config';
import type { AmbientState, Sfx } from '../audio';
import type { Place } from '../place';
import type { Room } from '../types';
import type { Connector } from '../connector';
import { SEM_MUSICA } from '../ambience';

// o que o trecho usa do createScene (getters e setters lá no scene.ts)
export interface AmbienceCtx {
  readonly activeRooms: Set<number>;
  readonly busy: () => boolean;
  readonly camera: THREE.PerspectiveCamera;
  readonly connectorAt: (p: THREE.Vector3, y?: number) => Connector | null;
  readonly cineCam: null | { pos: THREE.Vector3; look: THREE.Vector3 };
  readonly curRoom: number;
  readonly darkK: number;
  readonly EYE: number;
  readonly fallQ: { t: number; at: THREE.Vector3; n: number; spread: number; floor: number }[];
  readonly feetY: number;
  heldPiece: number[];
  readonly lcl: THREE.Vector3;
  readonly lutFor: (ch: number) => THREE.Data3DTexture;
  readonly palMix: import('./kinds').PalMix | null; // (§191) a cor no caminho que a passagem manda (null = a da sala)
  readonly mode: 'title' | 'play' | 'load';
  readonly panOf: (wx: number, wz: number) => number;
  readonly places: Place[];
  readonly pos: THREE.Vector3;
  readonly postMat: THREE.ShaderMaterial;
  readonly rooms: Room[];
  readonly scene: THREE.Scene;
  readonly sfx: Sfx;
  readonly solvedRang: Set<number>;
  readonly solvedWas: (boolean | undefined)[];
  readonly solveWatch: number[];
  readonly toL: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  readonly toW: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  readonly yaw: number;
}

export function createAmbience(cx: AmbienceCtx) {
  // as constantes do createScene declaradas antes desta fábrica, lidas uma vez (no caminho quente, sem passar pelo getter a cada uso)
  const {
    activeRooms, busy, camera, EYE, fallQ, lcl, lutFor, panOf, places, pos, postMat, rooms, sfx, solvedRang, solvedWas, solveWatch, toL, toW,
  } = cx;
  // ── o SOM DO LUGAR (DESIGN.md §60): vento perto das aberturas, gotas, o tamanho da sala, e se é um momento calmo ──
  const roomSize: number[] = [];
  const sizeOf = (i: number, x: number, z: number, f: number) => {
    const sz = rooms[i].ambience?.size;
    if (typeof sz === 'function') return sz(x, z, f);
    if (sz !== undefined) return sz;
    if (roomSize[i] === undefined) {
      // sem `ambience.size`: pelo volume da caixa da sala (200 m³ ou menos = abafado; 5000 m³ = salão enorme)
      const b = new THREE.Box3().setFromObject(rooms[i].group);
      const v = b.isEmpty() ? 300 : Math.max(1, (b.max.x - b.min.x) * (b.max.y - b.min.y) * (b.max.z - b.min.z));
      roomSize[i] = Math.max(0, Math.min(1, (Math.log10(v) - 2.3) / 1.4));
    }
    return roomSize[i];
  };
  // o que soa de vez em quando na sala do jogador (`Ambience.raros`), só num momento calmo; ao entrar numa sala, a contagem começa de novo
  let raroSala = -1;
  const raroEm: number[] = [];
  const raros = (i: number, calm: boolean, lx: number, lf: number, lz: number) => {
    const rs = rooms[i].ambience?.raros;
    if (!rs) {
      raroSala = -1;
      return;
    }
    const ms = performance.now();
    if (raroSala !== i) {
      raroSala = i;
      rs.forEach((q, n) => (raroEm[n] = ms + (0.3 + 0.7 * Math.random()) * q.cada[0] * 1000));
    }
    rs.forEach((q, n) => {
      if (ms < raroEm[n]) return;
      if (!calm || (q.quando && !q.quando())) {
        raroEm[n] = ms + Math.min(3000 + Math.random() * 4000, q.cada[1] * 1000); // (o que é mais frequente que isso, como um passo, não espera tanto)
        return;
      }
      raroEm[n] = ms + (q.cada[0] + Math.random() * (q.cada[1] - q.cada[0])) * 1000;
      let v = q.v ?? 1;
      let pan = Math.random() * 1.6 - 0.8;
      if (q.x !== undefined && q.z !== undefined) {
        v *= Math.pow(Math.max(0, 1 - Math.hypot(q.x - lx, (q.y ?? lf + EYE) - (lf + EYE), q.z - lz) / (q.r ?? 14)), 1.2);
        const [wx, wz] = places[i].xz(q.x, q.z);
        pan = panOf(wx, wz);
      }
      if (v > 0.03) sfx.play('lugar4', v, q.som, pan);
    });
  };
  // (docs/som_escrivao.md) alguém fala em glifos agora: o dado na conversa, ou uma linha de fala (um pensamento é calado: não conta)
  const falando = () => {
    if (chatterStore.get()) return true;
    const d = dialogueStore.get();
    return !!d?.lines[d.i]?.glyphs;
  };
  // (docs/cap6/som.md) a música cala: a sala o diz; ou o capítulo dela; ou o corredor de ligação em que se está dá numa sala de um capítulo assim (o do portão PEQUENO)
  const calada = (r: Room | undefined) => !!r && (r.ambience?.semMusica ?? SEM_MUSICA.has(r.chapter ?? 1));
  const semMusica = (r: Room) => {
    if (calada(r)) return true;
    const c = r.ambience?.semMusica === undefined ? cx.connectorAt(pos, cx.feetY + 0.1) : null;
    return !!c && [rooms[c.from], rooms[c.to]].some((q) => SEM_MUSICA.has(q?.chapter ?? 1) && calada(q)); // (só o capítulo sem música cala os corredores: os do 5 ficam como estavam)
  };
  const ambientSound = (paused: boolean) => {
    const i = cx.curRoom;
    const r = rooms[i];
    if (!r) return;
    const pl = places[i];
    toL(i, pos, lcl);
    const lx = lcl.x;
    const lz = lcl.z;
    const lf = cx.feetY - pl.pos.y;
    const a = r.ambience;
    const wind = a?.wind ? Math.max(0, Math.min(1, a.wind(lx, lz, lf))) : 0;
    let drip = 0;
    let dripPan = 0;
    for (const d of a?.drips ?? []) {
      const dist = Math.hypot(d.x - lx, d.y - (lf + EYE), d.z - lz);
      const k = Math.max(0, 1 - dist / 9) ** 2;
      if (k > drip) {
        drip = k;
        const [dx, dz] = pl.xz(d.x, d.z);
        dripPan = panOf(dx, dz);
      }
    }
    const calm = cx.mode === 'play' && !paused && !busy() && !cx.cineCam && cx.darkK === 0 && !dialogueStore.get() && !chatterStore.get() && !a?.silencio?.();
    // (docs/cap4/som.md) o que soa o tempo todo em volta (águas, cristal): por tipo, o mais forte aqui, o lado e o brilho dele (longe = abafado)
    let fontes: AmbientState['fontes'];
    for (const f of a?.fontes ?? []) {
      let [qx, qy, qz] = [f.x, f.y, f.z];
      if (f.ate) {
        // (uma linha: o ponto dela mais perto de quem ouve)
        const [ux, uy, uz] = [f.ate[0] - qx, f.ate[1] - qy, f.ate[2] - qz];
        const k = Math.max(0, Math.min(1, ((lx - qx) * ux + (lf + EYE - qy) * uy + (lz - qz) * uz) / Math.max(1e-6, ux * ux + uy * uy + uz * uz)));
        qx += ux * k;
        qy += uy * k;
        qz += uz * k;
      }
      const dist = Math.hypot(qx - lx, qy - (lf + EYE), qz - lz);
      const near = Math.max(0, 1 - dist / f.r);
      const v = (f.v ?? 1) * Math.pow(near, 1.4);
      if (v < 0.01) continue;
      fontes ??= {};
      const old = fontes[f.som];
      if (old && old.v >= v) continue;
      const [fx, fz] = pl.xz(qx, qz);
      fontes[f.som] = { v, pan: panOf(fx, fz), lp: f.lp ?? 900 + 6600 * near * near, tom: f.tom };
    }
    // (o QUARTO vem do capítulo da sala, `Room.chapter`; `?quarto=2` põe o do capítulo 2 em qualquer sala, para ouvir; docs/cap2/som.md)
    sfx.ambient({ wind, size: Math.max(0, Math.min(1, sizeOf(i, lx, lz, lf))), drip, dripPan, calm, paused, dark: cx.darkK, fala: falando(), quiet: !!a?.quiet, semMusica: semMusica(r), deslizar: !!(r.calha && r.entao), chapter: QUARTO || r.chapter || 1, quarto: QUARTO ? undefined : a?.quarto, fontes });
    raros(i, calm, lx, lf, lz);
    // (docs/cap4/som.md) o fogo correndo numa canaleta desta sala: a frente mais perto, até 9 m
    const fs = frentes.get(r.group);
    if (fs?.size) {
      const agora = performance.now() / 1000;
      let v = 0;
      let pan = 0;
      for (const f of fs.values()) {
        if (agora - f.em > FRENTE_VIVA) continue;
        const k = Math.max(0, 1 - Math.hypot(f.p.x - lx, f.p.y - (lf + EYE * 0.6), f.p.z - lz) / 9) ** 1.4;
        if (k <= v) continue;
        v = k;
        const [wx, wz] = pl.xz(f.p.x, f.p.z);
        pan = panOf(wx, wz);
      }
      if (v > 0.01) sfx.trilha(v, pan);
    }
  };
  // (o resolvido: ver solvedWas lá em cima) uma sala que acabou de ficar resolvida, perto de um som dela, toca a recompensa; as outras
  // mudanças (carregar um jogo salvo, `skip`) não fazem som nenhum
  // A COR QUE ANDA COM O CAPÍTULO (DESIGN.md §100; ideia do Pedro: cada capítulo com a sua cor, mudando aos poucos conforme o jogador avança
  // dentro dele). O capítulo 1 é o do FOGO: começa FRIO (o Poço, pedra cinza e luz de fora) e vai esquentando sala a sala até o âmbar do
  // Tribunal. É um banho leve (uns 7%), que a paleta transforma em outra escolha de cores; muda devagar ao trocar de sala.
  const GRADE_A = new THREE.Vector3(0.95, 0.99, 1.07); // a primeira sala do capítulo
  const GRADE_B = new THREE.Vector3(1.08, 1.0, 0.9); // a última
  const gradeT = new THREE.Vector3(1, 1, 1);
  // (os outros capítulos: o banho anda de A a B dentro de cada um, e a PALETA troca quando o jogador entra numa sala de outro capítulo,
  // DIRECAO_DE_ARTE.md §4.1. O capítulo 2 começa frio e úmido, verde-cinza, e esquenta pouco: a pedra continua molhada até o fim)
  // (o capítulo 3, DESIGN.md §191: o azul-escuro do vazio, frio do começo ao fim; esquenta um nada)
  const GRADES: Record<number, [THREE.Vector3, THREE.Vector3]> = {
    1: [GRADE_A, GRADE_B],
    2: [new THREE.Vector3(0.97, 1.01, 1.0), new THREE.Vector3(1.04, 1.0, 0.95)],
    3: [new THREE.Vector3(0.94, 0.98, 1.08), new THREE.Vector3(0.98, 0.99, 1.04)],
    // (o capítulo 4, §239: a luz fria do líquen manda, verde-azulada, do começo ao fim; sem esta linha ele caía no banho do capítulo 1, que
    // termina no âmbar do Tribunal)
    4: [new THREE.Vector3(0.94, 1.01, 1.03), new THREE.Vector3(0.96, 1.01, 1.01)],
    6: [new THREE.Vector3(1, 1, 1), new THREE.Vector3(1, 1, 1)], // (o capítulo 6 quase não tem cor: o banho do 1 levava os cinzas dele para o roxo)
    63: [new THREE.Vector3(1, 1, 1), new THREE.Vector3(1, 1, 1)], // (a paleta da s12 do capítulo 6, «Papel de Seda», fundo.ts)
    64: [new THREE.Vector3(1, 1, 1), new THREE.Vector3(1, 1, 1)], // (a das salas lisas, s13 e s14, fundo.ts)
    65: [new THREE.Vector3(1, 1, 1), new THREE.Vector3(1, 1, 1)],
  };
  let lutCh = 1;
  let lutMixOn = false;
  // (§191) A COR NO CAMINHO: a passagem manda (`palMix`) ou a sala diz pelo ponto (`Room.paleta`); a LUT do capítulo de onde se vem e a do
  // capítulo para onde se vai, misturadas em pontilhado pelo pós-processo
  const mixNow = () => {
    if (cx.palMix) return cx.palMix;
    const r = rooms[cx.curRoom];
    if (!r?.paleta) return null;
    toL(cx.curRoom, pos, lcl);
    return r.paleta(lcl.x, lcl.z, cx.feetY - places[cx.curRoom].pos.y);
  };
  const chRooms = new Map<number, number[]>(); // as salas de cada capítulo, em ordem
  let chRoomsN = -1;
  const updateGrade = (dt: number) => {
    // (§210) o VÉU da sala (o branco que toma a tela no corredor da sala do Juiz): sem ele, nenhum
    {
      const v = rooms[cx.curRoom]?.veu?.();
      const u = postMat.uniforms.uVeil.value as THREE.Vector4;
      if (v) u.set(v[0], v[1], v[2], Math.max(0, Math.min(1, v[3])));
      else u.w = 0;
    }
    postMat.uniforms.uLisa.value = rooms[cx.curRoom]?.lisa ? 1 : 0;
    const mix = mixNow();
    let ch = rooms[cx.curRoom]?.chapter ?? 1;
    if (mix) {
      const k = Math.max(0, Math.min(1, mix.k));
      postMat.uniforms.tLut.value = lutFor(mix.de);
      postMat.uniforms.tLut2.value = lutFor(mix.para);
      postMat.uniforms.uLutMix.value = k;
      lutMixOn = true;
      lutCh = -1; // (ao sair da mistura, a LUT da sala volta na hora)
      ch = k < 0.5 ? mix.de : mix.para; // (o banho de cor: o do capítulo que já manda mais)
    } else {
      if (lutMixOn) {
        lutMixOn = false;
        postMat.uniforms.uLutMix.value = 0;
      }
      if (ch !== lutCh) {
        lutCh = ch;
        postMat.uniforms.tLut.value = lutFor(ch);
      }
    }
    if (chRoomsN !== mundo.versao) {
      chRoomsN = mundo.versao;
      chRooms.clear();
      rooms.forEach((r, i) => {
        const c = r.chapter ?? 1;
        if (!chRooms.has(c)) chRooms.set(c, []);
        chRooms.get(c)!.push(i);
      });
    }
    const inCh = chRooms.get(ch) ?? [];
    const k = inCh.indexOf(cx.curRoom);
    const f = inCh.length > 1 ? Math.max(0, k) / (inCh.length - 1) : 0;
    const [ga, gb] = GRADES[ch] ?? GRADES[ch - 80] ?? GRADES[1];
    gradeT.lerpVectors(ga, gb, f);
    (postMat.uniforms.uGrade.value as THREE.Vector3).lerp(gradeT, Math.min(1, Math.max(dt, 0.001) * 0.6));
  };
  // o AR QUENTE (DESIGN.md §100): os braseiros acesos mais perto, na frente da câmera, viram colunas de ar que treme no pós-processo
  const hotV = new THREE.Vector3();
  const hotList: { u: number; v: number; r: number; d: number }[] = [];
  const updateHot = (t: number) => {
    hotList.length = 0;
    const p11 = 1 / Math.tan((camera.fov * Math.PI) / 360);
    if (cx.mode === 'play' || cx.mode === 'title')
      activeRooms.forEach((i) => {
        for (const e of rooms[i].emitters) {
          if (!e.hot || e.intensity < 0.5) continue;
          toW(i, e.hot, hotV).applyMatrix4(camera.matrixWorldInverse);
          const d = -hotV.z;
          if (d < 0.6 || d > 13) continue;
          hotV.applyMatrix4(camera.projectionMatrix);
          if (Math.abs(hotV.x) > 1.2 || hotV.y > 1.1 || hotV.y < -1.6) continue;
          hotList.push({ u: hotV.x * 0.5 + 0.5, v: hotV.y * 0.5 + 0.5, r: (e.hotR * p11 * 0.5) / d, d });
        }
      });
    hotList.sort((a, b) => a.d - b.d);
    const arr = postMat.uniforms.uHot.value as THREE.Vector4[];
    for (let k = 0; k < 4; k++) {
      const h = hotList[k];
      if (h) arr[k].set(h.u, h.v, h.r, h.d);
      else arr[k].set(0, 0, 0, 0);
    }
    postMat.uniforms.uTime.value = t % 1000;
    updateHaze();
    updateMoths(t);
  };
  // AS MARIPOSAS («Mais vida», fim do DESIGN.md): um enxame só para o jogo inteiro (um desenho, 12 pontos animados no shader). A cada quadro, os
  // fogos ACESOS com lugar de mariposa (`Emitter.moth`: tochas de enfeite e braseiros, longe de escrita) nas salas ativas, a menos de 12 m, os
  // mais perto primeiro, ganham uma vaga; a vaga entra devagar (as mariposas «chegam» ao fogo que pegou) e sai devagar (o fogo apagou, o
  // jogador se afastou). Qualidade alta: 4 fogos, até 3 cada; média: 3 fogos, até 2; baixa ou «reduzir movimento»: nenhuma.
  const swarm = mothSwarm();
  cx.scene.add(swarm.points);
  const slots: { e: Emitter | null; i: number; w: number }[] = Array.from({ length: MOTH_SLOTS }, () => ({ e: null, i: 0, w: 0 }));
  // os mais perto (no máximo MOTH_SLOTS), guardados em ordem num quadro de tamanho fixo: nada é criado a cada quadro
  const best: { e: Emitter | null; i: number; d: number }[] = Array.from({ length: MOTH_SLOTS }, () => ({ e: null, i: 0, d: 0 }));
  let nBest = 0;
  const want = new Set<Emitter>();
  const mW = new THREE.Vector3();
  const mN = new THREE.Vector3();
  let mothT = -1;
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__mariposas = () => slots.map((s) => (s.e ? { sala: rooms[s.i]?.name, i: s.i, w: +s.w.toFixed(2), local: s.e.moth?.toArray().map((v) => +v.toFixed(2)), tocha: !!s.e.mothN?.lengthSq(), n: s.e.mothN?.toArray().map((v) => +v.toFixed(2)) } : null)); // i18n-ok
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__mariposasSala = (i: number) => rooms[i]?.emitters.filter((e) => e.moth).map((e) => [e.moth!.toArray().map((v) => +v.toFixed(2)), Math.round(e.intensity)]);
  const updateMoths = (t: number) => {
    const dt = mothT < 0 ? 0 : Math.max(0, Math.min(0.1, t - mothT));
    mothT = t;
    const c = configStore.get();
    const nMax = c.reduceMotion || c.quality === 'baixa' ? 0 : c.quality === 'media' ? 3 : MOTH_SLOTS;
    swarm.uEach.value = c.quality === 'media' ? 2 : MOTH_EACH;
    nBest = 0;
    want.clear();
    if (nMax && (cx.mode === 'play' || cx.mode === 'title'))
      for (const i of activeRooms) {
        for (const e of rooms[i].emitters) {
          if (!e.moth || e.intensity < 2) continue;
          toW(i, e.moth, mW);
          const d = mW.distanceTo(camera.position);
          if (d >= 12 || (nBest === nMax && d >= best[nBest - 1].d)) continue;
          // entra no lugar dele, empurrando os mais longe para trás (o último cai fora)
          let k = Math.min(nBest, nMax - 1);
          if (nBest < nMax) nBest++;
          while (k > 0 && best[k - 1].d > d) {
            best[k].e = best[k - 1].e;
            best[k].i = best[k - 1].i;
            best[k].d = best[k - 1].d;
            k--;
          }
          best[k].e = e;
          best[k].i = i;
          best[k].d = d;
        }
      }
    for (let k = 0; k < nBest; k++) want.add(best[k].e!);
    // as vagas: quem continua querido chega (≈3 s), quem não, vai embora (≈1,2 s) e libera a vaga
    for (const s of slots) {
      if (!s.e) continue;
      const on = want.has(s.e);
      s.w = Math.max(0, Math.min(1, s.w + (on ? dt / 3 : -dt / 1.2)));
      if (on) want.delete(s.e);
      else if (s.w <= 0) s.e = null;
    }
    for (let b = 0; b < nBest; b++) {
      const e = best[b].e!;
      if (!want.has(e)) continue;
      let s = -1;
      for (let q = 0; q < MOTH_SLOTS; q++) if (!slots[q].e) { s = q; break; }
      if (s < 0) break;
      slots[s].e = e;
      slots[s].i = best[b].i;
      slots[s].w = 0;
    }
    for (let k = 0; k < MOTH_SLOTS; k++) {
      const s = slots[k];
      const C = swarm.C[k];
      const N = swarm.N[k];
      if (!s.e || !s.e.moth) {
        C.w = 0;
        continue;
      }
      const e = s.e;
      toW(s.i, e.moth!, mW);
      C.set(mW.x, mW.y, mW.z, s.w * s.w * (3 - 2 * s.w));
      // a parede atrás, girada como a sala (as salas giram em quartos de volta no mundo)
      if (e.mothN && e.mothN.lengthSq() > 0) {
        mN.copy(e.moth!).add(e.mothN);
        toW(s.i, mN, mN).sub(mW);
      } else mN.set(0, 0, 0);
      // quantas mariposas este fogo tem (1 a 3), sempre as mesmas para o mesmo fogo
      const h = Math.abs(Math.sin(e.moth!.x * 12.9898 + e.moth!.z * 78.233) * 43758.5453) % 1;
      N.set(mN.x, mN.z, e.mothR, h < 0.25 ? 1 : h < 0.7 ? 2 : 3);
    }
  };
  // A NÉVOA DO AR (DESIGN.md §154): a primeira sala ativa que tem `haze` manda a caixa, a densidade e as cores para o pós-processo; sem
  // nenhuma, ele não faz a conta (uHazeOn = 0). A caixa corta o raio: de uma sala vizinha, só o trecho visto DENTRO do Claustro fica enevoado
  const hzU = postMat.uniforms;
  const hzInv = new THREE.Matrix4();
  let hzRooms: number[] = []; // as salas com névoa (só o Claustro): procuradas de novo só quando a lista de salas muda
  let hzN = -1;
  const updateHaze = () => {
    if (hzN !== mundo.versao) {
      hzN = mundo.versao;
      hzRooms = rooms.flatMap((r, i) => (r.haze ? [i] : []));
    }
    let hi = -1;
    if (cx.mode === 'play' || cx.mode === 'title') for (const i of hzRooms) if (activeRooms.has(i)) { hi = i; break; }
    hzU.uHazeOn.value = hi >= 0 ? 1 : 0;
    if (hi < 0) return;
    const h = rooms[hi].haze!;
    camera.updateMatrixWorld();
    rooms[hi].group.updateMatrixWorld();
    hzInv.copy(rooms[hi].group.matrixWorld).invert();
    (hzU.uHazeM.value as THREE.Matrix4).multiplyMatrices(hzInv, camera.matrixWorld);
    (hzU.uHazeB0.value as THREE.Vector3).set(h.box[0], h.box[1], h.box[2]);
    (hzU.uHazeB1.value as THREE.Vector3).set(h.box[3], h.box[4], h.box[5]);
    (hzU.uHazeD.value as THREE.Vector4).set(h.dens[0], h.dens[1], h.dens[2], h.dens[3]);
    (hzU.uHazeE.value as THREE.Vector4).set(h.dens[4], h.H, h.k(), Math.max(0.1, lightEnv.scale));
    (hzU.uHazeLo.value as THREE.Color).copy(h.lo);
    (hzU.uHazeHi.value as THREE.Color).copy(h.hi);
  };
  // a sala resolvida ESTREMECE: fios de pó caem do teto em volta do jogador (DESIGN.md §100). Procura o teto com alguns raios para cima; onde
  // não há teto (pátio, claustro), nada cai
  const dustRay = new THREE.Raycaster();
  const ceilingDust = (ri: number) => {
    const up = new THREE.Vector3(0, 1, 0);
    rooms[ri].group.updateMatrixWorld(true);
    // (só as malhas sólidas: chamas, poeira e feixes não são teto)
    const solid: THREE.Object3D[] = [];
    rooms[ri].group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && m.visible && !(Array.isArray(m.material) ? m.material[0] : m.material)?.transparent) solid.push(m);
    });
    for (let k = 0; k < 9; k++) {
      const a = cx.yaw + Math.PI + (Math.random() - 0.5) * 2.6; // mais na frente do jogador que atrás
      const d = 1.2 + Math.random() * 5.5;
      const o = new THREE.Vector3(pos.x - Math.sin(a + Math.PI) * d, pos.y, pos.z - Math.cos(a + Math.PI) * d);
      dustRay.set(o, up);
      dustRay.far = 16;
      const hit = dustRay.intersectObjects(solid, false)[0];
      if (!hit || hit.distance < 0.6) continue;
      fallQ.push({ t: 0.15 + Math.random() * 1.3, at: hit.point.clone().addScaledVector(up, -0.04), n: 13 + Math.floor(Math.random() * 12), spread: 0.2, floor: cx.feetY });
    }
  };
  const solvedTick = () => {
    const ms = performance.now();
    let rang = -1;
    for (let i = 0; i < rooms.length; i++) {
      const s = rooms[i].isSolved?.();
      const was = solvedWas[i];
      solvedWas[i] = s;
      if (s === true && was === false && cx.mode === 'play' && ms <= (solveWatch[i] ?? 0) && !solvedRang.has(i)) {
        solvedRang.add(i);
        rang = i;
      }
    }
    if (rang >= 0) {
      sfx.play('solved');
      ceilingDust(rang);
    }
    for (const i of cx.heldPiece) if (i !== rang) sfx.play('piece');
    cx.heldPiece = [];
  };
  return { ambientSound, updateGrade, updateHot, ceilingDust, solvedTick };
}
