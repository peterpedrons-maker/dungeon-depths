// Verifica «VISTA CANSADA» (capítulo 6, s9; docs/cap6/puzzles.md §10), com a regra do jogo (src/scene/sombraRegra.js) e o bloco SALA de rooms/c6vistacansada.ts: percorre
// TODOS os arranjos (biombos, lâminas, fogos, o frio) e todos os lugares de onde se abre a porta; a resposta é uma só, as meias-ideias não chegam, ninguém fica preso,
// e quanto custa testar. E a constelação C12.
// Uso: node tools/verify_c6_vistacansada.mjs [--curto] (sem a lista)
import { readFileSync } from 'node:fs';
import { confere } from './c6_lingua.mjs';
import { chega as anda } from './entao_modelo.mjs';
import { lerSala6, min, planta6 } from './nao_modelo.mjs';
import { dita, escuro, fechaC12, simbolos, tapa, tapaCorpo } from '../src/scene/sombraRegra.js';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const S = lerSala6('c6vistacansada');
const codigo = readFileSync(new URL('../src/scene/rooms/c6vistacansada.ts', import.meta.url), 'utf8').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
const { X0, X1, Z0, Z1 } = S.caixa;
const FX = { x: X0 + 0.07, letra: S.faixa.letra, palavras: S.faixa.palavras };
const PAT = S.patamar.rect;
const DEG = S.patamar.degraus;
const dp = (DEG.xLow - PAT[2]) / DEG.n;
const degraus = Array.from({ length: DEG.n }, (_, k) => ({ r: [PAT[2] + k * dp, PAT[1], PAT[2] + (k + 1) * dp, PAT[3]], y: S.patamar.y - ((k + 1) * S.patamar.y) / (DEG.n + 1) }));
const FIXAS = [PAT, ...degraus.filter((d) => d.y >= 1.45).map((d) => d.r)];
const LAM = S.laminas.map((l) => (l.eixo === 'x' ? [l.c - 0.07, l.de, l.c + 0.07, l.ate] : [l.de, l.c - 0.07, l.ate, l.c + 0.07]));
const nf = S.fogos.length;
const frio = S.fogos.findIndex((f) => !f.aceso);

console.log('── a sala ──');
{
  const j = planta6('Vista Cansada');
  check(!!j && j.x === S.mundo.origem[0] && j.z === S.mundo.origem[1] && j.y === S.planta.nivel && j.saida.join() === `L,${S.mundo.saida.z}` && j.entrada.join() === `B,${S.mundo.entrada.x}`, 'a origem, a entrada e a saída são as da planta');
}

// ══ OS LUGARES ══ de onde a argola se alcança (o alcance dela, a pé, sem entrar na parede)
const LUG = [];
for (let x = X0 + 0.32; x <= X0 + S.argola.r; x += 0.12) for (let z = S.mundo.saida.z - S.argola.r; z <= S.mundo.saida.z + S.argola.r; z += 0.12) if (Math.hypot(x - X0, z - S.mundo.saida.z) <= S.argola.r) LUG.push([x, z]);

// ══ AS MÁSCARAS ══ cada ponto de cada símbolo é um bit; para cada fogo, o que cada coisa tapa (a mesma conta de sombraRegra.js; conferida contra ela mais abaixo)
const SIM = simbolos(FX);
const NS = 7;
const PTS = SIM.flatMap(({ z }) => Array.from({ length: NS }, (_, i) => z + FX.letra * (i / (NS - 1) - 0.5) * 0.94));
const bits = (f) => PTS.reduce((m, z, i) => (f(z) ? m | (1n << BigInt(i)) : m), 0n);
const TUDO = (1n << BigInt(PTS.length)) - 1n;
const W = SIM.map((_, i) => ((1n << BigInt(NS)) - 1n) << BigInt(i * NS));
const mR = (r) => S.fogos.map((f) => bits((z) => tapa(r, f.p[0], f.p[1], FX.x, z)));
const uniao = (l) => l.reduce((a, m) => a.map((v, i) => v | m[i]), S.fogos.map(() => 0n));
const mFix = uniao(FIXAS.map(mR));
const mLam = LAM.map(mR);
const mB = S.biombos.map((b) => b.paradas.map(mR));
const mE = LUG.map((q) => S.fogos.map((f) => bits((z) => tapaCorpo(q, f.p[0], f.p[1], FX.x, z))));
const diz = (claro) => {
  const ss = SIM.filter((_, i) => !(claro & W[i])).map((q) => q.s);
  const i = ss.indexOf('atravessar');
  if (i >= 0 && ss[i + 1] === 'sempre') ss.splice(i, 2, 'nunca');
  return ss.join(' ');
};
const PEDE = 'sempre abrir porta conf';
const INTEIRA = S.faixa.palavras.map((p) => p.w).join(' ');
// todos os arranjos: os biombos, o frio, e até duas riscadas (o dado e o eco) entre os fogos acesos e as lâminas
const cfg = [];
{
  const idx = S.biombos.reduce((a, b) => a.flatMap((v) => b.paradas.map((_, i) => [...v, i])), [[]]);
  for (const b of idx)
    for (const c of [false, true]) {
      const alvo = [...LAM.map((_, i) => `l${i}`), ...S.fogos.map((_, i) => `f${i}`).filter((_, i) => c || i !== frio)];
      const rs = [[], ...alvo.map((a) => [a]), ...alvo.flatMap((a, i) => alvo.slice(i + 1).map((q) => [a, q]))];
      for (const r of rs) cfg.push({ b, c, r });
    }
}
const luzDe = ({ b, c, r }) => {
  const t = uniao([mFix, ...mLam.filter((_, i) => !r.includes(`l${i}`)), ...b.map((k, i) => mB[i][k])]);
  return S.fogos.map((_, i) => ((i === frio && !c) || r.includes(`f${i}`) ? 0n : TUDO & ~t[i]));
};
const res = cfg.map((k) => {
  const a = luzDe(k);
  const sem = a.reduce((u, m) => u | m, 0n);
  return { k, a, sem, d: diz(sem) };
});
const nome = ({ b, c, r }) => `biombos ${b.map((v) => v + 1).join('-')}${c ? ', o frio aceso' : ''}${r.length ? `, riscados ${r.map((q) => (q[0] === 'l' ? S.laminas[+q[1]].id : S.fogos[+q[1]].id)).join(' + ')}` : ''}`;
console.log(`· ${cfg.length} arranjos × ${LUG.length} lugares diante da porta`);
{
  // a conta do verificador é a do jogo?
  let mal = 0;
  for (let n = 0; n < 1500; n++) {
    const q = res[(n * 7919) % res.length];
    const p = n % 3 ? LUG[(n * 31) % LUG.length] : null;
    const L = { fogos: S.fogos.filter((_, i) => !((i === frio && !q.k.c) || q.k.r.includes(`f${i}`))).map((f) => f.p), caixas: [...FIXAS, ...LAM.filter((_, i) => !q.k.r.includes(`l${i}`)), ...q.k.b.map((v, i) => S.biombos[i].paradas[v])], corpo: p };
    const u = p ? q.a.reduce((m, v, i) => m | (v & ~mE[LUG.indexOf(p)][i]), 0n) : q.sem;
    if (dita(FX, L).join(' ') !== diz(u)) mal++;
  }
  check(mal === 0, 'a conta rápida daqui diz o mesmo que a regra do jogo em 1.500 arranjos sorteados');
}
const comLugar = res.map((q) => LUG.map((_, j) => diz(q.a.reduce((m, v, i) => m | (v & ~mE[j][i]), 0n))));
const abre = res.map((q, n) => ({ q, n, de: comLugar[n].filter((d) => d === PEDE).length })).filter((x) => x.de);

// ══ A LUZ NA PAREDE, EXATA ══ (os sete pontos por símbolo da regra não veem um fio estreito: em 25/12 passavam 9 cm de luz por cima da constelação.) O que cada caixa tapa,
// de um fogo, é um pedaço seguido da parede; o que sobra é luz. `gasta` = quanto se tira a cada ponta de cada sombra (a prova com folga)
const JUNTAS = [Math.min(...FIXAS.map((r) => r[0])), PAT[1], Math.max(...FIXAS.map((r) => r[2])), PAT[3]]; // (o patamar e os degraus altos são um corpo só, como na placa de vídeo)
const sombraNa = (r, [fx, fz], wx) => {
  const D = Math.abs(wx - fx);
  const [a, b] = [r[0], r[2]].map((x) => (x - fx) * Math.sign(wx - fx)).sort((p, q) => p - q);
  if (b <= 1e-6 || a >= D) return null;
  const zs = [Math.max(a, 1e-6), Math.min(b, D)].flatMap((d) => [r[1], r[3]].map((z) => fz + ((z - fz) * D) / d));
  return [Math.min(...zs), Math.max(...zs)];
};
const luzNa = (k, wx, A, B, gasta = 0) => {
  const caixas = [JUNTAS, ...LAM.filter((_, i) => !k.r.includes(`l${i}`)), ...k.b.map((v, i) => S.biombos[i].paradas[v])];
  const luz = [];
  S.fogos.forEach((f, i) => {
    if ((i === frio && !k.c) || k.r.includes(`f${i}`)) return;
    let z = A;
    for (const [a, b] of caixas.map((r) => sombraNa(r, f.p, wx)).filter(Boolean).map(([a, b]) => [a + gasta, b - gasta]).filter(([a, b]) => b > a).sort((p, q) => p[0] - q[0])) {
      if (a > z) luz.push([z, Math.min(a, B)]);
      z = Math.max(z, b);
      if (z >= B) break;
    }
    if (z < B) luz.push([z, B]);
  });
  const u = [];
  for (const q of luz.filter(([a, b]) => b > a).sort((p, q) => p[0] - q[0])) {
    const l = u.at(-1);
    if (l && q[0] <= l[1]) l[1] = Math.max(l[1], q[1]);
    else u.push([...q]);
  }
  return u;
};
// o fio mais fino que se vê: um ponto da imagem (câmara de 66 graus, 360 linhas no modo fino) a 1,5 m, que é de onde um grupo ainda cabe inteiro no quadro
const FIO = (2 * 1.5 * Math.tan((33 * Math.PI) / 180)) / 360;
const GRAO = 0.03; // (e o grão em que a pedra arredonda a sombra: sombraLuz.ts)
console.log(`· o fio de luz mais fino que se vê: ${(FIO * 1000).toFixed(0)} mm; aqui não se aceita nenhum, nem com cada sombra ${GRAO * 100} cm mais curta em cada ponta`);

console.log('── a resposta ──');
{
  if (!process.argv.includes('--curto')) for (const x of abre) console.log(`  · ${nome(x.q.k)}: de ${x.de} dos ${LUG.length} lugares`);
  check(abre.length === 1, `um arranjo só abre a porta (${abre.length})`);
  const x = abre[0];
  check(!!x && x.de === LUG.length, `e abre-a de qualquer lugar de onde a argola se alcança (${x?.de} de ${LUG.length}): a execução não falha a ideia`);
  const outras = new Set(comLugar.flat());
  const semSul = [...outras].filter((d) => d === 'abrir porta conf');
  check(!semSul.length, 'nunca se chega a «ABRIR PORTA CONFIRMADO», que pareceria certo e seria recusado');
  const quase = [...outras].filter((d) => d.endsWith('sempre abrir porta conf') && d !== PEDE);
  check(!quase.length, `nem a «SEMPRE ABRIR PORTA CONFIRMADO» com outra palavra antes${quase.length ? ` (${quase})` : ''}`);
  const com = res.filter((q) => q.d.endsWith('nunca abrir porta conf')).length;
  console.log(`· a frase como foi escrita, inteira no escuro: ${res.filter((q) => q.d === INTEIRA).length} arranjos; terminando em «NUNCA ABRIR PORTA CONFIRMADO»: ${com}`);
  check(com > 0, 'quem só procura o escuro chega a NUNCA ABRIR PORTA CONFIRMADO, e a Casa recusa');
}
const SOL = abre[0]?.q;
{
  // a frase, sem fio nenhum: em nenhum arranjo a regra diz «escuro» de um símbolo que tenha luz em cima
  const m = FX.letra / 2;
  let fio = 0;
  for (const q of res) SIM.forEach(({ z }, i) => { if (!(q.sem & W[i]) && luzNa(q.k, FX.x, z - m, z + m).length) fio++; });
  check(fio === 0, `em nenhum dos ${res.length} arranjos sobra um fio de luz em cima de um símbolo que a regra dá por escuro (${fio})`);
  const ditos = SIM.filter((_, i) => SOL && !(SOL.sem & W[i]));
  check(!!SOL && ditos.length === 4 && ditos.every(({ z }) => !luzNa(SOL.k, FX.x, z - m, z + m, GRAO).length), 'com a resposta, as quatro palavras estão inteiras no escuro, com folga');
}
console.log('── cada peça é necessária ──');
if (SOL) {
  const ini = S.biombos.map((b) => b.comeca);
  const sem = (rot, f) => check(!abre.some((x) => f(x.q.k)), `${rot}: nenhum arranjo abre`);
  sem('sem riscar nada', (k) => !k.r.length);
  sem('com uma riscada só', (k) => k.r.length < 2);
  sem('só apagando fogos («apagar para ler»)', (k) => k.r.every((q) => q[0] === 'f'));
  sem('sem mexer nos biombos', (k) => k.b.join() === ini.join());
  check(SOL.k.b.every((v, i) => v !== ini[i]), 'os três biombos saem do lugar');
  const viz = S.biombos.map((b, i) => b.paradas.map((_, v) => v).filter((v) => v !== SOL.k.b[i]).every((v) => !abre.some((x) => x.q.k.b.every((w, j) => w === (j === i ? v : SOL.k.b[j])))));
  check(viz.every(Boolean), 'e nenhum pode estar noutra parada');
  const trocado = res.find((q) => q.k.b.join() === SOL.k.b.join() && q.k.r.join() === SOL.k.r.join() && q.k.c !== SOL.k.c);
  check(SOL.k.c && trocado.d === 'nunca abrir porta conf', `com o frio apagado e o resto certo, a parede diz «${trocado.d}»: para calar o NÃO, acende-se`);
}
console.log('── tudo se lê ──');
{
  const ini = res.find((q) => q.k.b.every((v, i) => v === S.biombos[i].comeca) && !q.k.r.length && !q.k.c);
  check(ini.sem === TUDO, 'no começo, a parede está toda à luz: não se vê palavra nenhuma');
  const poss = new Set(res.filter((q) => !q.k.c).flatMap((q) => SIM.map((s, i) => (q.sem & W[i] ? -1 : i))));
  check(SIM.every((_, i) => poss.has(i)), 'cada símbolo da frase pode ser lido inteiro em algum arranjo, com o frio apagado');
  // a descoberta: o corpo dele, andando pela sala como ela começa
  let v = new Set();
  for (let x = X0 + 0.4; x < X1; x += 0.2) for (let z = Z0 + 0.4; z < Z1; z += 0.2) {
    const L = { fogos: S.fogos.filter((f) => f.aceso).map((f) => f.p), caixas: [...FIXAS, ...LAM, ...S.biombos.map((b) => b.paradas[b.comeca])], corpo: [x, z] };
    SIM.forEach((s, i) => { if (!v.has(i) && escuro(L, FX.x, s.z, FX.letra) > 0.4) v.add(i); });
  }
  console.log(`· no começo, só com a sombra do próprio corpo, aparece mais de 40 % de ${v.size} dos ${SIM.length} símbolos (a descoberta)`);
  check(v.size >= 2, 'e é andando que se descobre');
}
console.log('── a sorte e a força bruta ──');
{
  const T = S.custo;
  const p = abre.length / res.length;
  check(p <= 1 / 1000, `um arranjo ao acaso abre a porta 1 vez em ${Math.round(1 / p).toLocaleString('pt-BR')}`);
  // o testador: experimenta tudo, na ordem que menos custa (uma mudança e uma tentativa por arranjo); a Casa ainda volta tudo ao começo a cada recusa
  const mexe = (k) => k.b.reduce((t, v, i) => t + Math.abs(v - S.biombos[i].comeca), 0) * T.empurrar + k.r.length * T.riscar + (k.c ? T.acender : 0) + T.tentar;
  const custo = res.map((q) => mexe(q.k)).sort((a, b) => a - b).reduce((a, b) => a + b, 0) / 2;
  check(custo >= 5 * T.pensar, `à força: ~${Math.round(res.length / 2)} tentativas, ${min(custo)}, contra ~${min(T.pensar)} de pensar (${Math.round(custo / T.pensar)} vezes; os tempos são estimativas)`);
  // quem só tenta quando ABRIR, PORTA e CONFIRMADO se leem (já entendeu a metade)
  const meia = res.filter((q) => q.d.endsWith('abrir porta conf'));
  const cm = meia.map((q) => mexe(q.k)).reduce((a, b) => a + b, 0) / 2;
  console.log(`· quem só tenta com ABRIR PORTA CONFIRMADO à vista ainda tem ${meia.length} arranjos (${min(cm)} em média), e para os achar tem de fazer a conta da sombra`);
  // o guloso: escolhe sempre a mudança que mais aproxima da resposta (símbolos certos)
  const quer = SIM.map((s, i) => (i <= SIM.findIndex((q) => q.s === 'atravessar') ? 1 : 0));
  const erro = (u) => SIM.reduce((t, _, i) => t + (((u & W[i]) !== 0n) === (quer[i] === 1) ? 0 : 1), 0);
  const mapa = new Map(res.map((q) => [JSON.stringify(q.k), q]));
  const viz = (k) => [...S.biombos.flatMap((b, i) => [k.b[i] - 1, k.b[i] + 1].filter((v) => v >= 0 && v < b.paradas.length).map((v) => ({ ...k, b: k.b.map((w, j) => (j === i ? v : w)) }))), ...res.filter((q) => q.k.c === k.c && q.k.b.join() === k.b.join() && Math.abs(q.k.r.length - k.r.length) <= 1 && q.k.r.filter((r) => !k.r.includes(r)).length <= 1).map((q) => q.k), ...(k.c ? [] : [{ ...k, c: true }])];
  let chega = 0;
  const ini = res.filter((q) => !q.k.c && !q.k.r.length);
  for (const q0 of ini) {
    let q = q0;
    for (;;) {
      const m = viz(q.k).map((k) => mapa.get(JSON.stringify(k))).filter(Boolean).sort((a, b) => erro(a.sem) - erro(b.sem))[0];
      if (!m || erro(m.sem) >= erro(q.sem)) break;
      q = m;
    }
    if (q === SOL) chega++;
  }
  const doComeco = (() => {
    let q = ini.find((x) => x.k.b.every((v, i) => v === S.biombos[i].comeca));
    for (;;) {
      const m = viz(q.k).map((k) => mapa.get(JSON.stringify(k))).filter(Boolean).sort((a, b) => erro(a.sem) - erro(b.sem))[0];
      if (!m || erro(m.sem) >= erro(q.sem)) return q;
      q = m;
    }
  })();
  check(doComeco !== SOL, `quem já sabe o que quer e segue o que melhora para antes (${SIM.length - erro(doComeco.sem)} de ${SIM.length} símbolos certos); partindo de outros arranjos de biombos, chega ${chega} de ${ini.length} vezes`);
}
console.log('── nunca preso ──');
{
  const bras = S.fogos.map((f) => [f.p[0] - 0.32, f.p[1] - 0.32, f.p[0] + 0.32, f.p[1] + 0.32]);
  const chao = [PAT, ...degraus.map((d) => d.r)];
  const nicho = [S.c12.nicho[0] - 0.5, Z1 - 0.45, S.c12.nicho[0] + 0.5, Z1];
  const de = [DEG.xLow + 0.5, (PAT[1] + PAT[3]) / 2];
  let mal = [];
  const vistos = new Set();
  for (const { k } of res) {
    if (vistos.has(k.b.join())) continue;
    vistos.add(k.b.join());
    const bs = k.b.map((v, i) => S.biombos[i].paradas[v]);
    const vai = anda(S.caixa, [...chao, ...bras, ...LAM, nicho, ...bs], de);
    const cantos = bs.every((r) => { const v = r[2] - r[0] < r[3] - r[1]; const [cx, cz] = [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2]; const l = v ? [[cx - 0.75, cz], [cx + 0.75, cz]] : [[cx, cz - 0.75], [cx, cz + 0.75]]; return l.some((q) => vai(q, 0.35)); });
    if (!vai([X0 + 0.8, S.mundo.saida.z]) || !vai([S.c12.lousa.x, Z1 - 1]) || !cantos || !S.fogos.every((f) => [[0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9]].some(([a, b]) => vai([f.p[0] + a, f.p[1] + b], 0.35)))) mal.push(k.b.join('-'));
  }
  check(!mal.length, `em todos os ${vistos.size} arranjos dos biombos, com as lâminas de pé, vai-se à porta, a cada braseiro, a cada biombo e à lousa${mal.length ? ` (não: ${mal.slice(0, 6).join(' ')})` : ''}`);
  let perto = 9;
  const cxs = [...S.fogos.map((f) => ({ g: f.id, r: [f.p[0] - 0.32, f.p[1] - 0.32, f.p[0] + 0.32, f.p[1] + 0.32] })), ...LAM.map((r, i) => ({ g: `l${i}`, r })), ...S.biombos.flatMap((b) => b.paradas.map((r) => ({ g: b.id, r })))];
  for (const a of cxs) for (const b of cxs) if (a.g < b.g) perto = Math.min(perto, Math.max(a.r[0] - b.r[2], b.r[0] - a.r[2], a.r[1] - b.r[3], b.r[1] - a.r[3]));
  check(perto >= 0.7, `entre quaisquer duas peças passa-se: a menor folga é de ${perto.toFixed(2)} m`);
}
console.log('── a constelação C12 (a gema 2) ──');
{
  const C = S.c12;
  const ex = X1 - 0.07;
  const larg = 3.3 * C.passo;
  const L = (k) => ({ fogos: S.fogos.filter((_, i) => !((i === frio && !k.c) || k.r.includes(`f${i}`))).map((f) => f.p), caixas: [...FIXAS, ...LAM.filter((_, i) => !k.r.includes(`l${i}`)), ...k.b.map((v, i) => S.biombos[i].paradas[v])], corpo: null });
  const vis = C.grupos.map(() => []);
  // (lê-se um grupo quando as três linhas, de ponta a ponta, não têm luz nenhuma em cima)
  const meia = 1.62 * C.passo;
  const luzG = (k, g, gasta) => luzNa(k, ex, g.z - meia, g.z + meia, gasta);
  for (const q of res) C.grupos.forEach((g, i) => !luzG(q.k, g).length && vis[i].push(q));
  {
    const quase = res.flatMap((q) => C.grupos.filter((g) => escuro(L(q.k), ex, g.z, larg) === 1 && luzG(q.k, g).length).map((g) => `${g.w}: ${nome(q.k)}`));
    check(!quase.length, `nenhum fio de luz corta um grupo que pareça no escuro${quase.length ? ` (${quase.length}: ${quase[0]})` : ''}`);
    // uma luz estreita, com o escuro dos dois lados, dentro das linhas: lia-se como mais uma falha
    const fios = res.flatMap((q) => C.grupos.flatMap((g) => luzG(q.k, g).filter(([a, b]) => a > g.z - meia && b < g.z + meia && b - a < C.passo).map(([a, b]) => `${g.w}, z ${a.toFixed(2)} a ${b.toFixed(2)}, ${nome(q.k)}`)));
    check(!fios.length, `em nenhum dos ${res.length} arranjos há uma risca de luz entre dois escuros dentro das linhas${fios.length ? ` (${fios.length}: ${fios[0]})` : ''}`);
    check(vis.every((v, i) => v.length && v.every((q) => !luzG(q.k, C.grupos[i], GRAO).length)), 'e as leituras aguentam a folga');
    // o desenho centrado no escuro: as duas margens, dentro da faixa lisa
    C.grupos.forEach((g, i) => {
      const mg = vis[i].map((q) => {
        const u = luzNa(q.k, ex, C.faixa[0], C.faixa[1]);
        return [g.z - meia - Math.max(C.faixa[0], ...u.filter((l) => l[1] <= g.z).map((l) => l[1])), Math.min(C.faixa[1], ...u.filter((l) => l[0] >= g.z).map((l) => l[0])) - g.z - meia];
      });
      const [n, s] = [Math.min(...mg.map((v) => v[0])), Math.min(...mg.map((v) => v[1]))];
      check(Math.min(n, s) >= 0.25, `o grupo ${i + 1} tem escuro dos dois lados: pelo menos ${n.toFixed(2)} m ao norte e ${s.toFixed(2)} m ao sul`);
    });
  }
  const daNota = [[[0, 1, 0], 'f1,f3'], [[0, 0, 0], 'f2,f3']]; // (a leitura escrita em docs/cap6/puzzles.md §10.5; o 1º biombo não conta)
  check(daNota.every(([b, r], i) => S.biombos[0].paradas.every((_, v) => vis[i].some((q) => !q.k.c && q.k.r.join() === r && q.k.b.join() === [v, b[1], b[2]].join()))), 'as duas leituras das notas continuam a valer, com o 1º biombo em qualquer parada');
  check(vis.every((v) => v.some((q) => !q.k.c)) && /if \(doorK >= 1\) fogos\.forEach\(\(f, i\) => !SALA\.fogos\[i\]\.aceso && f\.poe\(false\)\)/.test(codigo), 'resolver a porta antes não perde a gema: os dois grupos se leem com o frio apagado, e, aberta a porta, ele se apaga sozinho');
  if (!process.argv.includes('--curto')) C.grupos.forEach((g, i) => console.log(`  · grupo ${i + 1}, por exemplo: ${vis[i].slice(0, 2).map((q) => nome(q.k)).join(' · ')}`));
  C.grupos.forEach((g, i) => check(vis[i].length >= 10, `o grupo ${i + 1} fica todo no escuro em ${vis[i].length} dos ${res.length} arranjos`));
  if (SOL) check(C.grupos.every((g, i) => !vis[i].includes(SOL)), 'com a porta resolvida, nenhum dos dois se vê inteiro: uma coisa não dá a outra');
  const ini = res.find((q) => q.k.b.every((v, i) => v === S.biombos[i].comeca) && !q.k.r.length && !q.k.c);
  check(C.grupos.every((g, i) => !vis[i].includes(ini)), 'nem no começo');
  // sem a palavra ESCURO na lousa, a gema tem de se achar pelo que se vê: a sombra do corpo, no caminho da escada à lousa, mostra um pedaço das linhas
  {
    const p0 = [DEG.xLow + 0.4, (PAT[1] + PAT[3]) / 2];
    const p1 = [C.lousa.x, Z1 - 1.2];
    let mais = 0;
    for (let t = 0; t <= 1; t += 0.01) {
      const q = [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t];
      mais = Math.max(mais, ...C.grupos.map((g) => escuro({ ...L(ini.k), corpo: q }, ex, g.z, larg)));
    }
    check(mais >= 0.4, `no começo, de quem vai da escada direto à lousa, a sombra do próprio corpo descobre ${Math.round(mais * 100)} % de um dos grupos: a faixa do leste mostra-se sozinha`);
  }
  check(fechaC12(C, C.grupos.map((g) => new Set(g.pontos))) && !fechaC12(C, C.grupos.map((g) => new Set([0, 1, 2, 3, 4, 5, 6, 7, 8].filter((n) => !g.pontos.includes(n))))) && !fechaC12(C, [...C.grupos].reverse().map((g) => new Set(g.pontos))), 'a lousa quer os pontos (não o que está escrito) e nesta ordem');
  check(true, `ao acaso, uma lousa em ${(2 ** 18).toLocaleString('pt-BR')}; por dois glifos quaisquer do léxico, uma em ~${(100 * 99).toLocaleString('pt-BR')}`);
  check(Math.abs(C.grupos[0].z - C.grupos[1].z) >= larg + 0.6 && C.grupos.every((g) => g.z - larg / 2 > C.faixa[0] && g.z + larg / 2 < C.faixa[1]), 'os dois grupos cabem na faixa, separados');
}
console.log('── as palavras ──');
{
  // (a lista e as provas: tools/c6_lingua.mjs; NUNCA lê-se quando se leem as duas metades, NÃO e SEMPRE)
  const usa = [...new Set([...S.faixa.palavras.map((p) => p.w), 'sempre', ...S.c12.titulo])];
  const desta = (sem) => confere(sem).find((s) => s.sala.startsWith('s9'));
  check(!desta().falta.length && usa.every((w) => desta().pede.includes(w)), `toda palavra da porta e da lousa já foi ensinada: ${usa.join(', ')}${desta().falta.length ? ` (faltam ${desta().falta})` : ''}`);
  check(desta('sempre').falta.join() === 'nunca,sempre', 'e é o achado do corredor que ensina SEMPRE: sem ele, faltariam SEMPRE e NUNCA');
  // O ACHADO: no corredor da s8, que é o único caminho, antes da porta desta sala, à altura dos olhos, nas duas paredes
  const A = S.sempre;
  const s8 = planta6('Lá no Fundo');
  const s9 = planta6('Vista Cansada');
  const fim8 = s8.z - s9.z; // (a parede do sul da s8 é o 0 dela)
  check(A.z[0] >= fim8 && A.z[1] <= Z0 - 0.45 && A.paredes.join() === [S.mundo.entrada.x - 0.95, S.mundo.entrada.x + 0.95].join() && A.chao === S.patamar.y, `está no corredor entre as duas salas (z ${A.z.join(' a ')}, a s8 acaba em ${fim8}), nas duas paredes, à vista de quem vem e de quem volta`);
  const [h0, h1] = [A.base, A.letra[0] + A.letra[1] * 0.65];
  check(h0 > 0.6 && h1 < 2.65 && Math.abs((h0 + h1) / 2 - 1.62) < 0.25 && A.letra[0] - A.letra[1] / 2 > A.base + A.alto + 0.08 && A.letra[1] >= 0.4, `à altura dos olhos: do chão, de ${h0} a ${h1.toFixed(2)} m, com a letra de ${A.letra[1]} m`);
  // (a figura de 25/12: a mesma pessoa ao pilão nos cinco quadros; o que muda é a árvore atrás dela, e o ano dá a volta)
  const larg = A.arvore.length * A.quadro;
  check(A.arvore.join() === 'nua,brotos,cheia,cai,nua' && larg <= A.z[1] - A.z[0] - 0.04, `os cinco quadros inteiros na laje (${larg.toFixed(2)} de ${(A.z[1] - A.z[0]).toFixed(2)} m); a árvore dá a volta ao ano (${A.arvore.join(', ')}), e quem bate o pilão é igual em todos`);
  const arte = readFileSync(new URL('../src/scene/rooms/c6sempre.ts', import.meta.url), 'utf8').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
  check((arte.match(/words:/g) ?? []).length === 1 && /words: \[S\.palavra\]/.test(arte) && !/nunca|atravessar|light\(|fogo|brasa/i.test(arte), 'ali só há uma palavra, e nem NÃO, nem NUNCA, nem luz, nem fogo');
  check(S.c12.titulo.join(' ') === 'ninguem dizer nome conf' && !S.c12.titulo.some((w) => ['escuro', 'luz', 'fogo', 'ver', 'ler', 'lugar', 'atras'].includes(w)), 'a frase da lousa não diz onde nem como se lê');
  const todas = [...usa, ...S.laminas.flatMap((l) => l.palavras)];
  check(!todas.some((w) => ['quente', 'lancar', 'casa', 'voce', 'perg', 'denovo', 'crime', 'pena', 'condenado', 'sentenca', 'escrivao'].includes(w)), 'nem QUENTE (o título), nem LANÇAR, CASA, VOCÊ ou o que é da acusação');
  check(/ctx\.eco\.clear\(\)/.test(codigo) && /ctx\.nao\.limpar\(\)/.test(codigo) && /ambience: /.test(codigo) && /export (function|const) osFogos\b[^]*?semMusica: true/.test(readFileSync(new URL('../src/scene/rooms/c6som.ts', import.meta.url), 'utf8')), 'a sala limpa o eco e o NÃO ao recomeçar, e não tem música');
}
console.log('── a régua ── I 3 · O 3 · M 2 · Inf 3 · F 3 = 14, faixa 4');
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
