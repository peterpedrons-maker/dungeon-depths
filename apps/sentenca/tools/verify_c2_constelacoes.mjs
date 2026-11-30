// Verifica as CONSTELAÇÕES do capítulo 2 (docs/cap2/puzzles.md; a regra de PUZZLES_PROPOSTAS.md §3 e a evolução do §3c). Uso:
// node tools/verify_c2_constelacoes.mjs
// No capítulo 2 a constelação passa a pedir o Peso (C7) e, depois do meio, o giz (C8), em paralelo com os puzzles do caminho.
//   C7 · s4, A Casa das Máquinas (respiro 1): nove postes de tocha em grade no salão de baixo, vistos do patamar alto; duas VIGAS de pedra com
//        canaleta por cima cruzam o salão sobre a fileira do fundo (0-2) e a da frente (6-8). Uma tocha só conta na ALTURA DAS VIGAS (é de lá que
//        o fogo corre pela canaleta da viga). Dois postes, o 0 e o 8, estão AFUNDADOS, cada um numa corrente com contrapeso: o do 0 é IGUAL (o
//        dado de Peso no cesto o sobe e ele fica), o do 8 PENDE (sobe só enquanto o dado está no cesto). Glifo: IGUAL, o da face do Peso.
//   C8 · s11, O Mirante dos Pesos (respiro 2, camada 2: volta-se depois da Lousa de Giz, s13): no salão de baixo, uma lousa de PLACAS 3×3 velha
//        com pesos pendurados por cordas (a regra da Lousa de Pedra, s5: a pedra que cai afunda a placa e fica; o dado de Peso afunda uma) e o
//        risco de giz no chão de placa a placa é a linha (a regra da s13). O glifo: CONTAR (duas colunas riscadas e um ponto: os riscos de
//        contagem). A pista: no parapeito do mirante, de onde se vê a lousa de baixo, riscos de giz de alguém que contava: duas barras e um ponto,
//        na mesma disposição (o PENA do mural não serve: tem moldura, e placa não faz moldura).
// O sinal é o de sempre: rachaduras FRIAS no chão (na C7 no centro; na C8, ao lado da lousa, porque o 4 é casa da grade); o braseiro que sobe fica
// em pé até acender; acendê-lo abre o nicho.
import { readFileSync } from 'node:fs';
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const W = Object.fromEntries((Array.isArray(LEX) ? LEX : Object.values(LEX)).map((w) => [w.id, w]));
const words = Object.values(W).filter((w) => w.g && !w.g.F && !w.g.s && !(w.g.ring || []).length && (w.g.p || []).length);
const ln = (a, b) => `${Math.min(a, b)}-${Math.max(a, b)}`;
const glifo = (w) => ({ p: [...new Set([...(w.g.p || []), ...(w.g.l || []).flat()])].sort((a, b) => a - b).join(), l: (w.g.l || []).map(([a, b]) => ln(a, b)).sort().join() });
const casa = (w, pontos, linhas) => glifo(w).p === pontos && glifo(w).l === linhas;
let fail = false;
const check = (c, m) => {
  console.log(`  ${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};

// ── C7 ──
console.log('C7 · s4 A Casa das Máquinas (Fogo + Peso; gema do capítulo 2, a 1ª)');
{
  const TOCHAS = [...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((c) => ({ id: `poste${c}`, casa: c })), { id: 'parede1', casa: null }, { id: 'parede2', casa: null }, { id: 'patamar', casa: null }];
  const VIGAS = [[0, 2], [6, 8]]; // o fogo corre pela canaleta da viga quando as tochas das duas pontas estão acesas NA ALTURA
  const AFUNDADOS = { 0: 'IGUAL', 8: 'PENDE' };
  const sols = [];
  let tot = 0;
  let quatro = 0;
  for (let m = 0; m < 1 << TOCHAS.length; m++)
    for (const up0 of [false, true])
      for (const up8 of [false, true]) {
        tot++;
        const acesas = TOCHAS.filter((_, i) => (m >> i) & 1);
        if (acesas.some((t) => t.casa === null)) continue; // uma isca acesa: a Casa não lê (o conjunto é exato)
        const naAltura = (c) => !(c in AFUNDADOS) || (c === 0 ? up0 : up8);
        const pontos = acesas.map((t) => t.casa).filter(naAltura).sort((a, b) => a - b);
        const linhas = VIGAS.filter(([a, b]) => pontos.includes(a) && pontos.includes(b)).map(([a, b]) => ln(a, b)).sort().join();
        // o 8 em cima só com o dado no cesto dele: então o dado não está na mão e nenhuma tocha nova se acende depois (as acesas ficam ~40 s)
        if (casa(W.igual, pontos.join(), linhas)) sols.push({ acesas: acesas.map((t) => t.casa), up0, up8 });
        if (casa(W.n4, pontos.join(), linhas)) quatro++;
      }
  const exatas = sols.filter((s) => s.acesas.length === 4);
  check(exatas.length === 1 && exatas[0].up0 && exatas[0].up8, `com as quatro tochas dos cantos, um estado só dos postes escreve IGUAL: os dois afundados em cima (${tot} estados)`);
  check(sols.every((s) => s.up0 && s.up8), 'com qualquer poste afundado embaixo, nada se escreve: a tocha acesa lá embaixo não chega à viga');
  check(sols.every((s) => [0, 2, 6, 8].every((c) => s.acesas.includes(c))), 'as quatro dos cantos acesas são necessárias');
  check(!sols.some((s) => s.acesas.some((c) => ![0, 2, 6, 8].includes(c))), 'acender uma tocha do meio de uma fileira (1, 7) ou da do meio põe um ponto a mais: a Casa não lê');
  // a pista aponta uma palavra só: com as vigas, os pontos dos cantos SEMPRE ganham as duas linhas
  const comVigas = words.filter((w) => glifo(w).l && glifo(w).l.split(',').every((l) => VIGAS.map(([a, b]) => ln(a, b)).includes(l)) && glifo(w).p.split(',').every((p) => [0, 1, 2, 3, 4, 5, 6, 7, 8].includes(+p)));
  check(comVigas.length === 1 && comVigas[0].id === 'igual', `as vigas só desenham as linhas de uma palavra: ${comVigas.map((w) => w.id).join(', ')}`);
  check(quatro === 0, 'o QUATRO (os mesmos cantos, sem linhas, a resposta-hábito do capítulo 1) não se escreve aqui: aceso na altura, o fogo corre pela viga e risca a linha');
  console.log('    a ordem: subir o poste 0 (dado no cesto dele, recolher: fica), acender 0, 2 e 6, acender a tocha do 8 lá embaixo, pôr o dado no cesto do 8:');
  console.log('    o poste sobe com a chama, a viga da frente pega fogo, o braseiro sobe das rachaduras frias; recolher (o 8 desce, o braseiro fica) e acendê-lo');
  console.log(`    chutar: ${1 << TOCHAS.length} conjuntos de tochas × 4 estados dos postes; as tochas se apagam em ~40 s`);
}

// ── C7 contra o MOTOR (src/scene/c7.ts; 2ª rodada do enigmista, 30/11) ──
// A conta de cima é a dos conjuntos. Aqui, o que o jogo faz de verdade: UM dado só, que ou pesa (face 2, num cesto) ou acende (face 3, na mão);
// as duas correntes na roda (src/scene/pesoRoda.ts: o mais pesado desce, IGUAL fica); as tochas de 40 s (firegrid.ts `makeTorch`: acende quando o
// dado de Fogo passa a 55 cm da chama, em voo ou parado); o alcance real (scene.ts `PHYS`: Peso 6,5 m/s, +0,65, g 30; Fogo 8,5 m/s, +1,02, g 16;
// posicionar até 3,2 m do olho; EYE 1,6, a mão 0,26 abaixo); e a geometria RECOMENDADA à sala (a mesma dos padrões de `makeC7`).
console.log('C7 · contra o motor (um dado só, as correntes, o alcance, o tempo das tochas, o que se vê do patamar)');
{
  const L = {
    S: 3.0, // o passo da grade (m): com ele, as quatro tochas dos cantos se acendem de um lugar só, ao lado do poste do meio
    PTOP: 1.8, // o alto do poste, na altura
    TY: 1.98, // o pé da tocha de pé no alto do poste: a chama a TY + 0,57
    SINK: 1.3, // quanto o 0 e o 8 estão afundados
    BEAM: 3.0, // o fundo da viga (o bico da canaleta sobre os postes das pontas)
    CESTO: 0.9, // o fundo do cesto, em cima (o poste embaixo)
    BORDA: 0.5, // a borda do cesto acima do fundo (vazada: grades e varões, que a mira acerta)
    LAMBE: 0.3, // a tocha conta enquanto a chama lambe a canaleta: até 0,3 m abaixo da altura (src/scene/c7.ts `lick`)
    PATAMAR: 7.6, // o patamar acima do salão
    PARAPEITO: 0.9, // (se o guarda-corpo fosse maciço; o da sala é de ferro VAZADO: rooms/c2maquinas.ts)
  };
  const FLAME = L.TY + 0.57;
  const EYE = 1.6, HAND = 1.34, R = 0.22, TOUCH = 0.55, PLACE = 3.2;
  const PH = { peso: { speed: 6.5, up: 0.1, g: 30 }, fogo: { speed: 8.5, up: 0.12, g: 16 } };
  const pico = (f) => HAND + (f.speed * (1 + f.up)) ** 2 / (2 * f.g);
  // as massas (o tamanho é o peso: PEQUENO 1, GRANDE 2; o dado de Peso 2)
  const POSTE = 2, CESTO = { 0: 2, 8: 1 }, DADO = 2;
  const roda = (i, up, dadoNoCesto, dadoNoPoste) => {
    const a = POSTE + (dadoNoPoste ? DADO : 0), b = CESTO[i] + (dadoNoCesto ? DADO : 0);
    return a > b ? false : b > a ? true : up; // true = o poste em cima; IGUAL: fica onde está
  };
  check(roda(0, false, true, false) && roda(0, true, false, false), 'poste 0 (um GRANDE × o cesto com um GRANDE, 2 contra 2): o dado no cesto o sobe (4 > 2); recolhido, ele FICA (IGUAL, a catraca), como o píer da s3');
  check(roda(8, false, true, false) && !roda(8, true, false, false), 'poste 8 (GRANDE × um PEQUENO): o dado no cesto o sobe (3 > 2); recolhido, ele DESCE (pende), como a laje B da s3');
  check(roda(0, true, false, true) === false && roda(8, false, false, true) === false, 'o dado no alto de um poste que anda só o afunda (a Casa pesa onde o dado descansa): não ergue nada');

  // ── um dado só: a busca em todos os estados (o mecanismo, onde está o dado, que tochas estão acesas) ──
  // a tocha 8 só está na altura com o dado no cesto do 8; com o dado lá, nada se acende (o Fogo pede o dado na mão)
  const N = 12, ALVO = [0, 2, 6, 8];
  const LUG = ['mao', 'cesto0', 'cesto8', 'poste0', 'poste8'];
  const key = (up0, d, lit) => `${+up0}|${d}|${lit}`;
  const passo = (up0, d) => {
    const up0n = roda(0, up0, d === 'cesto0', d === 'poste0');
    const up8 = roda(8, false, d === 'cesto8', d === 'poste8');
    return { up0: up0n, up8 };
  };
  const leitura = (up0, up8, lit) => {
    if ([9, 10, 11].some((k) => (lit >> k) & 1)) return false;
    const pts = [];
    for (let c = 0; c < 9; c++) if ((lit >> c) & 1 && (c === 0 ? up0 : c === 8 ? up8 : true)) pts.push(c);
    return pts.join() === ALVO.join();
  };
  const seen = new Map();
  const q = [{ up0: false, d: 'mao', lit: 0 }];
  seen.set(key(false, 'mao', 0), null);
  const leituras = [];
  while (q.length) {
    const s = q.shift();
    const { up0, up8 } = passo(s.up0, s.d);
    if (leitura(up0, up8, s.lit)) leituras.push({ s, d: s.d, up0, up8, lit: s.lit });
    const nx = [];
    if (s.d === 'mao') {
      for (let t = 0; t < N; t++) if (!((s.lit >> t) & 1)) nx.push({ up0, d: 'mao', lit: s.lit | (1 << t) }); // acender (o dado volta à mão)
      for (const d of LUG.slice(1)) nx.push({ up0, d, lit: s.lit });
    } else nx.push({ up0, d: 'mao', lit: s.lit });
    for (const n of nx) {
      const k = key(n.up0, n.d, n.lit);
      if (!seen.has(k)) { seen.set(k, s); q.push(n); }
    }
  }
  const tipos = new Set(leituras.map((l) => `${l.d}|${l.up0}|${l.up8}|${l.lit & 0xfff}`));
  check(leituras.length > 0 && leituras.every((l) => l.d === 'cesto8' && l.up0 && l.up8 && l.lit === ALVO.reduce((a, c) => a | (1 << c), 0)), `com um dado só, de ${seen.size} estados alcançáveis, a Casa lê IGUAL num só: as tochas 0, 2, 6 e 8 acesas, o poste 0 em cima (IGUAL) e o dado no cesto do 8 (${tipos.size} estado)`);
  // a ordem forçada: a tocha 8 foi acesa com o poste 8 embaixo (o caminho até a leitura)
  {
    let s = leituras[0].s, ok = true, viu8 = false;
    const caminho = [];
    while (s) { caminho.unshift(s); s = seen.get(key(s.up0, s.d, s.lit)); }
    for (let i = 1; i < caminho.length; i++) {
      const a = caminho[i - 1], b = caminho[i];
      if (((b.lit ^ a.lit) >> 8) & 1) { viu8 = true; if (passo(a.up0, a.d).up8) ok = false; }
    }
    check(ok && viu8, 'a tocha do 8 se acende LÁ EMBAIXO, antes de subir: com o poste 8 em cima, o dado está no cesto dele e não há Fogo');
  }
  // os hábitos e o que eles mostram
  const ACESAS4 = ALVO.reduce((a, c) => a | (1 << c), 0);
  check(!leitura(false, false, ACESAS4), 'o hábito do cap. 1 (as quatro dos cantos, os postes como estão): só 2 e 6 contam; as vigas ficam apagadas (cada uma tem uma ponta baixa): nada');
  check(!leitura(true, false, ACESAS4), 'o 0 erguido e o 8 não: a viga do fundo acende inteira e a da frente não; a Casa não lê (o que falta se vê: a ponta do 8, baixa)');
  check(!leitura(true, true, 0xfff), 'acender tudo, com os dois postes em cima: pontos a mais e as iscas: nada');
  check(!roda(8, true, false, false), 'erguer o 8 e recolher para acendê-lo: ele desce (pende); a leitura de que ele pende é a da s3 (a laje B)');

  // ── o alcance real ──
  check(L.BEAM > pico(PH.peso) + R, `o dado de Peso arremessado não chega às vigas: o centro sobe a ${pico(PH.peso).toFixed(2)} m, o fundo da viga a ${L.BEAM} m`);
  check(L.BEAM - FLAME <= 0.5 && L.BEAM - (FLAME - L.SINK) >= 1.5, `na altura, a chama (${FLAME.toFixed(2)} m) fica a ${(L.BEAM - FLAME).toFixed(2)} m do bico da viga; afundada, a ${(L.BEAM - FLAME + L.SINK).toFixed(2)} m: a diferença se vê de longe`);
  // o Fogo arremessado do chão do salão: chega a 55 cm da chama (na altura e afundada) de 1,5 a 6 m de distância, parado
  const toca = (D, alvoY) => {
    for (let p = -0.6; p <= 1.2; p += 0.01) {
      const f = PH.fogo;
      let x = 0.6 * Math.cos(p), y = HAND, vx = f.speed * Math.cos(p), vy = f.speed * Math.sin(p) + f.up * f.speed;
      for (let t = 0; t < 2; t += 1 / 240) {
        vy -= f.g / 240; x += vx / 240; y += vy / 240;
        if (Math.hypot(x - D, y - alvoY) < TOUCH - 0.1) return true; // (10 cm de folga: a tocha é fina, o dado não pode passar por dentro do poste)
        if (y < R) break;
      }
    }
    return false;
  };
  // o lugar de onde se arremessa: ao lado do poste do meio (0,6 m dele), na grade com o 4 em (0, 0) e a fileira 0-1-2 em z = -S
  const POS = (c) => [((c % 3) - 1) * L.S, (Math.floor(c / 3) - 1) * L.S];
  const ST = [0.6, 0];
  const dd = (c) => Math.hypot(POS(c)[0] - ST[0], POS(c)[1] - ST[1]);
  check(toca(dd(0), FLAME) && toca(dd(2), FLAME) && toca(dd(6), FLAME) && toca(dd(8), FLAME - L.SINK) && toca(dd(0), FLAME - L.SINK), `do lado do poste do meio, o dado de Fogo, parado, acende as quatro dos cantos (a ${[0, 2, 6, 8].map((c) => dd(c).toFixed(1)).join(', ')} m; a chama na altura se alcança até ~5,0 m, a afundada até ~6,4)`);
  check(!toca(L.S * 2 + 0.6, FLAME), `(de uma fileira à outra, a ${(L.S * 2 + 0.6).toFixed(1)} m, parado, não chega: quem acende anda até o meio da grade)`);
  // OS CESTOS: o posicionar mira a 1ª superfície no caminho (scene.ts `aimPoint`), e a borda vazada do cesto é superfície. Com o fundo a 0,9 m e a
  // borda a 1,4, nenhum raio do olho (1,6) passa por cima da borda e cai no fundo de onde o jogador consegue ficar (a 0,3 m da borda, no mínimo):
  // a mira bate na grade e o dado nasce do lado de FORA. Por isso o módulo põe em volta do cesto uma caixa de mira invisível com soquete (como o
  // cilindro do braseiro): mirar o cesto põe o dado no fundo dele (`C7Hook.basket`, src/scene/c7.ts)
  const porCima = (d, alvo) => (EYE - L.CESTO) * alvo / (d + alvo) > L.BORDA; // o raio até um ponto `alvo` m dentro do cesto passa acima da borda?
  const semColetor = [0.3, 0.5, 0.8, 1.2].some((d) => [0.2, 0.35, 0.5, 0.7].some((a) => porCima(d, a)));
  check(!semColetor, `sem o coletor, o dado não entra no cesto posicionando (fundo a ${L.CESTO} m, borda a ${(L.CESTO + L.BORDA).toFixed(1)} m, olho a ${EYE}): a mira bate na borda`);
  check(Math.hypot(0.8, EYE - (L.CESTO + L.BORDA / 2)) <= PLACE && Math.hypot(2.5, EYE - (L.CESTO + L.BORDA / 2)) <= PLACE && Math.hypot(1.0, EYE - (L.CESTO - L.SINK + L.BORDA)) <= PLACE, 'com o coletor, o cesto se posiciona do chão do salão, de perto ou a 2,5 m (e o do 0 também embaixo, no poço dele)');
  // a chama que LAMBE: o poste 0 que parou perto do alto (o dado recolhido antes de ele chegar: IGUAL segura em qualquer ponto) ainda conta
  check(L.LAMBE < L.SINK / 2 && L.BEAM - (FLAME - L.LAMBE) <= 0.8, `a tocha conta até ${L.LAMBE} m abaixo da altura (a chama ainda lambe a canaleta: ${(L.BEAM - FLAME + L.LAMBE).toFixed(2)} m até o bico); afundada (${L.SINK} m), não`);
  // ── o tempo: as tochas duram 40 s (a chama encolhe nos últimos 6) ──
  // depois de erguer o 0 (Peso no cesto, recolher): trocar para o Fogo, quatro arremessos do lado do poste do meio, trocar para o Peso, andar até o
  // cesto do 8 (1,5 m para fora do poste 8; posiciona-se a 1,2 m dele), posicionar, o poste sobe (1,3 m a ~1 m/s, com arranque) e as vigas correm
  const anda8 = Math.hypot(POS(8)[0] + 1.5 - ST[0], POS(8)[1] - ST[1]) - 1.2;
  const sobe = L.SINK / 1.0 + 1.0 / 3.0, viga = 1.2;
  const plano = (arremesso, anda) => 3 * arremesso + 0.5 + anda8 / anda + 1.0 + sobe + viga; // (da 1ª chama à leitura)
  const bom = plano(3.0, 4.2), lento = plano(6.0, 1.5);
  check(lento < 34, `da 1ª tocha acesa à leitura: ${bom.toFixed(1)} s com a mão firme (3 s por arremesso) e ${lento.toFixed(1)} s devagar (6 s por arremesso, andando): antes de a 1ª chama começar a encolher (34 s)`);
  // ── o que se vê do patamar (7,6 m acima): o parapeito maciço esconde o que fica perto da parede, embaixo ──
  // (o olho a 0,6 m da beira de fora do parapeito: o raio que passa rente a ela desce 1,6 - parapeito em 0,6 m)
  const desce = (EYE - L.PARAPEITO) / 0.6;
  const dMin = (y) => (L.PATAMAR + EYE - y) / desce - 0.6; // da beira de fora do parapeito
  const dChama = dMin(FLAME - L.SINK), dViga = dMin(L.BEAM + 0.3);
  console.log(`    do patamar (7,6 m acima), o guarda-corpo da sala é de ferro vazado: a grade e as vigas se veem de logo embaixo; se fosse maciço (${L.PARAPEITO} m), as vigas só a partir de ${dViga.toFixed(1)} m da beira e a chama afundada a partir de ${dChama.toFixed(1)} m`);
  // ── testar sem pensar (um dado só, as tochas de 40 s) ──
  {
    let seed = 11;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    const T = { fogo: 3.0, pesa: 2.5, recolhe: 0.6 };
    const tenta = (escolhe) => {
      let up0 = false, d = 'mao', t = 0, n = 0;
      const ate = new Array(N).fill(-1);
      while (n < 5000) {
        const { up0: u0, up8 } = passo(up0, d);
        up0 = u0;
        let lit = 0;
        for (let k = 0; k < N; k++) if (ate[k] > t) lit |= 1 << k;
        if (leitura(up0, up8, lit)) return { n, t };
        const a = escolhe(d, lit);
        n++;
        if (a === 'recolhe') { d = 'mao'; t += T.recolhe; }
        else if (typeof a === 'number') { if (!((lit >> a) & 1)) ate[a] = t + T.fogo + 40; t += T.fogo; }
        else { d = a; t += T.pesa; }
      }
      return { n, t };
    };
    const media = (f, k = 3000) => { let sn = 0, st = 0; for (let i = 0; i < k; i++) { const r = f(); sn += r.n; st += r.t; } return [sn / k, st / k]; };
    const [an, at] = media(() => tenta((d) => (d !== 'mao' ? 'recolhe' : (() => { const i = Math.floor(rnd() * (N + 4)); return i < N ? i : LUG[1 + i - N]; })())));
    const [pn, pt] = media(() => tenta((d) => (d !== 'mao' ? 'recolhe' : (() => { const i = Math.floor(rnd() * (9 + 2)); return i < 9 ? i : ['cesto0', 'cesto8'][i - 9]; })())));
    console.log(`    ao acaso (12 tochas, 2 cestos e 2 postes): ${an >= 4999 ? 'mais de 5000 ações (quase nunca acerta)' : an.toFixed(0) + ' ações'}, ~${(at / 60).toFixed(0)} min ou mais; só nos postes e nos cestos: ${pn.toFixed(0)} ações, ~${(pt / 60).toFixed(0)} min; quem pensa: 9 ações, ~1 min`);
    check(an > 10 * 9 && pn > 5 * 9, 'chutar custa muito mais que ler (sem punição: é área livre; só o tempo e as tochas que se apagam)');
  }
}

// ── C8 ──
console.log('C8 · s11 O Mirante dos Pesos (Fogo + Peso + giz, camada 2; gema do capítulo 2, a 2ª)');
{
  const CORDAS = [[0, 1], [6, 7], [3], [4], [3, 4], [8], [2]]; // uma pedra sozinha ou uma barra com duas
  const combos = (n, k, st = 0) => (k === 0 ? [[]] : Array.from({ length: n - st }, (_, i) => i + st).flatMap((i) => combos(n, k - 1, i + 1).map((c) => [i, ...c])));
  const ALVO = glifo(W.contar);
  check(ALVO.p === '0,1,5,6,7' && ALVO.l === '0-6,1-7', `CONTAR no léxico: pontos ${ALVO.p}, linhas ${ALVO.l} (as duas linhas passam por cima das placas 3 e 4, que ficam em cima)`);
  check(!W.contar.g.F, 'CONTAR não tem moldura: placas e giz conseguem escrevê-lo');
  const certos = [];
  let tot = 0;
  for (let k = 0; k <= CORDAS.length; k++)
    for (const ch of combos(CORDAS.length, k))
      for (const d of [null, 0, 1, 2, 3, 4, 5, 6, 7, 8]) {
        tot++;
        const pts = [...new Set([...ch.flatMap((i) => CORDAS[i]), ...(d == null ? [] : [d])])].sort((a, b) => a - b).join();
        if (pts === ALVO.p) certos.push({ ch: ch.map((i) => CORDAS[i].join('+')), d });
      }
  check(certos.length === 1 && certos[0].d === 5 && certos[0].ch.join() === '0+1,6+7', `um jeito só de afundar exatamente as placas de CONTAR: ${certos.map((c) => `queimar [${c.ch.join(' · ')}] e o dado no ${c.d}`).join(' | ')}`);
  check(certos.every((c) => c.d != null), 'só com pedras não dá: o ponto sozinho (5) é o lugar do dado');
  check(!certos.some((c) => c.ch.some((x) => ['3', '4', '3+4'].includes(x))), 'as pedras do 3, do 4 e a barra 3-4 são iscas: as linhas de giz passam por cima delas');
  check(!casa(W.contar, '0,1,3,5,6,7', '0-6,1-7'), 'com a placa 3 afundada, a coluna riscada tem um ponto a mais no meio: a Casa não lê');
  const iguais = words.filter((w) => glifo(w).p === ALVO.p);
  check(iguais.length === 1 && iguais[0].id === 'contar', `com esses cinco pontos, uma palavra só: ${iguais.map((w) => w.id).join(', ')}`);
  console.log(`    ${tot} combinações de cordas e dado, e as linhas de giz por cima; errado (um ponto a mais, uma linha torta): nada acontece; recolher o dado e`);
  console.log('    esperar a Casa subir as pedras (~10 s, sem escuro: é área livre)');
}
console.log(fail ? '\nFALHOU' : '\nOK: as constelações do capítulo 2 têm um glifo só cada uma e pedem a ferramenta nova.');
process.exit(fail ? 1 : 0);
