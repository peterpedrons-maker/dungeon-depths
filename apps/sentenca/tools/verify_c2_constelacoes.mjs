// Verifica as CONSTELAÇÕES do capítulo 2 (docs/cap2/puzzles.md; a regra de PUZZLES_PROPOSTAS.md §3 e a evolução do §3c). Uso:
// node tools/verify_c2_constelacoes.mjs
// No capítulo 2 a constelação passa a pedir o Peso (C7) e, depois do meio, o giz (C8), em paralelo com os puzzles do caminho.
//   C7 · s4, A Casa das Máquinas (respiro 1): nove postes de tocha em grade no salão de baixo, vistos do patamar alto; duas VIGAS de pedra com
//        canaleta por cima cruzam o salão sobre a fileira do fundo (0-2) e a da frente (6-8). Uma tocha só conta na ALTURA DAS VIGAS (é de lá que
//        o fogo corre pela canaleta da viga). Dois postes, o 0 e o 8, estão AFUNDADOS, cada um numa corrente com contrapeso: o do 0 é IGUAL (o
//        dado de Peso no cesto o sobe e ele fica), o do 8 PENDE (sobe só enquanto o dado está no cesto). Glifo: IGUAL, o da face do Peso.
//   C8 · s11, O Mirante dos Pesos (respiro 2, ESCONDIDA; 2ª versão, DESIGN.md §156): no pátio, uma LONA velha cobre a lousa de placas 3×3 e as
//        rachaduras frias; o Fogo a queima. As placas TRAVAM (o dado de Peso pousado afunda a placa; recolhido, ela fica; de novo, ela solta): o
//        dado é a pena, não o último ponto. O giz no chão, de placa a placa, é a linha (s13). O glifo: CONTAR. A pista: a capa POLIDA do
//        parapeito; esfregado o giz (a s10), aparece o risco que as mãos gastaram, duas barras e um ponto. src/scene/c8.ts, `C8_GEO`.
// O sinal é o de sempre: rachaduras FRIAS no chão (na C7 no centro; na C8, ao lado da lousa, porque o 4 é casa da grade); o braseiro que sobe fica
// em pé até acender; acendê-lo abre o nicho. (Na C8, as rachaduras ficam embaixo da lona.)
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

// ── C8 (2ª versão, 30/11: DESIGN.md §156; a 1ª era a s13 sem a roda, e o Pedro pediu uma ideia própria e um segredo de verdade) ──
// A regra é a de src/scene/c8.ts (`makeC8`), e a geometria é o bloco `C8_GEO` de lá (este verificador o LÊ); a pista é o desenho de
// `polishedClue` em rooms/c2mirante.ts (este verificador lê os riscos dela). No pátio do Mirante não há máquina à vista: uma LONA velha cobre a
// lousa de placas 3×3 e as rachaduras frias. O Fogo queima a lona. As placas desta lousa TRAVAM (uma lingueta): o dado de Peso pousado afunda a
// placa; recolhido, ela fica; pousado de novo numa travada, ela solta e, recolhido, sobe. O giz no chão, de placa a placa, é a linha (s13). A Casa
// lê CONTAR (pontos 0, 1, 5, 6, 7; linhas 0-6 e 1-7), como quem assistia via, com a lona queimada. A pista: a capa POLIDA do parapeito; esfregado
// o giz, o risco que as mãos gastaram aparece (duas barras e um ponto). Errado: nada (área livre).
console.log('C8 · s11 O Mirante dos Pesos (Fogo + Peso + giz, escondida; gema do capítulo 2, a 2ª)');
{
  const SRC = readFileSync(new URL('../src/scene/c8.ts', import.meta.url), 'utf8');
  const GEO = JSON.parse(SRC.match(/export const C8_GEO = (\{.*\}); \/\/ fim do C8_GEO/)[1]);
  const ROOM = readFileSync(new URL('../src/scene/rooms/c2mirante.ts', import.meta.url), 'utf8');
  const ALVO = glifo(W.contar);
  const sortN = (a) => [...a].sort((x, y) => x - y);
  check(ALVO.p === '0,1,5,6,7' && ALVO.l === '0-6,1-7' && !W.contar.g.F, `CONTAR no léxico: pontos ${ALVO.p}, linhas ${ALVO.l}, sem moldura (placas e giz conseguem escrevê-lo)`);

  // ── A PISTA: o risco talhado embaixo do polido (lido de rooms/c2mirante.ts, `polishedClue`) ──
  const fn = ROOM.slice(ROOM.indexOf('function polishedClue'));
  const [, cS, cN, cCELL] = ROOM.match(/const CLUE = \{ S: ([\d.]+), N: (\d+), CELL: (\d+) \}/).map(Number);
  const barras = [...fn.slice(0, 1600).matchAll(/chalkAlong\(plot, (\[\[.*?\]\]), 0/g)].map((m) => JSON.parse(m[1]));
  const ponto = fn.slice(0, 1600).match(/chalkDot\(plot, ([\d.]+), ([\d.]+)/).slice(1, 3).map(Number);
  const casaDe = (x, y) => Math.min(2, Math.floor((x / cN) * 3)) + 3 * Math.min(2, Math.floor((y / cN) * 3));
  const lePista = () => {
    const pts = new Set(), lin = [];
    for (const b of barras) {
      const a = casaDe(...b[0]), z = casaDe(...b[b.length - 1]);
      pts.add(a); pts.add(z); lin.push(ln(a, z));
    }
    pts.add(casaDe(...ponto));
    return { p: sortN(pts).join(), l: lin.sort().join() };
  };
  const PISTA = lePista();
  check(barras.length === 2 && PISTA.p === ALVO.p && PISTA.l === ALVO.l, `o risco embaixo do polido (lido do desenho: ${barras.length} barras e um ponto), de pé, o alto para a lousa: pontos ${PISTA.p}, linhas ${PISTA.l} = CONTAR`);
  const mesmo = words.filter((w) => glifo(w).p === PISTA.p && glifo(w).l === PISTA.l);
  const comMoldura = Object.values(W).filter((w) => w.g && w.g.F && glifo(w).p === PISTA.p && glifo(w).l === PISTA.l);
  check(mesmo.length === 1 && mesmo[0].id === 'contar', `com esses pontos e essas linhas, uma palavra só: ${mesmo.map((w) => w.id).join(', ')}${comMoldura.length ? ` (com moldura, que placa não faz: ${comMoldura.map((w) => w.id).join(', ')})` : ''}`);
  // o desenho girado ou espelhado: o que a lousa escreveria em cada posição (a Casa só lê a posição de quem assistia, a do parapeito)
  const SIM = [(c, r) => [c, r], (c, r) => [2 - c, r], (c, r) => [c, 2 - r], (c, r) => [2 - c, 2 - r], (c, r) => [r, c], (c, r) => [2 - r, c], (c, r) => [r, 2 - c], (c, r) => [2 - r, 2 - c]];
  const vira = (f, i) => { const [c, r] = f(i % 3, Math.floor(i / 3)); return c + 3 * r; };
  const poses = [...new Map(SIM.map((f) => {
    const p = sortN(ALVO.p.split(',').map((i) => vira(f, +i))).join();
    const l = ALVO.l.split(',').map((x) => x.split('-').map((i) => vira(f, +i))).map(([a, b]) => ln(a, b)).sort().join();
    return [`${p}|${l}`, { p, l }];
  })).values()];
  const outras = poses.filter((q) => q.p !== ALVO.p || q.l !== ALVO.l);
  const viramPalavra = outras.filter((q) => words.some((w) => glifo(w).p === q.p && glifo(w).l === q.l));
  check(poses.length === 4 && viramPalavra.length === 0, `o desenho lido de outro lado (${poses.length} posições diferentes: de ponta-cabeça na mesma direção é o mesmo): nenhuma das outras ${outras.length} é palavra, e a Casa não lê nenhuma (quem copia de pé no pátio, virado para a escada, escreve CONTAR deitado; o alto do risco aponta a lousa)`);

  // ── A FROTAGEM: o giz esfregado no polido mostra o sulco casinha por casinha (o código de `polishedClue`) ──
  const NC = cN / cCELL;
  const sulco = new Set();
  {
    // (o pincel do jogo, `chalkDot` e `chalkAlong` de src/scene/chalkdraw.ts, copiado aqui à letra: o sulco é exatamente o que `polishedClue` desenha,
    // com as falhas e o pó solto do giz, que também viram sulco)
    const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
    const plot = (px, py) => { if (px >= 0 && py >= 0 && px < cN && py < cN) sulco.add(Math.floor(py / cCELL) * NC + Math.floor(px / cCELL)); };
    const dot = (x, y, size) => {
      const x0 = Math.round(x - size / 2), y0 = Math.round(y - size / 2);
      for (let dy = 0; dy < size; dy++) for (let dx = 0; dx < size; dx++) if (hash((x0 + dx) * 7 + 3, (y0 + dy) * 13 + 1) >= 0.14) plot(x0 + dx, y0 + dy);
      const h2 = hash(x0 * 31, y0 * 17);
      if (h2 < 0.05) plot(x0 + (h2 < 0.025 ? -2 : size + 1), y0 + (h2 < 0.012 ? size : -1));
    };
    const along = (pts, from, to, size) => {
      let acc = 0;
      for (let k = 1; k < pts.length; k++) {
        const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], L = Math.hypot(x1 - x0, y1 - y0);
        if (acc + L < from) { acc += L; continue; }
        for (let d = Math.max(from, acc); d <= Math.min(to, acc + L); d += 0.5) { const u = (d - acc) / (L || 1); dot(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, size); }
        acc += L;
        if (acc >= to) break;
      }
    };
    barras.forEach((b) => along(b, 0, 40, 2.4));
    dot(ponto[0], ponto[1], +fn.slice(0, 1600).match(/chalkDot\(plot, [\d.]+, [\d.]+, ([\d.]+)\)/)[1]);
  }
  const OLD = JSON.parse(ROOM.match(/const OLD: \[number, number\]\[\] = (\[.*?\]);/)[1]);
  const velho = OLD.map(([a, b]) => b * NC + a).filter((k) => sulco.has(k)).length;
  // esfregar: passadas em zigue-zague por cima do polido (o giz do motor põe um pontinho a cada 2 a 4 cm), ~3 cm entre uma passada e outra
  let sd = 3;
  const rr = () => ((sd = (sd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const esfrega = (passadas, larg) => {
    const vis = new Set(OLD.map(([a, b]) => b * NC + a));
    for (let k = 0; k < passadas; k++) {
      const v = (k + 0.5) / passadas;
      for (let u = 0; u <= 1; u += 0.03 / cS) {
        const px = Math.floor((u * larg + (1 - larg) / 2 + (rr() - 0.5) * 0.02) * cN), py = Math.floor((v + (rr() - 0.5) * 0.03) * cN);
        if (px >= 0 && py >= 0 && px < cN && py < cN) vis.add(Math.floor(py / cCELL) * NC + Math.floor(px / cCELL));
      }
    }
    return [...sulco].filter((k) => vis.has(k)).length / sulco.size;
  };
  check(velho > 0 && velho / sulco.size < 0.2, `o giz velho de quem desistiu mostra ${velho} de ${sulco.size} casinhas do sulco (a ponta de uma barra): diz que há risco ali, não qual`);
  const cheio = esfrega(14, 1), meio = esfrega(5, 1);
  check(cheio === 1, `esfregando o polido em passadas (14, uma a cada ~3 cm), o sulco aparece inteiro (${(cheio * 100).toFixed(0)}%); com 5 passadas, ${(meio * 100).toFixed(0)}%: aparece onde há giz, e o resto pede mais giz`);

  // ── A LOUSA QUE TRAVA: um dado só escreve qualquer conjunto de pontos ──
  // estado: as placas travadas (máscara) e onde está o dado ('mao' ou a placa i em que descansa). A Casa vê afundada a travada e a que tem o dado.
  const afund = (m, d) => (d === 'mao' ? m : m | (1 << d));
  const alcan = new Map([['0|mao', 0]]);
  const fila = [[0, 'mao']];
  while (fila.length) {
    const [m, d] = fila.shift();
    const g = alcan.get(`${m}|${d}`);
    const nx = d === 'mao' ? [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [m, i]) : [[m ^ (1 << d), 'mao']]; // (recolher: a lingueta inverte)
    for (const [m2, d2] of nx) if (!alcan.has(`${m2}|${d2}`)) { alcan.set(`${m2}|${d2}`, g + 1); fila.push([m2, d2]); }
  }
  const mascaras = new Set([...alcan.keys()].filter((k) => k.endsWith('|mao')).map((k) => +k.split('|')[0]));
  const ALVOM = ALVO.p.split(',').reduce((a, c) => a | (1 << +c), 0);
  const passos = Math.min(...[...alcan.entries()].filter(([k]) => afund(+k.split('|')[0], k.split('|')[1] === 'mao' ? 'mao' : +k.split('|')[1]) === ALVOM).map(([, v]) => v));
  check(mascaras.size === 512, `com a lingueta, um dado só deixa a lousa em qualquer um dos ${mascaras.size} desenhos de pontos (pousar e recolher, placa por placa; pousar de novo numa travada a solta)`);
  check(passos === 9, `do zero a CONTAR: ${passos} ações (cinco pousos e quatro recolhidas: o último ponto pode ser o dado parado)`);
  check([0, 1, 2, 3, 4, 5, 6, 7, 8].every((i) => (1 << i) !== ALVOM), 'o hábito da s5 e da s13 (o dado é o último ponto; o resto vem de pedras que caem): aqui não há pedra nem corda, e um ponto só não é CONTAR');
  // ── as armadilhas ──
  const le = (pts, lin) => pts === ALVO.p && lin === ALVO.l;
  check(!le('0,1,3,4,5,6,7', ALVO.l), 'encher as barras de pontos (as placas 3 e 4 afundadas embaixo dos riscos): dois pontos a mais; a Casa não lê');
  check(!le(ALVO.p, '') && !words.some((w) => glifo(w).p === ALVO.p && !glifo(w).l), 'só os pontos (sem o giz): nada, e não é palavra nenhuma; o verbo pede os pontos E as linhas');
  check(!le('', ALVO.l), 'só o giz, sem pontos: nada');
  check(!le(glifo(W.n3).p, '') && !le(glifo(W.n2).p, ''), 'a conta lida como número (três riscos = TRÊS; duas barras = DOIS): nada');
  check(!le('0,1,2,3,4,5,6,7,8', ALVO.l), '«acender tudo» daqui: as nove placas travadas: nada (a Casa lê o desenho exato, não o mais cheio; o giz em todos os vãos, abaixo)');
  check(ALVO.p.split(',').length > 1, `sem a lingueta (a placa comum da s1, que sobe quando o dado sai), um dado só faz um ponto, e CONTAR tem ${ALVO.p.split(',').length}: a trava é necessária, e se descobre pousando e recolhendo (a placa fica embaixo, o ferro estala)`);
  // ── a LONA: coberta, nada responde ──
  check(GEO.lona.alto > 0.07 && GEO.lona.toque >= 0.4, `coberta, a lona fica ${(GEO.lona.alto * 100).toFixed(1)} cm acima do chão, em cima das molduras (o alto da placa fica a 7 cm): o dado pousado nela não chega à placa, e a mira de posicionar e o giz batem nela`);

  // ── O GIZ que a Casa lê: o chão entre as placas, vão por vão (o código de c8.ts, `samples` e `readChalk`) ──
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
  check(GAPS.map((g) => g.key).sort().join() !== ALVO_G, 'riscar todos os vãos («o giz em tudo»): a Casa lê 20 vãos, não os 4 de CONTAR; nada');
  const leG = (dots) => GAPS.filter((g) => g.pts.every(([x, z]) => dots.some((d) => (d[0] - x) ** 2 + (d[1] - z) ** 2 < LAT * LAT))).map((g) => g.key).sort().join();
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
  let okSol = 0, okIso = 0, nIso = 0;
  const N = 1500;
  for (let i = 0; i < N; i++) if (leG([...mao(0, 6), ...mao(1, 7)]) === ALVO_G) okSol++;
  for (let i = 0; i < N; i++) for (const g of GAPS) if (!g.diag) { nIso++; if (leG(mao(g.a, g.b)) === g.key) okIso++; }
  check(okSol === N, `as duas barras riscadas à mão (tremidas, até ~26 cm fora da reta): a Casa lê os 4 vãos em ${okSol} de ${N}`);
  check(okIso === nIso, `um risco reto tremido num vão acende só ele: ${okIso} de ${nIso}`);
  check(leG(risco(at(0, 0), at(0, 1), 0, 0.02)) === '0-3' && leG(risco(at(0, 0.6), at(0, 1.4), 0, 0)) === '', 'o risco tem de ir de uma placa até a outra: um pedaço no meio do vão não conta');

  // ── o ALCANCE (PHYS de scene.ts: Fogo 8,5 m/s, +0,12, g 16; a mão 0,26 abaixo do olho; posicionar 3,2 m; giz 4,5 m) ──
  const EYE = 1.6, PLACE = 3.2, GIZ = 4.5, R = 0.22, FOGO = { speed: 8.5, g: 16 };
  const LOW = -2.25; // (o pátio: c2mirante.ts LOW)
  const TARP = ROOM.match(/TARP: \[TX \+ ([\d.]+), ([-\d.]+), ([-\d.]+), ([-\d.]+)\]/).slice(1).map(Number);
  const TX = -20.5, GX = -10, WZ = 0.2, CX = -16.2, CZ = -3.9;
  const [tx0, tz0, tx1, tz1] = [TX + TARP[0], TARP[1], TARP[2], TARP[3]];
  const cell = (i) => [CX + (Math.floor(i / 3) - 1) * P, CZ - ((i % 3) - 1) * P];
  check([0, 1, 2, 3, 4, 5, 6, 7, 8].every((i) => { const [x, z] = cell(i); return x - GEO.meia > tx0 + 0.3 && x + GEO.meia < tx1 - 0.3 && z - GEO.meia > tz0 + 0.3 && z + GEO.meia < tz1 - 0.3; }) && -19.7 - 1.05 < tx0 + 1.2, `a lona (${(tx1 - tx0).toFixed(1)} × ${(tz1 - tz0).toFixed(1)} m) cobre as nove placas com folga e as rachaduras frias da cabeceira`);
  // o dado de Fogo arremessado de cima (a passarela, a galeria, o terraço, a escada) cai na lona: o arco do motor (`arcTo`) chega lá?
  const arco = (hx, hy, hz, x, y, z) => { const X = Math.hypot(x - hx, z - hz), v2 = FOGO.speed ** 2; return v2 * v2 - FOGO.g * (FOGO.g * X * X + 2 * (y - hy) * v2) >= 0; };
  const deCima = [['a passarela', -15, 0.6], ['o parapeito da galeria', GX + 0.6, CZ], ['o terraço', TX - 0.6, CZ]].map(([n, x, z]) => [n, [[tx0 + 0.3, tz0 + 0.3], [tx1 - 0.3, tz1 - 0.3], [(tx0 + tx1) / 2, (tz0 + tz1) / 2]].some(([px, pz]) => arco(x, EYE - 0.26, z, px, LOW + GEO.lona.alto, pz))]);
  check(deCima.every(([, ok]) => ok), `a lona se acende de cima, de ${deCima.map(([n]) => n).join(', ')} (e de qualquer lugar do pátio): basta o dado de Fogo cair nela`);
  // posicionar o dado de Peso numa placa: do lado dela (1 m), de pé no chão do pátio
  check(Math.hypot(GEO.meia + 1.0, EYE - (0.07 + R)) <= PLACE, 'posicionar numa placa de pé ao lado dela, a 1 m da borda: ao alcance');
  const colunas = GAPS.filter((g) => ALVO_G.split(',').includes(g.key)).flatMap((g) => g.pts);
  const ENTRE = [-P / 2, 0];
  const dG = (sp) => Math.max(...colunas.map(([x, z]) => Math.hypot(x - sp[0], z - sp[1], EYE)));
  check(dG(ENTRE) <= GIZ - 1, `riscar as duas linhas de um lugar só, de pé entre elas no meio da lousa: o ponto mais longe a ${dG(ENTRE).toFixed(2)} m (o giz risca até ${GIZ})`);
  // a pista: de pé na galeria, encostado no parapeito, o polido fica a ~0,7 m do olho; dá para esfregar dali
  check(Math.hypot(0.45, EYE - 0.92) < 1.0, 'o polido se esfrega de pé, encostado no parapeito (a ~0,8 m do olho)');

  // ── o custo de não pensar ──
  {
    const T = { pousa: 2.5, recolhe: 0.8, anda: 1.2, risco: 4.0 };
    // (a) ao acaso, com o giz certo de graça e a lona já queimada: pousar e recolher em placas ao acaso até a Casa ler (um passeio no cubo de 9)
    let s3 = 41;
    const r3 = () => ((s3 = (s3 * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    let nA = 0;
    const K = 3000;
    for (let i = 0; i < K; i++) {
      let m = 0, n = 0;
      for (;;) {
        const d = Math.floor(r3() * 9);
        n++;
        if (afund(m, d) === ALVOM) break;
        m ^= 1 << d;
        if (m === ALVOM) break;
      }
      nA += n;
    }
    nA /= K;
    const tA = nA * (T.pousa + T.recolhe + T.anda);
    // (b) sem a pista, sabendo tudo o mais: testar as palavras sem moldura do capítulo 1 e 2 (as que o jogador conhece), uma por uma
    const conhecidas = words.filter((w) => (w.cap ?? 9) <= 2);
    const custo = (w) => glifo(w).p.split(',').filter(Boolean).length * (T.pousa + T.recolhe + T.anda) * 2 + (glifo(w).l ? glifo(w).l.split(',').length : 0) * T.risco + 6;
    const mediaB = conhecidas.reduce((a, w) => a + custo(w), 0) / conhecidas.length;
    const tB = ((conhecidas.length + 1) / 2) * mediaB;
    // (b2) e sem saber de que LADO a Casa lê (sem a pista, nada diz que é de quem olha do parapeito): cada palavra nas posições diferentes dela
    // (girada e espelhada; as iguais contam uma vez)
    const posesDe = (w) => new Set(SIM.map((f) => {
      const g = glifo(w);
      const p = sortN(g.p.split(',').filter(Boolean).map((i) => vira(f, +i))).join();
      const l = g.l ? g.l.split(',').map((x) => x.split('-').map((i) => vira(f, +i))).map(([a, b]) => ln(a, b)).sort().join() : '';
      return `${p}|${l}`;
    })).size;
    const tB2 = conhecidas.reduce((a, w) => a + posesDe(w) * custo(w), 0) / 2;
    // (c) com a pista, sem saber de que lado ela se lê: as 4 posições
    const tC = 2.5 * custo(W.contar);
    console.log(`    ao acaso (a lona queimada, o giz certo de graça, pousando e recolhendo em placas ao acaso): ~${nA.toFixed(0)} pousos, ~${(tA / 60).toFixed(0)} min`);
    console.log(`    sem a pista, testando as ${conhecidas.length} palavras sem moldura que o jogador já viu, uma por uma: ~${(tB / 60).toFixed(0)} min se adivinhar o lado (o do parapeito); sem saber o lado, ~${(tB2 / 60).toFixed(0)} min (e 2^20 desenhos de giz se ele nem souber que é palavra)`);
    console.log(`    com a pista lida do lado errado, as 4 posições: ~${(tC / 60).toFixed(1)} min; quem leu: 1 tentativa, ~1 min`);
    check(tA > 20 * 60 && tB > 5 * 60 && tB2 > 20 * 60 && tB > 5 * tC / 2.5, 'chutar custa muito mais que ler (sem punição: é área livre; só o tempo); testar palavra por palavra é trabalho de quem já entendeu tudo menos a pista (a lona, a trava, o giz como linha, que é uma palavra e de que lado); e sem queimar a lona nada responde, nunca');
  }
  console.log('    o que se precisa NOTAR (nada é apresentado): a lona no chão de um pátio vazio, com nove quadrados em relevo vistos do mirante; os tocos de corda queimada');
  console.log('    nos olhais da trave (alguém usou fogo aqui); debaixo dela, as rachaduras frias (o sinal das constelações); a placa que fica embaixo quando o dado sai');
  console.log('    (a lingueta estala); e a capa do parapeito, mais clara e lisa onde as mãos apoiavam, com um nada de giz velho num canto');
}
console.log(fail ? '\nFALHOU' : '\nOK: as constelações do capítulo 2 têm um glifo só cada uma e pedem a ferramenta nova.');
process.exit(fail ? 1 : 0);
