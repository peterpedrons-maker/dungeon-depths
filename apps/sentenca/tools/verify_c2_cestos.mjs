// Verifica a família dos CESTOS FECHADOS do fim do capítulo 2 (docs/cap2/puzzles.md): «A Balança que Fala» (s15, nível 8), «O Ensaio» (s17,
// nível 9) e «A Balança Grande» (s18, nível 10, o altar do Eco). Uso: node tools/verify_c2_cestos.mjs
// A regra (a mesma nas três, a fileira regra → torção → reprise):
//   · uma balança grande: no prato da esquerda (rótulo talhado CRIME), um cesto grande FECHADO, o próprio CRIME, com uma frase talhada nele
//     que diz quanto ele pesa («CRIME IGUAL n GRANDE/PEQUENO CONFIRMADO»; na s18 ela é LISA: só o giz a lê). O prato da direita (PENA), vazio.
//     (O crime fechado é a correção da 1ª versão, que tinha pedras à vista no CRIME: o tamanho delas entregava a resposta a quem não lê.)
//   · sobre o prato da PENA, cestos de ferro FECHADOS, todos iguais por fora, cada um com o número talhado (o NOME, como nos braseiros do
//     Tribunal), pendurados em cordas. O peso de dentro não se vê: só as frases dizem.
//   · a porta: «ACENDER DOIS» (duas ignições: duas cordas; os soquetes contam, como no Fio de Fogo) e «PENA IGUAL CRIME CONFIRMADO».
//   · o travessão fica TRAVADO até o dado de Peso descansar num dos pratos: é ele que manda a Casa pesar. Certo: o travessão assenta no meio, o
//     IGUAL do fiel acende, a porta abre (na s18: a pedra do altar racha). Errado: o travessão PENDE para o lado mais pesado, MAIS e MENOS acendem
//     nos pratos (a palavra da s2), e só então o escuro; os cestos sobem de volta e as cordas esfriam.
//   · as frases: «a IGUAL n PEQUENO» / «a IGUAL GRANDE» (o peso de a), «a IGUAL b» (pesam o mesmo), «a IGUAL b E PEQUENO» (a pesa um pequeno a mais
//     que b), «a E b IGUAL c» (a e b juntos pesam como c). Número ANTES da coisa = quantidade; número sozinho = o nome de um cesto (s12, s14).
// O que o verificador exige (unicidade ESTRITA): para TODO vetor de pesos compatível com as frases (pesos de 1 a 9, sem supor teto), a única
// combinação que nivela é a resposta; e tirar qualquer frase (ou a lei) deixa algum vetor compatível com outra resposta. E mede o atalho de quem
// não lê: usar o MAIS/MENOS de cada erro como uma balança e ir pesando (o melhor jeito possível, calculado), supondo cestos de 1 a 3.
const NOMES = ['UM', 'DOIS', 'TRÊS', 'QUATRO', 'CINCO'];
const k = (a, n) => ({ t: 'k', a, n });
const eq = (a, b) => ({ t: 'eq', a, b });
const plus = (a, b) => ({ t: 'plus', a, b });
const sum = (a, b, c) => ({ t: 'sum', a, b, c });
const CRIME = 9; // índice do CRIME nos vetores de pesos (depois dos cestos)
const SALAS = [
  {
    sala: 's15 · A Balança que Fala (nível 8): só confirmadas; uma delas lisa (o giz LÊ)',
    n: 4, K: 2, crime: 4,
    pesos: [2, 3, 1, 1],
    conf: [
      { c: k(CRIME, 4), txt: 'CRIME IGUAL DOIS GRANDE' },
      { c: k(1, 3), txt: 'DOIS IGUAL TRÊS PEQUENO', lisa: true },
      { c: plus(0, 3), txt: 'UM IGUAL QUATRO E PEQUENO' },
      { c: sum(0, 2, 1), txt: 'UM E TRÊS IGUAL DOIS' },
    ],
    boatos: [],
    lei: null,
    resposta: { cestos: ['TRÊS', 'QUATRO'], lado: 'PENA' },
  },
  {
    sala: 's17 · O Ensaio (nível 9): confirmadas, boatos e a lei «UM BOATO IGUAL VERDADE» (a da Lei Pequena)',
    n: 4, K: 2, crime: 5,
    pesos: [2, 3, 1, 3],
    conf: [
      { c: k(CRIME, 5), txt: 'CRIME IGUAL CINCO PEQUENO' },
      { c: sum(0, 2, 1), txt: 'UM E TRÊS IGUAL DOIS' },
      { c: k(1, 3), txt: 'DOIS IGUAL TRÊS PEQUENO' },
    ],
    boatos: [
      { c: plus(3, 0), txt: 'QUATRO IGUAL UM E PEQUENO' },
      { c: k(0, 1), txt: 'UM IGUAL PEQUENO' },
      { c: k(2, 2), txt: 'TRÊS IGUAL GRANDE' },
    ],
    lei: 1,
    resposta: { cestos: ['UM', 'TRÊS'], lado: 'PENA' },
  },
  {
    sala: 's18 · A Balança Grande (nível 10): cinco cestos, confirmadas (uma lisa), quatro boatos e a lei «DOIS BOATO IGUAL VERDADE»',
    n: 5, K: 2, crime: 8,
    pesos: [3, 1, 2, 3, 2],
    conf: [
      { c: k(CRIME, 8), txt: 'CRIME IGUAL QUATRO GRANDE', lisa: true },
      { c: sum(1, 4, 0), txt: 'DOIS E CINCO IGUAL UM' },
      { c: plus(0, 4), txt: 'UM IGUAL CINCO E PEQUENO' },
      { c: eq(2, 4), txt: 'TRÊS IGUAL CINCO' },
    ],
    boatos: [
      { c: plus(4, 1), txt: 'CINCO IGUAL DOIS E PEQUENO' },
      { c: sum(1, 4, 3), txt: 'DOIS E CINCO IGUAL QUATRO' },
      { c: plus(4, 3), txt: 'CINCO IGUAL QUATRO E PEQUENO' },
      { c: eq(1, 3), txt: 'DOIS IGUAL QUATRO' },
    ],
    lei: 2,
    resposta: { cestos: ['UM', 'QUATRO'], lado: 'PENA' },
  },
];
const DADO = 2;
const holds = (c, w) => (c.t === 'k' ? w[c.a] === c.n : c.t === 'eq' ? w[c.a] === w[c.b] : c.t === 'plus' ? w[c.a] === w[c.b] + 1 : w[c.a] + w[c.b] === w[c.c]);
let fail = false;
const check = (c, m) => {
  console.log(`  ${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
for (const S of SALAS) {
  console.log(S.sala);
  const N = S.n;
  // um vetor = os pesos dos cestos e, no índice CRIME, o do crime (um objeto esparso: v[CRIME])
  const vetores = (dom, domC) => {
    const out = [];
    const rec = (v) => {
      if (v.length === N) {
        for (const c of domC) {
          const w = [...v];
          w[CRIME] = c;
          out.push(w);
        }
        return;
      }
      dom.forEach((d) => rec([...v, d]));
    };
    rec([]);
    return out;
  };
  const V9 = vetores([1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
  const real = [...S.pesos];
  real[CRIME] = S.crime;
  const pares = [];
  for (let m = 0; m < 1 << N; m++) {
    let c = 0;
    for (let i = 0; i < N; i++) c += (m >> i) & 1;
    if (c === S.K) pares.push(m);
  }
  const tentativas = pares.flatMap((m) => ['PENA', 'CRIME'].map((lado) => ({ m, lado })));
  const pesa = (w, t) => {
    let pena = 0;
    for (let i = 0; i < N; i++) if ((t.m >> i) & 1) pena += w[i];
    const crime = w[CRIME] + (t.lado === 'CRIME' ? DADO : 0);
    pena += t.lado === 'PENA' ? DADO : 0;
    return pena === crime ? '=' : pena > crime ? 'PENA desce' : 'PENA sobe';
  };
  const respostas = (w) => tentativas.filter((t) => pesa(w, t) === '=').map((t) => `${t.m}:${t.lado}`);
  const C = S.conf.map((x) => x.c);
  const B = S.boatos.map((x) => x.c);
  const compat = (Cs, Bs, lei) => V9.filter((v) => Cs.every((c) => holds(c, v)) && (lei == null || Bs.filter((b) => holds(b, v)).length === lei));
  const estrita = (V) => {
    const s = new Set(V.map((v) => respostas(v).join('|')));
    return s.size === 1 && [...s][0] && !String([...s][0]).includes('|') ? [...s][0] : null;
  };
  const fmt = (r) => {
    if (!r) return 'nenhuma decisão segura';
    const [m, lado] = r.split(':');
    return `queimar ${NOMES.slice(0, N).filter((_, i) => (+m >> i) & 1).join(' e ')}, o dado no prato da ${lado}`;
  };
  const V = compat(C, B, S.lei);
  const r = estrita(V);
  const alvo = S.resposta.cestos.reduce((s, n) => s | (1 << NOMES.indexOf(n)), 0) + ':' + S.resposta.lado;
  check(r === alvo && respostas(real).join() === alvo, `uma resposta só entre ${tentativas.length}, para todo peso compatível com as frases: ${fmt(r)}`);
  check(V.length === 1 && V[0].join() === real.join(), `as frases determinam os pesos: ${NOMES.slice(0, N).map((n, i) => `${n} ${S.pesos[i]}`).join(', ')} e o CRIME ${S.crime}`);
  const tv = B.map((b) => holds(b, real));
  if (S.lei != null) check(tv.filter(Boolean).length === S.lei, `na resposta, ${S.lei} boato(s) verdadeiro(s): ${tv.map((x) => (x ? 'V' : 'F')).join(' ')}`);
  S.conf.forEach((x, i) => {
    const sem = estrita(compat(C.filter((_, j) => j !== i), B, S.lei));
    check(sem !== alvo, `sem a confirmada «${x.txt}»${x.lisa ? ' (a LISA: sem esfregar o giz)' : ''}: ${fmt(sem)} (era necessária)`);
  });
  S.boatos.forEach((x, i) => {
    const sem = estrita(compat(C, B.filter((_, j) => j !== i), tv[i] ? S.lei - 1 : S.lei));
    check(sem !== alvo, `sem o boato «${x.txt}»: ${fmt(sem)} (era necessário)`);
  });
  if (S.lei != null) {
    check(estrita(compat(C, B, null)) !== alvo, 'sem a lei: nenhuma decisão segura');
    const h0 = estrita(compat(C, B, 0));
    const hT = estrita(compat(C, B, B.length));
    check(h0 !== alvo && hT !== alvo, `os hábitos «boato é mentira» (${fmt(h0)}) e «boato é verdade» (${fmt(hT)}) não levam à resposta`);
  }
  // a armadilha antiga: o número é o peso (o cesto TRÊS pesaria 3)
  const wn = NOMES.slice(0, N).map((_, i) => i + 1);
  wn[CRIME] = S.crime;
  const arm = respostas(wn);
  check(arm.length > 0 && !arm.includes(alvo), `lendo o número como peso: ${arm.map(fmt).join(' ou ')}; com os pesos de verdade: ${arm.map((a) => pesa(real, { m: +a.split(':')[0], lado: a.split(':')[1] })).join(' / ')} (o erro mostra o lado)`);
  // a outra armadilha de gramática: ler «a IGUAL n PEQUENO» (quantidade) como «a IGUAL n E PEQUENO» (o cesto n e mais um)
  const errGram = S.conf.filter((x) => x.c.t === 'k' && x.c.a !== CRIME && x.c.n <= N && x.c.n - 1 !== x.c.a);
  for (const x of errGram) {
    const troca = (c) => (c === x.c ? plus(x.c.a, x.c.n - 1) : c);
    const rr = estrita(compat(C.map(troca), B, S.lei));
    const nn = compat(C.map(troca), B, S.lei).length;
    check(rr !== alvo, `lendo «${x.txt}» como «o cesto ${NOMES[x.c.n - 1]} e mais um pequeno»: ${nn ? fmt(rr) : 'contradição (nenhum peso fecha)'}: a armadilha se denuncia`);
  }
  // ── o atalho de quem não lê: pesar com os erros (o MAIS/MENOS de cada julgamento) ──
  // o melhor jogador possível que não leu nada e supõe cestos de 1 a 3; e o que só leu as confirmadas (sem a lisa).
  // a política: tentar sempre a combinação que mais hipóteses ainda aceitam e, a cada erro, cortar as hipóteses pelo lado que pendeu (ou só pelo
  // «não foi», se a Casa não mostrasse o lado). Mede-se no peso de verdade desta sala e na média de 300 salas sorteadas do mesmo tamanho.
  const atalho = (H0, mostraLado) => {
    const H = H0.filter((h) => respostas(h).length > 0);
    const joga = (verdade) => {
      let h = H;
      const feitas = new Set();
      for (let n = 1; n <= tentativas.length; n++) {
        let melhor = null;
        let mc = -1;
        for (const t of tentativas) {
          const kk = `${t.m}:${t.lado}`;
          if (feitas.has(kk)) continue;
          const c = h.filter((x) => pesa(x, t) === '=').length;
          if (c > mc) [mc, melhor] = [c, t];
        }
        const o = pesa(verdade, melhor);
        if (o === '=') return n;
        feitas.add(`${melhor.m}:${melhor.lado}`);
        h = h.filter((x) => (mostraLado ? pesa(x, melhor) === o : pesa(x, melhor) !== '='));
      }
      return tentativas.length;
    };
    let tot = 0;
    let cnt = 0;
    for (let i = 0; i < H.length; i += Math.max(1, Math.floor(H.length / 300))) (tot += joga(H[i]), cnt++);
    return { aqui: joga(real), media: tot / cnt };
  };
  const prior = vetores([1, 2, 3], [2, 3, 4, 5, 6, 7, 8, 9, 10]);
  const cego = atalho(prior, true);
  const cegoSemLado = atalho(prior, false);
  const soConf = atalho(prior.filter((v) => S.conf.filter((x) => !x.lisa).every((x) => holds(x.c, v))), true);
  const seg = 2 * 4 + 3 + 10; // duas cordas (~4 s cada), o dado (~3 s), o escuro e os cestos subindo (~10 s)
  console.log(`    chutar ao acaso: ${tentativas.length} combinações, ~${((tentativas.length + 1) / 2).toFixed(1)} tentativas de ~${seg} s (~${Math.round(((tentativas.length + 1) / 2) * seg / 60)} min)`);
  console.log(`    pesar com os erros, sem ler nada (cestos de 1 a 3, o crime de 2 a 10): ${cego.aqui} tentativas nesta sala (~${Math.round((cego.aqui * seg) / 60)} min); ${cego.media.toFixed(1)} na média`);
  console.log(`    ...se a Casa não mostrasse o lado no erro: ${cegoSemLado.aqui} nesta sala; ${cegoSemLado.media.toFixed(1)} na média`);
  console.log(`    pesar depois de ler as confirmadas, sem esfregar a lisa: ${soConf.aqui} nesta sala; quem lê tudo: 1`);
  S.atalho = cego.aqui;
}
check(SALAS[0].atalho <= SALAS[1].atalho && SALAS[1].atalho <= SALAS[2].atalho && SALAS[2].atalho >= 6, 'o atalho de pesar às cegas fica mais caro de sala em sala e, na s18, custa 6 julgamentos ou mais');
console.log(fail ? '\nFALHOU' : '\nOK: os cestos fechados têm uma resposta só em cada sala, todas as frases e a lei são necessárias, e o número-como-peso falha à vista.');
process.exit(fail ? 1 : 0);
