// Verifica «A Balança Acesa» (capítulo 2, sala 7; refeita pela régua em 06/12: DESIGN.md §169, docs/DIFICULDADE.md §18; no jogo com ?cap2=1,
// src/scene/rooms/c2balancaacesa.ts). Uso: node tools/verify_c2_balanca_acesa.mjs
// Este verificador LÊ a sala: o bloco JSON entre `const SALA =` e `// fim da SALA` em rooms/c2balancaacesa.ts (os braseiros, os pesos, as frases,
// a lei, as medidas). A lógica e a geometria saem da mesma fonte que o jogo usa.
//
// A SALA. Uma balança de pratos por cima (Roberval), travada pelo ferrolho. Sobre as bacias, sete braseirinhos PENDURADOS por cordas que descem até
// a boca deles (o tamanho é o peso: PEQUENO 1, GRANDE 2; o dado de Peso 2; o número no corpo é o NOME; dois não têm nome). O Fogo derruba um braseiro
// de dois jeitos: nas BRASAS, ele acende, a corda queima na boca e ele cai ACESO; na CORDA À VISTA, acima da argola (o gesto das pedras da s5), ela
// arrebenta ali e ele cai APAGADO. A balança pesa o que CAIU; a lei conta o que ARDE. A porta não diz quantos (a cartela: «IGUAL CONFIRMADO»).
// Na moldura: a lei «TRÊS BOATO IGUAL VERDADE CONFIRMADO» e cinco boatos sobre o fogo.
// O julgamento (L2, §159): o dado de Peso parado numa bacia, nada caindo; só sim ou não. Recusado, ctx.recusa e a sala volta ao começo (L3).
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/scene/rooms/c2balancaacesa.ts', import.meta.url), 'utf8');
const a0 = src.indexOf('const SALA = ');
const a1 = src.indexOf('; // fim da SALA', a0);
if (a0 < 0 || a1 < 0) throw new Error('não achei o bloco SALA em rooms/c2balancaacesa.ts');
const SALA = JSON.parse(src.slice(a0 + 'const SALA = '.length, a1));

let fail = false;
const check = (c, msg) => {
  console.log(`${c ? '✓' : '✗'} ${msg}`);
  if (!c) fail = true;
};

// ══ A LÓGICA ══
const BR = SALA.braseiros;
const N = BR.length;
const NOME = { n1: 'UM', n2: 'DOIS', n3: 'TRÊS', n4: 'QUATRO', n5: 'CINCO' };
const nome = (i) => (BR[i].nome ? NOME[BR[i].nome] : `o ${BR[i].tam === 'G' ? 'GRANDE' : 'PEQUENO'} sem nome da ${BR[i].lado < 0 ? 'esquerda' : 'direita'}`);
const W = BR.map((b) => SALA.tam[b.tam].peso);
const LADO = BR.map((b) => b.lado);
const DADO = SALA.dado;
const LEI = SALA.lei.k;
const BOATOS = SALA.boatos;
const ix = (nm) => BR.findIndex((b) => b.nome === nm);
const S = 3 ** N; // cada braseiro: 0 pendurado · 1 caiu aceso (nas brasas) · 2 caiu apagado (pela corda)
const est = (s) => {
  const a = [];
  for (let i = 0; i < N; i++) {
    a.push(s % 3);
    s = Math.floor(s / 3);
  }
  return a;
};
const ESTADOS = [...Array(S).keys()].map(est);
const NUM_TXT = { n1: 'UM', n2: 'DOIS', n3: 'TRÊS', n4: 'QUATRO', n5: 'CINCO' };
const txt = (b) => b.w.filter((w) => w !== 'boato').map((w) => ({ acender: 'ACENDER', brasa: 'BRASEIRO', e: 'E', pequeno: 'PEQUENO', grande: 'GRANDE' })[w] ?? NUM_TXT[w] ?? w).join(' ');
const NUMV = { n1: 1, n2: 2, n3: 3, n4: 4, n5: 5 };

// cada boato diz o que o verificador lê
for (const b of BOATOS) {
  const ok =
    b.k === 'E'
      ? b.w.join(' ') === `${b.a} e ${b.b} boato` && ix(b.a) >= 0 && ix(b.b) >= 0
      : b.k === 'Q'
        ? b.w.join(' ') === `acender n${b.n} brasa boato`
        : b.k === 'QP' && b.w.join(' ') === `acender n${b.n} pequeno brasa boato`;
  check(ok, `o boato «${txt(b)} BOATO» diz o que o verificador lê (${b.k === 'E' ? 'os dois ardem: o número sozinho é NOME' : b.k === 'Q' ? `${b.n} braseiros ardem: o número antes da coisa é QUANTIDADE` : `${b.n} pequenos ardem`})`);
}
check(SALA.lei.w.join(' ') === `n${LEI} boato igual verdade conf`, `a lei «${NUM_TXT['n' + LEI]} BOATO IGUAL VERDADE CONFIRMADO» (${LEI} boatos verdadeiros)`);
check(new Set(BR.map((b) => b.id)).size === N && BR.filter((b) => b.nome).length === 5 && new Set(BR.filter((b) => b.nome).map((b) => b.nome)).size === 5, `sete braseiros, cinco com nome (UM a CINCO) e dois sem: ${BR.map((b, i) => `${nome(i)} (${b.tam === 'G' ? 2 : 1})`).join(' · ')}`);
{
  // os sem nome não se confundem um com o outro (nenhuma frase os cita: se fossem do mesmo lado e tamanho, trocar um pelo outro daria outra resposta)
  const sem = BR.filter((b) => !b.nome).map((b) => `${b.lado}:${b.tam}`);
  check(new Set(sem).size === sem.length, 'os dois sem nome são distintos à vista (lado ou tamanho): nenhum troca de lugar com o outro');
}
check(SALA.tam.P.peso === 1 && SALA.tam.G.peso === 2 && DADO === 2, 'as massas do motor: PEQUENO 1, GRANDE 2, o dado de Peso 2');

// a leitura certa e as erradas (o verificador roda cada uma como estratégia)
const arde = (a, i, o) => (o.tudoArde ? a[i] > 0 : a[i] === 1);
const vale = (b, a, o = {}) => {
  const E = o.E || ((x, y) => x && y);
  if (b.k === 'E') return E(arde(a, ix(b.a), o), arde(a, ix(b.b), o));
  if (o.qtdNome) return arde(a, ix(`n${b.n}`), o); // o número antes da coisa lido como nome («o braseiro CINCO arde»)
  const n = a.filter((_, i) => arde(a, i, o) && (b.k === 'Q' || BR[i].tam === 'P')).length;
  return n === b.n;
};
const assenta = (a, lado, P = W, dado = DADO) => {
  let d = lado * dado;
  a.forEach((v, i) => {
    if (v) d += LADO[i] * P[i];
  });
  return d === 0;
};
const resolve = (o = {}) => {
  const out = [];
  for (const a of ESTADOS) {
    if (o.filtro && !o.filtro(a)) continue;
    if (o.lei !== null) {
      const v = (o.B || BOATOS).filter((b) => vale(b, a, o)).length;
      if (v !== (o.lei ?? LEI)) continue;
    }
    for (const lado of [-1, 1]) if (o.semBalanca || assenta(a, lado, o.P, o.dado)) out.push({ a, lado });
  }
  return out;
};
const SOL = {
  a: BR.map((b) => ({ '-': 0, aceso: 1, apagado: 2 })[SALA.solucao.estado[b.id]]),
  lado: SALA.solucao.lado === 'esq' ? -1 : 1,
};
const ehSol = (t) => t.lado === SOL.lado && t.a.every((v, i) => v === SOL.a[i]);
const show = (t) => {
  const g = (v) => t.a.map((x, i) => (x === v ? nome(i) : null)).filter(Boolean).join(', ') || 'nenhum';
  return `acesos: ${g(1)}; pela corda: ${g(2)}; o dado na ${t.lado < 0 ? 'esquerda' : 'direita'}`;
};
const lista = (r) => (r.length === 0 ? 'nenhuma resposta' : r.length <= 3 ? r.map(show).join(' | ') : `${r.length} respostas`);

console.log('A lógica (a balança pesa o que caiu; a lei conta o que arde)');
const full = resolve();
check(full.length === 1 && ehSol(full[0]), `uma resposta só entre ${S * 2} tentativas (3 jeitos por braseiro × o lado do dado): ${lista(full)}`);
check(SOL.a.includes(1) && SOL.a.includes(2) && SOL.a.includes(0), 'a resposta tem os três jeitos: acesos nas brasas, um pela corda (cai apagado) e os que ficam');
// as ideias: sem cada uma, a dedução trava (contradição: nada a chutar)
const habAcende = resolve({ filtro: (a) => !a.includes(2) });
check(habAcende.length === 0, `quem só derruba ACENDENDO (o que cai sempre arde): ${lista(habAcende)} (contradição: falta um peso que não arda)`);
const habCorda = resolve({ filtro: (a) => !a.includes(1) });
check(habCorda.length === 0, `quem só arrebenta CORDAS (o hábito da s5: nada arde): ${lista(habCorda)} (contradição: a lei pede três verdades sobre o fogo)`);
const habTudo = resolve({ tudoArde: true });
check(!habTudo.some(ehSol), `quem lê «arde» como «caiu» (as frases contam o que caiu): ${lista(habTudo)} (a resposta não está entre elas)`);
const qn = resolve({ qtdNome: true });
check(qn.length !== 1, `o número antes da coisa lido como NOME («ACENDER CINCO BRASEIRO» = o CINCO arde): ${lista(qn)} (a leitura não decide)`);
// cada frase e a lei são necessárias
const tv = BOATOS.map((b) => vale(b, SOL.a));
check(tv.filter(Boolean).length === LEI, `na resposta, ${LEI} boatos verdadeiros: ${BOATOS.map((b, k) => `«${txt(b)}» ${tv[k] ? 'V' : 'F'}`).join(' · ')}`);
const semFrase = BOATOS.map((b, k) => resolve({ B: BOATOS.filter((_, j) => j !== k), lei: tv[k] ? LEI - 1 : LEI }).length);
BOATOS.forEach((b, k) => check(semFrase[k] > 1, `sem o boato «${txt(b)}»: ${semFrase[k]} respostas (é necessário)`));
const semLei = resolve({ lei: null });
check(semLei.length > 1, `sem a lei (só a balança): ${semLei.length} tentativas assentam`);
const semBal = resolve({ semBalanca: true });
check(semBal.length > 1, `sem a balança (só a lei): ${semBal.length} tentativas`);
const k0 = resolve({ lei: 0 });
const kT = resolve({ lei: BOATOS.length });
check(k0.length !== 1 && kT.length !== 1, `os hábitos: «boato é mentira» deixa ${k0.length} (não decide); «boato é verdade», ${kT.length}`);
// as regras do Peso entram na conta
for (const dado of [1, 3]) {
  const r = resolve({ dado });
  check(!r.some(ehSol), `se o dado pesasse ${dado}: ${lista(r)} (o peso do dado, da s2, é parte da dedução)`);
}
{
  const r = resolve({ P: BR.map(() => 1) });
  check(!r.some(ehSol), `quem conta o GRANDE como um: ${lista(r)} (o tamanho é o peso)`);
  const P = BR.map((b, i) => (b.nome ? NUMV[b.nome] : W[i]));
  const r2 = resolve({ P });
  check(!r2.some(ehSol), `quem lê o número do corpo como peso (UM 1, DOIS 2, ...): ${lista(r2)} (o número é o nome; a resposta dele é recusada)`);
}
// o E: as leituras erradas do relevo da s4
for (const [n, E] of Object.entries({ 'mesmo estado': (x, y) => x === y, 'um ou outro (OU)': (x, y) => x || y, 'só um dos dois': (x, y) => x !== y })) {
  const r = resolve({ E });
  check(!(r.length === 1 && ehSol(r[0])), `E lido como «${n}»: ${lista(r)}`);
}
{
  // o relevo da s4 (dois acesos com E; aceso/apagado e apagado/apagado sem E) deixa uma leitura só
  const REL = [[true, true, true], [true, false, false], [false, false, false]];
  const L = { certo: (x, y) => x && y, 'mesmo estado': (x, y) => x === y, OU: (x, y) => x || y, 'só um': (x, y) => x !== y };
  const cabe = Object.entries(L).filter(([, f]) => REL.every(([x, y, t]) => f(x, y) === t && f(y, x) === t)).map(([n]) => n);
  check(cabe.length === 1 && cabe[0] === 'certo', `o relevo da s4 deixa uma leitura do E só: «${cabe.join()}» (os dois ardem)`);
}

// ══ COMO SE DEDUZ (o caminho, conferido passo a passo) ══
console.log('\nComo se deduz');
{
  const Es = BOATOS.filter((b) => b.k === 'E');
  const centro = Es.every((b) => b.b === Es[0].b) ? Es[0].b : null;
  check(!!centro && Es.length === 3, `três boatos «… E ${NOME[centro]}»: uma estrela em volta do ${NOME[centro]}`);
  // (1) se o centro não arde, os três «E» mentem e as duas de quantidade não dão três
  const semCentro = resolve({ semBalanca: true, filtro: (a) => a[ix(centro)] !== 1 });
  check(semCentro.length === 0, `1. sem o ${NOME[centro]} aceso, os três «E» mentem e sobram duas frases para três verdades: o ${NOME[centro]} arde`);
  // (2) as duas de quantidade nunca ajudam: com o centro aceso, a única conta que fecha é «os três da estrela ardem, nenhuma de quantidade vale»
  const casos = resolve({ semBalanca: true }).map((t) => t.a);
  const tres = casos.every((a) => Es.every((b) => arde(a, ix(b.a), {})) && !BOATOS.filter((b) => b.k !== 'E').some((b) => vale(b, a)));
  check(tres, '2. três verdades só com os três «E» verdadeiros e as duas de quantidade mentindo (duas «E» e uma de quantidade sempre arrastam a outra)');
  const ard = [...new Set(casos.map((a) => a.filter((v) => v === 1).length))].sort();
  check(ard.join() === '4,7', `3. ardem então os quatro (o centro e os três da estrela) ou todos os sete (${ard.join(' ou ')}); qualquer outro número faz uma de quantidade dizer a verdade`);
  const todos = resolve({ filtro: (a) => a.every((v) => v === 1) });
  check(todos.length === 0, '4. os sete acesos não assentam (a balança fecha o caso)');
  check(SOL.a.filter((v) => v === 1).length === 4, '5. ardem os quatro; a balança pede mais peso de um lado, e ele não pode arder: cai pela corda');
}

// ══ A SORTE (L1) ══
console.log('\nA sorte (L1: só sim ou não; cada tentativa custa a montagem inteira)');
const T = SALA.tempo;
const custo = (t) => {
  const quedas = t.a.filter((v) => v > 0).length;
  // mirar e arremessar (1,2 s), a cena do dado (0,3), a corda (0,8), a queda (0,45) por queda; andar de uma bacia à outra (3 s); pôr o dado (1,5);
  // a leitura, a Casa pesando, o escuro e a mensagem (2,5 + 2)
  return quedas * (1.2 + 0.3 + T.corda + T.queda) + 3 + 1.5 + T.leitura + T.pesa + 2.5 + 2;
};
const TENT = ESTADOS.flatMap((a) => [-1, 1].map((lado) => ({ a, lado })));
const cMed = TENT.reduce((s, t) => s + custo(t), 0) / TENT.length;
const cands = semLei; // o testador ideal que não lê: sabe a física (a balança) e testa só o que assenta, em qualquer ordem (nada mais o ordena)
const cCand = cands.reduce((s, t) => s + custo(t), 0) / cands.length;
const TPENSAR = 15; // minutos (um jogador bom, que fez tudo antes)
const hAcaso = (((TENT.length + 1) / 2) * cMed) / 3600;
const hIdeal = (((cands.length + 1) / 2) * cCand) / 3600;
console.log(`  N = ${TENT.length}, p1 = 1 em ${TENT.length}; dez chutes: ${((1 - (1 - 1 / TENT.length) ** 10) * 100).toFixed(2)} %`);
console.log(`  c (a montagem): ~${cMed.toFixed(0)} s em média ao acaso, ~${cCand.toFixed(0)} s nas que assentam`);
console.log(`  ao acaso: ~${hAcaso.toFixed(1)} h; o testador ideal (só as ${cands.length} que assentam): ~${hIdeal.toFixed(1)} h; pensar: ~${TPENSAR} min`);
check(TENT.length >= 1000, `p1 ≤ 1 em 1000 (1 em ${TENT.length})`);
check(hIdeal * 60 >= 5 * TPENSAR, `o testador ideal custa ${((hIdeal * 60) / TPENSAR).toFixed(1)} vezes o pensar (o mínimo da régua é 5)`);
console.log('  quem pensa pela metade (o que sobra para chutar):');
console.log(`    não sabe que pela corda ele cai apagado: ${habAcende.length} (preso até achar)`);
console.log(`    só arrebenta cordas, como na s5: ${habCorda.length} (preso até achar)`);
console.log(`    lê o número antes da coisa como nome: ${qn.length} (~${Math.round(((qn.length + 1) / 2) * cCand / 60)} min)`);
console.log(`    ignora a lei: ${semLei.length}; ignora a balança: ${semBal.length}`);
console.log(`    esquece uma frase: ${semFrase.join(', ')} (o elo mais fraco: ${Math.min(...semFrase)}, ~${Math.round(((Math.min(...semFrase) + 1) / 2) * cCand / 60)} min, e só depois de toda a outra dedução)`);
check(Math.min(...semFrase, qn.length) >= 8, `o elo mais fraco deixa pelo menos 8 tentativas (${Math.min(...semFrase, qn.length)})`);

// ══ A GEOMETRIA (o motor de verdade) ══
console.log('\nA geometria (arremesso de Fogo 8,5 m/s, g 16, a mão 26 cm abaixo do olho; posicionar a 3,2 m; olho a 1,6 m; 200 linhas em 66° no celular)');
const FOGO = { speed: 8.5, g: 16 };
const EYE = 1.6;
const HAND = EYE - 0.26;
const PLACE_RANGE = 3.2;
const PX = (tam, dist) => ((tam / dist) * (180 / Math.PI) * 200) / 66;
const SA = SALA.sala;
const BA = SALA.balanca;
const TM = SALA.tam;
const panX = (lado) => BA.x + lado * BA.arm;
const pos = BR.map((b) => ({ x: panX(b.lado) + b.dx, z: BA.z + SALA.dz, y0: SALA.pendura, r: TM[b.tam].r, h: TM[b.tam].h, ring: TM[b.tam].h + (b.tam === 'G' ? 0.22 : 0.18) }));
const bowlC = (p) => ({ x: p.x, y: p.y0 + p.h / 2, z: p.z });
const alcanca = (X, dy) => FOGO.speed ** 4 - FOGO.g * (FOGO.g * X * X + 2 * dy * FOGO.speed ** 2) >= 0;
const apex = (X, dy) => {
  const v2 = FOGO.speed ** 2;
  const disc = v2 * v2 - FOGO.g * (FOGO.g * X * X + 2 * dy * v2);
  const th = Math.atan((v2 - Math.sqrt(disc)) / (FOGO.g * X));
  const vy = FOGO.speed * Math.sin(th);
  return HAND + Math.max(dy, (vy * vy) / (2 * FOGO.g));
};
{
  // (1) cabem nas bacias, atrás, e deixam a frente para o dado; não se encostam; não chegam ao poste nem à cartela
  const DIE = 0.22;
  let ok = true;
  for (const [i, p] of pos.entries()) {
    const cx = p.x - panX(BR[i].lado);
    if (Math.hypot(Math.abs(cx) + p.r, Math.abs(SALA.dz) + p.r) > BA.panR - 0.03) ok = false;
    if (SALA.dz + p.r > SALA.dado_z - DIE - 0.03) ok = false;
    if (Math.abs(p.x - BA.x) - p.r < 0.45) ok = false;
  }
  check(ok && Math.hypot(DIE, SALA.dado_z + DIE) < BA.panR - 0.03, `os sete cabem nas bacias (raio ${BA.panR} m) atrás, longe do poste, e o dado (44 cm) cabe na frente, em z ${SALA.dado_z} do centro`);
  const gap = Math.min(...pos.flatMap((p, i) => pos.filter((q, j) => j > i && BR[i].lado === BR[j].lado).map((q) => Math.abs(p.x - q.x) - p.r - q.r)));
  check(gap >= 0.05, `entre dois braseiros da mesma bacia sobram ${(gap * 100).toFixed(0)} cm (um não cai em cima do outro)`);
  const folga = BA.z - BA.panR - SALA.moldura.z;
  check(folga > 0.25, `a bacia não encosta na moldura (${folga.toFixed(2)} m entre a borda de trás e a face dela)`);
}
{
  // (2) de pé na frente de cada bacia (rente à balança), o Fogo alcança as brasas de todos daquela bacia e a corda à vista de cada um
  const zf = BA.z + BA.panR + 0.3; // (o centro do jogador, encostado no limite da balança)
  let ok = true;
  let alto = 0;
  const cordaMax = [];
  for (const [i, p] of pos.entries()) {
    const fx = panX(BR[i].lado);
    const c = bowlC(p);
    const X = Math.hypot(c.x - fx, c.z - zf);
    if (!alcanca(X, c.y - HAND)) ok = false;
    alto = Math.max(alto, apex(X, c.y - HAND));
    // a corda: o trecho de cima da argola até onde o arremesso chega
    const y0 = p.y0 + p.ring + SALA.corda.acima;
    let y = y0;
    while (y < SA.TETO - 0.06 && alcanca(X, y + 0.01 - HAND)) y += 0.01;
    cordaMax.push(y - y0);
    if (y - y0 < 0.1) ok = false;
    alto = Math.max(alto, apex(X, y0 - HAND));
  }
  check(ok, `de pé rente à frente da bacia, o Fogo alcança as brasas dos sete e pelo menos 10 cm da corda à vista de cada um (${cordaMax.map((v) => `${Math.round(v * 100)}`).join(', ')} cm)`);
  check(alto < SA.TETO - 0.2, `o arco mais alto sobe a ${alto.toFixed(2)} m (o teto do dado está a ${SA.TETO})`);
  // a corda à vista começa acima da esfera de toque das brasas (o toque da corda e o das brasas não se confundem)
  const sep = Math.min(...pos.map((p) => p.y0 + p.ring + SALA.corda.acima - (p.y0 + p.h / 2 + p.r + 0.15)));
  check(sep > 0, `a corda à vista começa ${Math.round(sep * 100)} cm acima do alcance do toque das brasas (com a mira, só o mirado conta)`);
  const cab = SALA.pendura - (EYE + 0.15);
  check(cab > 0.4, `os braseiros pendurados ficam ${cab.toFixed(2)} m acima da cabeça`);
}
{
  // (3) posicionar o dado em cada bacia, de pé na frente dela
  const zf = BA.z + BA.panR + SALA.frente;
  const d = Math.hypot(zf - (BA.z + SALA.dado_z), EYE - BA.panY);
  check(d < PLACE_RANGE, `posicionar na bacia, de pé na frente dela: ${d.toFixed(2)} m de mira (menos de ${PLACE_RANGE})`);
}
{
  // (4) o que se lê de onde: os nomes nos corpos e a moldura inteira, do lugar de leitura, por cima da balança e por baixo dos pendurados
  const R = { x: SALA.leitura[0], z: SALA.leitura[1] };
  const M = SALA.moldura;
  const dists = pos.filter((_, i) => BR[i].nome).map((p) => Math.hypot(p.x - R.x, bowlC(p).y - EYE, p.z - R.z));
  const pxAro = Math.min(...dists.map((d) => PX(SALA.aro, d)));
  check(pxAro >= 8, `os nomes nos corpos, do lugar de leitura: ${pxAro.toFixed(1)} px no celular no mais longe (a ${Math.max(...dists).toFixed(2)} m; o mínimo é 8)`);
  const dM = Math.hypot(Math.abs(R.x - M.x) + M.col + 0.7, M.z - R.z);
  check(PX(M.size, dM) >= 8, `a moldura, do mesmo lugar: ${PX(M.size, dM).toFixed(1)} px no celular na ponta mais longe (a ${dM.toFixed(2)} m)`);
  const dist = R.z - M.z;
  const at = (zz, y) => EYE + ((y - EYE) * (R.z - zz)) / dist;
  const baixo = Math.min(...M.linhas) - M.size / 2 - 0.02;
  const altoL = M.lei + M.leiSize / 2 + 0.02;
  const zRow = BA.z + SALA.dz;
  const topoCaido = Math.max(BA.cartela + 0.22, BA.panY + TM.G.h + SALA.chamaCaida.G, BA.panY + TM.P.h + SALA.chamaCaida.P);
  const passa = at(zRow, baixo) - topoCaido;
  const sob = SALA.pendura - at(zRow, altoL);
  check(passa > 0.03 && sob > 0.03, `a moldura se lê inteira dali, também com os sete caídos e acesos: a linha mais baixa passa ${passa.toFixed(2)} m acima das chamas baixas na areia, a lei ${sob.toFixed(2)} m abaixo dos pendurados`);
  check(M.lei + M.leiSize / 2 < M.h, `a lei cabe na moldura (${(M.lei + M.leiSize / 2).toFixed(2)} m de ${M.h})`);
  const used = new Set(BOATOS.map((b) => b.pos.join(',')));
  check(used.size === BOATOS.length && BOATOS.every((b) => [-1, 1].includes(b.pos[0]) && b.pos[1] >= 0 && b.pos[1] < M.linhas.length), `os ${BOATOS.length} boatos em lugares distintos, em duas colunas e ${M.linhas.length} linhas`);
}
{
  // (5) o furo de luz longe da balança, da moldura e do lugar de leitura (nenhum furo ilumina coisa de puzzle)
  const [hx, hz] = SALA.furo;
  const coisas = [['a bacia da direita', panX(1) + BA.panR, BA.z], ['a moldura', SALA.moldura.x + SALA.moldura.col + 0.75, SALA.moldura.z], ['o lugar de leitura', SALA.leitura[0], SALA.leitura[1]]];
  const ds = coisas.map(([n, x, z]) => [n, Math.hypot(x - hx, z - hz) - 1.5]);
  check(ds.every(([, d]) => d >= 2.2), `o facho do furo (${hx}, ${hz}; raio 1,5 m no chão) fica longe: ${ds.map(([n, d]) => `${n} a ${d.toFixed(1)} m`).join(', ')}`);
}

// ══ O SEGREDO DA p21 (docs/cap2/puzzles.md §3.5; camada 1: notar, não deduzir; não mudou) ══
console.log('\nO segredo da p21 (opcional)');
{
  const P = SALA.p21;
  const zP = P.nz + P.pedra * P.dz;
  const zV = P.nz - P.pedra * P.dz;
  const afunda = (onde, face) => onde === 'vazia' && face === 2;
  const casos = [];
  for (const onde of ['mão', 'vazia', 'em cima do dado de pedra', 'no chão ao lado']) for (const face of [2, 3]) for (const pisa of [false, true]) casos.push({ onde, face, pisa, abre: afunda(onde, face) });
  const abrem = casos.filter((c) => c.abre);
  check(abrem.length === 2 && abrem.every((c) => c.onde === 'vazia' && c.face === 2), 'um gesto só abre o nicho: o dado de Peso parado na placa vazia, do lado do de pedra (a Casa não pesa gente)');
  const gap = 2 * P.dz - 2 * P.half;
  check(gap > 0.1 && gap < 0.4 && zP > zV, `as duas placas lado a lado (${gap.toFixed(2)} m entre elas) na frente do nicho, o dado de pedra na da direita de quem olha para ele`);
  const pans = [-1, 1].map((s) => [BA.x + s * BA.arm, BA.z]);
  const dPan = Math.min(...[zP, zV].flatMap((z) => pans.map(([x, pz]) => Math.hypot(P.x - x, z - pz) - BA.panR - P.half)));
  const dLei = Math.min(...[zP, zV].map((z) => Math.hypot(P.x - SALA.leitura[0], z - SALA.leitura[1])));
  const dFuro = Math.min(...[zP, zV].map((z) => Math.hypot(P.x - SALA.furo[0], z - SALA.furo[1]) - 1.5));
  check(dPan >= 4 && dLei >= 4 && dFuro >= 2, `longe do puzzle: ${dPan.toFixed(1)} m das bacias, ${dLei.toFixed(1)} m do lugar de leitura, ${dFuro.toFixed(1)} m do facho do furo`);
  const ex = P.x - P.half - 0.5;
  const dPos = Math.hypot(P.x - ex, 0.07 - EYE, zV - P.nz);
  check(dPos <= 3.2, `de pé na frente delas, a placa vazia fica a ${dPos.toFixed(2)} m do olho (posicionar alcança 3,2)`);
}

console.log(fail ? '\nFALHOU' : '\nOK: A Balança Acesa tem uma resposta só; o Fogo derruba de dois jeitos (aceso nas brasas, apagado pela corda), a balança pesa o que caiu e a lei conta o que arde; nenhuma frase sobra e tudo cabe na sala.');
process.exit(fail ? 1 : 0);
