// A LEITURA: olhar uma inscrição manda os símbolos para o diário (avistados, lidos, os autos) e as anotações junto dos símbolos
// (DESIGN.md §101; story/reading.ts): a escrita lida agora, a palavra sob a mira, a tira de papel. Saiu do scene.ts (DESIGN.md §145).
import * as THREE from 'three';
import { aimNoteStore, lookingStore, readingStore, shortNote, wallTags } from '../../story/reading';
import type { Inscription } from '../inscription';
import { dieSketchBlend } from '../dietex';
import { createDiaryBook } from '../../book/book3d';
import { diary } from '../../story/diary';
import { ui } from '../../story/ui';
import { quiz } from '../../story/quiz';
import type { SketchKind } from '../sketch';
import { configStore } from '../../story/config';
import type { Room } from '../types';

// o que o trecho usa do createScene (getters e setters lá no scene.ts)
export interface ReadingCtx {
  readonly activeRooms: Set<number>;
  readonly book: ReturnType<typeof createDiaryBook>;
  readonly camera: THREE.PerspectiveCamera;
  readonly hasDie: boolean;
  inscGlow: number;
  readonly intro: null | { ph: number; t: number };
  readonly lookedPos: THREE.Vector3;
  lookedT: number;
  readonly mode: 'title' | 'play' | 'load';
  readonly nrmW: (i: number, n: THREE.Vector3) => THREE.Vector3;
  readonly rooms: Room[];
  readonly showSketch: (word: string, force?: boolean) => void;
  readonly SKETCH_MAX: number;
  readonly SKETCH_WORDS: Record<string, SketchKind>;
  readonly sketchCount: Record<string, number>;
  readonly sketchOn: {
    i: number;
    age: number;
    word: string;
    kind: SketchKind;
    spoke: boolean;
    map: THREE.Texture | null;
    em: THREE.Texture | null;
    blend: ReturnType<typeof dieSketchBlend>;
  } | null;
  readonly stageK: number;
  readonly toW: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
}

export function createReading(cx: ReadingCtx) {
  // Olhar para uma inscrição por um instante manda os símbolos dela para o diário (como "avistados").
  const lookDir = new THREE.Vector3();
  const toIns = new THREE.Vector3();
  const autosAt = new THREE.Vector3();
  // AS ANOTAÇÕES JUNTO DOS SÍMBOLOS (DESIGN.md §101; story/reading.ts):
  //  · a escrita que o jogador está LENDO agora (olhando de frente, a menos de 6 m): abrir o caderno nesse instante faz a cópia dela;
  //  · a palavra sob a MIRA (raio do centro da tela, a menos de 5 m, parada ~0,3 s): a anotação só dela, numa etiqueta;
  //  · com a opção ligada, a escrita olhada por ~0,8 s sobe numa tira de papel com as anotações (se alguma palavra dela tiver anotação).
  // Nada disto vale para escrita escondida (`hidden`), nem durante conversa, cena ou caderno.
  const noteRay = new THREE.Raycaster();
  const noteCenter = new THREE.Vector2(0, 0);
  let noteTick = 0;
  let aimId: string | null = null;
  let aimHold = 0;
  let lookKey = '';
  let lookHold = 0;
  // as palavras de uma escrita como o jogador as VÊ: a lacuna vira '' (um ▢ vazio na cópia e na tira, nunca preenchido com o que está aceso).
  // Com alguma palavra escondida (a que o pano da sala 10 cobre; uma escrita que ainda está aparecendo), a escrita não vale: ele não está
  // lendo a pedra (o pano tem a sua própria escrita, a bordada)
  const seenWords = (ins: Inscription): string[] | null => {
    if (!ins.panels.length) return ins.words.length ? [...ins.words] : null;
    if (ins.panels.some((p) => p.id && !p.mesh.visible)) return null;
    const w = ins.panels.map((p) => p.id ?? '');
    return w.some(Boolean) ? w : null;
  };
  // o que TAPA a vista (paredes, colunas, panos; não as chamas, a poeira, os feixes nem as próprias escritas), por sala, refeito a cada 2 s
  const occCache = new Map<number, { t: number; list: THREE.Mesh[] }>();
  const panelSet = new Set<THREE.Object3D>();
  const occluders = (ri: number, now: number) => {
    const c = occCache.get(ri);
    if (c && now - c.t < 2) return c.list;
    panelSet.clear();
    for (const i of cx.activeRooms) for (const ins of cx.rooms[i].inscriptions ?? []) for (const p of ins.panels) panelSet.add(p.mesh);
    const list: THREE.Mesh[] = [];
    cx.rooms[ri].group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || panelSet.has(m)) return;
      const mt = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.Material | undefined;
      // (o opaco tapa; o recorte com alphaTest que escreve profundidade, como o pano, também; decalques e brilhos colados na parede, não)
      if (mt && (!mt.transparent || (mt.alphaTest > 0 && mt.depthWrite))) list.push(m);
    });
    occCache.set(ri, { t: now, list });
    return list;
  };
  const occRay = new THREE.Raycaster();
  const occStart = new THREE.Vector3();
  // algo sólido entre a câmera e o ponto `at` (mundo), a `d` metros? (o raio para 25 cm antes: o que está colado na parede não conta)
  const blocked = (ri: number, at: THREE.Vector3, d: number, now: number) => {
    occStart.copy(at).sub(cx.camera.position).divideScalar(d);
    occRay.set(cx.camera.position, occStart);
    occRay.far = Math.max(0.05, d - 0.25);
    const list = occluders(ri, now).filter((m) => m.visible);
    return occRay.intersectObjects(list, false).length > 0;
  };
  // AS ETIQUETAS NA PAREDE (§323): a anotação dele logo abaixo de cada símbolo da escrita olhada, todo quadro atrás dela. Só quando cabem lado a
  // lado e a frase está inteira na tela; senão (de longe, de esguelha), a tira de papel no pé da tela, como antes.
  let lookIns: Inscription | null = null;
  let wallOn = false;
  const tagP = new THREE.Vector3();
  const pinTags = () => {
    const { box, tags } = wallTags;
    if (!box) return;
    const l = lookingStore.get();
    const W = box.clientWidth, H = box.clientHeight;
    let ok = !!l && !!lookIns && W > 0 && lookIns.panels.length === l.words.length;
    if (ok) {
      cx.camera.updateMatrixWorld();
      const xs: number[] = [];
      lookIns!.panels.forEach((p, k) => {
        const g = p.mesh.geometry;
        if (!g.boundingBox) g.computeBoundingBox();
        const b = g.boundingBox!;
        p.mesh.updateWorldMatrix(true, false);
        p.mesh.localToWorld(tagP.set((b.min.x + b.max.x) / 2, b.min.y, b.max.z)).project(cx.camera);
        const x = ((tagP.x + 1) / 2) * W, y = ((1 - tagP.y) / 2) * H;
        const el = tags[k];
        if (!el || tagP.z > 1 || x < W * 0.02 || x > W * 0.98 || y > H * 0.94 || y < 0) return void (ok = false);
        el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, 0)`;
        xs.push(x);
      });
      // (a folga: para ligar, um pouco mais do que para continuar, senão a etiqueta e a tira se revezavam na beira)
      const folga = wallOn ? 2 : 10;
      for (let k = 1; ok && k < xs.length; k++) ok = Math.abs(xs[k] - xs[k - 1]) >= (tags[k]!.offsetWidth + tags[k - 1]!.offsetWidth) / 2 + folga;
    }
    if (ok !== wallOn || box.dataset.on !== (ok ? '1' : '0')) {
      wallOn = ok;
      box.dataset.on = ok ? '1' : '0';
    }
  };
  const readNotes = (dt: number, canRead: boolean) => {
    if (!canRead || cx.mode !== 'play') {
      if (aimNoteStore.get()) aimNoteStore.set(null);
      if (lookingStore.get()) lookingStore.set(null);
      aimId = null;
      lookKey = '';
      return;
    }
    noteTick -= dt;
    if (noteTick > 0) return;
    const step = 0.1;
    noteTick = step;
    // a escrita lida: a mais de frente, dentro do cone do olhar, à vista (nada sólido no meio) e sem palavra escondida
    const now = performance.now() / 1000;
    const cands: { ins: Inscription; room: number; dot: number; d: number; words: string[] }[] = [];
    for (const i of cx.activeRooms)
      for (const ins of cx.rooms[i].inscriptions ?? []) {
        if (ins.hidden || !ins.words.length) continue;
        cx.toW(i, ins.center, toIns).sub(cx.camera.position);
        const d = toIns.length();
        if (d > 6) continue;
        toIns.divideScalar(d);
        const dot = lookDir.dot(toIns);
        if (dot <= 0.93 || toIns.dot(cx.nrmW(i, ins.normal)) >= -0.2) continue;
        const words = seenWords(ins);
        if (words) cands.push({ ins, room: i, dot, d, words });
      }
    cands.sort((a, b) => b.dot - a.dot);
    const best = cands.find((c) => !blocked(c.room, cx.toW(c.room, c.ins.center, toIns), c.d, now)) ?? null;
    if (best)
      readingStore.set({ lines: [best.words], from: 'parede', room: cx.rooms[best.room].name, t: performance.now(), chalk: !!best.ins.chalk || undefined });
    // a tira (opção): a mesma escrita por ~0,8 s, e só se alguma palavra tem anotação
    const key = best ? `${best.room}:${best.ins.center.x.toFixed(2)}:${best.ins.center.y.toFixed(2)}:${best.ins.center.z.toFixed(2)}` : '';
    // (os tempos contam no RELÓGIO, não em passos: num aparelho lento os passos de 0,1 s demoram mais)
    if (key !== lookKey) {
      lookKey = key;
      lookHold = now;
      if (lookingStore.get()) lookingStore.set(null);
    } else if (best) {
      const want = configStore.get().glyphNotes && now - lookHold >= 0.8 && best.words.some((w) => w && shortNote(w));
      const cur = lookingStore.get();
      if (want && cur?.key !== key) {
        lookIns = best.ins;
        lookingStore.set({ words: best.words, key, chalk: !!best.ins.chalk || undefined });
      }
      else if (!want && cur) lookingStore.set(null);
    }
    // a palavra sob a mira
    noteRay.setFromCamera(noteCenter, cx.camera);
    noteRay.far = 5;
    // (o raio testa as palavras E o que tapa a vista: só vale a palavra que é o PRIMEIRO acerto; uma palavra atrás de uma coluna não aparece)
    const targets: THREE.Object3D[] = [];
    const byMesh = new Map<THREE.Object3D, string>();
    for (const i of cx.activeRooms) {
      for (const ins of cx.rooms[i].inscriptions ?? []) {
        if (ins.hidden) continue;
        for (const p of ins.panels)
          if (p.id && p.mesh.visible) {
            targets.push(p.mesh);
            byMesh.set(p.mesh, p.id);
          }
      }
    }
    // (§341: primeiro só as palavras, que são poucas; o que tapa, as pedras todas da sala, só quando a mira está mesmo em cima de uma, e só até ela)
    const ph = byMesh.size ? noteRay.intersectObjects(targets, false)[0] : undefined;
    // (uma palavra rente à superfície dela empata com a pedra: só tapa o que está 5 cm ou mais na frente)
    let hit = ph;
    if (ph) {
      noteRay.far = Math.max(0.01, ph.distance - 0.05);
      for (const i of cx.activeRooms) if (hit && noteRay.intersectObjects(occluders(i, now).filter((m) => m.visible), false).length) hit = undefined;
    }
    const id = hit ? (byMesh.get(hit.object) ?? null) : null;
    if (id !== aimId) {
      aimId = id;
      aimHold = now;
      if (aimNoteStore.get()) aimNoteStore.set(null);
    } else if (id) {
      const text = shortNote(id, 18);
      if (now - aimHold >= 0.3 && text && aimNoteStore.get()?.text !== text) aimNoteStore.set({ id, text });
    }
  };
  const readInscriptions = (dt: number) => {
    cx.inscGlow += (0.24 + Math.min(0.5, cx.stageK * 0.085) + (configStore.get().highContrast ? 0.35 : 0) - cx.inscGlow) * Math.min(1, dt * 0.8); // (alto contraste: a cal brilha mais)
    cx.camera.getWorldDirection(lookDir);
    const canRead = !ui.blocked() && !cx.book.isOut() && !cx.intro;
    // a inscrição que o jogador encara: o dado olha para lá também
    if (canRead && cx.hasDie) {
      for (const i of cx.activeRooms) {
        for (const ins of cx.rooms[i].inscriptions ?? []) {
          if (ins.hidden) continue;
          cx.toW(i, ins.center, toIns).sub(cx.camera.position);
          const d = toIns.length();
          if (d > 6) continue;
          toIns.divideScalar(d);
          if (lookDir.dot(toIns) > 0.955 && toIns.dot(cx.nrmW(i, ins.normal)) < -0.2) {
            cx.toW(i, ins.center, cx.lookedPos);
            cx.lookedT = 0;
          }
        }
      }
    }
    // olhar uma palavra que tem desenho: o dado da mão mostra o rabisco na face de cima
    if (canRead && cx.hasDie && !cx.sketchOn) {
      for (const i of cx.activeRooms) {
        for (const ins of cx.rooms[i].inscriptions ?? []) {
          if (ins.hidden) continue;
          for (const p of ins.panels) {
            if (!p.id || !cx.SKETCH_WORDS[p.id] || (cx.sketchCount[p.id] ?? 0) >= cx.SKETCH_MAX) continue;
            p.mesh.getWorldPosition(toIns).sub(cx.camera.position);
            const d = toIns.length();
            toIns.divideScalar(d);
            const pg = p as unknown as { gaze?: number; shown?: boolean };
            if (pg.shown) continue; // cada palavra da parede só mostra o desenho uma vez por visita
            const looking = d < 4.6 && lookDir.dot(toIns) > 0.965 && toIns.dot(cx.nrmW(i, ins.normal)) < -0.2;
            pg.gaze = Math.max(0, (pg.gaze ?? 0) + (looking ? dt : -dt));
            if (pg.gaze > 0.5) {
              pg.gaze = 0;
              pg.shown = true;
              cx.showSketch(p.id);
            }
          }
        }
      }
    }
    readNotes(dt, canRead);
    pinTags();
    cx.activeRooms.forEach((i) => {
      for (const ins of cx.rooms[i].inscriptions ?? []) {
        ins.setGlow(cx.inscGlow);
        if (ins.read || ins.hidden || !canRead) continue;
        cx.toW(i, ins.center, toIns).sub(cx.camera.position);
        const d = toIns.length();
        if (d > 5.2) continue;
        toIns.divideScalar(d);
        // olhando de frente (ângulo estreito) e do lado de onde se lê
        if (lookDir.dot(toIns) < 0.88 || toIns.dot(cx.nrmW(i, ins.normal)) > -0.2) {
          ins.seeT = Math.max(0, ins.seeT - dt);
          continue;
        }
        // (os títulos dos autos só contam À VISTA: o da Lousa fica atrás do braseiro do nicho, e ler através dele apontava a armadilha da
        // sala; parecer do enigmista, DESIGN.md §111)
        if (ins.autos && blocked(i, cx.toW(i, ins.center, autosAt), d, performance.now() / 1000)) {
          ins.seeT = Math.max(0, ins.seeT - dt);
          continue;
        }
        ins.seeT += dt;
        if (ins.seeT > 0.6) {
          // só as palavras À VISTA vão para o diário: a que o pano cobre só conta quando o pano queima (DESIGN.md §101)
          const vis = ins.panels.length ? ins.panels.filter((p) => p.id && p.mesh.visible).map((p) => p.id!) : ins.words;
          const all = !ins.panels.length || ins.panels.every((p) => !p.id || p.mesh.visible);
          const iv = ins as Inscription & { seenKey?: string };
          const key = vis.join(' ');
          if (iv.seenKey !== key) {
            iv.seenKey = key;
            vis.forEach((id) => {
              diary.markSeen(id, cx.rooms[i].name);
              quiz.wordRead(id); // uma pergunta do dado que ficou sem resposta pode voltar
            });
          }
          if (all) ins.read = true;
          else ins.seeT = 0; // (olha de novo depois: quando o pano queimar, a palavra de baixo entra)
          if (ins.read && ins.autos) diary.markAutos(cx.rooms[i].name);
        }
      }
    });
  };
  return { lookDir, toIns, readInscriptions };

}
