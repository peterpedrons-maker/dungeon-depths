// Verifica «A Placa» (capítulo 2, sala 1, nível 2; docs/cap2/puzzles.md, 2ª rodada: a régua começa mais alto). Uso: node tools/verify_c2_placa.mjs
// Só Peso. Duas partes, regra e torção, como uma fileira de The Witness dentro da mesma sala:
//   REGRA (o corredor de entrada): uma placa a 2 m de uma grade, «PLACA ABRIR PORTA CONFIRMADO» sobre o arco. Ensina as regras de toda placa do
//     capítulo, sem punição: (1) só o dado com a face do Peso afunda a placa (o jogador em cima não pesa nada; o dado de Fogo é «Leve demais»);
//     (2) a placa só fica embaixo ENQUANTO o dado descansa nela: para seguir, o jogador precisa do dado e o recolhe do outro lado; a grade desce
//     atrás dele (é o efeito que ensina que o Peso SEGURA, não aperta botão).
//   TORÇÃO (a sala): duas grades em fila, G1 (entre a ENTRADA e o MEIO) e G2 (entre o MEIO e a SAÍDA), e duas placas: pE na entrada, pM no meio.
//     As correntes saem de cada placa, sobem pela parede, CRUZAM por cima do vão (à vista, numa viga) e descem até o contrapeso da grade do OUTRO
//     lado: pE levanta G2, pM levanta G1. Toda grade tem um VÃO em cima (não chega ao arco): o dado arremessado passa por cima, para a placa do
//     outro lado. Recolher, o dado voa de volta (passa pelo vão). O dado que fica para trás volta para a mão na sala seguinte (regra do motor).
// Solução: da entrada, o dado na placa do MEIO (por cima de G1): G1 sobe. Entrar. Recolher (G1 desce atrás). Arremessar o dado de volta, por cima de
// G1, na placa da ENTRADA: G2 sobe. Sair, sem recolher.
const FACES = [1, 2, 3]; // 1 Ricochete (selada), 2 Peso, 3 Fogo
const placaAfunda = ({ dado }) => !!dado && dado.face === 2 && dado.naPlaca && dado.parado; // o jogador NÃO conta
let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
console.log('A regra (o corredor de entrada)');
{
  const estados = [];
  for (const jogadorEmCima of [false, true])
    for (const dado of [null, ...FACES.flatMap((face) => [true, false].map((naPlaca) => ({ face, naPlaca, parado: true })))]) estados.push({ jogadorEmCima, dado });
  const abrem = estados.filter(placaAfunda);
  check(abrem.length === 2 && abrem.every((e) => e.dado.face === 2 && e.dado.naPlaca), 'só o dado de Peso parado na placa a afunda (com ou sem o jogador em cima)');
  check(!placaAfunda({ jogadorEmCima: true, dado: null }), 'o jogador em cima da placa não a afunda: «Pisei numa placa e nada» (p19) é verdade no jogo');
  check(!placaAfunda({ dado: { face: 3, naPlaca: true, parado: true } }), 'o dado de Fogo na placa: «Leve demais · Só o dado pesado afunda a placa» (a legenda que já existe em fire.ts)');
  // para seguir com o dado na mão, ele tem de ser recolhido: a grade desce atrás (o corredor obriga a ver a regra 2, sem custo)
  const corredor = (plano) => {
    let naPlaca = false;
    let passou = false;
    let mao = true;
    for (const p of plano) {
      if (p === 'dado→placa') (naPlaca = true), (mao = false);
      if (p === 'recolher') (naPlaca = false), (mao = true);
      if (p === 'atravessar') {
        if (!naPlaca) return 'barrado';
        passou = true;
      }
    }
    return passou && mao && !naPlaca ? 'passou, com o dado na mão e a grade fechada atrás' : passou ? 'passou, sem o dado' : 'não passou';
  };
  check(corredor(['dado→placa', 'atravessar', 'recolher']) === 'passou, com o dado na mão e a grade fechada atrás', 'o corredor: o dado na placa, atravessar, recolher do outro lado (a grade desce atrás: a regra 2 se vê, sem punição)');
  check(corredor(['dado→placa', 'recolher', 'atravessar']) === 'barrado', 'recolher antes de passar: a grade desce na frente dele');
}
console.log('A torção (a sala): as correntes cruzadas');
// os compartimentos em fila e o que se alcança com o dado de cada um (o vão em cima de cada grade deixa o dado passar para o compartimento vizinho)
const ORDEM = ['E', 'M', 'S'];
const PLACAS = { pE: 'E', pM: 'M' };
const run = (liga, passa = 1) => {
  // liga: placa → grade que ela levanta
  const aberta = (st, g) => Object.entries(liga).some(([p, gg]) => gg === g && st.die === p);
  const alcance = (pos) => Object.entries(PLACAS).filter(([, c]) => Math.abs(ORDEM.indexOf(c) - ORDEM.indexOf(pos)) <= passa).map(([p]) => p);
  const key = (s) => `${s.pos}|${s.die}`;
  const start = { pos: 'E', die: 'mao' };
  const prev = new Map([[key(start), null]]);
  const q = [start];
  let goal = null;
  while (q.length) {
    const s = q.shift();
    if (s.pos === 'S') {
      goal = goal || s;
      continue;
    }
    const nx = [];
    if (s.die === 'mao') for (const p of alcance(s.pos)) nx.push([`dado → ${p}`, { ...s, die: p }]);
    else nx.push(['recolher', { ...s, die: 'mao' }]);
    if (s.pos === 'E' && aberta(s, 'G1')) nx.push(['passar G1', { ...s, pos: 'M' }]);
    if (s.pos === 'M' && aberta(s, 'G1')) nx.push(['voltar por G1', { ...s, pos: 'E' }]);
    if (s.pos === 'M' && aberta(s, 'G2')) nx.push(['passar G2', { ...s, pos: 'S' }]);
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
const LIGA = { pE: 'G2', pM: 'G1' };
const r = run(LIGA);
check(!!r.goal && r.path.join() === 'dado → pM,passar G1,recolher,dado → pE,passar G2', `a saída: ${r.path.join(' · ')}`);
// o óbvio: a placa mais perto. Da entrada, o dado na pE levanta G2, lá no fundo, atrás de G1 fechada: nada se abre na frente dele
check(LIGA.pE === 'G2', 'o óbvio (o dado na placa mais perto, a da entrada) levanta a grade do FUNDO: o jogador vê G2 subir atrás de G1 fechada e segue a corrente com os olhos');
// a corrente cruzada é o detalhe não óbvio: se cada placa abrisse a sua grade, seria o nível 1 (o corredor de novo)
const reto = run({ pE: 'G1', pM: 'G2' });
check(!!reto.goal, `com as correntes retas a sala seria o corredor de novo (${reto.path.join(' · ')}): o cruzamento é o que a sala acrescenta`);
// o vão em cima da grade é necessário (o dado precisa passar para a placa do outro lado)
check(!run(LIGA, 0).goal, 'sem o vão em cima da grade (o dado só na placa do próprio lugar) não há saída: arremessar por cima é parte da sala');
// ninguém fica preso: de todo estado alcançável dá para chegar à saída
const presos = [...r.reach.keys()].filter((k) => {
  const [pos, die] = k.split('|');
  const sub = (() => {
    const key = (s) => `${s.pos}|${s.die}`;
    const seen = new Set([k]);
    const q = [{ pos, die }];
    while (q.length) {
      const s = q.shift();
      if (s.pos === 'S') return true;
      const nx = [];
      const alc = Object.entries(PLACAS).filter(([, c]) => Math.abs(ORDEM.indexOf(c) - ORDEM.indexOf(s.pos)) <= 1).map(([p]) => p);
      const ab = (g) => Object.entries(LIGA).some(([p, gg]) => gg === g && s.die === p);
      if (s.die === 'mao') alc.forEach((p) => nx.push({ ...s, die: p }));
      else nx.push({ ...s, die: 'mao' });
      if (s.pos === 'E' && ab('G1')) nx.push({ ...s, pos: 'M' });
      if (s.pos === 'M' && ab('G1')) nx.push({ ...s, pos: 'E' });
      if (s.pos === 'M' && ab('G2')) nx.push({ ...s, pos: 'S' });
      for (const n of nx) if (!seen.has(key(n))) (seen.add(key(n)), q.push(n));
    }
    return false;
  })();
  return !sub;
});
check(presos.length === 0, `ninguém fica preso: dos ${r.reach.size} estados alcançáveis, todos ainda levam à saída (sem punição, como pede a 1ª sala)`);
console.log('  custo de testar à força: 2 placas; quem testa acha em 2 ou 3 lances, sem punição');
console.log('  (nível 2: uma regra e um detalhe não óbvio, a corrente cruzada; dá para vencer tentando, e é a 1ª sala da ferramenta)');
console.log(fail ? '\nFALHOU' : '\nOK: A Placa ensina as regras da placa, e a torção das correntes cruzadas tem saída e não prende ninguém.');
process.exit(fail ? 1 : 0);
