// Verifica «CINCO LINHAS» (capítulo 5, s16; a porta-puzzle do fim; docs/cap5/puzzles.md §16). Lê o bloco SALA da sala (src/scene/rooms/c5cincolinhas.ts) e
// usa a MESMA regra do jogo (src/scene/cincoRegra.js). Prova:
//   1. a planta e o lugar; 2. uma frase só, contada por força bruta; 3. todas as faces são necessárias; 4. a corrida da resposta, passo a passo, sem um passo
//   vazio nem uma conta escondida; 5. as leituras erradas não abrem; 6. a sorte e a força bruta, com o que a porta mostra; 7. as palavras; 8. a régua.
// Uso: node tools/verify_c5_cincolinhas.mjs
import { aceita, BASE, corre, FACE, LINHAS, MAX_PASSOS } from '../src/scene/cincoRegra.js';
import { chega, dados, lerSala, plantaJogo, vocabulario } from './entao_modelo.mjs';
import { readFileSync } from 'node:fs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const { SALA, fonte } = lerSala('c5cincolinhas');
const src = readFileSync(new URL('../src/scene/rooms/c5cincolinhas.ts', import.meta.url), 'utf8');
console.log(`(o bloco SALA de ${fonte})`);
const DIZ = { acender: 'ACENDER', igual: 'IGUAL', denovo: 'DE NOVO', trocar: 'EM VEZ DE', seguir: 'ENTÃO' };
const PALAVRAS = Object.values(FACE);
const h = (s) => (s < 5400 ? `${Math.round(s / 60)} min` : s < 2 * 86400 ? `${(s / 3600).toFixed(1)} h` : `${Math.round(s / 86400)} dias`);
const N = SALA.placas.n;

console.log('1. A planta e o lugar');
{
  const j = plantaJogo('Cinco Linhas');
  const m = SALA.mundo;
  const q = SALA.caixa;
  check(!!j && j.x === m.origem[0] && j.z === m.origem[1] && j.y === m.alto && m.alto + SALA.chao === SALA.planta.nivel && j.saida.join() === `L,${m.saida.z}` && j.entrada.join() === `F,${m.entrada.x}`, 'a origem, as alturas, a entrada e a porta são as da planta');
  check(Math.abs(q.X1 - q.X0 - 16.4) < 1e-6 && q.Z1 - q.Z0 === 22 && SALA.planta.teto === 15 && m.alto + SALA.patamar.y === -130, 'a caixa é a da planta: 16,4 x 22 x 15 m; entra-se a -130');
  const R = SALA.poco.rect;
  check([R[0] + 94.2, R[1] + 78, R[2] + 94.2, R[3] + 78].map((v) => +v.toFixed(2)).join() === '78.5,73.5,82,77' && m.alto + SALA.poco.alto === -104, 'o poço do elevador é o RETORNO da planta (78,5 a 82; 73,5 a 77), de -128 a -104');
  const [a, b, c, d] = SALA.patamar.rect;
  const e = SALA.patamar.escada;
  const [ax, az] = SALA.alavanca;
  const salao = { X0: SALA.galeria, X1: q.X1, Z0: SALA.muro.z1, Z1: q.Z1 };
  const vai = chega(salao, [[a, b, c, d], [e.x0, b, e.x1, d], [ax - 0.2, az - 0.2, ax + 0.2, az + 0.2]], [e.x1 + 0.6, -1.2]);
  const xs = Array.from({ length: N }, (_, i) => SALA.placas.x0 + i * SALA.placas.passo);
  check(xs.every((x) => vai([x, SALA.placas.z + 1], 0.3)) && vai([ax, az + 0.8], 0.3) && vai([(SALA.porta.x0 + SALA.porta.x1) / 2, SALA.muro.z1 + 0.6], 0.3), 'do pé da escada chega-se à frente de cada placa, à alavanca e à porta');
  check(Math.abs(ax - (SALA.placas.x0 + 3.5 * SALA.placas.passo)) < 2 && az > SALA.placas.z + 2, 'a alavanca fica no meio, atrás das placas: quem a puxa tem a frase e as cinco linhas à frente');
  check(SALA.placas.lado >= 0.9 && SALA.placas.passo - SALA.placas.lado > 0.25 && xs.at(-1) + 0.5 < q.X1 && xs[0] - 0.5 > SALA.sulco.at(-1)[0], `as placas têm ${SALA.placas.lado} m de lado e ${(SALA.placas.passo - SALA.placas.lado).toFixed(2)} m entre uma e outra: pousar o dado é fácil`);
}

console.log('2. Uma frase só');
const todas = []; // (cada frase inteira que chega à porta: as chamas de cada linha, num número)
const cod = (c) => c.reduce((a, v) => a * BASE + v, 0);
const TOTAL = PALAVRAS.length ** N;
const finais = new Int32Array(TOTAL).fill(-1);
const frase = (n) => { const p = []; for (let i = 0; i < N; i++) { p.push(PALAVRAS[n % 5]); n = (n / 5) | 0; } return p; };
{
  const alvo = cod(SALA.pede);
  for (let n = 0; n < TOTAL; n++) {
    const r = corre(frase(n));
    if (r.morreu) continue;
    finais[n] = cod(r.c);
    if (finais[n] === alvo) todas.push(frase(n));
  }
  check(todas.length === 1 && todas[0].join() === SALA.solucao.join(), `das ${TOTAL.toLocaleString('pt-BR')} frases de ${N} palavras, ${todas.length} abre: ${todas.map((p) => p.map((w) => DIZ[w]).join(' · ')).join(' | ')}`);
  check(aceita(SALA, corre(SALA.solucao)), 'e a porta a aceita');
  const curtas = [];
  for (let k = 0; k < N; k++) { const p = [...SALA.solucao]; p[k] = null; curtas.push(corre(p).morreu); }
  check(curtas.every(Boolean), 'com uma placa lisa, a luz morre nela: as oito são precisas');
}

console.log('3. As cinco faces são necessárias');
{
  const alvo = cod(SALA.pede);
  for (const w of PALAVRAS) {
    let q = 0;
    for (let n = 0; n < TOTAL; n++) if (finais[n] === alvo && !frase(n).includes(w)) q++;
    check(q === 0 && SALA.solucao.includes(w), `sem ${DIZ[w]}, nenhuma frase abre`);
  }
  const ent = SALA.solucao.filter((w) => w === 'seguir').length;
  check(ent === 1, 'a luz desce quatro linhas e só há UM ENTÃO escrito: quem o põe quatro vezes não tem placas para o resto');
}

console.log('4. A corrida da resposta');
{
  const r = corre(SALA.solucao);
  const s = r.passos.map((p) => p.w);
  note(`${r.passos.length} passos (${(r.passos.length * SALA.tempo.passo).toFixed(1)} s): ${s.filter((w) => w === 'acender').length} vezes ACENDER, ${s.filter((w) => w === 'seguir').length} vezes ENTÃO`);
  let ant = [0, 0, 0, 0, 0];
  let vazios = 0;
  let volta = 0;
  for (const p of r.passos) {
    if (['acender', 'igual', 'trocar'].includes(p.w) && p.c.join() === ant.join()) vazios++;
    if (p.w === 'acender' && p.c[p.linha] === 0) volta++;
    ant = p.c;
  }
  check(!vazios, 'nenhum passo dela é vazio (nada depende do que IGUAL e EM VEZ DE fazem na 1ª linha)');
  check(!volta, 'nenhuma linha passa de cinco chamas: não é preciso saber o que a sexta faz');
  check(r.linha === LINHAS - 1 && r.passos.length < MAX_PASSOS / 4, 'a luz acaba na última linha');
  const antesDoFim = r.passos.at(-3).c;
  note(`antes das duas últimas placas: ${antesDoFim.join(' ')}; com EM VEZ DE, ${r.passos.at(-2).c.join(' ')}; com IGUAL, ${r.c.join(' ')}`);
}

console.log('5. As leituras erradas não abrem');
{
  const E = { A: 'acender', I: 'igual', D: 'denovo', T: 'trocar', E: 'seguir' };
  const p = (s) => [...s].map((c) => E[c]);
  const nao = (s, m) => check(!aceita(SALA, corre(p(s))), `${m} (${s.length} placas): recusa`);
  nao('AEAADDIT', 'IGUAL antes de EM VEZ DE');
  nao('AAEADDTI', 'duas chamas na 1ª linha');
  nao('AEAAADDT', 'sem IGUAL no fim');
  check(p('AEAAAEAAAEAAEAA').length > N, 'uma linha de cada vez, acendendo chama por chama: 15 palavras; não cabem nas oito placas');
  // «DE NOVO repete só a palavra de antes» (o hábito do eco): a frase que abriria com essa leitura
  const so = (placas) => { const q = []; for (const w of placas) q.push(w === 'denovo' ? q.at(-1) ?? 'igual' : w); return corre(q); };
  let abre = 0;
  for (let n = 0; n < TOTAL; n++) { const f = frase(n); const r = so(f); if (!r.morreu && r.c.join() === SALA.pede.join()) abre++; }
  check(abre === 0, 'quem lê DE NOVO como «repete só a palavra de antes» não acha frase nenhuma: a contradição se vê no papel');
}

console.log('6. A sorte e a força bruta');
let Fn = 0;
{
  const C = SALA.custo;
  const T = C.pensar;
  const tenta = N * C.placa + C.corrida + C.recusa;
  const cega = (TOTAL / 2) * tenta;
  check(1 / TOTAL <= 1 / 1000, `às cegas: 1 em ${TOTAL.toLocaleString('pt-BR')}; testar tudo, ${h(cega)} em média (${tenta} s por tentativa: a Casa alisa as oito placas a cada recusa)`);
  // quem já sabe QUAIS são as oito palavras, e não a ordem
  const f = (n) => (n < 2 ? 1 : n * f(n - 1));
  const q = {};
  for (const w of SALA.solucao) q[w] = (q[w] ?? 0) + 1;
  const ordens = f(N) / Object.values(q).reduce((a, v) => a * f(v), 1);
  check((ordens / 2) * tenta >= 8 * T, `quem já sabe as oito palavras e não a ordem: ${ordens.toLocaleString('pt-BR')} ordens, ${h((ordens / 2) * tenta)} em média`);
  // quem compara: muda uma ou duas placas da melhor frase até agora e fica com a que deixa mais linhas certas; recomeça quando empaca
  const rnd = dados(1616);
  const pot = Array.from({ length: N }, (_, i) => 5 ** i);
  const pede = SALA.pede;
  const nota = (n) => { let c = finais[n]; if (c < 0) return -1; let v = 0; for (let i = LINHAS - 1; i >= 0; i--) { if (c % BASE === pede[i]) v++; c = (c / BASE) | 0; } return v; };
  const troca1 = (n) => { const i = (rnd() * N) | 0; const v = ((n / pot[i]) | 0) % 5; return n + (((v + 1 + ((rnd() * 4) | 0)) % 5) - v) * pot[i]; };
  const sobe = (paciencia, duas) => {
    let n = 0;
    for (;;) {
      let x = (rnd() * TOTAL) | 0;
      let v = nota(x);
      n++;
      if (v === LINHAS) return n;
      for (let mal = 0; mal < paciencia; mal++) {
        let y = troca1(x);
        if (duas && rnd() < 0.4) y = troca1(y);
        const u = nota(y);
        n++;
        if (u === LINHAS) return n;
        if (u >= v) { if (u > v) mal = 0; [x, v] = [y, u]; }
      }
    }
  };
  let melhor = null;
  for (const [pac, duas] of [[40, false], [120, false], [120, true], [400, true]]) {
    const S = Array.from({ length: 400 }, () => sobe(pac, duas)).sort((a, b) => a - b);
    const med = S.reduce((a, b) => a + b, 0) / S.length;
    if (!melhor || med < melhor.med) melhor = { med, p5: S[20], pac, duas };
  }
  const ideal = melhor.med * tenta;
  check(ideal >= 8 * T && ideal > 3 * 3600, `quem compara (a melhor das quatro maneiras medidas: ${melhor.duas ? 'até duas placas' : 'uma placa'} por vez, larga depois de ${melhor.pac} sem melhora): ${Math.round(melhor.med)} corridas, ${h(ideal)} em média, ${(ideal / T).toFixed(0)} vezes o tempo de pensar (${h(T)}); os 5% com mais sorte, ${h(melhor.p5 * tenta)}`);
  // quem raciocina até a dobra (ENTÃO uma vez, dois DE NOVO) e testa o resto
  let dobra = 0;
  for (let n = 0; n < TOTAL; n++) { const p = frase(n); if (p.filter((w) => w === 'seguir').length === 1 && p.filter((w) => w === 'denovo').length === 2) dobra++; }
  check((dobra / 2) * tenta >= 8 * T, `quem já entendeu a dobra (um ENTÃO e dois DE NOVO) e testa o resto: ${dobra.toLocaleString('pt-BR')} frases, ${h((dobra / 2) * tenta)} em média`);
  Fn = ideal >= 8 * T ? 3 : 2;
}

console.log('7. As palavras');
{
  const Voc = vocabulario();
  const usa = [...new Set([...SALA.verga, 'igual', 'conf', 'acender', 'denovo', 'trocar', ...SALA.pede.map((n) => `n${n}`)])].filter((w) => w !== 'seguir');
  const falta = usa.filter((w) => !Voc.get(w)?.fortes);
  check(!falta.length, `tudo o que a sala pede já foi ensinado (${usa.join(', ')}; ENTÃO é a face 5)${falta.length ? `; FALTAM ${falta.join(', ')}` : ''}`);
  check(SALA.verga.at(-1) === 'conf' && /\['conf', LI\.conf\]/.test(src), 'a verga e cada linha da porta acabam em CONFIRMADO');
  check(!/lancar|juiz|julgar|condenado/i.test(JSON.stringify(SALA)) && !/lancar/i.test(src), 'nem LANÇAR, nem o Juiz: nada do que vem depois');
  check(/linha: chapter\(5\)\.line/.test(src) && /face: 6/.test(src) && /flag: 'atravessar'/.test(src), 'o altar mostra a linha 5 e dá a face 6');
  check(!/makeEco\(|makeScribe/.test(src), 'nenhum eco e nem o Escrivão nesta sala');
}

console.log('8. A ficha da régua');
{
  const f = { I: 3, O: 3, M: 3, Inf: 2, F: Fn };
  const t = Object.values(f).reduce((a, b) => a + b, 0);
  check(t >= 13 && t <= 15 && f.M + f.Inf >= 4, `I ${f.I} · O ${f.O} · M ${f.M} · Inf ${f.Inf} · F ${f.F} = ${t}: faixa 4 (13 a 15), a mais alta do capítulo`);
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
