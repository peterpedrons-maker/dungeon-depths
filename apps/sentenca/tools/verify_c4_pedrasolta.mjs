// Verifica «PEDRA SOLTA» (capítulo 4, s1; a 1ª introdução da TROCA; docs/cap4/puzzles.md §1; docs/cap4/planta.md §4). A sala ainda não existe: o
// verificador lê o bloco SALA do projeto (docs/cap4/puzzles.md, `<!-- SALA:c4pedrasolta -->`) e, quando a sala for feita, o de
// src/scene/rooms/c4pedrasolta.ts (`const SALA = { ... }; // fim da SALA`), o mesmo bloco colado lá. Prova, sobre o modelo da sala:
//   1. a planta e a geometria: a caixa da planta (16 × 18), as casas dentro dela, e DE ONDE SE TOCA cada casa, calculado pela linha de visão
//      (vista de cima, contra as paredes de rocha, que vão até o teto) e pelo alcance do arremesso da face 4: o calculado tem de ser o declarado;
//      os nichos da chegada não se tocam do chão, e a passarela não se toca da chegada;
//   2. a sala como jogo (sala de espaço, sem julgamento): o caminho mais curto, todos os caminhos mínimos (a mesma ideia em todos: uma troca
//      MARCADA num lado da fenda e TERMINADA no outro, e as duas pedras na passarela), ninguém fica preso;
//   3. as pistas necessárias e as armadilhas: sem a marca que espera, sem a casa vazia, sem a pedra do tablado, nenhuma saída; o tambor não serve
//      (o colar); a pedra que fechava a fenda é a que falta na ponte;
//   4. a sorte (L1): o plano ao acaso, o andarilho cego, o «um por um», o explorador que mapeia os estados;
//   5. a ficha da régua;
//   6. o ENSINO da lanterna em cima da porta (o bloco ENSINO da sala, fora do puzzle): isolado pelo colar, no tablado, sem nada da s2.
// Uso: node tools/verify_c4_pedrasolta.mjs
import { lerSala, plantaSala, portaLocal, alcance, livre, pontosDe, criaJogo, maisCurto, caminhosMinimos, distAteFim, alcancaveis, pPlano, andarilho, umPorUm, explorador, sorteio } from './troca_modelo.mjs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const { SALA, fonte } = lerSala('c4pedrasolta', 'c4pedrasolta.ts');
console.log(`(o bloco SALA de ${fonte})`);
const { X0, X1, Z0, Z1 } = SALA.caixa;
const CASAS = SALA.casas.map((c) => c.id);
const CI = Object.fromEntries(CASAS.map((id, i) => [id, i]));
const COISAS = SALA.coisas.map((c) => c.id);
const ZONAS = Object.keys(SALA.zonas);
const ZI = Object.fromEntries(ZONAS.map((z, i) => [z, i]));
const segs = SALA.paredes;

// ══ 1. A PLANTA E A GEOMETRIA ══
console.log('1. A planta e a geometria');
check(X1 - X0 === SALA.planta.largura && Z1 - Z0 === SALA.planta.comprimento, `a caixa é a da planta: ${X1 - X0} × ${Z1 - Z0} m (planta.md §4: 16 × 18), o chão a ${SALA.planta.nivel} m`);
check(SALA.casas.every((c) => c.p[0] > X0 && c.p[0] < X1 && c.p[2] > Z0 && c.p[2] < Z1), 'todas as casas ficam dentro da caixa (os berços na frente das paredes, os buracos no chão)');
{
  // a caixa e as portas batem com a ferramenta da planta (a sala 1: a entrada no sul, vinda da cabine; a saída no oeste, para a s2)
  const P = plantaSala('1');
  const [ox, oy] = SALA.mundo.origem;
  const caixa = [ox + X0, oy + Z0, ox + X1, oy + Z1];
  check(caixa.every((v, i) => Math.abs(v - P.rect[i]) < 1e-6), `no mundo, a sala vai de x ${caixa[0]} a ${caixa[2]} e de y ${caixa[1]} a ${caixa[3]}: a caixa da planta (${P.rect.join(', ')})`);
  const sai = portaLocal(P.ext, SALA.mundo.origem);
  check(P.ext.lado === SALA.mundo.saida.parede && Math.abs(sai.z - SALA.mundo.saida.z) < 1e-6 && P.ent.lado === SALA.mundo.entrada.parede, `a entrada na parede ${P.ent.lado} (a da cabine; na planta, x = ${P.ent.pos}, o meio do poço P: x local ${SALA.mundo.entrada.x}) e a saída na parede ${P.ext.lado}, z local ${sai.z} (a y ${P.ext.pos} do mundo)`);
  const [cx0, , cx1] = SALA.zonas.C.rects[0];
  const [, tz0, , tz1] = SALA.zonas.T.rects[0];
  check(SALA.mundo.entrada.x > cx0 + 0.6 && SALA.mundo.entrada.x < cx1 - 0.6 && sai.z > tz0 + 0.8 && sai.z < tz1 - 0.8, 'a cabine abre na chegada (a porta da cabine no meio da parede sul dela) e a saída fica no tablado (a parede oeste dele)');
}
const fis = SALA.fisica4;
const toca = {};
for (const z of ZONAS) {
  const zo = SALA.zonas[z];
  const pts = pontosDe(zo.rects, SALA.obstaculos ?? [], 0.25, zo.folga ?? 0.3);
  toca[z] = [];
  for (const c of SALA.casas) {
    const dy = c.p[1] - SALA.mao;
    const R = alcance(fis, dy);
    const ok = pts.some((p) => c.faces.some((f) => Math.hypot(f[0] - p[0], f[1] - p[1]) <= R && livre(p, f, segs)));
    if (ok) toca[z].push(c.id);
  }
}
for (const z of ZONAS) {
  const decl = [...SALA.zonas[z].toca].sort().join(',');
  const calc = [...toca[z]].sort().join(',');
  check(decl === calc, `de ${z} (${SALA.zonas[z].nome}) se tocam: ${calc || 'nada'}${decl === calc ? '' : ` (o bloco declara ${decl})`}`);
}
check(!toca.C.some((id) => id.startsWith('h')) && !toca.A.some((id) => id.startsWith('c')) && !toca.B.some((id) => id.startsWith('c')) && !toca.T.some((id) => id.startsWith('c')), 'os nichos da chegada (c1, c2) só se tocam da chegada; a passarela (h1, h2) nunca se toca da chegada: a fenda e o penedo cortam as duas visões');
{
  // nenhuma visão reta atravessa a fenda até uma casa do outro lado (o penedo na boca leste)
  const ptsC = pontosDe(SALA.zonas.C.rects, [], 0.2, 0.2);
  const longe = SALA.casas.filter((c) => !SALA.zonas.C.toca.includes(c.id));
  const vaza = longe.filter((c) => ptsC.some((p) => c.faces.some((f) => livre(p, f, segs))));
  check(vaza.length === 0, `da chegada não se VÊ nenhuma casa do chão de rocha nem do tablado, nem pela fenda aberta (a fenda tem ${(SALA.fenda.comprimento).toFixed(1)} m e o penedo fica na boca dela)${vaza.length ? ': ' + vaza.map((c) => c.id).join(', ') : ''}`);
}
{
  // o «não se toca» é sempre a rocha: de nenhum ponto da zona há linha livre até a casa (correndo, o arremesso vai mais longe; a rocha, não)
  const soAlcance = [];
  for (const z of ZONAS) {
    const pts = pontosDe(SALA.zonas[z].rects, SALA.obstaculos ?? [], 0.25, SALA.zonas[z].folga ?? 0.3);
    for (const c of SALA.casas) if (!toca[z].includes(c.id) && pts.some((p) => c.faces.some((f) => livre(p, f, segs)))) soAlcance.push(`${z}→${c.id}`);
  }
  check(soAlcance.length === 0, `todo «não se toca» é a rocha, nunca o alcance (correr não muda nada)${soAlcance.length ? ': ' + soAlcance.join(', ') : ''}`);
}
note(`(o alcance da face 4, sem correr: ${alcance(fis, -SALA.mao).toFixed(1)} m até o chão, ${alcance(fis, 0).toFixed(1)} m na altura da mão)`);

// ══ 2. A SALA COMO JOGO ══
console.log('\n2. A sala como jogo (sala de espaço: chegar ao tablado)');
const colar = SALA.casas.map((c) => c.colar);
const cheia = (s, id) => s.c[CI[id]] >= 0;
const vazia = (s, id) => s.c[CI[id]] < 0;
const inicio = { z: ZI[SALA.inicio.zona], c: CASAS.map((id) => (SALA.inicio.em[id] ? COISAS.indexOf(SALA.inicio.em[id]) : -1)), m: -1 };
const mod = (o = {}) => {
  const J = {
    casas: CASAS,
    coisas: COISAS,
    colar,
    zonas: ZONAS,
    toca: Object.fromEntries(ZONAS.map((z) => [z, toca[z].map((id) => CI[id])])),
    sob: Object.fromEntries(ZONAS.map((z) => [z, (SALA.zonas[z].sob ?? []).map((id) => CI[id])])),
    inicio: o.inicio ?? inicio,
    objetivo: (s) => s.z === ZI[SALA.objetivo.zona],
    passos(s) {
      const out = [];
      for (const p of SALA.passagens) {
        if (ZI[p.de] !== s.z) continue;
        if ((p.vazias ?? []).every((id) => vazia(s, id)) && (p.cheias ?? []).every((id) => cheia(s, id))) out.push([`andar ${p.de}→${p.para}`, { ...s, z: ZI[p.para] }, 'andar', p.s]);
      }
      for (const q of SALA.quedas) if (ZI[q.de] === s.z && q.vazias.every((id) => vazia(s, id))) out.push([`pisar no vazio (${q.de})`, { ...s, z: ZI[q.para] }, 'queda', q.s]);
      return out;
    },
  };
  return criaJogo(J, o);
};
const custo = (a) => (a[2] === 'andar' || a[2] === 'queda' ? a[3] : a[2] === 'recolher' ? 1 : SALA.custo.toque);
const G = mod();
const show = (s) => `${ZONAS[s.z]} · ${CASAS.map((id, i) => (s.c[i] >= 0 ? `${id}=${COISAS[s.c[i]]}` : null)).filter(Boolean).join(' ')}${s.m >= 0 ? ` · ✕ ${CASAS[s.m]}` : ''}`;
const sol = maisCurto(G);
const L = sol ? sol.length : 0;
check(!!sol, `o caminho mais curto, em ${L} ações: ${sol ? sol.map(([, a]) => a[0]).join(' · ') : '—'}`);
const all = alcancaveis(G);
note(`(${all.length} estados alcançáveis: onde o jogador está, onde estão as duas pedras e o tambor, e a marca)`);
{
  const mins = caminhosMinimos(G);
  // a ideia em todos os mínimos: (a) uma troca marcada numa zona e terminada noutra; (b) no fim, a passarela tem P1 (a da fenda) e P2 (a do tablado)
  const cruzada = (p) => {
    for (let k = 0; k < p.length; k++) {
      const [s, a] = p[k];
      if (a[2] !== 'troca') continue;
      // de onde a marca foi feita: a última ação 'marca' antes desta
      for (let j = k - 1; j >= 0; j--) if (p[j][1][2] === 'marca') {
        if (G.S[p[j][0]].z !== G.S[s].z) return true;
        break;
      }
    }
    return false;
  };
  const fim = (p) => {
    const s = G.S[p.at(-1)[0]];
    const ponte = [CI.h1, CI.h2].map((i) => COISAS[s.c[i]]).sort().join(',');
    return ponte === 'P1,P2';
  };
  check(mins.length > 0 && mins.every(cruzada), `todos os ${mins.length} caminhos mínimos têm uma troca MARCADA num lado da fenda e TERMINADA no outro (a marca espera o jogador atravessar)`);
  check(mins.every(fim), 'em todos, a passarela fica com as DUAS pedras: a que fechava a fenda (P1) e a do tablado (P2)');
}
{
  const d = distAteFim(G);
  const presos = all.filter((s) => d[s] < 0);
  check(presos.length === 0, `ninguém fica preso: dos ${all.length} estados, todos levam ao tablado (a queda volta à chegada e a sala fica como está; a pedra na fenda sai de dentro da chegada)`);
  // por que o motor precisa do «recolher desfaz a marca»: sem ele, quem marca o encaixe redondo no chão de rocha, fecha a fenda de novo e cai no
  // fosso volta à chegada com a fenda fechada e uma marca que nada dali desfaz nem troca (o colar não bate): preso
  const S0 = mod({ semRecolher: true });
  const d0 = distAteFim(S0);
  const p0 = alcancaveis(S0).filter((s) => d0[s] < 0);
  const ex = p0.map((s) => S0.S[s]).find((s) => s.z === ZI.C);
  check(p0.length > 0 && !!ex, `sem «recolher desfaz a marca», ${p0.length} estados ficariam presos (ex.: ${ex ? show(ex) : '—'}): a regra 5 da especificação (§M.3) é necessária`);
}

// ══ 3. AS PISTAS NECESSÁRIAS E AS ARMADILHAS ══
console.log('\n3. As pistas necessárias e as armadilhas');
check(!maisCurto(mod({ semEspera: true })), 'se a marca sumisse quando o jogador muda de lado (o hábito do 1º toque: «as duas casas têm de estar à vista»), não haveria saída');
check(!maisCurto(mod({ semVazio: true })), 'se só coisa trocasse com coisa (a casa vazia não valesse), não haveria saída: os dois buracos da passarela estão vazios');
{
  const sem = { ...inicio, c: inicio.c.map((v, i) => (CASAS[i] === 't1' ? -1 : v)) };
  check(!maisCurto(mod({ inicio: sem })), 'sem a pedra do tablado (P2), não há saída: uma pedra só não faz a passarela');
  const semP1 = { ...inicio, c: inicio.c.map((v, i) => (CASAS[i] === 'g' ? -1 : v)) };
  check(!maisCurto(mod({ inicio: semP1 })), 'sem a pedra da fenda (P1), também não: a pedra que fechava o caminho é a que falta na ponte');
}
{
  const sc = mod({ semColar: true });
  const p = maisCurto(sc);
  const usaTambor = p && (() => {
    const s = sc.S[p.at(-1)[0]];
    return [CI.h1, CI.h2].some((i) => COISAS[s.c[i]] === 'TAMBOR');
  })();
  const mins = caminhosMinimos(sc, 20000);
  const algumTambor = mins.some((q) => {
    const s = sc.S[q.at(-1)[0]];
    return [CI.h1, CI.h2].some((i) => COISAS[s.c[i]] === 'TAMBOR');
  });
  check(!!p && (usaTambor || algumTambor), `se tudo coubesse em tudo, o tambor (redondo) faria a ponte com uma pedra (${mins.length} caminhos mínimos, alguns com ele): é o colar que o recusa (o quique ensina)`);
}
{
  // o tambor nunca vai para a passarela no jogo de verdade
  const tambor = COISAS.indexOf('TAMBOR');
  check(all.every((s) => G.S[s].z < 0 || (G.S[s].c[CI.h1] !== tambor && G.S[s].c[CI.h2] !== tambor)), 'no jogo, o tambor nunca entra na passarela (só nas duas casas redondas)');
}
{
  // a armadilha: o 1º reflexo no chão de rocha é pôr a pedra do tablado num buraco; aí falta a 2ª, que ficou num nicho da chegada (que dali não se vê)
  const s0 = G.S.find((s) => s.z === ZI.A && s.c[CI.h1] === COISAS.indexOf('P2') && s.c[CI.c1] === COISAS.indexOf('P1') && s.m < 0);
  const i0 = s0 ? G.idx.get(G.key(s0)) : -1;
  const sem = mod({ semEspera: true, inicio: s0 });
  check(!!s0 && !maisCurto(sem) && !!maisCurto(G, i0), 'com a pedra do tablado na passarela e a da fenda num nicho da chegada, só a marca que espera fecha a ponte (de um lado só, não há como)');
}

// ══ 4. A SORTE (L1) ══
console.log('\n4. A sorte e o custo de testar');
const T_PENSAR = SALA.custo.pensar * 60;
const p1 = pPlano(G, L);
check(p1 <= 1 / 100, `o plano ao acaso: ${L} ações sorteadas chegam ao tablado 1 vez em ${Math.round(1 / p1).toLocaleString('pt-BR')} (com o dobro, 1 em ${Math.round(1 / pPlano(G, 2 * L)).toLocaleString('pt-BR')})`);
const rnd = sorteio(20261220);
const wN = andarilho(G, null, rnd);
const wT = andarilho(G, custo, rnd);
const U = umPorUm(G, custo, rnd);
const Xp = explorador(G, custo, rnd);
const min = (s) => `${Math.round(s / 60)} min`;
note(`quem pensa: ${L} ações; T pensar estimado ${min(T_PENSAR)} (a chegada ensina os dois toques; no chão de rocha, ver que falta uma pedra, que ela ficou na chegada e que a marca espera)`);
note(`o andarilho cego: ~${Math.round(wN.t)} ações, ~${min(wT.t)} (${(wT.t / T_PENSAR).toFixed(1)} vezes o pensar; ${wT.metodo})`);
note(`«um por um»: ~${Math.round(U.n)} ações, ~${min(U.t)} (${(U.t / T_PENSAR).toFixed(1)} vezes)`);
note(`o explorador que mapeia os estados: ~${Math.round(Xp.n)} ações, ~${min(Xp.t)} (${(Xp.t / T_PENSAR).toFixed(1)} vezes)`);
check(wT.t >= 5 * T_PENSAR && U.t >= 5 * T_PENSAR, `o andarilho e o «um por um» custam mais de 5 vezes o pensar (${(wT.t / T_PENSAR).toFixed(0)} e ${(U.t / T_PENSAR).toFixed(0)})`);
check(Xp.t >= 3 * T_PENSAR, `o explorador custa ${(Xp.t / T_PENSAR).toFixed(1)} vezes o pensar (uma introdução, a faixa 2, pede 3)`);
note('quem pensa pela metade: (a) quem não percebe que a marca espera fica preso (seção 3), não chuta; (b) quem entende a marca e esqueceu a pedra da chegada procura uma 3ª pedra que não existe (o tambor quica: não cabe).');

// ══ 5. A RÉGUA ══
console.log('\n5. A régua');
check(SALA.custo.julgamento === null, 'sala de espaço, sem julgamento e sem recusa (como Vertigem): o que volta é o «Reiniciar a sala»; o recomecar() repõe as duas pedras, o tambor e apaga a marca');
{
  // F pela régua (salas de espaço: o T ideal é o do explorador, o melhor testador que não lê)
  const r = Xp.t / T_PENSAR;
  const F = r >= 5 && p1 <= 1 / 1000 ? 3 : r >= 3 ? 2 : r >= 1 ? 1 : 0;
  const nota = 2 + 2 + 1 + 2 + F;
  check(F >= 2, `F = ${F} (o explorador ${r.toFixed(1)} vezes o pensar; p1 = 1 em ${Math.round(1 / p1).toLocaleString('pt-BR')}): a introdução pede F ≥ 2`);
  note(`Ficha: introdução da face (a 1ª da Troca) · I 2 (caem «as duas casas têm de estar à vista ao mesmo tempo» e «trocar pede duas coisas»: a casa vazia vale, e a marca espera o jogador atravessar; e a pedra que FECHAVA o caminho é a que FAZ a ponte) · O 2 ((a) o papel: não, não há texto; (b) as peças como parecem: não, o obstáculo da chegada é a pedra que falta; (c) a regra escrita: nenhuma; (d) «qual combinação?»: não, é um caminho) · M 1 (uma mecânica, um recurso para dois usos) · Inf 2 (de nenhum ponto se veem juntas a pedra da chegada e a passarela) · F ${F} · nota ${nota} → faixa ${nota >= 10 && F === 3 ? '3 pela conta (é uma introdução: entra como a 1ª das duas)' : 2}`);
}
// ══ 6. O ENSINO DA LANTERNA EM CIMA DA PORTA (fora do puzzle; docs/cap4/puzzles.md §1.12) ══
// O bloco ENSINO da sala: a porta de saída com a lanterna no gancho de cima e a frase acesa; a porta emparedada com o gancho vazio e o lintel no
// escuro. Prova que ele NÃO MEXE no puzzle (o colar o isola: o espaço de estados da sala é o de cima vezes o dele, e nada daqui abre ou fecha
// passagem), que ele ensina o que a s2 pede sem entregar a s2 (as palavras dele são ensinadas e nenhuma é das pedras da s2), e que a marca dele não
// atravessa para a s2 (a regra do motor: a marca não atravessa salas).
console.log('\n6. O ensino da lanterna em cima da porta (fora do puzzle)');
{
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../src/scene/rooms/c4pedrasolta.ts', import.meta.url), 'utf8');
  const a = src.indexOf('\nconst ENSINO = ');
  const b = src.indexOf('; // fim do ENSINO', a);
  check(a >= 0 && b > a, 'a sala tem o bloco ENSINO');
  const E = JSON.parse(src.slice(a + '\nconst ENSINO = '.length, b));
  const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url), 'utf8'));
  const CAP = Object.fromEntries((Array.isArray(LEX) ? LEX : Object.values(LEX)).map((w) => [w.id, w.cap]));
  const coloresSala = new Set([...SALA.casas.map((c) => c.colar), ...SALA.coisas.map((c) => c.colar)]);
  const coloresEns = new Set([...E.casas.map((c) => c.colar), ...E.coisas.map((c) => c.colar)]);
  check([...coloresEns].every((k) => !coloresSala.has(k)), `o colar do ensino (${[...coloresEns].join(', ')}) não é de nenhuma casa nem coisa da sala (${[...coloresSala].join(', ')}): toda troca entre os dois quica, e o puzzle (seções 2 a 4) é o mesmo`);
  check(E.casas.every((c) => !SALA.casas.some((s) => s.id === c.id)) && E.casas.every((c) => c.p[1] >= 2.0), 'as casas do ensino são outras (ids próprios) e ficam no alto (o gancho a 4,4 m: nem a cabeça nem a passagem esbarram nelas)');
  check(!(SALA.passagens ?? []).some((p) => [...(p.vazias ?? []), ...(p.cheias ?? [])].some((id) => E.casas.some((c) => c.id === id))), 'nenhuma passagem da sala depende de uma casa do ensino (a saída fica aberta com a frase acesa ou não)');
  const T = E.casas.map((c) => c.p);
  check(T.every((p) => p[0] > X0 && p[0] < X1 && p[2] > SALA.zonas.T.rects[0][1] && p[2] < SALA.zonas.T.rects[0][3]), 'os dois ganchos ficam no tablado (depois da ponte: quem os vê já resolveu a sala)');
  const comLanterna = Object.entries(E.inicio).filter(([, v]) => v === 'LANTERNA').map(([k]) => k);
  const saida = E.casas.find((c) => c.porta === 'saida');
  check(comLanterna.length === 1 && saida && comLanterna[0] === saida.id && E.casas.length === 2, 'no começo a lanterna está no gancho da porta de saída (a frase acesa) e o outro gancho, o da emparedada, está vazio (o lintel no escuro): a diferença à vista é só a lanterna');
  check(Math.abs(saida.p[0] - X0) < 0.3 && Math.abs(saida.p[2] - SALA.mundo.saida.z) < 1e-6, `o gancho da saída fica em cima da porta oeste (z ${SALA.mundo.saida.z})`);
  const palavras = Object.values(E.frases).flat();
  check(palavras.every((w) => CAP[w] !== undefined && CAP[w] <= 1), `as frases dos lintéis usam só palavras do capítulo 1 (${[...new Set(palavras)].join(', ')})`);
  const s2 = lerSala('c4obraparada', 'c4obraparada.ts').SALA;
  const daS2 = new Set([...s2.coisas.map((c) => c.nome).filter(Boolean), 'pedra']);
  check(palavras.every((w) => !daS2.has(w)) && Object.values(E.frases).every((f) => f.join(' ') !== s2.porta.frase.join(' ')), `nada da s2 está nas frases: nem a frase da porta dela, nem a pedra, nem os nomes das pedras (${[...daS2].join(', ')})`);
  check(E.coisas.length === 1 && E.coisas[0].id === s2.coisas.find((c) => c.acesa)?.id && E.coisas[0].colar === s2.coisas.find((c) => c.acesa)?.colar, 'a coisa do ensino é a lanterna da s2 (o mesmo desenho e o mesmo colar de argola dos ganchos dela)');
  note('a marca não atravessa salas (engine/troca.ts: «até o jogador SAIR DA SALA»; verify_troca): a lanterna da s1 não vai para a s2; o ensino não abre atalho na s2 e não muda a dedução dela (o bloco SALA da s2 não muda)');
}

console.log(fail ? '\nFALHOU' : '\nOK: Pedra Solta: a chegada ensina os dois toques (a pedra sai da fenda para um nicho); a ponte pede a mesma pedra, que dali não se vê: a marca espera o jogador atravessar. Sem a marca que espera, sem a casa vazia ou sem uma das duas pedras, não há saída; ninguém fica preso.');
process.exit(fail ? 1 : 0);
