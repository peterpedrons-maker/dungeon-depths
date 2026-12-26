// Verifica «QUASE SEM SOM» (capítulo 5, s15; o espelho; docs/cap5/puzzles.md §15). Lê o bloco SALA da sala (src/scene/rooms/c5quasesemsom.ts) e usa a MESMA
// regra do jogo (src/scene/espelhoRegra.js). Prova:
//   1. a planta e o lugar; 2. um arranjo só, contado por força bruta; 3. o espelho é fiel à língua (ACIMA refletido é ABAIXO) e dá na mesma conta;
//   4. os dois nichos são necessários; 5. as leituras erradas não abrem; 6. a sorte e a força bruta; 7. a constelação C11; 8. as palavras; 9. a régua.
// Uso: node tools/verify_c5_quasesemsom.mjs
import { abre, comeca, fechaC11, LUGARES, muda, tracos, troca, verdade } from '../src/scene/espelhoRegra.js';
import { chega, lerSala, plantaJogo, vocabulario } from './entao_modelo.mjs';
import { readFileSync } from 'node:fs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const { SALA, fonte } = lerSala('c5quasesemsom');
const src = readFileSync(new URL('../src/scene/rooms/c5quasesemsom.ts', import.meta.url), 'utf8');
const lex = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url), 'utf8'));
const G = Object.fromEntries((lex.words ?? lex).filter((w) => w.g).map((w) => [w.id, w.g]));
console.log(`(o bloco SALA de ${fonte})`);
const h = (s) => (s < 5400 ? `${Math.round(s / 60)} min` : s < 2 * 86400 ? `${(s / 3600).toFixed(1)} h` : `${Math.round(s / 86400)} dias`);
const L = SALA.linha;
const zDe = (l) => (l in SALA.nichos ? SALA.nichos[l] : L.z0 + 2 * +l * L.passo);
const linhaDe = (al) => Object.keys(al).sort((a, b) => al[b] - al[a]).map(Number);
const A = linhaDe(SALA.lanternas.cima);
const Bx = linhaDe(SALA.lanternas.baixo);

console.log('1. A planta e o lugar');
{
  const j = plantaJogo('Quase Sem Som');
  const m = SALA.mundo;
  const q = SALA.caixa;
  check(!!j && j.x === m.origem[0] && j.z === m.origem[1] && j.y === SALA.planta.nivel && j.saida.join() === `B,${m.saida.x}` && j.entrada.join() === `L,${m.entrada.z}`, 'a origem, a altura, a entrada e a porta são as da planta');
  check(Math.abs(q.X1 - q.X0 - 14.4) < 1e-6 && q.Z1 - q.Z0 === 22 && SALA.planta.teto === 10, 'a caixa é a da planta: 14,4 x 22 x 10 m');
  const [a, b, c, d] = SALA.patamar.rect;
  const e = SALA.patamar.escada;
  const vai = chega(q, [[a, b, c, d], [e.x0, d, e.x1, e.zLow]], [-5.9, e.zLow + 0.6]);
  const [cx, cz] = SALA.c11.meio;
  check(vai([m.saida.x, q.Z0 + 0.6], 0.3) && vai([3.2, -12], 0.3) && vai([cx, cz], 0.3) && vai([SALA.c11.nicho[0], -1.2], 0.3), 'do pé da escada chega-se à porta, à parede das palavras, aos anéis e ao nicho');
  const zs = LUGARES.map(zDe).sort((x, y) => x - y);
  const perto = Math.min(...zs.slice(1).map((z, i) => z - zs[i]));
  check(perto >= 1.2, `as casas da linha e os nichos ficam a ${perto.toFixed(2)} m uns dos outros: alvo fácil (na lousa-painel e de longe, com a mira que gruda)`);
  // do patamar, a reta até a imagem de cada peça só atravessa o chão que espelha
  const olho = [-6.0, 1 + 1.6, -14];
  const corta = (p) => olho.map((v, i) => v + ((p[i] - v) * olho[1]) / (olho[1] - p[1]));
  const imagens = [...LUGARES.map((l) => [7.1, -L.y, zDe(l)]), ...Object.entries(SALA.lanternas.baixo).map(([n, y]) => [SALA.lanternas.x, -y, SALA.lanternas.z[n]])];
  check(imagens.every((p) => { const [x, , z] = corta(p); return x > c + 0.05 && x < q.X1 && z > q.Z0 && z < q.Z1; }), 'da entrada, em pé, a reta até cada número e cada lanterna do reflexo passa pelo chão, e não pelo patamar');
  const alt = Object.values(SALA.lanternas.cima).concat(Object.values(SALA.lanternas.baixo)).sort((x, y) => x - y);
  check(alt.every((y, i) => !i || y === alt[i - 1] || y - alt[i - 1] >= 0.89), 'as lanternas diferem de 0,9 m ou mais: a ordem se vê');
}

console.log('2. Um arranjo só');
const perms = (a) => (a.length ? a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])) : [[]]);
const E0 = comeca(SALA);
const emCima = LUGARES.filter((l) => E0.cima[l] !== null);
const emBaixo = LUGARES.filter((l) => E0.baixo[l] !== null);
const mundos = (lugares, tem) => perms(tem).map((p) => Object.fromEntries(LUGARES.map((l) => [l, lugares.includes(l) ? p[lugares.indexOf(l)] : null])));
const CIMA = mundos(emCima, emCima.map((l) => E0.cima[l]));
const BAIXO = mundos(emBaixo, emBaixo.map((l) => E0.baixo[l]));
const TOTAL = CIMA.length * BAIXO.length;
{
  const c = CIMA.filter((m) => verdade(m, SALA.lanternas.cima));
  const b = BAIXO.filter((m) => verdade(m, SALA.lanternas.baixo));
  check(emCima.join('') === '01234x' && emBaixo.join('') === '01234y', 'o nicho x só tem pedra em cima; o y, só no reflexo');
  check(c.length === 1 && b.length === 1 && abre(SALA, { cima: c[0], baixo: b[0] }), `de ${TOTAL.toLocaleString('pt-BR')} arranjos (${CIMA.length} em cima × ${BAIXO.length} no reflexo), abre 1: em cima ${A.join(' ')}, no reflexo ${Bx.join(' ')}`);
  check(!verdade(E0.cima, SALA.lanternas.cima) && !verdade(E0.baixo, SALA.lanternas.baixo), 'no começo, nenhuma das duas linhas diz a verdade');
  const dif = LUGARES.filter((l) => E0.cima[l] !== null && E0.baixo[l] !== null && E0.cima[l] !== E0.baixo[l]);
  check(dif.length === 1, `e o reflexo parece fiel: uma pedra só mostra outro número (a ${+dif[0] + 1}ª: ${E0.cima[dif[0]]} em cima, ${E0.baixo[dif[0]]} embaixo)`);
}

console.log('3. O espelho é fiel à língua');
const vira = (g) => {
  const v = (k) => k + (k < 3 ? 6 : k > 5 ? -6 : 0);
  return { ...g, ...(g.p && { p: g.p.map(v).sort() }), ...(g.l && { l: g.l.map(([a, b]) => [v(a), v(b)]) }) };
};
const traco = (l) => (l ?? []).map(([a, b]) => (a < b ? `${a}-${b}` : `${b}-${a}`)).sort().join();
const igual = (a, b) => [...(a.p ?? [])].sort().join() === [...(b.p ?? [])].sort().join() && traco(a.l) === traco(b.l) && (a.ring ?? []).join() === (b.ring ?? []).join();
{
  check(igual(vira(G.acima), G.abaixo), 'ACIMA virado no chão é ABAIXO, risco por risco');
  check(igual(vira(G.conf), G.conf) && [0, 1, 4, 5].every((n) => igual(vira(G[`n${n}`]), G[`n${n}`])), 'CONFIRMADO, ZERO, UM, QUATRO e CINCO são iguais a si mesmos');
  check([2, 3].every((n) => vira(G[`n${n}`]).p.length === n), 'DOIS e TRÊS viram a outra diagonal, com os mesmos pontos (como no dado)');
  // como se vê: a imagem fica a -y. «n ABAIXO m» no reflexo ⇔ -y(n) < -y(m) ⇔ y(n) > y(m): é a conta da regra
  const veAbaixo = Bx.slice(1).every((n, i) => -SALA.lanternas.baixo[Bx[i]] < -SALA.lanternas.baixo[n]);
  check(veAbaixo, 'lida como se vê (ABAIXO, com as lanternas penduradas para baixo) ou como se estivesse em cima, a linha do reflexo é a mesma');
}

console.log('4. Os dois nichos são necessários');
// a distância (em trocas) de todo arranjo até o que abre
const SOL = { cima: Object.fromEntries(LUGARES.map((l) => [l, l === 'x' ? 3 : l === 'y' ? null : A[+l]])), baixo: Object.fromEntries(LUGARES.map((l) => [l, l === 'x' ? null : l === 'y' ? 2 : Bx[+l]])) };
const chave = (e) => LUGARES.map((l) => e.cima[l] ?? '_').join('') + LUGARES.map((l) => e.baixo[l] ?? '_').join('');
const pares = LUGARES.flatMap((a, i) => LUGARES.slice(i + 1).map((b) => [a, b]));
// (o estado em 14 letras: 7 lugares em cima, 7 no reflexo; a conta é a de `troca`, conferida contra ela logo abaixo)
const vai = (k, i, j) => {
  const v = k.split('');
  for (const o of [0, 7]) if (v[o + i] !== '_' && v[o + j] !== '_') [v[o + i], v[o + j]] = [v[o + j], v[o + i]];
  return v.join('');
};
const alcanca = (de, ps) => {
  const P = ps.map((p) => p.map((l) => LUGARES.indexOf(l)));
  const D = new Map([[chave(de), 0]]);
  let F = [chave(de)];
  for (let d = 1; F.length; d++) {
    const g = [];
    for (const e of F)
      for (const [i, j] of P) {
        const k = vai(e, i, j);
        if (!D.has(k)) {
          D.set(k, d);
          g.push(k);
        }
      }
    F = g;
  }
  return D;
};
check(pares.every(([a, b]) => vai(chave(E0), LUGARES.indexOf(a), LUGARES.indexOf(b)) === chave(troca(comeca(SALA), a, b))), 'a busca usa a mesma troca da sala');
const D = alcanca(E0, pares);
{
  check(abre(SALA, SOL) && D.size === TOTAL, `trocando, chega-se a todos os ${D.size.toLocaleString('pt-BR')} arranjos: nenhum começo ruim, nada trava`);
  note(`do começo à resposta, ${D.get(chave(SOL))} trocas no mínimo (${2 * D.get(chave(SOL))} toques)`);
  for (const f of ['x', 'y']) {
    const s = alcanca(E0, pares.filter((p) => !p.includes(f)));
    check(!s.has(chave(SOL)), `sem usar o nicho ${f}, a resposta não se alcança (${s.size} arranjos)`);
  }
  check(!muda(E0, 'x', 'y') && muda(E0, 'x', '0') && muda(E0, 'y', '0'), 'entre os dois nichos nada muda (o dado quica); cada um com a linha, muda um mundo só');
  const so = (a, b) => { const e = troca(comeca(SALA), a, b); return [chave(e).slice(0, 7) !== chave(E0).slice(0, 7), chave(e).slice(7) !== chave(E0).slice(7)]; };
  check(so('x', '2').join() === 'true,false' && so('y', '2').join() === 'false,true' && so('1', '2').join() === 'true,true', 'pelo x muda só em cima; pelo y, só no reflexo; de casa para casa, nos dois');
}

console.log('5. As leituras erradas não abrem');
{
  const poe = (c, b) => ({ cima: { ...SOL.cima, ...Object.fromEntries(c.map((n, i) => [i, n])) }, baixo: { ...SOL.baixo, ...Object.fromEntries(b.map((n, i) => [i, n])) } });
  check(!abre(SALA, poe(A, A.map((n) => (n === 2 ? 3 : n)))), 'só a linha de cima certa, e o reflexo fiel a ela: recusa');
  check(!abre(SALA, poe(A, [...Bx].reverse())), 'a linha do reflexo lida com ACIMA (a de cima na tela primeiro): recusa');
  check(!abre(SALA, poe([...A].reverse(), [...Bx].reverse())), 'as duas ao contrário: recusa');
  // quem arruma a parede sem os nichos do reflexo: a melhor linha de cima deixa a de baixo errada
  const soX = alcanca(E0, pares.filter((p) => !p.includes('y')));
  const certas = [...soX.keys()].filter((k) => k.slice(0, 5) === A.join(''));
  check(certas.length > 0 && !certas.some((k) => k.slice(7, 12) === Bx.join('')), `quem só arruma a parede acha ${certas.length} arranjos com a linha de cima certa; em nenhum a do reflexo está certa`);
}

console.log('6. A sorte e a força bruta');
let F = 0;
{
  const C = SALA.custo;
  const T = C.pensar;
  const tenta = 2 * C.troca + C.porta + C.recusa;
  const forca = (TOTAL / 2) * tenta;
  check(1 / TOTAL <= 1 / 1000, `às cegas: 1 em ${TOTAL.toLocaleString('pt-BR')}; testar tudo, ${h(forca)} em média`);
  // quem já arrumou a parede e sabe que o reflexo conta, mas não lê o reflexo: 720 linhas
  const meia = (720 / 2) * tenta;
  check(meia / T >= 5, `quem acerta em cima e chuta o reflexo: 1 em 720, ${h(meia)} em média, ${(meia / T).toFixed(1)} vezes o tempo de pensar (${h(T)})`);
  note('(ponto fraco, dito como é: quem já viu as duas linhas e só hesita no sentido da leitura do reflexo tem 2 respostas a testar)');
  F = forca / T >= 5 ? 3 : 1;
}

console.log('7. A constelação C11 (a gema 3)');
{
  const K = SALA.c11;
  const pts = [...new Set(K.tracos.flat())].sort();
  check(pts.join() === '1,3,5,7' && K.so === 4, 'cinco estrelas: quatro pontas (1, 3, 5, 7) e uma sozinha no meio (4), diferente das outras');
  const serve = Object.entries(G).filter(([, g]) => !g.s && [...(g.p ?? [])].sort().join() === '1,3,4,5,7').map(([w]) => w).sort();
  check(serve.join() === 'mais,ver' && !(G.mais.l ?? []).length, 'no léxico, só duas palavras têm esses cinco pontos: MAIS, que não tem traço nenhum, e VER: quem risca escreve VER');
  check(traco(G.ver.l) === K.tracos.map(([a, b]) => (a < b ? `${a}-${b}` : `${b}-${a}`)).sort().join(), 'e os traços pedidos são os dela');
  check(igual(vira(G.ver), { ...G.ver, l: vira(G.ver).l }) && traco(vira(G.ver).l) === traco(G.ver.l), 'VER é igual ao seu reflexo: vista de cima ou de baixo, a mesma palavra');
  check(['13751', '15731', '37513', '57315', '73157'].every((r) => fechaC11(SALA, [...r])), 'vale começar por qualquer ponta e em qualquer sentido');
  check(!fechaC11(SALA, [...'1735']) && !fechaC11(SALA, [...'1375']) && !fechaC11(SALA, [...'345']) && !fechaC11(SALA, null), 'a cruz, o losango aberto e a reta: não');
  check(fechaC11(SALA, [...'137513']) && tracos([...'137513']).length === 4, 'repassar um traço já feito não estraga');
  const k = (K.fundo + K.olho) / K.olho;
  const [x0, z0] = K.meio;
  const longe = K.passo * k;
  check(x0 - longe > SALA.caixa.X0 + 0.3 && x0 + longe < SALA.caixa.X1 - 0.3 && z0 + longe < SALA.caixa.Z1 - 0.3 && z0 - longe > SALA.caixa.Z0, `as estrelas (a ${K.fundo} m por baixo do chão) cabem na sala refletida, e do anel do meio cada uma cai dentro do anel dela`);
  check(/soCima|esp,\n\s+new THREE\.OctahedronGeometry/.test(src) && !/kit\.group,[^\n]*OctahedronGeometry/.test(src), 'elas existem só no grupo do reflexo');
}

console.log('8. As palavras');
{
  const Voc = vocabulario();
  const usa = [...new Set([...SALA.verga, ...SALA.c11.verga, L.fixa, K_ver(), 'n0', 'n1', 'n2', 'n3', 'n4', 'n5'])].filter((w) => w !== 'seguir');
  const DO5 = ['acima', 'abaixo']; // (os achados da s5, nas teclas da máquina: verify_orcamento confere)
  const falta = usa.filter((w) => !DO5.includes(w) && !Voc.get(w)?.fortes);
  check(!falta.length, `tudo o que a sala pede já foi ensinado (${usa.join(', ')}; ENTÃO é a face 5)${falta.length ? `; FALTAM ${falta.join(', ')}` : ''}`);
  check(SALA.verga.at(-1) === 'conf' && SALA.c11.verga.at(-1) === 'conf', 'as duas frases que abrem acabam em CONFIRMADO');
  check(!/lancar|juiz|boato|"mem"/.test(JSON.stringify(SALA)), 'nem LANÇAR, nem o Juiz; nem BOATO (que no espelho se leria MEMÓRIA)');
  function K_ver() {
    return SALA.c11.palavra;
  }
}

console.log('9. A ficha da régua');
{
  const f = { I: 3, O: 2, M: 2, Inf: 2, F };
  const t = Object.values(f).reduce((a, b) => a + b, 0);
  check(t >= 10 && t <= 12, `I ${f.I} · O ${f.O} · M ${f.M} · Inf ${f.Inf} · F ${f.F} = ${t}: faixa 3 (10 a 12)`);
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
