// A BALANÇA QUE FALA (s15 do capítulo 2, na tela «A Balança dos Cestos»; refeita pela régua nova em 06/12: DESIGN.md §166, docs/DIFICULDADE.md
// §16, PUZZLES.md Sala 40). LÊ a sala: o bloco `SALA` de src/scene/rooms/c2cestos.ts (as cordas cruzadas, o que pende em cada ponta, os pesos, as
// frases, a resposta e a geometria), interpreta os glifos pela gramática do capítulo e prova:
//   (1) os pesos saem das frases E das rodas (a altura de cada coisa: o mais pesado embaixo, o leve recolhido na boca, IGUAL no meio), e uma
//       resposta só entre as tentativas que a Casa julga (o que fica em cada prato, corda a corda, e o prato do dado);
//   (2) toda frase é necessária, e as alturas também (a do nível, IGUAL, e a da ordem);
//   (3) as armadilhas: só as frases (as alturas não dizem nada), a roda ao contrário, o nível sem sentido, o número como peso, o número antes da coisa
//       lido como nome, o nome lido como número numa frase, o dado que não pesaria, o leve que cairia sozinho, só os cestos (as pedras não contam);
//   (4) a sorte (L1, «toda outra sala»): p1 ≤ 1/1000; o melhor testador possível (vê as alturas e as pedras, não lê) gasta 5 vezes o pensar; e quem
//       pensa pela metade (o elo mais fraco);
//   (5) o que cada erro ensina (L2) e o que volta (L3), no código da sala;
//   (6) a geometria: os arcos aninhados, as bocas, as coisas dentro dos pratos e longe do estribo e do CRIME, as alturas, o alcance do Fogo (a corda
//       à vista se alcança; a recolhida não tem corda à vista, nem de cima da borda), o que se lê de onde;
//   (7) a planta e o segredo da gema `esc` (a laje em contrapeso até a borda alta), que a sala carrega sem mudar.
// (A s17 e a s18 têm os verificadores delas: tools/verify_c2_ensaio.mjs e tools/verify_c2_balanca_grande.mjs. A s15 antiga, «ACENDER DOIS» e a
// lisa, saiu: 12 tentativas, 1 em 12; DIFICULDADE.md §11.)
// Uso: node tools/verify_c2_cestos.mjs (termina com OK ou FALHOU)
import { readFileSync } from 'node:fs';

let fail = false;
const check = (c, m) => {
  console.log(`  ${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const src = readFileSync(new URL('../src/scene/rooms/c2cestos.ts', import.meta.url), 'utf8');
const a0 = src.indexOf('const SALA = ');
const SALA = JSON.parse(src.slice(a0 + 'const SALA = '.length, src.indexOf('; // fim da SALA', a0)));
const code = src.replace(/\/\/.*$/gm, '');
const movelSrc = readFileSync(new URL('../src/scene/pesoMovel.ts', import.meta.url), 'utf8');

// ══ A FICHA (da sala) ══
const NOMEW = { n1: 'UM', n2: 'DOIS', n3: 'TRÊS', n4: 'QUATRO', n5: 'CINCO', crime: 'CRIME', pena: 'PENA', igual: 'IGUAL', e: 'E', pequeno: 'PEQUENO', grande: 'GRANDE', conf: 'CONFIRMADO' };
const txt = (ws) => ws.map((w) => NOMEW[w] ?? w).join(' ');
const UNK = ['n1', 'n2', 'n3', 'n4', 'n5', 'crime']; // as incógnitas, nesta ordem
const IX = Object.fromEntries(UNK.map((n, i) => [n, i]));
const real = UNK.map((n) => (n === 'crime' ? SALA.crime.peso : SALA.pesos[n]));
const DADO = SALA.dado;
const PEDRA = Object.fromEntries(Object.entries(SALA.pedras).map(([k, v]) => [k, v.peso]));
const CORDAS = SALA.cordas; // (0 = a de dentro)
const K = CORDAS.length;
const FRASES = [{ w: SALA.crime.frase.flat(), onde: 'a laje do CRIME' }, ...SALA.frases.map((f, i) => ({ w: f.w, onde: `a ${i + 1}ª linha da moldura` }))];
const SEG = 50; // uma tentativa inteira: até sete cordas (~4 s cada, com a mira e a volta pelos dois pratos), o dado posto, a leitura e o escuro da recusa
const PENSAR = 20; // minutos de pensar de um jogador bom que fez tudo antes e não conhece a solução (estimativa do enigmista)

// ══ A GRAMÁTICA (a da s17 e da s18): uma frase → uma igualdade linear entre pesos ══
const NUMS = { n1: 1, n2: 2, n3: 3, n4: 4, n5: 5 };
const SIZE = { pequeno: 1, grande: 2 };
function frase(ws, leitura = 'certa') {
  const w = ws.filter((x) => x !== 'conf');
  const i = w.indexOf('igual');
  if (i < 0 || w.indexOf('igual', i + 1) >= 0) throw new Error(`frase sem um IGUAL só: ${txt(ws)}`);
  const coef = UNK.map(() => 0);
  let k = 0;
  const lado = (tk, s) => {
    const partes = [[]];
    for (const t of tk) t === 'e' ? partes.push([]) : partes[partes.length - 1].push(t);
    for (const p of partes) {
      if (p.length === 1 && p[0] in IX) {
        if (leitura === 'numero' && p[0] in NUMS) k += s * NUMS[p[0]];
        else coef[IX[p[0]]] += s;
      } else if (p.length === 1 && p[0] in SIZE) k += s * SIZE[p[0]];
      else if (p.length === 2 && p[0] in NUMS && p[1] in SIZE) {
        if (leitura === 'nome') (coef[IX[p[0]]] += s), (k += s * SIZE[p[1]]);
        else k += s * NUMS[p[0]] * SIZE[p[1]];
      } else throw new Error(`parte que a gramática não lê: «${txt(p)}» em «${txt(ws)}»`);
    }
  };
  lado(w.slice(0, i), 1);
  lado(w.slice(i + 1), -1);
  return { coef, k, ws };
}
const holds = (f, v) => f.k + f.coef.reduce((a, c, j) => a + c * v[j], 0) === 0;

// ══ AS CORDAS: a regra da roda e as tentativas ══
const peso = (nome, v) => (nome in PEDRA ? PEDRA[nome] : v[IX[nome]]);
// a posição de cada corda: +1 a ponta do P desce (o C sobe e fica recolhido), -1 o contrário, 0 IGUAL (as duas no meio)
const posDe = (v) => CORDAS.map((c) => Math.sign(peso(c.P, v) - peso(c.C, v)));
const POS = posDe(real);
// o que cada corda pode deixar nos pratos: nada; só a ponta que está embaixo (a recolhida não tem corda à vista); as duas (cortada a de baixo, a de
// cima desce até o nó e fica à vista). IGUAL: qualquer uma das duas sozinha, ou as duas
const OPT = POS.map((p) => (p > 0 ? ['', 'P', 'PC'] : p < 0 ? ['', 'C', 'CP'] : ['', 'C', 'P', 'CP']));
const TENT = [];
{
  const rec = (k, acc) => {
    if (k === K) {
      for (const d of ['C', 'P']) TENT.push({ s: acc, d });
      return;
    }
    OPT[k].forEach((_, i) => rec(k + 1, [...acc, i]));
  };
  rec(0, []);
}
const key = (t) => `${t.s.join('')}${t.d}`;
// a diferença PENA − CRIME de cada opção de cada corda, com os pesos `v`
const difs = (v, opt = OPT) => CORDAS.map((c, k) => opt[k].map((o) => [...o].reduce((a, l) => a + (l === 'P' ? peso(c.P, v) : -peso(c.C, v)), 0)));
const aceitas = (v, { opt = OPT, tent = TENT, dado = DADO } = {}) => {
  const df = difs(v, opt);
  return tent.filter((t) => t.s.reduce((a, i, k) => a + df[k][i], 0) + (t.d === 'P' ? dado : -dado) - v[IX.crime] === 0).map(key);
};
const fmtT = (kk) => {
  const t = TENT.find((x) => key(x) === kk);
  const p = t.s.map((i, k) => {
    const o = OPT[k][i];
    if (!o) return null;
    return [...o].map((l) => `${NOMEW[CORDAS[k][l]]} (${k + 1}ª corda) no prato ${l === 'C' ? 'do CRIME' : 'da PENA'}`).join(' e ');
  });
  return `${p.filter(Boolean).join('; ')}; o dado no prato ${t.d === 'C' ? 'do CRIME' : 'da PENA'}`;
};
const ALVO = (() => {
  const s = SALA.solucao.cordas.map((o, k) => {
    const want = o === '-' ? '' : o;
    const i = OPT[k].findIndex((x) => [...x].sort().join('') === [...want].sort().join(''));
    if (i < 0) throw new Error(`a solução da sala pede «${o}» na ${k + 1}ª corda, que a roda não deixa`);
    return i;
  });
  return key({ s, d: SALA.solucao.lado });
})();

// ══ OS PESOS ══
const DOM = 13; // os cestos de 0 a 12
const DOMC = 25; // o crime de 0 a 24
const FR = FRASES.map((f) => frase(f.w));
// todos os vetores de pesos que cumprem as frases `fs` e o filtro `extra`; uma frase com CRIME dá o crime
const compat = (fs, extra) => {
  const out = [];
  const v = [0, 0, 0, 0, 0, 0];
  const cs = fs.find((f) => f.coef[IX.crime] !== 0);
  for (let a = 0; a < DOM; a++)
    for (let b = 0; b < DOM; b++)
      for (let c = 0; c < DOM; c++)
        for (let d = 0; d < DOM; d++)
          for (let e = 0; e < DOM; e++) {
            v[0] = a;
            v[1] = b;
            v[2] = c;
            v[3] = d;
            v[4] = e;
            const tryC = (x) => {
              v[5] = x;
              if (fs.every((f) => holds(f, v)) && (!extra || extra(v))) out.push([...v]);
            };
            if (cs) {
              const rest = cs.k + cs.coef.slice(0, 5).reduce((s, cc, j) => s + cc * v[j], 0);
              const x = -rest / cs.coef[IX.crime];
              if (Number.isInteger(x) && x >= 0 && x < DOMC) tryC(x);
            } else for (let x = 0; x < DOMC; x++) tryC(x);
          }
  return out;
};
const ord = (v) => posDe(v).every((x, k) => x === POS[k]);
const garante = (Vs, o) => {
  if (!Vs.length) return null;
  let g = null;
  for (const v of Vs) {
    const s = new Set(aceitas(v, o));
    g = g ? new Set([...g].filter((x) => s.has(x))) : s;
    if (!g.size) return [];
  }
  return [...g];
};
const fmtG = (g) => (g === null ? 'contradição (nenhum peso fecha)' : g.length ? (g.length > 2 ? `${g.length} tentativas igualmente garantidas (a leitura não decide)` : g.map(fmtT).join(' / ')) : 'nenhuma resposta garantida');

console.log('A Balança que Fala (s15, a sala no jogo: rooms/c2cestos.ts)');
console.log(`  a porta: «${txt(SALA.porta.frase)}» (só o estado final)`);
console.log(`  as frases: ${FRASES.map((f) => `«${txt(f.w)}» (${f.onde})`).join(' · ')}`);
console.log(`  as cordas (da de dentro para a de fora): ${CORDAS.map((c, k) => `${k + 1}ª ${NOMEW[c.C]} | ${NOMEW[c.P]} (${POS[k] > 0 ? `${NOMEW[c.P]} embaixo, ${NOMEW[c.C]} recolhido` : POS[k] < 0 ? `${NOMEW[c.C]} embaixo, ${NOMEW[c.P]} recolhido` : 'IGUAL, os dois no meio'})`).join(' · ')}`);

// (1) os pesos e uma resposta só
console.log('  (1) os pesos e uma resposta só:');
const Vt = compat(FR, ord);
check(Vt.length === 1 && Vt[0].join() === real.join(), `as frases e as rodas determinam os pesos: ${UNK.map((n, j) => `${NOMEW[n]} ${real[j]}`).join(', ')} (GRANDE 2, PEQUENO 1, o dado ${DADO})`);
{
  // sem teto: as igualdades (as frases e as cordas IGUAIS com uma pedra ou um cesto) têm posto 6 (os pesos não dependem de um peso máximo)
  const rows = FR.map((f) => [...f.coef, f.k]);
  CORDAS.forEach((c, k) => {
    if (POS[k] !== 0) return;
    const r = [0, 0, 0, 0, 0, 0, 0];
    for (const [l, s] of [['C', 1], ['P', -1]]) {
      const n = c[l];
      if (n in PEDRA) r[6] += s * PEDRA[n];
      else r[IX[n]] += s;
    }
    rows.push(r);
  });
  const M = rows.map((r) => r.map((x) => x));
  let rank = 0;
  for (let col = 0; col < 6 && rank < M.length; col++) {
    let piv = M.findIndex((r, i) => i >= rank && Math.abs(r[col]) > 1e-9);
    if (piv < 0) continue;
    [M[rank], M[piv]] = [M[piv], M[rank]];
    for (let i = 0; i < M.length; i++) {
      if (i === rank) continue;
      const f = M[i][col] / M[rank][col];
      for (let j = 0; j < 7; j++) M[i][j] -= f * M[rank][j];
    }
    rank++;
  }
  check(rank === 6, `sem teto de peso: as quatro frases e as cordas IGUAIS dão ${rank} igualdades independentes para as 6 incógnitas (a unicidade não depende de «um cesto pesa no máximo 9»)`);
}
const acc = aceitas(real);
check(acc.length === 1 && acc[0] === ALVO, `uma resposta só entre as ${TENT.length} tentativas (${OPT.map((o) => o.length).join(' × ')} × 2 pratos para o dado): ${fmtT(ALVO)}`);
{
  const t = TENT.find((x) => key(x) === ALVO);
  let C = real[IX.crime] + (t.d === 'C' ? DADO : 0);
  let Pp = t.d === 'P' ? DADO : 0;
  t.s.forEach((i, k) => {
    for (const l of OPT[k][i]) l === 'C' ? (C += peso(CORDAS[k].C, real)) : (Pp += peso(CORDAS[k].P, real));
  });
  console.log(`    CRIME ${C}, PENA ${Pp}`);
  check(C === Pp, 'na resposta a balança assenta');
  const ambos = t.s.map((i, k) => OPT[k][i].length === 2 && POS[k] !== 0);
  const so1 = t.s.map((i, k) => OPT[k][i].length === 1 && POS[k] !== 0);
  check(ambos.some(Boolean), `a resposta pede o leve de uma corda (recolhido na boca): ${CORDAS.map((c, k) => (ambos[k] ? `o ${NOMEW[POS[k] > 0 ? c.C : c.P]} da ${k + 1}ª só cai depois que o ${NOMEW[POS[k] > 0 ? c.P : c.C]} cai no OUTRO prato` : null)).filter(Boolean).join('; ')}`);
  check(so1.some(Boolean), `e pede deixar o leve de outra pendurado (só o de baixo cai): ${CORDAS.map((c, k) => (so1[k] ? `${k + 1}ª (${NOMEW[POS[k] > 0 ? c.P : c.C]})` : null)).filter(Boolean).join(', ')}`);
  const so0 = t.s.map((i, k) => OPT[k][i].length === 1 && POS[k] === 0);
  check(t.s.every((i, k) => POS[k] !== 0 || OPT[k][i].length === 1), `nas cordas IGUAIS a resposta corta uma ponta só (nada e as duas pesariam o mesmo: duas tentativas iguais) ${so0.some(Boolean) ? '' : '(nenhuma corda igual)'}`);
}

// (2) toda frase é necessária, e as alturas também
console.log('  (2) as pistas necessárias:');
FRASES.forEach((f, i) => {
  const g = garante(compat(FR.filter((_, j) => j !== i), ord));
  check(!(g && g.length), `sem «${txt(f.w)}» (${f.onde}): ${fmtG(g)}`);
});
{
  const g = garante(compat(FR));
  check(!(g && g.length), `sem as alturas (só as frases; a roda não diria nada): ${fmtG(g)}`);
  const semNivel = (v) => posDe(v).every((x, k) => POS[k] === 0 || x === POS[k]);
  const g2 = garante(compat(FR, semNivel));
  check(!(g2 && g2.length), `sem o NÍVEL (as cordas IGUAIS, no meio, sem dizer nada; só a ordem das outras): ${fmtG(g2)}`);
  const nNunca = UNK.filter((n) => !FRASES.some((f) => f.w.includes(n)));
  check(nNunca.length >= 1, `${nNunca.map((n) => NOMEW[n]).join(', ')} não aparece em frase nenhuma: o peso ${nNunca.length > 1 ? 'deles' : 'dele'} só a roda diz`);
}

// (3) as armadilhas
console.log('  (3) as armadilhas (o hábito antigo e a leitura pelo desenho):');
{
  const inv = (v) => posDe(v).every((x, k) => x === -POS[k]);
  const Vi = compat(FR, inv);
  check(!Vi.length || !(garante(Vi) ?? []).includes(ALVO), `a roda ao contrário (o de cima seria o mais pesado): ${Vi.length ? fmtG(garante(Vi)) : 'contradição'}`);
  const wn = [1, 2, 3, 4, 5, real[IX.crime]];
  const an = aceitas(wn);
  check(!ord(wn) && !an.includes(ALVO), `o número como peso (UM pesa 1...): as próprias alturas o desmentem${an.length ? `; e das ${an.length} que assentariam, nenhuma é a resposta` : ''}`);
  FRASES.forEach((f, i) => {
    for (const leitura of ['nome', 'numero']) {
      const errada = frase(f.w, leitura);
      if (JSON.stringify(errada.coef) === JSON.stringify(FR[i].coef) && errada.k === FR[i].k) continue;
      const Vn = compat(FR.map((x, j) => (j === i ? errada : x)), ord);
      const g = garante(Vn);
      check(!(g ?? []).includes(ALVO), `«${txt(f.w)}» ${leitura === 'nome' ? 'com o número antes da coisa lido como NOME (o cesto e mais um)' : 'com o nome lido como NÚMERO (o DOIS valendo 2)'}: ${Vn.length ? fmtG(g) : 'contradição'}`);
    }
  });
  const sd = aceitas(real, { dado: 0 });
  check(!sd.length, `o dado que não pesaria (só o «enviar»): ${sd.length ? `${sd.length / 2} montagens assentariam` : 'nenhuma montagem assenta'}`);
  // o leve que cairia sozinho (toda corda com as quatro opções): quem não entendeu a boca acha várias, e as que pedem um leve sozinho não se fazem
  const O4 = CORDAS.map(() => ['', 'C', 'P', 'CP']);
  const T4 = [];
  {
    const rec = (k, acc2) => {
      if (k === K) {
        for (const d of ['C', 'P']) T4.push({ s: acc2, d });
        return;
      }
      O4[k].forEach((_, i) => rec(k + 1, [...acc2, i]));
    };
    rec(0, []);
  }
  const a4 = aceitas(real, { opt: O4, tent: T4 });
  check(a4.length > 1, `quem acha que o leve cai sozinho (cada corda como duas independentes): ${a4.length} montagens assentam, ${a4.length - 1} delas pedem cortar uma corda que está recolhida (a boca não deixa): a leitura não decide, a roda decide`);
  // só os cestos (as pedras não contam ou não se queimam)
  const soCesto = OPT.map((o, k) => o.map((x) => [...x].every((l) => !(CORDAS[k][l] in PEDRA))));
  const sc = TENT.filter((t) => t.s.every((i, k) => soCesto[k][i])).filter((t) => aceitas(real).includes(key(t)));
  const scPos = TENT.filter((t) => t.s.every((i, k) => soCesto[k][i]));
  const dfR = difs(real);
  const okSc = scPos.filter((t) => t.s.reduce((a2, i, k) => a2 + dfR[k][i], 0) + (t.d === 'P' ? DADO : -DADO) - real[IX.crime] === 0);
  check(!sc.length && !okSc.length, `só os cestos (as pedras só como contrapeso): ${okSc.length ? `${okSc.length} montagens` : 'nenhuma montagem assenta'}: as pedras pesam e caem como qualquer coisa`);
}

// (4) a sorte
console.log('  (4) a sorte e a força bruta (L1, «toda outra sala»; a Casa só diz «não», e a sala volta ao começo a cada erro):');
const h = (n) => ((n * SEG) / 3600).toFixed(1);
// a posição da certa para o melhor testador dentro de um conjunto de hipóteses de peso (ordena as tentativas pelo número de hipóteses que cada uma aceita)
const posicao = (Hs) => {
  const cnt = new Map();
  for (const v of Hs) for (const kk of aceitas(v)) cnt.set(kk, (cnt.get(kk) ?? 0) + 1);
  const nA = cnt.get(ALVO) ?? 0;
  if (!nA) return { pos: Infinity, pool: cnt.size };
  let gt = 0;
  let eq = 0;
  for (const c of cnt.values()) c > nA ? gt++ : c === nA && eq++;
  return { pos: gt + (eq + 1) / 2, pool: cnt.size };
};
{
  const N = TENT.length;
  const p1 = 1 / N;
  const acaso = (N + 1) / 2;
  console.log(`    ${N} tentativas; a chance de acertar ao acaso numa tentativa: 1 em ${N}; nas 10 primeiras: ${((10 / N) * 100).toFixed(2)} %`);
  console.log(`    ao acaso: ~${acaso.toFixed(0)} tentativas de ~${SEG} s (a montagem inteira refeita a cada recusa): ~${h(acaso)} h`);
  // o testador ideal: conhece a máquina (a roda, a boca, o dado), VÊ as alturas e as pedras, não lê; hipóteses: os cestos de 0 a 9, o crime de 0 a 15
  const Hs = [];
  {
    const v = [0, 0, 0, 0, 0, 0];
    for (let a = 0; a < 10; a++)
      for (let b = 0; b < 10; b++)
        for (let c = 0; c < 10; c++)
          for (let d = 0; d < 10; d++)
            for (let e = 0; e < 10; e++) {
              v[0] = a;
              v[1] = b;
              v[2] = c;
              v[3] = d;
              v[4] = e;
              if (!ord(v)) continue;
              for (let x = 0; x <= 15; x++) Hs.push([a, b, c, d, e, x]);
            }
  }
  const ideal = posicao(Hs);
  console.log(`    o testador ideal (vê as alturas, ${Hs.length} hipóteses de peso, ordena as ${N} pelas hipóteses que cada uma aceita): a certa por volta da ${ideal.pos.toFixed(0)}ª de ${ideal.pool} possíveis: ~${h(ideal.pos)} h`);
  check(p1 <= 1 / 1000, `a lei da sorte: 1 em ${N} por tentativa (o máximo é 1 em 1000)`);
  check((ideal.pos * SEG) / 60 >= 5 * PENSAR, `o testador ideal custa ~${h(ideal.pos)} h (e ~${h(acaso)} h ao acaso), contra ~${PENSAR} min de pensar: ${((ideal.pos * SEG) / 60 / PENSAR).toFixed(0)} vezes (a lei: 5 vezes)`);
  // quem pensa pela metade
  console.log('    quem pensa pela metade (o que sobra para chutar, e a posição da certa para o melhor testador dentro do que sobrou):');
  const semNivel = (v) => posDe(v).every((x, k) => POS[k] === 0 || x === POS[k]);
  const casos = [
    ['não usa as alturas (só as frases)', compat(FR)],
    ['usa a ordem mas não o NÍVEL (as cordas IGUAIS no meio não diriam nada)', compat(FR, semNivel)],
    ...FRASES.map((f, i) => [`não leu «${txt(f.w)}»`, compat(FR.filter((_, j) => j !== i), ord)]),
  ];
  let elo = Infinity;
  let eloN = '';
  for (const [nm, Vs] of casos) {
    const p = posicao(Vs);
    console.log(`      · ${nm}: ${Vs.length} pesos possíveis, ${p.pool} tentativas, a certa por volta da ${p.pos.toFixed(0)}ª (~${((p.pos * SEG) / 60).toFixed(0)} min)`);
    if (p.pos < elo) (elo = p.pos), (eloN = nm);
  }
  console.log('      · acha que o leve cai sozinho: a boca recolhida mostra que não, antes de pesar (a física, não dica); o resto da conta é a mesma');
  check((elo * SEG) / 60 >= PENSAR, `pensar pela metade não sai barato: o elo mais fraco é quem ${eloN} (~${elo.toFixed(0)} tentativas, ~${((elo * SEG) / 60).toFixed(0)} min, mais que pensar)`);
}

// (5) L2 e L3, no código da sala
console.log('  (5) o que cada erro ensina (L2) e o que volta (L3), no código da sala:');
{
  const jul = src.slice(src.indexOf('// JULGAMENTO'), src.indexOf('// FIM DO JULGAMENTO')).replace(/\/\/.*$/gm, '');
  check(jul.length > 50 && /movel\.assenta\(\)/.test(jul) && jul.indexOf('movel.assenta()') < jul.indexOf('movel.unlock()') && (jul.match(/movel\.show = true/g) ?? []).length === 1, 'a Casa julga SEM destravar; só destrava (e a balança se mexe) quando aceita');
  check(/ctx\.recusa\(/.test(jul) && /d\.face === 2/.test(jul) && /quieto\(\)/.test(jul), 'o gesto: o dado de Peso parado num prato, com tudo parado (nada queimando, caindo ou descendo); errado, a recusa da Casa (`ctx.recusa`)');
  check(!/caption\(/.test(code) && !/pede|pisca/.test(code) && !/acender/.test(code), 'nenhuma legenda, nada pisca, nada pede o que falta, a porta não diz quantos');
  const rc = code.slice(code.indexOf('const resetAll = () => {'), code.indexOf('};', code.indexOf('const resetAll = () => {')));
  check(/items\.forEach\(resetItem\)/.test(rc) && /movel\.reset\(\)/.test(rc) && /dieFrozen = null/.test(rc) && !/roda|niche|nicho|escFase/.test(rc), 'a recusa volta tudo o que é da tentativa (as cordas refeitas, cada coisa pendurada onde a roda a deixa, a balança travada) e não o segredo (a laje, o nicho, a gema) nem o Escrivão');
  check(/recomecar: \(\) => \{/.test(code) && /estado: \(\) =>/.test(code) && /releaseDie = true/.test(code), 'o contrato do motor: `recomecar()`, `estado()`, e o dado volta para a mão depois da recusa');
  check(/fireAim/.test(code) && /0xe0b878/.test(code), 'fica a ajuda de EXECUÇÃO (a corda sob a mira clareia e o arremesso vai até ela), que não diz nada da solução');
  const cd = code.slice(code.indexOf('const cordas = (): Corda[] => {'), code.indexOf('return out;', code.indexOf('const cordas = (): Corda[] => {')));
  check(/it\.state === 'hang'/.test(cd) && /LN\.expo/.test(cd) && /!cordas\(\)\.some\(\(c\) => c\.id === id\)/.test(code), 'o Fogo só pega a corda À VISTA (a coisa parada, com pelo menos `expo` de corda até a boca): a recolhida não se queima');
  check(/o\.state = 'desce'/.test(code) && /AN\.baixo/.test(code) && /const o = parDe\(it\)/.test(code), 'cortada uma ponta, a outra (sem contrapeso) desce até o nó e fica pendurada, à vista');
  check(/holdsDie: \(\) => \(!releaseDie && ctx\.die\.face === 2 && movel\.dieOn\(\) !== null\)/.test(code), 'o dado de Peso só fica num prato (ou no cesto aberto do segredo); em qualquer outro lugar (em cima de uma coisa pendurada) ele volta para a mão: a roda nunca sente o dado');
  check(/estribo\?: number/.test(movelSrc) && /const ES = o\.estribo;/.test(movelSrc) && /estribo: BA\.estribo/.test(code), 'os pratos pendem de um ESTRIBO (pesoMovel.ts, opção nova; as outras salas não mudam): o meio do prato fica livre para o que cai das bocas');
}

// (6) a geometria
console.log('  (6) a geometria:');
const S = SALA.sala;
const BA = SALA.balanca;
const LN = SALA.linha;
const AN = LN.anel;
const pan = { C: BA.x - BA.braco, P: BA.x + BA.braco };
const pw = BA.pan.w / 2;
const pd = BA.pan.d / 2;
const dim = (n) => (n in PEDRA ? SALA.pedras[n] : SALA.cesto);
const spotDx = (l, k) => (l === 'C' ? 1 : -1) * (2.5 - k) * LN.passo;
const LZ = BA.z + LN.dz;
const ring0 = (l, k) => (POS[k] === 0 ? AN.meio : (l === 'P') === POS[k] > 0 ? AN.baixo : AN.alto);
{
  // as coisas dentro dos pratos, longe do estribo (a barra do meio em dx 0, as correntes nos cantos) e do CRIME e do dado
  const CR = SALA.crime;
  let ok = true;
  let dmin = Infinity;
  for (const l of ['C', 'P'])
    for (let k = 0; k < K; k++) {
      const n = CORDAS[k][l];
      const d = dim(n);
      const dx = spotDx(l, k);
      if (Math.abs(dx) + d.w / 2 > pw - 0.12 || Math.abs(LN.dz) + d.d / 2 > pd - 0.12) ok = false;
      dmin = Math.min(dmin, Math.abs(dx) - d.w / 2, pd - 0.05 - (Math.abs(LN.dz) + d.d / 2));
      if (l === 'C' && Math.abs(dx - CR.dx) < (d.w + CR.w) / 2 + 0.02 && Math.abs(LN.dz - CR.dz) < (d.d + CR.d) / 2 + 0.02) ok = false;
      if (Math.abs(dx) < (d.w + 0.34) / 2 + 0.02 && Math.abs(LN.dz - BA.dado_dz) < (d.d + 0.34) / 2 + 0.02) ok = false;
    }
  check(ok && dmin > 0.05, `cada coisa cai DENTRO do prato de baixo, na fileira de trás (z ${LN.dz} no prato), longe do CRIME (na frente, à esquerda), do lugar do dado (na frente, no meio), da barra do meio do estribo e das barras da frente e de trás (a menor folga: ${dmin.toFixed(2)} m)`);
  check(Math.abs(LN.dz) >= 0.25, `as bocas e os arcos ficam ${Math.abs(LN.dz).toFixed(2)} m atrás do plano da viga da balança (a corrente do teto, o estribo do eixo, as hastes dos pratos e a cartela do IGUAL não encostam neles)`);
  // as alturas: embaixo, a coisa fica acima do prato que sobe (a viga pende até thmax); recolhida, abaixo da boca; o meio, entre as duas
  const sobe = BA.braco * Math.sin(BA.thmax);
  const hMax = Math.max(...Object.values(SALA.pedras).map((p) => p.h), SALA.cesto.h);
  check(AN.baixo - 0.06 - hMax > BA.panY + sobe + 0.2 && AN.alto + 0.01 < LN.boca && AN.meio > AN.baixo + 0.5 && AN.meio < AN.alto - 0.5 && Math.abs(AN.meio - (AN.alto + AN.baixo) / 2) < 0.05, `as alturas do anel: embaixo ${AN.baixo} m (a coisa mais alta com o pé a ${(AN.baixo - 0.06 - hMax).toFixed(2)} m, acima do prato que sobe até ${(BA.panY + sobe).toFixed(2)}), no meio ${AN.meio}, recolhida ${AN.alto} (rente à boca, a ${LN.boca}): a corda é uma só, o que uma ponta desce a outra sobe`);
  // os arcos aninhados: o de dentro mais baixo e mais curto; os tubos de fora não cruzam os arcos de dentro
  let nest = true;
  for (let k = 1; k < K; k++) {
    const xc = pan.C + spotDx('C', k);
    const xp = pan.P + spotDx('P', k);
    for (let j = 0; j < k; j++) {
      const xcj = pan.C + spotDx('C', j);
      const xpj = pan.P + spotDx('P', j);
      if (!(xc < xcj - 0.2 && xp > xpj + 0.2)) nest = false;
    }
  }
  const ys = CORDAS.map((_, k) => LN.arco.y0 + k * LN.arco.dy);
  check(nest && ys[0] > LN.boca + 0.4 && ys[K - 1] < S.TETO - 1.2 && LN.arco.dy >= 0.25, `os seis arcos aninhados (a corda de dentro desce pelas bocas do meio; a de fora, pelas das pontas), de ${ys[0]} a ${ys[K - 1].toFixed(2)} m: nenhum tubo cruza um arco, e quem olha segue cada corda de uma ponta à outra`);
  // o Fogo alcança a corda à vista (de pé na frente do prato) e a recolhida não tem corda à vista
  const FV2 = 8.5 * 8.5;
  const FG = 16;
  const altoMax = (X) => 1.6 - 0.35 + FV2 / (2 * FG) - (FG * X * X) / (2 * FV2) - 0.2; // (a fórmula da mira da sala: `alcanca`)
  const X0 = pd + 0.15 - LN.dz; // (de pé rente à frente do prato, até a fileira)
  const baixoOk = altoMax(X0 + 1.5) > AN.baixo + 0.1;
  const meioOk = altoMax(X0) > AN.meio + 0.12;
  const recolhida = LN.boca - 0.02 - (AN.alto + 0.06);
  check(baixoOk && meioOk && recolhida < LN.expo, `o Fogo: a corda de quem está embaixo se alcança de até ${(X0 + 1.5).toFixed(1)} m (até ${altoMax(X0 + 1.5).toFixed(2)} m de altura); a de quem está no meio, de pé rente ao prato (até ${altoMax(X0).toFixed(2)} m); a recolhida tem ${Math.max(0, recolhida).toFixed(2)} m de corda à vista (o Fogo pede ${LN.expo}): não se queima de lugar nenhum, nem da borda alta (acima das bocas a corda corre dentro do ferro)`);
  // o que pende não fica no caminho de quem anda (tudo acima de 1,5 m, fora do prato)
  check(AN.baixo - 0.06 - hMax > 1.45, 'o que pende embaixo fica acima da cabeça de quem passa entre os pratos? não precisa: fica em cima do prato (a bandeja e as caixas dele seguram quem anda)');
  // a leitura: os nomes dos cestos e os rótulos das pedras, a frase do CRIME, a moldura, a porta
  const PXS = (s, d, lines, fov) => (s / d) * (lines / (2 * Math.tan((fov * Math.PI) / 360)));
  const TELAS = [['PC', 720, 63], ['celular', 390, 66]];
  const nmSize = Math.min(0.2, SALA.cesto.h * 0.56);
  for (const l of ['C', 'P']) {
    const ox = pan[l];
    const oz = BA.z + pd + 1.2;
    let dW = 0;
    for (let k = 0; k < K; k++) {
      const d = dim(CORDAS[k][l]);
      const y = ring0(l, k) - 0.06 - d.h + d.h * 0.48;
      dW = Math.max(dW, Math.hypot(pan[l] + spotDx(l, k) - ox, LZ - oz, y - 1.6));
    }
    check(TELAS.every(([, li, fov]) => PXS(nmSize, dW, li, fov) >= 8), `de pé 1,2 m na frente do prato ${l === 'C' ? 'do CRIME' : 'da PENA'}: o nome mais longe (a ${dW.toFixed(1)} m, recolhido ou não) com ${TELAS.map(([n, li, fov]) => `${PXS(nmSize, dW, li, fov).toFixed(0)} px no ${n}`).join(' e ')}`);
  }
  const MO = SALA.moldura;
  check(TELAS.every(([, li, fov]) => PXS(MO.size, Math.hypot(1.6, 1.6 - Math.min(...MO.ys)), li, fov) >= 8), `de pé a 1,6 m da moldura, a linha de baixo com 8 px ou mais`);
  const crD = Math.hypot(1.6, 1.6 - (BA.panY + SALA.crime.h * 0.5));
  check(TELAS.every(([, li, fov]) => PXS(SALA.crime.size, crD, li, fov) >= 6), `a frase do CRIME, de pé 1,6 m na frente dele, com ${TELAS.map(([n, li, fov]) => `${PXS(SALA.crime.size, crD, li, fov).toFixed(0)} px no ${n}`).join(' e ')}`);
  const [lx, lz] = SALA.leitura;
  const ang = (x, z) => (Math.atan2(x - lx, lz - z) * 180) / Math.PI;
  const span = ang(pan.P + pw, LZ) - ang(pan.C - pw, LZ);
  check(span < 100, `do lugar de leitura (${lx}, ${lz}), de uma ponta da máquina à outra: ${span.toFixed(0)}° (a tela do PC mostra 95° de largura: dá um passo para trás, ou se vira um pouco)`);
  // os rótulos fora dos pratos
  const RO = SALA.rotulos;
  check(RO.crime[0] + 0.3 < pan.C - pw - 0.1 && RO.pena[0] - 0.3 > pan.P + pw + 0.1, `os rótulos: CRIME à esquerda do prato da esquerda (x ${RO.crime[0]}), PENA à direita do da direita (x ${RO.pena[0]})`);
  // nada da máquina encosta na escada, na laje do segredo, na porta
  const LJ = SALA.gema.laje;
  check(pan.C - pw > SALA.escada.x1 + 0.6 && pan.P + pw < LJ.x0 - 0.3 && BA.z - pd > SALA.porta.degraus.zPe + 0.5 && BA.z + pd < SALA.escada.zPe + 0.6, 'a balança cabe entre a escada, o canto da laje e os degraus da porta (a planta e a caixa da sala não mudam)');
}

// (7) a planta e o segredo
console.log('  (7) a planta e o segredo da gema `esc` (a laje em contrapeso até a borda alta):');
{
  const plan = JSON.parse(readFileSync(new URL('../src/scene/planta_cap2.json', import.meta.url), 'utf8'));
  const s15 = plan.salas.find((x) => x.n === 'A Balança que Fala');
  check(!!s15 && s15.d === 'S' && s15.saida[0] === 'B' && Math.abs(s15.saida[1] - SALA.porta.x) < 0.05 && s15.entrada[0] === 'F' && S.X1 - S.X0 === 16 && S.Z1 - S.Z0 === 12, 'a sala está na planta como era: 16 × 12 m, girada para o sul, a porta no fundo, a entrada na frente (planta_cap2.json)');
  const GE = SALA.gema;
  const LJ = GE.laje;
  const CQ = GE.cesto;
  const BO = GE.borda;
  const travel = BO.y - LJ.baixo;
  const sobe = (dadoNoCesto, dadoNaLaje) => CQ.massa + (dadoNoCesto ? DADO : 0) > LJ.massa + (dadoNaLaje ? DADO : 0);
  check(!sobe(false, false) && sobe(true, false) && !sobe(true, true) && !sobe(false, true), `a laje (um GRANDE e um PEQUENO: ${LJ.massa}) contra o cesto aberto (um GRANDE: ${CQ.massa}): pende, a laje embaixo; o dado no cesto (${CQ.massa + DADO} × ${LJ.massa}) a ergue; o dado na laje não (e quem pisa nela não pesa). A mesma regra da roda da máquina: a sala a mostra no canto da entrada`);
  check(Math.abs(LJ.baixo + travel - BO.y) < 1e-9, `a laje sobe ${travel.toFixed(2)} m, do chão até a borda (${BO.y}); o cesto desce o mesmo tanto no poço`);
  const lx = (LJ.x0 + LJ.x1) / 2;
  const lz = (LJ.z0 + LJ.z1) / 2;
  check(Math.hypot(CQ.x - lx, CQ.z - 0.12 - lz, LJ.baixo + 1.6 - (CQ.fundo + 0.22)) < 3.2 - 0.6, 'de pé no meio da laje, põe-se o dado no cesto sem sair dela');
  check(BO.x0 - LJ.x1 >= 0 && BO.x0 - LJ.x1 < 0.1 && BO.y - S.GAL > 1.2 && S.GX1 < LJ.x0 - 0.4, 'em cima, a laje encosta na borda; a borda não se alcança de outro jeito (a galeria acaba na guarda de ferro, o jogo não tem pulo)');
  const [nx, ny] = GE.nicho;
  check(ny - 0.48 > BO.y && ny + 0.48 < S.TETO && nx > BO.xB + 0.5, 'o nicho da gema na parede do fundo, em cima da borda, ao lado do título do Escrivão');
  check(/makeGemNiche\(kit, ctx, NI\[0\], NI\[1\], NI\[2\], 0, 1, \(\) => \(bonus = true\), 'esc'\)/.test(code) && /niche\.open\(\)/.test(code), 'a gema `esc` continua no nicho, e o nicho abre com o jogador em cima da borda');
  check(/subtitle: T\('Iguais por fora\.', 'Alike on the outside\.', 'Iguales por fuera\.'\)/.test(src), 'a legenda «Iguais por fora.» fica (decisão do Pedro, DESIGN.md §164)');
  check(/makeScribeRig\(\)/.test(code) && /words: \['escrever'\]/.test(code), 'o Escrivão na borda e o título a giz em cima da porta ficam (HISTORIA.md E3, força 1)');
}

console.log(fail ? '\nFALHOU' : '\nOK: os pesos saem das frases e das rodas, a resposta é uma só, toda pista é necessária, as armadilhas falham, a sorte é ínfima, o erro só diz «não» e a sala volta inteira; tudo se alcança e se lê, e o segredo sobe só pelo cesto.');
process.exit(fail ? 1 : 0);
