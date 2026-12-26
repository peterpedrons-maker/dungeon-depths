// A CENA DO GIZ (DESIGN.md §135; o roteiro do narrador em docs/cap2/textos.md §2; aprovada pelo Pedro). Só com o capítulo 2, no 2º andar da
// Biblioteca: o jogador chega pela passarela de cima da direita (do alto da s9, pela gaiola) e, a uns 5 m, o Escrivão escreve a giz num trecho
// liso do FRISO, de costas, atrás de uma mureta de pedra na altura da cintura (o cinto nunca entra no quadro). Ele escreve EU ESCREVER
// SENTENÇA e VOCÊ LER SENTENÇA ? (no PERGUNTA só o capuz se vira), espera, e a Casa responde: o friso acende, uma palavra por sala por onde o
// jogador passou, cada vez mais depressa, dando a volta na galeria até chegar nele. Além dele o friso fica escuro (gasto, ilegível de perto; o
// Fogo não o acende). Ele deixa um toco de giz na mureta, escreve EU ESPERAR VOCÊ e vai embora pela passarela, para o escuro, rumo à porta do
// Arquivo. Pegar o giz é do jogador. Uma vez só (o marco `escrivao`); pula-se como a abertura (`ctx.cutscene`); pular deixa o estado final.
// Coordenadas LOCAIS da Biblioteca (o Átrio: x de -6 a 6, z de -26 a 2; a passarela de cima com o chão a 8,8).
import * as THREE from 'three';
import { CAP6 } from '../plan';
import { Kit } from '../kit';
import { sparkTexture } from '../textures';
import { makeScribeRig } from '../scribeRig';
import { contraPedra, doLado, pulsoDe } from '../scribeMao';
import { adoptLayers } from '../models';
import { diaryStore } from '../../story/diary';
import { FRISO } from '../../story/friso';
import { T } from '../../i18n';
import type { Box, Ctx, Interactable, Rect } from '../types';
import type { Inscription } from '../inscription';

export interface GizOpts {
  AX: number;
  Z0: number;
  Z1: number;
  PASS_Y: number;
  PASS_X0: number;
  VAO_Z: number; // o vão alto (da s9), na parede leste
  ARQ_Z: number; // a porta alta do Arquivo (s10), na parede leste: o trecho fica livre
  boxes: Box[];
  rects: Rect[];
  onShow(): void; // o Escrivão apareceu na galeria: o do escritório (o do capítulo 1) some
}

// a mureta (a pedra na altura da cintura, entre ele e quem chega) e o trecho liso do friso onde ele escreve
const MURETA = { x0: 5.42, z0: -19.75, z1: -19.45, h: 1.25 }; // (a passagem do lado do guarda-corpo fica com 0,66 m entre os dois, o bastante para o jogador)
const LISO = { z0: -21.7, z1: -19.8 };
const SAY_EU = T('Desta vez, perto.', 'Close, this time.', 'Esta vez, de cerca.');
const SAY_CASA = T('A Casa inteira é uma frase. E eu estou dentro dela.', "The whole House is one sentence. And I'm inside it.", 'La Casa entera es una frase. Y yo estoy dentro de ella.');
const SAY_GIZ = T('Deixou para mim.', 'Left it for me.', 'Me la dejó.');
const LINES: { words: string[]; dy: number; size: number }[] = [
  { words: ['eu', 'escrever', 'sentenca'], dy: 1.56, size: 0.2 },
  { words: ['voce', 'ler', 'sentenca', 'perg'], dy: 1.28, size: 0.2 },
  { words: ['eu', 'esperar', 'voce'], dy: 1.02, size: 0.15 }, // (embaixo das outras duas, menor)
];

export function cenaDoGiz(kit: Kit, ctx: Ctx, o: GizOpts) {
  const { AX, Z0, Z1, PASS_Y } = o;
  const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const FY = PASS_Y + 1.5; // o meio do friso: na altura dos olhos de quem anda na passarela
  const bandM = kit.slab.clone();
  bandM.color.setScalar(1.12); // (um pouco mais clara que a parede: de longe, uma linha em volta da galeria)

  // ══ O FRISO: uma faixa de pedra lavrada em volta da galeria, a palavra de cada sala talhada nela ══
  // O caminho do friso, na ordem da leitura: a parede oeste (do fundo para a frente), a da frente, a leste (da frente para o fundo, passando
  // pela passarela) e a do fundo. A última palavra acesa fica logo antes do trecho liso, ao lado dele; as de antes vão para trás, no caminho.
  interface Run { ax: number; az: number; bx: number; bz: number; nx: number; nz: number; len: number; s0: number }
  const runs: Run[] = [];
  let S = 0;
  const run = (ax: number, az: number, bx: number, bz: number, nx: number, nz: number) => {
    const len = Math.hypot(bx - ax, bz - az);
    runs.push({ ax, az, bx, bz, nx, nz, len, s0: S });
    S += len;
  };
  const W = AX - 0.02;
  run(-W, Z0 + 0.3, -W, Z1 - 0.3, 1, 0);
  run(-AX + 0.3, Z1 - 0.02, AX - 0.3, Z1 - 0.02, 0, -1);
  run(W, Z1 - 0.3, W, Z0 + 0.3, -1, 0);
  run(AX - 0.3, Z0 + 0.02, -AX + 0.3, Z0 + 0.02, 0, 1);
  const eastS = runs[2].s0;
  const sOfEast = (z: number) => eastS + (Z1 - 0.3 - z);
  // o que fica sem friso: o vão alto (com o aro), o trecho liso (é dele) e a porta do Arquivo (o lugar dela)
  const gaps: [number, number][] = [
    [sOfEast(o.VAO_Z + 1.35), sOfEast(o.VAO_Z - 1.35)],
    [sOfEast(LISO.z1), sOfEast(LISO.z0)],
    [sOfEast(o.ARQ_Z + 1.35), sOfEast(o.ARQ_Z - 1.35)],
  ];
  // (em cima das lamparinas de parede do Átrio, as da constelação C-Bib: a luz quente delas, lá de baixo, deixava a palavra de cima com cara
  // de acesa; ali a faixa continua, sem palavra)
  const wordGaps: [number, number][] = [...gaps, [sOfEast(-16.5 + 0.9), sOfEast(-16.5 - 0.9)], [-1.5 - 0.9 - (Z0 + 0.3), -1.5 + 0.9 - (Z0 + 0.3)]];
  const inGap = (a: number, b: number) => wordGaps.some(([g0, g1]) => b > g0 && a < g1);
  // (DESIGN.md §182) o caminho é uma volta: a 1ª palavra, contada de trás para a frente, cai antes do começo (s < 0) e continua na parede da
  // frente. Sem dar a volta, ela ia parar 67 m para fora da sala (invisível) e esticava a caixa da Biblioteca até a Ponte de Madeira: no alto da
  // rampa dela o motor achava que o jogador ainda estava na Biblioteca e não desenhava a Ponte
  const at = (s0: number) => {
    const s = ((s0 % S) + S) % S;
    const r = runs.find((q) => s >= q.s0 && s <= q.s0 + q.len) ?? runs[runs.length - 1];
    const f = (s - r.s0) / r.len;
    return { x: r.ax + (r.bx - r.ax) * f, z: r.az + (r.bz - r.az) * f, nx: r.nx, nz: r.nz };
  };
  // a faixa de pedra (4 cm para fora da parede), por trechos, sem os vãos
  const pieces = (a: number, b: number, fn: (a: number, b: number) => void) => {
    for (const r of runs) {
      let u = Math.max(a, r.s0);
      const v = Math.min(b, r.s0 + r.len);
      if (v - u < 0.05) continue;
      for (const [g0, g1] of [...gaps].sort((p, q) => p[0] - q[0])) {
        if (g1 <= u || g0 >= v) continue;
        if (g0 - u > 0.05) fn(u, g0);
        u = Math.max(u, g1);
      }
      if (v - u > 0.05) fn(u, v);
    }
  };
  pieces(0, S, (a, b) => {
    const p = at(a);
    const q = at(b - 1e-4);
    const len = b - a;
    const cx = (p.x + q.x) / 2 + p.nx * 0.02;
    const cz = (p.z + q.z) / 2 + p.nz * 0.02;
    kit.box(p.nx ? 0.04 : len, 0.42, p.nx ? len : 0.04, bandM, cx, FY, cz, false);
  });
  // as palavras, de trás para a frente a partir do trecho liso
  const SIZE = 0.3;
  const GAP = 1.25;
  const entries: { words: string[]; room: string; s: number; ins?: Inscription; lit: number; on: boolean }[] = FRISO.map((e) => ({ ...e, s: 0, lit: 0, on: false }));
  let cur = sOfEast(LISO.z1) - 0.35;
  for (let k = entries.length - 1; k >= 0; k--) {
    const w = entries[k].words.length * SIZE * 1.65;
    let c = cur - w / 2;
    for (let n = 0; n < 6 && inGap(c - w / 2 - 0.1, c + w / 2 + 0.1); n++) {
      const g = wordGaps.find(([g0, g1]) => c + w / 2 + 0.1 > g0 && c - w / 2 - 0.1 < g1)!;
      c = g[0] - w / 2 - 0.15;
    }
    entries[k].s = c;
    cur = c - w / 2 - GAP;
  }
  const sFirst = entries[0].s - entries[0].words.length * SIZE * 0.85;
  entries.forEach((e, k) => {
    const p = at(e.s);
    // (escondidas até o jogador chegar lá em cima: lidas do térreo, no capítulo 1, entregariam os títulos de salas que ele ainda não viu)
    e.ins = kit.inscribe({ words: e.words, x: p.x + p.nx * 0.045, y: FY, z: p.z + p.nz * 0.045, nx: p.nx, nz: p.nz, size: SIZE, age: 0.35, seed: 1300 + k, hidden: true });
  });
  // O TRECHO ESCURO (o que vem depois dele): a mesma faixa, gasta, com sulcos que não se leem nem de perto (não é escrita: o Fogo não o acende
  // e o caderno não o lê), do trecho liso, pelo fundo, até antes da primeira palavra
  {
    const tex = wornTexture();
    const mat = new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.3, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    const strip = (a: number, b: number) => {
      const p = at(a);
      const q = at(b - 1e-4);
      const len = b - a;
      const t = tex.clone();
      t.repeat.set(len / 1.6, 1);
      t.needsUpdate = true;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.4), mat.clone());
      (m.material as THREE.MeshLambertMaterial).map = t;
      m.position.set((p.x + q.x) / 2 + p.nx * 0.045, FY, (p.z + q.z) / 2 + p.nz * 0.045);
      m.rotation.y = Math.atan2(p.nx, p.nz);
      m.userData.noCollide = true; // (decalque na faixa)
      kit.group.add(m);
    };
    pieces(sOfEast(LISO.z0), sFirst < 0 ? S + sFirst - 0.5 : S, strip); // (se a 1ª palavra deu a volta, o trecho escuro para antes dela)
    pieces(0, sFirst - 0.5, strip);
  }
  // O TRECHO LISO: uma laje mais clara e mais alta, embutida no friso (onde ele escreve)
  {
    const zc = (LISO.z0 + LISO.z1) / 2;
    const m = kit.box(0.05, 1.0, LISO.z1 - LISO.z0, kit.slab, AX - 0.025, PASS_Y + 1.27, zc, false);
    void m;
  }
  // A MURETA: pedra lavrada na altura da cintura, da parede até 0,75 m dela, com a capa (onde fica o giz)
  {
    // (docs/cap6/gema4.md) quem volta com o Atravessar encontra a ponta dela partida: os 66 cm ao lado do guarda-corpo eram justos para um corpo de 60, e agora são
    // 89. É por aqui que se vai e se vem do Arquivo, por isso o vão não se tapa: alarga-se. Sem a chave, ou antes da face 6, é a de sempre
    const partida = CAP6 && ctx.flag('atravessar');
    const x0 = partida ? 5.65 : MURETA.x0;
    const cx = (x0 + AX) / 2;
    const cz = (MURETA.z0 + MURETA.z1) / 2;
    if (partida) {
      const e = MURETA.z1 - MURETA.z0;
      kit.box(AX - x0, 0.62, e, kit.stone, cx, PASS_Y + 0.31, cz);
      kit.box(AX - x0 - 0.05, MURETA.h - 0.68, e, kit.stone, cx + 0.025, PASS_Y + 0.62 + (MURETA.h - 0.68) / 2, cz);
      kit.box(AX - x0 - 0.1, 0.06, e + 0.08, kit.slab, cx + 0.05, PASS_Y + MURETA.h - 0.03, cz);
      // (o que caiu ficou do lado de lá, encostado à parede)
      for (const [x, z, w, h, ry] of [[5.82, -20.02, 0.24, 0.16, 0.5], [5.9, -20.3, 0.15, 0.1, -0.7], [5.66, -19.95, 0.1, 0.07, 1.1]]) kit.box(w, h, w * 0.8, kit.stone, x, PASS_Y + h / 2, z, false).rotation.y = ry;
    } else {
      kit.box(AX - MURETA.x0, MURETA.h - 0.06, MURETA.z1 - MURETA.z0, kit.stone, cx, PASS_Y + (MURETA.h - 0.06) / 2, cz);
      kit.box(AX - MURETA.x0 + 0.06, 0.06, MURETA.z1 - MURETA.z0 + 0.08, kit.slab, cx - 0.03, PASS_Y + MURETA.h - 0.03, cz);
    }
    o.boxes.push({ min: V3(x0 - 0.03, PASS_Y, MURETA.z0 - 0.04), max: V3(AX, PASS_Y + MURETA.h, MURETA.z1 + 0.04) });
    o.rects.push([x0 - 0.03, MURETA.z0 - 0.04, AX, MURETA.z1 + 0.04, PASS_Y + MURETA.h, PASS_Y]);
  }

  // ══ AS TRÊS FRASES A GIZ (frias: traço branco falhado, sem sulco nem brilho) ══
  const ZC = (LISO.z0 + LISO.z1) / 2;
  const chalk = LINES.map((l, i) => kit.inscribe({ words: l.words, x: AX - 0.055, y: PASS_Y + l.dy, z: ZC, nx: -1, nz: 0, size: l.size, age: 0.1, seed: 1400 + i, hidden: true, chalk: true }));

  // ══ O ESCRIVÃO ══
  const scribe = makeScribeRig();
  void scribe.ready.then((ok) => ok && adoptLayers(kit.group, scribe.group));
  scribe.group.scale.setScalar(0.92);
  scribe.group.visible = false;
  kit.group.add(scribe.group);
  const HOME = { x: AX - 0.42, z: LISO.z1 - 0.25 };
  const sc = { x: HOME.x, z: HOME.z, yaw: Math.atan2(1, -0.45), alpha: 1 };
  scribe.group.position.set(sc.x, PASS_Y, sc.z);

  // ══ A LAMPARINA DELE (a mesma do escritório: no chão, atrás dele, perto da parede; a luz cai no trecho liso e ele fica de contraluz para quem
  // chega. Quando ele vai embora, leva a lamparina, e a passarela fica no escuro) ══
  const lamp = new THREE.Group();
  const LAMP0 = V3(AX - 0.24, PASS_Y, LISO.z0 + 0.3);
  lamp.position.copy(LAMP0);
  {
    const brass = new THREE.MeshLambertMaterial({ color: 0x8a6a3a });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.12, 8), brass);
    body.position.y = 0.06;
    lamp.add(body);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.08, 6), brass);
    neck.position.y = 0.16;
    lamp.add(neck);
    lamp.traverse((m) => (m.userData.noCollide = true)); // (12 cm no chão, encostada na parede, atrás da mureta: ninguém chega nela)
  }
  const lampFlame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
  lampFlame.scale.set(0.12, 0.14, 1);
  lampFlame.position.y = 0.26;
  lamp.add(lampFlame);
  lamp.visible = false;
  kit.group.add(lamp);
  const lampLight = kit.light(LAMP0.x, LAMP0.y + 0.35, LAMP0.z, 0xffb060, 0);
  const lampW = new THREE.Vector3();

  // ══ O GIZ (o toco que ele tira da manga e deixa na mureta) ══
  const CHALK_AT = V3(MURETA.x0 + 0.3, PASS_Y + MURETA.h + 0.025, MURETA.z1 - 0.1);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 8), new THREE.MeshLambertMaterial({ color: 0xf1ebd9, emissive: 0x8a8474 }));
  stick.rotation.set(0, 0.5, Math.PI / 2);
  stick.position.copy(CHALK_AT);
  stick.visible = false;
  stick.userData.noCollide = true; // (o toco de 14 cm na capa da mureta, que tem a caixa)
  kit.group.add(stick);
  const glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTexture(), fog: false, depthWrite: false }));
  glint.scale.set(0.32, 0.32, 1);
  glint.visible = false;
  kit.group.add(glint);
  const glintLight = kit.light(CHALK_AT.x, CHALK_AT.y + 0.3, CHALK_AT.z, 0xfff0c8, 0);

  // ══ O ESTADO ══
  // 0 espera · 1 pensamento · 2 escreve a 1ª · 3 a 2ª (no PERGUNTA o capuz vira) · 4 a espera · 5 o friso acende · 6 pensamento · 7 deixa o giz
  // · 8 escreve a 3ª · 9 vai embora · 10 fim
  let ph = 0;
  let t = 0; // o tempo da fase
  let gen = 0; // (as falas e os tempos de uma cena pulada não valem mais)
  let frozen = false;
  let said = false;
  let shown = false;
  let upstairs = false;
  const visited = () => {
    const names = new Set((diaryStore.get().rooms ?? []).map((n) => n.replace(/^Sala \d+ · /, ''))); // i18n-ok (o prefixo dos nomes de sala)
    return entries.filter((e) => names.has(e.room));
  };
  let lighting: { list: typeof entries; k: number; next: number; end: number } | null = null;
  const pos = (e: (typeof entries)[number]) => {
    const p = at(e.s);
    return V3(p.x, FY, p.z);
  };
  const headPos = () => V3(sc.x, PASS_Y + 1.62, sc.z);
  const write = (ins: Inscription, tt: number) => {
    const n = ins.panels.length;
    ins.panels.forEach((_, i) => ins.setReveal(i, Math.max(0, Math.min(1, (tt - 0.5 - i * 0.95) / 0.6))));
    return tt > 0.5 + n * 0.95 + 0.3;
  };
  const say = (lines: Parameters<Ctx['say']>[0], then: () => void) => {
    const g = gen;
    ctx.say(lines, { block: true, onEnd: () => g === gen && then() });
  };
  const placeChalk = () => {
    if (ctx.have().chalk) return;
    stick.visible = true;
    glint.visible = true;
    glint.position.set(CHALK_AT.x, CHALK_AT.y + 0.28, CHALK_AT.z);
    glintLight.intensity = 9;
  };
  // o estado final (o fim da cena, pular, ou voltar ao jogo salvo depois dela)
  const finish = (milestone: boolean) => {
    gen++;
    ph = 10;
    for (const c of chalk) c.reveal();
    for (const e of entries) e.ins?.reveal();
    for (const e of visited()) e.on = true;
    scribe.group.visible = false;
    lamp.visible = false;
    lampLight.intensity = 0;
    placeChalk();
    if (frozen) ctx.freeze(false);
    frozen = false;
    if (milestone) ctx.milestone('escrivao');
    ctx.cutscene?.(null);
  };

  const interactable: Interactable = {
    pos: CHALK_AT,
    r: 1.7,
    label: T('Pegar o giz', 'Take the chalk', 'Tomar la tiza'),
    enabled: () => ph === 10 && stick.visible && !ctx.have().chalk,
    use: () => {
      ctx.giveChalk();
      stick.visible = false;
      glint.visible = false;
      glintLight.intensity = 0;
      ctx.say([{ who: 'thought', text: SAY_GIZ }], { block: true, onEnd: () => ctx.dieTalk([{ glyphs: ['voce', 'escrever'], pic: 'escrever' }], { delay: 0.6 }) });
    },
  };

  const update = (dt: number, time: number) => {
    const p = ctx.player.pos;
    const feet = ctx.feetY();
    upstairs = feet > PASS_Y - 2.5;
    // quem volta ao jogo salvo depois da cena (ou pulou) encontra o estado final
    if (ph === 0 && ctx.flag('escrivao')) finish(false);
    if (glint.visible) glint.position.y = CHALK_AT.y + 0.28 + Math.sin(time * 2.2) * 0.04;
    // o friso: as palavras acesas sobem até o ouro (e ficam)
    for (const e of entries) if (e.ins?.panels) for (const pn of e.ins.panels) if (pn.id) pn.fire = Math.max(pn.fire ?? 0, e.on ? Math.min(1, (pn.fire ?? 0) + dt * 2.5) : 0);
    if (ph === 10) return;
    // as palavras do friso aparecem com o jogador lá em cima (do térreo, no capítulo 1, ninguém as lê)
    if (upstairs && entries[0].ins?.hidden) for (const e of entries) e.ins?.reveal();
    // o Escrivão está lá desde que o jogador chega em cima
    if (upstairs && !shown) {
      shown = true;
      scribe.group.visible = true;
      lamp.visible = true;
      o.onShow();
    }
    if (shown) {
      // a lamparina: a chama e a luz (que vai junto quando ele a leva)
      lampFlame.material.map = kit.frame(time * 8);
      lamp.getWorldPosition(lampW);
      kit.group.worldToLocal(lampW);
      lampLight.pos.set(lampW.x, lampW.y + 0.3, lampW.z);
      lampLight.intensity = 13 * sc.alpha * (1 + 0.06 * Math.sin(time * 9.1));
      lampFlame.visible = sc.alpha > 0.15;
    }
    if (shown) animate(dt, time);
    // (o tema dele, docs/som_escrivao.md: na passarela, de quando se chega perto até ele ir para o escuro; com o friso acendendo, quem fala é a Casa)
    if (upstairs && shown && (ph > 0 ? sc.alpha > 0.25 : p.x > o.PASS_X0 - 0.5 && p.z < HOME.z + 11)) ctx.temaEscrivao?.(ph === 4 || ph === 5 || ph === 6 ? 'fundo' : ph > 0 ? 'perto' : 'sala');
    // ── o gatilho: a uns 5 m dele, na passarela ──
    if (ph === 0 && shown && feet > PASS_Y - 0.4 && p.x > o.PASS_X0 - 0.1 && p.z < HOME.z + 5.3 && p.z > MURETA.z1) {
      ph = 1;
      t = 0;
      frozen = true;
      ctx.freeze(true);
      ctx.cutscene?.(() => finish(true));
      ctx.lookAt(headPos(), 1.0);
      say([{ who: 'thought', text: SAY_EU }], () => ((ph = 2), (t = 0), (said = false), ctx.lookAt(V3(AX, PASS_Y + 1.4, ZC), 1.2)));
    }
    t += dt;
    if (ph === 2 || ph === 3 || ph === 8) {
      const li = ph === 2 ? 0 : ph === 3 ? 1 : 2;
      // (a fala dele sai junto com a mão: a caixa escreve enquanto o giz escreve)
      if (!said) {
        said = true;
        let done = false;
        const g = gen;
        ctx.say([{ who: 'escrivao', glyphs: LINES[li].words }], { block: true, onEnd: () => g === gen && (done = true) });
        lineDone = () => done;
      }
      const wrote = write(chalk[li], t);
      if (wrote && lineDone()) {
        chalk[li].reveal();
        said = false;
        t = 0;
        if (ph === 2) ph = 3;
        else if (ph === 3) ph = 4;
        else {
          ph = 9; // vai embora
          gen++;
        }
      }
    } else if (ph === 4 && t > 2.0) {
      // ── a Casa responde: o friso acende, das salas por onde ele passou, cada vez mais depressa, até chegar no Escrivão ──
      ph = 5;
      t = 0;
      const list = visited();
      lighting = { list, k: 0, next: 0.4, end: -1 };
      ctx.dieReact('perk');
      if (list.length) {
        ctx.lookAt(pos(list[0]), 1.1);
        ctx.dieLook(pos(list[0]), 2.5);
      }
    } else if (ph === 5 && lighting) {
      const L = lighting;
      while (L.k < L.list.length && t >= L.next) {
        const e = L.list[L.k];
        e.on = true;
        ctx.glyphLight?.(L.k, L.list.length, pos(e));
        L.k++;
        L.next += Math.max(0.13, 0.85 * Math.pow(0.86, L.k));
        // (a câmera acompanha a luz, em etapas)
        if (L.k % 4 === 0 && L.k < L.list.length) ctx.lookAt(pos(L.list[Math.min(L.list.length - 1, L.k + 1)]), 0.7);
      }
      if (L.k >= L.list.length) {
        if (L.end < 0) {
          L.end = t;
          if (L.list.length) ctx.lookAt(pos(L.list[L.list.length - 1]), 0.6); // (para na última acesa, ao lado do giz dele)
        }
        if (t >= L.end + 1.3) {
          ph = 6;
          t = 0;
          lighting = null;
          ctx.lookAt(headPos(), 1.0);
          say([{ who: 'thought', text: SAY_CASA }], () => ((ph = 7), (t = 0)));
        }
      }
    } else if (ph === 7) {
      // ele tira da manga o toco de giz e o deixa na mureta, de três quartos
      if (t > 2.3 && !stick.visible) placeChalk();
      if (t > 3.2) {
        ph = 8;
        t = 0;
        said = false;
      }
    } else if (ph === 9) {
      if (lamp.parent !== scribe.hand) {
        scribe.hand.attach(lamp); // (pega a lamparina e vai com ela)
        lamp.position.set(0.045, -0.215, 0.04); // (o gargalo dentro dos dedos, a chama por cima deles)
      }
      // ele vai: pela passarela, para o fundo, no escuro, rumo à porta do Arquivo (não some por mágica: o escuro e a distância o levam)
      sc.z -= dt * 0.75;
      if (sc.z < o.ARQ_Z + 0.6) sc.alpha = Math.max(0, sc.alpha - dt * 0.7);
      scribe.setAlpha(sc.alpha);
      if (t > 1.2 && frozen) {
        frozen = false;
        ctx.freeze(false);
      }
      if (sc.alpha <= 0 || t > 7) finish(true);
    }
  };
  let lineDone: () => boolean = () => false;

  // a pose a cada quadro
  const animate = (dt: number, time: number) => {
    const writing = ph === 2 || ph === 3 || ph === 8 || ph === 0;
    // de frente para o friso (3/4 de costas para quem chega); de três quartos para a mureta quando deixa o giz; de costas indo embora
    const want = ph === 9 ? Math.PI : ph === 7 ? Math.atan2(-0.55, 1) : Math.atan2(1, -0.45);
    sc.yaw += Math.atan2(Math.sin(want - sc.yaw), Math.cos(want - sc.yaw)) * Math.min(1, dt * 2.2);
    // o lugar: anda junto da escrita (o pulso no símbolo da vez), sempre atrás da mureta
    if (ph !== 9) {
      const li = ph === 3 ? 1 : ph === 8 ? 2 : 0;
      const ins = chalk[li];
      const n = ins.panels.length;
      const idx = writing && ph !== 0 ? Math.max(0, Math.min(n - 1, Math.floor((t - 0.5) / 0.95))) : 0;
      const gz = ins.panels[idx]?.mesh.position.z ?? ZC;
      const tz = Math.min(MURETA.z0 - 0.22, gz + 0.35);
      sc.z += Math.max(-0.8 * dt, Math.min(0.8 * dt, tz - sc.z));
    }
    scribe.group.position.set(sc.x, PASS_Y, sc.z);
    scribe.group.rotation.y = sc.yaw;
    // o pulso no símbolo da vez, nas coordenadas dele
    let writeAt: [number, number, number] | undefined;
    const paraA = contraPedra(doLado(1, 0, sc.yaw), 'giz'); // (a parede do giz, a leste dele)
    if (writing) {
      const li = ph === 3 ? 1 : ph === 8 ? 2 : 0;
      const ins = chalk[li];
      const n = ins.panels.length;
      const idx = ph === 0 ? Math.floor(time * 0.4) % n : Math.max(0, Math.min(n - 1, Math.floor((t - 0.5) / 0.95)));
      const g = ins.panels[idx]?.mesh.position ?? V3(AX, PASS_Y + LINES[li].dy, ZC);
      const dx = g.x - 0.05 - sc.x;
      const dz = g.z - sc.z;
      const s = Math.sin(sc.yaw);
      const c = Math.cos(sc.yaw);
      writeAt = pulsoDe([(dx * c - dz * s) / 0.92, (g.y - PASS_Y) / 0.92, (dx * s + dz * c) / 0.92], paraA, 'giz');
    }
    // no PERGUNTA, só o capuz se vira para o jogador
    let headYaw = 0;
    if ((ph === 3 && t > 0.5 + 3 * 0.95) || ph === 4) {
      const pp = ctx.player.pos;
      const a = Math.atan2(pp.x - sc.x, pp.z - sc.z);
      headYaw = Math.max(-1.4, Math.min(1.4, Math.atan2(Math.sin(a - sc.yaw), Math.cos(a - sc.yaw))));
    }
    const leaving = ph === 7;
    scribe.animate(dt, time, {
      walk: ph === 9 ? 0.75 : 0,
      lean: leaving ? 0.35 : 0.08,
      headYaw,
      headPitch: writing ? 0.1 : 0.2,
      write: writing && ph !== 0 ? 1 : ph === 0 ? 0.6 : 0,
      writeAt,
      hold: ph === 9 ? 1 : 0,
      holdAt: [-0.27, 1.12, 0.3],
      // (a escrever, o bico na parede; a levar a lamparina, os dedos no gargalo dela)
      maos: { D: writing ? { forma: 'giz', vira: paraA } : ph === 9 ? { forma: 'larga', vira: { dedos: [0.2, 0.05, 1], palma: [1, 0, -0.2], peso: 1 }, leva: { haste: [[0.045, -0.15, 0.04], [0.045, 0.05, 0.04]], raio: 0.016 } } : undefined },
      back: leaving && t < 1.2 ? 1 : 0,
      reach: leaving && t >= 1.2 && t < 2.8 ? 1 : 0,
      open: leaving && t > 2.2 && t < 2.8 ? 1 : 0,
    });
  };

  return {
    interactable,
    update,
    hidden: () => ph === 10,
    state: () => ({ ph, t: +t.toFixed(2), shown, lit: entries.filter((e) => e.on).length, chalk: stick.visible, scribe: [+sc.x.toFixed(2), +sc.z.toFixed(2)] }),
  };
}

// os sulcos gastos do trecho escuro do friso: riscos tortos e lascas, sem forma de símbolo (nada de pontos em grade nem moldura)
let wornT: THREE.CanvasTexture | null = null;
function wornTexture() {
  if (wornT) return wornT;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 32;
  const g = c.getContext('2d')!;
  let st = 977;
  const r = () => ((st = (st * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 70; i++) {
    let x = r() * 128;
    let y = 6 + r() * 20;
    const n = 3 + Math.floor(r() * 6);
    g.fillStyle = r() < 0.75 ? 'rgba(18,16,24,0.85)' : 'rgba(150,140,128,0.5)';
    for (let k = 0; k < n; k++) {
      g.fillRect(Math.floor(x), Math.floor(y), 1, 1);
      x += r() < 0.5 ? 1 : 0.4;
      y += r() < 0.5 ? (r() < 0.5 ? -1 : 1) : 0;
    }
  }
  wornT = new THREE.CanvasTexture(c);
  wornT.magFilter = wornT.minFilter = THREE.NearestFilter;
  wornT.wrapS = THREE.RepeatWrapping;
  wornT.colorSpace = THREE.SRGBColorSpace;
  return wornT;
}
