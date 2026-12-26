// CAPÍTULO 5 · SALA 13 · O ABISMO (docs/cap5/planta.md §§1, 5 e 6; DESIGN.md §§282 e 284). A peça inteira é ../abismo.ts, nas coordenadas desta sala
// (y 0 = o chão do fundo, -128; z 0 = a parede do sul; z -26 = a do norte, onde fica a beira da s4).
// CENA JOGÁVEL, sem puzzle (docs/cap5/puzzles.md §13): entra-se pela boca do tobogã (s12), escorrega-se pela calha atrás do Escrivão até o lago, e sai-se pela
// porta do fundo (s14). O fundo da calha leva; a beirada de pedra, do lado da parede, anda-se para baixo e para cima: é por ela que se volta. A gema 2 fica no
// desvio. Tudo isso está em c5abismoCena.ts; a regra, em ../escorregaRegra.js.
// OS SETE TÍTULOS A GIZ («já está escrito») moram aqui, na parede, em cima de cada boca: `AUTOS_ABISMO`, nos lugares de `TITULOS`.
import * as THREE from 'three';
import { AB, LINHA, calhaPerto, curvaDoSul, fundoY, makeAbismo, TITULOS, type BocaId } from '../abismo';
import { makeEco, type EcoPose } from '../ecos';
import { usePalette } from '../fundo';
import { makeInscription } from '../inscription';
import { Kit } from '../kit';
import { CAP6, planPlace } from '../plan';
import { bocaDentro } from './c6boca';
import { portaoPequeno } from './c6portao';
import type { Box, Ctx, Room } from '../types';
import { T } from '../../i18n';
import { arteDaDescida } from './c5abismoArte';
import { cenaDescida, descida, desvio, noS, riscos } from './c5abismoCena';
import { lugarDoAbismo, somDaDescida } from './c5abismoSom';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// `riscos`: as palavras pintadas no fundo da calha (`s` = metros desde a boca, `comp` = o comprimento). `tranca` e `nicho`: o meio (x, y, z), na parede do oeste
const SALA = {
  "sala": "O Abismo",
  "riscos": [
    {"palavra": "dado", "s": 12.0, "comp": 5.4},
    {"palavra": "acima", "s": 34.0, "comp": 5.4},
    {"palavra": "abaixo", "s": 50.6, "comp": 3.4}
  ],
  "desvio": {"tranca": [-12.2, 5.75, -17.6], "nicho": [-12.55, 5.75, -16.2], "resposta": [6, 5], "gema": "desvio"},
  "cena": {"espera": 6.8, "some": 32.0, "giz": 6.6, "risco": [7.0, 21.0]},
  "custo": {"clique": 0.45, "tentar": 1.5, "recusa": 5, "voltar": 3, "pensar": 600}
}; // fim da SALA

// (narrador, docs/cap5/textos.md §2: um símbolo ou dois por boca, e cada um é verdade quando se chega lá)
const AUTOS_ABISMO: Record<BocaId, string> = { s6: 'ficar', s8: 'esperar', s12: 'alguem', s13: 'vir', s14: 'pousar', portao6: 'pequeno', boca6: 'dentro' };

// (o traço: onde o desenho tem peças juntas, o anel de FICAR e a ponta de VIR, mais fino, para não se fecharem de longe)
const TRACO: Partial<Record<BocaId, number>> = { s6: 1.8, s8: 2, s14: 2.6 };
// (o tamanho do símbolo, quando não é a altura do lugar: FICAR só risca o terço do meio da célula)
const CELULA: Partial<Record<BocaId, number>> = { s6: 6.6 };

// OS QUATRO BRASEIROS, na ordem da descida: quem os manda acender e apagar é a s12 (rooms/c5parapeito.ts), que se monta antes; o abismo obedece quando se vê
export const FOGOS_S12 = { on: [false, false, false, false], quieto: true };
// longe da boca do tobogã, já lá embaixo: a s12 não se desenha (`vistaSeguinte` dela), e a boca volta a ser o fundo escuro de sempre
export const LONGE_DA_BOCA = { v: false };
// quem está na s14 de costas para a porta da entrada: o abismo não se desenha atrás dele (c5cinzafria.ts)
export const DE_COSTAS_NA_S14 = { v: false };

// onde o dado bate, para quem o atira da beira (nas coordenadas do abismo): as quatro paredes, o teto e o meio-tubo da calha
export function dadoNoAbismo(p: THREE.Vector3, v: THREE.Vector3, e: number, R: number) {
  const bate = (eixo: 'x' | 'y' | 'z', lim: number, s: 1 | -1) => {
    if ((p[eixo] - lim) * s <= 0) return;
    p[eixo] = lim;
    if (v[eixo] * s > 0) v[eixo] *= -e;
  };
  bate('x', AB.X1 - R, 1);
  bate('x', AB.X0 + R, -1);
  bate('z', AB.Z1 - R, 1);
  bate('y', AB.TETO - 1.6 - R, 1);
  const c = calhaPerto(p.x, p.z);
  const y = c.y + Math.min(1.1, c.lat * c.lat) * 0.7;
  if (!c.fora && Math.abs(c.lat) < 1.5 && p.y < y + R && p.y > y - 0.9 && v.y < 0) {
    p.y = y + R;
    v.y *= -e;
  }
}

export function buildC5Abismo(ctx: Ctx): Room {
  usePalette(5);
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const kit = new Kit('crypt');
  kit.lively = true;
  const com6 = CAP6 && !!planPlace('Papel em Pé'); // i18n-ok (a chave da sala; sem ?cap6=1, o portão PEQUENO é uma parede com barras, como sempre)
  const comBoca = CAP6 && !!planPlace('Pescoço Duro'); // i18n-ok (a chave da sala; sem ela, a boca «DENTRO» é o fundo escuro de sempre)
  const ab = makeAbismo(kit, ctx, { abertas: ['s6'], tampas: com6 ? ['s13', 's14', 's12', 'portao6', ...(comBoca ? (['boca6'] as const) : [])] : ['s13', 's14', 's12'], portao: com6 }); // (a porta no fim da varanda dá mesmo na s6)
  for (const [id, palavra] of Object.entries(AUTOS_ABISMO) as [BocaId, string][]) {
    const { p, n, h } = TITULOS[id];
    const ins = makeInscription(kit.group, { words: [palavra], x: p.x + n[0] * 0.07, y: p.y, z: p.z + n[1] * 0.07, nx: n[0], nz: n[1], size: CELULA[id] ?? h * 0.95, age: 0.15, seed: 5400 + id.length * 7, chalk: true, longe: TRACO[id] ?? 3.3 }, []);
    ins.chalk = true;
    if (id === 's13') ins.autos = true; // (é o título desta sala: o motor não escreve outro em cima do arco)
    for (const { mesh, mat } of ins.panels) {
      // (o giz se lê a 30 m, com a pedra em volta quase no escuro: mais claro que o das paredes de perto, e a névoa não o come)
      mat.emissive.set(0xb8b6cc);
      mat.fog = false;
      if (n[1]) {
        const { width, height } = (mesh.geometry as THREE.PlaneGeometry).parameters;
        mesh.geometry.dispose();
        const g = new THREE.PlaneGeometry(width, height, 10, 1);
        const q = g.attributes.position;
        for (let i = 0; i < q.count; i++) q.setZ(i, curvaDoSul(mesh.position.x - q.getX(i))); // (a parede do sul olha para -z: o x da placa corre ao contrário)
        mesh.geometry = g;
      }
    }
    kit.inscriptions.push(ins);
  }
  // OS ECOS JUNTO DO LAGO: quatro, parados, de frente para a água (vistos da beira, pequenos lá embaixo). A pedra seca só existe a leste e no monte onde a
  // calha acaba: três na margem, dois deles lado a lado, e um sentado na ponta do monte, de frente para a queda
  const olha: EcoPose = { lean: 0.08, head: 0.4, armR: [0.06, 0.05, 0.12], armL: [0.06, 0.05, 0.12] };
  const agacha: EcoPose = { sit: 0.9, seat: 0.3, lean: 0.35, head: 0.5, armR: [0.8, 0.1, 0.4], armL: [0.8, 0.1, 0.4] };
  const ecos = ([[5.4, -15.6, -1, -0.15, 0], [5.9, -14.3, -1, 0.1, 0], [0.4, -13.0, 0.1, -1, 1], [4.7, -6.6, -1, 0.35, 0]] as const).map(([x, z, dx, dz, senta], i) => {
    const p = senta ? agacha : olha;
    const fig = makeEco({ x, y: fundoY(x, z), z, yaw: Math.atan2(dx, dz), keys: [[0, p], [0.55, { ...p, head: (p.head ?? 0) - 0.12, headYaw: 0.18 * (i % 2 ? 1 : -1) }]], period: 9 + i, delay: i * 2.3, n: 600, seed: 5500 + i * 13, gain: 5, limbs: 1.2, color: 0xd8d4ec });
    fig.points.scale.setScalar(1.25); // (vistos de 30 m: um quarto maiores que gente, para a silhueta não se desfazer. A s13, de perto, decide)
    kit.group.add(fig.points);
    return fig;
  });
  // ══ A DESCIDA ══
  const boxes: Box[] = [];
  const p6 = com6 ? portaoPequeno(kit, ctx, ab, boxes) : null;
  const b6 = comBoca ? bocaDentro(kit, ctx, ab, boxes) : null;
  const calha = descida(ab, p6 && b6 ? (x, z, pes) => p6.chao(x, z, pes) ?? b6.chao(x, z, pes) : p6?.chao);
  const pinta = riscos(kit, ab, SALA.riscos);
  const cena = cenaDescida(kit, ctx, ab, SALA.cena as Parameters<typeof cenaDescida>[3]);
  kit.bake();
  const tranca = desvio(kit, ctx, ab, SALA.desvio, boxes); // (depois do `bake`: ela inteira se esconde de quem olha de outra sala)
  const arte = arteDaDescida(kit, ctx, ab);
  let dentro: boolean | null = null;
  const mostra = (on: boolean) => {
    if (on === dentro) return;
    dentro = on;
    pinta.mostra(on);
    tranca.mostra(on);
    if (!on) cena.larga();
  };
  // (de fora, e de longe, o fundo escuro de sempre; de dentro, chegando perto, a passagem)
  const passagens = (on: boolean) => {
    const p = ctx.player.pos;
    LONGE_DA_BOCA.v = on && (ctx.feetY() < 8 || p.z < -12);
    if (ab.tampas.s13) ab.tampas.s13.visible = !on || LONGE_DA_BOCA.v;
    if (ab.tampas.s12) ab.tampas.s12.visible = !on || !janelaDeBaixo(); // (dentro, a galeria pintada; diante da boca, a de verdade)
    if (ab.tampas.s14) ab.tampas.s14.visible = !on || !perto14();
  };
  const janelaDeBaixo = () => LONGE_DA_BOCA.v || ctx.player.pos.z < -2.2;
  const perto14 = () => !DE_COSTAS_NA_S14.v && !calha.indo() && ctx.player.pos.x > 5 && ctx.player.pos.x < 18.8 && ctx.feetY() < 4; // (lá em cima, na boca, o `x` é o mesmo; e quem escorrega passa ali de costas para a porta)
  const soaDescida = somDaDescida(ctx, LINHA[LINHA.length - 1].s);
  const fogos = [false, false, false, false]; // (o que já se fez do que a s12 mandou)
  mostra(false);
  passagens(false);
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c5abismo = { ab, noS, SALA, indo: calha.indo, cena: cena.fase, tranca: () => ({ linhas: tranca.linhas(), aberta: tranca.aberta(), pega: tranca.nicho.taken }), acende: (on: boolean) => ab.braseiros.forEach((_, i) => ab.acende(i, on, true)) };

  return {
    chapter: 5,
    name: 'O Abismo', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('O chão fica para depois.', 'The floor comes later.', 'El suelo queda para después.'), // (narrador, docs/cap5/textos.md)
    theme: 'crypt',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: AB.Z0,
    entranceZ: 0,
    entranceY: AB.PARAPEITO,
    // (a sala seguinte só se desenha para quem está diante da porta do fundo, e esta, dela, só de cima do patamar: de longe, a porta é um corredor escuro)
    vistaSeguinte: perto14,
    saidaLarga: 'boca',
    exit: { x: AB.X1, z: -12, dx: 1, dz: 0 },
    entry: { x: 8, z: 0, dx: 0, dz: -1 },
    start: V(8, AB.PARAPEITO, -0.6),
    startYaw: -0.08,
    // (a câmera corta em 40 m: a névoa fecha antes, e o corte nunca se vê)
    fog: { color: '#0a0814', near: 27, far: 39.2 },
    ambient: { color: 0x6e6890, intensity: 1.0 },
    boxes: [...boxes, ...kit.boxes],
    rects: () => [...(p6?.rects() ?? []), ...(b6?.rects() ?? [])],
    links: p6 ? [p6.link, ...(b6 ? [b6.link] : [])] : undefined,
    ritmo: b6 ? (x, z, pes) => (b6.sobe(x, z, pes) ? 0.6 : 1) : undefined,
    ambience: lugarDoAbismo(() => !!calha.indo() || cena.emCena()),
    surfaceAt: (x, z) => (fundoY(x, z) < AB.AGUA ? 'water' : 'stone'),
    onStep(_k, x, z) {
      if (ab.molhado(x, z, fundoY(x, z))) ab.anel(x, z);
    },
    clampDie: dadoNoAbismo,
    clampPlayer: (p) => calha.prende(p, ctx.feetY()),
    leva: calha.leva,
    interactables: [tranca.interage, tranca.nicho.interactable],
    bonus: () => tranca.nicho.taken,
    groundY: (x, z, pes) => calha.chao(x, z, pes ?? 0) ?? fundoY(x, z),
    dieFloor: (x, z) => fundoY(x, z),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      p6?.update(dt);
      b6?.update(dt);
      FOGOS_S12.on.forEach((on, i) => {
        if (on !== fogos[i]) ab.acende(i, (fogos[i] = on), FOGOS_S12.quieto);
      });
      ab.update(dt, t);
      for (const e of ecos) e.update(t);
      mostra(ctx.here());
      passagens(ctx.here());
      const v = calha.indo();
      arte.anda(dt, t, ctx.here(), ab.braseiros.filter((b) => b.lit).length, v, janelaDeBaixo());
      if (v) cena.frente(v.s);
      soaDescida(dt, v);
      cena.update(dt, t);
      tranca.update(dt, t);
    },
    reset: tranca.limpa,
    recomecar: tranca.limpa,
    estado: () => ({ tranca: tranca.linhas() }),
    isSolved: () => true,
    skip() {},
    dispose: () => ab.dispose(),
  };
}
