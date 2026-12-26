// OS SONS DO LUGAR NO CAPÍTULO 6 (sonoplasta; docs/cap6/som.md)
import type * as THREE from 'three';
import type { Ambience, Ctx } from '../types';

type Folha = { id: string; eixo: string; c: number; de: number; ate: number };
type Eco = { points: THREE.Object3D; passo: null | ((p: THREE.Vector3, pe: number, k: number) => void) };
const andou = new WeakSet<Ctx>(); // (s6) alguém já andou nesta sala
// (s6) ouvem-se passos lá dentro, para quem ainda não entrou? A s6 responde, a s5 pergunta: o corredor entre as duas é da s5
let naVisita: () => boolean = () => false;

// OS PASSOS DOS ECOS: no limite de ouvir, um eco de cada vez (o mais perto). Cada folha de pedra que ainda É, entre ele e quem ouve, abafa; a que não é não abafa
// nada. `folhas` = as lâminas da sala, e as paredes no meio dela (com um `id` que não se risca)
// (s6) `visita` = ouvem-se os dois mais perto dos que ANDAM (quem espera parado não cala ninguém), da sala inteira e um pouco mais alto: ali o jogador escuta quem passou
const ATE = 9; // (m)
export function passosDosEcos(ctx: Ctx, ecos: Eco[], folhas: Folha[], visita = false) {
  const J = ctx.player.pos;
  const ate = visita ? 21 : ATE;
  const longe = (v: THREE.Vector3) => Math.hypot(v.x - J.x, v.z - J.z);
  const tapa = (l: Folha, p: THREE.Vector3) => {
    if (ctx.nao.naoE(l.id)) return false;
    const [a, b, u, v] = l.eixo === 'x' ? [J.x, p.x, J.z, p.z] : [J.z, p.z, J.x, p.x];
    const m = u + ((v - u) * (l.c - a)) / (b - a || 1e-6);
    return a < l.c !== b < l.c && m > l.de && m < l.ate;
  };
  const em = new Map<Eco, number>(); // (quando cada um pisou por último)
  for (const q of ecos)
    q.passo = (p, pe, k) => {
      const d = longe(p);
      const t = performance.now();
      em.set(q, t);
      andou.add(ctx);
      if (d > ate) return;
      const perto = ecos.filter((o) => o !== q && (visita ? t - (em.get(o) ?? -1e9) < 700 : o.points.visible) && longe(o.points.position) < d).length;
      if (perto > (visita ? 1 : 0)) return;
      const n = folhas.filter((l) => tapa(l, p)).length;
      const vol = (visita ? 1.7 : 1) * (1 - d / ate) * k * [1, 0.6, 0.4][Math.min(2, n)];
      if (vol > 0.05) ctx.sfx('lugar4', `c6passo${n ? 'M' : 'L'}${pe}`, p, vol);
    };
}

// (s5) O ELEVADOR DA CIDADE, chamado a cada quadro com a altura da laje e para onde ela vai (0 = parada). Quem espera no outro andar a ouve chegar de longe.
// `eixo` = o meio do poço
export function somDoElevador(ctx: Ctx, eixo: THREE.Vector3, y0: number, y1: number) {
  const laje = eixo.clone();
  const alto = eixo.clone().setY(y1);
  const meio = (y0 + y1) / 2 + 0.7; // (onde o contrapeso cruza com ela)
  let ia = 0;
  let antes = NaN;
  return (dt: number, y: number, vai: number) => {
    const q = ctx.player.pos;
    const pes = ctx.feetY();
    laje.y = y;
    const v = 1 / (1 + (Math.hypot(laje.x - q.x, y - pes, laje.z - q.z) / 9) ** 1.6);
    const soa = (k: string, vol: number, at = laje) => vol > 0.02 && ctx.here() && ctx.sfx('lugar4', k, at, vol);
    const passou = (h: number) => antes < h !== y < h;
    if (vai && !ia) soa('c6sai', v);
    if (vai && ia) {
      const anda = Math.min(1, Math.abs(y - antes) / Math.max(1e-4, dt * 2.6)) * v * (1 - 0.5 * Math.max(0, Math.min(1, (y - y0 - 16) / (y1 - y0 - 18)))); // (perto do alto ela vai mais leve: a cidade aparece)
      soa('c6ferro', anda);
      soa('c6laje', anda);
      const longe = Math.abs(2 * (meio - y));
      if (longe < 6) soa('c6contra', v / (1 + (longe / 1.7) ** 2));
      if (passou(meio)) soa('c6cruza', v);
      // (subindo: a cidade, antes de se ver)
      if (vai > 0 && Math.abs(pes - y) < 1) {
        if (passou(y1 - 13)) soa('escrita', 0.4, alto);
        if (passou(y1 - 6)) soa('c6gente', 0.9, alto);
      }
    }
    if (!vai && ia) soa('c6para', v);
    ia = vai;
    antes = y;
  };
}
// (s5) O AR DELA: seco e de perto, como papel; nada se mexe, e de longe em longe uma folha de rocha estala. No poço, a cidade chega com a altura: a água dela, a caverna, alguém
// que escreve. São as mesmas gravações de lá, no nível de lá: quem entra na cidade já estava ouvindo a cidade
// Perto da porta do leste e no corredor dela, `saida`: alguém anda na sala seguinte, um passo por vez, e para no instante em que se cruza a porta de lá
export function arDoRetrato(ctx: Ctx, eixo: { x: number; z: number }, y0: number, y1: number, saida: { x: number; z: number }): Ambience {
  const PASSOS = 10;
  const quartos = Array.from({ length: PASSOS + 1 }, (_, i) => ({ windTone: 0.1, caverna: (0.03 * i) / PASSOS, verbLP: 3000 + (2600 * i) / PASSOS, sizeK: 0.7 + (0.4 * i) / PASSOS, nearK: 0.8 }));
  // (os dois andam e param, um depois do outro: sempre há um andando)
  const aPorta = (s: number) => (performance.now() / 1000 + s) % 9 < 6 && ctx.player.pos.x > saida.x - 3.5 && Math.abs(ctx.player.pos.z - saida.z) < 3 && naVisita();
  const sobe = (f: number) => Math.max(0, Math.min(1, (f - y0 - 8) / (y1 - y0 - 8)));
  return {
    size: (_x, _z, f) => 0.36 + 0.44 * sobe(f),
    get quarto() {
      return quartos[Math.round(sobe(ctx.feetY()) * PASSOS)];
    },
    fontes: [
      { som: 'canal', x: eixo.x - 6, y: y1 + 1, z: eixo.z - 4, r: 26, v: 0.52, lp: 1200 },
      { som: 'queda', x: eixo.x - 9, y: y1, z: eixo.z - 6, r: 28, v: 0.38, lp: 700 },
    ],
    raros: [
      { som: 'c6seco', cada: [26, 65], quando: () => ctx.feetY() < y0 + 6 },
      { som: 'escrita', cada: [9, 24], x: eixo.x - 6, y: y1 + 1.5, z: eixo.z - 3, r: 18, v: 0.6 },
      { som: 'c6gente', cada: [17, 38], x: eixo.x - 6, y: y1 + 1.5, z: eixo.z - 5, r: 18, v: 0.9 },
      { som: 'c6andaA', cada: [0.56, 0.6], x: saida.x + 11.6, y: 1, z: saida.z + 1, r: 26, v: 2.2, quando: () => aPorta(0) },
      { som: 'c6andaB', cada: [0.66, 0.7], x: saida.x + 15, y: 1, z: saida.z - 1, r: 26, v: 2.2, quando: () => aPorta(4) },
    ],
  };
}

// (s6) O AR ENCANADO entre as lâminas em fila: um fio, por cima delas, e mais por onde uma deixou de ser; e o eco do canto, que não anda, se ajeita de vez em
// quando. Os passos que se ouvem antes de entrar (`arDoRetrato`) são só enquanto ninguém andou na frente do jogador
export function arDaVisita(ctx: Ctx, laminas: Folha[], canto: { x: number; z: number }, resolvida: () => boolean): Ambience {
  naVisita = () => !andou.has(ctx) && !resolvida();
  return {
    size: 0.6,
    quarto: { windTone: 0.12, caverna: 0, shaft: 0.22, shaftT: 0.05 },
    get fontes() {
      return [
        { som: 'sopro' as const, x: 1.4, y: 6, z: -18.5, ate: [1.4, 6, -2] as [number, number, number], r: 12, v: 0.1 },
        ...laminas.filter((l) => ctx.nao.naoE(l.id)).map((l) => {
          const m = (l.de + l.ate) / 2;
          return { som: 'sopro' as const, x: l.eixo === 'x' ? l.c : m, y: 1.6, z: l.eixo === 'x' ? m : l.c, r: 9, v: 0.2 };
        }),
      ];
    },
    raros: [
      { som: 'c6canto', cada: [38, 85], x: canto.x, y: 0.6, z: canto.z, r: 7 },
    ],
  };
}

// (s9) O FOGO É O ASSUNTO: além do crepitar de todos (engine/lights.ts), cada braseiro aceso estala no lugar dele, na altura dele; o que se risca, ou esfria, deixa de estalar.
// `ouve()`, a cada quadro: o que se calou, o que voltou, o que esfriou sozinho (no escuro da Casa, nada)
type Fogo = { b: { bowl: THREE.Vector3 }; arde(): boolean; aceso(): boolean };
// (`leva` = nesta sala a Troca leva o fogo de um para o outro, e já tem o som dela: aqui nenhum esfria sozinho)
export function osFogos(ctx: Ctx, fogos: Fogo[], leva = false) {
  const ardia = fogos.map((f) => f.arde());
  const era = fogos.map((f) => f.aceso());
  const ouve = () =>
    fogos.forEach((f, i) => {
      const [arde, aceso] = [f.arde(), f.aceso()];
      const k = arde === ardia[i] ? '' : !arde ? (aceso ? 'fogoCala' : leva ? '' : 'fogoMorre') : era[i] ? 'fogoVolta' : ''; // (o que o dado acende já tem o som dele)
      ardia[i] = arde;
      era[i] = aceso;
      if (!k || ctx.dark() > 0 || !ctx.here()) return;
      const q = ctx.player.pos;
      ctx.sfx('cap6', k, f.b.bowl, 1 / (1 + (Math.hypot(f.b.bowl.x - q.x, f.b.bowl.z - q.z) / 11) ** 2));
    });
  const ar: Ambience = {
    size: 0.6,
    semMusica: true,
    quiet: true,
    quarto: { windTone: 0.05, caverna: 0, verbLP: 3600, sizeK: 0.9, nearK: 1, shaft: 0.14, shaftT: 0.08 },
    raros: fogos.map((f, i) => ({ som: `c6brasa_${i}`, cada: [1.7 + 0.23 * i, 4.6 + 0.37 * i] as [number, number], x: f.b.bowl.x, y: f.b.bowl.y, z: f.b.bowl.z, r: 19, quando: f.arde })),
  };
  return { ouve, ar };
}

// (s10) O RELÓGIO: o peso desce pela coluna em 12 s, um dente a cada 1,5 s; ouve-se do pátio inteiro, e do campo, mais longe. `falta` = os segundos até a batida
export function oPeso(ctx: Ctx, em: THREE.Vector3) {
  let antes = -1;
  return (falta: number) => {
    const k = Math.floor((12 - falta) / 1.5 + 1e-6); // (0 = lá no alto)
    if (k !== antes && k > 0 && k < 8 && antes >= 0) ctx.sfx('lugar4', `c6contaDente_${k - 1}`, em, daMaquina(ctx, em));
    antes = k;
  };
}
export const daMaquina = (ctx: Ctx, em: THREE.Vector3) => 1 / (1 + (Math.hypot(em.x - ctx.player.pos.x, em.z - ctx.player.pos.z) / 13) ** 2);
// O LUGAR DELA: grande e alto. O ar passa por cima do campo dos dados, e de longe em longe um deles assenta na terra; os três parados se ajeitam, um de cada vez
export function arDoCampo(ecos: number[][], y: number): Ambience {
  return {
    size: 0.85,
    semMusica: true,
    quiet: true,
    quarto: { windTone: 0.08, caverna: 0.012, verbLP: 3000, sizeK: 1.1, nearK: 0.7, shaft: 0.24, shaftT: 0.12 },
    fontes: [{ som: 'sopro', x: -6, y: 6, z: -15, ate: [8, 6, -15], r: 18, v: 0.18, lp: 800 }],
    raros: [
      { som: 'c6campo', cada: [38, 95], x: 2, y: 2, z: -15, r: 30 },
      ...ecos.map(([x, z], i) => ({ som: 'c6canto', cada: [40 + 9 * i, 100 + 7 * i] as [number, number], x, y: i < 2 ? y + 0.6 : 0.6, z, r: 7 })),
    ],
  };
}

// (s11) O POÇO DE 26 m: o som do lugar muda com a altura. No fundo, abafado, e a pedra devolve cada passo; subindo, a sala se abre e começa a ventar; no alto, a boca do abismo. Aberta, por
// ela entram a queda d'água e o ar de lá, no nível de lá: quem sai por ela já os estava ouvindo. `boca` = onde ela está
export function arDoCastelo(ctx: Ctx, topo: number, boca: { x: number; z: number }, aberta: () => boolean): Ambience {
  const N = 11;
  const h01 = (f: number) => Math.max(0, Math.min(1, f / topo));
  const quartos = Array.from({ length: N + 1 }, (_, i) => {
    const u = i / N;
    return { windTone: 0.05 + 0.17 * u * u, caverna: 0.02 * u * u, verbLP: 1700 + 2900 * u, sizeK: 0.85 + 0.3 * u, nearK: 1 - 0.3 * u, shaft: 0.42 - 0.22 * u, shaftT: 0.13 };
  });
  const naBoca = (x: number, z: number, f: number) => (aberta() ? Math.max(0, 1 - Math.hypot(x - boca.x, z - boca.z, f - topo) / 9) : 0);
  return {
    size: (_x, _z, f) => 0.42 + 0.48 * h01(f),
    semMusica: true,
    quiet: true,
    get quarto() {
      return quartos[Math.round(h01(ctx.feetY()) * N)];
    },
    wind: (x, z, f) => 0.1 * Math.max(0, (h01(f) - 0.4) / 0.6) ** 1.5 + 0.06 * naBoca(x, z, f),
    get fontes() {
      return [
        { som: 'sopro' as const, x: boca.x, y: topo + 2, z: boca.z, r: 20, v: aberta() ? 0.4 : 0.2 },
        ...(aberta() ? [{ som: 'queda' as const, x: boca.x, y: topo + 1.5, z: boca.z, r: 15, v: 0.3, lp: 2200 }] : []),
      ];
    },
    raros: [{ som: 'c6carta', cada: [30, 80], x: 0, y: topo - 4, z: boca.z + 4, r: 34, quando: () => ctx.feetY() < topo - 3 }],
  };
}

// (s12) AS FOLHAS FINAS: a mais quieta das salas com fogo. Um fogo só, que estala devagar, e os que olham, que de longe em longe se ajeitam, cada um de onde está: como em qualquer outra sala
// `ouve(fogo atrás de um lado?, folhas riscadas)`, a cada quadro: a luz que passou para trás das folhas, ou que saiu de lá
export function arDaSeda(ecos: number[][], fogos: Fogo[]): Ambience {
  return {
    size: 0.46,
    semMusica: true,
    quiet: true,
    quarto: { windTone: 0.03, caverna: 0, verbLP: 4400, sizeK: 0.9, nearK: 1, shaft: 0.14, shaftT: 0.07 },
    raros: [
      ...fogos.map((f, i) => ({ som: `c6brasa_${i}`, cada: [2.6 + 0.4 * i, 7.5 + i] as [number, number], x: f.b.bowl.x, y: f.b.bowl.y, z: f.b.bowl.z, r: 17, quando: f.arde })),
      ...ecos.map(([x, z], i) => ({ som: 'c6canto', cada: [42 + 9 * i, 105 + 8 * i] as [number, number], x, y: 0.6, z, r: 8 })),
    ],
  };
}
export function asFolhas(ctx: Ctx, fogos: Fogo[], onde: THREE.Vector3[]) {
  const de = osFogos(ctx, fogos, true);
  let antes = fogos.map((f) => f.arde());
  const longe = (p: THREE.Vector3) => 1 / (1 + (Math.hypot(p.x - ctx.player.pos.x, p.z - ctx.player.pos.z) / 9) ** 2);
  return (fora: boolean[]) => {
    de.ouve();
    const agora = fogos.map((f) => f.arde());
    const [sobe, desce] = [agora.some((v, i) => v && !antes[i]), agora.some((v, i) => !v && antes[i])];
    antes = agora;
    if ((!sobe && !desce) || ctx.dark() > 0 || !ctx.here()) return;
    const meio = onde[onde.length >> 1];
    if (!sobe) return ctx.sfx('cap6', 'folhaApaga', meio, longe(meio));
    ctx.sfx('cap6', 'folhaLuz', meio, longe(meio));
    onde.forEach((p, i) => !fora[i] && ctx.sfx('cap6', `folhaAcende_${i}`, p, longe(p)));
  };
}

// (s7) O AR DA MÁQUINA: um recinto de pedra com um fogo só. Das três bocas desce um fio de ar, e o ferro das portinholas, morno, estala de longe em longe (nunca durante a leitura)
export function arDasLeis(pocos: number[], x: number, parada: () => boolean): Ambience {
  return {
    size: 0.46,
    quarto: { windTone: 0.06, caverna: 0, verbLP: 3400, sizeK: 0.8, nearK: 1, shaft: 0.12, shaftT: 0.09 },
    fontes: [{ som: 'sopro', x, y: 5.4, z: pocos[0], ate: [x, 5.4, pocos[pocos.length - 1]], r: 10, v: 0.14 }],
    raros: [{ som: 'c6ferroFrio', cada: [32, 80], x, y: 3.2, z: pocos[1], r: 15, quando: parada }],
  };
}

// (s8) O VARAL: com os dois ali, nada soa além deles (o giz dela é o que se ouve do lugar). Depois que se vão, falta o giz: só uma lâmina que assenta, raro
export function arDoVaral(aqui: () => boolean): Ambience {
  return {
    size: 0.52,
    quiet: true,
    semMusica: true,
    silencio: aqui,
    quarto: { windTone: 0.03, caverna: 0, verbLP: 5000, sizeK: 1, nearK: 1, shaft: 0.18, shaftT: 0.06 },
    raros: [{ som: 'c6lencol', cada: [35, 90] }],
  };
}
// O GIZ DELA. Até 4,5 m, o do Sofá, igual. Dali para longe ele chega pela sala, mais baixo e mais escuro, e ainda se ouve da porta, a 19 m; as lâminas no meio (`livre` = nenhuma) o
// abafam um pouco mais
export function gizDeLonge(ctx: Ctx, livre: (x: number, z: number) => boolean) {
  return (at: THREE.Vector3) => {
    const q = ctx.player.pos;
    if (!ctx.here()) return;
    const d = Math.hypot(at.x - q.x, at.z - q.z);
    if (d < 4.5) return ctx.sfx('lugar4', 'c5gizPonto', at, 0.8);
    const l = livre(q.x, q.z);
    ctx.sfx('lugar4', l ? 'c6gizL' : 'c6gizM', at, 1 / (1 + (d - 4.5) / 22));
  };
}

// (s13, «Nem Ninguém») O SILÊNCIO MAIS FUNDO DO JOGO, mas de um lugar: do ar, um resto que quase não se ouve; e quatro paredes lisas que devolvem o passo do jogador, claro e repetido
export function arDaFolha(): Ambience {
  return {
    size: 0.62,
    quiet: true,
    semMusica: true,
    silencio: () => true,
    quarto: { windTone: 0.008, caverna: 0, dripBase: 0, verbLP: 6800, sizeK: 1.15, nearK: 1.5, shaft: 0.32, shaftT: 0.07, passos: 12 },
  };
}
// (s14, «Passo Curto») a mesma pedra, um pouco maior e mais mansa: o passo dele tem de se ouvir como o de alguém, e o giz, de perto
export function arDoLimiar(aqui: () => boolean): Ambience {
  return {
    size: 0.56,
    quiet: true,
    semMusica: true,
    silencio: aqui,
    quarto: { windTone: 0.015, caverna: 0, dripBase: 0, verbLP: 5200, sizeK: 1, nearK: 1.2, shaft: 0.2, shaftT: 0.085, passos: 4 },
  };
}

// (s15, «Vinte Passos») VINTE E TRÊS METROS DE ESCRITA, e nenhuma música até o altar: o ar parado, e o teto que devolve tudo 0,13 s depois. Em cima, pela fresta, entra um fio de ar: quem sobe
// ouve-o chegar, e mais quando ela alarga. De longe em longe, um grão solta-se lá do alto (nunca depois de um gesto, nem com a Casa a ouvir, nem com a música)
export function arDosPassos(fresta: { x: number; y: number; z: number }, larga: () => boolean, quieta: () => boolean, fogo: Ambience): Ambience {
  return {
    size: 0.9,
    quiet: true,
    semMusica: true,
    quarto: { trickle: 0, trickleNear: 0, dripBase: 0, air: 0, windTone: 0.035, caverna: 0.003, verbLP: 4600, sizeK: 1.1, nearK: 1, shaft: 0.3, shaftT: 0.134 },
    get fontes() {
      return [{ som: 'sopro' as const, ...fresta, r: 19, v: larga() ? 0.32 : 0.16 }];
    },
    raros: [...(fogo.raros ?? []), { som: 'c6alto', cada: [45, 110] as [number, number], x: -6, y: 12, z: -9, r: 26, quando: quieta }],
  };
}
// O QUE A PORTA FAZ. As duas pedras de um arco, na ordem em que estão na porta: a troca de volta soa ao contrário da de ida. De longe, mais baixo (do alto da escada, 3 dB)
const PEDRAS15 = ['escuro', 'fogo', 'dizer', 'tempo', 'sino']; // i18n-ok (ids: a ordem de PEDRA15, audioCap6.ts)
export function aPorta(ctx: Ctx, em: THREE.Vector3) {
  const longe = () => 1 / (1 + (Math.hypot(em.x - ctx.player.pos.x, em.z - ctx.player.pos.z) / 13) ** 2);
  const par = (porta: string[], a: string, b: string) => [a, b].sort((x, y) => porta.indexOf(x) - porta.indexOf(y)).map((w) => PEDRAS15.indexOf(w)).join('_');
  return {
    fala: (porta: string[], a: string, b: string, arco: THREE.Vector3) => a !== b && ctx.sfx('cap6', `arcoFala_${par(porta, a, b)}`, arco),
    troca: (porta: string[], a: string, b: string) => ctx.sfx('cap6', `pedras_${par(porta, a, b)}`, em, longe()),
    presa: (porta: string[], a: string, b: string) => ctx.sfx('cap6', `presa_${par(porta, a, b)}`, em, longe()),
    abre: () => ctx.sfx('door', 'muro', em),
  };
}
