// Verifica «O Contrapeso» (capítulo 2, sala 3, nível 4; docs/cap2/puzzles.md, 2ª rodada: a régua começa mais alto). Uso:
// node tools/verify_c2_contrapeso.mjs
// Só Peso. A corrente na roda (a regra de toda corrente do capítulo): o lado mais pesado DESCE; IGUAL, fica onde está. E a Casa não pesa gente:
// quem está em cima de uma laje que se mexe VAI JUNTO (é assim que se sobe e se desce).
//   R0 a ENTRADA (alta) · poço A · R1 a ILHA · poço B · R2 o PÉ DO POÇO do elevador · R3 o PATAMAR alto da porta (acima de R2)
//   corrente A: laje A, um GRANDE (2)  ×  cesto A, dois PEQUENOS (2)  → IGUAL: o dado empurra e, recolhido, a laje FICA onde ele a deixou.
//   corrente B: laje B, um GRANDE (2)  ×  o ELEVADOR L, uma plataforma com um PEQUENO preso no piso (1). As duas na MESMA roda: quando uma
//     desce a outra sobe. Sozinhas, a laje B pesa mais: ela está no fundo do poço B e o elevador lá em cima, no patamar da porta.
//     O dado no elevador: 1 + 2 = 3 > 2, o elevador desce até o pé do poço e a laje B sobe (vira ponte). Recolhido, o elevador volta para cima.
//   O elevador lá em cima só se alcança com o dado da ENTRADA (da ilha, a borda do patamar o tapa); o cesto A, da entrada e da ilha (quem
//   empurrar a laje A para o fundo estando na ilha a levanta de novo pelo cesto: ninguém fica preso). A porta, no patamar,
//   tem a placa do capítulo («PLACA ABRIR PORTA CONFIRMADO»). Do pé do poço, uma escadinha de serviço volta à entrada (ninguém fica preso).
// Solução: da entrada, o dado no cesto A (a laje A sobe), recolher (ela fica: IGUAL), o dado no elevador (ele desce, a laje B sobe), atravessar
// A e B, subir no elevador, RECOLHER o dado: o elevador sobe com o jogador até o patamar (e a laje B cai atrás). O dado na placa.
const DADO = 2;
const BASE = { lajeA: 2, cestoA: 2, lajeB: 2, elev: 1, gente: 0 };
// de onde se alcança cada lugar do dado; 'elev' depende da altura do elevador (lá em cima: só da entrada e do patamar; embaixo: do pé do poço)
const ALC = {
  R0: (s) => ['cestoA', 'lajeA', ...(s.L === 'cima' ? ['elev'] : [])],
  R1: () => ['cestoA', 'lajeA', 'lajeB'],
  R2: (s) => ['lajeB', ...(s.L === 'baixo' ? ['elev'] : [])],
  EL: () => ['elev'],
  R3: (s) => ['placa', ...(s.L === 'cima' ? ['elev'] : [])],
};
const run = (P = BASE, alc = ALC, opt = {}) => {
  const atualiza = (st) => {
    const n = { ...st };
    const a = P.lajeA + (st.die === 'lajeA' ? DADO : 0);
    const c = P.cestoA + (st.die === 'cestoA' ? DADO : 0);
    if (c > a) n.A = 'cima';
    else if (a > c) n.A = 'baixo';
    const b = P.lajeB + (st.die === 'lajeB' ? DADO : 0);
    const e = P.elev + (st.die === 'elev' ? DADO : 0) + (st.pos === 'EL' ? P.gente : 0);
    if (e > b) n.L = 'baixo';
    else if (b > e) n.L = 'cima';
    // quem está no elevador vai junto (opt.semCarona: o motor não levaria o jogador)
    if (opt.semCarona && st.pos === 'EL' && n.L !== st.L) n.pos = st.L === 'baixo' ? 'R2' : 'R3';
    return n;
  };
  const pontoB = (s) => s.L === 'baixo'; // a laje B em cima (ponte) quando o elevador está embaixo
  const key = (s) => `${s.pos}|${s.A}${s.L}|${s.die}`;
  const start = atualiza(opt.start || { pos: 'R0', A: 'baixo', L: 'cima', die: 'mao' });
  const prev = new Map([[key(start), null]]);
  const q = [start];
  let goal = null;
  while (q.length) {
    const s = q.shift();
    if (s.pos === 'R3' && s.die === 'placa') {
      goal = goal || s;
      continue;
    }
    const nx = [];
    if (s.die === 'mao') for (const d of alc[s.pos](s)) nx.push([`dado → ${d}`, atualiza({ ...s, die: d })]);
    else nx.push(['recolher', atualiza({ ...s, die: 'mao' })]);
    if (s.pos === 'R0' && s.A === 'cima') nx.push(['atravessar A', { ...s, pos: 'R1' }]);
    if (s.pos === 'R1' && s.A === 'cima') nx.push(['voltar por A', { ...s, pos: 'R0' }]);
    if (s.pos === 'R1' && pontoB(s)) nx.push(['atravessar B', { ...s, pos: 'R2' }]);
    if (s.pos === 'R2' && pontoB(s)) nx.push(['voltar por B', { ...s, pos: 'R1' }]);
    if (s.pos === 'R2' && s.L === 'baixo') nx.push(['subir no elevador', atualiza({ ...s, pos: 'EL' })]);
    if (s.pos === 'EL' && s.L === 'baixo') nx.push(['descer do elevador', atualiza({ ...s, pos: 'R2' })]);
    if (s.pos === 'EL' && s.L === 'cima') nx.push(['sair no patamar', atualiza({ ...s, pos: 'R3' })]);
    if (s.pos === 'R3' && s.L === 'cima') nx.push(['entrar no elevador', atualiza({ ...s, pos: 'EL' })]);
    if (s.pos === 'R2') nx.push(['escadinha de serviço até a entrada', { ...s, pos: 'R0' }]);
    for (const [m, n] of nx) {
      const k = key(n);
      if (!prev.has(k)) {
        prev.set(k, [key(s), m]);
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
const r = run();
check(!!r.goal, `há solução (${r.path.length} passos): ${r.path.join(' · ')}`);
check(
  r.path.join() === 'dado → cestoA,recolher,dado → elev,atravessar A,atravessar B,subir no elevador,recolher,sair no patamar,dado → placa',
  'a mais curta: cesto A, recolher, o dado no elevador, atravessar A e B, subir no elevador, RECOLHER (ele sobe), sair, placa',
);
// as regras que a sala exige, uma por uma (tirar qualquer uma deixa a sala sem saída)
check(!run({ ...BASE, cestoA: 1 }).goal, 'sem o IGUAL do A (o cesto com um pequeno só, a laje penderia): não há saída; o dado não segura a laje A e o elevador ao mesmo tempo');
check(!run(BASE, ALC, { semCarona: true }).goal, 'se o elevador não levasse o jogador, não haveria saída: subir junto É o que a sala ensina');
check(!run({ ...BASE, gente: 2 }).goal, 'se a Casa pesasse gente (o jogador como um GRANDE), o elevador com ele em cima nunca subiria: a regra 1.4 item 1 é parte da saída');
// o elevador só se alcança da entrada: é a pista que pede o IGUAL (da ilha, sairia «um de cada vez», com a laje A pendendo)
const daIlha = run({ ...BASE, cestoA: 1 }, { ...ALC, R1: (s) => ['cestoA', 'lajeA', 'lajeB', ...(s.L === 'cima' ? ['elev'] : [])] });
check(!!daIlha.goal, 'se o elevador se alcançasse da ilha, nem o IGUAL faria falta: o lugar de onde se vê o elevador é parte da pista');
// o gesto que engana: recolher o dado do pé do poço, FORA do elevador (para levá-lo à placa): o elevador sobe vazio e a ponte B cai
{
  const s = run(BASE, ALC, { start: { pos: 'R2', A: 'cima', L: 'baixo', die: 'mao' } });
  check(BASE.lajeB > BASE.elev && !!s.goal, 'recolher do chão, ao lado do elevador: ele sobe VAZIO até o patamar (o jogador vê o elevador ir embora: o que segura é o dado)');
  check(!!r.reach.has('R0|cimacima|mao'), '...e não prende: a escadinha de serviço do pé do poço volta à entrada, de onde o dado alcança o elevador de novo');
}
// ninguém fica preso: de todo estado alcançável ainda se chega à porta
{
  const presos = [...r.reach.keys()].filter((k) => {
    const [pos, al, die] = k.split('|');
    const st = { pos, A: al.startsWith('cima') ? 'cima' : 'baixo', L: al.endsWith('cima') ? 'cima' : 'baixo', die };
    return !run(BASE, ALC, { start: st }).goal;
  });
  check(presos.length === 0, `de todos os ${r.reach.size} estados alcançáveis ainda se chega à porta (a escadinha de serviço e o IGUAL do A garantem a volta)`);
}
// ── O SEGREDO DA FOLHA p19 (camada 1 a 2): descer no poço A em cima da laje ──
// No fundo do poço A, embaixo da borda da entrada (não se vê de cima; só o reflexo de uma luz na água do fundo), um nicho com a folha p19 («Pisei
// numa placa e nada. Pus o dado e ela desceu.») e uma escadinha de serviço que sobe até uma grade na parede da entrada, que só abre por dentro.
// Como se desce: com a laje A em cima (o IGUAL a segura), o jogador PISA nela (a Casa não pesa gente: nada acontece) e posiciona o dado aos pés:
// laje 2 + dado 2 > cesto 2, ela desce com ele até o fundo. Recolhido o dado, ela fica lá (IGUAL). Sai-se pela escadinha.
{
  const desce = (lajeUp, jogadorNaLaje, dadoNaLaje) => lajeUp && jogadorNaLaje && BASE.lajeA + (dadoNaLaje ? DADO : 0) > BASE.cestoA;
  check(!desce(true, true, false), 'p19: o jogador em cima da laje A não a faz descer (pisar não pesa)');
  check(desce(true, true, true), 'p19: o dado aos pés dele faz a laje descer com ele até o nicho do fundo (2 + 2 > 2)');
  check(BASE.lajeA === BASE.cestoA, 'p19: recolhido o dado, a laje fica no fundo (IGUAL); a escadinha de serviço devolve o jogador à entrada e a laje A se repõe pelo cesto');
  check(BASE.elev + DADO > BASE.lajeB, 'p19 é o espelho do elevador: lá o dado faz a laje descer com o jogador, aqui o recolher faz o elevador subir com ele');
}
console.log(`  estados alcançáveis: ${r.reach.size}; testar à toa custa pouco (sem punição), mas sem ler as duas correntes o jogador fica no`);
console.log('  «um de cada vez»: ou a ponte B, ou o elevador. O que a sala cobra é planejar: o dado tem de estar no elevador ANTES de atravessar,');
console.log('  e o recolher, dentro dele, é o que leva para cima (nível 4: planejar antes de agir).');
console.log(fail ? '\nFALHOU' : '\nOK: O Contrapeso tem saída; o IGUAL, a carona e a Casa que não pesa gente são todos necessários.');
process.exit(fail ? 1 : 0);
