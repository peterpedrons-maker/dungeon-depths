// Verifica «A OBRA PARADA» (capítulo 4, s2; a 2ª introdução da TROCA: o estado vai junto; docs/cap4/puzzles.md §2; docs/cap4/planta.md §4). A
// sala ainda não existe: o verificador lê o bloco SALA do projeto (docs/cap4/puzzles.md, `<!-- SALA:c4obraparada -->`) e, quando a sala for
// feita, o de src/scene/rooms/c4obraparada.ts (o mesmo bloco colado lá). Prova, sobre o modelo da sala:
//   1. a planta e a geometria: a caixa da planta (16 × 22), as casas dentro dela, de onde se toca cada casa (a linha de visão vista de cima, contra
//      a fachada e os dois anteparos, e o alcance da face 4), e que todo «não se toca» é a rocha (correr não muda nada), com a grade ABERTA;
//   2. a sala como jogo: o julgamento («Tentar abrir» a porta: a frase do lintel tem de estar acesa e ser verdade: a pedra DOIS no gancho da
//      porta), o caminho mais curto, todos os caminhos mínimos (a mesma ideia em todos: a luz entra no átrio ANTES, e a pedra DOIS sai do
//      contrapeso da grade por uma troca MARCADA no pátio e TERMINADA no átrio: a grade cai atrás do jogador), ninguém fica preso;
//   3. as pistas necessárias e as armadilhas: a DOIS primeiro, a troca feita «de dentro», a luz fora do lintel, a pedra que já estava no gancho, o
//      peso que ficasse no lugar, a lanterna pesada, sem a marca que espera;
//   4. a sorte (L1) e o custo de testar com a recusa (L3);
//   5. a ficha da régua.
// Uso: node tools/verify_c4_obraparada.mjs
import { readFileSync } from 'node:fs';
import { lerSala,plantaSala, portaLocal, alcance, livre, pontosDe, criaJogo, maisCurto, caminhosMinimos, distAteFim, alcancaveis, pPlano, andarilho, umPorUm, explorador, sorteio } from './troca_modelo.mjs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const { SALA, fonte } = lerSala('c4obraparada', 'c4obraparada.ts');
console.log(`(o bloco SALA de ${fonte})`);
const { X0, X1, Z0, Z1 } = SALA.caixa;
const CASAS = SALA.casas.map((c) => c.id);
const CI = Object.fromEntries(CASAS.map((id, i) => [id, i]));
const COISAS = SALA.coisas.map((c) => c.id);
const KI = Object.fromEntries(COISAS.map((id, i) => [id, i]));
const ZONAS = Object.keys(SALA.zonas);
const ZI = Object.fromEntries(ZONAS.map((z, i) => [z, i]));
const segs = [...SALA.paredes, ...(SALA.grades ?? [])]; // o dado bate na rocha e na grade
const vista = SALA.paredes; // o olho só na rocha
const PESO = SALA.coisas.map((c) => c.peso);
const ACESA = SALA.coisas.map((c) => c.acesa);
const NOME = SALA.coisas.map((c) => c.nome);

// ══ 1. A PLANTA E A GEOMETRIA ══
console.log('1. A planta e a geometria');
check(X1 - X0 === SALA.planta.largura && Z1 - Z0 === SALA.planta.comprimento, `a caixa é a da planta: ${X1 - X0} × ${Z1 - Z0} m (planta.md §4: 16 × 22), o chão a ${SALA.planta.nivel} m`);
check(SALA.casas.every((c) => c.p[0] > X0 && c.p[0] < X1 && c.p[2] > Z0 && c.p[2] < Z1), 'todas as casas (os ganchos) ficam dentro da caixa');
{
  // a caixa e as portas batem com a ferramenta da planta (a sala 2: a entrada no leste, vinda da s1; a saída no norte, para a s3)
  const P = plantaSala('2');
  const [ox, oy] = SALA.mundo.origem;
  const caixa = [ox + X0, oy + Z0, ox + X1, oy + Z1];
  check(caixa.every((v, i) => Math.abs(v - P.rect[i]) < 1e-6), `no mundo, a sala vai de x ${caixa[0]} a ${caixa[2]} e de y ${caixa[1]} a ${caixa[3]}: a caixa da planta (${P.rect.join(', ')})`);
  const ent = portaLocal(P.ent, SALA.mundo.origem);
  const sai = portaLocal(P.ext, SALA.mundo.origem);
  check(P.ent.lado === SALA.mundo.entrada.parede && Math.abs(ent.z - SALA.mundo.entrada.z) < 1e-6 && P.ext.lado === SALA.mundo.saida.parede && Math.abs(sai.x - SALA.mundo.saida.x) < 1e-6, `a entrada na parede ${P.ent.lado}, z local ${ent.z} (no pátio), e a saída na parede ${P.ext.lado}, x local ${sai.x} (a porta do átrio, embaixo do lintel)`);
  check(ent.z > SALA.zonas.D.rects[0][3], 'a entrada fica do lado do pátio (a fachada separa o pátio do átrio; a saída é do átrio)');
}
const fis = SALA.fisica4;
const toca = {};
const pts = {};
for (const z of ZONAS) {
  pts[z] = pontosDe(SALA.zonas[z].rects, SALA.obstaculos, 0.25, 0.3);
  toca[z] = SALA.casas.filter((c) => pts[z].some((p) => c.faces.some((f) => Math.hypot(f[0] - p[0], f[1] - p[1]) <= alcance(fis, c.p[1] - SALA.mao) && livre(p, f, segs)))).map((c) => c.id);
  const decl = [...SALA.zonas[z].toca].sort().join(',');
  const calc = [...toca[z]].sort().join(',');
  check(decl === calc, `de ${z} (${SALA.zonas[z].nome}) se tocam: ${calc}${decl === calc ? '' : ` (o bloco declara ${decl})`}`);
}
{
  const soAlcance = [];
  for (const z of ZONAS) for (const c of SALA.casas) if (!toca[z].includes(c.id) && pts[z].some((p) => c.faces.some((f) => livre(p, f, segs)))) soAlcance.push(`${z}→${c.id}`);
  check(soAlcance.length === 0, `com a grade ABERTA, o dado não tem linha livre do pátio a casa nenhuma do átrio, nem do átrio a uma do pátio: a fachada, o monte de cantaria (no pátio, na frente do vão) e o anteparo de grade (no átrio, atrás do vão) cortam toda linha${soAlcance.length ? ': ' + soAlcance.join(', ') : ''}`);
  // o que o olho vê pelas grades (sem alcançar): do pátio, a porta e o gancho do lintel
  const veH = pts.Y.filter((p) => livre(p, [0, -21.7], vista));
  check(veH.length > 0, `do pátio (entre o monte de cantaria e a fachada: ${veH.length} pontos de pé) se VÊ o gancho do lintel e a porta pelas duas grades, sem alcançá-los`);
}
{
  // o eco da obra parada é cenário: longe de toda casa (um eco perto seguraria a casa: REGRAS_FACES 2.1, regra 4)
  const [ex0, ez0, ex1, ez1] = SALA.eco_c41.rect;
  const dmin = Math.min(...SALA.casas.map((c) => Math.hypot(Math.max(ex0 - c.p[0], 0, c.p[0] - ex1), Math.max(ez0 - c.p[2], 0, c.p[2] - ez1))));
  const foraDoMonte = SALA.obstaculos.every(([a, b, c2, d]) => ex1 < a || ex0 > c2 || ez1 < b || ez0 > d);
  check(dmin >= 2 && foraDoMonte, `o eco da obra parada (o muro baixo dele, no canto oeste junto da fachada) fica a ${dmin.toFixed(1)} m da casa mais perto: não segura nada e não está no caminho`);
}
check(SALA.casas.every((c) => c.p[1] >= 1.8), `todas as casas são ganchos a ${Math.min(...SALA.casas.map((c) => c.p[1])).toFixed(1)} m ou mais: o dado e o eco não se penduram (o Peso e o Eco não seguram a grade; só pedra de argola)`);
note(`(o alcance da face 4 até um gancho a 3 m, sem correr: ${alcance(fis, 3 - SALA.mao).toFixed(1)} m; os do átrio se alcançam de perto da parede deles)`);

// ══ 2. A SALA COMO JOGO ══
console.log('\n2. A sala como jogo («Tentar abrir» a porta, no átrio)');
const colar = SALA.casas.map((c) => c.colar);
const PATIO = SALA.zonas.Y.toca.map((id) => CI[id]);
const ATRIO = SALA.zonas.D.toca.map((id) => CI[id]);
const gradeAberta = (s, o) => o.gradeFixa || (s.c[CI[SALA.grade.casa]] >= 0 && PESO[s.c[CI[SALA.grade.casa]]] >= SALA.grade.pesoMin);
const lida = (s) => s.c[CI[SALA.porta.luz]] >= 0 && ACESA[s.c[CI[SALA.porta.luz]]];
const verdade = (s) => s.c[CI[SALA.porta.gancho]] >= 0 && NOME[s.c[CI[SALA.porta.gancho]]] === SALA.porta.nome;
const inicio = { z: ZI[SALA.inicio.zona], c: CASAS.map((id) => (SALA.inicio.em[id] ? KI[SALA.inicio.em[id]] : -1)), m: -1 };
const mod = (o = {}) => {
  const PES = o.peso ?? PESO;
  const aberta = (s) => o.gradeFixa || (s.c[CI.K] >= 0 && PES[s.c[CI.K]] >= SALA.grade.pesoMin);
  const J = {
    casas: CASAS,
    coisas: COISAS,
    colar,
    zonas: ZONAS,
    toca: Object.fromEntries(ZONAS.map((z) => [z, toca[z].map((id) => CI[id])])),
    sob: { Y: [], D: [] },
    inicio: o.inicio ?? inicio,
    objetivo: () => false,
    passos(s) {
      const out = [];
      if (aberta(s)) out.push([s.z === ZI.Y ? 'andar Y→D' : 'andar D→Y', { ...s, z: s.z === ZI.Y ? ZI.D : ZI.Y }, 'andar', SALA.grade.s]);
      if (s.z === ZI.D) out.push(lida(s) && verdade(s) ? ['tentar abrir', 'GOAL', 'julgar', 'aceita'] : ['tentar abrir', J.inicio, 'julgar', 'recusa']);
      return out;
    },
    // a recusa automática: o jogador no PÁTIO, a grade fechada, nenhuma pedra que a erga num gancho do pátio, nem a marca numa casa do átrio com
    // uma (que um toque no contrapeso traria): ninguém entra mais; a Casa recusa (como «trancado dentro» em Temos Visita)
    depois(s) {
      if (o.semAuto || s.z !== ZI.Y || aberta(s)) return [s, null];
      const pesada = (i) => s.c[i] >= 0 && PES[s.c[i]] >= SALA.grade.pesoMin;
      if (PATIO.some(pesada)) return [s, null];
      if (s.m >= 0 && ATRIO.includes(s.m) && pesada(s.m)) return [s, null];
      return [J.inicio, 'trancado fora'];
    },
  };
  return criaJogo(J, o);
};
const custo = (a) => (a[2] === 'andar' ? SALA.grade.s : a[2] === 'recolher' ? 1 : a[2] === 'julgar' ? SALA.custo.tentar + (a[3] === 'recusa' ? SALA.custo.recusa : 0) : SALA.custo.toque + (a[3] ? SALA.custo.recusa : 0));
const G = mod();
const show = (s) => `${ZONAS[s.z]} · ${CASAS.map((id, i) => (s.c[i] >= 0 ? `${id}=${COISAS[s.c[i]]}` : null)).filter(Boolean).join(' ')}${s.m >= 0 ? ` · ✕ ${CASAS[s.m]}` : ''}`;
const sol = maisCurto(G);
const L = sol ? sol.length : 0;
check(!!sol, `o caminho mais curto, em ${L} ações: ${sol ? sol.map(([, a]) => a[0]).join(' · ') : '—'}`);
const all = alcancaveis(G);
note(`(${all.length} estados alcançáveis: onde o jogador está, o que há em cada um dos 7 ganchos, e a marca)`);
// o que o julgamento aceita: só a lanterna no lintel e a DOIS no gancho da porta (o resto, qualquer)
{
  const aceitos = new Set();
  for (const s of all) for (const a of G.A[s]) if (a[1] === G.GOAL) aceitos.add(`H=${COISAS[G.S[s].c[CI.H]]} Q=${COISAS[G.S[s].c[CI.Q]]}`);
  check(aceitos.size === 1 && aceitos.has('H=LANTERNA Q=DOIS'), `a Casa só aceita a frase acesa (a lanterna no gancho do lintel) e verdadeira (a pedra DOIS no gancho da porta): ${[...aceitos].join('; ')}`);
}
const tiraDois = (p) => {
  // a troca que tira a DOIS do contrapeso da grade pela última vez: onde ela termina, e onde estava a lanterna nesse instante
  let k = -1;
  for (let j = 0; j < p.length; j++) {
    const [s, a] = p[j];
    const n = a[1] === G.GOAL ? null : G.S[a[1]];
    if (G.S[s].c[CI.K] === KI.DOIS && n && n.c[CI.K] !== KI.DOIS) k = j;
  }
  if (k < 0) return null;
  const [s] = p[k];
  const S = G.S[s];
  const lan = S.c.indexOf(KI.LANTERNA);
  return { zona: ZONAS[S.z], lanternaNoAtrio: ATRIO.includes(lan), marcaEm: S.m >= 0 ? CASAS[S.m] : null };
};
{
  const mins = caminhosMinimos(G);
  const info = mins.map(tiraDois);
  check(mins.length > 0 && info.every((x) => x && x.zona === 'D' && x.marcaEm === 'K'), `todos os ${mins.length} caminhos mínimos tiram a DOIS do contrapeso com o contrapeso MARCADO no pátio e o 2º toque NO ÁTRIO: a grade cai atrás do jogador`);
  check(info.every((x) => x && x.lanternaNoAtrio), 'em todos, nesse instante a lanterna já está no átrio (a luz entra primeiro; a DOIS sai por último)');
  for (const p of mins.slice(0, 4)) note(`· ${p.map(([, a]) => a[0]).join(' · ')}`);
}
{
  const d = distAteFim(G);
  const presos = all.filter((s) => d[s] < 0);
  check(presos.length === 0, `ninguém fica preso: dos ${all.length} estados, todos levam à porta (no átrio, «Tentar abrir» sempre está à mão: a recusa volta ao começo; no pátio, a recusa automática quando nada mais ergue a grade)`);
  const semAuto = mod({ semAuto: true });
  const d2 = distAteFim(semAuto);
  const p2 = alcancaveis(semAuto).filter((s) => d2[s] < 0);
  check(p2.length > 0, `sem a recusa automática «trancado fora», ${p2.length} estados seriam becos (ex.: ${show(semAuto.S[p2[0]])}): ela é necessária`);
}
{
  // A VOLTA (enigmista, 20/12): o mundo é ligado (o poço da s1 é o caminho de volta ao capítulo 3). Em todo estado aceito a grade está em baixo (a
  // DOIS saiu do contrapeso pelo átrio), e quem passou pela porta não voltaria ao pátio. Por isso, ACEITO o julgamento, a Casa ergue a grade e a
  // trava em cima (`grade.aceita: "sobe"`). O «sim» é o fim do modelo: nada antes dele muda (a solução, as iscas e a sorte são as mesmas)
  const aceitos = all.filter((s) => G.A[s].some((a) => a[1] === G.GOAL));
  const emBaixo = aceitos.every((s) => !gradeAberta(G.S[s], {}));
  // (com a grade travada em cima, «andar D→Y» volta a existir: é a mesma passagem do modelo com a grade aberta)
  const volta = aceitos.every((s) => mod({ gradeFixa: true, inicio: G.S[s] }).A[0].some((a) => a[0] === 'andar D→Y'));
  const src = readFileSync(new URL('../src/scene/rooms/c4obraparada.ts', import.meta.url), 'utf8');
  const usa = /SALA\.grade\.aceita/.test(src) && /setGrade\(1\);\s*\n\s*setRead\(1\);\s*\n\s*solved = true;/.test(src);
  check(aceitos.length > 0 && emBaixo && SALA.grade.aceita === 'sobe' && volta && usa, `a volta: nos ${aceitos.length} estados em que a porta abre, a grade está em baixo (sem nada, quem passou não voltaria ao pátio nem à s1); a sala ergue a grade e a trava em cima depois do «sim» (e o skip() a deixa em cima): do átrio se anda de novo ao pátio`);
}

// ══ 3. AS PISTAS NECESSÁRIAS E AS ARMADILHAS ══
console.log('\n3. As pistas necessárias e as armadilhas');
const jogar = (seq, de = G.start) => {
  // joga uma seqüência de rótulos de ação a partir de um estado; devolve [estado final, motivos pelo caminho]
  let s = de;
  const mot = [];
  for (const r of seq) {
    const a = G.A[s].find((x) => x[0] === r);
    if (!a) return [null, [...mot, `sem a ação «${r}» em ${show(G.S[s])}`]];
    if (a[3]) mot.push(a[3]);
    s = a[1];
  }
  return [s, mot];
};
const dFim = distAteFim(G);
const semRecusa = (s) => {
  // chega à porta sem nenhuma recusa no caminho?
  const vis = new Set([s]);
  const q = [s];
  for (let h = 0; h < q.length; h++) for (const a of G.A[q[h]]) {
    if (a[1] === G.GOAL) return true;
    if (a[3] === 'recusa' || a[3] === 'trancado fora' || vis.has(a[1])) continue;
    vis.add(a[1]);
    q.push(a[1]);
  }
  return false;
};
{
  // (a) a DOIS primeiro (a pedra que a frase pede, mas a luz ficou no pátio): marcar o contrapeso, entrar, tocar o gancho da porta
  const [s] = jogar(['Y:toque K', 'andar Y→D', 'D:toque Q']);
  check(s !== null && G.S[s].z === ZI.D && !semRecusa(s), `a DOIS primeiro (${s !== null ? show(G.S[s]) : '—'}): a grade caiu atrás, a lanterna ficou no pátio e a frase não se acende mais; só a recusa`);
}
{
  // (b) a troca «de dentro»: com a lanterna no lintel, marcar o gancho da porta no átrio, sair, tocar o contrapeso
  const [s1] = jogar(['Y:toque Y1', 'andar Y→D', 'D:toque H']);
  const [s2, mot] = jogar(['D:toque Q', 'andar D→Y', 'Y:toque K'], s1);
  check(s1 !== null && s2 === G.start && mot.includes('trancado fora'), 'com a lanterna no lintel, a troca feita «de dentro» (marcar o gancho da porta, sair, tocar o contrapeso) põe a DOIS no gancho, mas a grade cai NA FRENTE do jogador: trancado fora, a Casa recusa');
  const [s3] = jogar(['andar D→Y', 'Y:toque K', 'andar Y→D', 'D:toque Q', 'tentar abrir'], s1);
  check(s3 === G.GOAL, 'a mesma troca «de fora» (sair, marcar o contrapeso, entrar, tocar o gancho da porta): a grade cai atrás, e a porta abre');
}
{
  // (c) a luz fora do lintel; (d) a pedra que já estava no gancho da porta
  const luzFora = all.filter((s) => G.S[s].z === ZI.D && verdade(G.S[s]) && !lida(G.S[s]));
  check(luzFora.length > 0 && luzFora.every((s) => G.A[s].find((a) => a[0] === 'tentar abrir')[3] === 'recusa'), `a DOIS no gancho da porta e a lanterna em qualquer outro gancho (${luzFora.length} estados): a frase está no escuro, a Casa recusa (ela só abre a porta cuja frase ela lê)`);
  const [s] = jogar(['Y:toque Y1', 'andar Y→D', 'D:toque H', 'tentar abrir']);
  check(s === G.start, 'a lanterna no lintel com a pedra UM no gancho da porta (a que já estava lá: «o gancho da porta abre a porta»): a frase diz DOIS, a Casa recusa');
}
// o lado e a ordem de cada caminho mínimo de um modelo: [quantos, quantos tiram a DOIS terminando no átrio, quantos com a luz já no átrio]
const ladoOrdem = (M) => {
  const mins = caminhosMinimos(M, 20000);
  let lado = 0;
  let ordem = 0;
  for (const p of mins) {
    let ult = null;
    for (const [s, a] of p) {
      const n = a[1] === M.GOAL ? null : M.S[a[1]];
      if (M.S[s].c[CI.K] === KI.DOIS && n && n.c[CI.K] !== KI.DOIS) ult = M.S[s];
    }
    if (ult && ult.z === ZI.D) lado++;
    if (ult && ATRIO.includes(ult.c.indexOf(KI.LANTERNA))) ordem++;
  }
  return [mins.length, lado, ordem];
};
{
  // (e) o modelo errado «o peso fica no lugar» (a grade não cai quando a pedra sai): o lado e a ordem deixariam de importar
  const [n, lado, ordem] = ladoOrdem(mod({ gradeFixa: true }));
  check(n > 2 && lado < n && ordem < n, `se o peso ficasse no lugar (a grade nunca caísse), haveria ${n} caminhos mínimos, ${n - lado} deles terminando a troca da DOIS no pátio e ${n - ordem} com a DOIS antes da luz: é o peso que vai com a pedra que obriga o lado e a ordem`);
}
{
  // (f) a lanterna PESADA (GRANDE): a ideia continua (quem sai por último do contrapeso sai por uma troca terminada no átrio), só mais caminhos
  const pes = PESO.map((p, i) => (COISAS[i] === 'LANTERNA' ? 2 : p));
  const M = mod({ peso: pes });
  const ok = alcancaveis(M).every((s) => {
    for (const a of M.A[s]) {
      if (a[2] !== 'troca' || a[1] === M.GOAL) continue;
      const S = M.S[s];
      const N2 = M.S[a[1]];
      const antes = S.c[CI.K] >= 0 && pes[S.c[CI.K]] >= 2;
      const depois = N2.c[CI.K] >= 0 && pes[N2.c[CI.K]] >= 2;
      // a grade cai com o jogador no pátio e nada mais a ergue: tem de ser a recusa
      if (antes && !depois && S.z === ZI.Y && N2 !== M.S[M.start]) {
        const pesada = (i) => N2.c[i] >= 0 && pes[N2.c[i]] >= 2;
        if (!PATIO.some(pesada)) return false;
      }
    }
    return true;
  });
  check(ok && !!maisCurto(M), 'se a lanterna fosse GRANDE, ela poderia segurar a grade, mas a ideia continuaria: a última pedra pesada a sair do contrapeso sai por uma troca terminada no átrio (do pátio, ninguém fica fora sem a recusa). A lanterna é PEQUENA para a luz e o peso não se confundirem na 1ª leitura');
}
check(!maisCurto(mod({ semEspera: true })), 'se a marca sumisse quando o jogador muda de lado, não haveria saída (o contrapeso só se toca do pátio, o lintel e o gancho da porta só do átrio)');

// ══ 4. A SORTE E O CUSTO (L1, L3) ══
console.log('\n4. A sorte e o custo de testar');
const T_PENSAR = SALA.custo.pensar * 60;
const p1 = pPlano(G, L);
check(p1 <= 1 / 100, `o plano ao acaso: ${L} ações sorteadas abrem a porta 1 vez em ${Math.round(1 / p1).toLocaleString('pt-BR')} (com o dobro, 1 em ${Math.round(1 / pPlano(G, 2 * L)).toLocaleString('pt-BR')})`);
{
  const julg = new Set();
  for (const s of all) if (G.S[s].z === ZI.D) julg.add(`${COISAS[G.S[s].c[CI.H]] ?? '-'}|${COISAS[G.S[s].c[CI.Q]] ?? '-'}`);
  note(`(o que a Casa lê no julgamento é o que há no lintel e no gancho da porta: ${julg.size} configurações, uma aceita. Quem já sabe a resposta («a lanterna no lintel, a DOIS no gancho») ainda tem de CHEGAR lá sem se trancar fora: por isso a sorte se mede como numa sala de espaço, como em Temos Visita)`);
}
const rnd = sorteio(20261220);
const wT = andarilho(G, custo, rnd);
const wN = andarilho(G, null, rnd);
const U = umPorUm(G, custo, rnd, 100);
const Xp = explorador(G, custo, rnd, 60);
const min = (s) => (s >= 5400 ? `${(s / 3600).toFixed(1)} h` : `${Math.round(s / 60)} min`);
note(`quem pensa: ${L} ações; T pensar estimado ${min(T_PENSAR)} (levar a lanterna ao lintel e ler a frase; ver que a DOIS é o contrapeso da grade; tirá-la de fora para dentro, pelo lado certo)`);
note(`o andarilho cego: ~${Math.round(wN.t).toLocaleString('pt-BR')} ações, ~${min(wT.t)} (${(wT.t / T_PENSAR).toFixed(0)} vezes o pensar; ${wT.metodo})`);
note(`«um por um»: ~${Math.round(U.n).toLocaleString('pt-BR')} ações, ~${min(U.t)} (${(U.t / T_PENSAR).toFixed(0)} vezes)`);
note(`o explorador que mapeia os estados: ~${Math.round(Xp.n).toLocaleString('pt-BR')} ações, ~${min(Xp.t)} (${(Xp.t / T_PENSAR).toFixed(1)} vezes)`);
check(wT.t >= 5 * T_PENSAR && U.t >= 5 * T_PENSAR, `o andarilho e o «um por um» custam mais de 5 vezes o pensar (${(wT.t / T_PENSAR).toFixed(0)} e ${(U.t / T_PENSAR).toFixed(0)})`);
check(Xp.t >= 3 * T_PENSAR, `o explorador custa ${(Xp.t / T_PENSAR).toFixed(1)} vezes o pensar (uma introdução pede 3)`);
note('quem pensa pela metade: (a) quem leu a frase e não pensa no lado: 1 chance em 2 de fazer a troca «de dentro» (trancado fora, recusa, e o caminho de novo: ~2 min); (b) quem não pensa na luz primeiro: a DOIS no gancho e a frase no escuro, recusa; (c) quem acha que o gancho decide (a UM já está lá): recusa. Cada erro mostra o porquê no mundo (a grade cai na frente, a frase fica escura), nunca na tela.');

// ══ O ENSINO ANTES DA SALA (enigmista, 20/12; pedido do Pedro, docs/cap4/puzzles.md §1.12 e §2.7): no tablado da s1, a porta de saída com a
// lanterna da obra no gancho de cima e a frase do lintel acesa, e a porta emparedada com o gancho vazio e o lintel no escuro. Aqui só se confere que
// o ensino é o MESMO arranjo do lintel desta sala (o colar, a altura do gancho); que ele não entrega nada desta sala está no verify_c4_pedrasolta
console.log('\n4b. O ensino antes da sala (a s1)');
{
  const src = readFileSync(new URL('../src/scene/rooms/c4pedrasolta.ts', import.meta.url), 'utf8');
  const a = src.indexOf('\nconst ENSINO = ');
  const b = src.indexOf('; // fim do ENSINO', a);
  check(a >= 0 && b > a, 'a s1 tem o ensino da lanterna em cima da porta (o bloco ENSINO)');
  if (a >= 0 && b > a) {
    const E = JSON.parse(src.slice(a + '\nconst ENSINO = '.length, b));
    const h = SALA.casas.find((c) => c.id === SALA.porta.luz);
    const lant = SALA.coisas.find((c) => c.acesa);
    check(E.casas.every((c) => c.colar === h.colar && Math.abs(c.p[1] - h.p[1]) < 1e-6) && E.coisas.some((c) => c.id === lant.id && c.colar === lant.colar), `o mesmo arranjo do lintel daqui: a ${lant.id.toLowerCase()} de ${lant.colar} num gancho a ${h.p[1]} m em cima da porta, a frase embaixo dela; lá, uma porta com ela (a frase acesa) e outra sem (o lintel no escuro)`);
    note('o que ele tira desta sala: só o «onde a lanterna vai» (o lintel). Continuam daqui: a frase lida pede a pedra DOIS, que é o contrapeso; o peso vai com a pedra; o lado em que a troca termina; a luz antes da DOIS. A sorte e o custo (seção 4) não mudam: o modelo é o mesmo.');
  }
}

// ══ 5. A RÉGUA ══
console.log('\n5. A régua');
{
  const r = Xp.t / T_PENSAR;
  const F = r >= 5 && p1 <= 1 / 1000 ? 3 : r >= 3 ? 2 : r >= 1 ? 1 : 0;
  const nota = 3 + 2 + 2 + 2 + F;
  check(F >= 2, `F = ${F} (o explorador ${r.toFixed(1)} vezes o pensar; p1 = 1 em ${Math.round(1 / p1).toLocaleString('pt-BR')})`);
  note(`Ficha: introdução da face (a 2ª da Troca) · I 3 (cai «a coisa é só um volume» (a s1): a pedra leva o peso, a lanterna leva a luz, a pedra leva o nome; e cai «a marca espera, tanto faz o lado» (a s1): o lado em que se termina a troca decide de que lado a grade cai) · O 2 ((a) o papel: não, a frase diz QUAL pedra, não como; (b) as peças como parecem: não, a pedra que a porta pede é a que segura a grade; (c) a regra escrita: não; (d) «qual combinação?»: não, é uma ordem e um lado) · M 2 (a Troca muda o Peso: a grade; e a luz: a frase) · Inf 2 (a frase só se lê com a lanterna no lintel) · F ${F} · nota ${nota} → faixa ${nota >= 10 && F === 3 ? '3 pela conta (entra como a 2ª introdução)' : 2}`);
}
note('O contrato (para quem montar a sala): o julgamento é «Tentar abrir» a porta (no átrio); a recusa (ctx.recusa, com `entrada: true`: o jogador volta ao pátio) repõe as quatro coisas nos ganchos do começo e apaga a marca; a recusa automática «trancado fora» é a mesma recusa; estado() = o conteúdo dos 7 ganchos e a marca.');
console.log(fail ? '\nFALHOU' : '\nOK: A Obra Parada: a lanterna leva a luz ao lintel e a frase pede a pedra DOIS, que é o contrapeso da grade; ela sai por último, por uma troca marcada no pátio e terminada no átrio, e a grade cai atrás. Todas as iscas fecham; ninguém fica preso.');
process.exit(fail ? 1 : 0);
