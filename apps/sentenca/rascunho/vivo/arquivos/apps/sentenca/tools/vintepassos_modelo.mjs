// O MODELO DA SALA 15 DO CAPÍTULO 6, «Vinte Passos» (só o PROJETO: não há sala ainda; docs/cap6/s15_projeto.md).
//   node tools/vintepassos_modelo.mjs
//
// A ideia: cada arco escrito diz «X EM VEZ DE Y», e quem passa por baixo dele, a subir OU a descer, faz as pedras X e Y da porta trocarem de lugar.
// Por isso subir e descer devolve sempre a porta igual. A porta pede a troca FOGO/ESCURO, que nenhuma frase da sala diz.
//
// O caminho: o patamar (a laje do CONFIRMADO) ·d1· o descanso ·d2· o alto. Voltar à laje com a porta diferente de como estava É o julgamento.
//   d1  o 1º arco: DIZER ✕ TEMPO CONFIRMADO, com a lamparina apagada (no escuro o arco não tem escrita: não diz nada)
//   d2  o 2º arco: TEMPO ✕ SINO (sem marca)
//   longe  o arco entaipado: TEMPO ✕ ESCURO CONFIRMADO; ninguém passa por ele; o chão polido do patamar vai do d1 até ele
//   estela  FOGO ✕ SINO (sem marca), no chão, ao pé da porta
// A FILA: a Casa ouve uma frase de cada vez (a do arco e, a seguir, a do pulso dela). Sem isso, quem corre fura o puzzle (provado embaixo).
// Tudo o que as regras das faces deixam fazer está aqui, mesmo o que não serve (docs/REGRAS_FACES.md; engine/eco.ts, regras 1 a 5).
const PAL = ['dizer', 'tempo', 'sino', 'escuro', 'fogo']; // as cinco que mudam; IR e VIR nunca saem do lugar
const FAM = { dizer: 'verbo', tempo: 'conceito', sino: 'coisa', escuro: 'qualidade', fogo: 'coisa', pedra: 'coisa' };
const [DI, TE, SI, ES, FO] = [0, 1, 2, 3, 4];
// os lugares da porta: a fileira de cima (4) e a de baixo (3). `lugar[palavra]` = o lugar dela
const LUGARES = ['1ª de cima', '3ª de cima', '1ª de baixo', '2ª de baixo', '3ª de baixo'];
const COMECO = [3, 4, 2, 0, 1]; // ESCURO ir FOGO vir / SINO DIZER TEMPO
const ALVO = [3, 4, 2, 1, 0]; //   FOGO ir ESCURO vir / SINO DIZER TEMPO (as duas fileiras estão na parede do fundo, confirmadas)
const FACES = ['Fogo', 'Peso', 'Eco', 'Troca', 'ENTÃO', 'NÃO'];

// os papéis do dado lá fora e do eco: '-' nada · 'N2' risca o d2 · 'NE' risca a estela · 'NL' risca a lamparina · 'NO' risca o eco ·
// 'P0'..'P4' pesa em cima de uma pedra da porta · 'R' o rastro d1→longe · 'V' o rastro ao contrário · 'B' o DE NOVO pousado (só serve para desfazer o eco)
const chave = (s) => `${s.g.join('')}|${s.p}|${s.d}|${s.e}|${s.w.join('')}|${s.f}|${s.m}|${s.l}|${s.q}`;
// g porta · p onde está (0 laje, 1 descanso, 2 alto) · d dado · e eco · w [d2a, d2b, estA, estB] · f lamparina · m marca da Troca · l saiu da laje · q pulsos no caminho
const inicio = (o) => ({ g: [...COMECO], p: 0, d: '-', e: '-', w: [...(o.palavras ?? [TE, SI, FO, SI])], f: 0, m: -1, l: 0, q: 0 });

function troca(s, a, b) {
  if (a === b || a > 4 || b > 4) return; // (uma palavra que não está na porta não mexe em nada)
  const ecoVale = s.d !== 'NO';
  for (const x of [a, b]) if (s.d === 'P' + x || (ecoVale && s.e === 'P' + x)) return; // a pedra com o peso em cima não sai do lugar
  [s.g[a], s.g[b]] = [s.g[b], s.g[a]];
}
const rastro = (s) => s.d === 'R' || (s.e === 'R' && s.d !== 'NO');
function longe(s) {
  troca(s, TE, ES);
}
function passa(s, k, o) {
  const ecoVale = s.d !== 'NO';
  if (k === 0) {
    if (!s.f || s.d === 'NL' || (s.e === 'NL' && ecoVale)) return; // no escuro não diz nada
    troca(s, DI, TE);
    // (dois rastros iguais, o do dado e o do eco: os pulsos chegam juntos e valem um só; engine/entao.ts, `mesmaChegada`)
    if (rastro(s)) {
      if (o.atraso) s.q = Math.min(2, s.q + 1);
      else longe(s);
    }
  } else {
    if (s.d === 'N2' || (s.e === 'N2' && ecoVale)) return;
    troca(s, s.w[0], s.w[1]);
  }
}
// os gestos possíveis num estado: [nome, estado novo]
function gestos(s, o) {
  const out = [];
  const tem = (f) => !o.sem?.includes(f);
  const c = () => ({ ...s, g: [...s.g], w: [...s.w] });
  const add = (nome, f) => {
    const n = c();
    f(n);
    out.push([nome, n]);
  };
  if (s.q > 0) add('o pulso chega', (n) => (n.q--, longe(n)));
  // a FILA: enquanto um pulso corre, a Casa ainda não ouviu a frase seguinte. O que se faz é esperar por ele, ou recolher o dado (o pulso morre)
  if (o.atraso === 'fila' && s.q > 0) {
    if (s.d === 'R') add('recolhe', (n) => ((n.d = '-'), (n.q = 0)));
    return out;
  }
  if (s.p < 2) add(s.p ? 'sobe o d2' : 'sobe o d1', (n) => (passa(n, s.p, o), n.p++, (n.l = 1)));
  if (s.p > 0) add(s.p === 2 ? 'desce o d2' : 'desce o d1', (n) => (passa(n, s.p - 1, o), n.p--));
  if (s.d !== '-') {
    add('recolhe', (n) => (n.d = '-'));
    if (tem('Eco') && s.d !== 'NO') add('recolhe com DE NOVO', (n) => (n.e = s.d === 'B' ? '-' : s.d));
    if (tem('Eco') && s.d !== 'NO') out[out.length - 1][1].d = '-';
    return out;
  }
  const livre = (x) => s.e !== x;
  if (tem('Eco') && s.e !== '-') add('pousa o DE NOVO', (n) => (n.d = 'B'));
  if (tem('NÃO')) {
    if (livre('N2') && (s.p >= 1 || !o.real)) add('NÃO no d2', (n) => (n.d = 'N2'));
    if (livre('NE') && (s.p === 0 || o.estelaDeLonge)) add('NÃO na estela', (n) => (n.d = 'NE'));
    if (livre('NL') && s.f) add('NÃO na lamparina', (n) => (n.d = 'NL'));
    if (s.e !== '-') add('NÃO no eco', (n) => (n.d = 'NO'));
  }
  if (tem('Peso') && (s.p === 0 || o.pesoDeLonge)) for (let x = 0; x < 5; x++) if (livre('P' + x)) add('Peso em ' + PAL[x].toUpperCase(), (n) => (n.d = 'P' + x));
  if (tem('ENTÃO')) {
    if (livre('R')) add('ENTÃO do d1 até o arco entaipado', (n) => (n.d = 'R'));
    if (livre('V')) add('ENTÃO ao contrário', (n) => (n.d = 'V'));
  }
  if (tem('Fogo') && !s.f && s.e !== 'NL') add('Fogo na lamparina', (n) => (n.f = 1));
  if (tem('Troca')) {
    const nomes = ['d2', 'd2', 'estela', 'estela'];
    const nomeDe = (x) => [...PAL, 'pedra'][x];
    if (s.m >= 0) add('desfaz a marca', (n) => (n.m = -1));
    for (let i = 0; i < 4; i++) {
      if (i >= 2 && s.p !== 0 && !o.estelaDeLonge) continue;
      if (i < 2 && s.p === 0 && o.real) continue;
      if (s.e === (i < 2 ? 'N2' : 'NE')) continue; // a casa riscada ou segurada não troca
      const nm = `${nomeDe(s.w[i]).toUpperCase()} (${nomes[i]})`;
      if (s.m < 0) add('Troca: marca ' + nm, (n) => (n.m = i));
      else if (s.m !== i && FAM[nomeDe(s.w[i])] === FAM[nomeDe(s.w[s.m])] && s.e !== (s.m < 2 ? 'N2' : 'NE'))
        add('Troca com ' + nm, (n) => (([n.w[i], n.w[s.m]] = [n.w[s.m], n.w[i]]), (n.m = -1)));
    }
  }
  return out;
}
const julga = (s) => (s.p !== 0 || !s.l || s.q > 0 ? null : s.g.join() === COMECO.join() ? 'igual' : s.g.join() === ALVO.join() ? 'abre' : 'recusa');

function varre(o = {}) {
  const s0 = inicio(o);
  const vis = new Map([[chave(s0), { s: s0, d: 0, n: 1, pai: null, por: '' }]]);
  let fila = [chave(s0)];
  const fins = new Map(); // a porta no julgamento → { d: passos, n: caminhos mais curtos, ks }
  let d = 0;
  while (fila.length) {
    const prox = [];
    for (const k of fila) {
      const v = vis.get(k);
      const j = julga(v.s);
      if (j === 'abre' || j === 'recusa') {
        const g = v.s.g.join('');
        const f = fins.get(g);
        if (!f) fins.set(g, { d, n: v.n, ks: [k] });
        else if (f.d === d) (f.n += v.n), f.ks.push(k);
        continue;
      }
      for (const [por, n] of gestos(j === 'igual' ? { ...v.s, l: 0 } : v.s, o)) {
        const kn = chave(n);
        const w = vis.get(kn);
        if (!w) {
          vis.set(kn, { s: n, d: d + 1, n: v.n, pais: [[k, por]] });
          prox.push(kn);
        } else if (w.d === d + 1) (w.n += v.n), w.pais.push([k, por]);
      }
    }
    fila = prox;
    d++;
  }
  return { vis, fins };
}
const alvoG = ALVO.join('');
const caminhos = (r, k, max = 5000) => {
  const v = r.vis.get(k);
  if (!v.pais) return [[]];
  const out = [];
  for (const [p, por] of v.pais) for (const c of caminhos(r, p, max)) if (out.length < max) out.push([...c, por]);
  return out;
};

export { COMECO, ALVO, FACES, PAL, inicio, gestos, julga, varre, caminhos, alvoG, chave };

if (import.meta.url === `file://${process.argv[1]}`) {
  let falhas = 0;
  const diz = (ok, t) => (console.log(`${ok ? '  ✓' : '  ✗'} ${t}`), ok || falhas++);
  const R = varre();
  const f = R.fins.get(alvoG);
  console.log(`«Vinte Passos»: ${R.vis.size} estados; ${R.fins.size} portas diferentes podem chegar ao julgamento.`);
  diz(!!f, `tem solução: ${f?.d} gestos`);
  if (f) {
    const cs = f.ks.flatMap((k) => caminhos(R, k));
    const tipos = new Map(); // a mesma solução com os preparos noutra ordem conta uma vez
    for (const c of cs) {
      const t = [...c].sort().join(' · ');
      if (!tipos.has(t)) tipos.set(t, c);
    }
    console.log(`  soluções mais curtas: ${cs.length} ordens dos mesmos gestos; ${tipos.size} jogo(s) de gestos`);
    for (const c of tipos.values()) console.log('    ' + c.join(' → '));
  }
  console.log('Sem cada face:');
  for (const x of FACES) diz(!varre({ sem: [x] }).fins.has(alvoG), `sem ${x}, a porta não abre`);
  console.log('Com folga a mais (coisas que a sala vai impedir, mas que não deviam bastar):');
  for (const [nome, o] of [
    ['o Peso posto na porta de cima da escada', { pesoDeLonge: true }],
    ['a estela alcançada de cima da escada', { estelaDeLonge: true }],
    // (o 1º e o 3º casos são os que a construção tem de impedir)
    ['SEM a fila: o jogador anda enquanto o pulso corre', { atraso: 'longo' }],
    ['COM a fila: a Casa ouve uma frase de cada vez', { atraso: 'fila' }],
    ['os alcances de verdade (o d2 só se toca da escada; a estela, do chão)', { real: true }],
  ]) {
    const r = varre(o).fins.get(alvoG);
    const falta = FACES.filter((x) => varre({ ...o, sem: [x] }).fins.has(alvoG));
    console.log(`  · ${nome}: ${r?.d} gestos; faces que passariam a sobrar: ${falta.join(', ') || 'nenhuma'}`);
    if (o.real || o.atraso === 'fila') diz(!!r && !falta.length, 'aqui as seis faces têm de ser precisas');
  }

  // ── o que se vê e o que cada erro dá ──
  const texto = (g) => {
    const em = LUGARES.map((_, l) => PAL[g.indexOf(l)].toUpperCase());
    return `${em[0]} IR ${em[1]} VIR / ${em[2]} ${em[3]} ${em[4]}`;
  };
  const corre = (nomes, o = {}) => {
    let s = inicio({});
    const vistas = [];
    for (const nm of nomes) {
      const g = gestos(s, o).find(([a]) => a === nm);
      if (!g) return { falta: nm };
      s = g[1];
      vistas.push([nm, texto(s.g)]);
    }
    return { s, vistas, j: julga(s) };
  };
  const [PE, DN, FG, RA, T1, T2, S1, S2, RE, N2, D2, D1] = ['Peso em DIZER', 'recolhe com DE NOVO', 'Fogo na lamparina', 'ENTÃO do d1 até o arco entaipado', 'Troca: marca SINO (d2)', 'Troca com FOGO (estela)', 'sobe o d1', 'sobe o d2', 'recolhe', 'NÃO no d2', 'desce o d2', 'desce o d1'];
  const certa = [PE, DN, FG, T1, T2, RA, S1, S2, RE, N2, D2, RE, RA, D1];
  console.log('A solução, com a porta a cada passo (começo: ' + texto(COMECO) + '):');
  for (const [a, b] of corre(certa).vistas) console.log(`    ${a.padEnd(34)} ${b}`);
  diz(corre(certa).j === 'abre', 'a solução escrita abre a porta');
  // (a ordem do docs/cap6/s15_projeto.md §5, com os alcances de verdade, e a mesma ideia com a riscada na subida)
  const [M1, M2] = ['Troca: marca FOGO (estela)', 'Troca com SINO (d2)'];
  diz(corre([PE, DN, M1, FG, RA, S1, RE, M2, S2, N2, D2, RE, RA, D1], { real: true }).j === 'abre', 'a ordem do projeto, com os alcances de verdade, abre a porta');
  diz(corre([PE, DN, M1, FG, RA, S1, RE, M2, N2, S2, RE, D2, RA, D1], { real: true }).j === 'abre', 'riscando na subida em vez de na descida, também abre');
  console.log('Os erros prováveis (a porta ao voltar à laje):');
  for (const [nome, seq] of [
    ['só subir e descer', [S1, S2, D2, D1]],
    ['subir e descer com a lamparina acesa', [FG, S1, S2, D2, D1]],
    ['riscar o d2 na descida, sem mais nada', [S1, S2, N2, D2, RE, D1]],
    ['trocar antes a palavra, e riscar o d2 na descida', [T1, T2, S1, S2, N2, D2, RE, D1]],
    ['tudo, menos o Peso na pedra DIZER', [FG, T1, T2, RA, S1, S2, RE, N2, D2, RE, RA, D1]],
    ['tudo, menos a palavra trocada', [PE, DN, FG, RA, S1, S2, RE, N2, D2, RE, RA, D1]],
    ['tudo, menos o NÃO', [PE, DN, FG, T1, T2, RA, S1, S2, D2, D1]],
    ['tudo, mas sem refazer o rastro na descida', [PE, DN, FG, T1, T2, RA, S1, S2, RE, N2, D2, RE, D1]],
    ['a lamparina acesa só na descida', [PE, DN, T1, T2, RA, S1, S2, RE, N2, D2, RE, FG, RA, D1]],
  ]) {
    const r = corre(seq);
    if (r.falta) diz(false, `${nome}: o gesto «${r.falta}» não existe`);
    else diz(r.j !== 'abre', `${nome}: ${texto(r.s.g)}  (${r.j === 'igual' ? 'igual ao começo: nada acontece' : 'recusa'})`);
  }

  // ── nenhum beco: de todo estado a que se chega, ainda se pode abrir a porta sem recomeçar ──
  const ks = [...R.vis.keys()];
  const nº = new Map(ks.map((k, i) => [k, i]));
  const viz = ks.map((k) => {
    const v = R.vis.get(k);
    const j = julga(v.s);
    if (j === 'abre' || j === 'recusa') return [];
    return gestos(j === 'igual' ? { ...v.s, l: 0 } : v.s, {}).map(([, n]) => nº.get(chave(n)));
  });
  const tras = ks.map(() => []);
  viz.forEach((a, i) => a.forEach((j) => tras[j].push(i)));
  const bons = new Uint8Array(ks.length);
  const fila = [];
  ks.forEach((k, i) => julga(R.vis.get(k).s) === 'abre' && ((bons[i] = 1), fila.push(i)));
  while (fila.length) for (const j of tras[fila.pop()]) if (!bons[j]) (bons[j] = 1), fila.push(j);
  const recusas = ks.filter((k) => julga(R.vis.get(k).s) === 'recusa').length;
  const naLaje = ks.filter((k, i) => !bons[i] && R.vis.get(k).s.p === 0 && !julga(R.vis.get(k).s)).length;
  const perdidos = ks.filter((k, i) => !bons[i] && R.vis.get(k).s.p > 0).length;
  diz(naLaje === 0, `preso na laje, sem recusa e sem saída: ${naLaje} estados`);
  console.log(`    na escada, ${perdidos} dos ${ks.length} estados já não dão a porta: basta descer, a Casa recusa e a sala recomeça (nunca há onde ficar preso)`);

  // ── a sorte: quem faz um gesto ao acaso de cada vez, até a Casa julgar ──
  const n = ks.length;
  let P = new Float64Array(n);
  let E = new Float64Array(n);
  ks.forEach((k, i) => (P[i] = julga(R.vis.get(k).s) === 'abre' ? 1 : 0));
  for (let it = 0; it < 6000; it++) {
    let dif = 0;
    for (let i = 0; i < n; i++) {
      if (!viz[i].length) continue;
      let p = 0;
      let e = 1;
      for (const j of viz[i]) (p += P[j] / viz[i].length), (e += E[j] / viz[i].length);
      dif = Math.max(dif, Math.abs(p - P[i]), Math.abs(e - E[i]) * 1e-4);
      P[i] = p;
      E[i] = e;
    }
    if (dif < 1e-10) break;
  }
  const i0 = nº.get(chave(inicio({})));
  const GESTO = 5; // s por gesto (escolher a face, mirar, andar um lance)
  const RECUSA = 15; // s para recomeçar
  const min = (1 / P[i0]) * (E[i0] * GESTO + RECUSA) / 60;
  console.log(`A sorte: um julgamento ao acaso acerta 1 em ${Math.round(1 / P[i0])} (${E[i0].toFixed(0)} gestos por julgamento); à força, ${(min / 60).toFixed(0)} h.`);
  const ate = ks.filter((k) => R.vis.get(k).d < f.d).length;
  // o testador ideal: nunca repete um estado, começa pelos mais perto, sem contar o que gasta para voltar a eles
  const ideal = ((ate + f.d) * GESTO) / 3600;
  console.log(`O testador ideal: ${ate} estados mais perto do começo do que a solução; ${ideal.toFixed(1)} h, sem contar os recomeços.`);
  diz(1 / P[i0] >= 1000, 'a sorte: no máximo 1 em 1000 (a lei do fim de capítulo)');
  diz(ideal > 8, 'o testador ideal passa de 8 vezes uma hora a pensar');

  // ── quem já percebeu o esqueleto inteiro (um peso preso pelo eco, uma troca, o rastro, uma riscada) e chuta só as escolhas ──
  let certos = 0;
  let todos = 0;
  for (const peso of [null, ...PAL]) for (const fogo of [0, 1]) for (const tr of [0, 1]) for (const r1 of [0, 1]) for (const risco of ['', 'sobe', 'desce']) for (const r2 of [0, 1]) {
    const q = [];
    if (peso) q.push('Peso em ' + peso.toUpperCase(), DN);
    if (fogo) q.push(FG);
    if (tr) q.push(T1, T2);
    if (r1) q.push(RA);
    q.push(S1);
    if (r1) q.push(RE);
    if (risco === 'sobe') q.push(N2, S2, RE, D2);
    else if (risco === 'desce') q.push(S2, N2, D2, RE);
    else q.push(S2, D2);
    if (r2) q.push(RA);
    q.push(D1);
    todos++;
    if (corre(q).j === 'abre') certos++;
  }
  console.log(`Quem já tem o esqueleto e chuta as escolhas: ${certos} certas em ${todos} (1 em ${Math.round(todos / certos)}).`);
  console.log(falhas ? 'FALHOU' : 'OK');
  process.exit(falhas ? 1 : 0);
}
