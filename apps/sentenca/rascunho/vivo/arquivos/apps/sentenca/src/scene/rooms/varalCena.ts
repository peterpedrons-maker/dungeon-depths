// A CENA DE «ROUPA NO VARAL» (cap. 6, s8, chave «Lá no Fundo»; docs/cap6/textos.md §10, aprovada pelo Pedro): o Contador na lâmina dele, e ela no fundo, no chão, escrevendo.
// Dois roteiros que não esperam um pelo outro. O DO CONTADOR: a frase (a cabeça vira palavra, e cada uma fica a giz na lâmina), a conta (cinco dedos, o peito, a mão que se
// fecha) e o gesto (aponta para o vão, até o jogador olhar). O DELA: escreve a mesma fileira sem parar; com o jogador a 3 m, para, e a conversa a giz é a do Sofá: a leitura é
// `../varalRegra.js` (a de sofaRegra.js, com duas respostas novas); quando ele se afasta, uma vez no jogo, a mão começa uma curva e ela se fecha num ponto.
// O jogador NUNCA perde o controle: sem faixas, sem câmera, sem trava, sem balão. Sem música.
// Marcos: `conta6frase`, `conta6dedos`, `conta6` (apontou e ele olhou) · `varal6` (ela parou para ele), `varal6ponto`, `varal6fim` (foram-se) · e um por pensamento.
//
// Cada roteiro é um gerador: cada `yield` é um quadro, e devolve o tempo que passou (0 com o caderno aberto: tudo espera).
import * as THREE from 'three';
import { makeScribeRig, SENTA_Y } from '../scribeRig';
import { COTOVELO_FORA, doLado, espelho, naPedra as maoNaPedra, VIRA } from '../scribeMao';
import { blobShadowTexture } from '../textures';
import { adoptLayers } from '../models';
import { entende6 } from '../varalRegra';
import { lerPontos } from '../gizPontos';
import { CASA_F, CASA_S, type CasaPontos } from './c4casaPontos';
import { gizDeLonge } from './c6som';
import { makeContadorConta } from './contador';
import { diary } from '../../story/diary';
import { WORDS } from '../../story/lexicon';
import { C6_VARAL } from '../../story/c6textos';
import { ui } from '../../story/ui';
import type { Text } from '../../i18n';
import type { Gesto, ScribePose } from '../scribe';
import type { Inscription } from '../inscription';
import type { Kit } from '../kit';
import type { Flag } from '../../story/progress';
import type { Box, Ctx, Rect } from '../types';

export interface VaralLugar {
  sala: string; // (a chave, para a seção Conversas do caderno)
  contador: { x: number; z: number; esc: number; frase: number[] }; // na face do norte da lâmina dele (z); `frase` = [x, y] do meio do que fica escrito
  ela: { x: number; z: number; face: number }; // onde ela senta (no chão), e o z da face da lâmina dela (que olha para o norte)
  fileiras: { x: number[]; ys: number[]; letra: number };
  resposta: { x: number; y: number; letra: number };
  ponto: number[]; // [x, y]
  casas: CasaPontos[];
  corpo: Box; // a caixa dela (some quando ela se vai)
  livre(ax: number, az: number, bx: number, bz: number): boolean; // vê-se de a até b, pelas lâminas que são agora
}
const ESC = 0.92;
const RISCO = 1.05; // (s por símbolo que ela escreve: o do Sofá)
const LEX = WORDS as unknown as { id: string; g?: { F?: string; s?: number; p: number[]; ring?: number[]; l?: [number, number][] }; c?: string[] }[];
const LONGE = 1e4;
const suave = (u: number) => {
  const k = Math.max(0, Math.min(1, u));
  return k * k * (3 - 2 * k);
};
type Passo = Generator<void, void, number>;
function* dura(s: number, cada?: (u: number) => void): Passo {
  let t = 0;
  while (t < s) {
    t += yield;
    cada?.(Math.min(1, t / s));
  }
}
const solta = <T extends THREE.Object3D>(o: T): T => {
  o.userData.noCollide = o.userData.noPlan = true;
  return o;
};

export function cenaVaral(kit: Kit, ctx: Ctx, C: VaralLugar) {
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const { ela: E, contador: K } = C;

  // ══ OS PENSAMENTOS ══ um de cada vez, uma vez no jogo, sem travar
  let fila: { texto: Text; marco: Flag; t: number }[] = [];
  let pensa = false;
  const pensamento = (texto: Text, marco: Flag, em: number) => {
    if (!ctx.flag(marco) && !fila.some((q) => q.marco === marco)) fila.push({ texto, marco, t: em });
  };
  const som = (chave: string, at: THREE.Vector3, vol = 1) => {
    if (ctx.here()) ctx.sfx('lugar4', chave, at, vol);
  };
  const cos = (p: THREE.Vector3) => {
    const { o, d } = ctx.aim();
    return p.clone().sub(o).normalize().dot(d);
  };
  const dista = (x: number, z: number) => Math.hypot(ctx.player.pos.x - x, ctx.player.pos.z - z);
  const some = (ins: Inscription) => {
    ins.panels.forEach((_, i) => ins.setReveal(i, 0));
    ins.hidden = true;
  };
  const poe = (words: string[], x: number, y: number, z: number, size: number, seed: number) => kit.inscribe({ words, x, y, z, nx: 0, nz: -1, size, age: 0.1, seed, hidden: true, chalk: true, longe: 3.4 });

  // ══════════════════════════ O CONTADOR ══════════════════════════
  const giz = makeContadorConta({ origin: V(K.x, 0, K.z), u: V(-1, 0, 0), n: V(0, 0, -1), esc: K.esc, tooth: () => 1 });
  solta(giz.mesh);
  kit.group.add(giz.mesh);
  const CABECA = V(K.x, 1.62 * K.esc, K.z - 0.02);
  const PEITO = V(K.x - 0.1 * K.esc, 1.18 * K.esc, K.z - 0.02);
  const MAO = V(K.x - 0.62 * K.esc, 1.86 * K.esc, K.z - 0.02);
  // as palavras na cabeça dele (a de ESCRIVÃO são dois glifos, um depois do outro), e a frase que fica
  const simb = C6_VARAL.cabeca.flatMap((w) => (w === 'escrivao' ? ['escrever', 'agente'] : [w]));
  const naCabeca = simb.map((w, i) => poe([w], CABECA.x, CABECA.y, CABECA.z, 0.36, 8800 + i));
  const LETRA = 0.27;
  const x0 = K.frase[0] + ((simb.length - 1) * LETRA * 1.25) / 2;
  const naPedra = simb.map((w, i) => poe([w], x0 - i * LETRA * 1.25, K.frase[1], CABECA.z, LETRA, 8810 + i));
  // os cinco dedos: riscos curtos em leque, na mão erguida (e no peito, no cinco)
  const DEDO = new THREE.MeshLambertMaterial({ color: 0xc8c5b5, emissive: 0x8a897f });
  const mao = solta(new THREE.Group());
  const dedos = Array.from({ length: 5 }, (_, i) => {
    const d = new THREE.Mesh(new THREE.PlaneGeometry(0.036, i === 0 ? 0.13 : 0.18).translate(0, 0.17, 0).rotateY(Math.PI), DEDO);
    d.rotation.z = (i - 2) * 0.36;
    d.visible = false;
    mao.add(d);
    return d;
  });
  kit.group.add(mao);
  let rel = 0; // o relógio dele (só anda com a cena andando)
  let sujo = true;
  let doConta: Passo | null = null;
  let aponta = false; // o braço está no vão
  let olhouT = 0;
  let viuT = 0;
  let foraT = 0;
  const bate = (k: 'ponto' | 'anel' | 'po', p = CABECA) => {
    if (ctx.here()) ctx.sfx('ecoFala', k, p, 0.4 + 0.6 * Math.max(0, 1 - dista(K.x, K.z) / 16));
  };
  // (o que ele mexe em si, a giz: docs/cap6/som.md)
  const mexe = (k: string, p = MAO) => som(k, p, 0.4 + 0.6 * Math.max(0, 1 - dista(K.x, K.z) / 16));
  const pertoDele = () => ctx.here() && dista(K.x, K.z) < 6 && cos(CABECA) > 0.8 && C.livre(ctx.player.pos.x, ctx.player.pos.z, K.x, K.z - 0.3);
  // (entre um pedaço e outro: quem se afastou, ou não o vê há 3 s, encontra-o parado; de volta, segue daqui)
  function* esperaPerto(): Passo {
    if (dista(K.x, K.z) <= 10 && foraT < 3 && ctx.here()) return;
    viuT = 0;
    while (viuT < 0.5) yield;
  }
  const escreveu = () => {
    for (const ins of naPedra) {
      ins.hidden = false;
      ins.reveal();
    }
  };
  function* roteiroDele(): Passo {
    giz.gesto('olhaD', rel, 'ja');
    if (!ctx.flag('conta6')) giz.numero(ctx.flag('conta6dedos') ? C6_VARAL.aponta.map((n) => +n.slice(1)) : [0], rel);
    if (ctx.flag('conta6frase')) escreveu();
    if (!ctx.flag('conta6')) while (viuT < 0.5) yield;
    if (!ctx.flag('conta6frase')) {
      // 1 e 2 · vira a cabeça; os pontos se soltam e caem
      giz.gesto('calmo', rel);
      yield* dura(0.8);
      giz.desaba(rel);
      bate('po');
      yield* dura(1.2);
      // 3 · a cabeça vira palavra, e cada uma fica na pedra
      for (let i = 0; i < simb.length; i++) {
        const [a, b] = [naCabeca[i], naPedra[i]];
        a.hidden = false;
        let q = -1;
        yield* dura(0.7, (u) => {
          a.setReveal(0, u);
          const n = Math.floor(u * 4);
          if (n !== q) (q = n), bate('ponto');
        });
        a.reveal();
        yield* dura(0.2);
        b.hidden = false;
        mexe('c6traco', b.center);
        yield* dura(0.3, (u) => {
          b.setReveal(0, u);
          a.setReveal(0, 1 - u);
        });
        some(a);
        b.reveal();
      }
      ctx.milestone('conta6frase');
      diary.hearTalk(C6_VARAL.cabeca, C.sala);
      // 4 · a cabeça vazia; espera
      pensamento(C6_VARAL.numero, 'conta6numero', 0.6);
      yield* dura(2.6);
      yield* esperaPerto();
    }
    if (!ctx.flag('conta6dedos')) {
      // 5 · os dedos
      giz.gesto('aponta2', rel);
      mao.position.copy(MAO);
      mao.rotation.z = 0;
      for (let i = 0; i < 5; i++) {
        dedos[i].visible = true;
        giz.numero([+C6_VARAL.dedos[i].slice(1)], rel, true);
        mexe('c6dedo');
        yield* dura(0.8);
      }
      // 6 · a mão aberta no próprio peito
      giz.gesto('toca', rel);
      mexe('c6peito', PEITO);
      yield* dura(0.5, (u) => mao.position.lerpVectors(MAO, PEITO, suave(u)));
      mao.rotation.z = 0.9;
      yield* dura(1.7);
      // 7 · acabaram os dedos: fecha-a
      giz.gesto('peito', rel);
      mexe('c6maoFecha', PEITO);
      yield* dura(0.5, (u) => dedos.forEach((d, i) => (d.visible = u < (i + 1) / 6)));
      giz.numero(C6_VARAL.aponta.map((n) => +n.slice(1)), rel, true);
      bate('anel');
      yield* dura(1.3);
      ctx.milestone('conta6dedos');
      yield* esperaPerto();
    }
    // 8 a 10 · aponta para o vão; sem que olhem, baixa o braço, e volta a apontar quando o jogador voltar
    while (!ctx.flag('conta6')) {
      giz.gesto('aponta1', rel);
      aponta = true;
      mexe('c6braco');
      yield* dura(1.2);
      let t = 0;
      while (t < 8 && !ctx.flag('conta6')) t += yield;
      if (ctx.flag('conta6')) yield* dura(1.4);
      giz.gesto('olhaD', rel);
      mexe('c6baixa');
      aponta = false;
      if (ctx.flag('conta6')) break;
      while (dista(K.x, K.z) < 6.5 && foraT < 3) yield; // (só quem se afasta, ou lhe vira as costas, e volta o vê apontar outra vez)
      viuT = 0;
      while (viuT < 0.5) yield;
    }
    giz.gesto('olhaD', rel);
    giz.numero(C6_VARAL.aponta.map((n) => +n.slice(1)), rel);
    for (;;) yield;
  }

  // ══════════════════════════ ELA ══════════════════════════
  const scribe = makeScribeRig({ colo: true });
  void scribe.ready.then((ok) => ok && adoptLayers(kit.group, scribe.group));
  scribe.group.scale.setScalar(ESC);
  scribe.setKey?.(true);
  kit.group.add(scribe.group);
  const Z = E.face - 0.045;
  // as fileiras: `eu escrever`, uma embaixo da outra, até o chão. As de antes já lá estão; a mão refaz, uma a uma, a que o tempo gastou
  const LF = C.fileiras;
  const linhas = LF.x.flatMap((x, a) => LF.ys.map((y, b) => poe(C6_VARAL.escreve, x, y, Z, LF.letra, 8830 + a * 10 + b)));
  for (const l of linhas) {
    l.hidden = false;
    l.reveal();
  }
  let vez = linhas.length - 1;
  const R = C.resposta;
  const resp = { desvia: poe(C6_VARAL.desvia, R.x, R.y, Z, R.letra, 8851), esquece: poe(C6_VARAL.esquece, R.x, R.y, Z, R.letra, 8852), devolve: poe(C6_VARAL.devolve, R.x, R.y, Z, R.letra, 8853) };
  type Resp = keyof typeof resp;
  const branco = (m: THREE.MeshLambertMaterial) => (m.color.setRGB(0.62, 0.66, 0.74), m.emissive.set(0x7c8694)); // (o giz dela, o do Sofá: branco e sem brilho)
  for (const ins of [...linhas, ...Object.values(resp)]) ins.panels.forEach((p) => branco(p.mat));

  // O PONTO: o começo de um «c», que não abre: dá a volta e se fecha
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const g2 = cv.getContext('2d')!;
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  const PW = 0.3;
  const pinta = solta(new THREE.Mesh(new THREE.PlaneGeometry(PW, PW).rotateY(Math.PI), new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.35, emissiveMap: tex, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })));
  branco(pinta.material);
  pinta.position.set(C.ponto[0], C.ponto[1], Z);
  pinta.visible = false;
  kit.group.add(pinta);
  // (u de 0 a 1 = a curva; daí a 2 = o ponto calcado). Devolve onde está a mão
  const curva = (u: number) => {
    g2.clearRect(0, 0, 64, 64);
    g2.strokeStyle = g2.fillStyle = '#eceef4';
    g2.lineWidth = 5;
    g2.lineCap = 'round';
    g2.beginPath();
    let p: [number, number] = [0, 0];
    const n = Math.max(2, Math.round(60 * Math.min(1, u)));
    for (let i = 0; i <= n; i++) {
      const k = i / 60;
      const a = -0.7 - k * 9.6; // (volta e meia, para dentro)
      const r = k < 0.45 ? 17 : 17 * (1 - (k - 0.45) / 0.55);
      p = [32 + Math.cos(a) * r, 32 + Math.sin(a) * r];
      if (i) g2.lineTo(...p);
      else g2.moveTo(...p);
    }
    g2.stroke();
    if (u > 1) {
      g2.beginPath();
      g2.arc(32, 32, 4 + 8 * (u - 1), 0, 7);
      g2.fill();
      p = [32, 32];
    }
    tex.needsUpdate = true;
    pinta.visible = u > 0;
    return V(pinta.position.x - ((p[0] - 32) / 64) * PW, pinta.position.y - ((p[1] - 32) / 64) * PW, Z);
  };

  // o pó no chão, onde a barra do manto acaba; e a sombra
  const poTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 96;
    const g = c.getContext('2d')!;
    let s = 9377;
    const ac = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
    for (let i = 0; i < 900; i++) {
      const [a, r] = [ac() * 6.283, Math.sqrt(ac()) * 46];
      if (ac() < r / 60) continue;
      g.fillStyle = ac() < 0.5 ? '#d6d6de' : '#a8a8b8';
      g.fillRect(Math.floor(48 + Math.cos(a) * r), Math.floor(48 + Math.sin(a) * r), ac() < 0.2 ? 2 : 1, 1);
    }
    const t = new THREE.CanvasTexture(c);
    t.magFilter = t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const po = solta(new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.5).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: poTex, transparent: true, alphaTest: 0.3, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })));
  po.position.set(E.x, 0.008, E.z - 0.1);
  const pesa = solta(new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobShadowTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 })));
  pesa.renderOrder = 3;
  pesa.position.set(E.x, 0.012, E.z - 0.1);
  const toco = solta(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.05, 6), new THREE.MeshLambertMaterial({ color: 0xf1ebd9, emissive: 0x5a564c })));
  toco.rotation.set(0, 0.4, Math.PI / 2);
  toco.visible = false;
  toco.position.set(E.x + 0.55, 0.02, E.z - 0.35);
  kit.group.add(po, pesa, toco);

  // as casas: o aro acende fraco onde se lê um símbolo (como no Sofá)
  const aros = C.casas.map((c) => {
    const f = CASA_F + 0.03;
    const forma = new THREE.Shape([new THREE.Vector2(-f, -f), new THREE.Vector2(f, -f), new THREE.Vector2(f, f), new THREE.Vector2(-f, f)]);
    const d = f - 0.025;
    forma.holes.push(new THREE.Path([new THREE.Vector2(-d, -d), new THREE.Vector2(-d, d), new THREE.Vector2(d, d), new THREE.Vector2(d, -d)]));
    const mat = new THREE.MeshBasicMaterial({ color: 0xe8e6de, transparent: true, opacity: 0, depthWrite: false });
    const m = solta(new THREE.Mesh(new THREE.ShapeGeometry(forma), mat));
    m.position.copy(c.c).addScaledVector(c.n, 0.03);
    m.rotation.y = Math.atan2(c.n.x, c.n.z);
    kit.group.add(m);
    return mat;
  });
  let rev = -1;
  let chave = '';
  let lidas: (string | null)[] = C.casas.map(() => null);
  let pend = false;
  let mudouT = 0;
  let perto0 = 99;
  const leFila = () => {
    const pts = C.casas.map((c) =>
      ctx.chalk
        .dotsOn(c.mesh)
        .filter((d) => d.nx * c.n.x + d.nz * c.n.z > 0.7)
        .map((d) => [(d.x - c.c.x) * c.r.x + (d.z - c.c.z) * c.r.z, d.y - c.c.y] as [number, number]),
    );
    const k = pts.map((q) => `${q.length}:${q.length ? q[q.length - 1][0].toFixed(3) : ''}`).join('|');
    if (k === chave) return false;
    chave = k;
    lidas = pts.map((q) => (q.length ? (lerPontos(q, CASA_S, CASA_F, LEX, true).id ?? '') : null));
    return true;
  };

  let dela: Passo | null = null;
  let parou = false; // parou para o jogador, e espera
  let ocupada = false;
  let naParede: Resp | null = null;
  let olho: THREE.Vector3 | null = null; // para onde vai o capuz (null = o jogador)
  let mw: THREE.Vector3 | null = null; // onde a mão toca (null = no colo)
  let escrevendo = false; // (a mão na pedra escreve; senão, pousa nela ou passa a manga)
  let ritmo = 4;
  let naPedraJa = false;
  let risca = 0;
  let relogio = 0;
  const cabeca = () => {
    const p = V(0, 0, 0);
    return kit.group.worldToLocal(scribe.head.getWorldPosition(p));
  };
  const naCasa = (i: number) => V(C.casas[i].c.x, C.casas[i].c.y, Z);
  const distEla = () => dista(E.x, E.z);
  // (à conversa conta a fila inteira, e não só ela: as casas da ponta ficam longe dela)
  const longeDaFila = () => Math.min(distEla(), Math.hypot(ctx.player.pos.z - E.face, Math.max(0, C.casas[C.casas.length - 1].c.x - ctx.player.pos.x, ctx.player.pos.x - C.casas[0].c.x)));
  const chegou = () => ctx.here() && distEla() < 3 && !ui.diaryOpen();

  const risco = gizDeLonge(ctx, (x, z) => C.livre(x, z, E.x, E.z - 0.4)); // (o giz dela: de perto, o do Sofá; de longe, pela sala)
  function* escreve(ins: Inscription, i: number, n: number, para?: () => boolean): Passo {
    const m = ins.panels[i].mesh;
    const larg = (m.geometry as THREE.PlaneGeometry).parameters.width;
    let k = -1;
    let t = 0;
    risca = 1;
    escrevendo = true;
    while (t < n * RISCO) {
      if (para?.()) break;
      t += yield;
      const v = Math.min(1, t / (n * RISCO));
      ins.setReveal(i, v);
      mw = V(m.position.x + larg / 2 - larg * v, m.position.y + 0.03 * Math.sin(relogio * 9), Z);
      const q = Math.floor(v * n * 3);
      if (q !== k) (k = q), risco(mw);
    }
    risca = 0;
  }
  function* manga(ins: Inscription, s = 0.8): Passo {
    som('c5manga', V(R.x, R.y, Z));
    escrevendo = false;
    yield* dura(s, (u) => {
      mw = V(R.x + 0.45 - 0.9 * u, R.y, Z);
      ins.panels.forEach((_, i) => ins.setReveal(i, u > (i + 0.6) / ins.panels.length ? 0 : 1));
    });
    some(ins);
  }
  function* responde(r: Resp): Passo {
    olho = V(R.x, R.y, Z);
    if (naParede === r) return void (yield* dura(1.6)); // (a mesma resposta já está ali)
    if (naParede) yield* manga(resp[naParede]);
    naParede = null;
    const ins = resp[r];
    ins.hidden = false;
    const n = ins.panels.map((p) => Math.max(1, Math.round((p.mesh.geometry as THREE.PlaneGeometry).parameters.width / (R.letra * 1.2))));
    for (let i = 0; i < ins.panels.length; i++) yield* escreve(ins, i, n[i]);
    ins.reveal();
    naParede = r;
    mw = null;
    diary.hearTalk(C6_VARAL[r], C.sala);
    yield* dura(0.4);
  }
  // ELA LÊ (os tempos e os gestos do Sofá; docs/cap5/textos.md §13.3 e docs/cap6/textos.md §10.3)
  function* leitura(): Passo {
    ocupada = true;
    pend = false;
    const { faz, ate } = entende6(lidas, LEX);
    const minha = chave;
    const cheias = lidas.map((id, i) => (id === null ? -1 : i)).filter((i) => i >= 0);
    toco.visible = false;
    if (faz === 'letras') {
      const c = naCasa(cheias[0]);
      olho = c;
      yield* dura(6.1);
      som('c5maoNoGiz', c, 1);
      mw = V(R.x + 0.35, R.y + 0.2, Z);
      yield* dura(2.1);
      mw = null;
    } else {
      for (const i of cheias) {
        if (chave !== minha) break;
        olho = naCasa(i);
        if (faz === 'torta' && i === ate) {
          yield* dura(2.2);
          break;
        }
        som('c5murmura', cabeca(), 1);
        yield* dura(0.45);
      }
      if (chave === minha && faz !== 'torta') {
        if (faz === 'desvia') {
          yield* dura(0.9);
          yield* responde('desvia');
        } else if (faz === 'esquece') {
          yield* dura(0.6); // (desta vez, não hesita)
          yield* responde('esquece');
        } else if (faz === 'devolve') {
          yield* dura(2.4);
          yield* responde('devolve');
        } else if (faz === 'nome') {
          yield* dura(0.6);
          olho = V(R.x, R.y, Z);
          mw = V(R.x + 0.4, R.y, Z - 0.05);
          som('c6pano', mw, 0.7);
          yield* dura(0.9);
          yield* dura(2.5);
          mw = null;
          som('c6pano', V(E.x, 0.9, E.z), 0.8);
          yield* dura(1);
        } else if (faz === 'apaga') {
          yield* dura(1.2);
          if (naParede) yield* manga(resp[naParede]);
          naParede = null;
          for (const i of cheias) {
            olho = naCasa(i);
            som('c5manga', naCasa(i), 0.9);
            yield* dura(0.75, (u) => (mw = V(C.casas[i].c.x + 0.3 - 0.6 * u, C.casas[i].c.y, Z)));
            ctx.chalk.clear(C.casas[i].mesh);
          }
          leFila();
          pend = false;
          mw = null;
        } else if (faz === 'fica') {
          yield* dura(1);
          toco.visible = true;
          som('c5gizPousa', toco.position, 1);
          olho = naCasa(Math.floor((cheias[0] + cheias[cheias.length - 1]) / 2));
          yield* dura(6);
        } else {
          olho = null;
          yield* dura(1.5);
        }
      }
    }
    if (chave !== minha && faz !== 'apaga') pend = true;
    if (faz !== 'fica' && faz !== 'torta') olho = null;
    ocupada = false;
  }
  // 11 a 15 · a mão começa a palavra, e ela já é só um ponto
  function* oPonto(): Passo {
    ocupada = true;
    toco.visible = false;
    const p = V(C.ponto[0], C.ponto[1], Z);
    olho = p;
    som('c6pano', p, 0.8);
    escrevendo = true;
    yield* dura(0.8, () => (mw = V(p.x - 0.08, p.y + 0.08, Z - 0.03)));
    som('c5gizCurva', p, 1);
    risca = 0.4;
    yield* dura(1.6, (u) => (mw = curva(u)));
    risca = 0;
    som('c6gizCalca', p, 1);
    yield* dura(1.4, (u) => (mw = curva(1 + Math.min(1, u * 2))));
    mw = V(p.x + 0.1, p.y - 0.12, Z - 0.04);
    ctx.milestone('varal6ponto');
    som('c6capuz', cabeca(), 1);
    yield* dura(2.0);
    mw = null;
    ocupada = false;
  }
  function* roteiroDela(): Passo {
    if (ctx.flag('varal6ponto')) curva(2);
    for (;;) {
      // as fileiras. Com o jogador a 3 m, a mão para onde estiver
      parou = false;
      while (!chegou()) {
        const l = linhas[vez];
        olho = V(l.center.x, l.center.y, Z);
        if (l.panels.length) yield* dura(0.5, (u) => l.panels.forEach((_, i) => l.setReveal(i, Math.min(1, 1 - u)))); // (o giz gasto se desfaz sob a mão que chega)
        for (let i = 0; i < l.panels.length && !chegou(); i++) yield* escreve(l, i, 1, chegou);
        if (chegou()) break;
        l.reveal();
        vez = (vez + 1) % linhas.length;
        yield* dura(0.35);
      }
      // a mão para no meio de um símbolo; o capuz sobe para ele; as mãos descem ao colo. Não apaga, não chega para o lado
      yield* dura(0.5);
      mw = null;
      olho = null;
      som('c6pano', V(E.x, 0.9, E.z), 1);
      yield* dura(1.1);
      const meio = V((C.casas[0].c.x + C.casas[5].c.x) / 2, C.casas[0].c.y, Z);
      olho = meio;
      yield* dura(1.3);
      olho = null;
      parou = true;
      ctx.milestone('varal6');
      while (longeDaFila() <= 4.5 && ctx.here()) {
        yield;
        const recuo = Math.abs(ctx.player.pos.z - E.face) - perto0;
        if (pend && mudouT > 1.2 && (mudouT > 5 || recuo > 0.45 || cos(cabeca()) > 0.94)) yield* leitura();
      }
      if (!ctx.flag('varal6ponto') && ctx.here()) yield* oPonto();
      toco.visible = false;
    }
  }

  // ══════════════════════════ O LAÇO ══════════════════════════
  let presente = false;
  let foi = false;
  let pontoT = 0;
  let olhaD = 0;
  const caixa0 = { min: C.corpo.min.clone(), max: C.corpo.max.clone() };
  const mostra = (on: boolean) => {
    scribe.group.visible = pesa.visible = giz.mesh.visible = mao.visible = on;
    C.corpo.min.copy(caixa0.min).setY(on ? caixa0.min.y : LONGE);
    C.corpo.max.copy(caixa0.max).setY(on ? caixa0.max.y : LONGE + 1);
  };
  const acaba = () => {
    foi = true;
    presente = false;
    doConta = dela = null;
    mostra(false);
    toco.visible = false;
    escreveu();
    for (const l of linhas) l.reveal();
    curva(2);
  };
  const comeca = () => {
    presente = true;
    mostra(true);
    doConta = roteiroDele();
    doConta.next();
    dela = roteiroDela();
    dela.next();
  };
  const pose: ScribePose = { colo: { coxa: 0.42, abre: 0.62, pes: [0.2, 0.5], largo: [0.42, 0.5, 0.46], barra: 0, recosta: 0 } };
  const H = V(-0.17, 1.12, 0.4);
  const HA = V(0, 0, 0);
  const tmp = V(0, 0, 0);
  let yaw = 0;

  const update = (dt: number, time: number) => {
    if (!presente && !foi) {
      if (ctx.flag('varal6fim')) acaba();
      else comeca();
    }
    const para = ui.diaryOpen() || (ctx.paused() && !pensa) || ctx.dark() > 0.4;
    const passa = para ? 0 : dt;
    relogio += passa;

    if (ctx.chalk.revision !== rev) {
      rev = ctx.chalk.revision;
      if (leFila()) {
        pend = lidas.some((q) => q !== null);
        mudouT = 0;
        perto0 = Math.abs(ctx.player.pos.z - E.face);
      }
    }
    mudouT += passa;
    aros.forEach((m, i) => (m.opacity += ((lidas[i] ? 0.3 : 0) - m.opacity) * Math.min(1, dt * 7)));

    if (!para && !pensa && ctx.here() && fila.length) {
      fila[0].t -= passa;
      if (fila[0].t <= 0) {
        const q = fila[0];
        fila = fila.slice(1);
        pensa = true;
        ctx.milestone(q.marco);
        ctx.say([{ who: 'thought', text: q.texto }], { block: false, onEnd: () => (pensa = false) });
      }
    }
    // o nº 3: com o ponto pronto, no meio da tela, a menos de 7 m
    if (ctx.flag('varal6ponto') && !ctx.flag('varal6soponto') && !ocupada) {
      const q = pinta.position;
      const ve = ctx.here() && !para && cos(q) > 0.965 && ctx.player.pos.distanceTo(q) < 7 && C.livre(ctx.player.pos.x, ctx.player.pos.z, q.x, q.z - 0.2);
      pontoT = ve ? pontoT + passa : 0;
      if (pontoT > 0.8) pensamento(ctx.flag('sofa5faltou') ? C6_VARAL.ponto : C6_VARAL.soPonto, 'varal6soponto', 0);
    }
    if (!presente) return;
    // viu tudo e saiu: os dois se vão com ele fora da sala (quem passou direto: a s13 põe `varal6fim` quando ele entra nela)
    if (!ctx.here() && (ctx.flag('varal6fim') || (ctx.flag('conta6') && ctx.flag('varal6ponto')))) {
      ctx.milestone('varal6fim');
      return acaba();
    }
    if (!ctx.here()) foraT = 9;
    else foraT = cos(CABECA) > 0.6 ? 0 : foraT + passa;
    viuT = !para && pertoDele() ? viuT + passa : 0;
    // olhou para onde ele aponta: ela na tela, pelo vão, 0,6 s seguidos
    if (!ctx.flag('conta6') && aponta) {
      const c = cabeca();
      const ve = ctx.here() && !para && cos(c) > 0.9 && C.livre(ctx.player.pos.x, ctx.player.pos.z, E.x, E.z - 0.4);
      olhouT = ve ? olhouT + passa : 0;
      if (olhouT > 0.6) {
        ctx.milestone('conta6');
        pensamento(C6_VARAL.fundo, 'varal6fundo', 0.6);
      }
    }
    if (passa > 0) {
      rel += passa;
      doConta?.next(passa);
      dela?.next(passa);
    }
    if (ctx.here() && (giz.vivo(rel) || sujo)) giz.paint(rel);
    sujo = giz.vivo(rel);

    if (ctx.here()) {
      ctx.calaDado(3);
      // o dado: o fundo, junto com o braço; ela, à vista e a menos de 9 m; ele, a cabeça
      if ((olhaD -= dt) < 0) {
        olhaD = 1.2;
        const c = cabeca();
        const ve = C.livre(ctx.player.pos.x, ctx.player.pos.z, E.x, E.z - 0.4);
        if (aponta) ctx.dieLook(c, 1.8);
        else if (ve && distEla() < 9) ctx.dieLook(c, 1.8);
        else if (dista(K.x, K.z) < 9) ctx.dieLook(CABECA, 1.8);
      }
      if (parou && distEla() < 3 && !recuou) ctx.dieReact('recua');
      recuou = parou && distEla() < 3.4;
    }

    // ══ O CORPO ══ no chão, de costas para a pedra, a três quartos; o tronco se vira para o que a mão faz
    const quer = mw || !parou ? 1 : 0;
    yaw += (quer - yaw) * (1 - Math.exp(-passa * 2.6));
    scribe.group.position.set(E.x, 0.16 - SENTA_Y * ESC, E.z);
    scribe.group.rotation.y = Math.PI - 0.7; // (de frente para o norte, virada para a fila, que lhe fica à direita do corpo)
    pose.peito = 0.95 * yaw;
    pose.walk = 0;
    pose.sit = 1;
    pose.banco = [0.05, 0.3];
    const local = (p: THREE.Vector3) => scribe.group.worldToLocal(kit.group.localToWorld(tmp.copy(p)));
    const o = local(olho ?? ctx.player.pos);
    pose.headYaw = Math.max(-1.35, Math.min(1.35, Math.atan2(o.x, o.z)));
    pose.headPitch = Math.max(-0.35, Math.min(0.6, (1.62 - o.y) / Math.max(0.7, Math.hypot(o.x, o.z))));
    pose.lean = 0;
    pose.hold = pose.rest = 1;
    pose.restAt = [0.2, 1.02, 0.36];
    // (é o bico do giz, ou a palma, que chega à pedra: não o pulso. No colo, as duas pousadas nos joelhos)
    let D: Gesto = { forma: 'pousada', vira: VIRA.joelho };
    if (mw) {
      const m = local(mw);
      const c = maoNaPedra([m.x, m.y, m.z], doLado(0, 1, scribe.group.rotation.y), escrevendo ? 'giz' : 'palma');
      HA.set(...c.pulso);
      D = c.D;
    } else {
      escrevendo = false;
      HA.set(-0.18, 1.02, 0.36);
    }
    if (!!mw !== naPedraJa) (naPedraJa = !!mw), (ritmo = 2); // (parte devagar)
    ritmo += ((mw ? 8 : 4) - ritmo) * (1 - Math.exp(-dt * 5));
    H.lerp(HA, Math.min(1 - Math.exp(-dt * ritmo), (2 * dt) / Math.max(1e-6, H.distanceTo(HA)))); // (nunca a mais de 2 m/s: é um braço)
    pose.holdAt = [H.x, H.y + (risca ? 0.012 * Math.sin(relogio * 21) * risca : 0), H.z];
    pose.cotovelo = COTOVELO_FORA;
    pose.giz = D.forma === 'giz';
    pose.maos = { D, E: { forma: 'pousada', vira: espelho(VIRA.joelho) } };
    if (ctx.here()) scribe.animate(dt, time, pose);
  };
  let recuou = false;

  return {
    update,
    presente: () => presente && !foi,
    rects: (): Rect[] => (presente ? [[caixa0.min.x, caixa0.min.z, caixa0.max.x, caixa0.max.z]] : []),
    acaba,
    estado: () => ({ presente, foi, aponta, parou, ocupada, lidas, naParede, pend, viuT, olhouT, dela: distEla(), dele: dista(K.x, K.z), cabeca: presente ? cabeca().toArray() : null, frase: naPedra.map((p) => !p.hidden), ponto: pinta.visible }),
  };
}
