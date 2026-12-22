// Verifica «Sem Resposta» (capítulo 3, sala 3; os ecos como peça; DESIGN.md §195; rooms/c3semresposta.ts; PUZZLES.md Sala 47).
// Uso: node tools/verify_c3_semresposta.mjs
// O salão escuro do tabuleiro: 5 x 5 lajes de lingueta (o Peso afunda e a lingueta trava), três colunas, duas lajes velhas presas; nas pontas de
// algumas linhas, testemunhas (ecos mudos) que olham ao longo da linha e batem N vezes; elas só aparecem na luz dos braseiros de vigília dos cantos
// (as do meio de cada lado, com os dois braseiros daquele lado acesos). O JULGAMENTO é o Peso em J: a Casa abre se todas dizem a verdade (cada uma
// bate quantas lajes afundadas VÊ, da ponta até a primeira coluna). Este verificador LÊ a sala (o bloco SALA) e prova:
//   1. a luz: quem aparece com um braseiro, quem só com dois (o eco do Fogo num, o dado no outro), e que ninguém aparece sem fogo;
//   2. a lógica: UM tabuleiro só torna todas verdadeiras; cada testemunha que falta abre mais de um; a dedução se faz linha a linha, sem chutar;
//   3. a ideia: o hábito (contar a linha inteira, a coluna não tapa) não tem resposta; sem as do meio sobram centenas; as lajes velhas ensinam;
//   4. a sorte (L1) e o custo de testar com a recusa (L3);
//   5. o contrato do motor (o julgamento, a lingueta, o recomeçar, a luz) e a nota.
import { readFileSync } from 'node:fs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const ROOM = readFileSync(new URL('../src/scene/rooms/c3semresposta.ts', import.meta.url), 'utf8');
const KIT = readFileSync(new URL('../src/scene/rooms/c3kit.ts', import.meta.url), 'utf8');
const a0 = ROOM.indexOf('\nconst SALA = ') + 1;
const a1 = ROOM.indexOf('; // fim da SALA', a0);
const SALA = JSON.parse(ROOM.slice(a0 + 'const SALA = '.length, a1));
const { X0, X1, Z0, Z1 } = SALA.caixa;
const TB = SALA.tabuleiro;
const N = TB.n;
const P = TB.passo;
const key = (r, c) => r * N + c;
const cellX = (c) => (c - (N - 1) / 2) * P;
const cellZ = (r) => TB.zc - (r - (N - 1) / 2) * P;
const PIL = new Set(SALA.pilares.map(([r, c]) => key(r, c)));
const OLD = new Set(SALA.velhas.map(([r, c]) => key(r, c)));
const W = SALA.testemunhas;
const linha = (lado, i) => {
  const ks = [...Array(N).keys()];
  if (lado === 'esq') return ks.map((c) => key(i, c));
  if (lado === 'dir') return ks.reverse().map((c) => key(i, c));
  if (lado === 'frente') return ks.map((r) => key(r, i));
  return ks.reverse().map((r) => key(r, i));
};
const vista = (lado, i, habito = false) => {
  const out = [];
  for (const k of linha(lado, i)) {
    if (PIL.has(k)) {
      if (habito) continue;
      break;
    }
    out.push(k);
  }
  return out;
};
const assento = (lado, i) => {
  const d = TB.banco;
  if (lado === 'esq') return { x: cellX(0) - d, z: cellZ(i) };
  if (lado === 'dir') return { x: cellX(N - 1) + d, z: cellZ(i) };
  if (lado === 'frente') return { x: cellX(i), z: cellZ(0) + d };
  return { x: cellX(i), z: cellZ(N - 1) - d };
};
const nome = (w) => `${w.lado}${w.i}`;
const rc = (k) => `(${Math.floor(k / N)},${k % N})`;

// ══ 1. A LUZ ══
console.log('1. A luz: as testemunhas só aparecem na luz dos braseiros');
const L = SALA.luz;
const BR = SALA.braseiros;
const luz = (x, z, acesos) => acesos.reduce((s, b) => s + Math.max(0, 1 - Math.hypot(x - b.x, z - b.z) / L.raio), 0);
const meio = (N - 1) / 2;
let luzOk = true;
const tabela = [];
for (const w of W) {
  const a = assento(w.lado, w.i);
  const sos = BR.filter((b) => luz(a.x, a.z, [b]) >= L.limiar).map((b) => b.id);
  const pares = [];
  for (let i = 0; i < BR.length; i++) for (let j = i + 1; j < BR.length; j++) if (luz(a.x, a.z, [BR[i], BR[j]]) >= L.limiar) pares.push(BR[i].id + '+' + BR[j].id);
  const doMeio = w.i === meio;
  tabela.push(`${nome(w)}: ${sos.length ? `um braseiro (${sos.join(', ')})` : `só dois (${pares.filter((p) => !sos.some((s) => p.includes(s))).join(', ')})`}`);
  if (doMeio ? sos.length !== 0 || pares.length !== 1 : sos.length === 0) luzOk = false;
}
note(tabela.join(' · '));
check(luzOk, 'as testemunhas dos cantos aparecem com UM braseiro; as do meio de cada lado, só com os DOIS daquele lado juntos (um par só): o dado de Fogo num, o eco do Fogo no outro');
check(W.every((w) => w.i !== meio || BR.filter((b) => luz(assento(w.lado, w.i).x, assento(w.lado, w.i).z, [b]) > 0.16).length === 2), 'com um braseiro só (um dos dois do lado dela), a do meio fica no resto de luz (uma faísca ou outra: dá para ver que há alguém, não o gesto)');
check(W.filter((w) => w.i === meio).length === 4, `há uma testemunha no meio de cada lado (${W.filter((w) => w.i === meio).map(nome).join(', ')}): o dado e o eco acendem dois braseiros juntos quatro vezes`);
check(/const luzEm = \(x: number, z: number\) => SALA\.braseiros\.reduce\(\(s, b\) => s \+ vig\[b\.id\]\.k \* Math\.max\(0, 1 - Math\.hypot\(x - b\.x, z - b\.z\) \/ LUZ\.raio\), 0\);/.test(ROOM) && /smoothstep\(L, LUZ\.limiar - 0\.03, LUZ\.limiar \+ 0\.02\) \* 0\.84/.test(ROOM), 'a sala usa a mesma luz (a soma, vezes a chama de cada braseiro) e o mesmo limiar');
check(!/kit\.torch\([^)]*\)/.test(ROOM.replace(/kit\.torch\(X1 - 0\.05, GAL \+ 2\.0, 0\.6, -1, 0, 0\.7\);/, '')) && /lamps: 0/.test(ROOM), 'nenhuma tocha perto do tabuleiro (só uma, no canto da galeria) e a porta sem lâmpadas: no salão, a luz é a dos braseiros');
{
  // o que fica dentro da caixa, longe das paredes, sem bater em braseiro, J nem escada
  const pts = W.map((w) => ({ n: nome(w), ...assento(w.lado, w.i) }));
  const dentro = pts.every((p) => p.x > X0 + 0.6 && p.x < X1 - 0.6 && p.z > Z0 + 0.6 && p.z < SALA.galeria.escada.zPe - 0.6);
  const longeBr = pts.every((p) => BR.every((b) => Math.hypot(p.x - b.x, p.z - b.z) > 1.4));
  const longeJ = pts.every((p) => Math.hypot(p.x - SALA.J.x, p.z - SALA.J.z) > 1.2);
  check(dentro && longeBr && longeJ, 'os bancos cabem no salão, longe das paredes, da escada, dos braseiros (1,4 m) e de J (1,2 m)');
}

// ══ 2. A LÓGICA ══
console.log('\n2. A lógica: o tabuleiro que torna todas verdadeiras');
const LIVRES = [];
for (let k = 0; k < N * N; k++) if (!PIL.has(k) && !OLD.has(k)) LIVRES.push(k);
const ws = (lista, habito = false) => lista.map((w) => ({ v: vista(w.lado, w.i, habito), n: w.n }));
// todas as soluções (busca com poda: cada testemunha tem de poder fechar a conta)
const solucoes = (lista, lim = 1e7, habito = false, conta = (k, val) => val[k] === 1) => {
  const cons = ws(lista, habito);
  const val = new Int8Array(N * N).fill(-1);
  for (const p of PIL) val[p] = 0;
  for (const o of OLD) val[o] = 1;
  const out = [];
  const ok = () => {
    for (const c of cons) {
      let one = 0;
      let unk = 0;
      for (const k of c.v) {
        if (val[k] < 0) unk++;
        else if (conta(k, val)) one++;
      }
      if (one > c.n || one + unk < c.n) return false;
    }
    return true;
  };
  const rec = (j) => {
    if (out.length >= lim || !ok()) return;
    if (j === LIVRES.length) {
      out.push(LIVRES.filter((k) => val[k] === 1));
      return;
    }
    for (const v of [0, 1]) {
      val[LIVRES[j]] = v;
      rec(j + 1);
    }
    val[LIVRES[j]] = -1;
  };
  rec(0);
  return out;
};
const todas = solucoes(W);
const SOL = todas[0] ?? [];
check(todas.length === 1, `um tabuleiro só torna as ${W.length} testemunhas verdadeiras: travar ${SOL.map(rc).join(', ')} (${SOL.length} lajes; as velhas ${[...OLD].map(rc).join(' e ')} já estão)`);
check(/const verdade = \(\) => tests\.every\(\(w\) => vista\(w\.lado, w\.i\)\.filter\(\(k\) => OLD\.has\(k\) \|\| latched\[k\]\)\.length === w\.n\);/.test(ROOM), 'a Casa julga a mesma coisa: cada testemunha conta as afundadas (as velhas e as travadas) que VÊ');
{
  const nec = W.map((w, j) => ({ w, n: solucoes(W.filter((_, k) => k !== j), 50).length }));
  const todasNec = nec.every((x) => x.n >= 2);
  note(`sem cada uma: ${nec.map((x) => `${nome(x.w)} → ${x.n >= 50 ? '50+' : x.n}`).join(', ')}`);
  check(todasNec, 'cada testemunha é necessária: sem qualquer uma, mais de um tabuleiro serve');
}
{
  // o solucionador humano: só a conta de cada linha (as afundadas já bastam: o resto da vista solto; faltam todas as soltas: todas presas), repetida
  const cons = ws(W);
  const val = new Int8Array(N * N).fill(-1);
  for (const p of PIL) val[p] = 0;
  for (const o of OLD) val[o] = 1;
  let rodadas = 0;
  for (let mudou = true; mudou; ) {
    mudou = false;
    rodadas++;
    for (const c of cons) {
      const one = c.v.filter((k) => val[k] === 1).length;
      const unk = c.v.filter((k) => val[k] < 0);
      if (!unk.length) continue;
      if (one === c.n) unk.forEach((k) => (val[k] = 0));
      else if (one + unk.length === c.n) unk.forEach((k) => (val[k] = 1));
      else continue;
      mudou = true;
    }
  }
  const sobra = [...val].filter((x) => x < 0).length;
  check(sobra === 0 && LIVRES.every((k) => (val[k] === 1) === SOL.includes(k)), `a dedução fecha sem chutar, linha a linha (${rodadas - 1} voltas pelas testemunhas: cada conta que fecha solta ou prende o resto da vista dela, e isso fecha outra)`);
}

// ══ 3. A IDEIA ══
console.log('\n3. A ideia: a coluna tapa (VER), a luz mostra, as velhas ensinam');
{
  const hab = solucoes(W, 5, true);
  const linha0 = W.filter((w) => (w.lado === 'esq' || w.lado === 'dir') && w.i === 0);
  check(hab.length === 0, `o hábito (contar a linha inteira: a coluna não tapa): nenhum tabuleiro serve${linha0.length === 2 ? ` (as duas pontas da linha 0 batem ${linha0.map((w) => w.n).join(' e ')}: com a linha inteira, teriam de bater igual)` : ''}`);
  const soNovas = solucoes(W, 5, false, (k, val) => val[k] === 1 && !OLD.has(k));
  check(soNovas.length !== 1 || soNovas[0].join() !== SOL.join(), `contar só as travadas pelo jogador (as velhas não contam): ${soNovas.length} tabuleiro(s), nenhum o da Casa`);
  const soltas = solucoes(W, 5, false, (k, val) => val[k] === 0 && !PIL.has(k));
  check(soltas.length === 0 || soltas.every((s) => s.join() !== SOL.join()), `contar as lajes SOLTAS (o contrário): ${soltas.length} tabuleiro(s), nenhum o da Casa`);
}
{
  // as velhas ensinam: uma testemunha de UM braseiro olha uma linha em que as afundadas são só as velhas, e bate essa conta
  const ex = W.filter((w) => w.i !== meio && w.n > 0 && vista(w.lado, w.i).filter((k) => OLD.has(k)).length === w.n && vista(w.lado, w.i).every((k) => OLD.has(k) || !SOL.includes(k)));
  check(ex.length >= 1, `o exemplo: ${ex.map((w) => `${nome(w)} vê ${vista(w.lado, w.i).length} lajes, ${w.n} delas velhas, e bate ${w.n}`).join('; ')} (com um braseiro, já no começo, a conta dela é verdade)`);
  const oposto = { esq: 'dir', frente: 'fundo' };
  const pares = W.filter((a) => oposto[a.lado]).flatMap((a) => W.filter((b) => b.lado === oposto[a.lado] && b.i === a.i && b.n !== a.n && linha(a.lado, a.i).some((k) => PIL.has(k))).map((b) => [a, b]));
  check(pares.length >= 1, `o ensino do VER: ${pares.map(([a, b]) => `${nome(a)} bate ${a.n} e ${nome(b)} bate ${b.n}`).join('; ')} (as duas pontas da mesma linha, com uma coluna no meio, e as duas de UM braseiro): não veem o mesmo`);
}
const semMeio = solucoes(W.filter((w) => w.i !== meio));
check(semMeio.length >= 200, `quem não acende dois braseiros juntos (não lê as quatro do meio): ${semMeio.length} tabuleiros servem para o que ele leu`);
{
  const semUm = BR.map((b) => {
    // quem nunca acende o braseiro b (nem com o dado nem com o eco): perde as testemunhas que dependem dele
    const lidas = W.filter((w) => {
      const a = assento(w.lado, w.i);
      const outros = BR.filter((x) => x !== b);
      if (outros.some((x) => luz(a.x, a.z, [x]) >= L.limiar)) return true;
      for (let i = 0; i < outros.length; i++) for (let j = i + 1; j < outros.length; j++) if (luz(a.x, a.z, [outros[i], outros[j]]) >= L.limiar) return true;
      return false;
    });
    return `${b.id} → ${solucoes(lidas, 1e6).length}`;
  });
  note(`(quem nunca acende um dos braseiros: ${semUm.join(', ')} tabuleiros)`);
}

// ══ 4. A SORTE E O CUSTO ══
console.log('\n4. A sorte e o custo de testar');
// o custo (s): travar uma laje (andar até ela, pôr o dado, ver a lingueta, recolher) 7; ir a J e pôr o Peso 8; a recusa (o escuro e a mensagem) 6
const C_LAJE = 7;
const C_J = 8;
const C_REC = 6;
const T_PENSAR = 15 * 60;
const nL = LIVRES.length;
const p1 = 1 / 2 ** nL;
check(p1 <= 1 / 1000, `a Casa lê o tabuleiro inteiro: ${nL} lajes soltas, ${(2 ** nL).toLocaleString('pt-BR')} tabuleiros; um ao acaso é aceito 1 vez em ${(2 ** nL).toLocaleString('pt-BR')}`);
const tAcaso = (2 ** nL / 2) * ((nL / 2) * C_LAJE + C_J + C_REC);
// o melhor testador que não lê: por tamanho, do menor (a lingueta não solta: cada tabuleiro se monta do zero)
const binom = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - i + 1)) / i; return r; };
let antes = 0;
let tIdeal = 0;
for (let k = 0; k < SOL.length; k++) { antes += binom(nL, k); tIdeal += binom(nL, k) * (k * C_LAJE + C_J + C_REC); }
tIdeal += (binom(nL, SOL.length) / 2) * (SOL.length * C_LAJE + C_J + C_REC);
const h = (s) => (s > 3600 * 48 ? `~${Math.round(s / 86400).toLocaleString('pt-BR')} dias` : s > 5400 ? `~${(s / 3600).toFixed(1)} h` : `~${Math.round(s / 60)} min`);
note(`chutando: ${h(tAcaso)}; o testador ideal (todos os tabuleiros de 0, 1, 2... lajes, a lingueta não solta: cada um do zero): ${Math.round(antes + binom(nL, SOL.length) / 2).toLocaleString('pt-BR')} julgamentos, ${h(tIdeal)} (${(tIdeal / T_PENSAR).toFixed(0)} vezes o pensar, ~${T_PENSAR / 60} min)`);
check(tIdeal >= 5 * T_PENSAR, 'testar à força custa muito mais de 5 vezes o pensar');
{
  const c = SOL.length * C_LAJE + C_J + C_REC;
  const tMeio = (semMeio.length / 2) * c;
  note(`quem pensou pela metade (sabe a regra e a coluna, mas não lê as quatro do meio): ${semMeio.length} tabuleiros para chutar, ~${Math.round(semMeio.length / 2)} montagens, ${h(tMeio)} (${(tMeio / T_PENSAR).toFixed(1)} vezes o pensar)`);
  check(tMeio >= 5 * T_PENSAR, 'pensar pela metade (sem acender dois braseiros juntos) também custa mais de 5 vezes o pensar');
}
note('quem lê tudo mas conta a linha inteira (o hábito) fica sem resposta: não há o que chutar (seção 3)');

// ══ 5. O CONTRATO E A RÉGUA ══
console.log('\n5. O contrato do motor e a régua');
check(/eco: true,/.test(ROOM), 'a sala ecoa (`eco: true`)');
check(/if \(down && !old && !latched\[k\]\) \{\s*latched\[k\] = true;\s*ctx\.sfx\('latchShut'\);/.test(ROOM) && /load: \(\) => old \|\| latched\[k\],/.test(ROOM), 'a lingueta: a laje afundada pelo dado de Peso trava e fica (a placa continua afundada sem ninguém em cima); as velhas, sempre');
check(/if \(!solved && !judged && J\.down && ctx\.die\.state === 'rest' && ctx\.die\.face === 2\) \{\s*judged = true;\s*if \(verdade\(\)\) \{\s*solved = true;\s*ctx\.sfx\('door'\);\s*\} else ctx\.recusa\(\);/.test(ROOM), 'o julgamento: o Peso parado em J; todas verdadeiras, a porta abre; senão, a recusa (o escuro; nunca diz qual testemunha não bateu)');
check(/const poeInicio = \(\) => \{\s*latched\.fill\(false\);\s*for \(const p of lajes\) p\.reset\(\);\s*J\.reset\(\);\s*for \(const v of Object\.values\(vig\)\) v\.reset\(\);/.test(ROOM) && /recomecar\(\) \{\s*poeInicio\(\);/.test(ROOM) && /reset\(\) \{\s*poeInicio\(\);\s*ctx\.eco\.clear\(\);/.test(ROOM), 'recomecar() solta as linguetas (as velhas ficam), apaga os braseiros e sobe as placas; a recusa leva o eco (motor)');
check(/\(ctx\.die\.state === 'rest' && ctx\.die\.face === 3 && inBowl\(ctx\.die\.pos\)\) \|\| \(ctx\.eco\.here && ctx\.eco\.face === 3 && inBowl\(ctx\.eco\.pos\)\)/.test(KIT), 'a vigília (c3kit): o braseiro arde com o dado de Fogo na cesta ou com o eco dele');
check((ROOM.match(/words: \['ver'\]/g) ?? []).length === 1 && /SALA\.testemunhas\.forEach/.test(ROOM), 'VER talhado na frente de cada banco de testemunha (o achado da palavra: as testemunhas mostram o que é)');
note('Ficha: faixa 3 · I 3 (caem «a sala está vazia»: as testemunhas só aparecem na luz, e as do meio pedem dois fogos, o dado e o eco; e «a testemunha conta a linha»: ela conta o que VÊ, até a coluna) · O 2 ((a) as paredes copiadas não dão a resposta: é preciso a regra da vista e as do meio; (b) os ecos não parecem peça, parecem cenário; (c) nada escrito diz o que contar; (d) a pergunta é «qual tabuleiro?», mas a regra se descobre) · M 2 (o eco do Fogo e o dado juntos mostram o que um só não mostra) · Inf 2 (atrás de um estado: o escuro; e de um ponto de vista: a linha que cada uma olha) · F 3 · nota 12 → faixa 3');
console.log(fail ? '\nFALHOU' : '\nOK: Sem Resposta: um tabuleiro só torna as testemunhas verdadeiras; contar a linha inteira não tem resposta; as do meio só aparecem com dois fogos (o dado e o eco); chutar custa dias.');
process.exit(fail ? 1 : 0);
