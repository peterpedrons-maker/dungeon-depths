// Verifica «SOZINHA» (a s15 do capítulo 3; DESIGN.md §216; PUZZLES.md Sala 59). Lê o bloco SALA de src/scene/rooms/c3sozinha.ts e usa a luz de
// src/scene/sozinhaLuz.js (a MESMA regra do jogo) para provar:
//   1. a geometria: a grade cabe na sala, o furo fica no receptor e no lugar da planta, o estrado e a escada não cortam linha de luz nenhuma (só a
//      coluna do console, no meio), o pilar afundado fica abaixo da luz e o dado no telhado dele fica DENTRO dela, o eco no mesmo lugar não barra;
//      de onde se alcança cada telhado; o disco da porta na fileira do meio;
//   2. o julgamento (ABRIR): TODAS as configurações que a Casa pode julgar (o giro do receptor, o de cada espelho, o que há em cada telhado: nada, o
//      dado ou o eco) e quais levam a luz ao disco: uma rota só (classe única);
//   3. as pistas necessárias e as armadilhas: se o dado não barrasse, haveria outra rota (a tentadora, com dois afundados, que a própria luz do começo
//      sugere); se o eco também barrasse, nenhuma; sem afundar nada, nenhuma; sem P5 (o pilar que a luz atravessa), duas rotas;
//   4. o giro: o console gira TUDO o que está em pé (o receptor não tem telhado: gira sempre); o plano mais curto (busca em largura) segura dois
//      espelhos com o dado e o eco; sem segurar, o alvo não se alcança; nenhum estado sem saída;
//   5. a demonstração (a luz do começo) e o recomeço;
//   6. a sorte (L1): p1, o custo de uma tentativa, o acaso, o testador ideal que não traça a luz, quem pensou pela metade.
// Uso: node tools/verify_c3_sozinha.mjs
import { readFileSync } from 'node:fs';
import { GRADE, DIRS, M0, COLUNA, FILA_PORTA, PILARES, INICIO, xz, traca, reflete } from '../src/scene/sozinhaLuz.js';

let ok = true;
const falha = (m) => {
  ok = false;
  console.log('  ✗ ' + m);
};
const certo = (m) => console.log('  ✓ ' + m);
const confere = (c, m) => (c ? certo(m) : falha(m));

const src = readFileSync(new URL('../src/scene/rooms/c3sozinha.ts', import.meta.url), 'utf8');
const a = src.indexOf('\nconst SALA = ') + 1;
const b = src.indexOf('; // fim da SALA', a);
if (a < 0 || b < 0) throw new Error('não achei o bloco SALA em c3sozinha.ts');
const SALA = JSON.parse(src.slice(a + 'const SALA = '.length, b));
const { X0, X1, Z0, Z1 } = SALA.caixa;
const NP = PILARES.length;
const idx = Object.fromEntries(PILARES.map((p, k) => [p.id, k]));
const ALVO = SALA.alvo; // { m0, m: { P1: .., }, eco: 'P5' }

// ══ 1. A GEOMETRIA ══
console.log('1. A geometria');
{
  const pts = [];
  for (let i = 0; i < GRADE.ni; i++) for (let j = 0; j < GRADE.nj; j++) pts.push(xz(i, j));
  const folga = Math.min(...pts.map(([x, z]) => Math.min(x - X0, X1 - x, z - Z0, Z1 - z)));
  confere(folga >= 0.95, `a grade cabe na sala, a ${folga.toFixed(2)} m das paredes ou mais (o tambor dos pilares tem ${SALA.pilar.tambor} m de raio)`);
  const [fx, fz] = xz(...M0);
  confere(Math.abs(fx - SALA.furo.x) < 1e-6 && Math.abs(fz - SALA.furo.z) < 1e-6, `o furo (${SALA.furo.x}; ${SALA.furo.z}) fica em cima do receptor`);
  // a planta: o furo da s15 no plano em (100,5; 140); a sala gira para o sul com a origem em (99; 136,5): x do mundo = 99 - x, y = 136,5 - z
  const PW = [99 - SALA.furo.x, 136.5 - SALA.furo.z];
  confere(Math.abs(PW[0] - 100.5) < 1e-6 && Math.abs(PW[1] - 140) < 1e-6, `o furo cai no lugar da planta (${PW.join('; ')}) = (100,5; 140), o canto sudeste da face 5`);
  // o espelho do receptor (0,66 × 0,66, deitado a 45°: 0,66 × 0,47 visto de cima, girando com o eixo) fica inteiro dentro da coluna de luz do furo
  const rec = Math.hypot(0.33, 0.33 * Math.SQRT1_2);
  confere(rec < SALA.furo.r, `o espelho do receptor (até ${rec.toFixed(2)} m do meio, em qualquer giro) cabe na coluna de luz do furo (raio ${SALA.furo.r} m): ele pega a luz`);
  const fp = Math.min(SALA.furo.x - X0, X1 - SALA.furo.x, SALA.furo.z - Z0, Z1 - SALA.furo.z);
  confere(fp >= 1.5, `o furo a ${fp.toFixed(2)} m das paredes (a planta pede 1,5 ou mais)`);
  // as linhas de luz (entre pontos vizinhos da grade, nas quatro direções que contam: a luz que sai deitada nunca vira diagonal, ver 2) não passam pelo
  // estrado nem pela escada na altura da luz, a não ser as que já batem na coluna
  const E = SALA.estrado;
  const ES = SALA.escada;
  const F = SALA.faixa;
  const escadaY = (z) => Math.max(0, Math.min(E.alto, ((ES.zPe - z) / (ES.zPe - ES.zAlto)) * E.alto));
  let cortes = 0;
  let escadaMax = 0;
  for (let i = 0; i < GRADE.ni; i++)
    for (let j = 0; j < GRADE.nj; j++)
      for (const [di, dj] of [[1, 0], [0, 1]]) {
        const i2 = i + di;
        const j2 = j + dj;
        if (i2 >= GRADE.ni || j2 >= GRADE.nj) continue;
        const toca = (ii, jj) => ii === COLUNA[0] && jj === COLUNA[1];
        if (toca(i, j) || toca(i2, j2)) continue;
        const [xa, za] = xz(i, j);
        const [xb, zb] = xz(i2, j2);
        for (let t = 0; t <= 1; t += 0.01) {
          const x = xa + (xb - xa) * t;
          const z = za + (zb - za) * t;
          if (x > E.x0 - 0.2 && x < E.x1 + 0.2 && z > E.z0 - 0.2 && z < E.z1 + 0.2) cortes++;
          if (x > ES.x0 - 0.05 && x < ES.x1 + 0.05 && z < ES.zPe && z > ES.zAlto) escadaMax = Math.max(escadaMax, escadaY(z));
        }
      }
  confere(cortes === 0, 'o estrado do console (e o guarda-corpo, o console e quem está nele) não toca linha de luz nenhuma, só as que já batem na coluna');
  confere(escadaMax < F.y0 - 0.2, `a escada do estrado fica abaixo da luz onde as linhas passam por cima dela (no máximo ${escadaMax.toFixed(2)} m; a luz começa em ${F.y0} m)`);
  // o pilar: em pé, o espelho na faixa e o telhado acima dela; afundado, o espelho e o telhado abaixo, e o dado no telhado DENTRO da faixa
  const P = SALA.pilar;
  const R = 0.22; // o raio do dado (scene.ts)
  confere(P.espelho[0] <= F.y0 + 1e-6 && P.espelho[1] >= F.y1 - 1e-6, `em pé, o espelho (${P.espelho.join(' a ')} m) cobre a faixa da luz (${F.y0} a ${F.y1} m)`);
  confere(P.telhado > F.y1, `em pé, o telhado (${P.telhado} m) fica acima da luz: o dado de outra face em cima de um pilar em pé não barra nada`);
  const espelhoBaixo = P.espelho[1] - P.desce;
  const telhadoBaixo = P.telhado - P.desce;
  confere(espelhoBaixo < F.y0 && telhadoBaixo < F.y0, `afundado (${P.desce} m), o espelho (até ${espelhoBaixo.toFixed(2)} m) e o telhado (${telhadoBaixo.toFixed(2)} m) ficam abaixo da luz: ela passa por cima`);
  const dadoA = telhadoBaixo;
  const dadoB = telhadoBaixo + 2 * R;
  const dentro = Math.min(dadoB, F.y1) - Math.max(dadoA, F.y0);
  confere(dentro > 0.3, `o dado no telhado afundado (${dadoA.toFixed(2)} a ${dadoB.toFixed(2)} m) fica ${dentro.toFixed(2)} m dentro da faixa da luz: ele BARRA (e se vê na altura dos espelhos)`);
  // o alcance (o posicionar: 3,2 m do olho, que fica 1,6 m acima dos pés): do estrado, P5 se alcança; P1 e P2 não (é preciso descer)
  const olho = E.alto + 1.6;
  const alcance = (px, pz, y, fx0, fx1, fz0, fz1, oy) => {
    const cx = Math.max(fx0, Math.min(fx1, px));
    const cz = Math.max(fz0, Math.min(fz1, pz));
    return Math.hypot(px - cx, pz - cz, y - oy);
  };
  const doEstrado = (k) => alcance(...xz(PILARES[k].i, PILARES[k].j), P.telhado + 0.05, E.x0 + 0.35, E.x1 - 0.35, E.z0 + 0.35, E.z1 - 0.35, olho);
  for (const id of ['P5', 'P1', 'P2', 'P6', 'P7']) {
    const d = doEstrado(idx[id]);
    console.log(`     do estrado ao telhado de ${id}: ${d.toFixed(2)} m ${d <= 3.2 ? '(alcança)' : '(não alcança: descer)'}`);
  }
  confere(doEstrado(idx.P5) <= 3.0, 'P5 se alcança do estrado (com folga): o eco pode ir para lá sem descer');
  // o disco: na parede da porta, na fileira do meio, na altura da luz
  confere(Math.abs(SALA.disco.z - xz(0, FILA_PORTA)[1]) < 1e-6 && SALA.disco.y > F.y0 && SALA.disco.y < F.y1 && SALA.disco.x > xz(GRADE.ni - 1, 0)[0], `o disco da porta em (${SALA.disco.x}; ${SALA.disco.y}; ${SALA.disco.z}): a luz que sai da fileira do meio para o fundo bate nele`);
  confere(SALA.caixa.porta === SALA.disco.z, 'a porta (e o disco) no meio da parede do fundo, na fileira do furo');
}

// ══ 2. O JULGAMENTO: todas as configurações ══
console.log('2. O julgamento (ABRIR): todas as configurações que a Casa pode julgar');
// o que pode haver nos telhados: nada; o eco num; o dado num; o eco num e o dado noutro
const pesos = [];
{
  pesos.push(new Array(NP).fill(null));
  for (let e = 0; e < NP; e++) {
    const w = new Array(NP).fill(null);
    w[e] = 'e';
    pesos.push(w);
  }
  for (let d = 0; d < NP; d++) {
    const w = new Array(NP).fill(null);
    w[d] = 'd';
    pesos.push(w);
  }
  for (let e = 0; e < NP; e++)
    for (let d = 0; d < NP; d++) {
      if (d === e) continue;
      const w = new Array(NP).fill(null);
      w[e] = 'e';
      w[d] = 'd';
      pesos.push(w);
    }
}
const sigDe = (m0, m, r) => `${m0 % 8}|` + r.bate.map((k) => `${PILARES[k].id}${m[k] % 4}`).join(',') + '|' + r.passa.map((k) => PILARES[k].id).join(',');
// (a) A FORÇA BRUTA: todas as configurações, uma por uma, na regra do jogo (traca); ~30 s
function classesBrutas() {
  const cls = new Map();
  let n = 0;
  let nsol = 0;
  const m = new Array(NP).fill(0);
  for (const w of pesos)
    for (let m0 = 0; m0 < 8; m0++)
      for (let c = 0; c < 4 ** NP; c++) {
        let x = c;
        for (let k = 0; k < NP; k++) {
          m[k] = x & 3;
          x >>= 2;
        }
        n++;
        const r = traca(m0, m, w);
        if (!r.ok) continue;
        nsol++;
        const s = sigDe(m0, m, r);
        cls.set(s, (cls.get(s) || 0) + 1);
      }
  return { n, nsol, cls };
}
// (b) A BUSCA (exaustiva, escolha por escolha): a luz sai do receptor num dos 8 giros; em cada pilar que ela encontra pela 1ª vez, ele está em pé
// num dos 4 giros, afundado pelo eco ou afundado pelo dado (um eco e um dado no máximo); quando volta a um pilar, vale a escolha feita. Conta as
// configurações de cada rota (o que a luz não toca fica livre). Serve para os MODELOS ERRADOS (o jogador que acha que o dado deixa passar, que o
// eco barra...), e confere com a força bruta no modelo certo.
function classesBusca(o = {}) {
  const at = new Map(PILARES.map((p, k) => [p.i + ',' + p.j, k]).filter(([, k]) => k !== o.tira));
  const cls = new Map();
  let nsol = 0;
  const passaE = !o.ecoBarra && !o.semPassar;
  const passaD = !!o.passaDado && !o.semPassar;
  const rec = (m0, i, j, d, esc, bate, passa, steps) => {
    if (steps > 80) return;
    i += DIRS[d][0];
    j += DIRS[d][1];
    if (i < 0 || i >= GRADE.ni || j < 0 || j >= GRADE.nj) {
      if (i >= GRADE.ni && j === FILA_PORTA && d === 0) {
        const usaE = [...esc.values()].includes('e');
        const usaD = [...esc.values()].includes('d');
        const livres = [...at.values()].filter((k) => !esc.has(k));
        // os pesos que sobraram vão para a mão (o dado), para lugar nenhum (o eco) ou para um pilar que a luz não toca
        let jeitos = 0;
        for (const e of usaE ? [null] : [null, ...livres]) for (const dd of usaD ? [null] : [null, ...livres]) if (e === null || dd === null || e !== dd) jeitos++;
        const nConf = 4 ** livres.length * 4 ** passa.length * jeitos;
        nsol += nConf;
        const mm = new Array(NP).fill(0);
        for (const [k, v] of esc) if (typeof v === 'number') mm[k] = v;
        const sig = sigDe(m0, mm, { bate, passa: [...new Set(passa)] });
        cls.set(sig, (cls.get(sig) || 0) + nConf);
      }
      return;
    }
    if ((i === COLUNA[0] && j === COLUNA[1]) || (i === M0[0] && j === M0[1])) return;
    const k = at.get(i + ',' + j);
    if (k === undefined) return rec(m0, i, j, d, esc, bate, passa, steps + 1);
    const segue = (c) => {
      if (c === 'e') return passaE ? rec(m0, i, j, d, esc, bate, [...passa, k], steps + 1) : undefined;
      if (c === 'd') return passaD ? rec(m0, i, j, d, esc, bate, [...passa, k], steps + 1) : undefined;
      const d2 = reflete(c, d);
      if (d2 < 0) return;
      rec(m0, i, j, d2, esc, [...bate, k], passa, steps + 1);
    };
    if (esc.has(k)) return segue(esc.get(k));
    const usados = [...esc.values()];
    const opc = [0, 1, 2, 3];
    if (!usados.includes('e')) opc.push('e');
    if (!usados.includes('d')) opc.push('d');
    for (const c of opc) {
      esc.set(k, c);
      segue(c);
      esc.delete(k);
    }
  };
  for (let m0 = 0; m0 < 8; m0++) rec(m0, M0[0], M0[1], m0, new Map(), [], [], 0);
  return { nsol, cls };
}
const t0 = Date.now();
const C = classesBrutas();
const CB = classesBusca();
console.log(`     ${C.n.toLocaleString('pt-BR')} configurações julgáveis (8 giros do receptor × 4^${NP} espelhos × ${pesos.length} jeitos de pôr o dado e o eco nos telhados); ${((Date.now() - t0) / 1000).toFixed(1)} s`);
confere(C.cls.size === 1, `uma rota só leva a luz ao disco: ${[...C.cls.keys()].join(' ; ')} (${C.nsol.toLocaleString('pt-BR')} configurações, que só diferem no que a luz não toca)`);
confere(CB.cls.size === C.cls.size && CB.nsol === C.nsol && [...CB.cls.keys()].every((k) => C.cls.get(k) === CB.cls.get(k)), `a busca escolha por escolha dá o mesmo (as mesmas rotas e ${CB.nsol.toLocaleString('pt-BR')} configurações): ela pode medir os modelos errados abaixo`);
const ROTA = [...C.cls.keys()][0];
{
  // a rota é a do ALVO da sala
  const m = PILARES.map((p) => ALVO.m[p.id] ?? 0);
  const w = PILARES.map((p) => (p.id === ALVO.eco ? 'e' : null));
  const r = traca(ALVO.m0, m, w);
  confere(r.ok && sigDe(ALVO.m0, m, r) === ROTA, `o ALVO do bloco SALA (o receptor em ${ALVO.m0}, ${Object.entries(ALVO.m).map(([k, v]) => k + ' ' + '—/|\\'[v % 4]).join(', ')}, o eco em ${ALVO.eco}) é essa rota`);
  const usados = new Set([...r.bate, ...r.passa]);
  console.log(`     a luz: o receptor → ${r.bate.map((k) => PILARES[k].id).join(' → ')} → o disco, passando por cima de ${r.passa.map((k) => PILARES[k].id).join(', ')}; iscas (fora do caminho): ${PILARES.filter((_, k) => !usados.has(k)).map((p) => p.id).join(', ')}`);
  // no julgamento o dado pode estar na mão ou num telhado fora do caminho; o dado em P5 (onde o eco tem de estar) barra
  const w2 = PILARES.map((p) => (p.id === ALVO.eco ? 'd' : null));
  confere(!traca(ALVO.m0, m, w2).ok, 'a mesma rota com o DADO em P5 (em vez do eco): a luz bate no dado e a Casa recusa');
}

// ══ 3. AS PISTAS NECESSÁRIAS E AS ARMADILHAS ══
console.log('3. As pistas necessárias e as armadilhas');
{
  const P = classesBusca({ passaDado: true });
  const outras = [...P.cls.keys()].filter((s) => s !== ROTA);
  confere(P.cls.size === 2 && outras.length === 1, `se o dado deixasse a luz passar (o hábito: «afundar o que está no caminho»), haveria ${P.cls.size} rotas: a certa e ${outras.join(' ; ')}`);
  const [r0, rota, pass] = outras[0].split('|');
  confere(r0 === String(INICIO.m0 % 8) && pass.split(',').length === 2, `a TENTADORA começa com o receptor como já está (a luz do começo mostra o caminho dela até P2) e precisa de DOIS afundados (${pass}): o dado e o eco; com o dado barrando, ela não existe`);
  console.log(`     (a tentadora: o receptor → ${rota.split(",").map((x) => x.slice(0, 2)).join(" → ")} → o disco, por cima de ${pass})`);
  const E = classesBusca({ ecoBarra: true });
  confere(E.cls.size === 0, 'se o eco também barrasse a luz (o eco como «um segundo dado»), nenhuma rota: o eco não é sólido é a pista que falta');
  const S = classesBusca({ semPassar: true });
  confere(S.cls.size === 0, 'sem a luz passar por cima de um pilar afundado, nenhuma rota (a coluna do console e os pilares fecham todos os caminhos)');
  const T5 = classesBusca({ tira: idx.P5 });
  confere(T5.cls.size >= 2, `sem P5 no caminho, ${T5.cls.size} rotas (a tentadora passaria a precisar de um afundado só): P5 é o pilar que decide`);
  // a diagonal: a luz que sai deitada nunca vira diagonal (2m − d tem a paridade de d), e o disco só aceita a luz que chega deitada
  let diag = 0;
  for (let m0 = 1; m0 < 8; m0 += 2) for (let mm = 0; mm < 4; mm++) if (reflete(mm, m0) >= 0 && reflete(mm, m0) % 2 === 0) diag++;
  confere(diag === 0, 'a luz que sai do receptor na diagonal continua diagonal em todo espelho, e nunca chega ao disco: só os giros 0, 2, 4, 6 do receptor contam');
}

// ══ 4. O GIRO: o console gira tudo o que está em pé ══
console.log('4. O giro (MAIS e MENOS giram tudo o que está em pé; o peso no telhado segura o pilar; o receptor gira sempre)');
const ROUTE_IDS = Object.keys(ALVO.m);
const RK = ROUTE_IDS.map((id) => idx[id]);
// o estado reduzido: o giro do receptor (8), o dos quatro espelhos da rota (4^4), onde está o dado (0 mão, 1..4 a rota, 5 P5, 6 outro) e o eco
// (0 nenhum, 1..6 igual). Os outros espelhos não importam para o julgamento.
function planoMaisCurto(o = {}) {
  const NS = 8 * 256 * 49;
  const enc = (y, mm, dd, ee) => ((y * 256 + mm) * 7 + dd) * 7 + ee;
  const prev = new Int32Array(NS).fill(-2);
  const act = new Int8Array(NS);
  const m0 = RK.reduce((acc, k, i) => acc + (INICIO.m[k] % 4) * 4 ** i, 0);
  const s0 = enc(INICIO.m0, m0, 0, 0);
  const goalM = RK.reduce((acc, k, i) => acc + (ALVO.m[PILARES[k].id] % 4) * 4 ** i, 0);
  const q = [s0];
  prev[s0] = -1;
  let goal = -1;
  for (let h = 0; h < q.length; h++) {
    const s = q[h];
    let r = s;
    const ee = r % 7;
    r = (r - ee) / 7;
    const dd = r % 7;
    r = (r - dd) / 7;
    const mm = r % 256;
    const y = (r - mm) / 256;
    if (y === ALVO.m0 && mm === goalM && ee === 5 && (dd === 0 || dd === 6)) {
      goal = s;
      break;
    }
    const push = (ns, a2) => {
      if (prev[ns] === -2) {
        prev[ns] = s;
        act[ns] = a2;
        q.push(ns);
      }
    };
    for (const sg of [1, -1]) {
      // (o modelo sem segurar: girar com peso num espelho da rota não vale)
      if (o.semSegurar && ((dd >= 1 && dd <= 4) || (ee >= 1 && ee <= 4))) continue;
      let nm = 0;
      for (let i = 0; i < 4; i++) {
        let v = Math.floor(mm / 4 ** i) % 4;
        const preso = dd === i + 1 || ee === i + 1;
        if (!preso) v = (v + sg + 4) % 4;
        nm += v * 4 ** i;
      }
      const ny = o.receptorPreso ? y : (y + sg + 8) % 8;
      push(enc(ny, nm, dd, ee), sg > 0 ? 1 : 2);
      if (o.receptorPreso) push(enc((y + sg + 8) % 8, mm, dd, ee), sg > 0 ? 1 : 2);
    }
    if (dd === 0) {
      for (let p = 1; p <= 6; p++) if (p !== ee) push(enc(y, mm, p, ee), 10 + p);
    } else {
      push(enc(y, mm, 0, ee), 3);
      push(enc(y, mm, 0, dd), 4);
    }
  }
  if (goal < 0) return { plano: null, alcancados: q.length };
  const seq = [];
  for (let s = goal; prev[s] !== -1; s = prev[s]) seq.push(act[s]);
  seq.reverse();
  const nomes = ['', ...ROUTE_IDS, 'P5', 'outro'];
  const nome = (x) => (x === 1 ? 'MAIS' : x === 2 ? 'MENOS' : x === 3 ? 'recolher' : x === 4 ? 'recolher com o DE NOVO' : 'o dado em ' + nomes[x - 10]);
  return { plano: seq.map(nome), alcancados: q.length };
}
let PLANO = null;
{
  const r = planoMaisCurto();
  PLANO = r.plano;
  confere(!!PLANO, `o plano mais curto (${PLANO ? PLANO.length : '—'} ações, fora o ABRIR e as caminhadas): ${PLANO ? PLANO.join(' · ') : 'nenhum'}`);
  let die = 0;
  let eco = 0;
  let dois = false;
  for (const x of PLANO || []) {
    if (x.startsWith('o dado em')) die = 1;
    if (x === 'recolher') die = 0;
    if (x === 'recolher com o DE NOVO') {
      eco = 1;
      die = 0;
    }
    if ((x === 'MAIS' || x === 'MENOS') && die && eco) dois = true;
  }
  confere(dois, 'no plano, o giro acontece com DOIS espelhos seguros ao mesmo tempo (o dado e o eco): sozinha, a mão não basta');
  // sem segurar nada enquanto gira: o alvo não se alcança (o receptor e os quatro espelhos giram juntos; a diferença entre eles nunca muda)
  const sem = planoMaisCurto({ semSegurar: true });
  confere(!sem.plano, 'sem segurar espelho nenhum enquanto o console gira, o alvo não se alcança (tudo gira junto: a diferença entre eles nunca muda)');
  // se o receptor pudesse ser seguro (ele não tem telhado: fica embaixo do furo), o giro seria outro
  const rp = planoMaisCurto({ receptorPreso: true });
  console.log(`     (se o receptor pudesse ficar parado: ${rp.plano ? rp.plano.length + ' ações' : 'sem plano'}; ele não tem telhado, porque a luz do furo cai nele)`);
  // nenhum estado sem saída: de todo estado alcançável do giro (o receptor e a rota) se volta ao alvo (o espaço é um grupo: MAIS desfaz MENOS, e o
  // dado e o eco saem dos telhados quando se quer)
  const tudo = new Set();
  {
    // os giros alcançáveis: o receptor e os quatro espelhos, com até dois seguros por giro
    const q = [[INICIO.m0, RK.map((k) => INICIO.m[k] % 4)]];
    const key = (y, mm) => y + ':' + mm.join('');
    tudo.add(key(...q[0]));
    for (let h = 0; h < q.length; h++) {
      const [y, mm] = q[h];
      for (const sg of [1, -1])
        for (let s1 = -1; s1 < 4; s1++)
          for (let s2 = s1; s2 < 4; s2++) {
            const nm = mm.map((v, i) => (i === s1 || i === s2 ? v : (v + sg + 4) % 4));
            const ny = (y + sg + 8) % 8;
            const k = key(ny, nm);
            if (!tudo.has(k)) {
              tudo.add(k);
              q.push([ny, nm]);
            }
          }
    }
  }
  confere(tudo.size === 8 * 4 ** 4, `todos os ${tudo.size} giros do receptor e dos quatro espelhos da rota se alcançam do começo (e voltam: MAIS desfaz MENOS); ninguém fica preso`);
}

// ══ 5. A DEMONSTRAÇÃO E O RECOMEÇO ══
console.log('5. A luz do começo (a demonstração) e o recomeço');
{
  const r = traca(INICIO.m0, INICIO.m, new Array(NP).fill(null));
  confere(!r.ok && r.bate.length === 2 && r.fim === 'parede', `no começo (e depois de toda recusa) o furo está aberto e a luz mostra a lei do espelho: o receptor → ${r.bate.map((k) => PILARES[k].id).join(' → ')} → a parede ${r.pts.at(-1)[1] < 0 ? 'do fundo da sala' : ''} (a mancha queimada), virando duas vezes`);
  confere(r.bate.every((k) => !ROUTE_IDS.includes(PILARES[k].id) || PILARES[k].id === 'P2'), 'a luz do começo passa pela fileira da tentadora (P3 → P2): o começo sugere a rota que não existe');
  confere(INICIO.m.every((v) => v === INICIO.m[0]), 'no começo todos os espelhos estão paralelos (todos «\\»): giram juntos e se vê que giram juntos');
  // o recomeço leva ao começo: a sala guarda INICIO e o recomecar() volta a ele (o jogo confere com __mdd.estado; aqui, que o começo não é o alvo)
  confere(INICIO.m0 !== ALVO.m0, 'o começo não é o alvo (o receptor precisa de dois MAIS, ou seis MENOS)');
}

// ══ 6. A SORTE (L1) ══
console.log('6. A sorte (L1)');
{
  const N = C.n;
  const S = C.nsol;
  const p1 = S / N;
  const c = SALA.custo.tentativa; // s: montar uma tentativa (as caminhadas, os pesos, os giros, o ABRIR) e o escuro
  const pensar = SALA.custo.pensar * 60;
  const Tacaso = (N / S) * c;
  console.log(`     p1 = 1 em ${Math.round(1 / p1).toLocaleString('pt-BR')} (${S.toLocaleString('pt-BR')} de ${N.toLocaleString('pt-BR')}); c ≈ ${c} s por tentativa; T acaso ≈ ${(Tacaso / 3600).toFixed(0)} h`);
  confere(p1 <= 1 / 1000, 'p1 ≤ 1/1000 (L1, sala de puzzle)');
  // O TESTADOR IDEAL que não traça a luz: sabe que a luz corre deitada (o receptor num dos 4 giros retos), que só um espelho em diagonal vira a luz,
  // que afundar deixa passar, e prova as combinações (cada pilar «/», «\», afundado pelo eco ou pelo dado; um eco e um dado no máximo), da mais
  // simples para a mais complicada (menos afundados primeiro). Não sabe qual rota, nem para que lado cada espelho vira a luz.
  let nIdeal = 0;
  let achou = -1;
  const ordem = [];
  for (const w of pesos) ordem.push(w);
  ordem.sort((u, v) => u.filter(Boolean).length - v.filter(Boolean).length);
  const m = new Array(NP).fill(0);
  outer: for (const w of ordem)
    for (const m0 of [0, 2, 4, 6])
      for (let c2 = 0; c2 < 2 ** NP; c2++) {
        // os afundados: o giro não importa (conta uma vez)
        let pula = false;
        for (let k = 0; k < NP; k++) {
          const bit = (c2 >> k) & 1;
          if (w[k] && bit) pula = true;
          m[k] = bit ? 3 : 1;
        }
        if (pula) continue;
        nIdeal++;
        if (traca(m0, m, w).ok) {
          achou = nIdeal;
          break outer;
        }
      }
  let total = 0;
  for (const w of pesos) total += 4 * 2 ** (NP - w.filter(Boolean).length);
  const Tideal = achou * c;
  console.log(`     o testador ideal (não traça a luz): ${total.toLocaleString('pt-BR')} combinações retas; na ordem dele (menos afundados primeiro), a 1ª que abre é a ${achou.toLocaleString('pt-BR')}ª → T ideal ≈ ${(Tideal / 3600).toFixed(1)} h; T pensar ≈ ${SALA.custo.pensar} min (${(Tideal / pensar).toFixed(0)} vezes)`);
  confere(Tideal >= 5 * pensar, 'T ideal ≥ 5 × T pensar (F = 3)');
  // QUEM PENSOU PELA METADE
  // (a) achou as duas rotas e não pensou que o dado barra: monta a tentadora (o dado e o eco nos dois afundados, dois jeitos) e a certa (o dado ou o eco
  // em P5): no pior caso 4 tentativas, a certa por último; o custo da tentadora é maior (oito giros com dois espelhos seguros)
  const cTent = SALA.custo.tentadora;
  const pior = 2 * cTent + c + c;
  console.log(`     (a) quem acha as duas rotas e não pensa que o dado barra: até 4 tentativas (a tentadora dos dois jeitos, ~${cTent} s cada; a certa com o dado em P5, depois com o eco) ≈ ${(pior / 60).toFixed(0)} min no pior caso; ~${(pior / 2 / 60).toFixed(0)} min na média (o elo fraco: é o chute de quem já fez quase tudo)`);
  // (b) não descobriu que o peso segura o espelho: nenhum giro leva ao alvo (seção 4); preso, não chuta
  console.log('     (b) quem não descobre que o peso segura o espelho: o alvo não se alcança (seção 4); fica preso até entender');
  // (c) acha a rota mas erra a lei do espelho (aponta o espelho para o próximo pilar, como uma lanterna): cada espelho da rota fica 45° fora; o alvo
  // dele nunca abre; sobram 2^4 combinações de «/» e «\» nos quatro espelhos da rota (16 tentativas)
  console.log(`     (c) quem acha a rota mas não a lei do espelho: 2^4 = 16 combinações de «/» e «\\» nos quatro espelhos da rota → ~${((8 * c) / 60).toFixed(0)} min em média (a luz do começo ensina a lei)`);
  // (d) o andarilho cego (ações ao acaso): o estado do giro (8 × 4^8) e dos pesos (${pesos.length}) se espalha; cada ABRIR acerta com ~p1
  console.log(`     (d) o andarilho cego: cada ABRIR ao acaso acerta com ~p1 (1 em ${Math.round(1 / p1).toLocaleString('pt-BR')}); com um ABRIR a cada ~12 ações, ~${Math.round((12 / p1) / 1000).toLocaleString('pt-BR')} mil ações`);
}

console.log(ok ? '\nOK: «Sozinha» tem uma rota só; o dado barra e o eco não (sem isso, a tentadora); o console gira tudo o que está em pé, e o dado e o eco seguram dois espelhos; p1 e o testador ideal na régua.' : '\nFALHOU');
process.exit(ok ? 0 : 1);
