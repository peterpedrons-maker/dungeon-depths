// A CENA DE «SOFÁ» (cap. 5, s10; docs/cap5/textos.md §13): a conversa a giz. O Escrivão está sentado, escrevendo; quando o jogador chega, apaga o que escrevia,
// desliza até a ponta e olha para a fila de casas vazia. O que se escreve ali ele lê, murmurando, e responde (ou não) na parede dele. O que ele não lê são as
// letras do jogador, nem a palavra que a própria mão escreve quando ele se afasta.
// O jogador NUNCA perde o controle: sem faixas, sem câmera, sem trava, sem balão; a sala inteira se atravessa sem parar. O que ele entende é `sofaRegra.js`, a
// mesma do verificador (tools/verify_c5_sofa.mjs). Ele nunca acena nem nega: diante de uma pergunta livre, seria um sim ou um não.
// Marcos: `sofa5` (chegou para o lado) · `sofa5voz`, `sofa5letras`, `sofa5faltou` (os pensamentos) · `sofa5palavra` · `sofa5fim` (foi embora).
//
// O roteiro é um gerador: cada `yield` é um quadro, e devolve o tempo que passou (0 com o caderno aberto: tudo espera).
import * as THREE from 'three';
import { makeScribeRig, SENTA_Y } from '../scribeRig';
import { COTOVELO_FORA, doLado, espelho, naPedra, VIRA } from '../scribeMao';
import { blobShadowTexture } from '../textures';
import { adoptLayers } from '../models';
import { entende } from '../sofaRegra';
import { lerPontos } from '../gizPontos';
import { CASA_F, CASA_S, PALAVRA_SIZE, type CasaPontos } from './c4casaPontos';
import { largura, tracaPalavra } from '../../ui/escapaTraco';
import { diary } from '../../story/diary';
import { WORDS } from '../../story/lexicon';
import { C5_LICENCA, C5_SOFA } from '../../story/c5textos';
import { ui } from '../../story/ui';
import { lang, tx, type Text } from '../../i18n';
import type { Gesto, ScribePose } from '../scribe';
import type { Inscription } from '../inscription';
import type { Kit } from '../kit';
import type { Ctx } from '../types';

export type CasaAro = CasaPontos & { mat: THREE.MeshBasicMaterial };
export interface SofaLugar {
  casas: CasaAro[]; // a fila, da esquerda para a direita de quem lê (a parede olha para -x: a direita é +z)
  face: number; // x da parede
  assento: { y: number; beira: number }; // a altura do assento (da sala) e x da beira da frente dele
  ponta: number; // z de onde ele fica depois de dar lugar
  norte: number; // z até onde ele pode deslizar
  parede: { z: number; y: number; gasta: number }; // a parede dele: o meio das respostas (z, y), e a altura da palavra gasta, embaixo
}
const ESC = 0.92;
const VEL = 0.62; // (m/s, deslizando no assento)
const RISCO = 1.05; // (s por símbolo que ele escreve)
const FORA = 0.7; // (rad) sentado de três quartos: de costas para a parede, virado para a fila
const LEX = WORDS as unknown as { id: string; g?: { F?: string; s?: number; p: number[]; ring?: number[]; l?: [number, number][] }; c?: string[] }[];
const suave = (u: number) => {
  const k = Math.max(0, Math.min(1, u));
  return k * k * (3 - 2 * k);
};
type Passo = Generator<void, void, number>;

export function cenaSofa(kit: Kit, ctx: Ctx, C: SofaLugar) {
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const scribe = makeScribeRig({ colo: true });
  void scribe.ready.then((ok) => ok && adoptLayers(kit.group, scribe.group));
  scribe.group.scale.setScalar(ESC);
  scribe.setKey?.(true);
  scribe.group.visible = false;
  kit.group.add(scribe.group);
  const FACE = C.face;
  const MEIO = (C.casas[0].c.z + C.casas[C.casas.length - 1].c.z) / 2;
  const HX = C.assento.beira + 0.2; // (o quadril)

  // ══ O QUE ELE ESCREVE ══ a giz, símbolo a símbolo (nada aqui acende, e o giz do jogador não os apaga)
  const poe = (words: string[], z: number, y: number, size: number, seed: number) =>
    kit.inscribe({ words, x: FACE - 0.045, y, z, nx: -1, nz: 0, size, age: 0.1, seed, hidden: true, chalk: true, longe: 3.4 });
  const escrevia = C5_SOFA.escrevia.map((w, i) => kit.inscribe({ words: [w], x: C.casas[i + 1].c.x - 0.012, y: C.casas[i + 1].c.y, z: C.casas[i + 1].c.z, nx: -1, nz: 0, size: PALAVRA_SIZE, age: 0.1, seed: 5601 + i, hidden: true, chalk: true }));
  const resp = { desvia: poe(C5_SOFA.desvia, C.parede.z, C.parede.y, 0.27, 5611), esquece: poe(C5_SOFA.esquece, C.parede.z, C.parede.y, 0.27, 5617) };
  // (o giz dele, ao lado do fogo: mais branco e menos laranja que o comum, para se ler a 3 m; não brilha: some com a luz da sala como o resto)
  const branco = (m: THREE.MeshLambertMaterial) => (m.color.setRGB(0.62, 0.66, 0.74), m.emissive.set(0x7c8694));
  for (const ins of Object.values(resp)) ins.panels.forEach((p) => branco(p.mat));
  type Resp = keyof typeof resp;
  const some = (ins: Inscription) => {
    ins.panels.forEach((_, i) => ins.setReveal(i, 0));
    ins.hidden = true;
  };

  // ══ A PALAVRA GASTA ══ no traço da que escapou no capítulo 4, no idioma da hora. Depois da última letra, o espaço de uma, vazio
  const Z = 9;
  const PALAVRA = () => tx(C5_SOFA.gasta);
  const cv = document.createElement('canvas');
  cv.width = Math.ceil((largura('cuidado') + 1) * Z); // i18n-ok (a medida: a palavra inteira nunca se escreve)
  cv.height = 10 * Z;
  const g2 = cv.getContext('2d')!;
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  const GA = 0.3; // (altura do quadro das letras)
  const GL = (GA * cv.width) / cv.height;
  const gasta = new THREE.Mesh(
    new THREE.PlaneGeometry(GL, GA).rotateY(-Math.PI / 2),
    new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.35, emissive: 0x48505a, emissiveMap: tex, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }),
  );
  branco(gasta.material);
  gasta.position.set(FACE - 0.046, C.parede.gasta, C.parede.z);
  gasta.userData.noCollide = gasta.userData.noPlan = true;
  gasta.visible = false;
  kit.group.add(gasta);
  let gastaEm = '';
  const letras = (ate: number) => {
    g2.clearRect(0, 0, cv.width, cv.height);
    const p = tracaPalavra(g2, PALAVRA(), ate, { Z, topo: 2, tinta: '#eceef4', grosso: 7 });
    // (o giz falha na pedra: buracos no traço, sempre os mesmos)
    let s = 4421;
    g2.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 420; i++) {
      s = (s * 16807) % 2147483647;
      g2.fillRect(s % cv.width, ((s >> 9) % cv.height), 1 + (s % 2), 1);
    }
    g2.globalCompositeOperation = 'source-over';
    tex.needsUpdate = true;
    gastaEm = lang();
    gasta.visible = ate > 0;
    return V(FACE - 0.05, C.parede.gasta + GA / 2 - (p[1] / cv.height) * GA, C.parede.z - GL / 2 + (p[0] / cv.width) * GL);
  };

  // ══ O PÓ no assento: onde ele se sentava (sempre) e por onde deslizou ══
  const poTex = (() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 32;
    const g = c.getContext('2d')!;
    let s = 7711;
    const ac = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
    for (let i = 0; i < 520; i++) {
      const y = 16 + (ac() + ac() - 1) * 13;
      g.fillStyle = `rgba(${ac() < 0.5 ? '214,214,222' : '168,168,184'},${ac() < 0.6 ? 1 : 0.6})`;
      g.fillRect(Math.floor(ac() * 128), Math.round(y), ac() < 0.25 ? 3 : 1, 1); // (riscado no sentido em que ele desliza)
    }
    const t = new THREE.CanvasTexture(c);
    t.magFilter = t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const faixaDePo = (z0: number, z1: number) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(z1 - z0, 0.46).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2),
      new THREE.MeshLambertMaterial({ map: poTex, transparent: true, alphaTest: 0.3, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }),
    );
    m.position.set(HX + 0.06, C.assento.y + 0.006, (z0 + z1) / 2);
    m.userData.noCollide = m.userData.noPlan = true;
    m.visible = false;
    kit.group.add(m);
    return m;
  };
  const Z0 = C.casas[2].c.z + 0.5; // onde ele escreve a frase dele, no meio do sofá
  const poMeio = faixaDePo(Z0 - 0.5, Z0 + 0.35);
  const poTrilha = faixaDePo(Z0 + 0.35, C.ponta + 0.3);

  // a sombra dele no assento: anda com ele, e prende o corpo à pedra
  const pesa = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 1.15).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: blobShadowTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }),
  );
  pesa.userData.noCollide = pesa.userData.noPlan = true;
  pesa.renderOrder = 3;
  pesa.visible = false;
  kit.group.add(pesa);

  // ══ O TOCO DE GIZ na mão, e no assento quando ele o larga ══
  const toco = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.09, 6), new THREE.MeshLambertMaterial({ color: 0xf1ebd9, emissive: 0x5a564c }));
  toco.userData.noCollide = toco.userData.noPlan = true;
  toco.rotation.set(0, 0.4, Math.PI / 2);
  toco.visible = false;
  kit.group.add(toco);

  // ══ O ESTADO ══
  let z = Z0;
  let zAlvo = Z0;
  let vz = 0;
  let yaw = 0; // (somado ao de três quartos: + = mais para a parede)
  let yawQ = 0;
  let olho: THREE.Vector3 | null = null; // para onde vai o capuz (null = o jogador)
  let mao: THREE.Vector3 | null = null; // onde a mão direita toca a parede (null = no colo)
  let jeito: 'giz' | 'palma' | 'convida' = 'palma'; // o que ela faz lá: escreve, passa a manga (ou pousa), ou oferece o lugar
  let ritmo = 4;
  let naPedraJa = false;
  let risca = 0;
  let presente = false;
  let foi = false;
  let pronto = false; // chegou para o lado, e espera
  let ocupado = false; // lendo ou respondendo
  let naParede: Resp | null = null;
  let ajuda = false; // a última frase foi a oferta de ajuda
  let voltou = false; // (e o jogador já voltou uma vez para vê-lo)
  let escreveu = false; // a palavra gasta
  let nada = 0;
  let visto = 0;
  let aqui = 0;
  let fora = 0;
  let olhaD = 0;
  let relogio = 0;
  let fila: { texto: Text; marco: 'sofa5voz' | 'sofa5letras' | 'sofa5faltou'; t: number }[] = [];
  let pensa = false;
  let faltouT = 0;
  // as casas
  let rev = -1;
  let chave = '';
  let lidas: (string | null)[] = C.casas.map(() => null);
  let pend = false; // há giz novo por ler
  let mudouT = 0;
  let recuo = 0;
  let perto0 = 99;
  // (o COLO: os joelhos à frente e abertos, o pano caindo deles e não da cintura, os sapatos à vista: de frente lê-se sentado, não de pé)
  let sombraDe: [number, number, boolean] = [0, 0, false];
  let sombraT = 0;
  const pose: ScribePose = { colo: { coxa: 0.5, abre: 0.8, pes: [0.24, 0.52], largo: [0.4, 0.54, 0.44], barra: 0, recosta: 0.1 } };
  const H = V(-0.17, 1.12, 0.4);
  const HA = V(0, 0, 0);
  const tmp = V(0, 0, 0);

  const cabeca = () => kit.group.worldToLocal(scribe.head.getWorldPosition(tmp)).clone();
  const som = (chaveS: string, at: THREE.Vector3, vol = 1) => {
    if (ctx.here()) ctx.sfx('lugar4', chaveS, at, vol);
  };
  const naTela = (p: THREE.Vector3, min: number) => {
    const { o, d } = ctx.aim();
    return p.clone().sub(o).normalize().dot(d) > min;
  };
  const pensamento = (texto: Text, marco: (typeof fila)[number]['marco'], em = 0.6) => {
    if (!ctx.flag(marco) && !fila.some((q) => q.marco === marco)) fila.push({ texto, marco, t: em });
  };
  const deCasa = (c: CasaAro): [number, number][] =>
    ctx.chalk
      .dotsOn(c.mesh)
      .filter((d) => d.nx * c.n.x + d.nz * c.n.z > 0.7)
      .map((d) => [(d.x - c.c.x) * c.r.x + (d.z - c.c.z) * c.r.z, d.y - c.c.y]);
  const leFila = () => {
    const pts = C.casas.map(deCasa);
    const k = pts.map((q) => `${q.length}:${q.length ? q[q.length - 1][0].toFixed(3) : ''}`).join('|');
    if (k === chave) return false;
    chave = k;
    lidas = pts.map((q) => (q.length ? lerPontos(q, CASA_S, CASA_F, LEX, true).id ?? '' : null));
    return true;
  };

  // ══ OS GESTOS ══
  function* dura(s: number, cada?: (u: number) => void): Passo {
    let t = 0;
    while (t < s) {
      t += yield;
      cada?.(Math.min(1, t / s));
    }
  }
  const limZ = (q: number) => Math.max(C.norte, Math.min(C.ponta, q));
  function* desliza(para: number): Passo {
    zAlvo = limZ(para);
    if (Math.abs(zAlvo - z) > 0.25) som('c5pano', V(HX, C.assento.y, z), Math.min(1, 0.5 + Math.abs(zAlvo - z) / 3));
    while (Math.abs(zAlvo - z) > 0.03) yield;
  }
  const naCasa = (i: number, du = 0, dy = 0) => V(FACE - 0.05, C.casas[i].c.y + dy, C.casas[i].c.z + du);
  // a manga numa coisa escrita, do começo ao fim (sempre da esquerda para a direita: a última palavra nunca fica sozinha)
  function* apagaResposta(): Passo {
    if (!naParede) return;
    const ins = resp[naParede];
    naParede = null;
    yawQ = 0.3;
    yield* desliza(C.parede.z + 0.25);
    som('c5manga', V(FACE, C.parede.y, C.parede.z));
    jeito = 'palma';
    yield* dura(0.8, (u) => {
      mao = V(FACE - 0.05, C.parede.y, C.parede.z - 0.5 + 0.9 * u);
      ins.panels.forEach((_, i) => ins.setReveal(i, u > (i + 0.6) / ins.panels.length ? 0 : 1));
    });
    some(ins);
    mao = null;
  }
  // um símbolo (ou uma palavra de vários) a giz: a mão bate os pontos, e o painel aparece da esquerda para a direita
  function* escrevePalavra(ins: Inscription, i: number, de: number, ate: number, n: number): Passo {
    const m = ins.panels[i].mesh;
    const larg = n * 0.2 * 1.2;
    let k = -1;
    risca = 1;
    jeito = 'giz';
    yield* dura(n * (ate - de) * RISCO, (u) => {
      const v = de + (ate - de) * u;
      ins.setReveal(i, v);
      mao = V(FACE - 0.05, m.position.y + 0.05 * Math.sin(relogio * 9), m.position.z - larg / 2 + larg * v);
      zAlvo = limZ(mao.z + 0.5);
      const q = Math.floor(v * n * 3);
      if (q !== k) {
        k = q;
        som('c5gizPonto', mao, 0.8);
        if (q % 3 === 0 && (ate - v) * n > 0.4) som('c5murmuraEscreve', cabeca(), 1); // (escrevendo, murmura junto do giz)
      }
    });
    risca = 0;
  }
  function* responde(r: Resp): Passo {
    if (naParede === r) {
      // (a mesma resposta já está ali: só vira o capuz para ela)
      olho = V(FACE, C.parede.y, C.parede.z);
      yield* dura(1.6);
      return;
    }
    yield* apagaResposta();
    const ins = resp[r];
    olho = V(FACE, C.parede.y, C.parede.z);
    yawQ = 0.3;
    yield* desliza(C.parede.z - 0.1);
    ins.hidden = false;
    if (r === 'desvia') {
      yield* escrevePalavra(ins, 0, 0, 1, 1);
      yield* escrevePalavra(ins, 1, 0, 1, 2);
    } else {
      yield* escrevePalavra(ins, 0, 0, 1, 1);
      yield* escrevePalavra(ins, 1, 0, 0.68, 3); // EU LEMBRAR
      yield* dura(1.2); // a mão para
      yield* escrevePalavra(ins, 1, 0.68, 1, 3); // o risquinho do contrário
    }
    naParede = r;
    ins.reveal();
    mao = null;
    diary.hearTalk(r === 'desvia' ? C5_SOFA.desvia : C5_SOFA.esquece);
    yield* dura(0.4);
  }
  function* voltaPraPonta(): Passo {
    mao = null;
    yawQ = 0;
    yield* desliza(C.ponta);
  }

  // ══ ELE LÊ ══
  function* leitura(): Passo {
    ocupado = true;
    pend = false;
    const { faz, ate } = entende(lidas, LEX);
    const minha = chave;
    const cheias = lidas.map((id, i) => (id === null ? -1 : i)).filter((i) => i >= 0);
    if (toco.visible) som('c5gizPousa', toco.position, 0.5); // (pega o giz outra vez)
    toco.visible = false;
    ajuda = faz === 'fica';
    if (faz === 'letras') {
      // o capuz vai ao começo do risco e não anda: não há o que ler, e tudo é silêncio
      const c = naCasa(cheias[0]);
      olho = naCasa(cheias[0], 0.25);
      yield* dura(1.1);
      olho = c;
      yield* dura(5);
      yawQ = 0.3;
      yield* desliza(c.z + 0.5);
      som('c5maoNoGiz', c, 1);
      yield* dura(2.2, (u) => (mao = V(FACE - 0.03, c.y - 0.04 * suave(u), c.z + 0.05 * suave(u))));
      mao = null;
      olho = V(HX - 0.35, C.assento.y + 0.5, z - 0.25); // os dedos brancos
      yield* dura(1);
      pensamento(C5_SOFA.letras, 'sofa5letras');
      yield* voltaPraPonta();
    } else {
      // corre a frase, 0,45 s por símbolo, e murmura junto
      for (const i of cheias) {
        if (chave !== minha) break; // (o jogador mexeu na frase: a leitura recomeça)
        olho = naCasa(i);
        if (faz === 'torta' && i === ate) {
          yield* dura(2.2); // para nela, e fica
          break;
        }
        som('c5murmura', cabeca(), 1);
        nada++;
        yield* dura(0.45);
      }
      if (chave === minha && faz !== 'torta') {
        if (faz === 'desvia') {
          yield* dura(0.9);
          yield* responde('desvia');
          yield* voltaPraPonta();
        } else if (faz === 'esquece') {
          yield* dura(1.6);
          yield* responde('esquece');
          yield* voltaPraPonta();
        } else if (faz === 'apaga') {
          yield* dura(1.2);
          yield* apagaResposta();
          yawQ = 0.3;
          yield* desliza(C.casas[cheias[0]].c.z + 0.35);
          const n = cheias.length;
          for (let j = 0; j < n; j++) {
            const i = cheias[j];
            olho = naCasa(i);
            zAlvo = limZ(C.casas[i].c.z + 0.35);
            if (j === n - 1 && n > 1) {
              mao = naCasa(i, -0.3);
              yield* dura(0.6); // (antes da PERGUNTA a manga para)
            }
            som('c5manga', naCasa(i), 0.9);
            yield* dura(0.75, (u) => (mao = naCasa(i, -0.3 + 0.6 * u, 0.1 * Math.sin(u * 9))));
            ctx.chalk.clear(C.casas[i].mesh);
          }
          leFila();
          pend = false;
          yield* voltaPraPonta();
        } else if (faz === 'fica') {
          // põe o giz no assento, ao lado, e fica de mãos vazias com o capuz na frase
          toco.position.set(HX - 0.02, C.assento.y + 0.02, z - 0.42);
          yield* dura(1);
          toco.visible = true;
          som('c5gizPousa', toco.position, 1);
          olho = V(FACE, C.casas[0].c.y, (C.casas[cheias[0]].c.z + C.casas[cheias[cheias.length - 1]].c.z) / 2);
          yield* dura(6);
        } else if (faz === 'copia') {
          // (a frase que ele escrevia: vai até ela, pousa a mão no último símbolo e fica um tempo assim, olhando quem a copiou)
          const c = naCasa(ate);
          yield* dura(0.8);
          yawQ = 0.3;
          yield* desliza(c.z + 0.5);
          som('c5maoNoGiz', c, 0.9);
          yield* dura(1.4, (u) => (mao = V(FACE - 0.03, c.y - 0.03 * suave(u), c.z + 0.04 * suave(u))));
          olho = null;
          yield* dura(1.4);
          yield* voltaPraPonta();
        } else {
          olho = null;
          yield* dura(1.5);
        }
      }
      if (nada > 0) pensamento(C5_SOFA.voz, 'sofa5voz');
    }
    if (chave !== minha && faz !== 'apaga') pend = true;
    if (faz !== 'fica' && faz !== 'torta') olho = null;
    ocupado = false;
  }

  // ══ A PALAVRA ══ a mão dele, sozinha, quando o jogador se afasta. Ele olha para ela como olhou para as letras do jogador
  function* palavra(): Passo {
    ocupado = true;
    olho = V(FACE, C.parede.gasta, C.parede.z);
    yawQ = 0.3;
    zAlvo = limZ(C.parede.z - GL / 2 + 0.55);
    yield* dura(0.8);
    toco.visible = false;
    const n = PALAVRA().length;
    escreveu = true;
    let k = -1;
    jeito = 'giz';
    yield* dura(3.3, (u) => {
      const v = u * n;
      const i = Math.floor(v);
      mao = letras(i + Math.min(1, (v - i) / 0.85));
      zAlvo = limZ(mao.z + 0.5);
      if (i !== k && i < n) {
        k = i;
        som('c5gizCurva', mao, 1);
      }
    });
    letras(99);
    ctx.milestone('sofa5palavra');
    const fim = mao ? (mao as THREE.Vector3).clone() : V(FACE - 0.05, C.parede.gasta, C.parede.z);
    yield* dura(1.2, () => (mao = V(FACE - 0.09, C.parede.gasta + 0.02, fim.z + 0.12))); // no ar, no lugar da letra que falta
    mao = null;
    olho = V(FACE, C.parede.gasta, C.parede.z - GL / 2 + 0.05);
    yield* dura(2);
    som('c5maoNoGiz', olho, 0.8);
    yield* dura(1.6, (u) => (mao = V(FACE - 0.03, C.parede.gasta, C.parede.z - GL / 2 + 0.1 + 0.05 * suave(u))));
    mao = null;
    yield* voltaPraPonta();
    olho = null;
    ocupado = false;
  }

  // o gesto de quem dá a vez: o capuz e a mão vão à fila vazia, e o capuz volta ao jogador (a mão fica um instante a mais)
  let ofertas = 0;
  function* oferece(): Passo {
    if (++ofertas > 3) {
      // (três vezes com a mão; dali em diante só o capuz se vira: a mão sem fim pareceria um aviso do jogo)
      olho = V(FACE, C.casas[0].c.y, MEIO);
      yield* dura(1.6);
      olho = null;
      return;
    }
    const de = V(HX - 0.3, C.assento.y + 0.62, z - 0.3);
    const ate = V(HX - 0.12, C.assento.y + 0.82, z - 0.62);
    olho = V(FACE, C.casas[0].c.y, MEIO);
    jeito = 'convida';
    yield* dura(0.9, (u) => (mao = de.clone().lerp(ate, suave(u))));
    yield* dura(0.7);
    olho = null;
    yield* dura(0.9);
    mao = null;
    yield* dura(0.4);
  }

  // ══ A CHEGADA ══
  function* chegada(): Passo {
    // está escrevendo a primeira frase que escreveu diante do jogador, na Biblioteca. O último símbolo sai com o jogador já na sala
    const casa = (i: number) => C.casas[i + 1].c.z;
    for (const ins of escrevia) ins.hidden = false;
    escrevia[0].reveal();
    escrevia[1].reveal();
    olho = naCasa(3);
    yawQ = 0.3;
    zAlvo = z = limZ(casa(2) + 0.5);
    mao = naCasa(3, -0.12);
    jeito = 'giz';
    risca = 0.25;
    while (aqui < 2.2) yield;
    risca = 1;
    let k = -1;
    yield* dura(1.6, (u) => {
      escrevia[2].setReveal(0, u);
      mao = naCasa(3, -0.2 + 0.4 * u, 0.08 * Math.sin(relogio * 8));
      const q = Math.floor(u * 5);
      if (q !== k) {
        k = q;
        som('c5gizPonto', mao, 0.8);
      }
    });
    escrevia[2].reveal();
    risca = 0;
    mao = naCasa(3, 0.16, -0.1);
    // 1 · o jogador chega perto: a mão para, o capuz se vira
    while (!(ctx.here() && perto() < 3)) yield;
    mao = null;
    olho = null;
    ctx.dieReact('recua');
    ctx.dieLook(cabeca(), 12);
    yield* dura(0.8);
    // 2 · a manga nas três casas
    olho = naCasa(2);
    zAlvo = limZ(casa(0) + 0.45);
    yield* dura(0.35);
    som('c5mangaLonga', naCasa(2), 1);
    yield* dura(1.45, (u) => {
      const zq = casa(0) - 0.25 + (casa(2) - casa(0) + 0.5) * u;
      mao = V(FACE - 0.05, C.casas[0].c.y + 0.1 * Math.sin(u * 16), zq);
      zAlvo = limZ(zq + 0.45);
      escrevia.forEach((ins, i) => zq > casa(i) + 0.1 && some(ins));
    });
    for (const ins of escrevia) some(ins);
    mao = null;
    // 3 · dá lugar
    olho = null;
    yawQ = 0;
    yield* desliza(C.ponta);
    poTrilha.visible = true;
    if (!ctx.flag('licenca5dado') && ctx.die.state === 'hand') {
      // (quem deixou a s8 pela metade: é aqui que o dado o diz, uma vez no jogo)
      ctx.dieTalk([{ glyphs: C5_LICENCA.dado }], { quiet: true });
      ctx.milestone('licenca5dado');
      yield* dura(3);
    }
    // 4 · olha a fila vazia; depois, o jogador
    yield* oferece();
    pronto = true;
    ctx.milestone('sofa5');
  }

  // ══ A ESPERA ══ sem prazo. De vez em quando, a mão mostra a fila vazia outra vez; nada mais insiste
  function* roteiro(): Passo {
    if (!pronto) yield* chegada();
    let t = 0;
    for (;;) {
      const dt = yield;
      t += dt;
      const longe = distSofa() > 4.5;
      if (longe && !escreveu) {
        yield* palavra();
        t = 0;
      } else if (pend && mudouT > 1.2 && !longe && (mudouT > 5 || recuo > 0.45 || naTela(cabeca(), 0.94))) {
        yield* leitura();
        t = 0;
      } else if (t > 9 && !olho && !longe && lidas.every((q) => q === null)) {
        yield* oferece();
        t = 0;
      }
    }
  }
  const perto = () => Math.hypot(ctx.player.pos.x - HX, Math.max(0, C.norte - ctx.player.pos.z, ctx.player.pos.z - C.ponta - 0.4));
  const distSofa = () => Math.hypot(ctx.player.pos.x - HX, ctx.player.pos.z - MEIO);

  let cena: Passo | null = null;
  const comeca = () => {
    presente = true;
    scribe.group.visible = pesa.visible = true;
    poMeio.visible = true;
    pronto = ctx.flag('sofa5');
    escreveu = ctx.flag('sofa5palavra');
    z = zAlvo = pronto ? C.ponta : Z0;
    vz = 0;
    poTrilha.visible = pronto;
    olho = mao = null;
    ocupado = false;
    if (escreveu) letras(99);
    cena = roteiro();
    cena.next();
  };
  // ele se foi: o sofá vazio, o pó, a palavra
  const acaba = () => {
    foi = true;
    presente = false;
    cena = null;
    scribe.group.visible = pesa.visible = false;
    toco.visible = false;
    for (const ins of escrevia) some(ins);
    poMeio.visible = poTrilha.visible = true;
    if (!escreveu || gastaEm !== lang()) letras(99);
    escreveu = true;
    ctx.milestone('sofa5');
    ctx.milestone('sofa5palavra');
    ctx.milestone('sofa5fim');
  };
  // o jogador saiu da sala: o que estava no meio se conclui sem ele
  const saiu = () => {
    if (!presente || !pronto) return; // (quem não chegou perto: ele continua lá, escrevendo)
    if (ajuda && !voltou) {
      voltou = true; // (com a oferta por último, fica mais um pouco: quem volta ainda o encontra)
      if (ocupado && !escreveu) {
        letras(99);
        escreveu = true;
        ctx.milestone('sofa5palavra');
      }
      return;
    }
    acaba();
  };

  let ultima = 0;
  const update = (dt: number, time: number) => {
    if (gasta.visible && gastaEm !== lang() && !ocupado) letras(99);
    if (!presente && !foi) {
      if (!ctx.flag('nota5')) return; // (antes da nota, ninguém)
      if (ctx.flag('sofa5fim')) return acaba();
      comeca();
    }
    const para = ui.diaryOpen() || (ctx.paused() && !pensa) || ctx.dark() > 0.4;
    const passa = para ? 0 : dt;
    relogio += passa;
    const dormiu = time - ultima > 1.5 && ultima > 0;
    ultima = time;
    // (o jogador na sala)
    if (ctx.here()) {
      aqui += passa;
      fora = 0;
    } else {
      fora += dt;
      if (visto > 0 && (fora > 0.5 || dormiu)) {
        visto = 0;
        saiu();
      }
    }
    if (ctx.here()) visto = 1;

    // as casas: o aro acende fraco onde se lê um símbolo
    if (ctx.chalk.revision !== rev) {
      rev = ctx.chalk.revision;
      if (leFila()) {
        pend = lidas.some((q) => q !== null);
        mudouT = 0;
        perto0 = Math.abs(ctx.player.pos.x - FACE);
      }
    }
    mudouT += passa;
    recuo = Math.abs(ctx.player.pos.x - FACE) - perto0;
    C.casas.forEach((c, i) => (c.mat.opacity += ((lidas[i] ? 0.3 : 0) - c.mat.opacity) * Math.min(1, dt * 7)));

    // os pensamentos, um de cada vez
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
    // «Faltou uma letra.»: com a palavra pronta no meio da tela, de perto
    if (escreveu && !ctx.flag('sofa5faltou') && (!presente || !ocupado)) {
      const q = gasta.position;
      const ve = ctx.here() && !para && naTela(q, 0.965) && ctx.player.pos.distanceTo(q) < 7;
      faltouT = ve ? faltouT + passa : 0;
      if (faltouT > 0.8) pensamento(C5_SOFA.faltou, 'sofa5faltou', 0);
    }
    if (!presente || !cena) return;
    if (passa > 0) cena.next(passa);
    if (!presente) return;

    if (ctx.here()) {
      ctx.calaDado(3);
      if ((olhaD -= dt) < 0) {
        olhaD = 2;
        ctx.dieLook(cabeca(), 2.6);
      }
      ctx.temaEscrivao?.(ocupado ? 'calado' : 'mudo'); // (baixo, como na s6; cala quando ele lê; volta depois da resposta)
    }

    // ══ O CORPO ══ sentado de três quartos; desliza com peso; a mão vai aonde o roteiro diz
    const quer = Math.max(-VEL, Math.min(VEL, (zAlvo - z) * 2.6));
    vz += (quer - vz) * (1 - Math.exp(-passa * 5));
    z += vz * passa;
    if (passa > 0 && Math.abs(vz) > 0.1) som('c5assento', V(HX, C.assento.y, z), Math.abs(vz) / VEL); // (a túnica no banco, enquanto ele desliza)
    if (Math.abs(zAlvo - z) < 0.02 && Math.abs(vz) < 0.05) z = zAlvo;
    yaw += (yawQ - yaw) * (1 - Math.exp(-passa * 2.6));
    scribe.group.position.set(HX, C.assento.y - SENTA_Y * ESC, z);
    pesa.position.set(HX + 0.07, C.assento.y + 0.012, z);
    scribe.group.rotation.y = -(Math.PI / 2 + FORA); // (as pernas ficam como estão; quem se vira para a parede é o tronco)
    pose.peito = -1.6 * yaw;
    pose.walk = 0;
    pose.sit = 1;
    pose.banco = [C.assento.y, 0.2 / Math.cos(FORA)];
    const local = (p: THREE.Vector3) => scribe.group.worldToLocal(kit.group.localToWorld(tmp.copy(p)));
    const o = local(olho ?? ctx.player.pos);
    pose.headYaw = Math.max(-1.2, Math.min(1.2, Math.atan2(o.x, o.z)));
    pose.headPitch = Math.max(-0.35, Math.min(0.6, (1.62 - o.y) / Math.max(0.7, Math.hypot(o.x, o.z))));
    pose.lean = 0;
    pose.hold = pose.rest = 1;
    pose.restAt = [0.2, 1.08, 0.35];
    // (é o bico do giz, ou a palma, que chega à pedra: não o pulso. No colo, as duas pousadas nos joelhos)
    let D: Gesto = { forma: 'pousada', vira: VIRA.joelho };
    if (mao) {
      const m = local(mao);
      if (jeito === 'convida') {
        HA.set(m.x, m.y, m.z);
        D = { forma: 'palma', vira: { dedos: [-0.55, 0.1, 0.8], palma: [0.1, 1, -0.1], peso: 1 } };
      } else {
        const c = naPedra([m.x, m.y, m.z], doLado(1, 0, scribe.group.rotation.y), jeito);
        HA.set(...c.pulso);
        D = c.D;
      }
    } else {
      jeito = 'palma';
      HA.set(-0.18, 1.08, 0.35);
    }
    if (!!mao !== naPedraJa) (naPedraJa = !!mao), (ritmo = 2); // (parte devagar)
    ritmo += ((mao ? 8 : 4) - ritmo) * (1 - Math.exp(-dt * 5));
    H.lerp(HA, Math.min(1 - Math.exp(-dt * ritmo), (2 * dt) / Math.max(1e-6, H.distanceTo(HA)))); // (nunca a mais de 2 m/s: é um braço)
    pose.holdAt = [H.x, H.y + (risca ? 0.012 * Math.sin(relogio * 21) * risca : 0), H.z];
    pose.cotovelo = COTOVELO_FORA;
    pose.giz = D.forma === 'giz';
    pose.maos = { D, E: { forma: 'pousada', vira: espelho(VIRA.joelho) } };
    scribe.animate(dt, time, pose);
  };

  return {
    update,
    presente: () => presente && !foi,
    acaba,
    // (para a luz do fogo: desde a última sombra, ele saiu do lugar, ergueu ou baixou o braço, ou sumiu? Refazer o mapa custa a sala desenhada outra
    // vez: no máximo sete por segundo, deslizando, e nenhuma com ele quieto ou só riscando)
    mexeu: (dt: number) => {
      sombraT += dt;
      const braco = mao ? 1 : 0;
      if (sombraT < 0.14 || (Math.abs(z - sombraDe[0]) < 0.04 && braco === sombraDe[1] && presente === sombraDe[2])) return false;
      if (braco !== sombraDe[1] && sombraT < 0.5) return false; // (o braço leva meio segundo a chegar)
      sombraDe = [z, braco, presente];
      sombraT = 0;
      return true;
    },
    estado: () => ({ presente, pronto, ocupado, escreveu, z, zAlvo, lidas, pend, mudouT, naParede, ajuda, perto: perto(), dist: distSofa() }),
  };
}
