// Verifica «A Placa» (capítulo 2, sala 1, nível 1; docs/cap2/puzzles.md). Uso: node tools/verify_c2_placa.mjs
// Só Peso. A 1ª sala do capítulo ensina as três regras de toda placa do capítulo, sem punição:
//   (1) só o dado com a face do Peso afunda a placa: o jogador em cima dela não pesa nada (a Casa não pesa gente; a folha p19 depende disso);
//   (2) a placa só fica embaixo ENQUANTO o dado descansa nela: recolhido, ela sobe (e a grade da porta desce junto: corrente à vista);
//   (3) o dado que fica para trás segura a porta: ao entrar na sala seguinte ele volta para a mão (regra do motor, `scene.ts`).
// A porta é uma GRADE de ferro ligada à placa por uma corrente que passa por uma roda (o contrapeso da grade fica à vista, num nicho). Sobre o
// arco, «PLACA ABRIR PORTA CONFIRMADO»: PLACA acende quando a placa afunda, ABRIR quando a grade sobe, PORTA quando ela chega em cima (efeito).
// Solução: trocar para o Peso, posicionar o dado na placa, atravessar a grade sem recolher.
const FACES = [1, 2, 3]; // 1 Ricochete (selada), 2 Peso, 3 Fogo
const placaAfunda = ({ jogadorEmCima, dado }) => !!dado && dado.face === 2 && dado.naPlaca && dado.parado; // o jogador NÃO conta
const estados = [];
for (const jogadorEmCima of [false, true])
  for (const dado of [null, ...FACES.flatMap((face) => [true, false].map((naPlaca) => ({ face, naPlaca, parado: true })))]) estados.push({ jogadorEmCima, dado });
let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const abrem = estados.filter(placaAfunda);
check(abrem.length === 2 && abrem.every((e) => e.dado.face === 2 && e.dado.naPlaca), 'só o dado de Peso parado na placa a afunda (com ou sem o jogador em cima)');
check(!placaAfunda({ jogadorEmCima: true, dado: null }), 'o jogador em cima da placa não a afunda: «Pisei numa placa e nada» (p19) é verdade no jogo');
check(!placaAfunda({ jogadorEmCima: false, dado: { face: 3, naPlaca: true, parado: true } }), 'o dado de Fogo na placa: «Leve demais · Só o dado pesado afunda a placa» (a legenda que já existe em fire.ts)');
// a travessia: a grade só fica aberta com o dado na placa; o dado só volta à mão sozinho fora das coisas que o seguram (holdsDie)
const sai = (plano) => {
  let dadoNaPlaca = false;
  for (const passo of plano) {
    if (passo === 'dado→placa') dadoNaPlaca = true;
    if (passo === 'recolher') dadoNaPlaca = false;
    if (passo === 'atravessar' && !dadoNaPlaca) return false;
  }
  return plano.includes('atravessar');
};
check(sai(['dado→placa', 'atravessar']), 'a solução: o dado na placa e atravessar sem recolher (ele volta para a mão na sala seguinte)');
check(!sai(['dado→placa', 'recolher', 'atravessar']), 'recolhido, a placa sobe e a grade desce: o efeito ensina que o Peso SEGURA, não aperta um botão');
check(!sai(['atravessar']), 'pisar na placa e andar não abre nada');
console.log('  custo de testar à força: nenhum (nível 1: uma regra, a resposta à vista, sem punição)');
console.log(fail ? '\nFALHOU' : '\nOK: A Placa ensina as três regras da placa do capítulo 2.');
process.exit(fail ? 1 : 0);
