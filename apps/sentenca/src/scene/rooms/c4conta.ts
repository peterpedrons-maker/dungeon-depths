// A CONTA DOS MORADORES (cap. 4, s10 «Os Que Ficaram»; docs/ROTEIRO_CENAS_4-7.md C4.5; docs/cap4/arte.md) e O SUMIÇO DOS ECOS. Só cena: nada daqui
// entra na conversa pelo giz, na gema nem no caminho.
//  · O CONTADOR (contador.ts, `makeContadorConta`: o desenho de «Fique à Vontade», parado na parede) conta a cidade: a cabeça sobe de um em um, devagar no
//    fim; em trinta e cinco um eco some no meio do gesto, o ponto do meio do último algarismo despenca (trinta e quatro), ele se irrita e recomeça.
//    Na 3ª vez para em trinta e cinco, olha em volta, olha o próprio peito, toca nele: trinta e seis. Contente. Um eco some; a conta desaba; recomeça.
//    O laço inteiro leva ~36 s. A 1ª volta começa quando o jogador olha para ele de perto da praça; o relógio só corre com o jogador por ali.
//  · OS ECOS QUE SOMEM (`Eco.some`): só os de longe e os quatro da praça, nunca os das três casas. Um de cada vez, à vista de quem olha; fora da conta, de
//    45 em 45 s ou mais, em silêncio. Uns segundos depois ele volta, no começo do gesto.
import * as THREE from 'three';
import type { Ctx } from '../types';
import type { ContadorConta, GestoConta } from './contador';
import { CONTA_CAIU, CONTA_FECHA, CONTA_QUASE, CONTADOR_PENSA } from '../../story/c4contador';

const digs = (ids: string[]) => ids.map((id) => +id.slice(1)); // (n5 → 5)
const QUASE = digs(CONTA_QUASE);
const CAIU = digs(CONTA_CAIU);
const FECHA = digs(CONTA_FECHA);
const valor = (d: number[]) => d.reduce((a, n) => a * 6 + n, 0);
const base6 = (n: number): number[] => (n < 6 ? [n] : [...base6(Math.floor(n / 6)), n % 6]);

const SAI = 1.7; // (s) os pontos se soltam e apagam
const FORA = 4.2; // o lugar vazio
const VOLTA = 1.5; // e ele de volta, pontilhado
const RARO: [number, number] = [45, 75]; // (fora da conta: o intervalo entre um sumiço e outro)
const PERTO = 21; // (m) o relógio da conta corre e a parede se pinta
const COMECA = 17; // a 1ª volta: ele à vista, a esta distância
const OUVE = 13; // o pensamento: o jogador perto, olhando para ele

export interface QuemSome {
  k: string;
  p: () => THREE.Vector3; // o meio do vulto (local da sala)
  some: (v: number) => void; // (0..2, `Eco.some`)
  volta?: () => void; // o gesto recomeça do começo
  gesto?: () => boolean; // está no meio do gesto (senão, qualquer hora serve)
}

export function contaMoradores(o: { ctx: Ctx; contador: ContadorConta; p: THREE.Vector3; ecos: QuemSome[]; calado?: () => boolean }) {
  const { ctx, contador: C, p: P } = o;
  // ── o sumiço ──
  let ativo: { e: QuemSome; t: number; voltou: boolean } | null = null;
  const ultimos: string[] = [];
  let raro = RARO[0] * 0.6;
  let semente = 4110;
  const rnd = () => ((semente = (semente * 16807) % 2147483647) & 0xffff) / 0x10000;
  const v = new THREE.Vector3();
  // quem some: o mais perto do meio da tela entre os que aparecem com tamanho (o jogador tem de poder ver); `forca` = na conta alguém some sempre
  const escolhe = (forca: boolean): QuemSome | null => {
    const a = ctx.aim();
    let best: QuemSome | null = null;
    let nota = -Infinity;
    for (const e of o.ecos) {
      if (ultimos.includes(e.k)) continue;
      v.copy(e.p()).sub(a.o);
      const d = v.length();
      if (d < 1.5) continue;
      const cos = v.dot(a.d) / d;
      if (!forca && (cos < 0.86 || d > 26 || (e.gesto && !e.gesto()))) continue;
      const n = Math.min(cos, 0.95) * 3 - d * 0.03 + (e.gesto?.() ? 0.25 : 0);
      if (n > nota) {
        nota = n;
        best = e;
      }
    }
    return best;
  };
  const some = (forca: boolean) => {
    if (ativo) return false;
    const e = escolhe(forca);
    if (!e) return false;
    ativo = { e, t: 0, voltou: false };
    ultimos.push(e.k);
    if (ultimos.length > 3) ultimos.shift();
    raro = RARO[0] + rnd() * (RARO[1] - RARO[0]);
    return true;
  };
  const anda = (dt: number) => {
    if (!ativo) return;
    ativo.t += dt;
    const { e, t } = ativo;
    if (t < SAI) e.some(t / SAI);
    else if (t < SAI + FORA) e.some(1);
    else if (t < SAI + FORA + VOLTA) {
      if (!ativo.voltou) {
        ativo.voltou = true;
        e.volta?.();
      }
      e.some(1.001 + (0.998 * (t - SAI - FORA)) / VOLTA);
    } else {
      e.some(0);
      ativo = null;
    }
  };

  // ── a conta ──
  let agora = 0; // (o relógio dele)
  let comecou = false;
  let volta = 0;
  let n = 0;
  let pensou = false;
  let longe = 99;
  let olhando = false;
  const folego = () => {
    if (ctx.here()) ctx.sfx('lugar4', 'folego', P, Math.max(0, 1 - longe / 16)); // (sonoplasta: o pó dele se solta e volta, antes de recomeçar)
  };
  const som = (k: string) => {
    if (ctx.here()) ctx.sfx('ecoFala', k, P, 0.3 + 0.7 * Math.max(0, 1 - longe / 18)); // (o giz dele, de «Fique à Vontade»: um toque por ponto)
  };
  // (o jogador viu o número que ele disse: os algarismos vão para o caderno, se ainda não estavam lá)
  const visto = (ids: string[]) => {
    if (olhando && longe < OUVE + 3) for (const id of ids) ctx.seen(id);
  };
  const FILA: GestoConta[] = ['aponta0', 'aponta1', 'aponta2'];
  const ate = valor(QUASE);
  function* conta(k: number): Generator<number> {
    for (n = 1; n <= ate; n++) {
      if (n % 6 === 1) C.gesto(FILA[(Math.floor(n / 6) + k) % 3], agora);
      const fim = n === ate;
      C.numero(base6(n), agora, fim, 0.3);
      C.lembra(agora, n); // (cada morador é um risco: um do peito fica fresco a cada número)
      if (fim) som(`diz${n % 6}`);
      else if (n > 28 || n % 3 === 0) som('bate');
      // (a conta corre no começo e pisa no fim: os últimos se leem um por um)
      yield fim ? 0.95 : n < 22 ? 0.09 : n < 29 ? 0.16 : n < 32 ? 0.32 : 0.5;
    }
  }
  function* erra(k: number): Generator<number> {
    yield* conta(k);
    visto(CONTA_QUASE);
    some(true);
    yield 0.3;
    if (ativo) C.gesto((ativo as { e: QuemSome }).e.p().z > P.z ? 'aponta0' : 'aponta2', agora); // (ele vê, e aponta para o lado de quem sumiu)
    yield 0.75;
    C.cai(agora); // trinta e quatro
    n = valor(CAIU);
    som('bate');
    C.gesto(k % 2 ? 'olhaE' : 'olhaD', agora);
    yield 0.7;
    C.rabisco(agora);
    som('anel');
    for (let i = 0; i < 6; i++) {
      C.gesto(i % 2 ? 'raiva1' : 'raiva0', agora, 'ja');
      if (i === 3) som('anel');
      yield 0.15 + 0.03 * i;
    }
    C.gesto('calmo', agora);
    folego();
    yield 0.75;
  }
  function* acerta(k: number): Generator<number> {
    yield* conta(k);
    visto(CONTA_QUASE);
    C.gesto('calmo', agora);
    yield 0.7;
    C.gesto('olhaE', agora);
    yield 0.75;
    C.gesto('olhaD', agora);
    yield 0.75;
    C.gesto('peito', agora);
    C.lembra(agora + 0.15); // os grupos de cinco, um risco depois do outro
    yield 1.25;
    C.gesto('toca', agora);
    yield 0.32;
    som('bate');
    C.lembra(agora);
    yield 0.45;
    C.numero(FECHA, agora, true, 0.55);
    n = valor(FECHA);
    FECHA.forEach((_, i) => (fala[i] = agora + i * 0.55));
    yield 1.9;
    visto(CONTA_FECHA);
    C.gesto('feliz', agora);
    if (!pensou && ctx.here() && longe < OUVE && olhando && !ctx.paused()) {
      pensou = true;
      ctx.say([{ who: 'thought', text: CONTADOR_PENSA.peito }], { block: false });
    }
    yield 0.8;
    for (let i = 0; i < 2; i++) {
      C.gesto('pula', agora, 'ja');
      yield 0.18;
      C.gesto('feliz', agora, 'ja');
      yield 0.4;
    }
    yield 1.0;
    some(true);
    yield 0.9;
    C.desaba(agora); // e a conta vem abaixo
    som('po');
    n = 0;
    C.gesto('calmo', agora);
    folego();
    yield 1.1;
    C.numero([0], agora, true); // (o anel: do zero outra vez)
    som('diz0');
    yield 0.8;
  }
  const fala: number[] = []; // (quando cada algarismo de trinta e seis se bate: o som de cada um)
  function* laco(): Generator<number> {
    for (; ; volta++) {
      yield* erra(volta * 3);
      yield* erra(volta * 3 + 1);
      yield* acerta(volta * 3 + 2);
      yield volta ? 18 : 6; // (descansa, no zero)
    }
  }
  const it = laco();
  let dedo = false; // (a 4ª história acabou de ser contada: a cena do dedo no ponto ainda se pinta, com ele calado)
  let fecha: [number, number] | null = null; // (a 5ª: quando a mão se fecha, e quando ele a baixa)
  let espera = 0;
  let pintou = -1;

  C.numero([0], -9);
  C.paint(0);

  const cena = {
    estado: () => ({ comecou, volta, n, some: ativo?.e.k ?? null, t: +agora.toFixed(2), pensou, ms: +C.ms().toFixed(3) }),
    // (docs/cap6/historia4.md §4) o dedo no ponto do desenho que ele acabou de deixar; e o tira
    dedo(no: boolean) {
      dedo = !no;
      if (!no) return C.gesto('calmo', agora + 0.7);
      C.gesto('ponto', agora, 'ja');
      agora += 0.6;
      C.paint(agora);
    },
    // (docs/cap6/historia5.md §4) a mão pequena, aberta, ao lado do banco que ele riscou; e fecha-a
    mao(aberta: boolean) {
      dedo = true;
      if (!aberta) return void (fecha = [agora + 0.95, agora + 2.7]);
      fecha = null;
      C.numero([0], agora - 1); // (nenhum número)
      C.gesto('abre', agora, 'ja');
      agora += 0.6;
      C.paint(agora);
    },
    update(dt: number) {
      if (dt <= 0) return;
      anda(dt);
      if (o.calado?.()) {
        // (há uma história para contar: c4historia.ts)
        if (dedo) {
          agora += dt;
          if (fecha && agora >= fecha[0]) {
            C.gesto('fecha', agora, 'ja');
            fecha[0] = Infinity;
          } else if (fecha && agora >= fecha[1]) {
            C.gesto('calmo', agora);
            fecha = null;
          }
          if (Math.floor(agora * 24) !== pintou && C.vivo(agora - 0.1)) {
            pintou = Math.floor(agora * 24);
            C.paint(agora);
          }
        }
        return;
      }
      if (fecha) C.gesto('calmo', agora);
      fecha = null;
      dedo = false;
      if (!ctx.here() || ctx.paused()) return;
      const q = ctx.player.pos;
      longe = Math.hypot(q.x - P.x, q.z - P.z);
      const a = ctx.aim();
      v.copy(P).sub(a.o).normalize();
      olhando = v.dot(a.d) > 0.8;
      const aqui = longe < PERTO && ctx.feetY() < 4;
      if (!aqui || !comecou || espera > 5) {
        // fora da conta (ou no descanso dele): de vez em quando, um some, em silêncio
        raro -= dt;
        if (raro <= 0 && !some(false)) raro = 1.5;
      }
      if (!aqui) return;
      if (!comecou && longe < COMECA && olhando) comecou = true;
      if (comecou) {
        agora += dt;
        espera -= dt;
        for (let g = 0; espera <= 0 && g < 40; g++) espera += (it.next().value as number) ?? 1;
        while (fala.length && agora >= fala[0]) {
          fala.shift();
          som(`diz${FECHA[FECHA.length - 1 - fala.length]}`);
        }
      }
      // a pintura: no máximo 24 por segundo, e só enquanto alguma coisa se mexe
      const quadro = Math.floor(agora * 24);
      if (quadro !== pintou && C.vivo(agora - 0.1)) {
        pintou = quadro;
        C.paint(agora);
      }
    },
  };
  if (!import.meta.env.DEV) return cena;
  // (testes, capturas: `__conta.para = true` segura a cena; `__conta.vai(s)` anda `s` segundos de uma vez; `__conta.dedo(true)` põe o dedo dele no ponto; `__conta.mao(true)` abre a mão da 5ª, e `mao(false)` fecha-a)
  const teste = { para: false, dedo: cena.dedo, mao: cena.mao, vai: (s: number) => { for (let k = 0; k < s; k += 0.04) cena.update(0.04); return cena.estado(); } };
  (globalThis as Record<string, unknown>).__conta = teste;
  return { ...cena, update: (dt: number) => void (teste.para || cena.update(dt)) };
}
