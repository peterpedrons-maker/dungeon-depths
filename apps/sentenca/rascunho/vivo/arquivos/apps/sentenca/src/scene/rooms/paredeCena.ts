// A ESCRITA NA PAREDE LISA (cap. 7, s3; docs/cap7/textos.md §4). O que se escreve, como a parede lê e o desbotar; o que ela RESPONDE está em paredeRegra.js e como se lê o giz, em
// paredeMedidas.js (provados em tools/verify_c7_parede.mjs). Três coisas não podem mudar, porque são a sala:
//   · a parede só lê quando ele baixa o giz ou se afasta um passo: enquanto a mão está na pedra, espera;
//   · até ao fim do segundo de nada, tudo o que se escreve é tratado igual, no mesmo tempo: nem o som, nem a luz, nem ela, nem o dado dizem que uma frase está perto ou longe;
//   · desbotar não é recusar: sem mensagem, sem som de erro, sem escuro.
// Ganchos: `ctx.fim(id)` (a cena do final) e `maoDela` / `maoVem` (a mão dela na PERGUNTA; aqui, um provisório que só espera e apaga).
import * as THREE from 'three';
import { T, type Text } from '../../i18n';
import { WORDS } from '../../story/lexicon';
import { C7_PAREDE, type FimId } from '../../story/c7textos';
import { GEMS } from '../../story/gems';
import { diary } from '../../story/diary';
import type { Flag } from '../../story/progress';
import type { Kit } from '../kit';
import { Batch } from '../peso';
import { CASA7, doGiz, leCasa7, resto, toca, traca, type Ligado } from '../paredeMedidas';
import { daLousa, leParede, temTodas } from '../paredeRegra';
import { CASA_F, CASA_S, casaPontos, covinha, PALAVRA_SIZE, type CasaPontos } from './c4casaPontos';
import type { C4Mats } from './c4kit';
import { monteDePo, pedraDaCasa } from './c7paredeArte';
import type { Interactable, Box, Ctx, Painel, PainelAlvo } from '../types';

const LEX = WORDS as unknown as Parameters<typeof leCasa7>[1];
const K = CASA7.s / CASA_S; // (as casas daqui são as do capítulo 4, maiores)
const F = CASA7.f;
const QUANTAS = 12; // as casas da fila (LANÇAR CASA CONFIRMADO ocupa cinco)
const ZONA = 1.26; // abaixo disto, na pedra lisa, o giz faz nascer a fila
export const T_LE = 0.45; // (s) cada símbolo que a parede lê
export const T_NADA = 1;
export const T_CAI = 2.5; // com o segundo de nada, os 3,5 s do desbotar
// o giz: branco-frio enquanto a parede não leu; o que ela lê fica dourado, símbolo a símbolo (a escrita que a Casa acende); e cai em pó branco
const FRIO = 0xc9d3ea;
const LIDO = 0xf2c458;
type Passo = Generator<void, void, number>;

// A MÃO DELA (textos.md §4.4), o provisório: o tempo e o que se apaga estão certos; a manga e a mão são do cenógrafo. `p` = onde está o giz (local da sala); `apaga(u)`, 0 a 1: os
// dois pontos primeiro, depois o risco; `fala` = o pensamento da primeira vez. Chama `fim` quando ela abriu os dedos
export interface MaoDela {
  vem(p: THREE.Vector3): void; // da segunda vez em diante, no primeiro dos dois pontos: já vem a caminho
  fecha(p: THREE.Vector3, primeira: boolean, o: { apaga(u: number): void; fala(): void }, fim: () => void): void;
  volta?(): void; // afinal não era a palavra: a mão que vinha recolhe-se
  update(dt: number): void;
  para(): void; // ele saiu da sala a meio
}
function maoProvisoria(): MaoDela {
  let q: null | { t: number; fechou: number; apagou: number; dur: number; o: { apaga(u: number): void; fala(): void }; falou: boolean; fim: () => void } = null;
  return {
    vem() {},
    fecha(_p, primeira, o, fim) {
      q = primeira ? { t: 0, fechou: 1, apagou: 3.6, dur: 6, o, falou: false, fim } : { t: 0, fechou: 0.3, apagou: 1.1, dur: 3, o, falou: true, fim };
    },
    update(dt) {
      if (!q) return;
      q.t += dt;
      if (!q.falou && q.t > q.fechou + 0.4) {
        q.falou = true;
        q.o.fala();
      }
      q.o.apaga(Math.max(0, Math.min(1, (q.t - q.apagou) / 1.4)));
      if (q.t < q.dur) return;
      const f = q.fim;
      q = null;
      f();
    },
    para: () => void (q = null),
  };
}

export interface ParedeLugar {
  z: number; // a face da parede
  x0: number;
  x1: number;
  alto?: number; // (m) até onde vai a laje do giz: por baixo do beiral da mureta
  frase: number; // a altura do meio da frase (e da casa de cima)
  M: THREE.MeshLambertMaterial; // a pedra dela
  boxes: Box[];
  mao?: MaoDela;
}

export function cenaParede(kit: Kit, ctx: Ctx, C: ParedeLugar) {
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const Z = C.z;
  const FR = 0.02; // (a face da pedra lisa)
  const mao = C.mao ?? maoProvisoria();
  const solta = <O extends THREE.Object3D>(o: O): O => {
    o.userData.noCollide = o.userData.noPlan = o.userData.noShadow = true;
    kit.group.add(o);
    return o;
  };
  const som = (k: string, at: THREE.Vector3, v = 1) => {
    if (ctx.here()) ctx.sfx('lugar4', k, at, v);
  };

  // ══ A PEDRA LISA ══ uma laje só dela, para o giz (as outras paredes são outra superfície)
  const ALTO = C.alto ?? 3;
  const pedra = new THREE.Mesh(new THREE.BoxGeometry(C.x1 - C.x0, ALTO, 0.02), C.M);
  pedra.position.set((C.x0 + C.x1) / 2, ALTO / 2, Z + FR / 2);
  pedra.userData.noShadow = true;
  kit.add(pedra);
  C.boxes.push({ min: V(C.x0, 0, Z), max: V(C.x1, ALTO, Z + FR) });

  // ══ A FRASE E A CASA VAZIA ══
  const Y = C.frase;
  const TAM = PALAVRA_SIZE * K;
  const frase = kit.inscribe({ words: [...C7_PAREDE.frase], x: -0.5, y: Y, z: Z + FR + 0.004, nx: 0, nz: 1, size: TAM, age: 0.1, seed: 7301, chalk: true, longe: 3.2 });
  const larg = (m: THREE.Mesh) => (m.geometry as THREE.PlaneGeometry).parameters.width;
  for (const p of frase.panels) (p.mat.color.setRGB(0.86, 0.9, 1), p.mat.emissive.set(0xaab4c6));
  const ult = frase.panels[frase.panels.length - 1].mesh;
  const CX = ult.position.x + larg(ult) / 2 + 0.16 + F;
  const casa = (x: number, y: number, colar: boolean) => {
    const c = casaPontos(kit, new Batch(), { collar: C.M } as unknown as C4Mats, [], x, y, Z + FR, 0, 1);
    c.mesh.scale.set(K, K, 1);
    const lisa = pedraDaCasa(CASA_F, CASA_S);
    c.mesh.material = [C.M, C.M, C.M, C.M, lisa, C.M]; // (a mesma pedra da parede: a casa é só um rebaixo fino)
    if (colar) {
      const o = F + 0.075;
      const b = new Batch();
      for (const s of [-1, 1]) {
        b.stone(0.06, 2 * o, 0.06, C.M, x + s * o, y, Z + FR + 0.03);
        b.stone(2 * o + 0.06, 0.06, 0.06, C.M, x, y + s * o, Z + FR + 0.03);
      }
      b.flush(kit);
    }
    return c;
  };
  const cima = casa(CX, Y, true);
  C.boxes.push({ min: V(CX - F - 0.1, Y - F - 0.1, Z), max: V(CX + F + 0.1, Y + F + 0.1, Z + 0.08) });
  const LONGE = -60;
  const fila = Array.from({ length: QUANTAS }, () => casa(0, LONGE, false)); // (por nascer)
  for (const c of fila) c.mesh.userData.noCollide = true; // (rentes à parede; e, por nascer, longe de tudo)
  const casas = [cima, ...fila]; // 0 = a de cima
  for (const c of casas) c.mesh.updateMatrixWorld();

  // o aro fraco de uma casa em que se lê um símbolo, qualquer um (como no Sofá e no Varal): diz que a parede o entende, não que serve
  const aros = casas.map((c) => {
    const a = F + 0.03;
    const quadrado = (r: number) => [V(-r, -r, 0), V(r, -r, 0), V(r, r, 0), V(-r, r, 0)].map((q) => new THREE.Vector2(q.x, q.y));
    const forma = new THREE.Shape(quadrado(a));
    forma.holes.push(new THREE.Path(quadrado(a - 0.025)));
    const mat = new THREE.MeshBasicMaterial({ color: 0xe8e6de, transparent: true, opacity: 0, depthWrite: false });
    const m = solta(new THREE.Mesh(new THREE.ShapeGeometry(forma), mat));
    m.position.copy(c.c).setZ(Z + 0.05);
    return m;
  });
  let nascidas = 0; // quantas casas da fila há agora
  let filaX = 0;
  let filaY = 0;
  const poeFila = (n: number) => {
    nascidas = n;
    fila.forEach((c, i) => {
      const y = i < n ? filaY : LONGE;
      const x = filaX + i * CASA7.passo;
      c.c.set(x, y, c.c.z);
      c.mesh.position.set(x, y, c.mesh.position.z);
      c.mesh.updateMatrixWorld();
      aros[i + 1].position.set(x, y, Z + 0.05);
    });
  };
  // COM AS 21 GEMAS duas casas já esperam embaixo, vazias, por baixo da frase (Pedro, 26/12: mais fácil de escrever, e a pedra diz que há onde): são as da palavra que falta. Sem as
  // 21, nada: a casa de baixo só nasce onde o giz encosta, como sempre
  let espera = 0;
  const esperam = () => {
    espera = gemas() ? 2 : 0;
    if (!espera) return;
    filaX = -0.5 * CASA7.passo;
    filaY = Y - 0.86;
    poeFila(espera);
  };
  const cabem = () => Math.min(QUANTAS, Math.floor((C.x1 - 0.1 - F - filaX) / CASA7.passo) + 1);

  // ══ O QUE ESTÁ ESCRITO ══
  const pontos = (c: CasaPontos) => ctx.chalk.dotsOn(c.mesh).map((d) => [d.x - c.c.x, d.y - c.c.y] as [number, number]);
  let lidas: (string | null)[] = casas.map(() => null);
  let quase = false;
  let chaves: string[] = casas.map(() => '');
  let soltos = 0; // o giz na pedra lisa, fora das casas
  const leTudo = () => {
    quase = false;
    casas.forEach((c, i) => {
      const p = i > nascidas ? [] : pontos(c);
      const k = p.length ? `${p.length}:${p[0].map((q) => q.toFixed(3))}:${p[p.length - 1].map((q) => q.toFixed(3))}` : '';
      if (k === chaves[i] && !quaseEm.has(i)) return;
      chaves[i] = k;
      quaseEm.delete(i);
      restos.delete(i);
      if (resto(p)) restos.add(i);
      if (!p.length || restos.has(i)) return void (lidas[i] = null);
      const r = leCasa7(p, LEX);
      lidas[i] = r.id ?? '';
      if (r.quase) quaseEm.add(i);
    });
    quase = quaseEm.size > 0;
    soltos = ctx.chalk.dotsOn(pedra).length;
  };
  const quaseEm = new Set<number>();
  const restos = new Set<number>(); // (as casas só com um cisco: contam como vazias, e apagam-se com o resto)
  const haGiz = () => soltos > 0 || restos.size > 0 || lidas.some((q) => q !== null);
  const limpa = () => {
    for (const c of casas) if (ctx.chalk.dotsOn(c.mesh).length) ctx.chalk.clear(c.mesh);
    if (ctx.chalk.dotsOn(pedra).length) ctx.chalk.clear(pedra);
    lidas = casas.map(() => null);
    chaves = casas.map(() => '');
    quaseEm.clear();
    restos.clear();
    quase = false;
    soltos = 0;
  };

  // ══ O GIZ QUE SE SOLTA ══ para clarear e cair, o que está escrito passa do giz do motor para uma malha daqui (a mesma cor, o mesmo ponto)
  interface Grao {
    x: number;
    y: number;
    z: number;
    k: number; // a ordem na leitura (-1 = não se lê)
    r: number; // o acaso dele
  }
  let graos: Grao[] = [];
  const poMat = new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const po = solta(new THREE.Mesh(new THREE.BufferGeometry(), poMat));
  po.frustumCulled = false;
  po.renderOrder = 5;
  const COR = new THREE.Color(FRIO);
  const OURO = new THREE.Color(LIDO);
  const tira = (de: { o: THREE.Object3D; k: number }[]) => {
    for (const { o, k } of de) {
      for (const d of ctx.chalk.dotsOn(o)) graos.push({ x: d.x, y: d.y, z: d.z + 0.012, k, r: Math.abs(Math.sin(d.x * 127.1 + d.y * 311.7) * 43758.5) % 1 });
      ctx.chalk.clear(o);
    }
    const n = graos.length;
    const g = new THREE.BufferGeometry();
    const idx: number[] = [];
    for (let i = 0; i < n; i++) idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 12), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 12), 3));
    g.setIndex(idx);
    po.geometry.dispose();
    po.geometry = g;
    pinta();
  };
  let claro: (k: number) => number = () => 0; // quanto o símbolo k já clareou
  let queda: (g: Grao) => number = () => 0; // há quantos segundos o grão se soltou
  const alto = { y0: 0, y1: 1 };
  const pinta = () => {
    const p = po.geometry.getAttribute('position') as THREE.BufferAttribute;
    const c = po.geometry.getAttribute('color') as THREE.BufferAttribute;
    if (!p) return;
    graos.forEach((g, i) => {
      const t = Math.max(0, queda(g));
      const y = g.y - 0.5 * 5 * t * t;
      const vivo = y > 0.02 && t < 0.75;
      const l = g.k < 0 ? 0 : claro(g.k) * Math.max(0, 1 - t / 0.25); // (solto, volta a ser pó)
      const h = vivo ? 0.021 * (1 + 0.35 * l) * (1 - 0.6 * Math.min(1, t / 0.75)) : 0;
      const x = g.x + (g.r - 0.5) * 0.12 * t;
      const z = g.z + t * 0.05 * g.r;
      p.setXYZ(i * 4, x - h, y - h, z);
      p.setXYZ(i * 4 + 1, x + h, y - h, z);
      p.setXYZ(i * 4 + 2, x + h, y + h, z);
      p.setXYZ(i * 4 + 3, x - h, y + h, z);
      for (let v = 0; v < 4; v++) c.setXYZ(i * 4 + v, COR.r + (OURO.r - COR.r) * l, COR.g + (OURO.g - COR.g) * l, COR.b + (OURO.b - COR.b) * l);
    });
    p.needsUpdate = c.needsUpdate = true;
  };
  const semGraos = () => {
    graos = [];
    po.geometry.dispose();
    po.geometry = new THREE.BufferGeometry();
    queda = () => 0;
    claro = () => 0;
  };

  // A FRASE TAMBÉM CLAREIA, símbolo a símbolo: por cima de cada um, a mesma escrita outra vez, em dourado
  const halos: THREE.MeshBasicMaterial[] = [];
  for (const p of frase.panels) {
    const g = p.mesh.geometry as THREE.PlaneGeometry;
    const n = simbolosDe(p.id!);
    for (let i = 0; i < n; i++) {
      const w = larg(p.mesh) / n;
      const q = new THREE.PlaneGeometry(w, g.parameters.height);
      const uv = q.getAttribute('uv') as THREE.BufferAttribute;
      for (let v = 0; v < uv.count; v++) uv.setX(v, (i + uv.getX(v)) / n);
      const m = new THREE.MeshBasicMaterial({ map: p.mat.map, color: LIDO, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -10 });
      const o = solta(new THREE.Mesh(q, m));
      o.position.copy(p.mesh.position).add(V(-larg(p.mesh) / 2 + w * (i + 0.5), 0, 0.004));
      o.renderOrder = 4;
      halos.push(m);
    }
  }
  const NF = halos.length;

  // ══ A PAREDE LÊ ══
  let cena: Passo | null = null;
  let fase: 'livre' | 'le' | 'cai' | 'mao' | 'fim' = 'livre';
  let ultimo = ''; // (testes) a última resposta
  let relogio = 0;
  const tempos: [string, number][] = []; // (testes) quando começou cada parte, no relógio da sala
  let naMao = -1; // a casa em que ela tem a mão
  let maos = 0; // (testes) quantas vezes ela desceu a mão
  function* dura(s: number, f?: (u: number) => void): Passo {
    for (let t = 0; t < s; ) {
      t += yield;
      f?.(Math.min(1, t / s));
    }
  }
  const gemas = () => temTodas(GEMS.map((g) => g.id), diary.hasGem);
  function* cai(quais: (g: Grao) => boolean, junto?: (u: number) => void): Passo {
    const ys = graos.filter(quais).map((g) => g.y);
    alto.y0 = Math.min(...ys);
    alto.y1 = Math.max(...ys, alto.y0 + 0.01);
    // de cima para baixo: o de cima solta-se logo, o de baixo no fim; os últimos 0,75 s são da queda
    const quando = (g: Grao) => (T_CAI - 0.75) * (0.85 * ((alto.y1 - g.y) / (alto.y1 - alto.y0)) + 0.15 * g.r);
    yield* dura(T_CAI, (u) => {
      queda = (g) => (quais(g) ? u * T_CAI - quando(g) : 0);
      pinta();
      junto?.(u);
    });
    graos = graos.filter((g) => !quais(g));
    queda = () => 0;
  }
  function* parede(): Passo {
    const { casa: dita, fila: ditas, cheias } = daLousa(lidas);
    const r = leParede({ casa: dita, fila: ditas, gemas: gemas() }, LEX);
    ultimo = r.faz;
    fase = 'le';
    tempos.push(['le', relogio]);
    const seq = [...(r.casa ? [0] : []), ...cheias.slice(0, r.fila)];
    tira([...casas.map((c, i) => ({ o: c.mesh as THREE.Object3D, k: seq.indexOf(i) })), { o: pedra, k: -1 }]);
    lidas = casas.map(() => null);
    if (r.faz === 'conf' || r.faz === 'nao' || r.faz === 'denovo' || r.faz === 'lancar') ctx.fimVem?.(r.faz); // (o motor começa a montar a cena por trás; nada se vê nem se ouve)
    // símbolo a símbolo, com o murmúrio; tudo no mesmo tempo, diga o que disser
    const n = NF + seq.length;
    for (let i = 0; i < n; i++) {
      som('c5murmura', i < NF ? V(-0.5, Y, Z) : casas[seq[i - NF]].c, 1);
      yield* dura(T_LE, (u) => {
        if (i < NF) halos[i].opacity = u;
        else {
          claro = (k) => (k < i - NF ? 1 : k === i - NF ? u : 0);
          pinta();
        }
      });
    }
    yield* dura(T_NADA);
    if (r.faz === 'conf' || r.faz === 'nao' || r.faz === 'denovo' || r.faz === 'lancar') {
      if (r.cai) {
        som('c7marcaCai', casas[seq[seq.length - 1]].c, 1);
        yield* cai((g) => g.k === seq.length - 1); // (a marca posta por hábito: cai sozinha, e a ordem fica)
        yield* dura(T_NADA);
      }
      fase = 'fim'; // (daqui em diante a cena é do motor dos finais; no fim, o jogo volta à tela inicial)
      ctx.fim?.(r.faz as FimId);
      return;
    }
    fase = 'cai';
    tempos.push(['cai', relogio]);
    som('c7desbota', V(0, 1.1, Z), 1);
    yield* cai(
      () => true,
      (u) => halos.forEach((m) => (m.opacity = Math.max(0, 1 - u * 1.6))),
    );
    acaba();
  }
  const acaba = () => {
    if (fase === 'cai') tempos.push(['lisa', relogio]);
    semGraos();
    halos.forEach((m) => (m.opacity = 0));
    limpa();
    poeFila(0);
    esperam();
    fase = 'livre';
    cena = null;
    pend = false;
  };

  // ══ A PERGUNTA ══ não espera que ele baixe o giz
  let pergT = 0;
  let vindo = false;
  let pensa = false;
  const pensamento = (texto: Text, marco: Flag) => {
    if (!ctx.milestone(marco)) return;
    pensa = true;
    ctx.say([{ who: 'thought', text: texto }], { block: false, onEnd: () => (pensa = false) });
  };
  const pergunta = (i: number) => {
    const primeira = !ctx.flag('pergunta7');
    fase = 'mao';
    gravou = false; // (o que sobra na parede já não é a frase que ele gravou)
    ultimo = 'pergunta';
    maos++;
    ctx.chalk.larga();
    const c = casas[i];
    naMao = i;
    tira([{ o: c.mesh, k: 0 }]);
    lidas[i] = null;
    chaves[i] = '';
    quaseEm.delete(i);
    vindo = false;
    som(primeira ? 'c7mao_1' : 'c7mao_2', c.c, 1);
    // (os dois pontos primeiro, depois o risco, da esquerda para a direita)
    const quando = (g: Grao) => (g.y > c.c.y + 0.07 ? 0.45 : 0.55) * ((g.x - c.c.x + F) / (2 * F)) + (g.y > c.c.y + 0.07 ? 0 : 0.45);
    let u = 0;
    queda = (g) => (u > quando(g) ? 9 : 0);
    const fim = () => {
      semGraos();
      if (ctx.chalk.dotsOn(c.mesh).length) ctx.chalk.clear(c.mesh); // (o que ele ainda riscou com a mão dela no giz)
      fase = 'livre';
      pend = haGiz();
    };
    mao.fecha(covinha(c, 2), primeira, { apaga: (v) => ((u = v), pinta()), fala: () => pensamento(C7_PAREDE.mao, 'pergunta7') }, fim);
  };

  // ══ GRAVAR ══ (Pedro, 26/12: «escreve, e confirma»; em nenhuma outra sala se guarda o giz para valer) dentro da lousa, um botão; fora dela, a tecla de agir. Guardar o giz ou dar um
  // passo atrás continuam a valer; só sair da lousa, não: quem volta atrás não respondeu
  const GRAVAR = T('Gravar', 'Carve', 'Grabar');
  let gravou = false;
  const PAUSA = 0.9; // (s) ao fechar a lousa, «Gravar» só vem depois disto: a tecla que a fecha (E) e o botão («Voltar») são os mesmos que gravam, e dois toques seguidos davam um final
  let fechou = PAUSA;
  const gravar: Interactable = {
    pos: V(0, 1.3, Z),
    r: 4.5,
    depois: true,
    label: GRAVAR,
    enabled: () => fase === 'livre' && aberta < 0 && fechou >= PAUSA && pend && !ctx.chalk.riscando && ctx.chalk.naMao && lidas.some(Boolean),
    use: () => void (gravou = true),
  };

  // ══ LIGAR OS PONTOS ══ a lousa-painel de cada casa: no PC, no toque e no controle, sem mira fina
  let aberta = -1;
  const NADA_LIGADO: Ligado = { linhas: [], pontos: [], lados: [], de: -1 };
  const ligs: Ligado[] = casas.map(() => NADA_LIGADO);
  let vis: number[] = []; // as casas na lousa aberta: a de cima sozinha; as de baixo, todas as que houver, numa lousa só
  let mexe = 0; // a casa em que o giz está
  const marca = solta(new THREE.Mesh(new THREE.RingGeometry(0.03, 0.042, 4), new THREE.MeshBasicMaterial({ color: FRIO, transparent: true, opacity: 0.9, depthWrite: false })));
  marca.visible = false;
  const trezes: (() => PainelAlvo[])[] = [];
  const covs: ((k: number) => THREE.Vector3)[] = [];
  casas.forEach((c, i) => {
    const n = V(0, 0, 1);
    const cov = (k: number) => V(c.c.x + ((k % 3) - 1) * CASA7.s, c.c.y + (1 - Math.floor(k / 3)) * CASA7.s, c.c.z);
    const lado = (k: number) => V(c.c.x + [0, F, 0, -F][k], c.c.y + [F, 0, -F, 0][k], c.c.z);
    // (sempre os mesmos treze: o motor procura o alvo tocado nesta lista; só o lugar deles muda, com a casa)
    const treze: PainelAlvo[] = Array.from({ length: 13 }, () => ({ p: V(0, 0, 0), n }));
    trezes.push(() => (treze.forEach((a, k) => a.p.copy(k < 9 ? cov(k) : lado(k - 9))), treze));
    covs.push(cov);
    const naLousa = () => (aberta === i ? vis : i ? Array.from({ length: nascidas }, (_, k) => k + 1) : [0]);
    const painel: Painel = {
      center: (out) => {
        const v = naLousa();
        return out.copy(casas[v[0]].c).add(casas[v[v.length - 1]].c).multiplyScalar(0.5);
      },
      normal: n,
      span: F + 0.12,
      get largura() {
        const v = naLousa();
        return v.length > 1 ? (casas[v[v.length - 1]].c.x - casas[v[0]].c.x) / 2 + F + 0.1 : undefined;
      },
      pick: 0.09,
      alvos: () => naLousa().flatMap((k) => trezes[k]()),
      // (com um símbolo já feito, a ação à mão passa a ser «Gravar», e a mira não volta a abrir a casa; o dedo que toca nela, sim: é assim que se corrige no celular; com o dado na mão também se abre: a lousa pega no giz)
      ativo: (dedo) => fase === 'livre' && (aberta === i || ((i === 0 || i <= nascidas) && (!!dedo || !lidas[i]))),
      giz: true,
      maoFora: true,
      aberto(on) {
        vis = on ? naLousa() : [];
        aberta = on ? i : -1;
        marca.visible = false;
        if (on) for (const k of vis) ligs[k] = doGiz(pontos(casas[k]), LEX);
        else {
          fechou = 0;
          rev = ctx.chalk.revision;
          leTudo();
          segue();
        }
      },
      toque(t) {
        const j = vis[Math.floor(t / 13)];
        if (j === undefined) return;
        const d = casas[j];
        if (j !== mexe) ligs[mexe] = { ...ligs[mexe], de: -1 }; // (mudou de casa: o giz levanta-se)
        mexe = j;
        const n0 = ligs[j].linhas.length;
        const lig = (ligs[j] = toca(ligs[j], t % 13));
        som(lig.linhas.length > n0 ? 'c7traco' : 'c5gizPonto', d.c, 0.9);
        ctx.chalk.clear(d.mesh);
        ctx.chalk.poe(d.mesh, traca(lig).map(([u, v]) => V(d.c.x + u, d.c.y + v, d.c.z)), n);
        marca.visible = lig.de >= 0;
        if (lig.de >= 0) marca.position.copy(covs[j](lig.de)).setZ(Z + 0.055);
      },
      grava: () => gravar.use(),
      rotulo: T('Escrever', 'Write', 'Escribir'),
      dica: { pc: T('Clique num ponto', 'Click a dot', 'Haz clic en un punto'), toque: T('Toque num ponto', 'Tap a dot', 'Toca un punto'), grava: GRAVAR },
    };
    c.mesh.userData.painel = painel;
  });

  // ══ OS MONTINHOS DE PÓ ══ um por final já visto: o que sobrou da outra vez
  const montes = (['conf', 'nao', 'denovo', 'lancar'] as const).map((id, i) => {
    const g = solta(new THREE.Group());
    g.name = `monte-${id}`;
    g.add(monteDePo(i));
    g.position.set(CX + [-0.05, 0.42, -0.5, 0.85][i], 0, Z + [0.22, 0.3, 0.34, 0.2][i]);
    return { g, marco: `fim${id}` as Flag };
  });

  // ══ A CADA QUADRO ══
  let rev = -1;
  let revT = 0;
  let pend = false; // há giz que a parede ainda não leu
  let baixou = false;
  let dRisco = 0; // a que distância da parede estava ele no último risco
  let entrou = false;
  let naSala = false;
  // o que se escreveu espera a leitura; e há sempre mais uma casa à frente da última escrita
  const segue = () => {
    pend = haGiz();
    if (!nascidas) return;
    let u = 0;
    lidas.forEach((q, i) => i > 0 && q !== null && (u = i));
    const n = Math.max(espera, aberta > 0 ? vis.length : 0, Math.min(cabem(), u + 1)); // (com a lousa aberta, nenhuma casa dela se vai embora ao apagar)
    if (n !== nascidas) poeFila(n);
  };
  const update = (dt: number) => {
    const aqui = ctx.here();
    if (aqui && !entrou) {
      entrou = true;
      ctx.milestone('parede7');
      esperam();
      // (?cap7=1&ir=paredelisa&fim=conf|nao|denovo|lancar: o link de teste que vai direto ao filme de um final)
      const Q = new URLSearchParams(location.search);
      const ja = Q.get('ir') ? (Q.get('fim') as FimId | null) : null;
      if (ja && ['conf', 'nao', 'denovo', 'lancar'].includes(ja)) {
        fase = 'fim';
        ctx.fimVem?.(ja);
        ctx.fim?.(ja);
        return;
      }
    }
    // saiu com a frase a meio, ou com ela a ser lida: desbota atrás dele
    if (naSala && !aqui && fase !== 'fim') {
      mao.para();
      acaba();
    }
    if (aqui !== naSala) ctx.chalk.tinta(aqui ? FRIO : null);
    if (aqui && !naSala) esperam(); // (a cada entrada: quem subiu buscar a última gema encontra as duas casas)
    if (aqui && !naSala) for (const m of montes) m.g.visible = ctx.flag(m.marco);
    naSala = aqui;
    if (!aqui) return;
    fechou += dt;
    mao.update(dt); // (também com ele a escrever: a mão que já vem a caminho)
    const para = ctx.paused() && !pensa && fase !== 'mao' && aberta < 0;
    aros.forEach((m, i) => {
      const q = m.material as THREE.MeshBasicMaterial;
      q.opacity += ((fase === 'livre' && lidas[i] ? 0.3 : 0) - q.opacity) * Math.min(1, dt * 7);
      m.visible = q.opacity > 0.01;
    });
    if (fase !== 'livre') {
      // (enquanto a parede lê, ou com a mão dela no giz, o giz dele não pega)
      if (ctx.chalk.riscando) ctx.chalk.larga();
      if (ctx.chalk.revision !== rev) {
        rev = ctx.chalk.revision;
        // (com a mão dela, só na casa que ela tem: o resto do que ele escreveu fica)
        for (const o of fase === 'mao' ? [casas[naMao].mesh] : [...casas.map((c) => c.mesh), pedra]) if (ctx.chalk.dotsOn(o).length) ctx.chalk.clear(o);
      }
      if (!para) relogio += dt;
      if (fase !== 'mao' && !para && cena?.next(dt).done) cena = null;
      return;
    }
    const dist = ctx.player.pos.z - Z;
    if (ctx.chalk.riscando || aberta >= 0) dRisco = dist;
    revT += dt;
    if (ctx.chalk.revision !== rev) {
      if (ctx.chalk.naMao) {
        baixou = false; // (está a escrever, daqui)
        dRisco = dist;
      }
      // a primeira vez que o giz encosta embaixo: o toque vira a casa (o risco pára ali; o próximo já é dentro dela)
      const vazia = lidas.slice(1).every((q) => q === null) && fila.slice(0, nascidas).every((c) => !ctx.chalk.dotsOn(c.mesh).length);
      const p = vazia && !espera ? ctx.chalk.dotsOn(pedra).find((d) => d.y < ZONA) : undefined;
      if (p) {
        ctx.chalk.larga();
        ctx.chalk.clear(pedra);
        filaX = Math.max(C.x0 + F + 0.15, Math.min(C.x1 - F - 0.15 - 6 * CASA7.passo, p.x));
        filaY = Math.max(F + 0.1, Math.min(ZONA - F - 0.06, p.y));
        poeFila(1);
      }
      if (revT > 0.1) {
        rev = ctx.chalk.revision;
        revT = 0;
        leTudo();
        segue();
      }
    }
    // A PERGUNTA: um quarto de segundo com ela lida chega (quem ainda ia pôr outro traço já perguntou)
    const i = lidas.indexOf('perg');
    if (i >= 0) {
      if ((pergT += dt) > 0.25 || !ctx.chalk.riscando) return void ((pergT = 0), pergunta(i));
    } else pergT = 0;
    if (quase && !vindo && ctx.flag('pergunta7')) {
      vindo = true;
      mao.vem(covinha(casas[[...quaseEm][0]], 2));
      som('c7manga', casas[[...quaseEm][0]].c, 1);
    } else if (!quase && vindo) (vindo = false), mao.volta?.(), som('c7mangaVai', casas[0].c, 1);
    // baixou o giz, ou afastou-se um passo: a parede lê
    if (!ctx.chalk.naMao && aberta < 0) baixou = true;
    if (ctx.chalk.riscando) baixou = false;
    if (pend && !para && aberta < 0 && !ctx.chalk.riscando && (gravou || baixou || dist > dRisco + 0.8)) {
      gravou = false;
      leTudo();
      rev = ctx.chalk.revision;
      if (!haGiz()) return void (pend = false);
      if (lidas.includes('perg')) return;
      cena = parede();
      cena.next(0);
    }
    if (!pend) baixou = gravou = false;
  };
  const reset = () => {
    mao.para();
    acaba();
  };

  if (import.meta.env.DEV)
    (window as unknown as Record<string, unknown>).__c7parede = () => ({
      fase, ultimo, maos, tempos, lidas: [...lidas], nascidas, soltos, pend, aberta, vis, ligs: vis.map((k) => ligs[k]), graos: graos.length, halos: halos.map((m) => +m.opacity.toFixed(2)), gemas: gemas(),
      casas: casas.slice(0, nascidas + 1).map((c) => [c.c.x, c.c.y, c.c.z]), casa7: CASA7,
    });
  return { update, reset, pedra, frase, gravar };
}
const simbolosDe = (id: string): number => {
  const w = (WORDS as unknown as { id: string; g?: unknown; c?: string[] }[]).find((q) => q.id === id)!;
  return w.g ? 1 : w.c!.reduce((n, c) => n + simbolosDe(c), 0);
};
