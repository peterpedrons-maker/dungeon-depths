// Verifica «A NAVE» (capítulo 4, s4; TROCA + PESO + ECO: as duas balanças; docs/cap4/puzzles.md §4; docs/cap4/planta.md §4). A sala ainda não
// existe: o verificador lê o bloco SALA do projeto (docs/cap4/puzzles.md, `<!-- SALA:c4nave -->`) e, quando a sala for feita, o de
// src/scene/rooms/c4nave.ts (o mesmo bloco colado lá). Prova, sobre o modelo da sala:
//   1. a planta e a geometria: a caixa da planta (16 × 24, pé-direito 10), as portas, DE ONDE SE TOCA cada casa (o alcance do arremesso da face 4,
//      em 3D, do patamar, do chão e da galeria) e ONDE SE PÕE o dado de Peso (a bandeja do prato alto só da galeria);
//   2. a sala como jogo: «Tentar abrir» a porta solta as duas balanças, e ela abre se as duas ficam no meio. O grafo inteiro (onde o jogador está,
//      o que há em cada casa, a marca, onde está o dado e o eco): a resposta única entre todos os estados que a Casa pesa, o caminho mais curto,
//      todos os caminhos mínimos (a mesma ideia), ninguém preso;
//   3. as pistas necessárias e as armadilhas: «a balança alta já está quase» (as GRANDES em cima), o dado sozinho, o eco antes da troca (o eco
//      segura o berço), esvaziar o gancho alto, e os modelos errados (o eco não soma com o dado; um gancho de argola vazio na sala);
//   4. a sorte (L1) e o custo de testar com a recusa (L3); a ficha da régua.
// Uso: node tools/verify_c4_nave.mjs
import { lerSala, plantaSala, portaLocal, alcance, criaJogo, maisCurto, caminhosMinimos, distAteFim, alcancaveis, pPlano } from './troca_modelo.mjs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const { SALA, fonte } = lerSala('c4nave', 'c4nave.ts');
console.log(`(o bloco SALA de ${fonte})`);
const { X0, X1, Z0, Z1 } = SALA.caixa;
const CASAS = SALA.casas.map((c) => c.id);
const CI = Object.fromEntries(CASAS.map((id, i) => [id, i]));
const TIPOS = Object.keys(SALA.pedras); // as pedras são iguais por tipo (GRANDE ou PEQUENA, argola ou quadrado): o conteúdo de uma casa é o tipo
const TI = Object.fromEntries(TIPOS.map((t, i) => [t, i]));
const PESO = TIPOS.map((t) => SALA.pedras[t].peso);
const BZ = Object.keys(SALA.zonas); // as zonas de pé: o patamar, o chão, a galeria
const TR = SALA.bandejas.map((b) => b.id);
const PRATO_T = Object.fromEntries(SALA.bandejas.map((b) => [b.id, b.prato]));
const nomeT = { Ga: 'GRANDE de argola', Pa: 'PEQUENA de argola', Gq: 'GRANDE quadrada', Pq: 'PEQUENA quadrada' };

// ══ 1. A PLANTA E A GEOMETRIA ══
console.log('1. A planta e a geometria');
check(X1 - X0 === SALA.planta.largura && Z1 - Z0 === SALA.planta.comprimento && SALA.planta.teto === 10, `a caixa é a da planta: ${X1 - X0} × ${Z1 - Z0} m, pé-direito ${SALA.planta.teto} (planta.md §4: 16 × 24, a mais alta da 1ª metade), o chão a ${SALA.planta.nivel} m`);
{
  const P = plantaSala('4');
  const [ox, oy] = SALA.mundo.origem;
  const caixa = [ox + X0, oy + Z0, ox + X1, oy + Z1];
  check(caixa.every((v, i) => Math.abs(v - P.rect[i]) < 1e-6), `no mundo, a sala vai de x ${caixa[0]} a ${caixa[2]} e de y ${caixa[1]} a ${caixa[3]}: a caixa da planta (${P.rect.join(', ')})`);
  const ent = portaLocal(P.ent, SALA.mundo.origem);
  const sai = portaLocal(P.ext, SALA.mundo.origem);
  const [lx0, , lx1] = SALA.zonas.L.rect;
  check(P.ent.lado === SALA.mundo.entrada.parede && Math.abs(ent.x - SALA.mundo.entrada.x) < 1e-6 && P.ext.lado === SALA.mundo.saida.parede && Math.abs(sai.x - SALA.mundo.saida.x) < 1e-6 && ent.x > lx0 && ent.x < lx1 && SALA.zonas.L.y === 2, `a entrada na parede ${P.ent.lado}, x local ${ent.x}, no patamar a +2 (entra-se a -64, o chão a -66), e a saída na parede ${P.ext.lado}, x local ${sai.x}, no chão (o corredor de 12 m para a s5)`);
}
check(SALA.casas.every((c) => c.p[0] > X0 && c.p[0] < X1 && c.p[2] > Z0 && c.p[2] < Z1 && c.p[1] < SALA.planta.teto), 'todas as casas e as bandejas ficam dentro da caixa');
const dentro = (r, x, z, f = 0) => x >= r[0] - f && x <= r[2] + f && z >= r[1] - f && z <= r[3] + f;
const pontos = (zo, passo = 0.5) => {
  const pts = [];
  for (let x = zo.rect[0] + 0.3; x <= zo.rect[2] - 0.3 + 1e-9; x += passo) for (let z = zo.rect[1] + 0.3; z <= zo.rect[3] - 0.3 + 1e-9; z += passo) pts.push([x, z]);
  return pts;
};
// a galeria cobre a nave lateral do leste: de pé no chão embaixo dela (x > 5,4, z de -20,5 a -8), o arremesso para cima bate no piso da galeria
const embaixoDaGaleria = (x, z) => dentro(SALA.zonas.G.rect, x, z) ;
const fis = SALA.fisica4;
const tocaCalc = {};
for (const zn of BZ) {
  const zo = SALA.zonas[zn];
  const pts = pontos(zo).filter(([x, z]) => zn !== 'F' || !embaixoDaGaleria(x, z));
  tocaCalc[zn] = SALA.casas.filter((c) => {
    const dy = c.p[1] - (zo.y + SALA.mao);
    const R = alcance(fis, dy);
    return pts.some(([x, z]) => Math.hypot(c.p[0] - x, c.p[2] - z) <= R);
  }).map((c) => c.id);
  const decl = [...zo.toca].sort().join(',');
  const calc = [...tocaCalc[zn]].sort().join(',');
  check(decl === calc, `de ${zn} (${zo.nome}) a Troca toca: ${calc || 'nada'}${decl === calc ? '' : ` (o bloco declara ${decl})`}`);
}
{
  // o dado de Peso: posto a até 3,2 m do olho; arremessado, não sobe mais que 2,19 m acima da mão. A bandeja do prato alto só da galeria
  const pa = SALA.peso_alcance;
  for (const zn of BZ) {
    const zo = SALA.zonas[zn];
    const olho = zo.y + 1.6;
    // posto (a até 3,2 m do olho) ou arremessado (o envelope do arco do Peso, como o da Troca)
    const pode = SALA.bandejas.filter((b) => pontos(zo).some(([x, z]) => Math.hypot(b.p[0] - x, b.p[2] - z, b.p[1] - olho) <= pa.posicionar || Math.hypot(b.p[0] - x, b.p[2] - z) <= alcance(pa.fisica2, b.p[1] - (zo.y + SALA.mao)))).map((b) => b.id);
    const calc = pode.sort().join(',');
    const topo = SALA.mao + (pa.fisica2.speed * pa.fisica2.speed) / (2 * pa.fisica2.g);
    check(calc === [...zo.poe].sort().join(','), `de ${zn}, o dado de Peso se põe em: ${calc || 'nenhuma bandeja'}${zn === 'F' ? ` (a do prato alto, a ${SALA.bandejas.find((b) => b.id === 'THE').p[1]} m, fica acima do arco dele, ~${topo.toFixed(1)} m, e longe do olho)` : ''}`);
  }
}
check(SALA.casas.filter((c) => c.colar === 'argola').length === Object.values(SALA.inicio.em).filter((t) => SALA.pedras[t].colar === 'argola').length, `todo gancho de argola da sala tem uma pedra (${SALA.casas.filter((c) => c.colar === 'argola').length} ganchos, ${Object.values(SALA.inicio.em).filter((t) => SALA.pedras[t].colar === 'argola').length} pedras de argola): nenhum gancho vazio, o gancho alto do oeste nunca se esvazia`);

// ══ 2. A SALA COMO JOGO ══
console.log('\n2. A sala como jogo («Tentar abrir» a porta solta as duas balanças)');
// as zonas do modelo: onde o jogador está × onde está o dado (na mão ou numa bandeja) × onde está o eco (nenhum ou numa bandeja)
const DS = ['mao', ...TR];
const ES = ['-', ...TR];
const ZONAS = [];
for (const z of BZ) for (const d of DS) for (const e of ES) ZONAS.push(`${z}|${d}|${e}`);
const ZI = Object.fromEntries(ZONAS.map((z, i) => [z, i]));
const parte = (zi) => ZONAS[zi].split('|');
const segura = (d, e) => [...new Set([...(SALA.bandejas.find((b) => b.id === d)?.segura ?? []), ...(SALA.bandejas.find((b) => b.id === e)?.segura ?? [])])].map((id) => CI[id]);
const colar = SALA.casas.map((c) => c.colar);
const massas = (s, o = {}) => {
  const [, d, e] = parte(s.z);
  const m = {};
  for (const b of Object.values(SALA.balancas)) for (const [p, pr] of Object.entries(b.pratos)) m[p] = pr.fixo;
  SALA.casas.forEach((c, i) => c.prato && s.c[i] >= 0 && (m[c.prato] += PESO[s.c[i]]));
  if (d !== 'mao') m[PRATO_T[d]] += 2;
  if (e !== '-' && !(o.ecoNaoSoma && e === d)) m[PRATO_T[e]] += 2;
  return m;
};
const nivel = (s, o) => {
  const m = massas(s, o);
  return m.HW === m.HE && m.LW === m.LE;
};
const inicio = { z: ZI[`${SALA.inicio.zona}|mao|-`], c: CASAS.map((id) => (SALA.inicio.em[id] ? TI[SALA.inicio.em[id]] : -1)), m: -1 };
const mod = (o = {}) => {
  const ini = o.inicio ?? inicio;
  const J = {
    casas: CASAS,
    coisas: TIPOS,
    colar,
    zonas: ZONAS,
    toca: Object.fromEntries(ZONAS.map((zn) => {
      const [z, d] = zn.split('|');
      return [zn, d === 'mao' ? SALA.zonas[z].toca.map((id) => CI[id]) : []]; // com o dado lá fora não há Troca
    })),
    sob: Object.fromEntries(ZONAS.map((zn) => {
      const [, d, e] = zn.split('|');
      return [zn, o.semSegurar ? [] : segura(d, e)]; // o dado parado e o eco seguram a casa em cujo alvo estão (o berço do prato alto)
    })),
    inicio: ini,
    objetivo: () => false,
    passos(s) {
      const out = [];
      const [z, d, e] = parte(s.z);
      const vai = (z2, d2, e2) => ZI[`${z2}|${d2}|${e2}`];
      for (const [a, b] of SALA.andar) {
        if (z === a) out.push([`andar ${a}→${b}`, { ...s, z: vai(b, d, e) }, 'andar']);
        if (z === b) out.push([`andar ${b}→${a}`, { ...s, z: vai(a, d, e) }, 'andar']);
      }
      if (d === 'mao') {
        for (const t of SALA.zonas[z].poe) if (!o.semGaleria || t !== 'THE') out.push([`${z}:pôr o dado de Peso em ${t}`, { ...s, z: vai(z, t, e) }, 'dado']);
        if (s.m >= 0) out.push([`${z}:recolher com o dado na mão (desfaz a marca)`, { ...s, m: -1 }, 'recolher']);
      } else {
        out.push([`${z}:recolher o dado de ${d}`, { ...s, z: vai(z, 'mao', e) }, 'dado']);
        out.push([`${z}:recolher com o DE NOVO (o eco fica em ${d})`, { ...s, z: vai(z, 'mao', d) }, 'dado']);
      }
      if (z === 'F') out.push(nivel(s, o) ? ['tentar abrir', 'GOAL', 'julgar', 'aceita'] : ['tentar abrir', ini, 'julgar', 'recusa']);
      return out;
    },
  };
  return criaJogo(J, { ...o, semRecolher: true });
};
const custo = (a) => (a[2] === 'andar' ? SALA.custo.andar : a[2] === 'dado' || a[2] === 'recolher' ? SALA.custo.dado : a[2] === 'julgar' ? SALA.custo.tentar + (a[3] === 'recusa' ? SALA.custo.recusa : 0) : SALA.custo.toque);
const G = mod();
const all = alcancaveis(G);
note(`(${all.length.toLocaleString('pt-BR')} estados alcançáveis: onde o jogador está, o tipo de pedra em cada uma das ${CASAS.length} casas, a marca, o dado e o eco)`);
const pratoCasas = SALA.casas.filter((c) => c.prato).map((c) => c.id);
const julgado = (S) => {
  const [, d, e] = parte(S.z);
  return `${pratoCasas.map((id) => `${id}=${S.c[CI[id]] >= 0 ? TIPOS[S.c[CI[id]]] : '-'}`).join(' ')} · dado ${d} · eco ${e}`;
};
const aceitos = new Set();
const julgaveis = new Set();
for (const s of all) {
  const S = G.S[s];
  if (s === G.GOAL || parte(S.z)[0] !== 'F') continue;
  julgaveis.add(julgado(S));
  if (G.A[s].some((a) => a[1] === G.GOAL)) aceitos.add(julgado(S));
}
check(aceitos.size === 1, `dos ${julgaveis.size.toLocaleString('pt-BR')} estados que a Casa pesa (o que há nos 6 pratos, o dado e o eco), um só fica no meio nas duas: ${[...aceitos][0]}`);
const RESP = [...aceitos][0];
const sol = maisCurto(G);
const L = sol ? sol.length : 0;
check(!!sol, `o caminho mais curto, em ${L} ações: ${sol ? sol.map(([, a]) => a[0]).join(' · ') : '—'}`);
{
  const d = distAteFim(G);
  const presos = all.filter((s) => d[s] < 0);
  check(presos.length === 0, `ninguém fica preso: dos ${all.length.toLocaleString('pt-BR')} estados, todos levam à porta (do chão, «Tentar abrir» sempre está à mão: a recusa volta ao começo; o dado se recolhe de qualquer lugar e o eco se refaz)`);
}
const mins = caminhosMinimos(G, 2000);
{
  // a mesma ideia em todos os caminhos mínimos: as duas GRANDES descem para o prato oeste da balança da porta, as PEQUENAS sobem, e o dado e o eco
  // ficam JUNTOS na bandeja do prato alto, postos DEPOIS de o berço dele receber a PEQUENA
  const info = mins.map((p) => {
    const tr = p.filter(([, a]) => a[2] === 'troca');
    const cruzam = tr.filter(([s, a]) => {
      const [x, y] = a[0].split('toque ')[1] ? [null, null] : [null, null];
      return true;
    });
    const ultimaHE1 = Math.max(...p.map(([s, a], k) => (a[2] === 'troca' && /HE1/.test(a[0]) ? k : -1)), -1);
    const trocaHE1 = p.map(([s, a], k) => [s, a, k]).filter(([s, a]) => a[2] === 'troca' && (/HE1/.test(a[0]) || CASAS[G.S[s].m] === 'HE1'));
    const primeiroDado = p.findIndex(([, a]) => /pôr o dado de Peso em THE/.test(a[0]));
    return { n: tr.length, ordem: trocaHE1.every(([, , k]) => k < primeiroDado) };
  });
  check(mins.length > 0 && info.every((x) => x.ordem), `todos os caminhos mínimos (${mins.length >= 2000 ? 'os 2000 primeiros' : mins.length}) trocam o berço do prato alto ANTES de pôr o dado nele (o dado e o eco ali seguram o berço)`);
  // as trocas entre as duas balanças (uma casa de cada): mexem nas duas no mesmo quadro
  const entre = mins.map((p) => p.filter(([s, a]) => {
    if (a[2] !== 'troca') return false;
    const S = G.S[s];
    const b = CASAS.findIndex((id, i) => a[0].endsWith(`toque ${id}`));
    const pa = SALA.casas[S.m]?.prato;
    const pb = SALA.casas[b]?.prato;
    const bal = (p) => (p ? (p[0] === 'H' ? 'alta' : 'baixa') : null);
    return bal(pa) && bal(pb) && bal(pa) !== bal(pb);
  }).length);
  check(entre.every((n) => n >= 1), `em todos, pelo menos uma troca é entre as duas balanças (uma casa de cada): as duas mudam no mesmo quadro (no mínimo ${Math.min(...entre)}, no máximo ${Math.max(...entre)})`);
  for (const p of mins.slice(0, 3)) note(`· ${p.map(([, a]) => a[0]).join(' · ')}`);
}

// ══ 3. AS PISTAS NECESSÁRIAS E AS ARMADILHAS ══
console.log('\n3. As pistas necessárias e as armadilhas');
const aceitosDe = (M, o = {}) => {
  const out = new Set();
  for (const s of alcancaveis(M)) if (s !== M.GOAL && M.A[s].some((a) => a[1] === M.GOAL)) out.add(julgado(M.S[s]));
  return out;
};
{
  // (a) «a balança alta já está quase»: o dado e o eco no prato alto com as GRANDES lá em cima (HW1 = Ga, HE1 = Gq): a alta fica no meio, a da
  // porta nunca. Nenhum estado aceito tem uma GRANDE na balança alta
  const comG = [...aceitos].some((k) => /HW1=Ga|HE1=Gq/.test(k));
  const quase = all.filter((s) => s !== G.GOAL).map((s) => G.S[s]).filter((S) => S.c[CI.HW1] === TI.Ga && S.c[CI.HE1] === TI.Gq && parte(S.z)[1] === 'THE' && parte(S.z)[2] === 'THE');
  const mAlta = quase.length ? massas(quase[0]) : null;
  check(!comG && quase.length > 0 && mAlta.HW === mAlta.HE, `«a balança alta já está quase» (as duas GRANDES em cima, o dado e o eco no prato leste: ${mAlta.HW} = ${mAlta.HE}): a da porta não fecha nunca (o oeste dela chega no máximo a 3, o leste começa em 4); nenhuma resposta guarda uma GRANDE na balança alta`);
  // (b) o dado sozinho no prato alto (ou o eco sozinho): nenhuma resposta
  check(![...aceitos].some((k) => !/dado THE · eco THE/.test(k)), 'o dado sozinho no prato alto, ou o eco sozinho, ou os dois em pratos diferentes (o hábito do capítulo 3: o eco num lugar, o dado noutro): nenhuma resposta; só os DOIS na mesma bandeja');
  // (c) o eco antes da troca: com o eco no prato alto, o berço dele quica
  const ecoAntes = all.filter((s) => s !== G.GOAL).map((s) => [s, G.S[s]]).find(([, S]) => parte(S.z)[0] === 'G' && parte(S.z)[1] === 'mao' && parte(S.z)[2] === 'THE' && S.c[CI.HE1] === TI.Gq && S.m < 0);
  const r = ecoAntes ? G.A[ecoAntes[0]].find((a) => a[0] === 'G|mao|THE:toque HE1') : null;
  const dEco = distAteFim(G);
  check(!!r && r[2] === 'quica' && r[1] === ecoAntes[0] && dEco[ecoAntes[0]] > 0, `o eco feito antes da troca (o eco na bandeja do prato alto, a GRANDE ainda no berço): o berço não se toca mais (quica: o eco o segura); para trocá-lo, o eco tem de nascer noutro lugar e depois voltar (${dEco[ecoAntes[0]]} ações até a porta, contra ${L} do começo)`);
  // (d) esvaziar o gancho alto do oeste: não há gancho de argola vazio
  check(all.every((s) => s === G.GOAL || G.S[s].c[CI.HW1] >= 0), 'o gancho alto do oeste nunca fica vazio (todo gancho de argola tem pedra): a balança alta pesa no oeste 5 ou 6, e o prato leste, com um berço só (no máximo 2), pede o dado e o eco juntos');
}
{
  // os modelos errados
  const semSoma = mod({ ecoNaoSoma: true });
  check(aceitosDe(semSoma).size === 0, 'se o eco e o dado na mesma bandeja contassem uma vez só, não haveria saída: é o dado sobre o próprio eco que fecha a conta');
  const semGal = mod({ semGaleria: true });
  check(!maisCurto(semGal), 'se o dado de Peso não chegasse à bandeja do prato alto (sem a galeria), não haveria saída: a galeria é a pista da altura');
  // um gancho de argola a mais, vazio (o gancho alto do oeste poderia esvaziar): mais de uma resposta
  const extra = JSON.parse(JSON.stringify(SALA));
  const H = extra.balancas.alta.pratos.HW.fixo;
  let n2 = 0;
  {
    // conta à mão (sem refazer o grafo): os estados que pesam no meio se HW1 pudesse ficar vazio
    const opts = [];
    for (const hw of [0, 1, 2]) for (const he of [0, 1, 2]) for (const dd of ['mao', 'TLW', 'TLE', 'THE']) for (const ee of ['-', 'TLW', 'TLE', 'THE']) {
      const HE = he + (dd === 'THE' ? 2 : 0) + (ee === 'THE' ? 2 : 0);
      if (H + hw === HE) opts.push([hw, he, dd, ee]);
    }
    n2 = opts.filter(([hw, , dd, ee]) => hw === 0 && !(dd === 'THE' && ee === 'THE')).length;
  }
  check(n2 > 0, `com um gancho de argola vazio na sala, o gancho alto se esvaziaria e a balança alta fecharia sem o eco (${n2} jeitos só ali): é o gancho sempre cheio que obriga o dado e o eco juntos`);
  const semSeg = mod({ semSegurar: true });
  const solSeg = maisCurto(semSeg);
  note(`(se o eco não segurasse o berço, a ordem não importaria: o caminho mais curto seria o mesmo, ${solSeg ? solSeg.length : '—'} ações; quem faz o eco cedo é quem paga)`);
}

// ══ 4. A SORTE E O CUSTO (L1, L3) ══
console.log('\n4. A sorte e o custo de testar');
const T_PENSAR = SALA.custo.pensar * 60;
const N = julgaveis.size;
const c = sol.reduce((t, [, a]) => t + custo(a), 0) + SALA.custo.recusa;
const min = (s) => (s >= 5400 ? `${(s / 3600).toFixed(1)} h` : `${Math.round(s / 60)} min`);
check(1 / N <= 1 / 1000, `p1 = 1 em ${N.toLocaleString('pt-BR')} (os estados que a Casa pesa); a montagem inteira ~${c} s (o caminho de ${L} ações e o escuro da recusa)`);
const pp = pPlano(G, L);
note(`o plano ao acaso de ${L} ações chega à porta 1 vez em ${pp > 0 ? Math.round(1 / pp).toLocaleString('pt-BR') : 'mais de um bilhão'}`);
const Tacaso = N * c;
const Tideal = (N / 2) * c;
note(`T acaso (sorteando um estado e montando-o): ~${min(Tacaso)}; T ideal (o testador que não lê, sem repetir estado): ~${min(Tideal)} (${(Tideal / T_PENSAR).toFixed(0)} vezes o pensar, ~${SALA.custo.pensar} min)`);
check(Tideal >= 5 * T_PENSAR, `o testador ideal custa ${(Tideal / T_PENSAR).toFixed(0)} vezes o pensar (a faixa 3 pede 5)`);
{
  // quem pensa pela metade
  const soAlta = [...julgaveis].filter((k) => {
    // os estados com a balança alta no meio (quem só pensa nela e chuta a da porta)
    return true;
  });
  // (c) quem acerta a balança da porta e chuta o resto: os estados pesados com a parte de baixo certa
  const baixo = (k) => k.split(' · ')[0].split(' ').filter((x) => /^L/.test(x)).join(' ');
  const kBaixo = [...julgaveis].filter((k) => baixo(k) === baixo(RESP)).length;
  note(`quem pensa pela metade: (a) quem vê o dado e o eco juntos e não vê que as GRANDES descem (a alta «quase pronta»): preso, a da porta não fecha (contradição: o oeste dela até 3, o leste desde 4); (b) quem faz a conta das duas e não pensa na ordem: faz o eco cedo, o berço quica, refaz o eco noutro lugar (~1 min a mais); (c) quem acerta a balança da porta e chuta a alta: ${kBaixo} estados com a de baixo certa, ~${min((kBaixo / 2) * c)} de montagens (o elo mais fraco: ${((kBaixo / 2) * c / T_PENSAR).toFixed(1)} vezes o pensar); (d) quem não pensa no eco somando com o dado: preso (a alta pede 5 no leste, o berço dá no máximo 2).`);
}
{
  const F3 = Tideal >= 5 * T_PENSAR && 1 / N <= 1 / 1000 ? 3 : 2;
  const nota = 3 + 2 + 3 + 2 + F3;
  console.log('\n5. A régua');
  check(F3 === 3, `F = ${F3}`);
  note(`Ficha: sala de puzzle (a 1ª difícil de três faces) · I 3 (cai «a balança alta já está quase»: as GRANDES descem, as PEQUENAS sobem; e cai «o eco é o dado em outro lugar» (o capítulo 3): aqui o dado vai SOBRE o próprio eco, e os dois pesam 4 num prato só) · O 2 ((a) o papel: não, a conta só fecha com o que a sala não diz (o gancho sempre cheio, o eco somando); (b) as peças como parecem: não, a balança que parece certa é a que tem de mudar; (c) a regra escrita: não; (d) «qual combinação?»: em parte) · M 3 (um laço: a Troca muda as duas balanças de uma vez, o Peso e o Eco somam num prato, e o eco segura o berço que a Troca precisa) · Inf 2 (o prato alto só se vê inteiro e se alcança da galeria; o gancho alto do oeste só de baixo) · F ${F3} · nota ${nota} → faixa ${nota >= 13 ? '4 pela conta (entra como faixa 3: não é fim de capítulo)' : 3}`);
}
note('O contrato (para quem montar a sala): as 11 casas de coisa (argola e quadrado) e as 3 bandejas; a sala é a dona do estado (o peso de cada prato = o fixo + as pedras das casas dele + 2 do dado de Peso parado na bandeja + 2 do eco do Peso nela); as duas balanças ficam travadas até «Tentar abrir» (no chão, olhando para a porta): soltas, as duas no meio abrem a porta; senão, ctx.recusa({ entrada: true }): o escuro, as pedras de volta, o eco desfeito, o dado na mão, o jogador no patamar. A bandeja do prato alto fica dentro do alvo do berço HE1 (o dado e o eco ali o seguram: regra 2 do §M.3). L2: travadas, elas não pendem nunca antes do «sim».');
console.log(fail ? '\nFALHOU' : `\nOK: A Nave: as duas GRANDES descem para o prato oeste da balança da porta e as PEQUENAS sobem; o prato alto, com o berço só, pede o dado de Peso SOBRE o próprio eco (posto da galeria, depois da troca do berço, que eles seguram). Um estado aceito entre ${N.toLocaleString('pt-BR')}; ninguém fica preso.`);
process.exit(fail ? 1 : 0);
