// Verifica «O Arquivo Alto» (capítulo 2, sala 10, nível 6; docs/cap2/puzzles.md, ficha s10, 3ª rodada; no jogo com ?cap2=1,
// src/scene/rooms/c2arquivo.ts; DESIGN.md §136). Uso: node tools/verify_c2_arquivo.mjs
// Este verificador LÊ a sala: o bloco JSON entre `const SALA =` e `// fim da SALA` em rooms/c2arquivo.ts (os braseiros, os pesos, as frases, as
// medidas). A lógica e a geometria saem da mesma fonte que o jogo usa.
// Fogo + Peso + giz. A TORÇÃO da Balança Acesa (s7): a mesma máquina (a balança de pratos por cima, travada; braseiros PENDURADOS que, acesos,
// caem acesos na bacia de baixo; o tamanho é o peso, PEQUENO 1 e GRANDE 2; o número no corpo é o NOME; o dado de Peso pesa 2 e, parado numa
// bacia, manda a Casa pesar), com quatro mudanças:
//   1. os tamanhos se misturam: à esquerda UM (GRANDE), DOIS (GRANDE), TRÊS (PEQUENO); à direita QUATRO e CINCO (PEQUENOS);
//   2. a porta NÃO diz quantos: só «IGUAL CONFIRMADO», na cartela (qualquer conjunto, de nenhum a cinco, chega ao julgamento);
//   3. a confirmada está numa tábua LISA: «ACENDER BRASEIRO TRÊS CONFIRMADO» só aparece esfregando o giz;
//   4. o dado vai no OUTRO prato (o hábito da s7, «o dado na esquerda», não fica no meio).
// Na moldura: «DOIS BOATO IGUAL VERDADE CONFIRMADO» (a lei do Tribunal) e os boatos «ACENDER BRASEIRO UM» · «UM E QUATRO» · «DOIS E TRÊS» ·
// «TRÊS E QUATRO». O número DEPOIS da coisa é nome («ACENDER BRASEIRO TRÊS»: o braseiro TRÊS aceso), o de ANTES é quantidade (LINGUA.md).
// O erro (a lei L2/L3, DESIGN.md §159): só «não». Nada pende, a Casa não conta os boatos, a lei e a lisa não pulsam; ela recusa e, no escuro, a
// sala inteira volta ao começo (a lisa esfregada continua lida: o reset tira o progresso, não o conhecimento).
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/scene/rooms/c2arquivo.ts', import.meta.url), 'utf8');
const a0 = src.indexOf('const SALA = ');
const a1 = src.indexOf('; // fim da SALA', a0);
if (a0 < 0 || a1 < 0) throw new Error('não achei o bloco SALA em rooms/c2arquivo.ts');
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
const nome = (i) => NOME[BR[i].nome];
const PESO = BR.map((b) => SALA.tam[b.tam].peso);
const LADO = BR.map((b) => b.lado);
const DADO = SALA.dado;
const LISA = { e: SALA.lisa.e, w: SALA.lisa.w };
const BOATOS = SALA.boatos.map((b) => ({ e: b.e, w: b.w }));
const LEI = SALA.lei.k;
const SOL = SALA.solucao;
const WORD = { acender: 'ACENDER', brasa: 'BRASEIRO', e: 'E', boato: 'BOATO', conf: 'CONFIRMADO', igual: 'IGUAL', verdade: 'VERDADE', ...NOME };
const txt = (c) => c.w.filter((w) => w !== 'boato' && w !== 'conf').map((w) => WORD[w] ?? w).join(' ');
const lit = (m, i) => !!((m >> i) & 1);
const popcount = (m) => BR.reduce((s, _, i) => s + (lit(m, i) ? 1 : 0), 0);

console.log('A sala (lida de rooms/c2arquivo.ts)');
check(BR.filter((b) => b.lado < 0).map((b) => `${b.nome}${b.tam}`).join(' ') === 'n1G n2G n3P' && BR.filter((b) => b.lado > 0).map((b) => `${b.nome}${b.tam}`).join(' ') === 'n4P n5P', `os tamanhos misturados: à esquerda ${BR.filter((b) => b.lado < 0).map((b, i) => `${NOME[b.nome]} (${b.tam === 'G' ? 'GRANDE' : 'PEQUENO'})`).join(', ')}; à direita ${BR.filter((b) => b.lado > 0).map((b) => `${NOME[b.nome]} (${b.tam === 'G' ? 'GRANDE' : 'PEQUENO'})`).join(', ')}`);
check(SALA.tam.P.peso === 1 && SALA.tam.G.peso === 2 && DADO === 2, 'as massas do motor (pesoFisica.ts): PEQUENO 1, GRANDE 2, o dado de Peso 2');
check(SALA.fiel.join(' ') === 'igual conf', 'a porta é só «IGUAL CONFIRMADO», na cartela: nenhuma conta de quantos');
// as palavras de cada frase dizem o que o verificador lê (o número DEPOIS da coisa é nome; «a E b» = os dois acesos)
const diz = (c, mark) => (c.e.length === 1 ? c.w.join(' ') === `acender brasa ${BR[c.e[0]].nome} ${mark}` : c.w.join(' ') === `${BR[c.e[0]].nome} e ${BR[c.e[1]].nome} ${mark}`);
check(diz(LISA, 'conf'), `a lisa «${txt(LISA)} CONFIRMADO» diz «o braseiro ${nome(LISA.e[0])} aceso» (o número depois da coisa: nome)`);
for (const c of BOATOS) check(diz(c, 'boato'), `o boato «${txt(c)} BOATO» diz: ${c.e.map(nome).join(' e ')} aceso${c.e.length > 1 ? 's' : ''}`);
check(SALA.lei.w.join(' ') === `n${LEI} boato igual verdade conf`, `a lei «${txt(SALA.lei)} CONFIRMADO»: ${LEI} boatos verdadeiros (o número ANTES da coisa: quantidade)`);

const E_LEITURAS = {
  'os dois acesos (o certo)': (x, y) => x && y,
  'mesmo estado (os dois acesos ou os dois apagados)': (x, y) => x === y,
  'um ou outro aceso (OU)': (x, y) => x || y,
  'só um dos dois aceso': (x, y) => x !== y,
};
// h(c, m): a frase c vale com o conjunto m. `umQtd` = o número de uma frase de um só lido como QUANTIDADE («um braseiro aceso»)
const holdsWith = (E, umQtd = false) => (c, m) => (c.e.length === 1 ? (umQtd ? popcount(m) === 1 : lit(m, c.e[0])) : E(lit(m, c.e[0]), lit(m, c.e[1])));
const holds = holdsWith(E_LEITURAS['os dois acesos (o certo)']);
const pesa = (m, lado, P = PESO, dado = DADO) => {
  let e = 0;
  let d = 0;
  for (let i = 0; i < N; i++) if (lit(m, i)) LADO[i] < 0 ? (e += P[i]) : (d += P[i]);
  lado === 'esq' ? (e += dado) : (d += dado);
  return e === d ? 'no meio' : e > d ? 'a esquerda desce' : 'a direita desce';
};
const SETS = [];
for (let m = 0; m < 1 << N; m++) SETS.push(m); // a porta não diz quantos: de nenhum a cinco
const TENT = SETS.flatMap((m) => ['esq', 'dir'].map((lado) => ({ m, lado })));
const show = (t) => `${BR.map((_, i) => i).filter((i) => lit(t.m, i)).map(nome).join(' + ') || 'nada'}, o dado na ${t.lado === 'esq' ? 'esquerda' : 'direita'}`;
const lista = (r) => (r.length ? r.map(show).join(' | ') : 'nenhuma resposta');
// aceita: a balança no meio, a lisa (CONFIRMADO) verdadeira e a lei (o número de boatos verdadeiros). `C`: as confirmadas lidas; `K`: uma conta
// de quantos acesos (a da s7, que aqui não existe)
const aceita = (t, { C = [LISA], B = BOATOS, lei = LEI, balanca = true, P = PESO, dado = DADO, h = holds, K = null } = {}) =>
  (K == null || popcount(t.m) === K) && (!balanca || pesa(t.m, t.lado, P, dado) === 'no meio') && C.every((c) => h(c, t.m)) && (lei == null || B.filter((c) => h(c, t.m)).length === lei);
const solM = SOL.set.reduce((s, n) => s | (1 << BR.findIndex((b) => b.nome === n)), 0);
const ehSol = (t) => t.m === solM && t.lado === SOL.lado;

console.log('\nA lógica (o que se lê e o que se pesa)');
const full = TENT.filter((t) => aceita(t));
check(full.length === 1 && ehSol(full[0]), `uma resposta só entre ${TENT.length} (qualquer conjunto, de nenhum a cinco, × o lado do dado): ${lista(full)}`);
// o Peso é parte da dedução
const soBal = TENT.filter((t) => pesa(t.m, t.lado) === 'no meio');
check(soBal.length >= 6, `só com a balança: ${soBal.length} jeitos de ficar no meio: ${lista(soBal)}`);
const semBal = SETS.filter((m) => holds(LISA, m) && BOATOS.filter((c) => holds(c, m)).length === LEI);
check(semBal.length >= 3, `sem a balança (a lisa, os boatos e a lei): ${semBal.length} conjuntos, e ainda o lado do dado; o peso é necessário`);
// o giz é parte da dedução
const semLisa = TENT.filter((t) => aceita(t, { C: [] }));
check(semLisa.length > 1 && semLisa.some(ehSol), `sem esfregar a lisa: ${semLisa.length} respostas (${lista(semLisa)}): o giz que LÊ é necessário`);
// a interação (a balança dá a forma; a lisa um; as frases e a lei o par)
const iT = BR.findIndex((b) => b.nome === 'n3');
const comTres = soBal.filter((t) => lit(t.m, iT));
check(comTres.length === 4 && comTres.every((t) => t.lado === 'dir' && popcount(t.m) === 3), `com o TRÊS caído (a lisa), a balança obriga: um GRANDE da esquerda (UM ou DOIS), um PEQUENO da direita (QUATRO ou CINCO) e o dado na DIREITA: ${comTres.length} jeitos, três braseiros, embora a porta não diga quantos`);
check(comTres.every((t) => holds(BOATOS[2], t.m) === lit(t.m, 1) && holds(BOATOS[3], t.m) === lit(t.m, 3)), '...e, com o TRÊS caído, «DOIS E TRÊS» passa a dizer só «o DOIS caiu» e «TRÊS E QUATRO» só «o QUATRO caiu» (o peso faz as frases mudarem de sentido)');
check(comTres.every((t) => holds(BOATOS[0], t.m) === lit(t.m, 0) && holds(BOATOS[1], t.m) === (lit(t.m, 0) && lit(t.m, 3))), '...com o UM, «ACENDER BRASEIRO UM» vale sempre: com o QUATRO seriam três verdadeiras, com o CINCO uma; só o DOIS com o QUATRO dá as duas da lei');
// cada frase e a lei são necessárias
const tv = BOATOS.map((c) => holds(c, solM));
check(tv.filter(Boolean).length === LEI, `na resposta, ${LEI} boatos verdadeiros: ${tv.map((x) => (x ? 'V' : 'F')).join(' ')}`);
BOATOS.forEach((c, i) => {
  const r = TENT.filter((t) => aceita(t, { B: BOATOS.filter((_, j) => j !== i), lei: tv[i] ? LEI - 1 : LEI }));
  check(!(r.length === 1 && ehSol(r[0])), `sem o boato «${txt(c)}»: ${r.length} respostas (era necessário)`);
});
check(TENT.filter((t) => aceita(t, { lei: null })).length > 1, `sem a lei: ${TENT.filter((t) => aceita(t, { lei: null })).length} respostas`);
const h0 = TENT.filter((t) => aceita(t, { lei: 0 }));
const hT = TENT.filter((t) => aceita(t, { lei: BOATOS.length }));
check(h0.length !== 1 && hT.length !== 1, `os hábitos: «boato é mentira» deixa ${h0.length} (${lista(h0)}); «boato é verdade», ${hT.length} (${lista(hT)}): nenhum decide`);

console.log('\nAs armadilhas (o hábito antigo e as leituras erradas)');
{
  // o número do corpo lido como peso (a armadilha da Balança do cap. 1): UM 1, DOIS 2, TRÊS 3...
  const P = BR.map((b) => Number(b.nome.slice(1)));
  const r = TENT.filter((t) => aceita(t, { P }));
  check(r.length === 0, `quem lê o número como peso (o TRÊS pesaria 3): ${lista(r)}: contradição, o nome não é o peso`);
  const r1 = TENT.filter((t) => aceita(t, { P: BR.map(() => 1) }));
  check(!(r1.length === 1 && ehSol(r1[0])), `quem não vê os tamanhos (tudo pesa 1): ${lista(r1)}: o tamanho é o peso`);
  for (const dado of [1, 3]) {
    const r2 = TENT.filter((t) => aceita(t, { dado }));
    check(!(r2.length === 1 && ehSol(r2[0])), `se o dado pesasse ${dado}: ${lista(r2)} (o peso do dado, da s2, é parte da dedução)`);
  }
  // o hábito da s7: o dado na esquerda
  check(full.every((t) => t.lado === 'dir') && comTres.every((t) => t.lado === 'dir') && soBal.some((t) => t.lado === 'esq'), `o hábito da s7 («o dado vai na esquerda») não serve: há ${soBal.filter((t) => t.lado === 'esq').length} jeitos de ficar no meio com ele na esquerda, mas nenhum com o TRÊS caído`);
  // a conta da s7 («três braseiros»): quem a traz acerta a forma, mas aqui quem a dá é a balança
  const k3 = TENT.filter((t) => aceita(t, { K: 3 }));
  check(k3.length === 1 && ehSol(k3[0]), 'quem traz da s7 o «três braseiros» chega à mesma resposta: a conta não muda nada (é a balança que a dá aqui)');
  // a lisa lida como QUANTIDADE («acender três»): o hábito do Fio, da s5 e da s6. Também chega à resposta (três caem e a balança obriga o TRÊS)
  const lq = TENT.filter((t) => aceita(t, { C: [], K: 3 }));
  check(lq.length === 1 && ehSol(lq[0]), `a lisa lida como quantidade («ACENDER TRÊS»: três acesos): ${lista(lq)}; o erro de leitura não leva a outra resposta`);
  // o boato do UM lido como quantidade
  const uq = TENT.filter((t) => aceita(t, { h: holdsWith(E_LEITURAS['os dois acesos (o certo)'], true) }));
  check(!(uq.length === 1 && !ehSol(uq[0])), `«ACENDER BRASEIRO UM» lido como quantidade (um só aceso): ${lista(uq)}; nenhuma resposta errada única`);
  // o E
  for (const [n, f] of Object.entries(E_LEITURAS)) {
    if (n.startsWith('os dois acesos')) continue;
    const r3 = TENT.filter((t) => aceita(t, { h: holdsWith(f) }));
    check(!(r3.length === 1 && ehSol(r3[0])), `E lido como «${n}»: ${lista(r3)}${r3.length > 1 ? ' (não decide)' : r3.length === 0 ? ' (contradição)' : ' (outra resposta: o erro a derruba, a Casa conta com o E certo)'}`);
  }
}
check(['esq', 'dir'].every((lado) => pesa(0, lado) !== 'no meio'), 'sem fogo, o dado sozinho nunca deixa a balança no meio: o Fogo escolhe os pesos, o Peso fecha a conta');

// ══ O QUE O ERRO MOSTRA ══
console.log('\nO erro mostra o porquê (os que ficam no meio, cada um com o que a Casa acende e o que pulsa)');
const mostra = (t) => {
  const p = pesa(t.m, t.lado);
  if (p !== 'no meio') return `pende: ${p} (MAIS e MENOS)`;
  const v = BOATOS.filter((c) => holds(c, t.m));
  const pul = [...(v.length !== LEI ? [`o ${['', 'UM', 'DOIS', 'TRÊS'][LEI]} da lei pulsa`] : []), ...(!holds(LISA, t.m) ? ['a moldura da lisa pulsa'] : [])];
  return `no meio; acendem ${v.map(txt).join(', ') || 'nenhum boato'}${pul.length ? `; ${pul.join(', ')}` : ' (aceita)'}`;
};
soBal.forEach((t) => console.log(`    ${show(t)} → ${mostra(t)}`));
check(soBal.filter((t) => !ehSol(t)).every((t) => !holds(LISA, t.m) || BOATOS.filter((c) => holds(c, t.m)).length !== LEI), 'todo erro no meio mostra o que falhou: a lei (o DOIS pulsa) ou a confirmada (a lisa pulsa)');
{
  const t = semLisa.find((x) => !ehSol(x));
  check(!!t && mostra(t).includes('lisa pulsa') && !mostra(t).includes('lei pulsa'), `quem ignora a lisa e tenta ${t ? show(t) : '?'}: a lei vale, só a lisa pulsa (o erro aponta a tábua que não foi lida, sem dizer o que ela diz)`);
}

// ══ A GEOMETRIA (o motor de verdade) ══
console.log('\nA geometria (arremesso de Fogo 8,5 m/s, g 16, a mão do motor; posicionar a 3,2 m; giz a 4,5 m; olho a 1,6 m; 200 linhas em 66° no celular)');
const FOGO = { speed: 8.5, g: 16, e: 0.5 };
const R = 0.22;
const EYE = 1.6;
const PLACE_RANGE = 3.2;
const CHALK_RANGE = 4.5;
const PX = (tam, dist) => ((tam / dist) * (180 / Math.PI) * 200) / 66;
const S = SALA.sala;
const RH = S.TETO;
const BA = SALA.balanca;
const MO = SALA.moldura;
const LI = SALA.lisa;
const T = SALA.tam;
const Q = SALA.queima;
const panX = (lado) => BA.x + lado * BA.arm;
const BZ = BA.z + SALA.dz;
const pos = BR.map((b) => ({ x: panX(b.lado) + b.dx, z: BZ, y0: SALA.pendura, r: T[b.tam].r, h: T[b.tam].h }));
const bowlC = (p) => ({ x: p.x, y: p.y0 + p.h / 2, z: p.z });
const box = (x0, x1, y0, y1, z0, z1) => ({ x0, x1, y0, y1, z0, z1 });
// as caixas do dado (as de pesoRoberval.ts e as da sala; os braseiros pendurados não têm caixa)
const BOXES = (() => {
  const X = BA.x;
  const Z = BA.z;
  const A = BA.arm;
  const PR = BA.panR;
  const PY = BA.panY;
  const UP = PY - 0.2;
  const LO = UP - 0.3;
  const STOP_H = LO - 0.04 - A * Math.sin(BA.thmax) - 0.004;
  const POST_TOP = BA.cartela - 0.17;
  const out = [
    box(X - 0.56, X + 0.56, 0, 0.06, Z - 0.44, Z + 0.44),
    box(X - 0.4, X + 0.4, 0, 0.14, Z - 0.31, Z + 0.31),
    box(X - 0.11, X + 0.11, 0, POST_TOP, Z - 0.11, Z + 0.11),
    box(X - 0.38, X + 0.38, POST_TOP, BA.cartela + 0.22, Z - 0.05, Z + 0.09),
    box(X - 0.03, X + 0.03, UP - 0.06, UP + 0.06, Z + 0.11, Z + 0.25),
    box(X - 0.115, X + 0.115, BA.cartela - 0.095, BA.cartela + 0.405, Z - 0.25, Z - 0.095),
  ];
  for (const sd of [-1, 1]) {
    out.push(box(X + sd * A - 0.11, X + sd * A + 0.11, 0, STOP_H, Z - 0.15, Z + 0.15));
    out.push(box(X + sd * A - PR, X + sd * A + PR, PY - 0.14, PY, Z - PR, Z + PR));
    out.push(box(X + sd * A - PR, X + sd * A + PR, PY, PY + 0.04, Z + PR - 0.03, Z + PR + 0.05));
  }
  out.push(box(MO.x - MO.w / 2, MO.x + MO.w / 2, 0, MO.h + 0.08, MO.z - MO.d, MO.z));
  const lx1 = Math.min(LI.x + LI.w_ / 2 + 0.12, MO.x - MO.w / 2 - 0.08);
  out.push(box(LI.x - LI.w_ / 2 - 0.12, lx1, 0, 2.18, MO.z - MO.d, MO.z));
  // a régua das cordas, uma de cada lado
  for (const sd of [-1, 1]) {
    const xs = pos.filter((_, i) => BR[i].lado === sd).map((p) => p.x);
    out.push(box(Math.min(...xs) - 0.45, Math.max(...xs) + 0.45, RH - 0.15, RH, BZ - 0.07, BZ + 0.07));
  }
  return out;
})();
const d2box = (b, x, y, z) => (x - Math.min(b.x1, Math.max(b.x0, x))) ** 2 + (y - Math.min(b.y1, Math.max(b.y0, y))) ** 2 + (z - Math.min(b.z1, Math.max(b.z0, z))) ** 2;
function collide(b, P, V, e) {
  const cx0 = Math.min(b.x1, Math.max(b.x0, P[0])), cy0 = Math.min(b.y1, Math.max(b.y0, P[1])), cz0 = Math.min(b.z1, Math.max(b.z0, P[2]));
  let nx = P[0] - cx0, ny = P[1] - cy0, nz = P[2] - cz0;
  const dd = nx * nx + ny * ny + nz * nz;
  if (dd >= R * R) return;
  let pen;
  if (dd > 1e-10) {
    const d = Math.sqrt(dd);
    nx /= d; ny /= d; nz /= d;
    pen = R - d;
  } else {
    const o = [[P[0] - b.x0, -1, 0, 0], [b.x1 - P[0], 1, 0, 0], [P[1] - b.y0, 0, -1, 0], [b.y1 - P[1], 0, 1, 0], [P[2] - b.z0, 0, 0, -1], [b.z1 - P[2], 0, 0, 1]].sort((u, v) => u[0] - v[0])[0];
    [, nx, ny, nz] = o;
    pen = o[0] + R;
  }
  P[0] += nx * pen; P[1] += ny * pen; P[2] += nz * pen;
  const vn = V[0] * nx + V[1] * ny + V[2] * nz;
  if (vn < 0) { V[0] -= (1 + e) * vn * nx; V[1] -= (1 + e) * vn * ny; V[2] -= (1 + e) * vn * nz; }
}
// a zona do Fogo (a de c2arquivo.ts, `inZone`): a cesta, ou a corda acima dela
const naZona = (p, x, y, z) => {
  const hd = Math.hypot(x - p.x, z - p.z);
  if (y >= p.y0 - Q.folga && y <= p.y0 + p.h + Q.folga && hd < p.r + Q.folga + R * 0.5) return true;
  return y > p.y0 + p.h && y < RH && hd < Q.corda + R;
};
// um arremesso de Fogo do olho (ex, ez), com a mira no braseiro alvo (fireAim devolve o meio da cesta; a trava `lock` só deixa ele acender):
// a mão do motor, o arco baixo (arcTo), a ajuda de mira (fireNear: 0,5 m no PC, 0,75 no celular), passos de 1/120 s, o quique nas caixas
function voaFogo(ex, ez, alvo, assist = 0.5) {
  const ey = EYE;
  const c = bowlC(pos[alvo]);
  const dx = c.x - ex, dy = c.y - ey, dz = c.z - ez, L = Math.hypot(dx, dy, dz);
  const fx = dx / L, fy = dy / L, fz = dz / L;
  const hl = Math.hypot(fx, fz) || 1;
  const rx = -fz / hl, rz = fx / hl;
  let hx = ex + 0.6 * fx + 0.3 * rx, hy = ey - 0.26, hz = ez + 0.6 * fz + 0.3 * rz;
  {
    let free = 0;
    for (let k = 1; k <= 12; k++) {
      const u = k / 12;
      if (BOXES.some((b) => d2box(b, ex + (hx - ex) * u, ey + (hy - ey) * u, ez + (hz - ez) * u) < R * R)) break;
      free = u;
    }
    if (free < 1) { hx = ex + (hx - ex) * free; hy = ey + (hy - ey) * free; hz = ez + (hz - ez) * free; }
  }
  const X = Math.hypot(c.x - hx, c.z - hz);
  if (X < 0.05) return false;
  const v2 = FOGO.speed ** 2, g = FOGO.g;
  const disc = v2 * v2 - g * (g * X * X + 2 * (c.y - hy) * v2);
  if (disc < 0) return false;
  const th = Math.atan((v2 - Math.sqrt(disc)) / (g * X));
  const vh = FOGO.speed * Math.cos(th);
  const P = [hx, hy, hz], V = [((c.x - hx) / X) * vh, FOGO.speed * Math.sin(th), ((c.z - hz) / X) * vh];
  const dt = 1 / 120;
  for (let i = 0; i < 480; i++) {
    if (i % 2 === 0) {
      const nx = c.x - P[0], ny = c.y - P[1], nz = c.z - P[2];
      const nd = Math.hypot(nx, ny, nz);
      if (nd < assist && nd > 0.02 && nx * V[0] + ny * V[1] + nz * V[2] > 0) {
        const sp = Math.max(5, Math.hypot(V[0], V[1], V[2])) / nd, k = 1 - Math.exp(-2 * dt * 14);
        V[0] += (nx * sp - V[0]) * k; V[1] += (ny * sp - V[1]) * k; V[2] += (nz * sp - V[2]) * k;
      }
    }
    V[1] -= g * dt;
    P[0] += V[0] * dt; P[1] += V[1] * dt; P[2] += V[2] * dt;
    if (P[1] < R) { P[1] = R; if (V[1] < 0) V[1] = -V[1] * FOGO.e; V[0] *= 0.98; V[2] *= 0.98; }
    if (P[1] > RH - R) { P[1] = RH - R; if (V[1] > 0) V[1] = -V[1] * FOGO.e; }
    if (P[0] < -S.RX + R) { P[0] = -S.RX + R; V[0] = Math.abs(V[0]) * FOGO.e; } else if (P[0] > S.RX - R) { P[0] = S.RX - R; V[0] = -Math.abs(V[0]) * FOGO.e; }
    if (P[2] < S.Z0 + R) { P[2] = S.Z0 + R; V[2] = Math.abs(V[2]) * FOGO.e; } else if (P[2] > S.Z1 - R) { P[2] = S.Z1 - R; V[2] = -Math.abs(V[2]) * FOGO.e; }
    if (naZona(pos[alvo], P[0], P[1], P[2])) return true;
    for (const b of BOXES) collide(b, P, V, FOGO.e);
    if (P[1] <= R + 0.01 && Math.hypot(V[0], V[1], V[2]) < 0.45) return false;
  }
  return false;
}
// (1) os braseiros cabem nos pratos atrás, e o dado na frente
{
  let ok = true;
  for (const [i, p] of pos.entries()) {
    const cx = p.x - panX(BR[i].lado);
    if (Math.hypot(Math.abs(cx) + p.r, Math.abs(SALA.dz) + p.r) > BA.panR - 0.03) ok = false;
    // (o dado, um cubo de 44 cm em `dado_z`, não encosta na cesta)
    const nxp = Math.max(Math.abs(cx) - R, 0);
    const nzp = Math.max(SALA.dado_z - R - SALA.dz, 0);
    if (Math.hypot(nxp, nzp) < p.r + 0.03) ok = false;
  }
  check(ok && Math.hypot(R, SALA.dado_z + R) < BA.panR - 0.03, `os braseiros cabem atrás na bacia (raio ${BA.panR} m: dois GRANDES e um PEQUENO à esquerda) e o dado (44 cm) cabe na frente, em z ${SALA.dado_z} do centro do prato`);
  const gap = Math.min(...pos.flatMap((p, i) => pos.filter((q, j) => j > i && BR[i].lado === BR[j].lado).map((q) => Math.abs(p.x - q.x) - p.r - q.r)));
  check(gap >= 0.05, `entre dois braseiros do mesmo prato sobram ${(gap * 100).toFixed(0)} cm (um não cai em cima do outro)`);
  check(BA.arm - BA.panR >= 0.5, `entre as bacias sobram ${(2 * (BA.arm - BA.panR)).toFixed(2)} m para o poste e a cartela (76 cm)`);
  const cab = SALA.pendura - (EYE + 0.15);
  check(cab > 0.4, `os braseiros pendurados ficam ${cab.toFixed(2)} m acima da cabeça`);
}
// (2) o Fogo, com arremessos do motor: de onde se acende cada braseiro (uma grade de 25 cm na frente da balança, onde o jogador pode ficar)
const ZF = BA.z + BA.panR + 0.08 + 0.3; // (a frente que o jogador alcança: o retângulo da balança e o corpo dele)
const CELLS = [];
for (let x = -S.RX + 0.5; x <= 5.8; x += 0.25) for (let z = ZF; z <= S.Z1 - 0.6; z += 0.25) CELLS.push([+x.toFixed(2), +z.toFixed(2)]);
const RD = SALA.leitura;
{
  const t0 = Date.now();
  const porB = pos.map((_, i) => CELLS.filter(([x, z]) => voaFogo(x, z, i)));
  const daLeitura = pos.map((_, i) => voaFogo(RD[0], RD[1], i));
  const cel = pos.map((_, i) => CELLS.filter(([x, z]) => voaFogo(x, z, i, 0.75)).length);
  porB.forEach((cs, i) => {
    const xs = cs.map((c) => c[0]);
    const zs = cs.map((c) => c[1]);
    check(cs.length >= 60, `${nome(i)} (${BR[i].tam === 'G' ? 'GRANDE' : 'PEQUENO'}): acende de ${cs.length} de ${CELLS.length} lugares (no celular, com a ajuda de 0,75 m, ${cel[i]}); x ${Math.min(...xs).toFixed(1)} a ${Math.max(...xs).toFixed(1)}, z ${Math.min(...zs).toFixed(1)} a ${Math.max(...zs).toFixed(1)}`);
  });
  check(daLeitura.every(Boolean), `do lugar de leitura (${RD.join(', ')}) o Fogo acende os cinco: ${daLeitura.map((v, i) => `${nome(i)} ${v ? 'sim' : 'não'}`).join(', ')}`);
  console.log(`    (${CELLS.length * pos.length * 2} arremessos simulados em ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
}
// (3) posicionar o dado de Peso em cada prato, de pé na frente dele
{
  const zf = ZF;
  const ds = [-1, 1].map((sd) => Math.hypot(0, zf - (BA.z + SALA.dado_z), EYE - BA.panY));
  check(ds.every((d) => d < PLACE_RANGE), `posicionar no prato, de pé na frente dele: ${ds.map((d) => d.toFixed(2)).join(' e ')} m de mira (menos de ${PLACE_RANGE})`);
  const dR = [-1, 1].map((sd) => Math.hypot(panX(sd) - RD[0], RD[1] - (BA.z + SALA.dado_z), EYE - BA.panY));
  console.log(`    (do lugar de leitura: ${dR.map((d) => d.toFixed(2)).join(' e ')} m: ${dR.every((d) => d < PLACE_RANGE) ? 'alcança os dois dali mesmo' : 'é preciso dar uns passos'})`);
}
// (4) o que se lê de onde
{
  const dists = pos.map((p) => Math.hypot(p.x - RD[0], bowlC(p).y - EYE, p.z - RD[1]));
  const pxs = pos.map((p, i) => PX(BR[i].tam === 'G' ? SALA.aroG : SALA.aro, dists[i]));
  check(Math.min(...pxs) >= 8, `os nomes nos braseiros, do lugar de leitura: ${Math.min(...pxs).toFixed(1)} px no celular no pior (a ${Math.max(...dists).toFixed(2)} m; o mínimo é 8)`);
  const dM = Math.hypot(Math.abs(RD[0] - MO.x) + MO.col + 0.7, MO.z - RD[1]);
  check(PX(MO.size, dM) >= 8, `a moldura, do mesmo lugar: ${PX(MO.size, dM).toFixed(1)} px no celular na ponta mais longe (a ${dM.toFixed(2)} m)`);
  // a linha do olho até a moldura passa por cima da cartela e das chamas baixas na areia, e por baixo dos pendurados
  const alvoBaixo = Math.min(...MO.linhas) - MO.size / 2 - 0.02;
  const alvoAlto = MO.lei + MO.leiSize / 2 + 0.02;
  const dist = RD[1] - MO.z;
  const at = (zz, y) => EYE + ((y - EYE) * (RD[1] - zz)) / dist;
  const topoBal = Math.max(BA.cartela + 0.22, BA.panY + T.G.h + SALA.chamaCaida.G, BA.panY + T.P.h + SALA.chamaCaida.P);
  // (o GRANDE caído fica atrás do meio do prato: a linha cruza a bacia mais perto da moldura, mais alta)
  const passa = Math.min(at(BA.z, alvoBaixo) - (BA.cartela + 0.22), at(BZ, alvoBaixo) - (BA.panY + T.G.h + SALA.chamaCaida.G));
  const sob = SALA.pendura - at(BZ, alvoAlto);
  check(passa > 0.03 && sob > 0.05, `a moldura se lê inteira dali, também com os braseiros caídos e acesos: a linha mais baixa passa ${passa.toFixed(2)} m acima da cartela e das chamas baixas (o topo ${topoBal.toFixed(2)}), a mais alta ${sob.toFixed(2)} m abaixo dos pendurados`);
  check(MO.linhas.every((y) => y >= 1.3 && y <= 2.0) && MO.lei <= 2.4 && LI.y >= 1.3 && LI.y <= 2.0, `as frases entre 1,3 e 2,0 m (a lisa a ${LI.y}) e a lei logo acima (${MO.lei})`);
}
// (5) o giz: a lisa se esfrega de onde se lê, e se lê depois de esfregada; o ensino perto da entrada
console.log('\nO giz que LÊ');
{
  const spot = [LI.x + 0.9, ZF + 0.3]; // (na frente da bacia da esquerda, de pé)
  const dl = Math.hypot(LI.x - spot[0], LI.y - EYE, MO.z - spot[1]);
  const pxl = PX(LI.size, dl);
  check(dl <= CHALK_RANGE - 0.5 && pxl >= 8, `a lisa, de pé na frente da bacia da esquerda (${spot.map((v) => v.toFixed(1)).join(', ')}): ${dl.toFixed(2)} m do olho (o giz risca até ${CHALK_RANGE}), e lida depois a ${pxl.toFixed(1)} px no celular`);
  // a linha do olho até a lisa passa por cima da bacia da esquerda e por baixo dos pendurados (os braseiros não pegam giz: não são superfície)
  const at = (zz, y) => EYE + ((y - EYE) * (spot[1] - zz)) / (spot[1] - MO.z);
  const fundo = at(BA.z - BA.panR, LI.y - LI.h_ / 2);
  check(fundo > BA.panY + 0.1, `o giz chega na lisa por cima da bacia (a linha até o pé da lisa passa a ${fundo.toFixed(2)} m sobre a borda de trás, a bacia está a ${BA.panY})`);
  const lisaPerto = Math.min(...pos.filter((_, i) => BR[i].lado < 0).map((p) => Math.abs(p.x - LI.x)));
  check(lisaPerto < 2.2 && LI.x < MO.x - MO.w / 2, `a lisa fica à esquerda da moldura, no mesmo plano, a ${lisaPerto.toFixed(2)} m dos braseiros da esquerda (perto dos braseiros; a tábua de história, longe)`);
  check(LI.w.length === 4 && LI.w_ >= 1.29 * LI.size * 4 + 0.55 * LI.size * 3 + 0.1, `a frase inteira cabe na tábua lisa (${(1.29 * LI.size * 4 + 0.55 * LI.size * 3).toFixed(2)} m numa tábua de ${LI.w_})`);
  // o ensino: perto da entrada, à direita; o resto da frase se esfrega dali
  const EN = SALA.ensino;
  const ES = SALA.estante;
  const TB = SALA.tabuas;
  const ty = ES.tabua + TB.h / 2;
  // da entrada (um passo para dentro), o ângulo do olhar até ela; de pé a 1,2 m dela, o giz alcança e as palavras se leem
  const ang = (Math.atan2(ES.x, S.Z1 - 0.8 - EN.z) * 180) / Math.PI;
  const dRub = Math.hypot(1.2, ty - EYE);
  const pxE = PX(TB.size * 1.1, dRub);
  check(ang < 70 && EN.z > TB.zs[0] && dRub < CHALK_RANGE && pxE >= 8, `a tábua do ensino (meio esfregada por alguém: ${EN.pre} de 4 palavras à mostra, o resto liso) é a 1ª da estante da direita, na prateleira dos olhos, a ${ang.toFixed(0)}° do olhar de quem entra, antes das legíveis; de pé a 1,2 m dela o giz a alcança e as palavras se leem a ${pxE.toFixed(1)} px`);
  const longe = Math.min(...[-1, 1].map((sd) => Math.hypot(ES.x - panX(sd), EN.z - BA.z) - BA.panR));
  check(longe > 3, `ela fica a ${longe.toFixed(1)} m da balança: o ensino não é parte do puzzle (a frase dela é a da história, igual às vizinhas)`);
}
// (6) a história: a tábua mais velha, de frente para quem entra, sem nada na frente; as tábuas longe do puzzle
console.log('\nA história (textos.md §3)');
{
  const CR = SALA.crime;
  // do meio da entrada, a linha do olho até o relevo e até a frase da tábua mais velha não bate em nada (a balança, a moldura, a lisa, os pendurados)
  const seg = (a, b, bx) => {
    let t0 = 0, t1 = 1;
    for (const [k, lo, hi] of [[0, bx.x0, bx.x1], [1, bx.y0, bx.y1], [2, bx.z0, bx.z1]]) {
      const d = b[k] - a[k];
      if (Math.abs(d) < 1e-9) { if (a[k] < lo || a[k] > hi) return false; continue; }
      let u0 = (lo - a[k]) / d, u1 = (hi - a[k]) / d;
      if (u0 > u1) [u0, u1] = [u1, u0];
      t0 = Math.max(t0, u0); t1 = Math.min(t1, u1);
      if (t0 > t1) return false;
    }
    return true;
  };
  const occ = [...BOXES, ...pos.map((p) => box(p.x - p.r, p.x + p.r, p.y0, p.y0 + p.h + 0.25, p.z - p.r, p.z + p.r))];
  const olho = [0, EYE, S.Z1 - 0.8];
  const alvos = [[CR.x, CR.y, CR.z + 0.09], [CR.x, CR.ped + CR.h - 0.36, CR.z + 0.09]];
  const livre = alvos.every((t) => !occ.some((b) => seg(olho, t, b)));
  const dCR = Math.hypot(CR.x - olho[0], CR.z - olho[2]);
  check(livre, `da entrada, a tábua mais velha (o achado de CRIME) se vê inteira, sem nada na frente, a ${dCR.toFixed(1)} m (o relevo, ${PX((CR.w - 0.12) / 2, dCR).toFixed(0)} px de altura no celular)`);
  check(PX(CR.size, 2.5) >= 8, `«CRIME IGUAL MENTIR CONFIRMADO» se lê de perto (${PX(CR.size, 2.5).toFixed(1)} px a 2,5 m)`);
  const dPuz = Math.min(...[-1, 1].map((sd) => Math.hypot(CR.x - panX(sd), CR.z - BA.z) - BA.panR), Math.hypot(CR.x - (MO.x + MO.w / 2), CR.z - MO.z));
  check(dPuz > 2.5, `ela fica a ${dPuz.toFixed(1)} m da balança e da moldura (nunca é pista)`);
  const ES = SALA.estante;
  const tz = SALA.tabuas.zs;
  const dT = Math.min(...tz.map((z) => Math.min(...[-1, 1].map((sd) => Math.hypot(ES.x - panX(sd), z - BA.z) - BA.panR))));
  check(dT > 3, `as tábuas legíveis da estante (a linha 1 com CONFIRMADO) ficam a ${dT.toFixed(1)} m da balança, perto da entrada, e se leem de 1,5 m (${PX(SALA.tabuas.size, 1.5).toFixed(1)} px)`);
}
// (7) o segredo da p23: o soquete frio na ponta da estante da ala escura
console.log('\nO segredo da p23 (opcional; camada 1: notar)');
{
  const P = SALA.p23;
  const dPuz = Math.min(...[-1, 1].map((sd) => Math.hypot(P.x - panX(sd), P.z - BA.z) - BA.panR), Math.hypot(P.x - LI.x, P.z - MO.z));
  check(dPuz > 2.5, `o soquete fica a ${dPuz.toFixed(1)} m dos pratos e da lisa: acendê-lo não mexe no puzzle (a balança só pesa os braseiros caídos e o dado)`);
  const dPos = Math.hypot(0.6, P.y + 0.1 - EYE, 0.6);
  check(dPos < PLACE_RANGE, `de pé ao lado dele, o dado de Fogo se posiciona no soquete (${dPos.toFixed(2)} m de mira)`);
  const [ax0, ax1, az0, az1] = P.ala;
  const dAla = Math.hypot((ax0 + ax1) / 2 - LI.x, (az0 + az1) / 2 - MO.z);
  check(dAla > 3.5, `a lamparina da ala acende a ${dAla.toFixed(1)} m da lisa e da moldura (a luz do segredo não cai no puzzle)`);
  const dPorta = Math.abs(az1 - SALA.porta.z);
  check(dPorta > 2.5, `a ponta da ala fica a ${dPorta.toFixed(1)} m da porta, que é na mesma parede (o caminho até a porta é livre)`);
}

// ══ O CUSTO DE QUEM NÃO PENSA ══
console.log('\nO custo (o caminho de quem não pensa)');
const segIgn = 1.2 + 0.3 + SALA.tempo.corda + SALA.tempo.queda; // mirar e arremessar, a cena do dado (0,3 s depois da 1ª), a corda, a queda
const segJ = (k) => k * segIgn + 1.5 + SALA.tempo.leitura + SALA.tempo.pesa + 2 * SALA.tempo.conta + 2.6 + 2.5; // + o dado, a leitura, o ferrolho, a conta, o erro, o escuro
const media = (ts) => ts.reduce((s, t) => s + segJ(popcount(t.m)), 0) / ts.length;
console.log(`  chutar ao acaso: ${TENT.length} combinações; ~${((TENT.length + 1) / 2).toFixed(1)} tentativas de ~${Math.round(media(TENT))} s (~${Math.round((((TENT.length + 1) / 2) * media(TENT)) / 60)} min)`);
console.log(`  quem entende a balança e testa o que fica no meio: ${soBal.length} (${((soBal.length + 1) / 2).toFixed(1)} na média, ~${Math.round((((soBal.length + 1) / 2) * media(soBal)) / 60)} min); com a L2 o erro não mostra o que falhou`);
console.log(`  com a lisa lida, a balança deixa ${comTres.length} (${((comTres.length + 1) / 2).toFixed(1)} na média); quem lê tudo: 1`);
console.log(`  quem lê as frases e ignora a lisa: ${semLisa.length} respostas, metade de sorte (com a L2 a lisa não pulsa no erro: nada manda esfregá-la, só o ensino da s10)`);
console.log(`  quem lê as frases e ignora a balança: ${semBal.length} conjuntos, e ainda o lado do dado (${semBal.length * 2} tentativas)`);
console.log(fail ? '\nFALHOU' : '\nOK: O Arquivo Alto tem uma resposta só; a balança, a tábua lisa (o giz) e todas as frases são necessárias, o erro diz só «não» (L2) e tudo se alcança e se lê.');
process.exit(fail ? 1 : 0);
