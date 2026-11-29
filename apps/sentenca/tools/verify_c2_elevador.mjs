// Verifica «O Elevador» da volta à Biblioteca (capítulo 2, sala 9, nível 6; docs/cap2/puzzles.md) e o Museu que pesa nomes (opcional).
// Uso: node tools/verify_c2_elevador.mjs
// O ELEVADOR (Fogo + Peso; a reprise do Contrapeso e das Pontes Levadiças). No canto do Átrio, uma GAIOLA pendurada numa roda lá no alto; a corrente
// desce do outro lado até um CESTO de contrapeso. A gaiola tem um GRANDE e um PEQUENO presos no fundo (3, à vista, chapas de ferro). O cesto tem um
// GRANDE pendurado embaixo dele numa corda (k1) e um PEQUENO noutra (k2): 3. IGUAL: a gaiola está lá em cima (no 2º andar) e não se mexe.
// O dado de Peso no cesto: 5 > 3, a gaiola continua em cima. Dentro da gaiola só se entra com ela embaixo; o cesto, com a gaiola embaixo, fica a
// ~3 m, à vista pela grade do teto dela (ao alcance do arremesso). A Casa não pesa gente: o jogador não conta.
// Solução: queimar a corda do PEQUENO (k2): o cesto fica com 2 e a gaiola (3) desce. Entrar. O dado de Peso no cesto: 2 + 2 = 4 > 3, ela sobe.
// A armadilha: queimar o GRANDE (o «tirar o peso grande»): a gaiola também desce, mas o dado no cesto dá 1 + 2 = 3 = IGUAL e ela não sobe (o IGUAL
// da roda acende: o erro mostra o porquê). Uma MANIVELA ao pé do poço (E/AGIR, só com a gaiola embaixo) sobe as pedras caídas de volta: área livre.
const DADO = 2;
const GAIOLA = 3;
const CESTO = { k1: 2, k2: 1 };
const sim = (burn, dieInBasket) => {
  const cesto = Object.entries(CESTO).reduce((s, [k, v]) => s + (burn.includes(k) ? 0 : v), 0) + (dieInBasket ? DADO : 0);
  return cesto;
};
// a gaiola: em cima se cesto > gaiola, embaixo se cesto < gaiola, igual fica. Plano: [queimas] e depois, de dentro, o dado no cesto.
const planos = [];
for (const burn of [[], ['k1'], ['k2'], ['k1', 'k2']]) {
  let up = true; // começa em cima (IGUAL)
  const c0 = sim(burn, false);
  if (c0 > GAIOLA) up = true;
  else if (c0 < GAIOLA) up = false;
  const desceu = !up; // dá para entrar?
  let sobe = false;
  if (desceu) {
    const c1 = sim(burn, true);
    sobe = c1 > GAIOLA;
  }
  planos.push({ burn, c0, desceu, sobe, c1: sim(burn, true) });
}
let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
for (const p of planos) console.log(`  queimar [${p.burn.join(', ') || 'nada'}]: cesto ${p.c0} × gaiola ${GAIOLA} → ${p.desceu ? 'a gaiola desce' : 'fica em cima'}${p.desceu ? `; com o dado no cesto, ${p.c1} × ${GAIOLA} → ${p.sobe ? 'SOBE' : p.c1 === GAIOLA ? 'IGUAL, não sobe' : 'não sobe'}` : ''}`);
const bons = planos.filter((p) => p.desceu && p.sobe);
check(bons.length === 1 && bons[0].burn.join() === 'k2', 'um plano só leva lá em cima: queimar a corda do PEQUENO e, de dentro, o dado no cesto');
check(planos.find((p) => p.burn.join() === 'k1').desceu && !planos.find((p) => p.burn.join() === 'k1').sobe, 'queimar o GRANDE também traz a gaiola, mas o dado dá IGUAL (3 × 3): ela fica embaixo (a 1ª impressão engana)');
check(sim([], true) > GAIOLA, 'pôr o dado no cesto antes de queimar não faz nada (a gaiola já está em cima)');
check(!planos.find((p) => p.burn.length === 2).sobe, 'queimar as duas: a gaiola desce e o dado sozinho (2) não a levanta: a manivela repõe as pedras');
console.log(`  chutar: 4 jeitos de queimar; o errado custa uma volta de manivela (~6 s, sem escuro: é área livre)`);

// ── O MUSEU QUE PESA NOMES (opcional; HISTORIA.md B10) ──
// Com o Peso, cada pedestal vira uma balança: num prato o objeto, no outro a plaquinha com o nome talhado. «O nome pesa igual à coisa»: todas ficam
// no meio. Há dois pedestais CHAVE (decisão do Pedro, 29/11): o da chave fica no meio; o vazio PENDE para o lado do nome, sempre. E o pedestal do
// DADO está sem o dado de pedra (ele rolou e se partiu no chão, ao pé do pedestal, quando a Casa tremeu no altar do Tribunal): o prato do objeto
// está vazio e o do nome pende, como o da chave. O jogador põe o SEU dado (Peso) no prato vazio do DADO: fica no meio, e o nicho da folha abre.
// No pedestal vazio da CHAVE, o dado não serve: pende para o outro lado (o dado pesa como um GRANDE; a chave, como uma chave).
const OBJ = { porta: 1.5, chave: 0.5, livro: 1, mesa: 1.5, sino: 1, giz: 0.5, dado: 2 }; // pesos dos objetos (o nome pesa o mesmo)
const PED = [
  ...['porta', 'chave', 'livro', 'mesa', 'sino', 'giz'].map((n) => ({ nome: n, obj: OBJ[n] })),
  { nome: 'dado', obj: 0 }, // o dado de pedra caiu
  { nome: 'chave', obj: 0, vazio: true }, // o dela: fica vazio o jogo todo
];
const lado = (o, n) => (Math.abs(o - n) < 1e-9 ? 'meio' : o > n ? 'objeto' : 'nome');
const resolve = (comDado) => PED.map((p, i) => lado(p.obj + (comDado === i ? DADO : 0), OBJ[p.nome]));
const antes = resolve(-1);
check(antes.filter((x) => x === 'meio').length === 6 && antes[6] === 'nome' && antes[7] === 'nome', 'sem o dado: seis no meio; o DADO (sem o dado de pedra) e a CHAVE vazia pendem para o nome');
const abre = PED.map((_, i) => resolve(i)).map((r, i) => ({ i, ok: r[6] === 'meio' && r.filter((x) => x === 'meio').length === 7 })).filter((x) => x.ok);
check(abre.length === 1 && abre[0].i === 6, 'um lugar só põe o Museu inteiro no meio (menos a chave vazia): o dado do jogador no prato do DADO');
check(PED.every((_, i) => resolve(i)[7] !== 'meio'), 'a CHAVE vazia não fica no meio com nada: é a exceção que se vê, e o puzzle não depende dela');
console.log(fail ? '\nFALHOU' : '\nOK: o Elevador tem um plano só e o Museu, um lugar só; a chave vazia pende sempre.');
process.exit(fail ? 1 : 0);
