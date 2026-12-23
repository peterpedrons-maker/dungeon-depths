// Verifica «DEBAIXO DO TEMPLO» (capítulo 4, s13; MÁQUINA, TROCA + PESO + ECO: a viga num pé só; docs/cap4/puzzles.md §13; docs/cap4/planta.md §4,
// §7 e §8). Lê o bloco SALA de src/scene/rooms/c4debaixodotemplo.ts e a regra de src/scene/viga.js (a MESMA que a sala usa). Prova:
//   1. a planta, a geometria (de onde se toca cada casa e onde se põe o dado) e o FURO (o 4º da face 6) contra a planta, longe do puzzle;
//   2. a resposta única: de todas as maneiras de a viga ficar num pé só, uma;
//   3. a sala como jogo, da primeira troca ao fim: o caminho mais curto, os caminhos mínimos, quem fica preso;
//   4. as pistas necessárias e as armadilhas;
//   5. a sorte (L1) e o custo de testar à força (L3); 6. a ficha da régua.
// Uso: node tools/verify_c4_debaixodotemplo.mjs
import { readFileSync } from 'node:fs';
import { lerSala, plantaSala, portaLocal, alcance, sorteio } from './troca_modelo.mjs';
import { vigaRegra } from '../src/scene/viga.js';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const fmt = (n) => Math.round(n).toLocaleString('pt-BR');
const { SALA, fonte } = lerSala('c4debaixodotemplo', 'c4debaixodotemplo.ts');
console.log(`(o bloco SALA de ${fonte})`);
const R = vigaRegra(SALA);
const { X0, X1, Z0, Z1 } = SALA.caixa;
const V = SALA.viga;

// ══ 1. A PLANTA E A GEOMETRIA ══
console.log('1. A planta, a geometria e o furo');
{
  const P = plantaSala('13');
  const [ox, oy] = SALA.mundo.origem;
  const caixa = [ox + X0, oy + Z0, ox + X1, oy + Z1];
  check(caixa.every((v, i) => Math.abs(v - P.rect[i]) < 1e-6), `no mundo, x ${caixa[0]} a ${caixa[2]} e y ${caixa[1]} a ${caixa[3]}: a caixa da planta (${P.rect.join(', ')})`);
  const ent = portaLocal(P.ent, SALA.mundo.origem);
  const sai = portaLocal(P.ext, SALA.mundo.origem);
  check(P.ent.lado === 'E' && Math.abs(ent.z - SALA.mundo.entrada.z) < 1e-6 && P.ext.lado === 'W' && Math.abs(sai.z - SALA.mundo.saida.z) < 1e-6, `entra-se pelo leste (z ${ent.z}), sai-se pelo oeste (z ${sai.z}), como na planta`);
  // o furo: HB = o centro da face 6 menos um passo (tools/planta/planta_cap4.py)
  const src = readFileSync(new URL('./planta/planta_cap4.py', import.meta.url), 'utf8');
  const c6 = src.match(/^FACE6_C = \(([\d.-]+), ([\d.-]+)\)/m).slice(1).map(Number);
  const passo = Number(src.match(/^PASSO = ([\d.]+)/m)[1]);
  const HB = [c6[0], c6[1] - passo];
  const f = SALA.furo;
  check(Math.abs(ox + f.p[0] - HB[0]) < 0.005 && Math.abs(oy + f.p[1] - HB[1]) < 0.005, `o 4º furo (${f.letra}) em (${HB.join('; ')}) no mundo, (${f.p.join('; ')}) na sala: o ponto da face 6 da planta`);
  const parede = Math.min(f.p[0] - X0, SALA.muro.x0 - f.p[0], Z1 - f.p[1], f.p[1] - Z0);
  check(parede >= 1.5, `o furo a ${parede.toFixed(2)} m da parede mais perto (a planta pede 1,5)`);
  const longe = Math.min(...SALA.casas.map((c) => Math.hypot(c.p[0] - f.p[0], V.z - f.p[1])));
  check(f.p[0] + f.mancha / 2 < SALA.muro.x0 - 1 && longe > 3.5, `a mancha dele (${f.mancha} m) cai no vestíbulo, atrás do muro, a ${longe.toFixed(1)} m da casa mais perto: não ilumina o puzzle`);
}
{
  const u = V.casa;
  check(SALA.casas.every((c) => c.d === undefined || Math.abs(c.p[0] - (V.meio + c.d * u)) < 0.005), `cada casa da viga no corte dela da régua (${u} m por casa, contados do meio, x ${V.meio})`);
  const f1 = SALA.casas.find((c) => c.id === R.PONTA);
  check(f1.p[0] > SALA.muro.x0 && f1.p[0] < SALA.muro.x1 && V.x0 < SALA.muro.x0, 'o apoio da ponta está no meio da passagem do muro, e a viga pousa nele por cima do vão');
  const larg = SALA.muro.vao[1] - SALA.muro.vao[0];
  check(larg / 2 - SALA.tambores.P < 0.45, `com qualquer tambor no vão de ${larg.toFixed(1)} m não se passa (sobram ${(larg / 2 - SALA.tambores.P).toFixed(2)} m de cada lado da fina)`);
  check(V.y0 >= 1.95, `embaixo da viga passa gente: ${V.y0} m`);
  // o alcance: do banco (a beira, o olho a 3,6 m; a mão a 3,34) e do chão
  const fis = SALA.fisica4;
  const [bx0, , bx1] = SALA.banco.sul;
  const zb = SALA.banco.sul[1] + 0.35;
  const doBanco = SALA.casas.filter((c) => {
    const y = c.p[1] === 0 ? 1.4 : c.p[1] === 2 ? 1.0 : c.p[1] + 0.6;
    const Rg = alcance(fis, y - (SALA.banco.y + SALA.mao));
    const x = Math.max(bx0 + 0.4, Math.min(bx1 - 0.4, c.p[0]));
    return Math.hypot(c.p[0] - x, V.z - zb) <= Rg;
  });
  check(doBanco.length === SALA.casas.length, `do banco, a face 4 alcança as ${SALA.casas.length} casas (as de cima, a menos de ${(Math.abs(V.z - zb) + 0.2).toFixed(1)} m)`);
  const cima = SALA.casas.filter((c) => c.p[1] > 2.2);
  const olho = SALA.banco.y + 1.6;
  check(cima.every((c) => Math.hypot(Math.max(0, bx0 + 0.4 - c.p[0]), V.z - zb, c.p[1] + 0.1 - olho) <= 3.1), 'e o dado de Peso se põe em qualquer berço de cima (a menos de 3,2 m do olho)');
}

// ══ 2. A RESPOSTA ÚNICA ══
console.log('\n2. A resposta única (a viga de pé com a ponta sem apoio)');
const RED = SALA.casas.filter((c) => c.colar === 'redondo').map((c) => c.id);
const ALTO = RED.filter((c) => R.D[c] !== undefined);
const GAN = SALA.casas.filter((c) => c.colar === 'argola').map((c) => c.id);
const pecas = Object.values(SALA.inicio).map((t) => t.replace(/\d+$/, '')).filter((t) => t !== 'FD').sort();
// todas as arrumações das peças (iguais por tipo) nas casas redondas, com o fardo num gancho e o eco em nenhum ou num berço vazio
const arruma = (casas, ps) => {
  const out = [];
  const nG = ps.filter((p) => p === 'G').length;
  const nP = ps.length - nG;
  const rec = (i, a, g, p) => {
    if (i === casas.length) return void (g === 0 && p === 0 && out.push({ ...a }));
    a[casas[i]] = null;
    rec(i + 1, a, g, p);
    if (g) { a[casas[i]] = 'G'; rec(i + 1, a, g - 1, p); }
    if (p) { a[casas[i]] = 'P'; rec(i + 1, a, g, p - 1); }
    a[casas[i]] = null;
  };
  rec(0, {}, nG, nP);
  return out;
};
const TODAS = arruma(RED, pecas);
const finais = (o = {}) => {
  const out = [];
  let n = 0;
  for (const a of TODAS) {
    if (a[R.PONTA] || !a[R.MEIO]) continue;
    for (const g of o.ganchos ?? GAN) {
      const em = { ...a, [g]: 'FD' };
      for (const e of o.semEco ? [null] : [null, ...ALTO.filter((c) => !a[c])]) {
        n++;
        if ((o.vale ?? ((em, s) => R.livre(em, s)))(em, e ? [e] : [])) out.push({ em, g, e });
      }
    }
  }
  return { out, n };
};
const F = finais();
const conta = ({ em, e }) => {
  const l = [];
  const r = [];
  for (const [id, d] of Object.entries(R.D)) {
    const w = R.peso(em[id]) + (e === id ? SALA.pesos.dado : 0);
    if (w) (d < 0 ? l : r).push(`${w}×${Math.abs(d)}`);
  }
  return `${l.join(' + ')} = ${r.join(' + ')}`;
};
check(F.out.length === 1, `das ${fmt(F.n)} maneiras de deixar a ponta sem apoio (tudo o que há na sala em cima da viga ou embaixo do meio), só ${F.out.length} deixa a viga de pé`);
const SOL = F.out[0];
note(`a resposta: o meio com ${SOL.em[R.MEIO] === 'G' ? 'a GROSSA' : 'uma fina'}; ${ALTO.filter((c) => SOL.em[c]).map((c) => `${SOL.em[c] === 'G' ? 'a grossa' : 'uma fina'} em ${R.D[c]}`).join(', ')}; o fardo em ${R.D[SOL.g]}; o eco do Peso em ${R.D[SOL.e]}`);
note(`a conta dos dois lados: ${conta(SOL)}`);

// ══ 3. A SALA COMO JOGO ══
console.log('\n3. A sala como jogo (cada troca, cada pouso do dado: a viga fica ou cai)');
const IDS = [...RED];
const chave = (s) => IDS.map((c) => s.a[c] ?? '.').join('') + s.g + (s.e ?? '-') + (s.d ?? '-');
const tipo = (t) => (t ? t.replace(/\d+$/, '') : null);
const S0 = { a: Object.fromEntries(IDS.map((c) => [c, tipo(SALA.inicio[c])])), g: GAN.find((g) => SALA.inicio[g]), e: null, d: null };
const emDe = (s) => ({ ...s.a, [s.g]: 'FD' });
const solto = (s) => [s.e, s.d].filter(Boolean);
const vizinhos = (s, o = {}) => {
  const out = [];
  if (!s.d) {
    for (let i = 0; i < IDS.length; i++)
      for (let j = i + 1; j < IDS.length; j++) {
        const [a, b] = [IDS[i], IDS[j]];
        if (s.a[a] === s.a[b] || s.e === a || s.e === b) continue;
        out.push([{ ...s, a: { ...s.a, [a]: s.a[b], [b]: s.a[a] } }, `${a}↔${b}`, 'troca']);
      }
    if (!o.fardoFixo) for (const g of GAN) if (g !== s.g) out.push([{ ...s, g }, `fardo ${s.g}→${g}`, 'troca']);
    for (const c of ALTO) if (!s.a[c]) out.push([{ ...s, d: c }, `o dado de Peso em ${c}`, 'dado']);
  } else {
    out.push([{ ...s, d: null }, 'recolhe', 'dado']);
    if (!o.semEco) out.push([{ ...s, d: null, e: s.d }, 'recolhe com DE NOVO (o eco fica)', 'eco']);
  }
  return out;
};
const grafo = (o = {}) => {
  const dist = new Map([[chave(S0), 0]]);
  const est = new Map([[chave(S0), S0]]);
  const pais = new Map();
  const fim = [];
  let quedas = 0;
  let movs = 0;
  const fila = [S0];
  for (const s of fila) {
    const k = chave(s);
    if (!s.a[R.PONTA]) continue; // (de pé sem a ponta: resolvida)
    for (const [n, m] of vizinhos(s, o)) {
      movs++;
      if (!R.fica(emDe(n), solto(n))) { quedas++; continue; }
      const kn = chave(n);
      if (!dist.has(kn)) {
        dist.set(kn, dist.get(k) + 1);
        est.set(kn, n);
        pais.set(kn, []);
        fila.push(n);
        if (!n.a[R.PONTA]) fim.push(kn);
      }
      if (dist.get(kn) === dist.get(k) + 1) pais.get(kn)?.push([k, m]);
    }
  }
  return { dist, est, pais, fim, quedas, movs };
};
check(R.fica(emDe(S0)), `a viga começa de pé (pende ${R.pende(emDe(S0))}: para o oeste, em cima do apoio da ponta)`);
const G = grafo();
check(G.fim.length === 1, `${fmt(G.dist.size)} estados de pé, e ${G.fim.length} fim`);
{
  const caminhos = [];
  const rec = (k, r) => {
    if (caminhos.length > 5000) return;
    if (k === chave(S0)) return void caminhos.push(r);
    for (const [p, m] of G.pais.get(k)) rec(p, [m, ...r]);
  };
  rec(G.fim[0], []);
  const L = G.dist.get(G.fim[0]);
  check(L === 7, `o caminho mais curto: ${L} gestos (${caminhos.length} ordens): ${caminhos[0].join(' · ')}`);
  const ult = caminhos.map((c) => c[c.length - 1]);
  check(ult.every((m) => m.startsWith(R.PONTA) || m.includes(`↔${R.PONTA}`)), `em todas, o último gesto é tirar o apoio da passagem, trocando-o com um berço vazio (${[...new Set(ult)].join('; ')}): o pilar que tranca é o último peso que falta`);
  const pen = caminhos.map((c) => c[c.length - 2]);
  note(`o penúltimo: ${[...new Set(pen)].join('; ')} (o fardo só passa para o leste depois de o oeste estar carregado)`);
  // ninguém preso: de todo estado de pé se chega ao fim
  const volta = new Map([...G.est.keys()].map((k) => [k, []]));
  for (const [k, s] of G.est) if (s.a[R.PONTA]) for (const [n] of vizinhos(s)) { const kn = chave(n); if (volta.has(kn) && R.fica(emDe(n), solto(n))) volta.get(kn).push(k); }
  const v = new Set(G.fim);
  const q = [...G.fim];
  for (const k of q) for (const p of volta.get(k)) if (!v.has(p)) { v.add(p); q.push(p); }
  check(v.size === G.est.size, 'ninguém fica preso: de todo estado de pé se chega ao fim');
  note(`${Math.round((100 * G.quedas) / G.movs)} % dos gestos possíveis derrubam a viga`);
  globalThis.__J = { L, seq: caminhos[0] };
}

// ══ 4. AS PISTAS NECESSÁRIAS E AS ARMADILHAS ══
console.log('\n4. As pistas necessárias e as armadilhas');
{
  const semEco = finais({ semEco: true });
  check(semEco.out.length === 0 && grafo({ semEco: true }).fim.length === 0, `sem o eco do Peso: nenhuma das ${fmt(semEco.n)} (o dado sozinho não serve: é ele que faz a última troca)`);
  const oeste = finais({ ganchos: GAN.filter((g) => R.D[g] < 0) });
  check(oeste.out.length === 0 && grafo({ fardoFixo: true }).fim.length === 0, '«o fardo é da viga, o que falta é pôr peso do outro lado»: com ele no oeste, tudo o que há na sala no leste não chega');
  const igual = finais({ vale: (em, s) => { let t = 0; for (const [id, d] of Object.entries(R.D)) t += Math.sign(d) * (R.peso(em[id]) + (s.includes(id) ? 2 : 0)); return t === 0; } });
check(igual.out.length === 0, `«o mesmo peso dos dois lados», sem a distância: nenhuma das ${fmt(igual.n)} (com a grossa no meio, a soma do que sobra é ímpar; com uma fina, os três berços de um lado não chegam para as quatro coisas): é a distância que conta`);
  const PF = finais({ vale: (em, s) => em[R.MEIO] === 'P' && R.livre(em, s) });
  check(PF.out.length === 0, '«o meio já está pronto» (a fina que está lá fica): nenhuma. A grossa da passagem é a que vai para o meio');
  const ult = SOL.em;
  const parada = ALTO.filter((c) => ult[c] && tipo(SALA.inicio[c]) === ult[c]);
  check(parada.length === 0, 'nenhuma peça em cima da viga começa no berço em que termina');
  // antes de a ponta sair, a viga ainda pende para o oeste: nada a olho diz que falta um
  const antes = G.est.get(G.pais.get(G.fim[0])[0][0]);
  note(`antes do último gesto a viga pende ${R.pende(emDe(antes), solto(antes))} (para o oeste): ela fica quieta em cima da ponta, como no começo; nada mostra que está pronta`);
}

// ══ 5. A SORTE E O CUSTO ══
console.log('\n5. A sorte e o custo de testar');
{
  const C = SALA.custo;
  const T = C.pensar * 60;
  const J = globalThis.__J;
  const custoSol = 5 * (2 * C.toque + C.andar) + C.dado + C.eco;
  check(1 / F.n <= 1 / 1000, `p1 = 1 em ${fmt(F.n)} (a ponta sem apoio, de olhos fechados)`);
  const Tid = (F.n / 2) * (custoSol + C.queda);
  check(Tid >= 5 * T, `o testador que monta uma por uma: ~${fmt(Tid / 3600)} h (${fmt(Tid / T)} vezes o pensar, ~${C.pensar} min; a faixa 3 pede 5); montar a certa leva ~${custoSol} s`);
  // o andarilho: gestos ao acaso; caiu, recomeça
  const rnd = sorteio(13);
  let soma = 0;
  let fins = 0;
  let t = 0;
  const TETO = 3e7;
  let s = S0;
  const viz = new Map();
  while (t < TETO) {
    const k = chave(s);
    if (!viz.has(k)) viz.set(k, vizinhos(s).map(([n, , q]) => ({ n, q, ok: R.fica(emDe(n), solto(n)) })));
    const vs = viz.get(k);
    const m = vs[Math.floor(rnd() * vs.length)];
    t += m.q === 'troca' ? 2 * C.toque + C.andar : m.q === 'dado' ? C.dado : C.eco;
    if (!m.ok) { t += C.queda; s = S0; continue; }
    if (!m.n.a[R.PONTA]) { fins++; soma = t; s = S0; continue; }
    s = m.n;
  }
  const media = fins ? soma / fins : TETO;
  check(media >= 5 * T, `quem mexe ao acaso: ${fins ? `~${fmt(media / 3600)} h` : `mais de ${fmt(TETO / 3600)} h sem acertar uma vez`} (${fmt(media / T)} vezes o pensar)`);
  // o mais esperto dos que não fazem a conta: entendeu que a grossa vai para o meio e o fardo para o leste, e testa o resto
  const meio = finais({ ganchos: GAN.filter((g) => R.D[g] > 0), vale: (em) => em[R.MEIO] === 'G' });
  const Tm = (meio.out.length / 2) * (custoSol + C.queda);
  check(Tm >= 4 * T, `o elo mais fraco: quem já entendeu que a grossa vai para o meio e o fardo para o leste, e não faz a conta: ${meio.out.length} maneiras, ~${(Tm / 3600).toFixed(1)} h (${(Tm / T).toFixed(0)} vezes o pensar)`);
  note('a queda não mostra o lado: a viga treme e some no escuro (nenhuma dica; a balança não fala)');
  globalThis.__L = { n: F.n };
  void J;
}

// ══ 6. A RÉGUA ══
console.log('\n6. A régua');
note(`Ficha: máquina (Troca + Peso + Eco) · I 3 (cai «os pilares são o cenário, os pesos são as peças»: são a mesma coisa, e o pilar que tranca a passagem é o último peso da conta; cai «o fardo é da viga»: ele passa para o outro lado, e aí é o lado de cá que se segura) · O 3 (nada diz o que fazer: só a passagem tapada por um pilar) · M 3 (o Peso, a Troca e o eco: o que serve de apoio não serve de peso, e o dado que troca não pode pesar) · Inf 1 (tudo à vista; a lei da distância, na romana do banco) · F 3 (p1 1 em ${fmt(F.n)}) · nota 13; faixa 4 pela nota, entra como faixa 3 pelo tempo · T pensar ~${SALA.custo.pensar} min`);
console.log(fail ? '\nFALHOU' : '\nOK: Debaixo do Templo: uma só maneira de a viga ficar num pé só; o pilar da passagem é o último peso que falta; o furo no lugar da planta, longe do puzzle; ninguém fica preso.');
process.exit(fail ? 1 : 0);
