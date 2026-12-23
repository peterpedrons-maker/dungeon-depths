// Verifica «BEM ENCERADO» (capítulo 5, s9; o relógio; docs/cap5/puzzles.md §9). Lê o bloco SALA da sala (src/scene/rooms/c5bemencerado.ts) e usa as MESMAS
// regras do jogo: os tambores (src/scene/relogioRegra.js) e o Deslizar (src/scene/entaoRegra.js). O que a luz faz só depende de QUAIS trechos o dado
// ligou (passar duas vezes pelo mesmo não muda nada): percorrem-se todos os conjuntos de trechos, cada um até a luz morrer, chegar ao fecho ou repetir
// uma posição inteira. Prova: 1. a planta e o chão; 2. uma resposta só; 3. o que é necessário; 4. as leituras erradas; 5. a sorte e a força bruta;
// 6. o segredo; 7. as palavras; 8. a ficha.
// Uso: node tools/verify_c5_bemencerado.mjs
import { VEL, acontece, chega as chegaEm, empurrao, mesmaChegada } from '../src/scene/entaoRegra.js';
import { DENTES, confere, pressa, vira } from '../src/scene/relogioRegra.js';
import { chega, confereChao, dados, lerSala, plantaJogo, salaDe, vocabulario } from './entao_modelo.mjs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const { SALA, fonte } = lerSala('c5bemencerado');
console.log(`(o bloco SALA de ${fonte})`);
const h = (s) => (s < 5400 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(1)} h`);
const pt = (n) => n.toLocaleString('pt-BR');
const S = salaDe(SALA);
const TB = SALA.paradas.filter((p) => p.corpo);
const T = TB.map((p) => p.id);
const COMECO = Object.fromEntries(TB.map((p) => [p.id, p.mostra]));
const QUER = Object.fromEntries(TB.map((p) => [p.id, p.memoria]));

console.log('1. A planta e o chão');
{
  const j = plantaJogo('Bem Encerado');
  check(!!j && j.x === SALA.mundo.origem[0] && j.z === SALA.mundo.origem[1] && j.y === SALA.planta.nivel && j.saida.join() === `R,${SALA.mundo.saida.z}` && j.entrada.join() === `B,${SALA.mundo.entrada.x}`, 'a origem, a altura, a entrada e a porta são as da planta aprovada (s9)');
  const q = SALA.caixa;
  check(q.X1 - q.X0 === 16 && q.Z1 - q.Z0 === 17, 'a caixa é a da planta: 16 x 17 m');
}
const G = confereChao(SALA, S, check, empurrao);
const PASSO = 2; // m: a luz leva o mesmo tempo em cada passo
{
  check([...G].every(([, v]) => v.every((x) => x.m % PASSO === 0)), `todo trecho é um número inteiro de passos de ${PASSO} m: quem chega junto chega junto`);
  const E = SALA.estela;
  const P = SALA.patamar;
  const al = SALA.alavanca;
  const rs = [...SALA.solidos.map((s) => [s[0], s[2], s[3], s[5]]), [E.x0, E.z, E.x1, E.z + 0.4], [P.x0, SALA.caixa.Z0, P.escada.x0, P.z1], [al[0] - 0.2, al[1] - 0.2, al[0] + 0.2, al[1] + 0.2]];
  const pe = [(P.escada.x0 + P.escada.x1) / 2, P.escada.zLow + 0.5];
  const vai = chega(SALA.caixa, rs, pe);
  check(vai([SALA.caixa.X1 - 0.5, SALA.mundo.saida.z]) && vai([al[0] - 0.7, al[1]]) && vai([SALA.nicho.x, P.z1 + 0.7]) && vai([0, -2]), 'da escada chega-se à porta, à alavanca, ao nicho e ao fundo da sala');
  // o achado: quem vai da escada à porta passa pelos dois relevos (a faixa entre a máquina e a parede)
  check(SALA.relevos.every((z) => z > P.escada.zLow - 0.1 && z < SALA.mundo.saida.z), 'os dois relevos ficam na parede, entre o pé da escada e a porta: ninguém sai sem passar por eles');
  const perto = Math.min(...SALA.ecos.map(([x, z]) => Math.hypot(x - SALA.nicho.x, z - P.z1)));
  check(perto > 8, `nenhum eco a menos de ${perto.toFixed(0)} m da folha`);
}

// ── O RELÓGIO ── `dente(n)` = a regra dos tambores; `visita(fim)`: como acabou, os tambores, os trechos que contaram
const ADJ = Object.fromEntries(SALA.paradas.map((p) => [p.id, (G.get(p.id) ?? []).map((x) => [x.id, x.m / PASSO])]));
const ehT = new Set(T);
const MARCO = new Set(SALA.paradas.filter((p) => p.tipo === 'marco').map((p) => p.id));
function percorre(visita, { com = ['S'], dente = vira, sem = [], teto = Infinity } = {}) {
  const fecha = new Set(com);
  // (o L acontece uma vez só: um trecho que chega a ele não muda nada. O do nicho também não, quando o que se olha é o fecho)
  const vai = (v) => ADJ[v].filter(([b]) => b !== 'L' && (b !== 'N' || fecha.has('N')) && !sem.includes([v, b].sort().join('-')));
  let n = 0;
  const go = (s) => {
    for (;;) {
      while (s.pend.length) {
        const v = s.pend.at(-1);
        if (!s.out[v]) {
          const a = vai(v);
          for (let m = 0; m < 1 << a.length; m++) go({ ...s, d: { ...s.d }, hit: { ...s.hit }, p: s.p.slice(), pend: s.pend.slice(), nicho: s.nicho, out: { ...s.out, [v]: a.filter((_, i) => (m >> i) & 1) }, vis: new Set() });
          return;
        }
        s.pend.pop();
        for (const [b, l] of s.out[v]) s.p.push([s.t + l, b]);
      }
      const fim = (como) => void (n++, visita({ ...s, como }));
      if (!s.p.length) return fim('morre');
      if (s.t > teto) return fim('teto');
      const t = Math.min(...s.p.map((x) => x[0]));
      const ch = new Set(s.p.filter((x) => x[0] === t).map((x) => x[1]));
      s.p = s.p.filter((x) => x[0] !== t);
      s.t = t;
      s.antes = { ...s.d };
      for (const v of ch) {
        if (ehT.has(v)) {
          const r = dente(s.d[v]);
          s.d[v] = r.n;
          s.hit[v]++;
          if (r.bate) s.pend.push(v);
        } else if (MARCO.has(v)) s.pend.push(v);
      }
      if (ch.has('N') && s.nicho === undefined && T.every((i) => s.d[i] === SALA.nicho.quer)) s.nicho = t;
      if (ch.has('S')) return fim('fecho');
      const k = `${T.map((i) => s.d[i]).join('')}|${s.pend}|${s.p.map((x) => `${x[0] - t}${x[1]}`).sort()}`;
      if (s.vis.has(k)) return fim('volta');
      s.vis.add(k);
    }
  };
  go({ t: 0, d: { ...COMECO }, hit: Object.fromEntries(T.map((i) => [i, 0])), p: [], pend: ['L'], out: {}, vis: new Set() });
  return n;
}
const diz = (out) => Object.entries(out).map(([v, a]) => `${v}>${a.map((x) => x[0]).join('')}`).sort().join(' ');
// o passeio mais curto do dado que liga exatamente estes trechos (os de quem não acontece antes do fim, e os que chegam ao L, são livres: não mudam nada)
function passeio(out, livres = true, sem = '') {
  const E = [];
  let nf = 0;
  for (const v of Object.keys(ADJ)) {
    if (out[v]) for (const [b] of out[v]) E.push([v, b, nf++]);
    else if (livres) for (const [b] of ADJ[v]) E.push([v, b, -1]);
    if (livres && out[v] && ADJ[v].some(([b]) => b === 'L')) E.push([v, 'L', -1]);
  }
  if (sem) for (let i = E.length; i--; ) if ([E[i][0], E[i][1]].sort().join('-') === sem) E[i][2] < 0 && E.splice(i, 1);
  const cheio = (1 << nf) - 1;
  const pai = new Map(Object.keys(ADJ).map((v) => [`${v},0`, null]));
  const f = [...pai.keys()];
  for (const k of f) {
    const [v, m] = [k.split(',')[0], +k.split(',')[1]];
    if (m === cheio) {
      const w = [];
      for (let x = k; x; x = pai.get(x)) w.unshift(x.split(',')[0]);
      return w;
    }
    for (const [a, b, i] of E)
      if (a === v) {
        const y = `${b},${i < 0 ? m : m | (1 << i)}`;
        if (!pai.has(y)) pai.set(y, k), f.push(y);
      }
  }
  return null;
}
// a mesma corrida com as funções do JOGO (os pulsos, a chegada junta), do rastro como o dado o fez
function jogo(ids, ate = 400) {
  const ds = ids.slice(1).map((b, k) => G.get(ids[k]).find((x) => x.id === b)?.m);
  if (ds.some((d) => d === undefined)) return null;
  const rs = [{ room: 0, ids, ds }];
  const tipo = Object.fromEntries(SALA.paradas.map((p) => [p.id, p.tipo]));
  const d = { ...COMECO };
  let ps = acontece(rs, 'L', 0);
  const seg = [];
  for (let n = 0; n < 5000 && ps.length; n++) {
    ps.sort((x, y) => (Math.abs(x.t - y.t) > 1e-9 ? x.t - y.t : x.k - y.k));
    const p = ps.shift();
    if (p.t > ate) break;
    const id = ids[p.k + 1];
    ps = ps.filter((o) => !mesmaChegada(o, p, rs));
    if (chegaEm(tipo[id], id === 'L') === 'para') continue;
    let bate = tipo[id] === 'marco';
    if (ehT.has(id)) {
      const r = vira(d[id]);
      d[id] = r.n;
      bate = r.bate;
    }
    if (id === 'N') seg.push({ t: p.t, d: { ...d } });
    if (id === 'S') return { t: p.t, d: { ...d }, seg };
    if (bate) ps.push(...acontece(rs, id, p.t));
  }
  return { t: null, d, seg };
}

const conta = { morre: 0, volta: 0, fecho: 0 };
const alvo = new Map();
let maior = 0;
const quase = Object.fromEntries(T.map((i) => [i, 0]));
const sols = [];
const fecho = [];
const total = percorre((r) => {
  conta[r.como]++;
  maior = Math.max(maior, r.t);
  if (r.como !== 'fecho') return;
  fecho.push(r);
  // (a luz chega ao fecho no mesmo instante em que vira um tambor? contam-se as duas leituras)
  const d = [r.d, r.antes].filter((x) => confere(x, QUER));
  if (d.length) sols.push(r);
  for (const i of T) if (confere(Object.assign({}, r.d, { [i]: QUER[i] }), QUER)) quase[i]++;
});
console.log('2. Uma resposta só');
{
  note(`${pt(total)} relógios diferentes se podem montar: em ${pt(conta.fecho)} a luz chega ao fecho, em ${pt(conta.volta)} ela roda para sempre sem chegar, em ${conta.morre} se apaga`);
  check(sols.length === 1, `só ${sols.length} deixa os tambores como a estela na hora em que a luz chega ao fecho (mesmo esperando o que for: a volta mais comprida tem ${pt(maior)} passos)`);
  const r = sols[0];
  check(confere(r.antes, QUER) && !r.p.length, 'e sem empate: nenhum tambor vira no instante em que ela chega, e nenhuma outra luz corre');
  note(`os trechos: ${diz(r.out)}; ${T.map((i) => `${i} vira ${r.hit[i]} vezes`).join(', ')}; ${r.t} passos`);
  const w = SALA.solucao;
  const j = jogo(w);
  check(!!j && j.t !== null && confere(j.d, QUER) && Math.abs(j.t * VEL - r.t * PASSO) < 1e-6, `a solução escrita (${w.length - 1} empurrões) abre a porta com as funções do jogo, aos ${j.t.toFixed(1)} s de luz`);
  const curto = passeio(r.out);
  check(curto.length === w.length, `e nenhum rastro mais curto monta esse relógio (${curto.length - 1} empurrões)`);
  let s = 0;
  for (let t = 0; t < j.t; t += pressa(s) / 60) s += 1 / 60;
  check(s < 20, `com a pressa do relógio, são ${s.toFixed(0)} s de espera por tentativa`);
  check(T.every((i) => r.hit[i] >= 2) && T.some((i) => r.hit[i] > DENTES), 'todo tambor vira mais de uma vez, e algum dá a volta inteira: nenhum caminho sem volta serve');
  check(!r.out.B, 'o tambor B nunca bate: por ele passa o dado, e a luz não');
  check(passeio(r.out, false) === null, 'só pelos trechos por onde a luz anda o dado não consegue desenhar esse relógio: é preciso ligar também um por onde ela nunca vai passar');
}

console.log('3. O que é necessário');
{
  note(`(tirando da estela um número de cada vez, serviriam: ${T.map((i) => `${i}, ${quase[i]}`).join('; ')} relógios. Os outros só confirmam)`);
  check(T.some((i) => quase[i] > 1), 'a estela é necessária');
  const r = sols[0];
  const F = SALA.faixas.map((f) => [...f].sort().join('-')).filter((f) => !/L|N/.test(f));
  const luz = new Set(Object.entries(r.out).flatMap(([v, a]) => a.map(([b]) => [v, b].sort().join('-'))));
  const usa = F.filter((f) => luz.has(f) || !passeio(r.out, true, f));
  note(`(dos ${F.length} trechos do chão, a luz corre por ${F.filter((f) => luz.has(f)).join(', ')}; o dado precisa também de ${usa.filter((f) => !luz.has(f)).join(', ')}; sobram ${F.filter((f) => !usa.includes(f)).join(', ')})`);
}

console.log('4. As leituras erradas');
{
  // «cada coisa acontece uma vez»: os relógios em que a luz nunca volta a um lugar
  const reto = fecho.filter((r) => Object.values(r.hit).every((n) => n <= 1));
  check(!reto.some((r) => confere(r.d, QUER)), `«cada coisa acontece uma vez»: os ${reto.length} caminhos sem volta não abrem`);
  // «o tambor passa sempre»: quem não viu que ele segura a luz
  const err = [];
  percorre((r) => r.como === 'fecho' && confere(r.d, QUER) && err.push(diz(r.out)), { dente: (n) => ({ n: vira(n).n, bate: true }), teto: 400 });
  check(!err.includes(diz(sols[0].out)), `«o tambor passa a luz toda vez»: as ${err.length} respostas dessa leitura não abrem a porta`);
  const cinco = [];
  percorre((r) => r.como === 'fecho' && confere(r.d, QUER) && cinco.push(diz(r.out)), { dente: (n) => ({ n: vira(n).n, bate: vira(n).n === DENTES - 1 }), teto: 2000 });
  check(!cinco.includes(diz(sols[0].out)), `«ele bate no CINCO»: as ${cinco.length} dessa leitura também não`);
}

console.log('5. A sorte e a força bruta');
let F = 1;
{
  const c = SALA.custo;
  // ao acaso: um começo qualquer, 1 a 15 empurrões quaisquer, e a alavanca. (abre se, em quem acontece, os trechos são os da resposta)
  const r = sols[0];
  const chave = Object.fromEntries(Object.entries(r.out).map(([v, a]) => [v, a.map((x) => x[0]).sort().join('')]));
  const rnd = dados(99);
  const N = 4e6;
  const ids = Object.keys(ADJ);
  let abre = 0;
  for (let t = 0; t < N; t++) {
    let v = ids[Math.floor(rnd() * ids.length)];
    const o = {};
    for (let k = 1 + Math.floor(rnd() * 15); k > 0; k--) {
      const b = ADJ[v][Math.floor(rnd() * ADJ[v].length)][0];
      if (b !== 'L' && b !== 'N') (o[v] ??= new Set()).add(b);
      v = b;
    }
    if (Object.entries(chave).every(([x, s]) => [...(o[x] ?? [])].sort().join('') === s)) abre++;
  }
  check(abre / N < 1 / 1000, `empurrar ao acaso e puxar: abre 1 vez em ${abre ? pt(Math.round(N / abre)) : `mais de ${pt(N)}`}`);
  const da = fecho.filter((x) => passeio(x.out));
  const custo = SALA.solucao.length * c.empurrao + 15 + c.recusa + c.volta;
  const ideal = (da.length / 2) * custo;
  check(1 / da.length < 1 / 1000, `quem já entendeu que a luz tem de chegar ao fecho, e escolhe ao acaso entre os que chegam: 1 em ${pt(da.length)}`);
  check(ideal >= 5 * c.pensar, `testar um por um só esses, sem repetir, a ${Math.round(custo)} s cada: ${h(ideal)}, contra ${h(c.pensar)} de pensar`);
  // quem acerta três dos quatro tambores
  const tres = da.filter((x) => T.filter((i) => x.d[i] === QUER[i]).length === 3).length;
  note(`(com três dos quatro tambores certos: ${tres})`);
  if (abre / N < 1 / 1000 && ideal >= 5 * c.pensar) F = 3;
}

console.log('6. O segredo (a folha p42)');
{
  let n = 0;
  let nt = 0;
  const cedo = [];
  percorre((r) => {
    nt++;
    if (r.nicho !== undefined && passeio(r.out)) n++, cedo.push(r);
  }, { com: ['S', 'N'], teto: 200 });
  cedo.sort((a, b) => a.nicho - b.nicho);
  note(`${n} de ${pt(nt)} relógios (1 em ${Math.round(nt / n)}) se desenham e mostram QUATRO nos quatro quando a luz chega ao nicho, o mais rápido aos ${cedo[0]?.nicho} passos: ${diz(cedo[0].out)}; rastro: ${passeio(cedo[0].out)?.join(' ')}`);
  const j = jogo(SALA.segredo);
  const k = j?.seg.find((x) => T.every((i) => x.d[i] === SALA.nicho.quer));
  check(!!k, `o rastro do segredo abre o nicho com as funções do jogo${k ? `, aos ${k.t.toFixed(1)} s de luz` : ''}`);
  check(n / nt < 1 / 100, 'e não se acha por acaso');
  check(!j || j.t === null || j.t > (k?.t ?? 0), 'antes que a luz chegue ao fecho');
}

console.log('7. As palavras');
{
  const Voc = vocabulario();
  const usa = [...new Set([...SALA.verga, ...SALA.nicho.verga])].filter((w) => w !== 'memoria' && w !== 'seguir');
  const mal = usa.filter((w) => !Voc.get(w)?.fortes);
  check(!mal.length, `a sala exige ${usa.join(', ')}: já ensinadas${mal.length ? `; FALTAM ${mal.join()}` : ''}. ENTÃO é a face 5; MEMÓRIA se ensina aqui (os relevos e a estela)`);
  const tudo = [...SALA.verga, ...SALA.nicho.verga];
  check(!['bom', 'forte', 'fraco', 'mem', 'juiz', 'lancar', 'casa', 'dado'].some((w) => tudo.includes(w)), 'BOM, FORTE e FRACO não são da máquina nem da resposta; nada do Juiz, de LANÇAR nem da Casa');
  const ns = [...Object.values(COMECO), ...Object.values(QUER), SALA.nicho.quer];
  check(DENTES === 6 && ns.every((n) => n >= 0 && n <= 5), 'os tambores vão de ZERO a CINCO e voltam: o seis não se escreve em lugar nenhum (nem UM ZERO), e nenhum número tem dois algarismos');
}

console.log('8. A ficha');
{
  const f = { I: 3, O: 3, M: 1, Inf: 2, F };
  const t = Object.values(f).reduce((a, b) => a + b, 0);
  check(t >= 10 && t <= 12, `I ${f.I} · O ${f.O} · M ${f.M} · Inf ${f.Inf} · F ${f.F} = ${t}: faixa 3 (10 a 12)`);
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
