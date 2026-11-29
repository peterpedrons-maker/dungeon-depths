// Verifica «A Lacuna» (capítulo 2, sala 12, nível 7; docs/cap2/puzzles.md; refaz A Lacuna guardada). Uso: node tools/verify_c2_lacuna.mjs
// Fogo + Peso + giz. A 1ª ORDEM que o jogador completa: uma frase talhada, CONFIRMADA, com duas casas lisas: «PEGAR PEDRA ▢ E PEDRA ▢ CONFIRMADO».
// O giz escreve nas casas; o Fogo acende a frase (é uma frase acendível, com soquete); acesa, a Casa FAZ o que ela diz (como a cal da Antecâmara
// Fria): ergue do prato as pedras com esses NOMES. Uma casa que não nomeia exatamente uma pedra (GRANDE: há duas; PEQUENO: três; um número que não
// está em nenhuma) não faz nada: o giz dela desbota (é boato).
// A balança: no prato da ESQUERDA, cinco pedras com o número talhado (o nome, não o peso, como na Balança do cap. 1): um GRANDE «UM», um GRANDE
// «QUATRO», e três pequenos «DOIS», «TRÊS», «CINCO». O prato da DIREITA tem o encaixe do dado e, em cima dele, um PEQUENO numa corda («ACENDER UM»).
// No poste da balança, IGUAL talhado (acende com ela parada no meio, como na Balança do cap. 1). A Casa julga quando o dado de Peso descansa num prato.
// Errado: escuro, as pedras voltam, a corda esfria, e o giz das casas é apagado (a Casa apaga o boato).
const PESO = { P: 1, G: 2 };
const DADO = 2;
const ESQ = [
  { nome: 'UM', t: 'G' },
  { nome: 'QUATRO', t: 'G' },
  { nome: 'DOIS', t: 'P' },
  { nome: 'TRÊS', t: 'P' },
  { nome: 'CINCO', t: 'P' },
];
const CORDA = 1; // um PEQUENO sobre o prato da direita
const PALAVRAS = ['UM', 'DOIS', 'TRÊS', 'QUATRO', 'CINCO', 'GRANDE', 'PEQUENO'];
const nomeia = (w) => ESQ.filter((s) => s.nome === w || (w === 'GRANDE' && s.t === 'G') || (w === 'PEQUENO' && s.t === 'P'));
const sols = [];
let tot = 0;
for (let i = 0; i < PALAVRAS.length; i++)
  for (let j = i; j < PALAVRAS.length; j++)
    for (const queima of [false, true])
      for (const dado of ['dir', 'esq', 'fora']) {
        tot++;
        const tirar = new Set();
        for (const w of [PALAVRAS[i], PALAVRAS[j]]) {
          const n = nomeia(w);
          if (n.length === 1) tirar.add(n[0].nome);
        }
        const fica = ESQ.filter((s) => !tirar.has(s.nome));
        const e = fica.reduce((s, x) => s + PESO[x.t], 0) + (dado === 'esq' ? DADO : 0);
        const d = (queima ? CORDA : 0) + (dado === 'dir' ? DADO : 0);
        const julga = dado !== 'fora';
        const ok = julga && e === d;
        if (ok) sols.push({ w: [PALAVRAS[i], PALAVRAS[j]], queima, dado });
      }
let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
check(sols.length === 1, `uma resposta só entre ${tot}: ${sols.map((s) => `escrever ${s.w.join(' e ')}, ${s.queima ? 'queimar a corda' : 'sem queimar'}, dado no prato da ${s.dado === 'dir' ? 'direita' : 'esquerda'}`).join(' | ')}`);
check(sols[0] && sols[0].w.join() === 'UM,QUATRO' && sols[0].queima && sols[0].dado === 'dir', 'erguer os dois GRANDES pelo nome (UM e QUATRO), queimar a corda e pôr o dado na direita: 1+1+1 = 1+2');
check(!nomeia('GRANDE').length || nomeia('GRANDE').length > 1, 'escrever GRANDE não serve: há dois (a Casa não sabe qual): o nome de cada um é o número talhado');
// o hábito «o número é o peso»: quem quer tirar «os de peso dois» escreve DOIS e DOIS
{
  const n = nomeia('DOIS');
  check(n.length === 1 && n[0].t === 'P', 'escrever DOIS ergue o pequeno que se CHAMA dois, não um grande: o erro se vê no prato (sobe uma pedra pequena)');
}
const semCorda = sols.filter((s) => !s.queima).length;
check(semCorda === 0, 'sem a corda não dá: o dado sozinho (2) não iguala três pedras; o Fogo entra duas vezes (acender a ordem, queimar a corda)');
console.log(`  chutar: ${tot} combinações; cada erro custa reescrever duas casas, acender, queimar e pesar (~25 s) e mostra o que subiu`);
console.log(fail ? '\nFALHOU' : '\nOK: A Lacuna tem uma resposta só; o nome não é o peso.');
process.exit(fail ? 1 : 0);
