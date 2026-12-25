// Verifica A REGRA DO ATRAVESSAR (a face 6, NÃO; docs/REGRAS_FACES.md §4): a do jogo (src/scene/naoRegra.js, que o motor engine/nao.ts chama) contra
// uma referência escrita da regra em texto (a distância da bola à caixa por amostragem fina, sem as contas do jogo). As duas têm de dizer o mesmo:
//   1. o voo: casos feitos à mão (a 1ª riscável, a confirmada, a rocha na frente, o que já não é, posto com a mão) e milhares de voos sorteados;
//   2. o estado de uma coisa (é, não é, espera): a tabela inteira, e histórias sorteadas (nunca volta em cima de alguém; livre, volta já);
//   3. quem está dentro: a pessoa e a pedra, com as folgas do jogador;
//   4. um dado, uma riscada; com o eco, duas; negar o eco: o modelo do que o dado e o eco riscam, passo a passo.
// Uso: node tools/verify_nao.mjs
import { FOLGA, caixaDentro, encosta, pessoaDentro, primeira, segue } from '../src/scene/naoRegra.js';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
function dados(s) {
  return () => ((s = (s * 1103515245 + 12345) & 0x7fffffff), s / 0x7fffffff);
}
const R = 0.22;

// ── a referência: o voo em 4000 passos; em cada um, a distância do centro à caixa ──
const dist = (c, p) => Math.hypot(...[0, 1, 2].map((i) => Math.max(c[i] - p[i], 0, p[i] - c[i + 3])));
const N = 4000;
function refer(coisas, solidos, a, b, r) {
  for (let k = 0; k <= N; k++) {
    const p = [0, 1, 2].map((i) => a[i] + ((b[i] - a[i]) * k) / N);
    const perto = coisas.filter((c) => dist(c.caixa, p) <= r + 0.05).sort((x, y) => dist(x.caixa, p) - dist(y.caixa, p));
    if (perto.length) return { id: perto[0].id, u: k / N, como: perto[0].confirmado ? 'quica' : 'crava', todos: perto.map((c) => c.id) };
    if (solidos.some((s) => dist(s, p) <= r)) return null;
  }
  return null;
}

console.log('1. O voo');
{
  const F = { id: 'frase', caixa: [0, 0, 4, 3, 3, 4.2] };
  const C = { id: 'conf', caixa: [0, 0, 6, 3, 3, 6.2], confirmado: true };
  const G = { id: 'outra', caixa: [0, 0, 8, 3, 3, 8.2] };
  const rocha = [0, 0, 2, 3, 3, 2.2];
  const v = (cs, ss, b = [1.5, 1.5, 10], a = [1.5, 1.5, 0]) => primeira(cs, ss, a, b, R);
  const q = (cs, ss) => {
    const r = v(cs, ss);
    return r && `${r.id} ${r.como}`;
  };
  check(q([F, C, G], [F.caixa, C.caixa, G.caixa]) === 'frase crava', 'crava na 1ª riscável que toca, e não nas de trás');
  check(q([C, G], [C.caixa, G.caixa]) === 'conf quica', 'riscada a 1ª (o eco a segura), passa por ela; e quica na CONFIRMADA');
  check(q([G], [C.caixa, G.caixa]) === null, 'uma coisa sem escrita na frente: nada (é a física que o faz quicar)');
  check(q([F], [rocha, F.caixa]) === null, 'a rocha na frente: nada');
  check(q([], []) === null, 'nada no caminho: nada');
  const posto = primeira([F], [F.caixa], [1.5, 1.5, 4 - R - 0.02], [1.5, 1.4, 4 - R - 0.02], R);
  check(posto?.id === 'frase' && posto.u === 0, 'posto com a mão, a dois centímetros dela, crava também');
  check(primeira([F], [F.caixa], [1.5, 1.5, 4 - R - FOLGA - 0.02], [1.5, 1.4, 4 - R - FOLGA - 0.02], R) === null, 'a sete centímetros, não');
}
{
  const r = dados(6);
  let [n, mal, crava, quica, nada] = [0, 0, 0, 0, 0];
  for (let k = 0; k < 9000; k++) {
    const cx = () => {
      const [x, y, z] = [r() * 8, r() * 4, r() * 8];
      return [x, y, z, x + 0.1 + r() * 3, y + 0.3 + r() * 3, z + 0.1 + r() * 0.6];
    };
    const coisas = [0, 1, 2, 3].map((i) => ({ id: 'abcd'[i], caixa: cx(), confirmado: r() < 0.3 }));
    const solidos = [...coisas.map((c) => c.caixa), cx(), cx()];
    const a = [r() * 10 - 1, r() * 5, r() * 10 - 1];
    const alvo = coisas[Math.floor(r() * 4)].caixa; // (metade dos voos mira uma das coisas)
    const b = r() < 0.5 ? [0, 1, 2].map((i) => alvo[i] + r() * (alvo[i + 3] - alvo[i])) : [r() * 10 - 1, r() * 5, r() * 10 - 1];
    if (solidos.some((s) => dist(s, a) <= R + 0.06)) continue; // (não se arremessa de dentro da pedra)
    n++;
    const j = primeira(coisas, solidos, a, b, R);
    const m = refer(coisas, solidos, a, b, R);
    // (de raspão, num passo só, as duas podem discordar por milímetros: aceita o que muda se a bola crescer ou encolher 4 mm)
    const igual = (!j && !m) || (j && m && Math.abs(j.u - m.u) < 0.004 && m.todos.concat(j.id).includes(j.id) && (j.id === m.id || m.todos.includes(j.id)));
    if (!igual) {
      const f = [-0.004, 0.004].map((e) => refer(coisas, solidos, a, b, R + e));
      if (!f.some((x) => (!j && !x) || (j && x && x.todos.includes(j.id)))) mal++;
    }
    j ? (j.como === 'crava' ? crava++ : quica++) : nada++;
  }
  check(mal === 0, `${n} voos sorteados: o jogo e a referência dizem o mesmo (${crava} cravam, ${quica} quicam, ${nada} nada)`);
  check(crava > 800 && quica > 300 && nada > 800, 'e os três casos aparecem muitas vezes');
}
check(encosta([0, 0, 0, 1, 1, 1], [-2, 0.5, 0.5], [2, 0.5, 0.5], 0.5).toFixed(3) === '0.375', 'o instante do toque sai da distância (raio 0,5: a meio metro da face)');

console.log('2. É, não é, espera');
{
  const T = [
    ['e', false, false, 'e'], ['e', false, true, 'e'], ['e', true, false, 'nao'], ['e', true, true, 'nao'],
    ['nao', true, false, 'nao'], ['nao', true, true, 'nao'], ['nao', false, false, 'e'], ['nao', false, true, 'espera'],
    ['espera', false, true, 'espera'], ['espera', false, false, 'e'], ['espera', true, true, 'nao'], ['espera', true, false, 'nao'],
  ];
  check(T.every(([a, r, d, q]) => segue(a, r, d) === q), 'a tabela inteira (12 casos)');
  const r = dados(9);
  let mal = 0;
  for (let k = 0; k < 2000; k++) {
    let e = 'e';
    let [risc, dentro] = [false, false];
    for (let t = 0; t < 40; t++) {
      if (r() < 0.3) risc = !risc;
      // (só se entra no que não é)
      if (r() < 0.3) dentro = dentro ? false : e !== 'e';
      const n = segue(e, risc, dentro);
      if (dentro && n === 'e') mal++; // voltou em cima de alguém
      if (!risc && !dentro && n !== 'e') mal++; // livre, e não voltou
      if (risc && n !== 'nao') mal++;
      e = n;
    }
  }
  check(mal === 0, '2000 histórias sorteadas: nunca volta em cima de alguém; livre, volta já; riscada, não é');
}

console.log('3. Quem está dentro');
{
  const L = [[0, 0, 0, 0.14, 4, 3]];
  const p = (x, y, z) => pessoaDentro(L, [x, y, z], 0.3, 1.75);
  check(p(0.07, 0, 1.5) && p(-0.25, 0, 1.5) && p(0.4, 0, 1.5), 'no meio dela, e com um ombro nela');
  check(!p(-0.31, 0, 1.5) && !p(0.45, 0, 1.5) && !p(0.07, 0, 3.4), 'encostado nela por fora: não (e a colisão deixa sair)');
  check(!p(0.07, 4, 1.5) && !pessoaDentro([[0, 3, 0, 0.14, 4, 3]], [0.07, 0, 1.5], 0.3, 1.75), 'em cima dela, ou por baixo de uma alta: não');
  check(caixaDentro(L, [-0.5, 0, 1, 0.6, 1, 2]) && !caixaDentro(L, [0.14, 0, 1, 1, 1, 2]) && !caixaDentro(L, [-0.5, 4, 1, 0.6, 5, 2]), 'uma pedra no vão dela a segura; encostada, ou pousada em cima, não');
}

console.log('4. Um dado, uma riscada; com o eco, duas');
{
  // o modelo dos portadores, da regra em texto (4, 6, 7 e 8): o dado e o eco são as únicas mãos. Todas as histórias de 6 gestos
  const COISAS = ['a', 'b'];
  let [max, vistos, mal] = [0, new Set(), 0];
  const risc = (s) => COISAS.filter((c) => s.dado === c || (s.eco === c && s.dado !== 'eco'));
  const chave = (s) => `${s.dado}|${s.eco}`;
  const anda = (s, n) => {
    vistos.add(chave(s));
    max = Math.max(max, risc(s).length);
    if (!n) return;
    const g = [];
    if (s.dado === null) {
      for (const c of COISAS) if (!risc(s).includes(c)) g.push({ ...s, dado: c });
      if (s.eco !== null) g.push({ ...s, dado: 'eco' });
    } else {
      g.push({ ...s, dado: null }); // recolhido
      g.push({ dado: null, eco: s.dado === 'eco' ? 'nada' : s.dado }); // recolhido com o DE NOVO na mão: o eco velho se desfaz; o novo segura o que o dado riscava
    }
    for (const t of g) {
      if (t.dado === null && t.eco === null && risc(t).length) mal++;
      anda(t, n - 1);
    }
  };
  anda({ dado: null, eco: null }, 6);
  check(max === 2, `nunca mais de duas coisas riscadas ao mesmo tempo (${vistos.size} situações)`);
  check(risc({ dado: 'eco', eco: 'a' }).length === 0, 'o dado no eco: o eco está ali, e o que ele riscava volta a ser');
  check(risc({ dado: null, eco: 'a' }).join() === 'a' && mal === 0, 'tirado o dado do eco, o eco volta a riscar; sem dado e sem eco, nada fica riscado');
  note('(o motor de verdade, com o teclado: tools/verify_nao_jogo.mjs)');
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
