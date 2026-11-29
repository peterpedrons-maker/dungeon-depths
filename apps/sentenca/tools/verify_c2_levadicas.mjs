// Verifica «As Pontes Levadiças» (capítulo 2, sala 8, nível 6; docs/cap2/puzzles.md; a forma de O Mirante: dois níveis). Uso:
// node tools/verify_c2_levadicas.mjs
// Fogo + Peso. Três poços em fila entre a ENTRADA (E), duas ILHAS (I1, I2) e o PATAMAR da porta (P). Sobre cada poço, uma LAJE numa corrente com
// o CESTO do outro lado (a regra do Contrapeso: o mais pesado desce; IGUAL fica). Algumas pedras não estão presas: pendem de uma CORDA (debaixo da
// laje ou dentro do cesto). O dado de Fogo queima a corda e a pedra cai no poço: aquele lado fica mais leve PARA SEMPRE (até a Casa repor tudo:
// cair no poço traz o escuro e a volta à entrada, como na Ponte de Frases).
//   ponte X: laje um GRANDE · cesto um PEQUENO preso + um PEQUENO na corda rx        → IGUAL (2 × 2)
//   ponte Y: laje um GRANDE + um PEQUENO na corda ry (debaixo da laje) · cesto um GRANDE → pende (3 × 2); queimando ry fica IGUAL
//   ponte Z: laje um GRANDE · cesto um PEQUENO                                         → pende (2 × 1): só o dado no cesto a segura
// O cesto da ponte Z fica num nicho que só se vê da ENTRADA. A porta tem a placa («PLACA ABRIR PORTA CONFIRMADO»).
const DADO = 2;
const PONTES = {
  X: { laje: 2, lajeCorda: {}, cesto: 1, cestoCorda: { rx: 1 } },
  Y: { laje: 2, lajeCorda: { ry: 1 }, cesto: 2, cestoCorda: {} },
  Z: { laje: 2, lajeCorda: {}, cesto: 1, cestoCorda: {} },
};
const ALCANCE = {
  // lugares do dado (Peso) e cordas (Fogo) que se alcançam de cada lugar
  E: { dado: ['cestoX', 'lajeX', 'cestoZ'], corda: ['rx'] },
  I1: { dado: ['cestoX', 'lajeX', 'cestoY', 'lajeY'], corda: ['rx', 'ry'] },
  I2: { dado: ['lajeY', 'lajeZ'], corda: [] },
  P: { dado: ['lajeZ', 'placa'], corda: [] },
};
const LIG = [['E', 'I1', 'X'], ['I1', 'I2', 'Y'], ['I2', 'P', 'Z']];
const CORDAS = ['rx', 'ry'];
const run = (pontes, alcance, proibir = []) => {
  const peso = (p, k, st, lado) => {
    const q = pontes[k];
    const base = lado === 'laje' ? q.laje : q.cesto;
    const cordas = lado === 'laje' ? q.lajeCorda : q.cestoCorda;
    let w = base + Object.entries(cordas).reduce((s, [c, v]) => s + (st.burn.includes(c) ? 0 : v), 0);
    if (st.die === lado + k) w += DADO;
    return w;
  };
  const atualiza = (st) => {
    const up = { ...st.up };
    for (const k of Object.keys(pontes)) {
      const l = peso(pontes, k, st, 'laje');
      const c = peso(pontes, k, st, 'cesto');
      if (c > l) up[k] = true;
      else if (l > c) up[k] = false;
    }
    return { ...st, up };
  };
  const key = (s) => `${s.pos}|${Object.values(s.up).map(Number).join('')}|${s.die}|${[...s.burn].sort().join(',')}`;
  const start = atualiza({ pos: 'E', up: { X: false, Y: false, Z: false }, die: 'mao', burn: [] });
  const prev = new Map([[key(start), null]]);
  const q = [start];
  const goals = [];
  while (q.length) {
    const s = q.shift();
    if (s.pos === 'P' && s.die === 'placa') {
      goals.push(s);
      continue;
    }
    const nx = [];
    if (s.die === 'mao') {
      for (const d of alcance[s.pos].dado) nx.push([`dado → ${d}`, atualiza({ ...s, die: d })]);
      for (const c of alcance[s.pos].corda) if (!s.burn.includes(c) && !proibir.includes(c)) nx.push([`queimar ${c}`, atualiza({ ...s, burn: [...s.burn, c] })]);
    } else nx.push(['recolher', atualiza({ ...s, die: 'mao' })]);
    for (const [a, b, k] of LIG) {
      if (s.pos === a && s.up[k]) nx.push([`atravessar ${k}`, { ...s, pos: b }]);
      if (s.pos === b && s.up[k]) nx.push([`voltar por ${k}`, { ...s, pos: a }]);
    }
    for (const [m, n] of nx) {
      const k = key(n);
      if (!prev.has(k)) {
        prev.set(k, [key(s), m]);
        q.push(n);
      }
    }
  }
  const path = (g) => {
    const p = [];
    for (let k = key(g); prev.get(k); k = prev.get(k)[0]) p.unshift(prev.get(k)[1]);
    return p;
  };
  return { goals, path, prev, key };
};
let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const r = run(PONTES, ALCANCE);
const p0 = r.goals.length ? r.path(r.goals[0]) : [];
check(r.goals.length > 0, `há saída (${p0.length} passos): ${p0.join(' · ')}`);
const queimas = new Set(r.goals.map((g) => [...g.burn].sort().join(',')));
check(queimas.size === 1 && [...queimas][0] === 'ry', `toda saída queima exatamente a corda ry (debaixo da laje Y) e nenhuma outra: ${[...queimas].join(' | ')}`);
check(run(PONTES, ALCANCE, ['ry']).goals.length === 0, 'sem queimar ry não há saída: a Y pende e o dado não pode segurar a Y e a Z ao mesmo tempo');
// queimar rx (o «queimar tudo», o hábito do fogo): de qualquer estado em que rx já queimou, não há saída
const comRx = [...r.prev.keys()].filter((k) => k.split('|')[3].includes('rx'));
check(comRx.length > 0 && !r.goals.some((g) => g.burn.includes('rx')), `queimar rx (no cesto X) mata a sala: a X deixa de ser IGUAL e cai quando o dado sai; ${comRx.length} estados com rx queimada, nenhum sai`);
// a volta à entrada é necessária: o cesto Z só se alcança dela, com X e Y em cima sem o dado
const semVolta = run(PONTES, { ...ALCANCE, E: { ...ALCANCE.E, dado: ['cestoX', 'lajeX'] }, I2: { ...ALCANCE.I2, dado: [...ALCANCE.I2.dado, 'cestoZ'] } });
check(semVolta.goals.some((g) => !g.burn.length), 'se o cesto Z se alcançasse da 2ª ilha, a sala sairia sem fogo («um de cada vez»): o nicho visível só da entrada é a pista');
check(p0.filter((x) => x.startsWith('voltar')).length >= 1, 'a saída mais curta volta à entrada uma vez (para pôr o dado no cesto Z com as duas lajes de pé)');
console.log(`  estados alcançáveis: ${r.prev.size}; o chute que custa é o fogo: queimar rx não tem volta (só caindo no poço, com o escuro)`);
console.log(fail ? '\nFALHOU' : '\nOK: As Pontes Levadiças: uma corda certa, a outra mata a sala, e a volta à entrada é pedida pelo lugar do cesto.');
process.exit(fail ? 1 : 0);
