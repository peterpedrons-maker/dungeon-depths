// Verifica «O Contrapeso» (capítulo 2, sala 3, nível 3; docs/cap2/puzzles.md). Uso: node tools/verify_c2_contrapeso.mjs
// Só Peso. Dois poços cortam a sala: entre a ENTRADA (R0) e a ILHA (R1), o poço A; entre a ILHA e o PATAMAR da porta (R2), o poço B. Sobre cada
// poço, uma LAJE pendurada numa corrente que passa por uma roda no teto e desce do outro lado até um CESTO (o contrapeso). As pedras estão à vista,
// presas na laje e no cesto. A regra do contrapeso (a de toda corrente do capítulo): o lado mais pesado DESCE; IGUAL, fica onde está.
//   laje A: um GRANDE (2)   ·  cesto A: dois PEQUENOS (2)  → IGUAL: o dado empurra e, recolhido, a laje FICA onde ele deixou
//   laje B: um GRANDE (2)   ·  cesto B: um PEQUENO (1)    → a laje PENDE: só fica em cima enquanto o dado pesa no cesto
// As duas lajes começam embaixo (o poço aberto). O cesto B fica num nicho que só se vê da ENTRADA (a corrente passa por cima do poço A).
// A porta, no patamar, tem a placa do capítulo: «PLACA ABRIR PORTA CONFIRMADO». Um dado só.
// Solução: dado no cesto A (a laje A sobe), recolher (ela fica: IGUAL), dado no cesto B (a laje B sobe), atravessar as duas, recolher (a B cai
// atrás), dado na placa. Quem faz o B primeiro vê, ao tirar o dado para fazer o A, a laje B cair: o pequeno não segura o grande.
const DADO = 2;
const MEC = {
  A: { laje: 2, cesto: 2 },
  B: { laje: 2, cesto: 1 },
};
// de onde se alcança (arremessar ou posicionar) cada lugar do dado
const ALCANCE = {
  R0: ['cestoA', 'cestoB', 'lajeA'],
  R1: ['cestoA', 'lajeA', 'lajeB'],
  R2: ['lajeB', 'placa'],
};
const run = (mec, alcance) => {
  const atualiza = (st) => {
    const up = { ...st.up };
    for (const k of ['A', 'B']) {
      const l = mec[k].laje + (st.die === 'laje' + k ? DADO : 0);
      const c = mec[k].cesto + (st.die === 'cesto' + k ? DADO : 0);
      if (c > l) up[k] = true;
      else if (l > c) up[k] = false; // igual: fica
    }
    return { ...st, up };
  };
  const key = (s) => `${s.pos}|${+s.up.A}${+s.up.B}|${s.die}`;
  const start = atualiza({ pos: 'R0', up: { A: false, B: false }, die: 'mao' });
  const prev = new Map([[key(start), null]]);
  const q = [start];
  let goal = null;
  const allGoalPaths = [];
  while (q.length) {
    const s = q.shift();
    if (s.pos === 'R2' && s.die === 'placa') {
      goal = goal || s;
      continue;
    }
    const nexts = [];
    if (s.die === 'mao') for (const d of alcance[s.pos]) nexts.push([`dado → ${d}`, atualiza({ ...s, die: d })]);
    else nexts.push(['recolher', atualiza({ ...s, die: 'mao' })]);
    if (s.pos === 'R0' && s.up.A) nexts.push(['atravessar A', { ...s, pos: 'R1' }]);
    if (s.pos === 'R1' && s.up.A) nexts.push(['voltar por A', { ...s, pos: 'R0' }]);
    if (s.pos === 'R1' && s.up.B) nexts.push(['atravessar B', { ...s, pos: 'R2' }]);
    if (s.pos === 'R2' && s.up.B) nexts.push(['voltar por B', { ...s, pos: 'R1' }]);
    for (const [m, n] of nexts) {
      const k = key(n);
      if (!prev.has(k)) {
        prev.set(k, [key(s), m, s]);
        q.push(n);
      }
    }
  }
  const path = [];
  if (goal) for (let k = key(goal); prev.get(k); k = prev.get(k)[0]) path.unshift(prev.get(k)[1]);
  return { goal, path, reach: prev };
};
let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const r = run(MEC, ALCANCE);
check(!!r.goal, `há solução (${r.path.length} passos): ${r.path.join(' · ')}`);
check(r.path.join() === 'dado → cestoA,recolher,dado → cestoB,atravessar A,atravessar B,recolher,dado → placa', 'a mais curta é: cesto A, recolher, cesto B, atravessar, atravessar, recolher, placa');
// em TODO estado alcançável em que o jogador está na ilha ou além, a laje A está em cima sem o dado no cesto A em algum momento? Basta provar
// que, sem o IGUAL (cesto A com um pequeno só), não há saída: a IGUALDADE do A é necessária
const semIgual = run({ ...MEC, A: { laje: 2, cesto: 1 } }, ALCANCE);
check(!semIgual.goal, 'se o cesto A tivesse um pequeno só (a laje A penderia como a B), não haveria saída: o IGUAL é a pista');
const nichoAberto = run({ ...MEC, A: { laje: 2, cesto: 1 } }, { ...ALCANCE, R1: [...ALCANCE.R1, 'cestoB'] });
check(!!nichoAberto.goal, 'se o cesto B se visse da ilha, nem o IGUAL faria falta (sairia «um de cada vez»): o nicho visível só da entrada é parte da pista');
// a armadilha da ordem: B primeiro. Dado no cesto B (sobe), recolher para fazer o A: a B cai (o grande vence o pequeno)
{
  const l = MEC.B.laje;
  const c = MEC.B.cesto;
  check(c + DADO > l && l > c, `a laje B sobe com o dado (${c}+${DADO} > ${l}) e cai sem ele (${l} > ${c}): o erro mostra o porquê`);
}
console.log(`  estados alcançáveis: ${r.reach.size} (lugares do dado: ${Object.values(ALCANCE).flat().length}); testar à toa custa pouco,`);
console.log('  mas sem notar o IGUAL do A o jogador fica preso no «um de cada vez» (o B sempre cai quando o dado sai)');
console.log(fail ? '\nFALHOU' : '\nOK: O Contrapeso tem saída, o IGUAL é necessário e a ordem se deduz pelas pedras à vista.');
process.exit(fail ? 1 : 0);
