// OS DOIS PORTÕES DE FECHAR DO CAPÍTULO 3, na volta com o NÃO (docs/cap6/puzzles.md §19). A regra e as medidas são as do jogo (src/scene/escadaRegra.js e
// src/scene/naoRegra.js). Prova: a escada anda-se de ponta a ponta sem saltos nem buracos; cada ponto dela é de uma sala só; a palavra alcança-se dos dois
// lados de cada portão; sem o NÃO nada se abre; nunca se fica preso, seja qual for a ordem; e nada disto existe sem a chave. Sem dependências.
// Uso: node tools/verify_c6_portoes.mjs
import { readFileSync } from 'node:fs';
import { aberto, BEIRA, CORPO, DA, deDentro, DEG, degrau, DESVIO, ESPIRAL as E, naEscada, noPatamar, PATAMAR, PORTOES, prende, prendeAberto } from '../src/scene/escadaRegra.js';
import { pessoaDentro, primeira, segue } from '../src/scene/naoRegra.js';
const le = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let fail = 0;
const ok = (c, m) => (console.log(`${c ? '✓' : '✗'} ${m}`), c || fail++, c);
const POCO = le('src/scene/rooms/c3sempreembaixo.ts');
const PONTE = le('src/scene/rooms/c3ponte.ts');
const VARANDA = le('src/scene/rooms/c3varanda.ts');
const PORT = le('src/scene/rooms/c3portoes.ts');

console.log('── as medidas são as das salas ──');
{
  const m = POCO.match(/const ESP = \{ a0: (\d+), a1: (\d+), ri: ([\d.]+), n: (\d+), yTop: VY\(0\) - ([\d.]+), yBot: GAL \}/).slice(1).map(Number);
  ok(m[0] === E.a0 && m[1] === E.a1 && m[2] === E.ri && m[3] === E.n && Math.abs(18 - m[4] - E.yTop) < 1e-9 && /const GAL = 2;/.test(POCO) && E.yBot === 2, 'a espiral');
  ok(/const R = 5\.3;/.test(POCO) && /const RR = 5\.5;/.test(POCO) && /base: 8\.5/.test(PONTE) && E.rb === 5.3 && E.ra === 5.5 && E.base === 8.5, 'o tambor e a rocha');
  ok(/const GRADE = \{ x0: -5\.3, x1: -4\.3, z: XL\.z1 \}/.test(POCO) && /z1: -2\.7 \}/.test(POCO) && Math.abs((PORTOES.pe.vao[2] + PORTOES.pe.vao[5]) / 2 + 2.7) < 1e-9, 'o portão do pé');
  const g = PONTE.match(/const GATE = \{ x0: (-[\d.]+), x1: (-[\d.]+) \}/).slice(1).map(Number);
  ok(Math.abs(g[0] + DESVIO.x - PORTOES.alto.vao[3]) < 1e-9 && Math.abs(g[1] + DESVIO.x - PORTOES.alto.vao[0]) < 1e-9, 'o portão do alto');
  ok(/const VX = \(x: number\) => x \+ 17;/.test(POCO) && /const VZ = \(z: number\) => z \+ 44;/.test(POCO) && /const VY = \(y: number\) => y \+ 18;/.test(POCO), 'e o desvio entre as duas salas');
}

console.log('── a escada anda-se ──');
const dono = (x, z, pes) => [noPatamar(x, z, pes) && 'varanda', naEscada(x, z, pes) && 'poco'].filter(Boolean);
{
  const DEGRAU = Number(le('src/scene/engine/movement.ts').match(/const DEGRAU = ([\d.]+)/)[1]);
  const rad = Math.PI / 180;
  let salto = 0, buracos = 0, dois = 0, n = 0;
  for (const sentido of [1, -1])
    for (const r0 of [E.ri + BEIRA, 4.6, 4.8, E.rb - CORPO, E.ra - CORPO]) {
      let pes = sentido > 0 ? E.yBot : PATAMAR.y;
      const [t0, t1] = sentido > 0 ? [E.a1 - 0.8, E.a0 - 3] : [E.a0 - 3, E.a1 - 0.8];
      for (let t = t0; sentido > 0 ? t > t1 : t < t1; t -= sentido * 0.4) {
        const [x, z] = prende(E.cx + r0 * Math.cos(t * rad), E.cz + r0 * Math.sin(t * rad), pes);
        if (pes < E.yBot + 1 && z <= PORTOES.pe.vao[2] + 0.06) continue; // (ainda no patamar da porta)
        const d = dono(x, z, pes);
        n++;
        if (d.length === 0) buracos++;
        if (d.length > 1) dois++;
        const h = d[0] === 'varanda' ? PATAMAR.y : degrau(x, z, pes);
        if (h === null) { buracos++; continue; }
        salto = Math.max(salto, Math.abs(h - pes));
        pes = h;
      }
      if (Math.abs(pes - (sentido > 0 ? PATAMAR.y : E.yBot + DEG)) > 0.01) ok(false, `raio ${r0}, a ${sentido > 0 ? 'subir' : 'descer'}: acabou em ${pes.toFixed(2)}`);
    }
  ok(buracos === 0 && dois === 0, `${n} pontos, a subir e a descer por cinco raios: todos com degrau, e cada um de uma sala só (${buracos} sem dono, ${dois} com dois)`);
  ok(salto < DEGRAU, `o maior degrau tem ${salto.toFixed(2)} m, e desce-se a andar até ${DEGRAU} m`);
  // a cabeça de quem sobe (1,75 m) não bate na volta de cima
  const volta = (360 / DA) * DEG;
  ok(volta - 0.5 > 2.2, `a volta de cima passa ${(volta - 0.5).toFixed(1)} m acima dos pés`);
  // quem anda no resto da sala não é apanhado pela escada
  let mal = 0;
  for (let x = -5.4; x <= 5.4; x += 0.1) for (let z = -8.9; z <= 1.9; z += 0.1) for (const pes of [0, 0.5, 1, 1.5, 2, ...(x < -4 && z < -2.72 ? [2.24, 2.48] : [])]) if (naEscada(x, z, pes) && !(x < -4 && z > -2.72 && pes >= 1.75)) mal++;
  ok(mal === 0, 'no chão, nas escadas de baixo e nos dois patamares, a sala é a de sempre');
}

console.log('── o corrimão não passa à frente das palavras ──');
{
  // (o que é só desenho também conta para os olhos: de cada lugar da escada a até 3 m, o fio do olhar e a largura do dado passam ao lado do ferro)
  const K = Function(`return ${PORT.match(/const CORRIMAO = (\{[^}]+\}); \/\/ fim do CORRIMAO/)[1]}`)();
  const rad = Math.PI / 180;
  const em = (k, h) => { const a = (E.a1 - DA * (k + 0.5)) * rad; return [E.cx + K.raio * Math.cos(a), E.yBot + DEG * (k + 1) + h, E.cz + K.raio * Math.sin(a)]; };
  const paus = [];
  for (let k = K.de; k < K.ate; k++) paus.push([em(k, K.alto), em(k + 1, K.alto)]);
  for (let k = K.de; k <= K.ate; k += 3) paus.push([em(k, 0), em(k, K.alto)]);
  const mais = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t);
  const dist = (a, b, [c, d]) => { let m = 9; for (let u = 0; u <= 1; u += 0.05) { const p = mais(c, d, u); let [lo, hi] = [0, 1]; for (let n = 0; n < 30; n++) { const [x, y] = [lo + (hi - lo) / 3, hi - (hi - lo) / 3]; Math.hypot(...mais(a, b, x).map((q, i) => q - p[i])) < Math.hypot(...mais(a, b, y).map((q, i) => q - p[i])) ? (hi = y) : (lo = x); } m = Math.min(m, Math.hypot(...mais(a, b, lo).map((q, i) => q - p[i]))); } return m; };
  for (const [id, P] of Object.entries(PORTOES)) {
    let [n, pior] = [0, 9];
    const alvo = [P.palavra.x, P.palavra.y, P.palavra.faces[P.dentro > 0 ? 1 : 0]];
    for (let t = E.a0; t < E.a1; t += 2) for (const r of [E.ri + BEIRA, 4.7, 4.98]) {
      const [x, z] = [E.cx + r * Math.cos(t * rad), E.cz + r * Math.sin(t * rad)];
      const pes = E.yBot + DEG * Math.max(1, Math.ceil((E.a1 - t) / DA));
      if (Math.abs(pes - P.vao[1]) > 3 || Math.hypot(x - alvo[0], z - alvo[2]) > 3 || (z - alvo[2]) * P.dentro < 0.3) continue;
      n++;
      for (const h of [1.45, 1.6]) for (const q of paus) pior = Math.min(pior, dist([x, pes + h, z], alvo, q));
    }
    ok(n > 10 && pior > 0.16 + 0.03, `${id}: ${n} lugares da escada, e o ferro nunca a menos de ${(pior * 100).toFixed(0)} cm do caminho`);
  }
  ok(K.raio < E.ri + BEIRA - 0.08, 'e fica do lado de fora dos pés');
}

console.log('── a palavra alcança-se dos dois lados ──');
for (const [id, P] of Object.entries(PORTOES)) {
  const c = P.palavra.caixa;
  const solidos = [P.pilar, [P.vao[0], P.vao[1], (P.vao[2] + P.vao[5]) / 2 - 0.06, P.vao[3], P.vao[4], (P.vao[2] + P.vao[5]) / 2 + 0.06]];
  ok(c[2] < P.pilar[2] && c[5] > P.pilar[5], `${id}: a palavra está à frente da pedra nas duas faces`);
  for (const lado of [P.dentro, -P.dentro]) {
    let tent = 0, certos = 0;
    const face = P.palavra.faces[lado > 0 ? 1 : 0];
    for (let d = 0.7; d <= 3; d += 0.25) for (let dx = -1; dx <= 0.2; dx += 0.2) {
      const [x, z] = [P.palavra.x - 0.6 + dx, face + lado * d];
      const pes = id === 'pe' ? (lado > 0 ? degrau(x, z, 2.4) : z > -5.3 ? 2 : null) : lado > 0 ? (z < 2 ? 18 : null) : noPatamar(x, z, 18) ? 18 : degrau(x, z, 17.6);
      if (pes === null) continue;
      tent++;
      const a = [x, pes + 1.45, z];
      const alvo = [P.palavra.x, P.palavra.y, face + lado * 0.03];
      const v = alvo.map((q, i) => q - a[i]);
      const b = a.map((q, i) => q + v[i] * 1.3);
      const acerta = primeira([{ id, caixa: c }], solidos, a, b, 0.16)?.id === id;
      if (!acerta && process.argv.includes('--ver')) console.log('   falha', lado, a.map((q) => q.toFixed(2)).join(' '));
      certos += acerta ? 1 : 0;
    }
    ok(tent > 5 && certos === tent, `${id}, ${lado === P.dentro ? 'da escada' : 'de fora'}: ${certos} de ${tent} lugares a até 3 m, o dado crava-se na palavra`);
  }
}

console.log('── nunca se fica preso ──');
// os lugares: fora do pé, a escada, fora do alto, e os dois vãos. O dado está na mão ou num portão; o eco (com o DE NOVO) segura outro.
const LUG = ['pé', 'vão do pé', 'escada', 'vão do alto', 'ponte'];
const VAO = { pe: 1, alto: 3 };
const lados = { pe: [0, 1, 2], alto: [2, 3, 4] };
const passo = (s, nao, eco) => {
  const out = [];
  const poe = (m) => { // (o motor: a palavra riscada pelo dado ou pelo eco; ao largar, espera por quem está no vão)
    const x = { ...s, ...m };
    for (const id of ['pe', 'alto']) x[id] = { ...x[id], estado: segue(s[id].estado, x.dado === id || x.eco === id, x.l === VAO[id]) };
    out.push(x);
  };
  if (nao) for (const id of ['pe', 'alto']) if (lados[id].includes(s.l) && s.dado === null && s[id].estado === 'e') poe({ dado: id });
  if (s.dado) { poe({ dado: null }); if (eco) poe({ dado: null, eco: s.dado }); }
  if (s.eco) poe({ eco: null });
  for (const id of ['pe', 'alto']) { const q = prendeAberto(s[id], s.l === 2); if (q !== s[id] && !s[id].preso) poe({ [id]: q }); }
  for (const l of [s.l - 1, s.l + 1]) {
    if (l < 0 || l > 4) continue;
    const v = Object.entries(VAO).find(([, k]) => k === l || k === s.l)?.[0];
    if (l === VAO[v] && !aberto(s[v])) continue;
    poe({ l });
    if (l === 3 || s.l === 3) poe({ l, dado: null }); // (mudar de sala pode trazer o dado à mão)
  }
  return out;
};
const chave = (s) => JSON.stringify([s.l, s.dado, s.eco, s.pe, s.alto]);
const varre = (ini, nao, eco) => {
  const vis = new Map([[chave(ini), ini]]);
  const arestas = new Map();
  const fila = [ini];
  while (fila.length) {
    const s = fila.pop();
    const ps = passo(s, nao, eco);
    arestas.set(chave(s), ps.map(chave));
    for (const p of ps) if (!vis.has(chave(p))) { vis.set(chave(p), p); fila.push(p); }
  }
  return { vis, arestas };
};
const FECHADO = { preso: false, estado: 'e' };
const zero = (l) => ({ l, dado: null, eco: null, pe: FECHADO, alto: FECHADO });
for (const eco of [false, true]) {
  const { vis, arestas } = varre(zero(0), true, eco);
  const volta = new Map([...vis.keys()].map((k) => [k, []]));
  for (const [k, ps] of arestas) for (const p of ps) volta.get(p).push(k);
  const chega = (meta) => { const bom = new Set([...vis].filter(([, s]) => meta(s)).map(([k]) => k)); const f = [...bom]; while (f.length) for (const a of volta.get(f.pop())) if (!bom.has(a)) { bom.add(a); f.push(a); } return bom.size; };
  ok(chega((s) => s.l === 0) === vis.size && chega((s) => s.l === 4) === vis.size, `${eco ? 'com' : 'sem'} o eco: ${vis.size} situações, e de todas se chega às duas pontas`);
  ok(chega((s) => s.pe.preso && s.alto.preso) === vis.size, '  e de todas se chega aos dois portões presos abertos');
  ok([...vis.values()].every((s) => !(s.l === 1 && !aberto(s.pe)) && !(s.l === 3 && !aberto(s.alto))), '  em nenhuma o portão se fecha com alguém dentro');
}
for (const l of [0, 4]) ok([...varre(zero(l), false, false).vis.values()].every((s) => s.l === l && !aberto(s.pe) && !aberto(s.alto)), `sem o NÃO, ${LUG[l]}: nada se abre, e não se sai dali por aqui`);
{
  const v = [...varre({ ...zero(2) }, true, false).vis.values()];
  ok(v.some((s) => s.l === 0) && v.some((s) => s.l === 4), 'um jogo guardado no meio da escada, com os dois fechados: sai-se pelos dois lados');
  ok(prendeAberto(FECHADO, true).preso === false && prendeAberto({ preso: false, estado: 'nao' }, false).preso === false, 'o trinco: só do lado da escada, e só com o portão aberto');
  ok(deDentro('pe', -2.4) && !deDentro('pe', -3) && deDentro('alto', -0.6) && !deDentro('alto', 0.5), 'e o lado da escada é o de lá, nos dois');
  ok(pessoaDentro([PORTOES.pe.vao], [-4.8, 2.1, -2.7], 0.3, 1.75) && pessoaDentro([PORTOES.alto.vao], [-4.5, 18, -0.1], 0.3, 1.75) && !pessoaDentro([PORTOES.pe.vao], [-4.8, 2, -3.2], 0.3, 1.75), 'o vão que tem de estar livre é o do portão');
}

console.log('── só com a chave, e o caminho fica guardado ──');
ok(!/plan'/.test(PORT) && (POCO.match(/makePortao\(/g) ?? []).length === 1 && (PONTE.match(/makePortao\(/g) ?? []).length === 1, 'cada portão monta-se num lugar só');
ok(/if \(CAP6\) \{\s+const folha[^]*?portao = makePortao/.test(POCO) && /if \(CAP6\) \{[^]*?portao = makePortao/.test(PONTE), 'e dentro do `if (CAP6)`');
ok(/\.\.\.\(CAP6\s+\? \{\s+nao: true/.test(POCO) && /\.\.\.\(fecharDaPonte\s+\? \{\s+nao: true/.test(VARANDA) && /fecharDaPonte = CAP6 \?/.test(VARANDA), 'as duas salas só conhecem o NÃO com a chave');
ok(!/flag\('atravessar'\)/.test(PORT), 'o portão não pergunta quem é: abre-o a palavra riscada, e para a riscar é preciso o NÃO');
const CENA = le('src/scene/scene.ts');
const MUNDO = le('src/scene/engine/world.ts');
ok(/escada3pe' \|\| f === 'escada3alto'\) saveIn/.test(CENA) && /'alcapao' \|\| f === 'escada3'\) && PLANTA_ON/.test(CENA), 'prender um portão salva o jogo; o segundo põe o caminho no mapa');
ok(/aberta: \(\) => ctx\.flag\('escada3'\), se: 'escada3'/.test(POCO) && /v\.se \?\? 'alcapao'/.test(MUNDO), 'e no mapa da outra metade ele aparece com o marco dele');

console.log(fail ? `\nFALHOU (${fail})` : '\nOK');
process.exit(fail ? 1 : 0);
