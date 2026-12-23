// Verifica «FERRO-VELHO» (capítulo 5, s5, chave «Ferrugem»; a máquina que obedece a frases; docs/cap5/puzzles.md §5). Lê o bloco SALA da sala
// (src/scene/rooms/c5ferrovelho.ts) e usa a MESMA regra do jogo (src/scene/torreRegra.js). Prova:
//   1. a planta e o chão; 2. uma ordem só, entre as 5040; cada calha e cada grade são necessárias; 3. a ordem se DEDUZ, sem palpite;
//   4. os dentes: cabem exatamente as frases certas, e só com as DUAS palavras; 5. as armadilhas; 6. a sorte e a força bruta;
//   7. as peças cabem (as bolas nos vãos, as calhas umas entre as outras); 8. o painel; 9. as palavras; 10. a ficha da régua.
// Uso: node tools/verify_c5_ferrovelho.mjs
import { cai, certa, manda, passa } from '../src/scene/torreRegra.js';
import { chega, dados, lerSala, plantaJogo, vocabulario } from './entao_modelo.mjs';
import { readFileSync } from 'node:fs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const { SALA, fonte } = lerSala('c5ferrovelho');
console.log(`(o bloco SALA de ${fonte})`);
const { calhas: CS, bolas: BS, comeco: INI, dentes: K } = SALA;
const C = new Map(CS.map((c) => [c.id, c]));
const NOME = { n0: 'ZERO', n1: 'UM', n2: 'DOIS', n3: 'TRÊS', n4: 'QUATRO', n5: 'CINCO' };
const nm = (id) => NOME[C.get(id).n] ?? '(sem nome)';
const lista = (o) => o.map(nm).join(', ');
const COM = CS.filter((c) => c.n).map((c) => c.id);
const h = (s) => (s < 5400 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(1)} h`);
function* perms(a) {
  if (a.length < 2) return yield a;
  for (let i = 0; i < a.length; i++) for (const p of perms([...a.slice(0, i), ...a.slice(i + 1)])) yield [a[i], ...p];
}
const TODAS = [...perms(CS.map((c) => c.id))];
const certas = (cs = CS, bs = BS) => TODAS.filter((o) => certa(cs, o, bs));
const boas = (o) => BS.filter((b) => cai(CS, o, b).col === b.taca).length;

console.log('1. A planta e o chão');
{
  const j = plantaJogo('Ferrugem');
  const m = SALA.mundo;
  check(!!j && j.x === m.origem[0] && j.z === m.origem[1] && j.y === SALA.planta.nivel && j.saida.join() === `R,${m.saida.z}` && j.entrada.join() === `R,${m.entrada.z}`, 'a origem, a altura, a entrada e a porta são as da planta aprovada (x 20 a 36, y 76 a 94, chão -106)');
  const q = SALA.caixa;
  check(q.X1 - q.X0 === 16 && q.Z1 - q.Z0 === 18 && SALA.planta.teto === 8, 'a caixa é a da planta: 16 x 18 x 8 m');
  const p = SALA.patamar;
  const b = SALA.bancada;
  const t = SALA.torre;
  const cp = SALA.contrapeso;
  const blocos = [
    [p.rect[0], p.rect[1], p.rect[2], p.degraus.zLow],
    [-t.meia - 0.11, -2.25, t.meia + 0.11, 0],
    [-b.meia, b.z0, b.meia, b.z1],
    [cp.x - 0.56, -0.85, cp.x + 0.36, 0],
    [SALA.alavanca[0] - 0.4, SALA.alavanca[1] - 0.3, SALA.alavanca[0] + 0.4, SALA.alavanca[1] + 0.3],
  ];
  const vai = chega(q, blocos, [7, p.degraus.zLow + 0.5]);
  check(vai([0, b.z0 - 0.5], 0.1) && vai([SALA.alavanca[0], SALA.alavanca[1] - 0.8], 0.1) && vai([q.X1 - 0.35, m.saida.z], 0.1), 'do pé da escada chega-se à bancada, à alavanca e à porta');
  check(vai([SALA.portinhola.x, -0.4], 0.1), 'e à portinhola do segredo');
  check((p.y / p.degraus.n) <= 0.3, `os degraus do patamar têm ${((100 * p.y) / p.degraus.n).toFixed(0)} cm: sobem-se andando (a volta para a beira não fecha)`);
}

console.log('2. Uma ordem só');
const S0 = certas();
check(TODAS.length === 5040 && S0.length === 1, `das ${TODAS.length} ordens das sete calhas, ${S0.length} põe as três bolas nas taças: ${lista(S0[0])}`);
const SOL = S0[0];
{
  let o = INI;
  for (const [s, p, r] of SALA.solucao) o = manda(o, s, p, r) ?? [];
  check(o.join() === SOL.join(), `a solução escrita na sala chega nela: ${SALA.solucao.map(([s, p, r]) => `${nm(s)} ${p.toUpperCase()} ${nm(r)}`).join('; ')}`);
  for (const b of BS) note(`bola ${b.id}: coluna ${b.col} → ${cai(CS, SOL, b).por.map((x) => `${x.para} (${nm(x.id)})`).join(' → ')}`);
  const usa = new Set(BS.flatMap((b) => cai(CS, SOL, b).por.map((x) => x.id)));
  check(usa.size === CS.length, 'na ordem certa, toda calha leva alguma bola (nenhuma é enfeite)');
  const semG = CS.filter((c) => c.vao).map((c) => [c.id, certas(CS.map((x) => (x === c ? { ...x, vao: 0 } : x))).length]);
  check(semG.filter(([, n]) => n === 0).length === 2, `das três grades, duas mudam a resposta (${semG.map(([id, n]) => `${nm(id)} de chapa: ${n}`).join('; ')} ordens); a outra é pista da dedução (parte 3)`);
  check(BS.every((b) => certas(CS, BS.filter((x) => x !== b)).length > 1), `cada bola importa: sem ela há ${BS.map((b) => certas(CS, BS.filter((x) => x !== b)).length).join(', ')} ordens`);
  check(TODAS.every((o) => BS.every((b) => { const v = cai(CS, o, b); return v.col >= 0 && v.col <= 6; })), 'em qualquer ordem toda bola chega embaixo (nada trava nem dá voltas)');
}

console.log('3. A dedução (de cada bola, os caminhos possíveis; do que é comum a todos, quem fica acima de quem)');
const deduz = (CS) => {
  const C = new Map(CS.map((c) => [c.id, c]));
  // um caminho = a sequência de calhas que levam a bola da boca à taça; ele obriga ordens: cada calha dele antes da seguinte, e cada calha que pegaria a
  // bola numa coluna do caminho e não está nele fica fora do intervalo em que a bola passa por ali
  const caminhos = (b) => {
    const out = [];
    const anda = (col, ids) => {
      if (col === b.taca) out.push(ids);
      for (const c of CS) if (!ids.includes(c.id) && passa(c, b.tam, col) !== col) anda(passa(c, b.tam, col), [...ids, c.id]);
    };
    anda(b.col, []);
    return out;
  };
  const cam = BS.map(caminhos);
  const ids = CS.map((c) => c.id);
  const N = ids.length;
  const ix = new Map(ids.map((id, i) => [id, i]));
  const fecha = (R) => {
    for (let k = 0; k < N; k++) for (let i = 0; i < N; i++) if (R[i] & (1 << k)) R[i] |= R[k];
    return R.every((r, i) => !(r & (1 << i)));
  };
  // as relações que um caminho obriga, partindo das já sabidas; devolve a lista das possibilidades (as escolhas «antes ou depois» abertas)
  const vale = (b, cm, R0) => {
    const R = [...R0];
    for (let i = 0; i + 1 < cm.length; i++) R[ix.get(cm[i])] |= 1 << ix.get(cm[i + 1]);
    if (!fecha(R)) return null;
    const cols = [b.col];
    for (const id of cm) cols.push(C.get(id).baixo);
    let mudou = true;
    while (mudou) {
      mudou = false;
      for (const c of CS)
        for (let k = 0; k < cols.length; k++) {
          if (passa(c, b.tam, cols[k]) === cols[k] || cm[k] === c.id) continue;
          // entre a calha cm[k-1] e a cm[k], a bola está na coluna cols[k]: `c` tem de estar acima da 1ª ou abaixo da 2ª
          const [a, z] = [k > 0 ? ix.get(cm[k - 1]) : -1, k < cm.length ? ix.get(cm[k]) : -1];
          const j = ix.get(c.id);
          const op = [];
          if (a >= 0 && j !== a) op.push([j, a]);
          if (z >= 0 && j !== z) op.push([z, j]);
          const viv = op.filter(([p, q]) => !(R[q] & (1 << p)));
          if (!viv.length) return null;
          if (viv.length === 1 && !(R[viv[0][0]] & (1 << viv[0][1]))) {
            R[viv[0][0]] |= 1 << viv[0][1];
            if (!fecha(R)) return null;
            mudou = true;
          }
        }
    }
    return R;
  };
  const conta = (R) => R.reduce((s, r) => s + r.toString(2).replaceAll('0', '').length, 0);
  let R = Array(N).fill(0);
  let vivos = cam;
  const passos = [];
  for (let volta = 0; volta < 20; volta++) {
    const antes = conta(R) + vivos.flat().length * 100;
    vivos = vivos.map((cs, i) => {
      const rs = cs.map((cm) => [cm, vale(BS[i], cm, R)]).filter(([, r]) => r);
      const comum = rs.map(([, r]) => r).reduce((a, r) => a.map((x, k) => x & r[k]));
      R = R.map((x, k) => x | comum[k]);
      return rs.map(([cm]) => cm);
    });
    fecha(R);
    passos.push(`${conta(R)} (${vivos.map((v) => v.length).join('/')})`);
    if (conta(R) + vivos.flat().length * 100 === antes) break;
  }
  return { R, n: conta(R), passos, papel: cam.map((c) => c.length), topo: ids.slice().sort((a, b) => conta([R[ix.get(b)]]) - conta([R[ix.get(a)]])) };
};
{
  const d = deduz(CS);
  note(`caminhos possíveis no papel: ${BS.map((b, i) => `${b.id} ${d.papel[i]}`).join(', ')}`);
  check(d.n === 21, `sem nenhum palpite, por rodadas: ${d.passos.join(' > ')} das 21 relações «acima de» (e os caminhos vivos por bola): a ordem inteira sai no papel`);
  check(d.topo.join() === SOL.join(), 'e é a mesma da busca');
  const sem = deduz(CS.map((c) => (c.id === 'b' ? { ...c, vao: 0 } : c)));
  check(sem.n < 21, `a grade da TRÊS é a pista que evita o palpite: se fosse chapa, a dedução pararia em ${sem.n} das 21`);
}

console.log('4. Os dentes do contrapeso');
const frases = (ps) => COM.flatMap((s) => COM.filter((r) => r !== s).flatMap((r) => ps.map((p) => [s, p, r])));
const F2 = frases(['acima', 'abaixo']);
const dist = (de, para, fs, max = 12) => {
  let borda = new Map([[de.join(), 1]]);
  const vis = new Set(borda.keys());
  for (let d = 0; d <= max; d++) {
    if (borda.has(para.join())) return { d, n: borda.get(para.join()), vis };
    const nova = new Map();
    for (const [k, n] of borda) for (const [s, p, r] of fs) {
      const o = manda(k.split(','), s, p, r)?.join();
      if (o && !vis.has(o)) nova.set(o, (nova.get(o) ?? 0) + n);
    }
    for (const k of nova.keys()) vis.add(k);
    borda = nova;
  }
  return { d: Infinity, n: 0, vis };
};
{
  const a = dist(INI, SOL, F2);
  check(a.d === K, `da ordem do começo (${lista(INI)}) à certa são ${a.d} frases no mínimo, e o contrapeso tem ${K} dentes: nenhuma sobra`);
  note(`há ${a.n} sequências de ${K} frases que chegam lá (a ordem das frases e a maneira de dizê-las variam; a torre final é uma só)`);
  const [ac, ab] = [dist(INI, SOL, frases(['acima'])), dist(INI, SOL, frases(['abaixo']))];
  check(ac.d > K && ab.d > K, `só com ACIMA são ${ac.d}; só com ABAIXO, ${ab.d}: não cabe. As duas palavras são obrigatórias`);
  check(!COM.includes('d') && !SALA.bancada.teclas.some((t) => !NOME[t] && !['acima', 'abaixo', 'manivela'].includes(t)), 'a calha sem nome não tem tecla: só muda de lugar porque as outras andam em volta');
}

console.log('5. As armadilhas');
{
  const porNum = [...COM].sort((a, b) => C.get(a).n.localeCompare(C.get(b).n));
  check(INI.filter((x) => x !== 'd').join() === porNum.join(), 'a torre começa arrumada, de ZERO a CINCO: a ordem «bonita» é a errada');
  note(`e do jeito que está acerta ${boas(INI)} bola(s) das três`);
  let maior = 0;
  for (let i = 0; i < 7; i++) for (const base of [porNum, [...porNum].reverse()]) maior = Math.max(maior, boas([...base.slice(0, i), 'd', ...base.slice(i)]));
  check(maior < 3, `nem de ZERO a CINCO nem de CINCO a ZERO, com a sem nome em qualquer lugar (no melhor caso, ${maior} de 3 bolas)`);
  check(certas(CS.map((c) => ({ ...c, vao: 0 }))).length === 0, 'quem não repara nas grades (tudo leva todas) não acha ordem nenhuma: a contradição manda olhar de novo');
  const larga = certas(CS.map((c) => (c.vao ? { ...c, vao: 1 } : c)));
  const estreita = certas(CS.map((c) => (c.vao ? { ...c, vao: 2 } : c)));
  check(![...larga, ...estreita].some((o) => o.join() === SOL.join()), `quem vê as grades mas não a diferença entre elas acha ${larga.length} ou ${estreita.length} ordens, nenhuma a certa`);
  const curto = BS.map((b) => {
    let borda = [b.col];
    let n = 0;
    while (!borda.includes(b.taca)) borda = borda.flatMap((c) => CS.map((q) => passa(q, b.tam, c))), n++;
    return n;
  });
  const real = BS.map((b) => cai(CS, SOL, b).por.length);
  check(curto.every((c, i) => c < real[i]), `o caminho mais curto de cada bola (${curto.join('/')} calhas) nunca é o certo (${real.join('/')})`);
  // ACIMA lido ao contrário (quem anda é a 3ª palavra; ou acima = embaixo)
  const troca = SALA.solucao.map(([s, p, r]) => [s, p === 'acima' ? 'abaixo' : 'acima', r]);
  let o = INI;
  for (const [s, p, r] of troca) o = manda(o, s, p, r) ?? o;
  let q = INI;
  for (const [s, p, r] of SALA.solucao) q = manda(q, r, p, s) ?? q;
  check(!certa(CS, o, BS) && !certa(CS, q, BS), 'trocar ACIMA por ABAIXO, ou achar que anda a 3ª palavra, não chega lá (e vê-se na hora: a calha que anda é outra, ou vai para o outro lado)');
  const mostra = F2.filter(([s, p, r]) => { const a = manda(INI, s, p, r); const b = manda(INI, s, p === 'acima' ? 'abaixo' : 'acima', r); return a && b; }).length;
  note(`das ${F2.length} frases, ${F2.filter(([s, p, r]) => manda(INI, s, p, r)).length} mexem a torre do começo, e em ${mostra} a outra palavra daria outra torre: uma frase de cada basta para as distinguir`);
}

console.log('6. A sorte e a força bruta');
let Fidx = 1;
{
  const { frase, soltar, recusa, pensar } = SALA.custo;
  const tent = K * frase + soltar + recusa;
  const alc = dist(INI, ['x'], F2, K - 1).vis;
  const p1 = 1 / TODAS.length;
  // a chance exata de K frases ao acaso (entre as que mexem alguma coisa) caírem na certa
  let m = new Map([[INI.join(), 1]]);
  for (let i = 0; i < K; i++) {
    const n = new Map();
    for (const [k, p] of m) {
      const os = F2.map(([s, q, r]) => manda(k.split(','), s, q, r)).filter(Boolean);
      for (const o of os) n.set(o.join(), (n.get(o.join()) ?? 0) + p / os.length);
    }
    m = n;
  }
  const pf = m.get(SOL.join());
  check(p1 <= 1e-3 && pf <= 1e-3, `uma ordem ao acaso: 1 em ${TODAS.length}; ${K} frases ao acaso: 1 em ${Math.round(1 / pf)}`);
  note(`alcançam-se ${alc.size} ordens com até ${K} frases; cada tentativa custa ${tent} s (${K} frases, a queda, a recusa e a volta)`);
  const tIdeal = ((alc.size + 1) / 2) * tent;
  check(tIdeal >= 5 * pensar * 60, `quem testa cada uma uma vez, sem repetir: ${h(tIdeal)} em média (pensar: ~${pensar} min); frases ao acaso: ${h(tent / pf)}`);
  // quem sobe a ladeira, no melhor caso: não refaz torre já testada, monta sempre a que quer (se couber nos dentes), guarda a que acertou mais bolas, muda
  // UMA calha de lugar por vez, e recomeça de outra quando 20 tentativas seguidas não melhoram
  const r = dados(55);
  const sorte = (a) => a[Math.floor(r() * a.length)];
  const D = [...dist(INI, ['x'], F2, K - 1).vis];
  const nota = new Map(D.map((o) => [o, boas(o.split(','))]));
  const viz = new Map(D.map((o) => [o, [...new Set(F2.map(([s, p, q]) => manda(o.split(','), s, p, q)?.join()).filter((q) => q && nota.has(q)))]]));
  const ts = [];
  for (let v = 0; v < 1000; v++) {
    let at = INI.join();
    const vis = new Set([at]);
    let parado = 0;
    while (nota.get(at) < 3) {
      const cs = viz.get(at).filter((q) => !vis.has(q));
      const volta = !cs.length || parado > 20;
      const q = volta ? sorte(D.filter((x) => !vis.has(x))) : sorte(cs);
      vis.add(q);
      if (volta || nota.get(q) >= nota.get(at)) (parado = volta || nota.get(q) > nota.get(at) ? 0 : parado + 1), (at = q);
      else parado++;
    }
    ts.push(vis.size);
  }
  ts.sort((a, b) => a - b);
  const med = ts[500];
  check(med * tent >= 5 * pensar * 60, `quem sobe a ladeira pelo número de bolas certas, sem repetir torre: mediana de ${med} tentativas, ${h(med * tent)}; os 5% com mais sorte, ${ts[50]} (${h(ts[50] * tent)})`);
  note(`porque quase tudo parece perto: ${TODAS.filter((o) => boas(o) >= 2).length} das ${TODAS.length} ordens acertam duas bolas ou mais, e ${BS.map((b) => `${b.id} ${TODAS.filter((o) => cai(CS, o, b).col === b.taca).length}`).join(', ')} acertam cada uma`);
  // quem pensou pela metade: resolveu duas bolas e chuta a 3ª
  const meia = BS.map((b) => certas(CS, BS.filter((x) => x !== b)).length);
  note(`quem só pensou em duas bolas e testa o resto: ${meia.join(', ')} ordens possíveis: ${meia.map((n) => h((n / 2) * tent)).join(', ')} em média`);
  if (p1 <= 1e-3 && pf <= 1e-3 && tIdeal >= 5 * pensar * 60 && med * tent >= 5 * pensar * 60) Fidx = 3;
}

console.log('7. As peças cabem');
{
  const [, e, l] = SALA.vaos;
  const [P, M, G] = BS.map((b) => 2 * b.r);
  check(P + 0.03 <= e && e + 0.03 <= M && M + 0.03 <= l && l + 0.03 <= G, `as bolas (${[P, M, G].map((x) => x.toFixed(2)).join(', ')} m) e os vãos (${e}, ${l} m): cada uma passa ou não passa com 3 cm de folga ou mais`);
  const t = SALA.torre;
  check(t.passo - t.desce >= 2 * BS[2].r + 0.04, `entre a ponta baixa de uma calha e a alta da de baixo sobram ${(t.passo - t.desce).toFixed(2)} m: a bola grande passa`);
  check(t.y0 - 6 * t.passo - t.desce - t.taca >= 0.2 && t.bocal - t.y0 >= BS[2].r + 0.2, 'a última calha fica acima das taças e a primeira abaixo das bocas');
  check(new Set(BS.map((b) => b.col)).size === 3 && new Set(BS.map((b) => b.taca)).size === 3, 'três bocas e três taças em colunas diferentes');
}

console.log('8. O painel e o segredo');
{
  const b = SALA.bancada;
  check(b.teclas.length === 9 && b.passo >= 0.8 && (b.teclas.length - 1) * b.passo + 0.74 <= 2 * b.meia, `${b.teclas.length} teclas de 0,74 m, a ${b.passo} m uma da outra, cabem no tampo de ${2 * b.meia} m`);
  const cp = SALA.contrapeso;
  check(cp.alto - K * cp.dente - 0.35 >= 0.05, 'no último dente o contrapeso quase toca o chão');
  const src = readFileSync(new URL(`../${fonte}`, import.meta.url), 'utf8');
  check(/pesoK > SALA\.dentes - 0\.3/.test(src), 'a folha só se pega com a portinhola inteira aberta (os quatro dentes gastos, certos ou errados)');
  check(/!solved && gasto >= SALA\.dentes/.test(src), 'depois da porta aberta a máquina continua obedecendo, sem contar dentes: dá para rever ACIMA e ABAIXO na volta da s12');
}

console.log('9. As palavras');
{
  const Voc = vocabulario();
  const nums = SALA.bancada.teclas.filter((t) => /^n\d$/.test(t));
  const mal = nums.filter((w) => !Voc.get(w)?.fortes);
  check(!mal.length, `os números das placas e das teclas já foram ensinados (${nums.join(', ')})${mal.length ? `; FALTAM ${mal.join(', ')}` : ''}`);
  check(!Voc.get('acima') && !Voc.get('abaixo'), 'ACIMA e ABAIXO são novas: aprendem-se aqui, pelo efeito (a frase fica acesa enquanto a calha anda até o lugar que ela diz)');
  check(!SALA.bancada.teclas.includes('forte'), 'FORTE não está no painel (é o título dos autos, em cima da entrada)');
}

console.log('10. A ficha da régua');
{
  const f = { I: 2, O: 2, M: 2, Inf: 1, F: Fidx };
  const t = Object.values(f).reduce((a, b) => a + b, 0);
  check(t >= 10 && t <= 12, `I ${f.I} · O ${f.O} · M ${f.M} · Inf ${f.Inf} · F ${f.F} = ${t}: faixa 3 (10 a 12)`);
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
