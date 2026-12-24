// Verifica «COM LICENÇA» (capítulo 5, s8; a porta é uma pedra; docs/cap5/puzzles.md §8). Lê o bloco SALA da sala (src/scene/rooms/c5comlicenca.ts) e
// usa a MESMA regra do jogo (src/scene/licencaRegra.js). Percorre TODAS as posições a que se pode chegar empurrando. Prova:
//   1. a planta e o lugar (e o do Escrivão, docs/cap5/textos.md §8.1); 2. a solução mais curta é uma só; 3. cada pedra é necessária;
//   4. os hábitos que não abrem; 5. a porta sempre se pode bater, e aberta ela não se tapa; 6. a sorte e a força bruta; 7. a ficha da régua.
// Uso: node tools/verify_c5_comlicenca.mjs
import { DIRS, abriu, atras, empurra } from '../src/scene/licencaRegra.js';
import { dados, lerSala, plantaJogo, vocabulario } from './entao_modelo.mjs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const { SALA, fonte } = lerSala('c5comlicenca');
console.log(`(o bloco SALA de ${fonte})`);
const T = SALA.tabuleiro;
const INI = SALA.pedras;
const h = (s) => (s < 5400 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(1)} h`);
const DIZ = { L: 'para o leste', O: 'para o oeste', N: 'para o norte', S: 'para o sul' };

// as casas aonde o jogador chega, a pé, a partir de `de` ('fora' = o caminho em volta, um lugar só)
function regiao(E, de) {
  const occ = new Set([...T.pilares, ...E.map((p) => [p.c, p.r])].map((p) => p.join()));
  const v = new Set();
  const f = [];
  const casa = (c, r) => {
    if (c < 0 || r < 0 || c >= T.W || r >= T.H || occ.has(`${c},${r}`) || v.has(`${c},${r}`)) return;
    v.add(`${c},${r}`);
    f.push([c, r]);
  };
  const fora = () => {
    if (v.has('fora')) return;
    v.add('fora');
    for (let c = 0; c < T.W; c++) casa(c, T.H - 1);
    for (let r = 0; r < T.H; r++) {
      if (!T.fechado.includes(r)) casa(0, r);
      casa(T.W - 1, r);
    }
  };
  de === 'fora' ? fora() : casa(...de);
  while (f.length) {
    const [c, r] = f.pop();
    for (const d of 'LONS') {
      const w = atras(T, c, r, d);
      if (w === 'fora') fora();
      else if (w) casa(...w);
    }
  }
  return v;
}
const chaveE = (E) => E.map((p) => `${p.tipo[0]}${p.c}${p.r}`).sort().join();
// o jogador em qualquer lugar vago (quem corre na frente da pedra enquanto ela anda pode acabar do outro lado dela): a conta mais folgada que há
const TUDO = { has: () => true, solto: true };
const chave = (E, v) => v.solto ? chaveE(E) : `${E.map((p) => `${p.tipo[0]}${p.c}${p.r}`).sort().join()}|${v.has('fora') ? 'fora' : [...v].sort()[0]}`;
const ocupada = (E, w) => w !== 'fora' && [...T.pilares, ...E.map((p) => [p.c, p.r])].some(([c, r]) => c === w[0] && r === w[1]);
// todas as posições; `o.regra` = outra regra; `o.pode(n, i, d, mov)` = proibir empurrões. A que abre a porta com o vão ao alcance é um fim
function mapa(ini, o = {}) {
  const f = o.regra ?? empurra;
  const reg = o.solto ? () => TUDO : regiao;
  const nos = [{ E: ini, v: reg(ini, 'fora'), d: 0, pai: -1, m: null, s: [] }];
  const ix = new Map([[chave(ini, nos[0].v), 0]]);
  const R = { nos, dep: 0, fins: [], abertas: [] };
  for (let k = 0; k < nos.length; k++) {
    const n = nos[k];
    if (nos.length > 400000) throw new Error('posições demais');
    n.E.forEach((p, i) => {
      if (p.tipo === 'porta') return;
      for (const d in DIRS) {
        const w = atras(T, p.c, p.r, d);
        if (!w || !n.v.has(String(w)) || ocupada(n.E, w)) continue;
        const E = n.E.slice();
        const mov = f(T, E, i, d);
        if (!mov.length || (o.pode && !o.pode(n, i, d, mov))) continue;
        const v = reg(E, w);
        if (abriu(T, E)) {
          R.abertas.push({ E, w });
          if (v.has(T.porta.join())) {
            n.s.push(-1);
            R.dep ||= n.d + 1;
            R.fins.push({ k, i, d, mov, dep: n.d + 1 });
            continue;
          }
        }
        const ky = chave(E, v);
        let j = ix.get(ky);
        if (j === undefined) {
          ix.set(ky, (j = nos.length));
          nos.push({ E, v, d: n.d + 1, pai: k, m: [i, d], mov, s: [] });
        }
        n.s.push(j);
      }
    });
  }
  return R;
}
// quantos caminhos mais curtos há (não só quantos fins)
function curtos(R) {
  const n = new Array(R.nos.length).fill(0);
  n[0] = 1;
  R.nos.forEach((x, k) => x.s.forEach((j) => j >= 0 && R.nos[j].d === x.d + 1 && (n[j] += n[k])));
  return R.fins.filter((f) => f.dep === R.dep).reduce((s, f) => s + n[f.k], 0);
}

console.log('1. A planta e o lugar');
const m = SALA.mundo;
const q = SALA.caixa;
const X = (c) => T.x0 + c * T.casa;
const Z = (r) => T.z0 - r * T.casa;
{
  const j = plantaJogo('Com Licença');
  check(!!j && j.x === m.origem[0] && j.z === m.origem[1] && j.y === SALA.planta.nivel && j.saida.join() === `F,${m.saida.x}` && j.entrada.join() === `L,${m.entrada.z}`, 'a origem, a altura, a entrada e a porta são as da planta aprovada (s8)');
  check(q.X1 - q.X0 === 15 && q.Z1 - q.Z0 === 14 && SALA.planta.teto === 8, 'a caixa é a da planta: 15 x 14 x 8 m');
  check(X(T.porta[0]) === m.saida.x && T.porta[1] === 0, 'a pedra da porta está no vão da saída');
  const M = SALA.medidas;
  const folga = T.casa - 2 * M.grande;
  check(2 * M.grande <= T.casa && folga * Math.SQRT2 < 0.6 && 2 * (T.casa / 2 - M.leve) * Math.SQRT2 < 0.6, 'ninguém se espreme entre duas pedras, nem na diagonal');
  check(M.leve + M.porta <= T.casa && 2 * M.porta >= 1.6, 'a pedra da porta tapa o vão e cabe ao lado das outras');
  const beira = [X(0) - T.casa / 2, X(T.W - 1) + T.casa / 2, Z(T.H - 1) - T.casa / 2];
  check(beira[0] - q.X0 >= 1.2 && q.X1 - beira[1] >= 1.2 && beira[2] - q.Z0 >= 1.2, `o caminho em volta tem ${(beira[0] - q.X0).toFixed(2)}, ${(beira[2] - q.Z0).toFixed(2)} e ${(q.X1 - beira[1]).toFixed(2)} m`);
  check(T.fechado.every((r) => Z(r) + T.casa / 2 > SALA.patamar.escada.zLow) && Z(3) - T.casa / 2 < SALA.patamar.escada.zLow && Z(3) + T.casa / 2 <= SALA.patamar.escada.zLow + 0.15, 'a escada da entrada tapa só as três primeiras fileiras do oeste');
  // o lugar do Escrivão: 2 m livres de toda pedra em toda casa a que alguma chega, e do caminho dele
  const e = SALA.escrivao;
  const quem = new Set();
  const todas = mapa(INI);
  for (const n of todas.nos) for (const p of n.E) quem.add(`${p.tipo},${p.c},${p.r}`);
  for (const a of todas.abertas) for (const p of a.E) quem.add(`${p.tipo},${p.c},${p.r}`);
  let perto = Infinity;
  let cam = Infinity;
  for (const s of quem) {
    const [t, c, r] = s.split(',');
    const [mx, mz] = t === 'porta' ? [M.porta, 0.5] : [M[t], M[t]];
    const d = ([x, z]) => Math.hypot(Math.max(0, Math.abs(x - X(+c)) - mx), Math.max(0, Math.abs(z - Z(+r)) - mz));
    perto = Math.min(perto, d(e.espera));
    for (let k = 0; k + 1 < e.caminho.length; k++) for (let u = 0; u <= 1; u += 0.1) cam = Math.min(cam, d([0, 1].map((i) => e.caminho[k][i] + (e.caminho[k + 1][i] - e.caminho[k][i]) * u)));
  }
  check(perto >= 2 && cam >= 1.6, `nenhuma pedra chega a menos de ${perto.toFixed(2)} m de onde ele espera, nem a ${cam.toFixed(2)} m do caminho dele`);
  const lj = Math.hypot(e.laje[0] - m.saida.x, e.laje[1]);
  check(lj > 8, `a laje dele fica a ${lj.toFixed(1)} m da porta, noutra parede`);
  check(e.espera[0] - m.saida.x - 0.95 >= 2.5 && Math.hypot(e.espera[0] - q.X0, e.espera[1] - m.entrada.z) > Math.hypot(m.saida.x - q.X0, m.entrada.z), 'ele espera do lado da porta mais longe da entrada');
}

const R = mapa(INI);
console.log('2. A solução');
{
  // as baixas são iguais: o que conta é o que se vê, e não qual delas é qual
  const vista = (E) => E.map((p) => `${p.tipo[0]}${p.c}${p.r}`).sort().join(' ');
  const n = curtos(R);
  check(R.dep > 0 && n === 1, `a solução mais curta tem ${R.dep} empurrões, e é uma só (de ${R.nos.length} posições a que se chega)`);
  const c = SALA.solucao.map((x) => [INI.findIndex((p) => p.id === x[0]), x[1]]);
  let E = INI.slice();
  let onde = 'fora';
  const saiu = new Set();
  let passa = 0;
  let pode = true;
  let ultimo = null;
  const meio = [];
  for (const [i, d] of c) {
    const w = atras(T, E[i].c, E[i].r, d);
    if (!w || !regiao(E, onde).has(String(w))) pode = false;
    const mov = empurra(T, E, i, d);
    onde = w;
    ultimo = mov;
    meio.push(vista(E));
    mov.forEach((x) => saiu.add(E[x.i].id));
    if (mov.some((x) => x.i !== i)) passa++;
    note(`${E[i].id} ${DIZ[d]}: ${mov.map((x) => `${E[x.i].id} vai de ${x.de} a ${x.para}`).join('; ')}`);
  }
  check(pode && c.length === R.dep && abriu(T, E) && regiao(E, onde).has(T.porta.join()), 'a escrita no bloco SALA é ela: cada empurrão se alcança a pé, e no fim chega-se ao vão');
  check(passa >= 4, `em ${passa} dos ${c.length} empurrões, quem anda (também) é outra pedra`);
  check(ultimo.at(-1).i === INI.findIndex((p) => p.tipo === 'porta'), 'a porta só se mexe no último, batida de lado');
  // por onde TODA solução passa, por mais comprida que seja: tira-se uma posição do mapa e não há mais saída
  const nec = [...new Set(meio)].slice(0, -1).map((m) => {
    const vis = new Set([0]);
    const f = [0];
    let sai = false;
    while (f.length && !sai) for (const j of R.nos[f.pop()].s) j < 0 ? (sai = true) : !vis.has(j) && vista(R.nos[j].E) !== m && (vis.add(j), f.push(j));
    return !sai;
  });
  note(`(das ${nec.length} posições do meio da solução, ${nec.filter(Boolean).length} são obrigatórias em QUALQUER solução: ${nec.map((x, i) => (x ? i + 1 : '')).filter(Boolean).join(', ')})`);
  check(nec.filter(Boolean).length >= 3, 'há mais de um passo que nenhuma solução contorna');
  const fimIgual = new Set(R.fins.map((f) => vista(R.nos[f.k].E)));
  check(fimIgual.size === 1, 'e toda solução, curta ou comprida, chega à porta com as pedras nos mesmos lugares: a resposta é uma só');
}

{
  const L = mapa(INI, { solto: true });
  const fim = new Set(L.fins.map((f) => chaveE(L.nos[f.k].E)));
const comum = [...fim].reduce((a, k) => a.filter((x) => k.split(',').includes(x)), [...fim][0].split(','));
  check(L.dep === R.dep && curtos(L) === 1 && comum.length === INI.length - 1, `quem corre na frente de uma pedra em movimento não ganha atalho: continuam ${L.dep} empurrões, os mesmos, e o mesmo arranjo (${comum.join(' ')}; só a baixa que sobra pode estar noutro lugar)`);
  // e em nenhum bolso ele fica sem o que fazer: ou chega à porta, ou tem uma pedra que empurrar
  let bolso = 0;
  for (const n of L.nos)
    for (let k = 0; k < T.W * T.H; k++) {
      const v = regiao(n.E, [k % T.W, Math.floor(k / T.W)]);
      if (!v.size || v.has('fora')) continue;
      if ([[-1, 1], [0, 1], [1, 1]].some(([a, b]) => v.has(`${T.porta[0] + a},${T.porta[1] + b}`))) continue;
      const anda = n.E.some((p, i) => 'LONS'.split('').some((d) => { const w = atras(T, p.c, p.r, d); return w && v.has(String(w)) && empurra(T, n.E.slice(), i, d).length; }));
      if (!anda) bolso++;
    }
  note(`(lugares fechados sem nada que empurrar, só para quem corre para dentro deles: ${bolso}; dali sai-se com o R)`);
}

console.log('3. Cada pedra é necessária');
for (const p of INI) {
  if (p.tipo === 'porta') continue;
  const k = mapa(INI.filter((x) => x !== p));
  check(!k.fins.length, `sem a pedra ${p.id}, não há saída`);
}
INI.forEach((p, s) => {
  if (p.tipo === 'grande') check(!mapa(INI, { pode: (_n, _i, _d, mov) => !mov.some((x) => x.i === s) }).fins.length, `sem mover a grande ${p.id}, que a mão não move, não há saída`);
});

console.log('4. Os hábitos que não abrem');
{
  // «só anda a que eu empurro»: o baque não passa
  const surda = (TT, E, i, d) => {
    const E2 = E.slice();
    const mv = empurra(TT, E2, i, d);
    if (!mv.length || mv[0].i !== i) return [];
    E[i] = E2[i];
    return [mv[0]];
  };
  check(!mapa(INI, { regra: surda }).fins.length, '«só anda a pedra que eu empurro»: não há saída');
  const P = INI.findIndex((p) => p.tipo === 'porta');
  const lados = new Set();
  for (const n of R.nos) {
    n.E.forEach((p, i) => {
      if (p.tipo === 'porta' || abriu(T, n.E)) return;
      for (const d in DIRS) {
        const w = atras(T, p.c, p.r, d);
        if (w && n.v.has(String(w)) && empurra(T, n.E.slice(), i, d).some((x) => x.i === P)) lados.add(d);
      }
    });
  }
  check([...lados].join() === 'L', 'a porta só cede batida de lado, pelo oeste: de frente ela está encostada na parede, e do leste não se chega a ela');
  // «cada pedra vai direto ao lugar»: só empurrões que deixam a pedra empurrada numa fileira ou coluna mais perto da porta
  const gula = mapa(INI, { pode: (n, _i, _d, mov) => mov.every((x) => Math.abs(x.para[0] - T.porta[0]) + x.para[1] <= Math.abs(x.de[0] - T.porta[0]) + x.de[1]) });
  check(!gula.fins.length, '«sempre para mais perto da porta»: não há saída');
}

console.log('5. Ninguém fica preso');
{
  const naPorta = [[-1, 1], [0, 1], [1, 1]].map(([a, b]) => `${T.porta[0] + a},${T.porta[1] + b}`);
  const presos = R.nos.filter((n) => !abriu(T, n.E) && !naPorta.some((k) => n.v.has(k))).length;
  check(presos === 0, `em todas as ${R.nos.length} posições chega-se à frente da porta para bater nela (é assim que se recomeça)`);
  // a porta aberta fica aberta: a soleira segura as pedras; e o jogador sai sempre
  const T2 = { ...T, pilares: [...T.pilares] };
  let mal = 0;
  const vistos = new Set();
  for (const a of R.abertas) {
    const v = regiao(a.E, a.w);
    const k = chave(a.E, v);
    if (vistos.has(k)) continue;
    vistos.add(k);
    if (v.has(T.porta.join())) continue;
    // (de dentro: ainda pode empurrar, com a soleira segurando o vão)
    const fila = [[a.E, v]];
    const ja = new Set([k]);
    let sai = false;
    while (fila.length && !sai) {
      const [E, vv] = fila.pop();
      E.forEach((p, i) => {
        if (p.tipo === 'porta') return;
        for (const d in DIRS) {
          const w = atras(T, p.c, p.r, d);
          if (!w || !vv.has(String(w))) continue;
          const E2 = E.slice();
          if (!empurra({ ...T2, pilares: [...T.pilares, T.porta] }, E2, i, d).length) continue;
          const v2 = regiao(E2, w);
          if (v2.has(T.porta.join())) sai = true;
          const k2 = chave(E2, v2);
          if (!ja.has(k2)) ja.add(k2), fila.push([E2, v2]);
        }
      });
    }
    if (!sai) mal++;
  }
  check(mal === 0, `das ${vistos.size} posições com a porta aberta, em todas se chega ao vão`);
}

console.log('6. A sorte e a força bruta');
let Fidx = 1;
{
  const c = SALA.custo;
  const rnd = dados(88);
  // o andarilho: empurra ao acaso o que alcança; recomeça quando não há o que empurrar, ou depois de 30
  let em = 0;
  let k = 0;
  let certos = 0;
  let batidas = 0;
  const N = 6e6;
  for (let t = 0; t < N; t++) {
    const s = R.nos[em].s;
    const j = s.length && k < 30 ? s[Math.floor(rnd() * s.length)] : undefined;
    k++;
    if (j === undefined || j === -1) {
      if (j === -1) certos++;
      batidas++;
      em = k = 0;
    } else em = j;
  }
  const porAcerto = N / Math.max(1, certos);
  const cego = porAcerto * c.empurrao + (batidas / Math.max(1, certos)) * (c.recusa + c.volta);
  // a chance de acertar numa partida só, do começo, com o número certo de empurrões
  let p = new Map([[0, 1]]);
  let p1 = 0;
  for (let d = 0; d < R.dep; d++) {
    const n = new Map();
    for (const [i, w] of p) for (const j of R.nos[i].s) j === -1 ? (p1 += w / R.nos[i].s.length) : n.set(j, (n.get(j) ?? 0) + w / R.nos[i].s.length);
    p = n;
  }
  check(p1 <= 1 / 1000, `${R.dep} empurrões ao acaso abrem a porta 1 vez em ${Math.round(1 / p1).toLocaleString('pt-BR')}`);
  check(cego >= 5 * c.pensar, `o andarilho cego: um acerto a cada ${Math.round(porAcerto).toLocaleString('pt-BR')} empurrões (${h(cego)}); pensar leva uns ${h(c.pensar)}`);
  const ideal = (R.nos.length / 2) * c.empurrao;
  check(ideal >= 5 * c.pensar, `quem nunca repete uma posição (um caderno perfeito das ${R.nos.length}) leva ${h(ideal)}, sem contar as voltas`);
  const vivo = new Uint8Array(R.nos.length);
  const rev = R.nos.map(() => []);
  const f = [];
  R.nos.forEach((n, i) => n.s.forEach((j) => (j < 0 ? !vivo[i] && ((vivo[i] = 1), f.push(i)) : rev[j].push(i))));
  while (f.length) for (const j of rev[f.pop()]) if (!vivo[j]) (vivo[j] = 1), f.push(j);
  note(`(de ${vivo.reduce((a, b) => a + b, 0)} das ${R.nos.length} posições ainda se resolve; das outras, só batendo na porta)`);
  if (p1 <= 1 / 1000 && cego >= 5 * c.pensar && ideal >= 5 * c.pensar) Fidx = 3;
}

console.log('7. As palavras e a ficha');
{
  const Voc = vocabulario();
  const mal = SALA.verga.filter((w) => !Voc.get(w)?.fortes);
  check(!mal.length, `a verga só diz o que já foi ensinado (${SALA.verga.join(' ')})${mal.length ? `; FALTAM ${mal.join()}` : ''}`);
  check(!/n2|esperar|14|22/.test(SALA.verga.join()), 'e nada que se confunda com a conta do Contador, nem ESPERAR');
  const f = { I: 3, O: 2, M: 1, Inf: 1, F: Fidx };
  const t = Object.values(f).reduce((a, b) => a + b, 0);
  check(t >= 10 && t <= 12, `I ${f.I} · O ${f.O} · M ${f.M} · Inf ${f.Inf} · F ${f.F} = ${t}: faixa 3 (10 a 12)`);
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
