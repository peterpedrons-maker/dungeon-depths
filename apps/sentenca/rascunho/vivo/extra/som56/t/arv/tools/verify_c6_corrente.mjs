// Verifica «CORRENTE DE AR» (capítulo 6, s6; na tela «Horário de Visita»; docs/cap6/puzzles.md §7), com a regra do jogo (src/scene/visitaRegra.js) e a geometria do bloco SALA:
// a resposta é uma só (busca exaustiva, com o jogador, o dado, o eco e a pressa); a ordem calma mais curta é uma só; quanto custa testar; o que cada meia-ideia alcança;
// ninguém fica preso; o segredo da gema não toca na porta. Uso: node tools/verify_c6_corrente.mjs
import { readFileSync } from 'node:fs';
import { chega, vocabulario } from './entao_modelo.mjs';
import { lerSala6, min, planta6 } from './nao_modelo.mjs';
import { anda, comeca, CORPO, dentro, PARA, parados, resolvida, segura } from '../src/scene/visitaRegra.js';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const S = lerSala6('c6corrente');
const codigo = readFileSync(new URL('../src/scene/rooms/c6corrente.ts', import.meta.url), 'utf8').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
const IDS = S.laminas.map((l) => l.id);
const ATRAV = IDS.filter((i) => i !== 'V');

console.log('── a sala ──');
const j = planta6('Corrente de Ar');
check(!!j && j.x === S.mundo.origem[0] && j.z === S.mundo.origem[1] && j.y === S.planta.nivel && j.saida.join() === `F,${S.mundo.saida.x}` && j.entrada.join() === `L,${S.mundo.entrada.z}`, 'a origem, o nível, a entrada e a porta batem com a planta');
check(ATRAV.every((i) => S.laminas.find((l) => l.id === i).c === S.planos[i]), 'os planos da regra são os das lâminas');
{
  const L = Object.fromEntries(S.laminas.map((l) => [l.id, l]));
  const cruza = S.faixas.every((f) => ATRAV.every((i) => f.laminas.includes(i) === (f.x > L[i].de + 0.35 && f.x < L[i].ate - 0.35)) && f.x > L.V.c + 0.9);
  check(cruza, 'cada faixa cruza só as lâminas da lista dela, e nenhuma cruza a comprida');
  for (const l of S.laminas) if (l.palavras.length * 0.5 * 1.12 > l.ate - l.de) check(Math.min(0.5, ((l.ate - l.de) * 0.85) / (l.palavras.length * 1.12)) >= 0.28, `a frase de ${l.id} cabe, com letra de ${(((l.ate - l.de) * 0.85) / (l.palavras.length * 1.12)).toFixed(2)} m`);
  const dV = Math.abs(S.mundo.saida.x - L.V.c);
  const d4 = Math.abs(L.L4.c - 0);
  check(dV > 1.8 + 0.5 && d4 > 1.8 + 0.5, `da argola não se está dentro da comprida (a ${dV.toFixed(2)} m) nem da 4 (a ${d4.toFixed(1)} m): o corpo do jogador não conta como um risco`);
  check(S.laminas.every((l) => l.palavras.at(-1) !== 'conf') && S.verga.at(-1) === 'conf', 'as cinco se riscam; a frase da porta não');
}

// ══ 1) A BUSCA INTEIRA ══ um modelo em passos de 2 m: a qualquer momento ele pode arremessar, recolher (deixando ou não o eco), pôr-se de pé dentro de uma lâmina aberta, ou
// esperar. (Dá de graça chegar a qualquer lugar: só pode sobrar resposta, nunca faltar.)
const NL = 5; // a comprida = 0, as outras 1..4
const CH = (1 << NL) - 1;
const cel = S.faixas.map((f) => {
  const b = [S.caixa.Z0, ...f.laminas.map((i) => S.planos[i]), S.caixa.Z1];
  return b.slice(1).map((v, i) => Math.max(1, Math.round((v - b[i]) / 2)));
});
const LN = S.faixas.map((f) => f.laminas.map((i) => IDS.indexOf(i)));
const inicio = (gente) => gente.map((g) => {
  const k = S.faixas[g.faixa].laminas.indexOf(g.diante);
  return { faixa: g.faixa, r: g.lado > 0 ? k + 1 : k, d: g.lado < 0 ? 1 : 0 };
});
function completo({ gente = S.gente, corpo = true, junta = true, cap = 3e6, maxF = 8 } = {}) {
  const W = inicio(gente);
  const n = W.length;
  const mate = W.map((w, i) => W.findIndex((q, k) => k !== i && q.faixa === w.faixa));
  // cada um: 0..9 parado (cela × 2 + para o sul); + 10 × passos que faltam; 200 + l = achou o outro na lâmina l; 250 = longe de todas
  const seg = (a) => a.reduce((m, v) => (v >= 200 && v < 250 ? m | (1 << (v - 200)) : m), 0);
  const pos = (v, f) => {
    const c = (v % 10) >> 1;
    const d = v & 1;
    return [c, d, d ? cel[f][c] - Math.floor(v / 10) : Math.floor(v / 10)];
  };
  const deFrente = (a, i) => {
    const k = mate[i];
    if (!junta || k < 0 || a[k] >= 200) return;
    const [c, d, p] = pos(a[i], W[i].faixa);
    const [c2, d2, p2] = pos(a[k], W[i].faixa);
    if (c === c2 && d !== d2 && (d ? p2 > p : p2 < p)) a[i] = a[k] = 250;
  };
  const assenta = (a, o0) => {
    for (let g = 0; g < 60; g++) {
      const o = o0 | seg(a);
      let mexeu = false;
      for (let i = 0; i < n && !mexeu; i++) {
        const v = a[i];
        if (v >= 10) continue;
        const c = v >> 1;
        const d = v & 1;
        const L = LN[W[i].faixa];
        const nc = d ? c + 1 : c - 1;
        if (nc < 0 || nc > L.length) {
          a[i] = c * 2 + (1 - d) + 10 * cel[W[i].faixa][c];
          deFrente(a, i);
          mexeu = true;
          continue;
        }
        const li = L[d ? c : c - 1];
        if (!((o >> li) & 1)) continue;
        const k = mate[i];
        if (junta && k >= 0 && a[k] === nc * 2 + (1 - d)) a[i] = a[k] = 200 + li;
        else {
          a[i] = nc * 2 + d + 10 * cel[W[i].faixa][nc];
          deFrente(a, i);
        }
        mexeu = true;
      }
      if (!mexeu) return a;
    }
    return null;
  };
  const tique = (a) => (a.some((v) => v >= 10 && v < 200) ? a.map((v) => (v >= 10 && v < 200 ? v - 10 : v)) : null);
  const enc = (a, D, E, P) => a.reduce((k, v) => k * 251 + v, 0) + '_' + (((D + 1) * 7 + E + 1) * 6 + P + 1);
  // D = onde está o dado (-1 na mão, NL = riscando o próprio eco); E = onde ficou o eco; P = a lâmina em que o jogador está de pé
  const masc = (D, E, P) => (D >= 0 && D < NL ? 1 << D : 0) | (E >= 0 && D !== NL ? 1 << E : 0) | (P >= 0 ? 1 << P : 0);
  const a0 = W.map((w) => w.r * 2 + w.d);
  const dist = new Map([[enc(a0, -1, -1, -1), 0]]);
  let cur = [[a0, -1, -1, -1, enc(a0, -1, -1, -1)]];
  let prox = [];
  let d = 0;
  const feito = new Set();
  const fins = new Set();
  let melhor = -1;
  while (cur.length) {
    while (cur.length) {
      const [a, D, E, P, k] = cur.pop();
      if (feito.has(k)) continue;
      feito.add(k);
      if (feito.size > cap) return { estourou: true, fins: [...fins], melhor, n: feito.size };
      const hs = seg(a);
      const o = masc(D, E, P) | hs;
      if ((masc(D, E, -1) | hs) === CH) {
        if (melhor < 0) melhor = d;
        fins.add(a.map((x) => (x >= 200 && x < 250 ? IDS[x - 200] : '-')).join(' '));
        if (fins.size > maxF) return { fins: [...fins], melhor, n: feito.size };
        continue;
      }
      const poe = (c, b, D2, E2, P2) => {
        const s = assenta(b, masc(D2, E2, P2));
        if (!s) return;
        const q = enc(s, D2, E2, P2);
        const od = dist.get(q);
        if (od === undefined || od > d + c) {
          dist.set(q, d + c);
          (c ? prox : cur).push([s, D2, E2, P2, q]);
        }
      };
      const tk = tique(a);
      if (tk) poe(0, tk, D, E, P);
      if (corpo) {
        if (P >= 0) poe(0, a.slice(), D, E, -1);
        else for (let l = 0; l < NL; l++) if ((o >> l) & 1 && !((hs >> l) & 1)) poe(0, a.slice(), D, E, l);
      }
      if (D < 0) {
        for (let l = 0; l < NL; l++) if (!((o >> l) & 1)) poe(1, a.slice(), l, E, P);
        if (E >= 0) {
          poe(1, a.slice(), -1, -1, P);
          poe(1, a.slice(), NL, E, P);
        }
      } else {
        poe(0, a.slice(), -1, E, P);
        if (D < NL) poe(0, a.slice(), -1, D, P);
      }
    }
    cur = prox;
    prox = [];
    d++;
  }
  return { fins: [...fins], melhor, n: feito.size };
}
console.log('\n── a resposta ──');
const certo = S.gente.map((g) => S.solucao.pares[g.faixa]).join(' ');
const cheio = completo();
check(!cheio.estourou && cheio.fins.length === 1 && cheio.fins[0] === certo, `com ele de pé dentro das lâminas: ${cheio.n} estados, e o mesmo fim só; pelo menos ${cheio.melhor} arremessos`);
{
  // sem um par, faltam mãos: o dado, o eco e o corpo do jogador (que, da argola, não alcança nenhuma) abrem no máximo três
  const pares = S.faixas.map((_, f) => S.gente.filter((g) => g.faixa === f).length);
  check(pares.every((n) => n === 2) && IDS.length - 2 === pares.length, 'cinco lâminas, dois riscos e três pares: tirando qualquer um dos seis, sobra uma sem ninguém que a abra');
}

// ══ 2) A MESMA COISA NA REGRA DO JOGO ══ quem joga calmo: risca uma, recolhe depois de t segundos (deixando ou não o eco), e espera todos pararem
console.log('\n── jogando com calma, na regra do jogo ──');
const DT = 0.2;
const copia = (g) => g.map((p) => ({ ...p }));
// uma lâmina deixa de estar aberta quando ninguém a risca e não há ninguém nela
function passo(g, abertas, riscadas) {
  anda(S, g, (i) => abertas.has(i), DT);
  for (const i of ATRAV) if (riscadas.has(i) || dentro(S, g, i)) abertas.add(i);
    else abertas.delete(i);
}
function quieto(g, riscadas) {
  const ab = new Set(ATRAV.filter((i) => riscadas.has(i) || dentro(S, g, i)));
  for (let t = 0; t < 60; t += DT) {
    passo(g, ab, riscadas);
    if (parados(g)) return g;
  }
  return null; // (alguém ainda anda de cá para lá, sem lâmina nenhuma no caminho)
}
const nome = (g, E) => g.map((p) => (p.junto ? `*${p.junto}` : `${Math.round(p.z * 5)}${p.d > 0 ? 's' : 'n'}`)).join() + `|${E ?? ''}`;
const livres = (g) => IDS.filter((i) => !segura(g, i));
const T_MAX = 26;
const GRADE = 1; // (s entre um recolher e o seguinte)
function lances(g, E, L) {
  const em = E ? [E] : [];
  const h = copia(g);
  const risc = new Set([...em, L]);
  const ab = new Set(risc);
  for (const i of ATRAV) if (dentro(S, h, i)) ab.add(i);
  const out = new Map();
  for (let t = 0; t <= T_MAX + 1e-6; t += DT) {
    if (Math.abs(t / GRADE - Math.round(t / GRADE)) < 1e-6)
      for (const E2 of [E, L]) {
        const f = quieto(copia(h), new Set(E2 ? [E2] : []));
        if (!f) continue;
        const k = nome(f, E2);
        if (!out.has(k)) out.set(k, { g: f, E: E2, t0: Math.round(t), t1: Math.round(t) });
        else out.get(k).t1 = Math.round(t);
      }
    if (t > 1 && parados(h)) break;
    passo(h, ab, risc);
  }
  return [...out.values()];
}
function grafo({ tarde = false, eco = true, maxN = 14 } = {}) {
  let cur = [{ g: comeca(S), E: null, ca: [] }];
  const visto = new Set([nome(cur[0].g, null)]);
  const niveis = [];
  const sol = [];
  let antes = 0;
  for (let d = 0; d < maxN && cur.length && !sol.length; d++) {
    niveis.push(cur.length);
    const nx = new Map();
    for (const s of cur) {
      if (livres(s.g).length <= 2) {
        sol.push(s);
        continue;
      }
      for (const L of ATRAV) {
        if (L === s.E || segura(s.g, L)) continue;
        let op = lances(s.g, s.E, L);
        if (!eco) op = op.filter((o) => !o.E);
        if (tarde) op = op.filter((o) => o.t1 === Math.max(...op.filter((q) => q.E === o.E).map((q) => q.t1)));
        for (const o of op) {
          const k = nome(o.g, o.E);
          if (visto.has(k)) continue;
          const lance = { L, eco: o.E === L, t0: o.t0, t1: o.t1 };
          if (!nx.has(k)) nx.set(k, { g: o.g, E: o.E, ca: [...s.ca, lance] });
        }
      }
      if (s.E) {
        const f = quieto(copia(s.g), new Set());
        const k = f && nome(f, null);
        if (f && !visto.has(k) && !nx.has(k)) nx.set(k, { g: f, E: null, ca: [...s.ca, { L: '-' }] });
      }
    }
    if (sol.length) break;
    antes += cur.length;
    for (const k of nx.keys()) visto.add(k);
    cur = [...nx.values()];
  }
  return { niveis, sol, antes, tot: visto.size };
}
const G = grafo();
{
  const seqs = [...new Set(G.sol.map((s) => s.ca.map((c) => c.L).join(' ')))];
  check(seqs.length === 1 && seqs[0] === S.solucao.lances.join(' '), `a ordem mais curta é uma só: ${seqs.join(' | ')} (${G.niveis.length - 1} lances)`);
  check(G.sol.every((s) => S.gente.every((g, i) => s.g[i].junto === S.solucao.pares[g.faixa])), 'e acaba com os três pares nos lugares da resposta');
  console.log(`  situações por número de lances: ${G.niveis.join(', ')}; ${G.antes} antes da primeira que serve`);
}
// as janelas da resposta, uma a uma (o eco sempre fora)
const janelas = [];
{
  let g = comeca(S);
  let ok = true;
  const alvo = [];
  for (const [k, L] of S.solucao.lances.entries()) {
    const op = lances(g, null, L).filter((o) => !o.E);
    // qual dos fins deste lance ainda leva à resposta com os lances que faltam?
    const serve = op.filter((o) => {
      const vai = (h, i) => (i === S.solucao.lances.length ? livres(h).length <= 2 : lances(h, null, S.solucao.lances[i]).filter((q) => !q.E).some((q) => vai(q.g, i + 1)));
      return vai(o.g, k + 1);
    });
    if (!serve.length) {
      ok = false;
      break;
    }
    const o = serve.sort((a, b) => b.t1 - b.t0 - (a.t1 - a.t0))[0];
    const ultimo = o.t1 === Math.max(...op.map((q) => q.t1));
    janelas.push([L, o.t0, ultimo ? Infinity : o.t1]);
    alvo.push(op.length);
    g = o.g;
  }
  check(ok, `a resposta, lance a lance, e até quando se pode recolher: ${janelas.map(([L, a, b]) => `${L} (${a ? `de ${a} ` : ''}${b === Infinity ? 'sem pressa' : `até ${b} s`})`).join(', ')}`);
  const aperta = Math.min(...janelas.map(([, , b]) => b));
  check(aperta >= 4, `a janela mais curta tem ${aperta} s, e recolher é um toque: a pressa é de entender, não de mão`);
}
{
  const pt = grafo({ tarde: true });
  check(!pt.sol.length, `quem só recolhe depois de todos pararem nunca chega (${pt.tot} situações, todas vistas)`);
  const se = grafo({ eco: false });
  console.log(`  sem usar o eco pelo caminho: ${se.sol.length ? `${se.niveis.length - 1} lances` : 'não chega'} (o eco só é preciso no fim)`);
}

{
  // o par do oeste, sozinho, com uma ou duas lâminas abertas por qualquer tempo: onde é que ele se dá de frente?
  const g0 = comeca(S).filter((p) => p.faixa === 0);
  const visto = new Set();
  const onde = new Set();
  const fila = [g0];
  while (fila.length) {
    const g = fila.pop();
    if (g[0].junto) {
      onde.add(g[0].junto);
      continue;
    }
    for (const r of [['L1'], ['L2'], ['L4'], ['L1', 'L2'], ['L2', 'L4'], ['L1', 'L4']]) {
      const h = copia(g);
      const ab = new Set(r);
      for (let k = 0; k < 120; k++) {
        if (k % 3 === 0) {
          const q = quieto(copia(h), new Set());
          if (q && !visto.has(nome(q))) visto.add(nome(q)), fila.push(q);
        }
        passo(h, ab, new Set(r));
      }
    }
  }
  check(!onde.has('L4') && onde.has('L1'), `o par do oeste acha-se em ${[...onde].map((q) => (q === 'sala' ? 'longe delas' : q)).join(', ')}; na 4, nunca`);
}

// ══ 3) À SORTE ══
console.log('\n── à sorte e à força ──');
let FORCA = 0;
let sd = 20261224;
const rnd = () => ((sd = (sd * 48271) % 2147483647) / 2147483647);
{
  // quem risca ao acaso, da situação do começo: 6 lances, com um tempo qualquer
  const N = 6000;
  let deu = 0;
  let um = 0;
  let presos = 0;
  for (let q = 0; q < N; q++) {
    const g = comeca(S);
    const risc = new Set();
    const ab = new Set();
    let ant = '';
    for (let k = 0; k < 6; k++) {
      const op = ATRAV.filter((i) => i !== ant && !segura(g, i));
      if (!op.length) break;
      const L = op[Math.floor(rnd() * op.length)];
      ant = L;
      risc.add(L);
      ab.add(L);
      for (let t = 0, m = 1 + rnd() * 14; t < m; t += DT) passo(g, ab, risc);
      risc.clear();
      for (let t = 0, m = 2 + rnd() * 10; t < m; t += DT) passo(g, ab, risc);
    }
    if (livres(g).length <= 2) deu++;
    if (g.some((p) => p.junto && p.junto !== 'sala')) um++;
    if (g.some((p) => p.junto === 'sala')) presos++;
  }
  const seq = 4 * 3 ** 5;
  check(deu <= N / 1000, `seis lances ao acaso: ${deu} em ${N} dão certo (há ${seq} ordens de seis, e uma serve); ${Math.round((100 * um) / N)}% juntam algum par numa lâmina; ${Math.round((100 * presos) / N)}% juntam um longe delas`);
  const C = S.custo;
  const situ = 3 * (C.lance + C.anda) + 12; // (até a situação: em média, os lances dela; e vê-se todos pararem)
  const forca = G.antes * situ;
  FORCA = deu <= N / 1000 && forca >= 5 * C.pensar ? 3 : 1;
  check(forca >= 5 * C.pensar, `à força, sabendo já todas as regras e com um caderno perfeito: ${G.antes} situações × ${situ} s = ${min(forca)}; pensar, uns ${min(C.pensar)} (${(forca / C.pensar).toFixed(0)} vezes)`);
}

// ══ 4) AS MEIAS-IDEIAS ══
console.log('\n── quem entendeu só uma parte ──');
{
  // cada um com o máximo de lâminas que consegue abertas ao mesmo tempo (de 5), quando toca a argola
  const max = (r) => 2 + r;
  const pares = (op) => {
    let m = 0;
    let cur = [{ g: comeca(S), E: null }];
    const v = new Set([nome(cur[0].g, null)]);
    for (let d = 0; d < 7 && cur.length; d++) {
      const nx = [];
      for (const s of cur) {
        m = Math.max(m, 5 - livres(s.g).length);
        for (const L of ATRAV) {
          if (segura(s.g, L)) continue;
          for (const o of op(lances(s.g, null, L).filter((q) => !q.E))) {
            const k = nome(o.g, null);
            if (!v.has(k)) v.add(k), nx.push({ g: o.g, E: null });
          }
        }
      }
      cur = nx;
    }
    return m;
  };
  const tarde = pares((ls) => ls.filter((o) => o.t1 === Math.max(...ls.map((q) => q.t1))));
  console.log(`  «só eu atravesso» (os ecos são enfeite): ${max(0)} de 5, com o dado e o eco`);
  console.log(`  sabe que eles passam, mas espera sempre todos pararem para recolher: ${max(tarde)} de 5`);
  check(max(tarde) < 5, 'nenhuma das meias-ideias abre a porta');
  // a armadilha: começar pela 2
  const op = lances(comeca(S), null, 'L2').filter((q) => !q.E);
  const g = op.at(-1).g;
  const [a, b] = [g[0], g[1]];
  check(!a.junto && a.d === b.d && a.z === b.z, 'a armadilha: quem começa pela 2 põe os dois da faixa do oeste do mesmo lado da 1, e eles andam juntos dali em diante');
}

// ══ 5) NINGUÉM FICA PRESO ══
console.log('\n── ninguém fica preso ──');
{
  // tudo fechado: de cada cela da sala, uma lâmina que se risca dá para a vizinha; e, com as cinco como na resposta, da entrada à argola
  const L = S.laminas.map((l) => (l.eixo === 'x' ? [l.c - 0.07, l.de, l.c + 0.07, l.ate, l.id] : [l.de, l.c - 0.07, l.ate, l.c + 0.07, l.id]));
  const fixas = [...S.batentes, [S.avesso.caixa[0], S.avesso.caixa[2], S.avesso.caixa[3], S.avesso.caixa[5]]];
  const celas = [[-5, -11], [-2, -18], [-2, -14], [-2, -10], [-2, -2], [3, -6], [-5, -1.6]];
  check(celas.every(([x, z]) => S.laminas.some((l) => (l.eixo === 'x' ? z > l.de && z < l.ate : x > l.de - 1.2 && x < l.ate + 1.2))), 'de cada canto da sala há uma lâmina riscável à vista: o dado sempre abre um caminho de volta');
  const vai = chega(S.caixa, [...fixas], [-5, -6]);
  check(vai([S.mundo.saida.x, -0.8]) && vai([-2, -18]), 'com as cinco abertas, a sala é uma só, da entrada à argola');
  const so = chega(S.caixa, [...fixas, ...L.filter((q) => q[4] !== 'V').map((q) => q.slice(0, 4))], [-5, -6]);
  check(so([-2, -18]) && so([-2, -14]) && so([-2, -10]) && so([S.mundo.saida.x, -0.8]), 'só com a comprida aberta, chega-se a todas as salas pelo corredor da entrada');
  // e na resposta o jogador não precisa passar por gente nenhuma: os ecos não têm corpo
  check(!/rects\.push\([^\n]*gente/.test(codigo) && /noCollide = true/.test(codigo), 'os ecos não têm corpo: nenhum tapa uma passagem');
  const r = resolvida(S);
  const g = copia(r);
  for (let t = 0; t < 10; t += DT) anda(S, g, () => true, DT);
  check(g.every((p, i) => p.junto === r[i].junto && p.z === r[i].z) && ['L1', 'L2', 'L3'].every((i) => dentro(S, g, i)), 'num jogo salvo, os três pares estão nos lugares deles, e ficam');
  check(CORPO < 0.5 * 0.7 + 0.1 && PARA > CORPO, 'quem espera não está dentro da lâmina; os que se acharam estão');
}

// ══ 6) O SEGREDO ══
console.log('\n── a gema 1 ──');
{
  const A = S.avesso;
  check(A.frase.at(-1) === 'conf' && A.talhadas.map((t) => t[0]).join() === A.frase.join() && A.casas.length === 2, `a lâmina baixa tem a marca (o dado quica); no avesso, «${A.frase[0]} ▢ ▢ ${A.frase.slice(1).join(' ')}»`);
  const fechado = chega(S.caixa, [...S.batentes, ...S.laminas.map((l) => (l.eixo === 'x' ? [l.c - 0.07, l.de, l.c + 0.07, l.ate] : [l.de, l.c - 0.07, l.ate, l.c + 0.07])), [A.caixa[0], A.caixa[2], A.caixa[3], A.caixa[5]]], [-5, -6]);
  check(!fechado([-5.2, -1.6]), 'do corredor da entrada não se entra no canto: só pelo lado, com a comprida riscada');
  const x = [...A.talhadas.map((t) => [t[1] - A.letra / 2, t[1] + A.letra / 2]), ...A.casas.map((c) => [c - 0.28, c + 0.28])].sort((p, q) => p[0] - q[0]);
  check(x.every((q, i) => !i || q[0] > x[i - 1][1] - 0.02) && x[0][0] > A.caixa[0] && x.at(-1)[1] < S.laminas[0].c, 'a frase e os dois lugares cabem no avesso, sem se tocar');
  check(!/gemaAberta|nicho/.test(codigo.slice(codigo.indexOf('const aceita'), codigo.indexOf('let rev'))), 'a porta não olha para o segredo, nem o segredo para a porta');
  const n = 174;
  console.log(`  à força: ${n} × ${n} pares de palavras para ${A.aceita.length} que servem; e errar não dá sinal nenhum além do gesto dele, que nega`);
}

console.log('\n── a língua ──');
{
  // (as palavras, cada uma já ensinada antes: docs/cap6/textos.md §3.1; `extra` = as que se escrevem)
  const lex = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url), 'utf8'));
  const cap = Object.fromEntries((Array.isArray(lex) ? lex : lex.words ?? Object.values(lex)).map((w) => [w.id, w.cap]));
  const usadas = [...new Set([...S.verga, ...S.laminas.flatMap((l) => l.palavras), ...S.avesso.frase, ...S.avesso.aceita.flat()])];
  check(usadas.every((w) => cap[w] !== undefined && cap[w] <= 5), `as ${usadas.length} palavras são dos capítulos 1 a 5`);
  const V = vocabulario();
  const CAP5 = ['seguir', 'ir', 'vir']; // (o capítulo 5 as ensina com o uso: docs/cap5/textos.md)
  const pede = [...new Set([...S.verga, ...S.avesso.frase, 'menos', 'n1'])];
  const mal = pede.filter((w) => !CAP5.includes(w) && !V.get(w)?.fortes);
  check(!mal.length, `as que a porta e o segredo pedem já têm achado forte (${pede.join(', ')})${mal.length ? `; FALTAM ${mal}` : ''}`);
  const dura = [...S.laminas.flatMap((l) => l.palavras), ...S.avesso.frase];
  check(!dura.some((w) => ['voce', 'casa', 'crime', 'pena', 'condenado', 'sentenca', 'escrivao', 'lancar', 'denovo', 'perg', 'nunca', 'nao', 'sem', 'fora', 'julgar', 'escolher', 'acender'].includes(w)), 'nada da acusação nem dos finais está talhado na sala');
}
console.log('\n── a ficha da régua (docs/DIFICULDADE.md §2) ──');
{
  // I: caem duas suposições («só eu atravesso», «a parede sempre volta») · O: o que se quer se lê, o como não · M: um laço (o risco move a gente, a gente segura o risco) ·
  // Inf: espalhada na sala, tudo à vista
  const f = { I: 3, O: 2, M: 3, Inf: 1, F: FORCA };
  const t = Object.values(f).reduce((a, b) => a + b, 0);
  check(t >= 10 && f.F === 3, `I ${f.I} · O ${f.O} · M ${f.M} · Inf ${f.Inf} · F ${f.F} = ${t}: faixa ${t >= 13 ? 4 : 3}`);
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
