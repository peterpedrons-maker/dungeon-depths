// A VOLTA A «O ARQUIVO ALTO» (a gema 4 do capítulo 6, o segredo de volta; docs/cap6/gema4.md, docs/cap6/puzzles.md; a regra: ../arquivoVoltaRegra.js).
// Só existe com ?cap6=1 e o NÃO no dado (`c2arquivo.ts`: `VOLTA`); só acorda com a s10 resolvida e o jogador fora dela. Sem isso, nada daqui é montado.
// As doze tábuas estão outra vez de pé, com a porta aberta. O dado parado na balança é um DESCANSO: o de Peso num prato, ou o do NÃO cravado numa tábua. A cada
// descanso com cinza nova, a LAJE atrás da estela desce um entalhe, certo ou errado. Ela é alta: a cabeça passa por cima da estela, e da balança vê-se
// descer. No quarto, a Casa julga os quatro. A janela da laje fica então à frente do nicho, nas costas da estela, que uma tábua de boato fecha.
// A forma das peças é a de c2arquivoVoltaArte.ts (cenógrafo); aqui ficam a regra, as medidas e o que se toca.
import * as THREE from 'three';
import type { Kit } from '../kit';
import type { PesoMats } from '../peso';
import type { Roberval } from '../pesoRoberval';
import type { Inscription } from '../inscription';
import { makeGemNiche } from '../firegrid';
import { aceita, conta, ENTALHES, type Descanso, type SalaArquivo } from '../arquivoVoltaRegra';
import { chamaDoNicho, lajeArte, nichoArte, poDaLaje, trilhosArte, type MatsVolta } from './c2arquivoVoltaArte';
import type { Box, Ctx, Interactable, Rect, Riscavel } from '../types';

export const GEMA6 = 'arquivo';
// a laje: a altura da janela e do nicho, o passo de um entalhe, a cabeça (tudo em metros, locais da sala)
// prettier-ignore
const V6 = { x: -0.3, nicho: 1.4, passo: 0.24, meia: 0.58, pe: 0.02, topo: 3.1, folga: 0.42, grossa: 0.14, vao: [0.37, 0.43], desce: 0.9, pesa: 1.4, le: 0.6 };

export interface TabuaVolta {
  i: number;
  x: number;
  y0: number;
  z: number;
  w: number;
  h: number;
  e: number;
  mesh: THREE.Mesh;
  ins: Inscription;
  state: 'pe' | 'fogo' | 'cinza';
  box: Box;
}
export interface VoltaArquivo {
  readonly acordada: boolean; // as doze de pé, ou o quarto descanso aceite
  readonly armada: boolean; // o Fogo queima, o dado pesa
  readonly aberta: boolean; // aceite: o nicho à vista
  salvo(): void; // um jogo que já vinha com a sala resolvida
  recomeca(): void;
  update(dt: number, t: number): void;
  toqueFogo(p: THREE.Vector3, R: number): void; // o dado de Fogo na tábua do nicho
  riscaveis(): Riscavel[];
  boxes: Box[];
  rects(): Rect[];
  interactables: Interactable[];
  estado(): Record<string, unknown>;
}
export interface VoltaDeps {
  kit: Kit;
  ctx: Ctx;
  M: PesoMats;
  S: SalaArquivo & { solucao: { queimar: number[]; lado: string } };
  frases: TabuaVolta[];
  bal: Roberval;
  crime: { box: Box; grupo: THREE.Object3D; ins: Inscription };
  estela: { z: number }; // (as costas dela)
  arte: Omit<MatsVolta, 'M'>;
  confirmadas: { id: string; caixa: Box }[]; // o que quica: a lei, a lisa, as tábuas da história
  resolvida(): boolean;
  verdades(): number[]; // as tábuas de pé que dizem a verdade
  dePe(): void; // as doze de pé
  cinza(i: number): void;
  carga(): [number, number];
}

export function makeVoltaArquivo(o: VoltaDeps): VoltaArquivo {
  const { kit, ctx, M, S, frases, bal, crime } = o;
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const L = V6;
  const g = new THREE.Group();
  g.visible = false;
  kit.group.add(g);
  const Z = o.estela.z;
  const ZL = Z - L.folga - L.grossa / 2; // (o meio da laje)

  // ══ O NICHO, nas costas da estela, e a tábua de boato que o fecha ══
  const nr = kit.rects.length;
  const nb = kit.boxes.length;
  const niche = makeGemNiche(kit, ctx, L.x, L.nicho, Z, 0, -1, undefined, GEMA6);
  const luzDaGema = kit.emitters[kit.emitters.length - 1]; // (aqui ela brilha entre dois trilhos, a um palmo: com a força de sempre, a pedra estourava)
  kit.rects.splice(nr); // (as caixas dele só valem com a volta acordada, e são as daqui)
  kit.boxes.splice(nb);
  const nicho = niche.slab.parent!;
  g.attach(nicho);
  niche.slab.removeFromParent(); // (quem o tapa é a laje grande)
  const TB = { w: 0.68, h: 0.8, e: 0.05, z: Z - 0.31 };
  const LA = { ...L, entalhes: ENTALHES, Z, ZL };
  const arte: MatsVolta = { ...o.arte, M };
  const { tabua, cinza: cinzaT } = nichoArte(nicho as THREE.Group, LA, arte, TB);
  g.add(cinzaT);
  g.add(tabua);
  const dizer = kit.inscribe({ words: ['acender', 'n2', 'grande', 'boato'], x: L.x, y: L.nicho, z: TB.z - TB.e / 2 - 0.006, nx: 0, nz: -1, size: 0.075, age: 0.2, seed: 1009 });
  for (const p of dizer.panels) g.attach(p.mesh);
  dizer.hidden = true;

  // ══ OS DOIS TRILHOS de pedra e a LAJE entre eles ══
  const PX = L.meia + 0.02 + 0.1;
  const lingua = trilhosArte(kit, g, LA, M);
  const laje = lajeArte(LA, M);
  g.add(laje);
  const po = poDaLaje(g, LA);
  const chama = chamaDoNicho(kit, g, L.x, TB.z);

  // ══ O QUE SE TOCA ══
  const caixaCheia: Box = { min: V(L.x - PX - 0.13, 0, ZL - L.grossa / 2 - 0.02), max: V(L.x + PX + 0.13, 4.2, Z) };
  const caixas: Box[] = Array.from({ length: 9 }, () => ({ min: V(0, -50, 0), max: V(0, -50, 0) }));
  const frente = Z - (L.folga + L.grossa + 0.2); // (os trilhos saem um palmo à frente da laje)
  const poeCaixas = () => {
    const some = (b: Box) => (b.min.set(0, -50, 0), b.max.set(0, -50, 0));
    caixas.forEach(some);
    if (!g.visible) return;
    const { min, max } = caixaCheia;
    [-1, 1].forEach((s, k) => (caixas[5 + k].min.set(L.x + s * PX - 0.13, 0, frente), caixas[5 + k].max.set(L.x + s * PX + 0.13, 3, Z)));
    lingua.pilhas.forEach(([x, y], k) => (caixas[7 + k].min.set(x - 0.3, 0, Z - 0.16), caixas[7 + k].max.set(x + 0.3, y, Z)));
    if (!aberta) return void (caixas[0].min.copy(min), caixas[0].max.copy(max));
    const [jx, jy] = L.vao;
    const q = [[min.x, min.y, L.x - jx, max.y], [L.x + jx, min.y, max.x, max.y], [L.x - jx, min.y, L.x + jx, L.nicho - jy], [L.x - jx, L.nicho + jy, L.x + jx, max.y]];
    q.forEach(([x0, y0, x1, y1], k) => (caixas[k].min.set(x0, y0, min.z), caixas[k].max.set(x1, y1, max.z)));
    // (o fundo do nicho, e a tábua enquanto lá está)
    caixas[4].min.set(L.x - jx, L.nicho - jy, tampaFora() ? Z - 0.02 : TB.z - TB.e / 2);
    caixas[4].max.set(L.x + jx, L.nicho + jy, Z);
  };

  // ══ O ESTADO ══
  let aberta = false; // aceite
  let vista = !!niche.taken; // (a gema de outra visita)
  let naHora = false; // a sala foi resolvida agora mesmo, com o jogador nela
  let viu = false;
  let acordada = false;
  let ds: Descanso[] = [];
  let contado = false; // este pouso do dado já contou (ou não tinha o que contar)
  let leT = 0;
  let laK = 0; // entalhes descidos, à vista
  let laDe = 0;
  let laT = 1;
  let julga = -1; // (s) o 4.º desceu: a Casa pesa
  let queimando = -1; // a tábua do nicho a arder
  let queimada = false;
  let tampaRiscada = false;
  const tampaFora = () => queimada || tampaRiscada || vista;
  const poeTampa = () => {
    tabua.visible = !queimada && !tampaRiscada && !vista;
    for (const p of dizer.panels) p.mesh.visible = tabua.visible && queimando < 0;
    cinzaT.visible = queimada;
    dizer.hidden = !(aberta && tabua.visible);
    poeCaixas();
  };
  // (as cores das escritas, como estavam antes de a sala as acender)
  const cores = frases.map((f) => f.ins.panels.map((p) => p.mat.color.clone()));
  const poeLaje = () => void (laje.position.y = (ENTALHES - laK) * L.passo);
  const naLaje = (n: number, ja = false) => {
    laDe = laK;
    laAlvo = n;
    laT = ja ? 1 : 0;
    if (ja) laK = n;
    else po.cai(L.topo + (ENTALHES - laK) * L.passo);
    poeLaje();
    lingua.poe(ja && n > 0 ? 1 : 0);
  };
  let laAlvo = 0;
  const deNovo = () => {
    o.dePe();
    frases.forEach((f, i) => f.ins.panels.forEach((p, k) => (p.mat.color.copy(cores[i][k]), (p.fire = 0))));
    bal.reset();
    ds = [];
    contado = true; // (o dado que ainda lá está não conta)
    leT = 0;
    julga = -1;
    ctx.nao.limpar();
    naLaje(0, true);
  };
  const abre = (ja: boolean) => {
    aberta = true;
    if (ja) {
      frases.forEach((f) => S.solucao.queimar.includes(f.i) && f.state !== 'cinza' && o.cinza(f.i));
      naLaje(ENTALHES, true);
    }
    poeTampa();
  };
  const acorda = () => {
    acordada = true;
    g.visible = true;
    if (vista || ctx.flag('arquivo6')) abre(true);
    else {
      deNovo();
      poeTampa();
    }
  };
  const riscou = (f: TabuaVolta, on: boolean) => {
    const v = !on && f.state !== 'cinza';
    f.mesh.visible = v;
    for (const p of f.ins.panels) p.mesh.visible = v;
    f.ins.hidden = !v;
    f.box.min.y = v ? f.y0 : -50;
    f.box.max.y = v ? f.y0 + f.h : -50;
  };
  const cheia = (f: TabuaVolta): Box => ({ min: V(f.x - f.w / 2, f.y0, f.z - f.e / 2), max: V(f.x + f.w / 2, f.y0 + f.h, f.z + f.e / 2) });
  const armada = () => acordada && !aberta && julga < 0 && ctx.dark() <= 0;
  const riscs: Riscavel[] = [
    ...frases.map((f): Riscavel => {
      const caixa = cheia(f);
      return {
        id: `t${f.i}`,
        caixa,
        solido: [caixa],
        alvo: V(f.x, f.y0 + f.h / 2 + 0.05, f.z), // (um dedo acima do meio: o dado passa por cima da fila da frente)
        fina: true,
        ativo: () => armada() && f.state === 'pe',
        corpo: () => [f.mesh, ...f.ins.panels.map((p) => p.mesh)],
        junto: () => frases.flatMap((x) => [x.mesh, ...x.ins.panels.map((p) => p.mesh)]),
        riscar: (on) => riscou(f, on),
      };
    }),
    {
      id: 'crime',
      caixa: { min: crime.box.min.clone(), max: crime.box.max.clone() },
      solido: [{ min: crime.box.min.clone(), max: crime.box.max.clone() }],
      ativo: () => armada(),
      riscar: (on) => {
        crime.grupo.visible = !on;
        for (const p of crime.ins.panels) p.mesh.visible = !on;
        crime.ins.hidden = on;
        crime.box.max.y = on ? -50 : crime.box.min.y + S_H;
      },
    },
    {
      id: 'tampa',
      caixa: { min: V(L.x - TB.w / 2, L.nicho - TB.h / 2, ZL - L.grossa / 2), max: V(L.x + TB.w / 2, L.nicho + TB.h / 2, TB.z + TB.e / 2) },
      alvo: V(L.x, L.nicho, ZL - L.grossa / 2),
      ativo: () => aberta && !vista && !queimada && queimando < 0,
      corpo: () => [tabua, ...dizer.panels.map((p) => p.mesh)],
      junto: () => [laje, nicho],
      riscar: (on) => {
        tampaRiscada = on;
        poeTampa();
        if (on) niche.open(); // (a luz da gema e o som de segredo só vêm com a tábua fora: antes disso, a luz atravessava-a)
        else niche.reset();
      },
    },
    ...o.confirmadas.map((c): Riscavel => ({ ...c, confirmado: true, ativo: () => acordada, riscar: () => {} })),
  ];
  const S_H = crime.box.max.y - crime.box.min.y;
  // (só para as fotos da arte: descer a laje, abri-la, queimar a tábua)
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__volta = { g, desce: (n: number) => naLaje(n), abre: () => abre(true), queima: () => void ((queimando = 0), poeTampa()), sem: () => void ((queimada = true), poeTampa(), niche.open()) };

  return {
    get acordada() {
      return acordada && !aberta;
    },
    get armada() {
      return armada();
    },
    get aberta() {
      return acordada && aberta;
    },
    salvo() {
      naHora = false;
      viu = true;
    },
    recomeca() {
      if (acordada && !aberta) deNovo();
    },
    update(dt, t) {
      if (o.resolvida() && !viu) {
        viu = true;
        naHora = true;
      }
      if (!acordada) {
        if (o.resolvida() && (!naHora || !ctx.here())) acorda();
        return;
      }
      niche.update(dt, t);
      luzDaGema.intensity *= 0.3;
      if (niche.taken && !vista) {
        vista = true;
        ctx.nao.limpar();
        poeTampa();
      }
      po.anda(dt);
      if (laT < 1) {
        laT = Math.min(1, laT + dt / L.desce);
        lingua.poe(Math.max(0, (laT - 0.86) / 0.14)); // (as linguetas caem no dente quando ela assenta)
        laK = laDe + (laAlvo - laDe) * laT * laT * (3 - 2 * laT);
        poeLaje();
      }
      if (queimando >= 0) {
        queimando += dt;
        const k = Math.min(1, queimando / 1.3);
        tabua.scale.y = 1 - 0.85 * k;
        tabua.position.y = L.nicho - (TB.h * 0.85 * k) / 2;
        chama(Math.min(1, queimando / 0.2, (1.3 - queimando) / 0.25), L.nicho - TB.h / 2 + TB.h * (1 - 0.85 * k), 0.62, t);
        if (k >= 1) {
          chama(0, 0, 0, t);
          queimando = -1;
          queimada = true;
          poeTampa();
          niche.open();
        }
      }
      if (aberta) return;
      // sair a meio: tudo de pé outra vez
      if (!ctx.here()) {
        if (ds.length || frases.some((f) => f.state !== 'pe')) deNovo();
        return;
      }
      if (julga >= 0) {
        if (!ctx.paused()) julga += dt;
        if (julga > L.desce + L.pesa) {
          if (!aceita(S, ds)) {
            julga = -1;
            leT = 0;
            contado = true;
            ctx.recusa();
          } else {
            julga = -1;
            const u = ds[ENTALHES - 1];
            bal.dieFrozen = (u.lado || null) as -1 | 1 | null;
            bal.load = o.carga();
            bal.show = true;
            bal.unlock();
            for (const i of o.verdades()) for (const p of frases[i].ins.panels) p.mat.color.setScalar(1);
            ctx.sfx('piece');
            ctx.milestone('arquivo6');
            abre(false);
          }
        }
        return;
      }
      // ── o descanso ──
      const d = ctx.die;
      const id = d.state === 'rest' ? ctx.nao.dado : null;
      const r = id === 'crime' ? 'crime' : id && /^t\d+$/.test(id) ? +id.slice(1) : null;
      const lado = d.state === 'rest' && d.face === 2 ? bal.dieSide() : 0;
      const pousado = r !== null || lado !== 0;
      if (!pousado) contado = false;
      if (!pousado || contado || ctx.dark() > 0 || frases.some((f) => f.state === 'fogo')) {
        leT = 0;
        return;
      }
      if (!ctx.paused()) leT += dt;
      if (leT < L.le) return;
      contado = true;
      const este: Descanso = { q: frases.filter((f) => f.state === 'cinza').map((f) => f.i), r, lado };
      if (!conta(ds, este)) return; // (sem cinza nova, a laje não se mexe)
      ds.push(este);
      naLaje(ds.length);
      ctx.sfx('plateDown', 'arquivoLaje', V(L.x, 3, Z));
      ctx.shake(0.35, 0.8);
      if (ds.length === ENTALHES) julga = 0;
    },
    toqueFogo(p, R) {
      if (!aberta || vista || queimada || queimando >= 0) return;
      const m = R + 0.1;
      const c = riscs.find((x) => x.id === 'tampa')!.caixa;
      if (p.x > c.min.x - m && p.x < c.max.x + m && p.y > c.min.y - m && p.y < c.max.y + m && p.z > c.min.z - m && p.z < c.max.z + m) {
        queimando = 0;
        poeTampa();
        ctx.sfx('ignite', 'arquivoTampa');
      }
    },
    riscaveis: () => (acordada ? riscs : []),
    boxes: caixas,
    rects: () => (g.visible ? [[caixaCheia.min.x, frente, caixaCheia.max.x, Z], ...lingua.pilhas.map(([x]) => [x - 0.3, Z - 0.16, x + 0.3, Z] as Rect)] : []),
    interactables: [{ ...niche.interactable, enabled: () => aberta && !vista && tampaFora() && niche.interactable.enabled() }],
    estado: () => ({ acordada, aberta, vista, naHora, entalhes: ds.length, laje: +laK.toFixed(2), descansos: ds, julga: +julga.toFixed(2), tampa: tampaFora() }),
  };
}
