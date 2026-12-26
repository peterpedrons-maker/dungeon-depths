// Verifica «FRIO NOS PÉS» (capítulo 5, s3; a balança que não pode pender; docs/cap5/puzzles.md §3). Lê o bloco SALA da sala
// (src/scene/rooms/c5frionospes.ts). Prova:
//   1. a planta e o chão; aonde o jogador chega; o segredo separado do resto do chão;
//   2. uma história só: com QUALQUER conjunto de trechos, quantas corridas forem e o peso em qualquer prato a qualquer hora, só há uma ordem de quedas
//      que põe as seis pedras embaixo sem o prato encostar e acaba nivelada; e ela se desenha com um traço só;
//   3. a ideia é necessária: sem o peso, com o peso cedo demais, uma pedra por vez, sem o chão (só a conta);
//   4. a sorte e a força bruta; 5. o segredo (a gema); 6. as palavras; 7. a ficha da régua.
// Uso: node tools/verify_c5_frionospes.mjs
import { empurrao } from '../src/scene/entaoRegra.js';
import { V, cadeia, chega, confereChao, dados, grafo, lerSala, plantaJogo, salaDe, vocabulario } from './entao_modelo.mjs';
import { readFileSync } from 'node:fs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const { SALA, fonte } = lerSala('c5frionospes');
console.log(`(o bloco SALA de ${fonte})`);
const S = salaDe(SALA);
const JAN = SALA.balanca.janela;
const DADO = SALA.balanca.dado;
const val = new Map(SALA.cachos.map((c) => [c.id, c.lado === 'crime' ? c.n : -c.n])); // + = CRIME
const nome = (id) => `${SALA.cachos.find((c) => c.id === id).lado.toUpperCase()} ${Math.abs(val.get(id))}`;
const PINOS = SALA.cachos.filter((c) => !c.gema).map((c) => c.id);
const SETE = SALA.cachos.find((c) => c.gema).id;
const min = (s) => (s < 5400 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(1)} h`);

console.log('1. A planta e o chão');
{
  const j = plantaJogo('Frio nos Pés');
  check(!!j && j.x === SALA.mundo.origem[0] && j.z === SALA.mundo.origem[1] && j.y === SALA.planta.nivel && j.saida[0] === 'F' && j.saida[1] === SALA.mundo.saida.x && j.entrada[0] === 'L' && j.entrada[1] === SALA.mundo.entrada.z, 'a origem, a altura, a entrada e a saída são as de src/scene/planta_cap5.json');
}
const G = confereChao(SALA, S, check, empurrao);
check([...G].every(([, v]) => v.every((x) => x.m >= 2 && x.m % 2 === 0)), 'todos os trechos têm 2 m ou mais, e pares: duas quedas ou são juntas ou têm 0,8 s entre elas; nenhum quase decide');
{
  const pat = SALA.patamar;
  const b = SALA.balanca;
  const bloco = [pat.rect[0], pat.rect[1], pat.rect[2], pat.degraus.zLow];
  const pr = [b.pena, b.crime].map((x) => [x - b.meiaX, b.z - b.meiaZ, x + b.meiaX, 0]);
  const n = SALA.gema.nicho;
  const nic = [n[0], n[2] - 0.5, n[0] + 0.45, n[2] + 0.5];
  const vai = chega(SALA.caixa, [bloco, ...pr, nic], [-5.7, pat.degraus.zLow - 0.4]);
  check(vai(SALA.corrente, 0.6) && SALA.paradas.filter((p) => p.id !== SETE).every((p) => vai(p.p, 0.1)), 'do pé da escada o jogador chega à corrente, a todas as paradas e à placa atrás do patamar');
  check(vai([SALA.mundo.saida.x, -0.35], 0.1) && [b.pena, b.crime].every((x) => vai([x, b.z - b.meiaZ - 0.4], 0.2)) && vai([n[0] + 1, n[2]], 0.2), 'e à porta, por baixo do travessão, à frente dos dois pratos e do nicho');
  const vis = new Set(['C']);
  const fila = ['C'];
  while (fila.length) for (const x of G.get(fila.pop())) if (!vis.has(x.id)) vis.add(x.id), fila.push(x.id);
  check(!vis.has('PL') && !vis.has(SETE) && PINOS.every((p) => vis.has(p)), 'a corrente alcança os seis pinos à vista; o chão do segredo não se liga ao dela');
}

// ── A BUSCA ── todas as ordens de quedas possíveis. Uma corrida = a luz sai da corrente por um conjunto QUALQUER de trechos (mais do que o jogador
// pode desenhar); o pino que já caiu apaga a luz; cada anel e cada pino acontecem uma vez por corrida. Entre duas quedas quaisquer, e entre as
// corridas, o jogador pode pôr ou tirar o peso (2) de qualquer prato, se a balança deixar. `op`: { pesos, geo, sete, folhas }
const nos = ['C', ...SALA.paradas.map((p) => p.id).filter((id) => id !== 'C' && id !== 'PL' && id !== SETE)];
const ix = new Map(nos.map((id, i) => [id, i]));
const sai = nos.map((id) => G.get(id).filter((x) => ix.has(x.id)).map((x) => [ix.get(x.id), x.m]));
const pinoBit = nos.map((id) => (PINOS.includes(id) ? 1 << PINOS.indexOf(id) : 0));
const B7 = 1 << PINOS.length;
const soma = (F) => PINOS.reduce((s, id, i) => s + (F & (1 << i) ? val.get(id) : 0), 0) + (F & B7 ? val.get(SETE) : 0);
const CHEIO = B7 - 1;
function ordens({ pesos = [-DADO, 0, DADO], balanca = true, sete = false, folhas = false } = {}) {
  const cabe = (F, w) => !balanca || Math.abs(soma(F) + w) <= JAN;
  const fecha = (F, W) => {
    const R = new Set(W);
    for (let mudou = true; mudou; ) {
      mudou = false;
      for (const w of [...R]) for (const v of pesos) if (Math.abs(v - w) === DADO && !R.has(v) && cabe(F, v)) R.add(v), (mudou = true);
    }
    return [...R].sort((a, b) => a - b);
  };
  const cai = (F, W, g) => {
    const F2 = F | g;
    const W2 = W.filter((w) => cabe(F2, w));
    return W2.length ? [F2, fecha(F2, W2)] : null;
  };
  const m1 = new Map();
  const m2 = new Map();
  // o que ainda vem depois do estado (F, W): um conjunto de caudas, cada queda = os bits dos pinos dela em base 36, separadas por ponto
  const corridas = (F, W) => {
    const k = `${F}|${W}`;
    if (m1.has(k)) return m1.get(k);
    const out = new Set();
    m1.set(k, out);
    if ((F & CHEIO) === CHEIO && (!sete || F & B7)) {
      if (!balanca || W.some((w) => soma(F) + w === 0)) out.add('');
      if (!folhas) return out;
    }
    let vis = 0;
    nos.forEach((_, i) => F & pinoBit[i] && (vis |= 1 << i));
    for (const c of luz(vis, [[0, 0]], F, W, false)) out.add(c);
    if (sete && !(F & B7)) {
      const r = cai(F, W, B7);
      if (r) for (const c of corridas(...r)) out.add(`${B7.toString(36)}.${c}`);
      else if (folhas) out.add(`${B7.toString(36)}!`);
    }
    if (folhas && !out.size) out.add('beco');
    return out;
  };
  const luz = (vis, pend, F, W, andou) => {
    if (!pend.length) return andou ? corridas(F, W) : new Set();
    pend.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const t0 = pend[0][0];
    const k = `${vis}|${F}|${W}|${andou}|${pend.map(([t, n]) => `${t - t0}:${n}`)}`;
    if (m2.has(k)) return m2.get(k);
    const novos = [...new Set(pend.filter(([t, n]) => t === t0 && !(vis & (1 << n))).map(([, n]) => n))];
    const resto = pend.filter(([t]) => t !== t0).map(([t, n]) => [t - t0, n]);
    let v2 = vis;
    let g = 0;
    for (const n of novos) (v2 |= 1 << n), (g |= pinoBit[n]);
    const out = new Set();
    const r = g ? cai(F, W, g) : [F, W];
    const pre = g ? `${g.toString(36)}.` : '';
    if (!r) folhas && out.add(`${g.toString(36)}!`);
    else {
      const s = novos.flatMap((n) => sai[n].filter(([x]) => !(v2 & (1 << x))).map(([x, m]) => [m, x]));
      for (let q = 0; q < 1 << s.length; q++) for (const c of luz(v2, [...resto.map((x) => [...x]), ...s.filter((_, j) => q & (1 << j)).map((x) => [...x])], ...r, andou || !!g)) out.add(pre + c);
    }
    m2.set(k, out);
    return out;
  };
  return corridas(0, fecha(0, [0]));
}
const le = (s) => s.split('.').filter(Boolean).map((g) => {
  const b = parseInt(g, 36);
  return [...PINOS, SETE].filter((_, i) => b & (1 << i));
});
const diz = (s) => le(s).map((g) => g.map(nome).join(' + ')).join(' · ');

console.log('2. Uma história só');
const certas = [...ordens()];
check(certas.length === 1, `as seis embaixo, sem o prato encostar, e nivelada no fim: ${certas.length} ordem de quedas (${certas.map(diz).join(' | ')})`);
const [R1, R2] = [SALA.solucao.corrida1, SALA.solucao.corrida2];
const metros = (r) => r.slice(1).reduce((s, id, k) => s + (G.get(r[k]).find((x) => x.id === id)?.m ?? NaN), 0);
const corrida = (rs, caidos) => {
  const g = new Map();
  for (const a of cadeia(S, rs, [{ id: 'C', t: 0 }], caidos)) if (PINOS.includes(a.id)) {
    const m = Math.round(a.t * V * 1e4) / 1e4;
    g.set(m, [...(g.get(m) ?? []), a.id]);
  }
  return [...g].map(([m, ids]) => ({ m, ids }));
};
{
  check(metros(R1) > 0 && metros(R2) > 0 && R1.length <= 24 && R2.length <= 24, `a solução se desenha: ${R1.length - 1} empurrões (${metros(R1)} m) e ${R2.length - 1} empurrões (${metros(R2)} m), cada corrida um traço só; o rastro guarda 24 paradas`);
  const a = corrida([R1], []);
  const b = corrida([R2], ['C1']);
  const h = [...a, ...b].map((x) => x.ids.slice().sort());
  check(JSON.stringify(h) === JSON.stringify(le(certas[0]).map((g) => g.slice().sort())), `no modelo do ENTÃO, ela dá essa mesma história: ${a.map((x) => `${x.m} m, ${x.ids.map(nome).join(' + ')}`).join('; ')}; depois do peso: ${b.map((x) => `aos ${x.m} m, ${x.ids.map(nome).join(' + ')}`).join('; ')}`);
  let d = 0;
  const conta = [];
  for (const x of a) conta.push((d += x.ids.reduce((s, id) => s + val.get(id), 0)));
  conta.push((d -= DADO));
  for (const x of b) conta.push((d += x.ids.reduce((s, id) => s + val.get(id), 0)));
  check(conta.every((x) => Math.abs(x) <= JAN) && d === 0, `a diferença (CRIME menos PENA) anda 0, ${conta.join(', ')}: nunca passa de ${JAN}`);
}

console.log('3. A ideia é necessária');
{
  check(ordens({ pesos: [0] }).size === 0, 'sem o peso em prato nenhum: não há resposta (as pedras são 8 contra 6)');
  check(ordens({ pesos: [0, DADO] }).size === 0, 'com o peso só no prato do CRIME: não há resposta');
  check(DADO > JAN, 'o peso posto primeiro, com a balança vazia, faz o prato encostar (é a tentação do capítulo 2)');
  check(Math.max(...PINOS.map((id) => Math.abs(val.get(id)))) > 2 * JAN, `CRIME CINCO sozinho não cabe em momento nenhum: a janela inteira tem ${2 * JAN}, e o peso no prato não muda o tamanho do salto`);
  // só a conta, sem o chão: qualquer grupo pode cair junto, em qualquer ordem
  const conta = (F, W) => {
    if (F === CHEIO) return W.some((w) => soma(F) + w === 0) ? 1 : 0;
    let n = 0;
    for (let g = 1; g <= CHEIO; g++) {
      if (g & F) continue;
      const W2 = new Set(W.filter((w) => Math.abs(soma(F | g) + w) <= JAN));
      if (!W2.size) continue;
      for (let m = true; m; ) {
        m = false;
        for (const w of [...W2]) for (const v of [w - DADO, w + DADO]) if (Math.abs(v) <= DADO && !W2.has(v) && Math.abs(soma(F | g) + v) <= JAN) W2.add(v), (m = true);
      }
      n += conta(F | g, [...W2]);
    }
    return n;
  };
  const n = conta(0, [0]);
  check(n >= 10, `só a conta (esquecendo o chão) deixa ${n} ordens; o chão deixa uma: as duas metades são precisas`);
  check(!G.get('P3').some((x) => x.id !== 'P2'), 'a PENA TRÊS só se alcança por cima do pino da PENA DOIS: caído o DOIS numa corrida, a luz não chega mais ao TRÊS');
  for (const [r, ant, t] of [
    [['C', 'm1', 'm2', 'P2', 'P3'], [], 'começar pela PENA'],
    [['C', 'm7', 'C5'], [], 'CRIME CINCO sozinho'],
    [['C', 'm7', 'C5', 'm7', 'C', 'm1', 'm2', 'P2', 'P3'], ['C1'], 'CINCO contra DOIS e TRÊS, esquecendo que a luz leva 4 m do DOIS ao TRÊS'],
  ]) {
    let d = ant.reduce((s, id) => s + val.get(id), 0) - (ant.length ? DADO : 0);
    const passo = corrida([r], ant).map((x) => (d += x.ids.reduce((s, id) => s + val.get(id), 0)));
    check(passo.some((x) => Math.abs(x) > JAN), `armadilha, ${t}: a diferença vai a ${passo.join(', ')}; o prato encosta`);
  }
}

console.log('4. A sorte e a força bruta');
const c = SALA.custo;
const pensar = c.pensar * 60;
let F = 0;
{
  const todas = ordens({ balanca: false });
  // (cada história e o momento do peso: antes de tudo, depois de cada queda ou nunca, num dos dois pratos)
  let N = 0;
  for (const s of todas) N += 1 + 2 * le(s).length;
  check(N >= 1000, `histórias diferentes que o chão permite: ${todas.size}; com o momento e o prato do peso, ${N}; uma serve: p1 = 1 em ${N} (a régua: no máximo 1 em 1000)`);
  const arv = [...ordens({ folhas: true })].filter((s) => s.endsWith('!') || s.endsWith('beco'));
  // o testador que não faz a conta mas guarda o que deu certo: experimenta as folhas uma a uma (cada recusa devolve a sala inteira)
  const passos = arv.map((s) => s.replace('beco', '').split(/[.!]/).filter(Boolean).length);
  const custo = passos.reduce((s, n) => s + c.voltar + n * (c.corrida + 4 * c.empurrao) + (n > 1 ? c.peso : 0), 0) / 2;
  note(`quem testa sem fazer a conta, guardando o que não encostou: ${arv.length} maus fins diferentes, em média metade antes de acertar`);
  F = custo >= 5 * pensar ? 3 : custo >= 3 * pensar ? 2 : 1;
  check(custo >= 5 * pensar, `são ~${Math.round(arv.length / 2)} tentativas e ~${min(custo)}; pensar, ~${c.pensar} min (${(custo / pensar).toFixed(1)} vezes; a régua pede 5)`);
  // ao acaso: empurrões ao acaso, 2 corridas do tamanho certo (amostra)
  const r = dados(53);
  const M = 200000;
  let ok1 = 0;
  let ok2 = 0;
  const anda = (n) => {
    const ids = ['C'];
    while (ids.length < n) {
      const s = G.get(ids.at(-1));
      ids.push(s[Math.floor(r() * s.length)].id);
    }
    return ids;
  };
  const igual = (h, q) => JSON.stringify(h.map((x) => x.ids.slice().sort())) === q;
  const [q1, q2] = [corrida([R1], []), corrida([R2], ['C1'])].map((h) => JSON.stringify(h.map((x) => x.ids.slice().sort())));
  for (let i = 0; i < M; i++) {
    if (igual(corrida([anda(R1.length)], []), q1)) ok1++;
    if (i % 2 === 0 && igual(corrida([anda(R2.length)], ['C1']), q2)) ok2++;
  }
  check(ok2 <= 5, `empurrar ao acaso (amostra de ${M / 2} e ${M}): a 2ª corrida saiu certa ${ok2} vezes em ${M / 2}; a 1ª, ${ok1} em ${M}`);
}

console.log('5. O segredo (a gema)');
{
  const com = [...ordens({ sete: true, pesos: [-DADO, 0, DADO] })].filter((s) => le(s).some((g) => g.includes(SETE)));
  check(soma(CHEIO | B7) === 0 && soma(CHEIO) === DADO, 'com o sétimo cacho as pedras se igualam sozinhas (8 e 8): ele pesa o que o dado pesava');
  check(com.length >= 1 && com.every((s) => le(s).filter((g) => !g.includes(SETE)).map((g) => g.join()).join('|') === le(certas[0]).map((g) => g.join()).join('|')), `quem solta o sétimo no meio da sala: ${com.length} ordem(ns), e as outras seis caem como antes (${com.map(diz).join(' | ')})`);
  check(Math.abs(val.get(SETE)) > JAN, 'solto primeiro, ele faz o prato encostar: achar o pino e gastá-lo logo é a recusa');
  check(G.get('PL').length === 1 && G.get('PL')[0].id === SETE && G.get(SETE).length === 1, 'só a placa chega ao pino dele, e só o pino à placa: nenhum rastro da sala o solta sem querer');
  // o que é preciso para o soltar: rastro da placa ao pino, segurado pelo eco (o dado tem de pesar na placa)
  const h = cadeia(S, [['PL', SETE]], [{ id: 'PL', t: 0 }]).map((x) => x.id);
  check(h.includes(SETE), 'pôr o dado de Peso na placa a faz acontecer, e a luz vai ao pino (o eco segura o rastro)');
  // e depois da sala resolvida ainda dá: a placa não depende da corrente nem dos outros pinos
  check(cadeia(S, [['PL', SETE]], [{ id: 'PL', t: 0 }], PINOS).some((x) => x.id === SETE), 'depois de resolvida a sala ainda se pega: soltar o sétimo e tirar o dado do prato');
  // a vista: do lado de lá do patamar vê-se o pino; de qualquer lugar ao sul da face norte dele, não
  const vao = SALA.patamar.vao;
  const alvo = SALA.paradas.find((p) => p.id === SETE).p;
  const ve = (x, z, olho = 1.6) => {
    if (z >= vao[1] - 0.3) return false;
    const u = (vao[1] - z) / (alvo[1] - z);
    const [cx, cy] = [x + (alvo[0] - x) * u, olho + (0.12 - olho) * u];
    return cx > vao[0] && cx < vao[2] && cy < vao[4];
  };
  let n = 0;
  let t = 0;
  for (let x = SALA.caixa.X0 + 0.35; x < SALA.caixa.X1 - 0.3; x += 0.25) for (let z = SALA.caixa.Z0 + 0.35; z < -3; z += 0.25) {
    if (x < SALA.patamar.rect[2] + 0.3 && z > SALA.patamar.rect[1] - 0.3 && z < SALA.patamar.degraus.zLow + 0.3) continue;
    t++;
    if (ve(x, z)) n++;
  }
  check(n > 0 && n / t < 0.05, `o pino dele só se vê de ${n} de ${t} lugares do chão (${((100 * n) / t).toFixed(1)}%), todos atrás do patamar; da placa ele se vê: ${ve(-7, -17.5) ? 'sim' : 'NÃO'}`);
  check(ve(-7, -17.5), 'de pé atrás da placa, o jogador mira o pino no vão');
  const gems = readFileSync(new URL('../src/story/gems.ts', import.meta.url), 'utf8');
  check(gems.includes(`{ id: '${SALA.gema.id}', chapter: 5, room: 'Frio nos Pés'`), `a gema «${SALA.gema.id}» está em src/story/gems.ts, no capítulo 5`);
}

console.log('6. As palavras');
{
  const Voc = vocabulario();
  const pede = [...new Set(SALA.cachos.flatMap((k) => [k.lado, `n${k.n}`]))];
  const mal = pede.filter((w) => !Voc.get(w) || Voc.get(w).vezes < 2 || !Voc.get(w).fortes);
  check(!mal.length, `toda palavra da sala já foi ensinada (${pede.join(', ')})${mal.length ? `; FALTAM ${mal.join(', ')}` : ''}`);
}

console.log('7. A ficha da régua');
{
  const f = { I: 3, O: 2, M: 2, Inf: 2, F };
  const t = Object.values(f).reduce((a, b) => a + b, 0);
  check(t >= 10 && t <= 12, `I ${f.I} · O ${f.O} · M ${f.M} · Inf ${f.Inf} · F ${f.F} = ${t}: faixa 3 (10 a 12)`);
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
