// Verifica as CONSTELAÇÕES do capítulo 2 (docs/cap2/puzzles.md; a regra de PUZZLES_PROPOSTAS.md §3 e a evolução do §3c). Uso:
// node tools/verify_c2_constelacoes.mjs
// No capítulo 2 a constelação passa a pedir o Peso (C7) e, depois do meio, o giz (C8), em paralelo com os puzzles do caminho.
//   C7 · s4, A Casa das Máquinas (respiro 1): nove postes de tocha em grade no salão de baixo, vistos do patamar alto; duas VIGAS de pedra com
//        canaleta por cima cruzam o salão sobre a fileira do fundo (0-2) e a da frente (6-8). Uma tocha só conta na ALTURA DAS VIGAS (é de lá que
//        o fogo corre pela canaleta da viga). Dois postes, o 0 e o 8, estão AFUNDADOS, cada um numa corrente com contrapeso: o do 0 é IGUAL (o
//        dado de Peso no cesto o sobe e ele fica), o do 8 PENDE (sobe só enquanto o dado está no cesto). Glifo: IGUAL, o da face do Peso.
//   C8 · s11, O Mirante dos Pesos (respiro 2, camada 2: volta-se depois da Lousa de Giz, s13): embaixo do parapeito, uma lousa de PLACAS 3×3 velha
//        com uma coisa pendurada por corda em cima de CADA placa (as barras 0-1, 3-4 e 6-7, as pedras sozinhas 2, 5 e 8; a regra da Lousa de
//        Pedra, s5: a pedra que cai afunda a placa e fica; o dado de Peso numa placa livre é o último ponto; src/scene/c8.ts, `C8_GEO`) e o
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
// A regra é a de src/scene/c8.ts (`makeC8`), e a geometria da lousa é o bloco `C8_GEO` de lá (este verificador o LÊ): uma lousa velha de PLACAS 3×3;
// em cima de cada placa pende UMA coisa (uma pedra sozinha ou a ponta de uma barra com duas); o dado de Fogo queima a corda e o que ela segura cai e
// fica (a placa afunda); o dado de Peso numa placa LIVRE é o último ponto e é com ele lá que a Casa lê; o risco de giz no chão de placa a placa é a
// LINHA. A Casa lê CONTAR (pontos 0, 1, 5, 6, 7; linhas 0-6 e 1-7, por cima das placas 3 e 4, que ficam em cima). Errado: nada (área livre); o dado
// sai da placa sem leitura e a Casa puxa as pedras de volta.
console.log('C8 · s11 O Mirante dos Pesos (Fogo + Peso + giz, camada 2; gema do capítulo 2, a 2ª)');
{
  const SRC = readFileSync(new URL('../src/scene/c8.ts', import.meta.url), 'utf8');
  const GEO = JSON.parse(SRC.match(/export const C8_GEO = (\{.*\}); \/\/ fim do C8_GEO/)[1]);
  const GR = GEO.grupos;
  const ALVO = glifo(W.contar);
  const sortN = (a) => [...a].sort((x, y) => x - y);
  check(ALVO.p === '0,1,5,6,7' && ALVO.l === '0-6,1-7', `CONTAR no léxico: pontos ${ALVO.p}, linhas ${ALVO.l} (as duas linhas passam por cima das placas 3 e 4, que ficam em cima)`);
  check(!W.contar.g.F, 'CONTAR não tem moldura: placas e giz conseguem escrevê-lo');
  const cobre = new Array(9).fill(0);
  GR.flat().forEach((c) => cobre[c]++);
  check(cobre.every((n) => n === 1), `em cima de cada placa pende uma coisa só (${GR.map((g) => g.join('-')).join(', ')}): nenhuma casa vazia, a falta de pedra não entrega o lugar do dado`);
  // a leitura dos PONTOS: as cordas queimadas (máscara em GR) e a placa do dado (nunca uma com pedra caída: o dado fica em cima da pedra)
  const pontos = (m, d) => {
    const pedras = GR.filter((_, k) => (m >> k) & 1).flat();
    if (d == null || pedras.includes(d)) return null; // sem o dado numa placa livre a Casa não lê
    return sortN(new Set([...pedras, d])).join();
  };
  const certos = [];
  let tot = 0;
  for (let m = 0; m < 1 << GR.length; m++)
    for (const d of [null, 0, 1, 2, 3, 4, 5, 6, 7, 8]) {
      tot++;
      if (pontos(m, d) === ALVO.p) certos.push({ q: GR.filter((_, k) => (m >> k) & 1).map((g) => g.join('-')), d });
    }
  check(certos.length === 1 && certos[0].d === 5 && certos[0].q.join() === '0-1,6-7', `um jeito só de afundar exatamente as placas de CONTAR, de ${tot} (cordas × o dado): ${certos.map((c) => `queimar [${c.q.join(' · ')}] e o dado no ${c.d}`).join(' | ')}`);
  const m01 = 1 << GR.findIndex((g) => g.join() === '0,1');
  const m67 = 1 << GR.findIndex((g) => g.join() === '6,7');
  const m34 = 1 << GR.findIndex((g) => g.join() === '3,4');
  const m5 = 1 << GR.findIndex((g) => g.join() === '5');
  check(pontos(m01 | m34 | m67, 5) === '0,1,3,4,5,6,7', 'o hábito de encher a coluna (queimar também a barra 3-4): as placas 3 e 4 afundam embaixo das linhas, dois pontos a mais; a Casa não lê');
  check([0, 1, 2, 3, 4, 5, 6, 7, 8].every((d) => pontos(m01 | m67 | m5, d) !== ALVO.p), 'queimar a pedra do 5 (o ponto sozinho feito de pedra): o dado não tem placa livre que seja de CONTAR (o dado é o último ponto, a regra da s5)');
  check([0, 1, 2, 3, 4, 5, 6, 7, 8].every((d) => pontos((1 << GR.length) - 1, d) == null), 'queimar tudo: as nove placas com pedra, o dado não afunda nenhuma: nada');
  // a pista aponta uma palavra, e a lousa confirma a orientação: das 8 posições do desenho (girado, espelhado), só a certa se constrói
  const iguais = words.filter((w) => glifo(w).p === ALVO.p);
  check(iguais.length === 1 && iguais[0].id === 'contar', `com esses cinco pontos, uma palavra só: ${iguais.map((w) => w.id).join(', ')}`);
  const montavel = new Set();
  for (let m = 0; m < 1 << GR.length; m++) for (let d = 0; d < 9; d++) if (pontos(m, d)) montavel.add(pontos(m, d));
  const SIM = [(c, r) => [c, r], (c, r) => [2 - c, r], (c, r) => [c, 2 - r], (c, r) => [2 - c, 2 - r], (c, r) => [r, c], (c, r) => [2 - r, c], (c, r) => [r, 2 - c], (c, r) => [2 - r, 2 - c]];
  const vira = (f, i) => { const [c, r] = f(i % 3, Math.floor(i / 3)); return c + 3 * r; };
  const poses = SIM.map((f) => sortN(new Set(ALVO.p.split(',').map(Number).map((i) => vira(f, i)))).join());
  const deu = [...new Set(poses)].filter((p) => montavel.has(p));
  check(deu.length === 1 && deu[0] === ALVO.p, `o desenho da pista girado ou espelhado (${new Set(poses).size} posições diferentes; de cabeça para baixo é o mesmo) não se monta com essas cordas: só a certa (quem lê do lado errado não consegue nem afundar os pontos)`);
  const escreve = words.filter((w) => montavel.has(glifo(w).p));
  check(escreve.length > 5, `a lousa consegue afundar os pontos de ${escreve.length} palavras do léxico (o giz faz qualquer linha): sem a pista, não se sabe qual`);
  // as LINHAS (a regra da s13): verbo = pontos E linhas
  check(!casa(W.contar, '0,1,5,6,7', '') && !casa(W.contar, '5', '0-6,1-7') && !casa(W.contar, '0,1,3,5,6,7', '0-6,1-7'), 'só os pontos (sem o giz), só o giz (sem os pontos, o dado no 5) ou a placa 3 afundada embaixo da linha: nada; o verbo pede os pontos E as linhas');
  // ── o GIZ: a Casa olha o chão entre as placas, vão por vão (o código de c8.ts, `samples` e `readChalk`) ──
  const P = GEO.passo, hu = GEO.meia / P, LAT = GEO.giz.lat;
  const RC = (i) => [i % 3, Math.floor(i / 3)];
  const at = (c, r) => [(c - 1) * P, (r - 1) * P];
  const key = (a, b) => `${Math.min(a, b)}-${Math.max(a, b)}`;
  const GAPS = [];
  for (let a = 0; a < 9; a++) for (let b = a + 1; b < 9; b++) {
    const [ca, ra] = RC(a), [cb, rb] = RC(b);
    if (Math.max(Math.abs(ca - cb), Math.abs(ra - rb)) !== 1) continue;
    const diag = ca !== cb && ra !== rb;
    GAPS.push({ key: key(a, b), a, b, diag, pts: (diag ? GEO.giz.diag : GEO.giz.orto).map((s) => at(ca + (cb - ca) * (hu + (1 - 2 * hu) * s), ra + (rb - ra) * (hu + (1 - 2 * hu) * s))) });
  }
  const unit = (a, b) => {
    const [ca, ra] = RC(a), [cb, rb] = RC(b);
    const n = Math.max(Math.abs(cb - ca), Math.abs(rb - ra));
    return Array.from({ length: n }, (_, s) => key(ca + ((cb - ca) / n) * s + 3 * (ra + ((rb - ra) / n) * s), ca + ((cb - ca) / n) * (s + 1) + 3 * (ra + ((rb - ra) / n) * (s + 1))));
  };
  const ALVO_G = ALVO.l.split(',').flatMap((l) => unit(...l.split('-').map(Number))).sort().join();
  check(GAPS.length === 20 && ALVO_G === '0-3,1-4,3-6,4-7', `20 vãos (12 retos, 8 diagonais); CONTAR risca 4: ${ALVO_G}`);
  const le = (dots) => GAPS.filter((g) => g.pts.every(([x, z]) => dots.some((d) => (d[0] - x) ** 2 + (d[1] - z) ** 2 < LAT * LAT))).map((g) => g.key).sort().join();
  // a folga: para a Casa ler um vão a mais, o risco tem de passar a menos de `lat` de TODOS os pontos dele. Um risco reto perfeito de um meio de
  // placa ao vizinho (os vãos retos, os de CONTAR) fica a quanto do ponto mais longe de outro vão?
  const dSeg = ([x, z], [ax, az], [bx, bz]) => { const vx = bx - ax, vz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz))); return Math.hypot(x - ax - vx * t, z - az - vz * t); };
  const folgaDe = (gs) => Math.min(...gs.flatMap((g) => GAPS.filter((h) => h !== g).map((h) => Math.max(...h.pts.map((p) => dSeg(p, at(...RC(g.a)), at(...RC(g.b))))))));
  const fReto = folgaDe(GAPS.filter((g) => !g.diag)), fDiag = folgaDe(GAPS.filter((g) => g.diag));
  check(fReto - LAT >= 0.5, `um risco reto perfeito, de um meio de placa ao vizinho, fica a ${fReto.toFixed(2)} m de algum ponto de qualquer outro vão: com a tolerância de ${LAT} m, sobram ${(fReto - LAT).toFixed(2)} m de tremida antes de a Casa ler um vão a mais`);
  console.log(`    (nas diagonais, as duas de um canto se cruzam: um risco diagonal perfeito fica a ${fDiag.toFixed(2)} m do ponto mais longe da outra, folga de ${(fDiag - LAT).toFixed(2)} m; CONTAR não tem diagonal, e quem risca uma já errou)`);
  // a mão de verdade: riscos tremidos (desvio de até 10 cm, onda de até 6 cm, começo e fim até 10 cm fora do meio da placa), um pontinho a cada 2 cm
  let seed = 7;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const risco = (A, B, off, amp) => {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L, f1 = 1 + rnd() * 3, f2 = rnd() * 6;
    const out = [];
    for (let s = 0; s <= L; s += 0.02) { const o = off + amp * Math.sin((s / L) * Math.PI * f1 + f2); out.push([A[0] + ux * s - uz * o, A[1] + uz * s + ux * o]); }
    return out;
  };
  const mao = (a, b, k = 1) => {
    const A = at(...RC(a)), B = at(...RC(b)), j = () => (rnd() - 0.5) * 0.2 * k;
    return risco([A[0] + j(), A[1] + j()], [B[0] + j(), B[1] + j()], (rnd() - 0.5) * 0.2 * k, rnd() * 0.06 * k);
  };
  let okSol = 0, okIso = 0, nIso = 0, okDia = 0, nDia = 0, okLargo = 0;
  const N = 1500;
  for (let i = 0; i < N; i++) if (le([...mao(0, 6), ...mao(1, 7)]) === ALVO_G) okSol++;
  for (let i = 0; i < N; i++) if (le([...mao(0, 6, 1.4), ...mao(1, 7, 1.4)]) === ALVO_G) okLargo++;
  for (let i = 0; i < N; i++) for (const g of GAPS) {
    if (g.diag) { nDia++; if (le(mao(g.a, g.b)) === g.key) okDia++; } else { nIso++; if (le(mao(g.a, g.b)) === g.key) okIso++; }
  }
  check(okSol === N, `a solução riscada à mão (dois riscos tremidos, de 0 a 6 e de 1 a 7, até ~26 cm fora da reta): a Casa lê os 4 vãos em ${okSol} de ${N} (com a mão 40% mais torta, ${okLargo})`);
  check(okIso === nIso, `um risco reto tremido num vão qualquer acende só ele: ${okIso} de ${nIso} (nenhum vão vizinho, nenhuma diagonal por engano)`);
  console.log(`    (um risco diagonal tremido acende só ele em ${okDia} de ${nDia}${okDia < nDia ? '; o resto acende também a diagonal que cruza: errado do mesmo jeito' : ''})`);
  check(le(risco(at(0, 0), at(0, 2), LAT + 0.05, 0)) === '', `um risco ${((LAT + 0.05) * 100).toFixed(0)} cm fora da reta das placas não é linha (o risco vai de placa a placa)`);
  check(le(risco(at(0, 0), at(0, 1), 0, 0.02)) === '0-3' && le(risco(at(0, 0.6), at(0, 1.4), 0, 0)) === '', 'o risco tem de ir de uma placa até a outra: um pedaço no meio do vão não conta');
  // ── contra o motor: o alcance (PHYS de scene.ts: Fogo 8,5 m/s, +0,12, g 16; a mão 0,26 abaixo do olho; posicionar 3,2 m; giz 4,5 m) ──
  const FOGO = { speed: 8.5, up: 0.12, g: 16, e: 0.5 }, R = 0.22, EYE = 1.6, PLACE = 3.2, GIZ = 4.5, TETO = 6.95; // (o pátio da lousa: 2,25 m abaixo da galeria, teto a 6,95; planta_cap2.py)
  check(GEO.pendura - (EYE + 0.15) >= 0.4, `as pedras penduradas ficam ${(GEO.pendura - EYE - 0.15).toFixed(2)} m acima da cabeça: anda-se por baixo delas (e a mira de posicionar, que desce do olho, nunca bate nelas)`);
  const cordas = GR.map((g) => { const cs = g.map((i) => at(...RC(i))); return { x: cs.reduce((s, c) => s + c[0], 0) / cs.length, z: cs.reduce((s, c) => s + c[1], 0) / cs.length, top: GEO.pendura + GEO.pedra.h + (g.length > 1 ? GEO.barra : 0), g }; });
  const pico = EYE - 0.26 + (FOGO.speed * (1 + FOGO.up)) ** 2 / (2 * FOGO.g);
  check(GEO.corda <= TETO - 0.3 && pico < GEO.corda + 0.3, `a corda queima até ${GEO.corda} m acima da lousa, pelo menos (a sala pode prendê-la mais alto, ropeTop; o pátio tem ${TETO} m); do chão da lousa, o dado de Fogo não sobe acima de ${pico.toFixed(2)}`);
  const PLACAS = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => { const [x, z] = at(...RC(i)); return { x0: x - GEO.meia, x1: x + GEO.meia, y0: 0, y1: 0.07, z0: z - GEO.meia, z1: z + GEO.meia }; });
  const d2 = (b, x, y, z) => (x - Math.min(b.x1, Math.max(b.x0, x))) ** 2 + (y - Math.min(b.y1, Math.max(b.y0, y))) ** 2 + (z - Math.min(b.z1, Math.max(b.z0, z))) ** 2;
  const toca = (c, x, y, z) => Math.hypot(x - c.x, z - c.z) < GEO.hit && y > c.top - 0.3 && y < GEO.corda;
  // um arremesso de Fogo do olho (ex, ez) com a mira na corda k, na altura `ya` (c8.ts `fireAim`: com a mira em qualquer altura da corda, o alvo é
  // o PÉ dela, logo acima do olhal, e o arremesso vai nele pelo arco baixo do motor, `arcTo`; longe demais para o arco, sai reto na direção do
  // olhar, com o `up` de sempre; nos dois casos a trava `lock` só deixa a corda mirada queimar): a mão do motor, a ajuda de mira (fireNear: 0,5 m
  // no PC, 0,75 no celular), passos de 1/120 s, o quique nas placas. Devolve 'arco' (acertou pelo arco: a altura da mira não importa), 'reto'
  // (acertou no arremesso reto: depende de onde se mira) ou false
  const voa = (ex, ez, k, ya, assist = 0.5) => {
    const c = cordas[k], cy = c.top + 0.06;
    ya = Math.max(c.top + 0.06, Math.min(GEO.corda - 0.1, ya));
    const dx = c.x - ex, dy = ya - EYE, dz = c.z - ez, L = Math.hypot(dx, dy, dz);
    const fx = dx / L, fy = dy / L, fz = dz / L, hl = Math.hypot(fx, fz) || 1, rx = -fz / hl, rz = fx / hl;
    const hx = ex + 0.6 * fx + 0.3 * rx, hy = EYE - 0.26, hz = ez + 0.6 * fz + 0.3 * rz;
    const X = Math.hypot(c.x - hx, c.z - hz);
    const v2 = FOGO.speed ** 2, g = FOGO.g, disc = v2 * v2 - g * (g * X * X + 2 * (cy - hy) * v2);
    let V, como = 'reto';
    if (X >= 0.05 && disc >= 0) {
      como = 'arco';
      const th = Math.atan((v2 - Math.sqrt(disc)) / (g * X)), vh = FOGO.speed * Math.cos(th);
      V = [((c.x - hx) / X) * vh, FOGO.speed * Math.sin(th), ((c.z - hz) / X) * vh];
    } else V = [fx * FOGO.speed, fy * FOGO.speed + FOGO.up * FOGO.speed, fz * FOGO.speed];
    const Pp = [hx, hy, hz];
    const dt = 1 / 120;
    for (let i = 0; i < 480; i++) {
      if (i % 2 === 0) {
        const q = Math.max(c.top + 0.06, Math.min(GEO.corda - 0.1, Pp[1])); // (fireNear: o ponto da corda na altura do dado)
        const nx = c.x - Pp[0], ny = q - Pp[1], nz = c.z - Pp[2], nd = Math.hypot(nx, ny, nz);
        if (nd < assist && nd > 0.02 && nx * V[0] + ny * V[1] + nz * V[2] > 0) {
          const sp = Math.max(5, Math.hypot(V[0], V[1], V[2])) / nd, kk = 1 - Math.exp(-2 * dt * 14);
          V[0] += (nx * sp - V[0]) * kk; V[1] += (ny * sp - V[1]) * kk; V[2] += (nz * sp - V[2]) * kk;
        }
      }
      V[1] -= g * dt;
      Pp[0] += V[0] * dt; Pp[1] += V[1] * dt; Pp[2] += V[2] * dt;
      if (Pp[1] < R) { Pp[1] = R; if (V[1] < 0) V[1] = -V[1] * FOGO.e; }
      if (Pp[1] > TETO - R) { Pp[1] = TETO - R; if (V[1] > 0) V[1] = -V[1] * FOGO.e; }
      if (toca(c, ...Pp)) return como;
      for (const b of PLACAS) if (d2(b, ...Pp) < R * R) { Pp[1] = Math.max(Pp[1], b.y1 + R); if (V[1] < 0) V[1] = -V[1] * FOGO.e; }
      if (Pp[1] <= R + 0.01 && Math.hypot(...V) < 0.45) return false;
    }
    return false;
  };
  // a mira sobe e desce pela corda (do olhal até em cima): o jogador acha a altura que dá
  const ALT = [];
  for (let y = 2.7; y <= GEO.corda - 0.1 + 1e-6; y += 0.2) ALT.push(y);
  const queima = (x, z, k, assist = 0.5) => ALT.some((y) => voa(x, z, k, y, assist));
  const semPontaria = (x, z, k) => ALT.every((y) => voa(x, z, k, y) === 'arco');
  // de onde se queima cada corda: uma grade de 25 cm na lousa e 2,5 m em volta (o jogador pode pisar nas placas: gente não afunda placa)
  const LUG = [];
  for (let x = -1.5 * P - 2.5; x <= 1.5 * P + 2.5 + 1e-6; x += 0.25) for (let z = -1.5 * P - 2.5; z <= 1.5 * P + 2.5 + 1e-6; z += 0.25) if (!cordas.some((c) => Math.hypot(x - c.x, z - c.z) < 0.3)) LUG.push([x, z]);
  const t0 = Date.now();
  const porK = cordas.map((c, k) => LUG.filter(([x, z]) => queima(x, z, k)));
  const porKcel = cordas.map((c, k) => LUG.filter(([x, z]) => queima(x, z, k, 0.75)).length);
  const raio = (c, l) => Math.max(...l.map(([x, z]) => Math.hypot(x - c.x, z - c.z)));
  const perto = (c) => LUG.filter(([x, z]) => Math.hypot(x - c.x, z - c.z) <= 3.0);
  porK.forEach((l, k) => {
    const c = cordas[k], pp = perto(c), ok = pp.filter(([x, z]) => semPontaria(x, z, k)).length;
    const arco = LUG.filter(([x, z]) => semPontaria(x, z, k));
    check(ok === pp.length, `a corda ${c.g.join('-')}: de todo lugar a até 3 m dela queima pelo arco, com a mira em qualquer altura da corda (${ok} de ${pp.length}; pelo arco até ${raio(c, arco).toFixed(1)} m); mirando mais alto, de ${l.length} lugares (no celular ${porKcel[k]}), até ${raio(c, l).toFixed(1)} m`);
  });
  // do lugar natural: a frente da lousa (do lado de quem vem do parapeito), no meio, a 1,2 m da fileira de cá
  const FR = [0, 1.5 * P + 1.2];
  const daFrente = cordas.map((c, k) => queima(FR[0], FR[1], k));
  console.log(`    da frente da lousa, no meio (a 1,2 m das placas de cá): ${cordas.map((c, k) => `${c.g.join('-')} ${daFrente[k] ? 'sim' : 'não'}`).join(', ')}; as de lá pedem uns passos para dentro da lousa (anda-se por baixo das pedras)`);
  const MEIO = [0, 0.9];
  const doMeio = cordas.map((c, k) => semPontaria(MEIO[0], MEIO[1], k));
  check(doMeio.every(Boolean), `de pé no meio da lousa (entre a placa 4 e a 7), o Fogo queima as seis cordas sem dar um passo e sem acertar a altura: ${cordas.map((c, k) => `${c.g.join('-')} ${doMeio[k] ? 'sim' : 'não'}`).join(', ')}`);
  console.log(`    (${LUG.length * cordas.length * ALT.length * 2} arremessos simulados em ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  // posicionar o dado de Peso na placa 5 (o meio dela, o dado assentado em cima: 0,07 + R) e riscar as duas colunas
  const p5 = at(2, 1);
  const dP = (x, z) => Math.hypot(x - p5[0], z - p5[1], EYE - (0.07 + R));
  const lugP = LUG.filter(([x, z]) => dP(x, z) <= PLACE);
  check(dP(p5[0] + GEO.meia + 1.0, p5[1]) <= PLACE && dP(p5[0], p5[1] + P) <= PLACE, `posicionar na placa 5: do lado de fora, a 1 m da borda (${dP(p5[0] + GEO.meia + 1.0, p5[1]).toFixed(2)} m de mira), ou de pé na placa 8 (${dP(p5[0], p5[1] + P).toFixed(2)}); de ${lugP.length} lugares`);
  const colunas = GAPS.filter((g) => ALVO_G.split(',').includes(g.key)).flatMap((g) => g.pts);
  const ENTRE = [-P / 2, 0], LADO = [-1.5 * P - 0.8, 0];
  const dG = (sp) => Math.max(...colunas.map(([x, z]) => Math.hypot(x - sp[0], z - sp[1], EYE)));
  check(dG(ENTRE) <= GIZ - 1, `riscar as duas colunas de um lugar só, de pé entre elas no meio da lousa: o ponto mais longe a ${dG(ENTRE).toFixed(2)} m (o giz risca até ${GIZ}); de fora, à esquerda, a 0,8 m da coluna 0-3-6: ${dG(LADO).toFixed(2)} m`);
  console.log('    não há relógio: as pedras caídas ficam até o dado de Peso sair de uma placa; o giz fica até o jogador apagar');
  // ── testar sem pensar ──
  {
    const T = { queima: 3.0, poe: 2.5, recolhe: 0.6, repoe: GEO.repoe.espera + GEO.pendura / GEO.repoe.sobe };
    let s2 = 21;
    const r2 = () => ((s2 = (s2 * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    let n = 0, t = 0;
    const K = 4000;
    for (let i = 0; i < K; i++) {
      // ao acaso, dando o giz de graça (o certo já riscado): cordas ao acaso e o dado numa placa ao acaso, até dar
      for (let tent = 1; ; tent++) {
        let m = 0;
        for (let k = 0; k < GR.length; k++) if (r2() < 0.5) m |= 1 << k;
        const d = Math.floor(r2() * 9);
        const q = GR.filter((_, k) => (m >> k) & 1).length;
        t += q * T.queima + T.poe;
        if (pontos(m, d) === ALVO.p) { n += tent; break; }
        t += T.recolhe + (q ? T.repoe : 0);
      }
    }
    console.log(`    ao acaso, mesmo com o giz certo de graça: ${(n / K).toFixed(0)} tentativas, ~${(t / K / 3600).toFixed(1)} h (o giz ao acaso: 2^20 desenhos no chão, nunca); quem leu a pista e erra um hábito (a coluna cheia, a pedra do 5): 2 a 3 tentativas; quem pensa: 1, ~1 min`);
    check(n / K > 100, 'chutar custa muito mais que ler (sem punição: é área livre; só o tempo de queimar, pôr e esperar a Casa repor)');
  }
}
console.log(fail ? '\nFALHOU' : '\nOK: as constelações do capítulo 2 têm um glifo só cada uma e pedem a ferramenta nova.');
process.exit(fail ? 1 : 0);
