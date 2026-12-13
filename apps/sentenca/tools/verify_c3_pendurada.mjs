// Verifica «Pendurada» (capítulo 3, sala 11; a cabine; DESIGN.md §205; rooms/c3pendurada.ts; PUZZLES.md Sala 55).
// Uso: node tools/verify_c3_pendurada.mjs
// A SALA: uma cabine pendurada numa corrente sobre uma roda, rente à parede oeste da fenda, de -30 (o passadiço, a entrada) a -44 (o fundo, a
// saída); do outro lado da roda, o CESTO do contrapeso, num trilho a leste do poço, sobre o vazio. Os dois são uma BALANÇA: o mais pesado desce e
// o outro sobe (a cabine na altura y, o cesto na altura alto + y0 - y). O chão da cabine é uma GRADE: o jogador anda nela, o dado cai pelo vão
// (nada que o dado faça pesa na cabine; ela pesa sempre o PEQUENO preso embaixo dela, 1). O painel da cabine (ZERO, UM, DOIS, TRÊS) diz quantas
// pedras GRANDE o cesto leva (cada uma pesa 2, como o dado de Peso). O dado pode ir para dentro do CESTO quando ele passa perto da cabine (no meio
// do poço, onde os dois se cruzam). Na parede do poço, dois nichos: A (um banco) e B (uma placa); a grade de cada nicho só abre com a cabine PARADA
// na frente dele. No passadiço, a placa T. O portão do fundo pede T e B afundadas; «Tentar abrir» é o julgamento (senão, a recusa).
// A IDEIA (a que a s9 «Pela Metade» deixa, derrubada): lá, o eco que fica no ar segura o que SOBE até ele. Aqui, a cabine não leva o dado: o
// eco do lado dela não existe. O eco tem de ficar do OUTRO lado da roda: o dado no cesto, recolhido com o DE NOVO, deixa o eco no trilho do
// cesto; o cesto vazio que sobe para nele, e a cabine fica PENDURADA na altura ESPELHADA. Para a cabine ficar diante do nicho B, o eco fica
// onde o cesto está com a cabine em B.
// Este verificador LÊ a sala (o bloco SALA) e as medidas do motor, e prova:
//   1. as medidas: o alcance das placas e do cesto de dentro da cabine (a faixa do poço em que o dado entra no cesto), a janela de tempo do eco,
//      os nichos e a fresta;
//   2. a regra: a tabela da balança; nunca igual; a cabine só para entre o alto e o fundo pendurada num eco no trilho do cesto;
//   3. a sala como jogo (todos os estados): o portão só abre com o eco em B e o dado em T e a cabine descendo vazia com ZERO; a solução mais
//      curta; cada peça é necessária; ninguém fica preso;
//   4. a ideia: os hábitos (o eco do lado da cabine, como na s9; recolher para parar, como no Contrapeso; o número como andar; um peso só) não
//      chegam;
//   5. a sorte (L1; a sala se mede como de espaço, como Temos Visita: o julgamento lê só duas placas, a dificuldade é chegar ao estado);
//   6. o contrato do motor e a régua.
import { readdirSync, readFileSync } from 'node:fs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const src = (p) => readFileSync(new URL(`../src/scene/${p}`, import.meta.url), 'utf8');
const ROOM = src('rooms/c3pendurada.ts');
const SCENE = [src('scene.ts'), ...readdirSync(new URL('../src/scene/engine/', import.meta.url)).filter((f) => f.endsWith('.ts')).sort().map((f) => src(`engine/${f}`))].join('\n');
const num = (s, name) => {
  const m = s.match(new RegExp(`const ${name} = (-?[\\d.]+);`));
  if (!m) throw new Error(`não achei ${name}`);
  return +m[1];
};
const a0 = ROOM.indexOf('\nconst SALA = ') + 1;
const a1 = ROOM.indexOf('; // fim da SALA', a0);
const SALA = JSON.parse(ROOM.slice(a0 + 'const SALA = '.length, a1));
const ALTO = SALA.alto;
const CAB = SALA.cabine;
const CE = SALA.cesto;
const PAR = Object.fromEntries(SALA.paradas.map((p) => [p.id, p]));
const RANGE = num(SCENE, 'PLACE_RANGE');
const EYE = num(SCENE, 'EYE');
const R = num(SCENE, 'R');
const SOMA = ALTO + CE.y0; // a cabine em y, o cesto em SOMA - y (o pé dele)

// ══ 1. AS MEDIDAS ══
console.log('1. As medidas');
check([RANGE, EYE, R].every(Number.isFinite), `as medidas do motor: o alcance do posicionar ${RANGE} m, o olho ${EYE} m, o raio do dado ${R} m`);
check(CAB.grade > 2 * R, `o chão da cabine é uma grade de vãos de ${CAB.grade} m: o dado (${(2 * R).toFixed(2)} m) cai por eles; o jogador anda por cima`);
const cx0 = CAB.x0 + 0.3;
const cx1 = CAB.x1 - 0.3;
const cz0 = CAB.z0 + 0.3;
const cz1 = CAB.z1 - 0.3;
const reach = (px, pz, dy) => {
  const qx = Math.min(cx1, Math.max(cx0, px));
  const qz = Math.min(cz1, Math.max(cz0, pz));
  return Math.hypot(px - qx, pz - qz, EYE - dy);
};
const dB = reach(SALA.placaB.x, SALA.placaB.z, 0);
const dBw = Math.max(reach(SALA.placaB.x, SALA.placaB.z, SALA.tol), reach(SALA.placaB.x, SALA.placaB.z, -SALA.tol));
check(dBw < RANGE - 0.2, `a placa B se alcança de dentro da cabine parada no nicho B: ${dB.toFixed(2)} m (até ${dBw.toFixed(2)} m com a cabine ${SALA.tol} m fora do nível; o alcance é ${RANGE} m)`);
const dT = reach(SALA.placaT.x, SALA.placaT.z, 0);
check(dT < RANGE - 0.2, `a placa T se alcança de dentro da cabine no alto (${dT.toFixed(2)} m) e a pé, no passadiço`);
// O CESTO: de onde, no poço, o dado entra nele (posicionar: o olho de quem está encostado no guarda-corpo do leste, o ponto em que o dado pousa no
// cesto vazio, o alcance, e a linha de visada por cima do guarda-corpo ou por baixo do teto da cabine)
const cestoX = (CE.x0 + CE.x1) / 2;
const olhoX = cx0;
const alcanca = (y) => {
  const b = SOMA - y;
  const alvoY = b + CE.piso + R;
  const olhoY = y + EYE;
  const d = Math.hypot(cestoX - olhoX, alvoY - olhoY);
  if (d > RANGE - 0.15) return false;
  // a linha passa pela borda do guarda-corpo (x = CAB.x0) acima dele e abaixo do teto
  const t = (CAB.x0 - olhoX) / (cestoX - olhoX);
  const yy = olhoY + t * (alvoY - olhoY);
  return yy > y + CAB.trilho + 0.08 && yy < y + CAB.alta - 0.12;
};
let fLo = null;
let fHi = null;
for (let y = 0; y <= ALTO + 1e-9; y += 0.01) {
  const yy = +y.toFixed(2);
  if (alcanca(yy)) {
    if (fLo === null) fLo = yy;
    fHi = yy;
  }
}
check(fLo !== null && fHi - fLo > 1.5, `o dado entra no cesto (posicionado de dentro da cabine, por cima do guarda-corpo) só com a cabine entre ${fLo} e ${fHi} m, onde os dois se cruzam (no alto e no fundo, o cesto está na outra ponta do poço: longe)`);
const FAIXA = [fLo, fHi];
const PEND = (yCab) => +(SOMA - yCab).toFixed(2); // a altura do cesto com a cabine em yCab
check(PAR.B.y >= fLo && PAR.B.y <= fHi, `o nicho B (${PAR.B.y} m) fica dentro da faixa do cesto: a cabine passa por ele cruzando com o cesto (o cesto a ${PEND(PAR.B.y)} m)`);
const janela = (2 * SALA.tol) / CAB.v;
check(janela >= 1.2, `a janela de tempo do eco diante de um nicho: ±${SALA.tol} m a ${CAB.v} m/s = ${janela.toFixed(2)} s; a âncora é o nicho passando e o cesto ao lado; o eco fica à vista no trilho do cesto (errou a altura: vê-se)`);
const alturas = [ALTO, ...SALA.paradas.map((p) => p.y), 0].sort((a, b) => b - a);
const gapMin = Math.min(...alturas.slice(1).map((y, i) => alturas[i] - y));
check(gapMin > 2 * SALA.tol + 1, `as paradas a ${gapMin.toFixed(2)} m umas das outras, no mínimo (a grade de um nicho não abre com a cabine parada para outro)`);
const dF = Math.min(...alturas.map((y) => Math.abs(y - SALA.fresta.y)));
check(dF > 2 * SALA.tol, `a fresta da folha fica a ${dF.toFixed(2)} m da parada mais perto: só se pega a folha com a cabine pendurada ali (o mesmo eco, com o cesto a ${PEND(SALA.fresta.y)} m)`);

// ══ 2. A REGRA ══
console.log('\n2. A regra (a balança: a cabine de um lado, o cesto do outro)');
const BASE = CAB.base;
const DADO = SALA.pesos.dado;
const PEDRA = SALA.pesos.pedra;
const TECLAS = SALA.painel.teclas;
const NOME = ['ZERO', 'UM', 'DOIS', 'TRÊS', 'QUATRO', 'CINCO'];
let nuncaIgual = true;
const tab = [];
for (const n of TECLAS)
  for (const [cesto, nm] of [[n * PEDRA, 'o cesto só com as pedras'], [n * PEDRA + DADO, 'o dado no cesto']]) {
    if (cesto === BASE) nuncaIgual = false;
    tab.push(`${NOME[n]}, ${nm}: a cabine ${BASE > cesto ? 'desce' : 'sobe'}`);
  }
check(nuncaIgual, 'a cabine pesa sempre 1 (o PEQUENO; o dado não fica nela) e o cesto par: igual nunca dá');
note(tab.join(' · '));
const pend = [];
for (const n of TECLAS)
  for (const [c0, nm] of [[n * PEDRA, 'sem o dado'], [n * PEDRA + DADO, 'com o dado']]) if (c0 < BASE && c0 + DADO > BASE) pend.push(`${NOME[n]} ${nm}`);
check(pend.length === 1 && pend[0] === 'ZERO sem o dado', `a cabine fica PENDURADA só com: ${pend.join(', ')} no cesto, e o eco do Peso no trilho dele (o cesto subindo para nele; descendo, passa)`);

// ══ 3. O JOGO ══
// As alturas da cabine: de meio em meio metro, mais os nichos, a fresta e as bordas da faixa do cesto.
const YS = [...new Set([...Array.from({ length: Math.round(ALTO / 0.5) + 1 }, (_, i) => +(i * 0.5).toFixed(2)), ...SALA.paradas.map((p) => p.y), SALA.fresta.y, fLo, fHi])].sort((a, b) => a - b);
const iTopo = YS.length - 1;
const naFaixa = (i) => YS[i] >= FAIXA[0] - 1e-9 && YS[i] <= FAIXA[1] + 1e-9;
const emB = (i) => Math.abs(YS[i] - PAR.B.y) <= SALA.tol;
// estado: i (a altura da cabine), K, d (o dado: 'h' na mão | 'k' no cesto | 'pT' | 'pB'), e (o eco: null | 'k:<i>' no trilho do cesto, feito com a
// cabine na altura i | 'pT' | 'pB'), m (+1 a cabine sobe, -1 desce, 0 parada)
const L0 = (s) => s.K * PEDRA + (s.d === 'k' ? DADO : 0);
const ecoI = (s) => (s.e && s.e.startsWith('k:') ? +s.e.slice(2) : null);
const dir = (s) => {
  const at = ecoI(s) === s.i;
  const c0 = L0(s);
  if (at && c0 < BASE && c0 + DADO > BASE) return 0;
  const cesto = c0 + (at ? DADO : 0);
  const d = BASE > cesto ? -1 : 1;
  if (d === -1 && s.i === 0) return 0;
  if (d === 1 && s.i === iTopo) return 0;
  return d;
};
const key = (s) => `${s.i}|${s.K}|${s.d}|${s.e}|${s.m}`;
const INICIO = { i: iTopo, K: SALA.painel.k0, d: 'h', e: null, m: 0 };
const pesa = (s, w) => s.d === w || s.e === w;
const TEMPO = { tecla: 4, poe: 2.5, recolhe: 1.5, eco: 2, porta: 6, recusa: 8 };
const acoes = (s, opt = {}) => {
  const out = [];
  const add = (nome, t, ns) => {
    const n = { ...s, ...ns };
    n.m = dir(n);
    out.push([nome, n, t, {}]);
  };
  const parada = s.m === 0;
  if (s.m !== 0) {
    const n = { ...s, i: s.i + s.m };
    n.m = dir(n);
    out.push(['segue', n, Math.abs(YS[n.i] - YS[s.i]) / CAB.v, {}]);
  }
  if (parada && !opt.semPainel) for (const n of TECLAS) if (n !== s.K && !(opt.semTecla ?? []).includes(n)) add(`tecla ${NOME[n]}`, TEMPO.tecla, { K: n });
  if (s.d === 'h') {
    if (naFaixa(s.i) && !opt.semCesto) add('dado no cesto', TEMPO.poe, { d: 'k' });
    if (parada && s.i === iTopo) add('dado na placa T', TEMPO.poe, { d: 'pT' });
    if (parada && emB(s.i)) add('dado na placa B', TEMPO.poe, { d: 'pB' });
    // (o dado no chão da cabine cai pela grade e volta: o hábito da s9 entra aqui só como tempo perdido)
    if (!opt.semInuteis) add('dado no chão da cabine (cai pela grade)', TEMPO.poe + 2, {});
  } else {
    add('recolher', TEMPO.recolhe, { d: 'h' });
    if (!opt.semEco) add('recolher com o DE NOVO (eco)', TEMPO.eco, { d: 'h', e: s.d === 'k' ? `k:${s.i}` : s.d });
  }
  if (parada && s.i === 0 && !opt.semPorta) {
    const ok = SALA.portao.placas.every((p) => pesa(s, `p${p}`));
    out.push(['tentar abrir o portão', ok ? { ...s } : { ...INICIO }, TEMPO.porta + (ok ? 0 : TEMPO.recusa), { julga: true, ok }]);
  }
  return out;
};
const bfs = (opt = {}) => {
  const st = { ...INICIO, K: opt.k0 ?? INICIO.K };
  st.m = dir(st);
  const prev = new Map([[key(st), null]]);
  const q = [st];
  let fim = null;
  while (q.length && !fim) {
    const s = q.shift();
    for (const [nome, n, , ex] of acoes(s, opt)) {
      if (ex.julga && ex.ok) {
        fim = { s, nome };
        break;
      }
      const k = key(n);
      if (!prev.has(k)) {
        prev.set(k, [s, nome]);
        q.push(n);
      }
    }
  }
  if (!fim) return { plano: null, estados: prev.size };
  const plano = [fim.nome];
  let s = fim.s;
  for (let p = prev.get(key(s)); p; p = prev.get(key(s))) {
    plano.push(p[1]);
    s = p[0];
  }
  return { plano: plano.reverse(), estados: prev.size };
};
const todos = (opt = {}) => {
  const seen = new Map([[key(INICIO), { ...INICIO }]]);
  const q = [{ ...INICIO }];
  while (q.length) {
    const s = q.shift();
    for (const [, n, , ex] of acoes(s, opt)) {
      if (ex.julga) continue;
      const k = key(n);
      if (!seen.has(k)) {
        seen.set(k, n);
        q.push(n);
      }
    }
  }
  return [...seen.values()];
};

console.log('\n3. A sala como jogo');
const T0 = todos();
check(T0.length > 1000, `${T0.length} estados alcançáveis (a altura da cabine × o painel × onde está o dado × onde está o eco × andando)`);
const aceitos = T0.filter((s) => s.m === 0 && s.i === 0 && SALA.portao.placas.every((p) => pesa(s, `p${p}`)));
const configs = [...new Set(aceitos.map((s) => `dado ${s.d}, eco ${s.e}, painel ${NOME[s.K]}`))];
check(configs.length === 1 && configs[0] === 'dado pT, eco pB, painel ZERO', `o portão aceita UM estado só: ${configs.join(' | ')} (o eco segura B, o dado segura T, e a cabine desce vazia com ZERO no cesto)`);
const sol = bfs();
const passos = sol.plano ? sol.plano.filter((a) => a !== 'segue') : [];
check(!!sol.plano, `a solução mais curta (${passos.length} ações, além de esperar a cabine):`);
if (sol.plano) {
  const out = [];
  let s = { ...INICIO };
  for (const a of sol.plano) {
    const [, n] = acoes(s).find(([nm]) => nm === a);
    if (a !== 'segue') out.push(`${a} (a cabine a ${YS[s.i]} m)`);
    s = n;
  }
  note(out.map((x, i) => `${i + 1}. ${x}`).join(' · '));
}
const hangB = T0.filter((s) => s.m === 0 && emB(s.i));
check(hangB.length > 0 && hangB.every((s) => ecoI(s) === s.i), `a cabine só fica parada no nicho B pendurada num eco no trilho do cesto, feito com o cesto na altura espelhada (~${PEND(PAR.B.y)} m) (${hangB.length} estados)`);
check(!T0.some((s) => s.d === 'pB' && s.e === 'pT'), 'o contrário (o dado em B e o eco em T) não se alcança: para pôr o dado em B, a cabine tem de estar pendurada em B, e quem a pendura é o eco');
check(!bfs({ semEco: true }).plano, 'sem o eco não há saída (a cabine só para no alto e no fundo; a grade do nicho B nunca abre)');
check(!bfs({ semCesto: true }).plano, 'sem pôr o dado no cesto não há saída (o eco tem de nascer no trilho do cesto: do lado da cabine, o dado não fica)');
check(!bfs({ semTecla: [0], k0: 2 }).plano, 'sem o ZERO não há saída (com pedra no cesto a cabine só sobe; é o cesto vazio que deixa a cabine descer, e o cesto vazio que sobe e para no eco)');
{
  const idx = new Map(T0.map((s, i) => [key(s), i]));
  const rev = T0.map(() => []);
  T0.forEach((s, i) => {
    for (const [, n, , ex] of acoes(s)) if (!ex.julga) rev[idx.get(key(n))].push(i);
  });
  const ok = new Set(T0.map((s, i) => (s.i === iTopo && s.m === 0 && s.d === 'h' ? i : -1)).filter((i) => i >= 0));
  const q = [...ok];
  while (q.length) {
    const j = q.shift();
    for (const i of rev[j])
      if (!ok.has(i)) {
        ok.add(i);
        q.push(i);
      }
  }
  check(ok.size === T0.length, `ninguém fica preso: de todos os ${T0.length} estados se volta ao alto com o dado na mão (UM a TRÊS no cesto sobem a cabine)`);
}

// ══ 4. A IDEIA: os hábitos ══
console.log('\n4. A ideia: os hábitos não chegam');
check(CAB.grade > 2 * R && /GRADE/.test(ROOM), 'o hábito da s9 (o eco no ar onde a coisa vai subir; aqui, no caminho da cabine): o dado posto no chão da cabine cai pela grade até o fundo do poço; do lado da cabine não nasce eco que pese');
{
  const iB = YS.indexOf(PAR.B.y);
  const s = { ...INICIO, i: iB, K: 0, d: 'k', e: null };
  const t = { ...s, d: 'h' };
  check(dir(s) === 1 && dir(t) === -1, 'recolher o dado do cesto com a cabine andando (o que parava o elevador no Contrapeso) só inverte a cabine: com o dado no cesto ela sobe, sem ele desce');
  check(dir({ ...INICIO, i: iB, K: 1, d: 'h', e: `k:${iB}` }) === 1, 'o eco no trilho do cesto com UM (ou mais) no cesto não pendura: a cabine sobe até o alto');
  check(dir({ ...INICIO, K: 1 }) === 0 && dir({ ...INICIO, K: 0 }) === -1, 'o número como andar (UM = a 1ª parada): com UM, DOIS ou TRÊS a cabine vazia fica no alto; com ZERO, desce até o fundo: o número é o que o cesto leva');
  // o eco feito com a cabine passando pelo nicho, mas com o dado no cesto descendo do outro lado da conta: pendura em outra altura (o espelho)
  const iA = YS.indexOf(PAR.A.y);
  check(ecoI({ e: `k:${iA}` }) === iA, `o espelho: o eco feito com a cabine a ${PAR.A.y} m (o cesto a ${PEND(PAR.A.y)} m) pendura a cabine no nicho A, não no B: cada altura do cesto é uma altura da cabine`);
  const umPeso = T0.filter((s) => s.m === 0 && s.i === 0 && pesa(s, 'pB') !== pesa(s, 'pT'));
  check(umPeso.length > 0, `um peso só (${umPeso.length} estados no fundo com uma placa só): o portão recusa. As duas correntes chegam ao portão, à vista`);
}

// ══ 5. A SORTE ══
console.log('\n5. A sorte (L1)');
const N1 = sol.plano.length;
const p1De = (N) => {
  let dist = new Map([[key(INICIO), [{ ...INICIO }, 1]]]);
  let ok = 0;
  for (let i = 0; i < N; i++) {
    const nd = new Map();
    for (const [, [s, p]] of dist) {
      const as = acoes(s);
      for (const [, n, , ex] of as) {
        const q = p / as.length;
        if (ex.julga) {
          if (ex.ok) ok += q;
          continue;
        }
        const k = key(n);
        const cur = nd.get(k);
        nd.set(k, [n, (cur ? cur[1] : 0) + q]);
      }
    }
    dist = nd;
  }
  return ok;
};
const p1 = p1De(N1);
const p1b = p1De(N1 + 6);
check(p1 < 1 / 1000, `o plano ao acaso do tamanho da solução (${N1} decisões, contando cada meio metro de espera) abre 1 vez em ${p1 > 0 ? Math.round(1 / p1).toLocaleString('pt-BR') : '∞'}; com 6 a mais, 1 em ${p1b > 0 ? Math.round(1 / p1b).toLocaleString('pt-BR') : '∞'}`);
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const anda = (cap = 4e5) => {
  let s = { ...INICIO };
  let t = 0;
  for (let i = 0; i < cap; i++) {
    const as = acoes(s);
    const [, n, dt, ex] = as[Math.floor(rnd() * as.length)];
    t += dt;
    if (ex.julga && ex.ok) return [t, true];
    s = n;
  }
  return [t, false];
};
const TPENSAR = 25 * 60;
{
  let soma = 0;
  let nOk = 0;
  const NA = 30;
  for (let i = 0; i < NA; i++) {
    const [t, ok] = anda();
    soma += t;
    if (ok) nOk++;
  }
  const tAnd = soma / NA;
  check(tAnd > 5 * TPENSAR, `o andarilho cego: em média ${(tAnd / 3600).toFixed(0)} h (${(tAnd / TPENSAR).toFixed(0)} vezes o pensar, ~25 min)${nOk < NA ? `; ${NA - nOk} de ${NA} nem acharam em 400 mil ações (conta o tempo gasto: um limite por baixo)` : ''}`);
}
{
  const ts = [];
  for (const s of T0) for (const [, , dt] of acoes(s)) ts.push(dt);
  const med = ts.reduce((a, b) => a + b, 0) / ts.length;
  const st = { ...INICIO };
  const vis = new Set([key(st)]);
  const q = [st];
  let n = 0;
  let achou = false;
  while (q.length && !achou) {
    const s = q.shift();
    n++;
    for (const [, nn, , ex] of acoes(s)) {
      if (ex.julga && ex.ok) achou = true;
      const k = key(nn);
      if (!ex.julga && !vis.has(k)) {
        vis.add(k);
        q.push(nn);
      }
    }
  }
  const tExp = n * 2 * med;
  check(tExp > 5 * TPENSAR, `o explorador que vê tudo (até o que quem não lê não vê) visita ${n} estados antes da saída: ~${(tExp / 3600).toFixed(1)} h (${(tExp / TPENSAR).toFixed(1)} vezes o pensar); e ele já sabe que pôr o dado no cesto, no meio do poço, é uma ação, que é metade da descoberta`);
}
note('quem pensou pela metade: sem o cesto, nenhum caminho (a descoberta inteira); com o cesto e sem o espelho (o eco feito com a cabine em outra altura), a cabine pendura em outro lugar e se vê onde (o eco fica à vista; refazer custa uma descida); com os dois e sem o ZERO no fim, quatro números (o elo fraco, ~2 min); a ordem (B antes de T) se deduz');

// ══ 6. O MOTOR E A RÉGUA ══
console.log('\n6. O contrato do motor e a régua');
check(/recomecar\(\)/.test(ROOM) && /\n\s+estado,/.test(ROOM), 'a sala tem `recomecar()` e `estado()` (o reset da L3)');
check(/ctx\.recusa\(\{[^}]*entrada: true/.test(ROOM), 'o portão errado é a recusa com volta à entrada (a cabine volta ao alto; quem estava no fundo volta ao passadiço)');
check(/eco: true/.test(ROOM), 'a sala ecoa (`eco: true`)');
note('na régua (docs/DIFICULDADE.md): I 3 (a cabine não leva o dado: o eco pendura do OUTRO lado da roda, na altura espelhada; derruba o que a s9 ensinou) · O 2 (o painel não conta andares, conta pedras; nada diz que o cesto é a outra metade) · M 2 (o eco e o dado mudam a balança; o dado e o eco nas duas placas obrigam a cabine a descer vazia) · Inf 2 (as correntes das placas ao portão; a placa B atrás da grade que só abre com a cabine parada; o cesto só ao alcance no meio do poço) · F 3 → nota 12 → faixa 3 (T pensar ~25 min)');

console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
