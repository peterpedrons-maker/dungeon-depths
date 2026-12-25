// Verifica «BOCA FECHADA» (capítulo 6, s3; só língua: o NÃO de dentro da palavra; docs/cap6/puzzles.md §4). Lê o bloco SALA da sala
// (src/scene/rooms/c6bocafechada.ts) e a regra do jogo (src/scene/caladoRegra.js), e prova, por busca em TODAS as situações que a porta pode julgar:
//   1. a planta e a geometria (as três salas, os vãos, o tamanho dos alvos);
//   2. uma solução só: onde está o dado, o que o eco segura e a lousa; toda frase é necessária;
//   3. as meias-compreensões: quantas respostas sobram a quem não tem UMA das ideias, e se a certa está entre elas;
//   4. a sorte e a força bruta; 5. os arremessos tortos e os rebotes (a física e a auto-mira do motor); 6. as palavras; 7. a ficha da régua.
// Uso: node tools/verify_c6_bocafechada.mjs
import { readFileSync } from 'node:fs';
import { chega, vocabulario } from './entao_modelo.mjs';
import { lerSala6, min, planta6 } from './nao_modelo.mjs';
import { primeira } from '../src/scene/naoRegra.js';
import { dizVerdade, palavras, semONao, tresVerdades } from '../src/scene/caladoRegra.js';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const S = lerSala6('c6bocafechada');
const [CELL, PAD] = ['CELL', 'PAD'].map((k) => +readFileSync(new URL('../src/scene/glyphcell.ts', import.meta.url), 'utf8').match(new RegExp(`const ${k} = (\\d+)`))[1]);
const { X0, X1, Z0, Z1 } = S.caixa;
const FR = S.frases;
const dita = (f) => palavras(f).map((w) => (w === 'conf' ? 'CONFIRMADO' : w.toUpperCase())).join(' ');
const K = S.custo;

console.log('1. A planta e a geometria');
const j = planta6('Boca Fechada');
check(!!j && j.x === S.mundo.origem[0] && j.z === S.mundo.origem[1] && j.y === S.planta.nivel && j.saida.join() === `R,${S.mundo.saida.z}` && j.entrada.join() === `F,${S.mundo.entrada.x}`, 'a origem, o chão, a entrada e a saída são os da planta aprovada');
check(X1 - X0 === S.planta.largura && Z1 - Z0 === S.planta.comprimento, `${S.planta.largura} × ${S.planta.comprimento} m, teto a ${S.planta.teto}`);
{
  const E = S.parede;
  const muros = [];
  for (const c of S.celas) {
    const [x0, z0, x1, z1] = c.rect;
    const [l, a, b] = c.vao;
    if (l === 'E') muros.push([x1 - E, z0, x1, a], [x1 - E, b, x1, z1], [x0, z0, x1 - E, z0 + E]);
    else muros.push([x0, z1 - E, a, z1], [b, z1 - E, x1, z1], x0 === X0 ? [x1 - E, z0, x1, z1 - E] : [x0, z0, x0 + E, z1 - E]);
  }
  const larga = (f) => palavras(f).reduce((a, w) => a + (((semONao(w) ? 2 : 1) * CELL + 2 * PAD) / CELL) * S.letra, 0) + S.letra * 0.55 * (palavras(f).length - 1);
  const cabe = FR.map((f) => {
    const { rect, frases, vao } = S.celas[f.cela - 1];
    const [a, b, o] = vao[0] === 'E' ? [rect[1] + E, rect[3], frases.p[1]] : [rect[0] + (rect[0] === X0 ? 0 : E), rect[2] - (rect[2] === X1 ? 0 : E), frases.p[0]];
    return Math.min(o - a, b - o) - larga(f) / 2;
  });
  check(Math.min(...cabe) > 0.2, `toda frase cabe na parede dela (a mais justa, com ${Math.min(...cabe).toFixed(2)} m de cada lado)`);
  const lam = S.laminas.map((l) => (l.eixo === 'x' ? [l.c - 0.07, l.de, l.c + 0.07, l.ate] : [l.de, l.c - 0.07, l.ate, l.c + 0.07]));
  const vai = chega(S.caixa, [...muros, ...lam, [-2, -2, -1.86, 0], [1.86, -2, 2, 0]], [0, -4]);
  const alvos = { 'a sala UM': [-6, -3], 'a sala DOIS': [-5.7, -15], 'a sala TRÊS': [5.7, -15], 'a lousa': [6.6, S.lousa.p[2]], 'a porta': [7.3, S.mundo.saida.z], 'os relevos': [0, -16], 'o desenho': [7, S.murais.condenado[1]] };
  check(Object.values(alvos).every((p) => vai(p)), `com todas as lâminas no lugar, chega-se a pé a tudo: ${Object.keys(alvos).join(', ')}`);
  const d = Math.min(...S.celas.map((c) => Math.hypot((c.rect[0] + c.rect[2]) / 2 - S.lousa.p[0], (c.rect[1] + c.rect[3]) / 2 - S.lousa.p[2])));
  check(d > 9, `a lousa está a ${d.toFixed(1)} m ou mais do meio de cada sala: não se lê uma coisa e se monta a outra no mesmo lugar`);
  // o alvo do NÃO: um símbolo inteiro, visto do vão da sala
  const longe = Math.max(...S.celas.map((c) => (c.vao[0] === 'E' ? c.rect[2] - c.rect[0] : c.rect[3] - c.rect[1])));
  const ang = (m, r) => (2 * Math.atan(m / 2 / r) * 180) / Math.PI;
  check(ang(S.letra, longe) > 5.5, `do vão mais longe (${longe.toFixed(1)} m), um NÃO tem ${ang(S.letra, longe).toFixed(1)}° de largura, e a auto-mira gruda a 6° dele (9° no toque): não pede mira fina`);
  const alt = Math.min(S.altura[0] - S.altura[1], S.altura[1] - S.altura[2]);
  check(alt >= S.letra * 1.5, `as frases ficam a ${alt.toFixed(2)} m umas das outras (as letras têm ${S.letra})`);
  check(Math.min(...S.lousa.passo) >= 0.5, `na lousa-painel, as casas ficam a ${S.lousa.passo.join(' e ')} m umas das outras`);
}

console.log('2. As situações, e a única que abre');
// o dado: 0 = na mão ou fora das três; { cela } = no chão de uma sala; { nao: i } = cravado no NÃO da frase i; { muda: i } = na frase inteira
const livres = FR.map((f, i) => i).filter((i) => !FR[i].conf);
const DADO = [{ em: 0 }, ...S.celas.map((c) => ({ em: c.n })), ...livres.flatMap((i) => [{ em: FR[i].cela, nao: i }, { em: FR[i].cela, muda: i }])];
const ECO = [{}, ...livres.flatMap((i) => [{ nao: i }, { muda: i }])];
const LOUSA = [];
for (let k = 0; k < 81; k++) LOUSA.push([k % 3, ((k / 3) | 0) % 3, ((k / 9) | 0) % 3, (k / 27) | 0].map((x) => x + 1));
const ondeDe = (l) => Object.fromEntries(S.coisas.map((w, i) => [w, l[i]]));
const mesmo = (a, b) => (a.nao !== undefined && a.nao === b.nao) || (a.muda !== undefined && a.muda === b.muda);
const SIT = DADO.flatMap((d) => ECO.filter((e) => !mesmo(d, e)).flatMap((e) => LOUSA.map((l) => ({ d, e, l }))));
const abre = ({ d, e, l }, F = FR) => {
  const idx = (id) => FR.findIndex((f) => f.id === id);
  return tresVerdades(F, ondeDe(l), d.em, (id) => [d.nao, e.nao].includes(idx(id)), (id) => [d.muda, e.muda].includes(idx(id)));
};
const certas = SIT.filter((s) => abre(s));
const conta = ({ d, e, l }) => `o dado ${d.nao !== undefined ? `no NÃO de ${dita(FR[d.nao])} (sala ${FR[d.nao].cela})` : d.em ? `no chão da sala ${d.em}` : 'na mão'}, o eco ${e.nao !== undefined ? `no NÃO de ${dita(FR[e.nao])} (sala ${FR[e.nao].cela})` : 'em nada'}, ${S.coisas.map((w, i) => `${w} na ${l[i]}`).join(', ')}`;
check(certas.length === 1, `${SIT.length} situações que a porta pode julgar; abre em ${certas.length}`);
for (const c of certas.slice(0, 5)) note(conta(c));
check(certas.length === 1 && certas[0].l.join() === S.lousa.certa.join(), 'a lousa certa é a que a sala usa quando volta resolvida');
check(S.lousa.comeco.filter((x, i) => x === S.lousa.certa[i]).length <= 1, 'a lousa não começa quase certa');
FR.forEach((f, i) => {
  const n = SIT.filter((s) => s.d.muda === undefined && s.e.muda === undefined && s.d.nao !== i && s.e.nao !== i && abre(s, FR.filter((g) => g !== f))).length;
  check(n > 1, `sem «${dita(f)}» (sala ${f.cela}), a porta abriria em ${n} situações: a frase é necessária`);
});

check(/holdsDie: \(\) => !solved && dadoEm\(\) > 0/.test(readFileSync(new URL('../src/scene/rooms/c6bocafechada.ts', import.meta.url), 'utf8')), 'o dado largado numa das três salas fica lá (fora delas, volta sozinho para a mão, como no resto do jogo)');

console.log('3. As meias-compreensões');
const montar = 2 * K.arremesso + K.eco + 3 * K.andar + K.lousa + K.tentar; // (cada recusa devolve tudo: a montagem inteira de novo)
const CERTA = certas[0];
const semDado = FR.filter((f) => f.a !== 'dado' && f.b !== 'dado');
// uma tentativa, como ele a faria: `r` = os NÃOs tirados (sem ordem), a lousa, e onde ele deixa o dado sem dar por isso (cravado, ou na mão)
const PARES = [[], ...livres.map((i) => [i]), ...livres.flatMap((i, a) => livres.slice(a + 1).map((k) => [i, k]))];
const serve = (F, r, l, vale) => F.every((f) => vale(f, ondeDe(l), r.includes(FR.indexOf(f))));
const lista = (F, vale, pares = PARES) => pares.flatMap((r) => LOUSA.filter((l) => serve(F, r, l, vale)).map((l) => ({ r, l })));
const com = (d) => (f, o, s) => dizVerdade(f, o, d, s);
const LARGA = CERTA.d.nao === undefined && CERTA.d.muda === undefined && CERTA.d.em > 0;
check(LARGA && CERTA.e.nao !== undefined && FR[CERTA.e.nao].cela !== CERTA.d.em, 'na solução, o dado não risca nada: está largado numa sala, e o único NÃO tirado é o do eco, noutra');
// (cada linha: o que ele não sabe; as respostas que lhe parecem boas; se a certa, com o dado LARGADO na sala, está entre as que ele tentaria)
const LIN = [];
const linha = (nome, n, passa, nota) => LIN.push({ nome, n, passa, nota });
linha('o DADO das frases não é nada deste lugar (não está em sala nenhuma)', lista(FR, com(0)).length, false, 'não há arrumação: ele vê que supôs errado');
const salta = lista(semDado, com(0), PARES.filter((r) => r.every((i) => semDado.includes(FR[i]))));
// (o dado, como ele o deixa sem saber: na mão, ou cravado num dos NÃOs que quis tirar)
const deixa = (t) => t.some(({ r, l }) => (r.length < 2 ? [[r[0], undefined], [undefined, r[0]]] : [[r[0], r[1]], [r[1], r[0]]]).some(([d, e]) => abre({ d: d === undefined ? { em: 0 } : { em: FR[d].cela, nao: d }, e: e === undefined ? {} : { nao: e }, l })));
linha('salta as frases que falam do DADO', salta.length, deixa(salta), 'nenhuma abre enquanto o dado não estiver largado na sala certa');
const outro = PARES.flatMap((r) => LOUSA.filter((l) => [1, 2, 3].some((d) => serve(FR, r, l, com(d)))).map((l) => ({ r, l })));
linha('acha que é outro dado, escondido numa das salas', outro.length, deixa(outro), 'idem');
// o dado é o dele, mas «só conta cravado»
linha('o DADO é o dele, mas só conta cravado', SIT.filter((s) => (s.d.nao !== undefined) && abre(s)).length, false, 'não há arrumação');
// o eco conta como dado (também, ou no lugar dele)
{
  const os = (ds) => (f, o, s) => {
    if (f.a !== 'dado' && f.b !== 'dado') return dizVerdade(f, o, 0, s);
    const x = f.a === 'dado' ? f.b : f.a;
    const j = f.diz === 'fora' ? !ds.includes(f.cela) : ds.some((d) => d && d === o[x]);
    return (f.diz === 'sem' ? !j : j) !== s;
  };
  const tenta = (quais) => DADO.filter((d) => d.muda === undefined).flatMap((d) => ECO.filter((e) => e.muda === undefined && !mesmo(d, e)).flatMap((e) => LOUSA.filter((l) => serve(FR, [d.nao, e.nao], l, os(quais(d.em, e.nao === undefined ? 0 : FR[e.nao].cela)))).map((l) => ({ d, e, l }))));
  const t1 = tenta((d, e) => [d, e]);
  const t2 = tenta((d, e) => [e || d]);
  const tem = (t) => t.some((s) => abre(s));
  linha('o eco conta como DADO, e o dado também', t1.length, tem(t1), tem(t1) ? 'a certa está entre elas' : 'a certa não está entre elas');
  linha('o eco conta como DADO, no lugar dele', t2.length, tem(t2), tem(t2) ? 'a certa está entre elas' : 'a certa não está entre elas');
}
const conhece = (vale) => DADO.filter((d) => d.muda === undefined).flatMap((d) => ECO.filter((e) => e.muda === undefined && !mesmo(d, e)).flatMap((e) => LOUSA.filter((l) => serve(FR, [d.nao, e.nao], l, (f, o, s) => vale(f, o, s, d.em))).map((l) => ({ d, e, l }))));
{
  const junto = (f, o, d) => { const em = (x) => (x === 'dado' ? d : o[x]); return em(f.a) === em(f.b) && em(f.a) > 0; };
  const t = conhece((f, o, s, d) => (f.diz === 'fora' ? ((f.a === 'dado' ? d : o[f.a]) === 0) !== s : (junto(f, o, d) === (f.diz === 'com')) !== s));
  linha('FORA quer dizer «em sala nenhuma» (não «fora desta»)', t.length, t.some((s) => abre(s)), t.length ? '' : 'não há arrumação');
  const u = conhece((f, o, s, d) => { if (f.diz === 'fora') return dizVerdade(f, o, d, s); const em = (x) => (x === 'dado' ? d : o[x]); return em(f.a) === f.cela && (em(f.b) === f.cela) === ((f.diz === 'com') !== s); });
  linha('COM e SEM falam só desta sala', u.length, u.some((s) => abre(s)), u.length ? '' : 'não há arrumação');
}
linha('não tira NÃO nenhum', conhece((f, o, s, d) => !s && dizVerdade(f, o, d, false)).filter((s) => s.d.nao === undefined && s.e.nao === undefined).length, false, 'não há arrumação, com o dado onde for');
{
  // a frase inteira riscada «não conta»: as que sobram se cumprem
  const t = DADO.flatMap((d) => ECO.filter((e) => !mesmo(d, e) && (d.muda !== undefined || e.muda !== undefined)).flatMap((e) => LOUSA.filter((l) => FR.every((f, i) => i === d.muda || i === e.muda || dizVerdade(f, ondeDe(l), d.em, i === d.nao || i === e.nao))).map((l) => ({ d, e, l }))));
  linha('risca a frase inteira que atrapalha, e crê que ela já não conta', t.length, t.some((s) => abre(s)), 'nenhuma abre: a riscada não diz verdade');
}
for (const x of LIN) note(`${String(x.n).padStart(4)} ${x.n === 1 ? 'resposta ' : 'respostas'} · ${x.nome}${x.nota ? ` · ${x.nota}` : ''}`);
check(LIN.every((x) => !x.passa), 'em nenhuma delas a resposta certa está entre as que ele tentaria: cada ideia é necessária');
check(!lista(FR, com(0)).length, 'as duas frases COM DADO não se cumprem sem um DADO numa das salas, risque ele o que riscar (são confirmadas)');
const cegas = salta.length * 5; // (e se, sem saber por quê, também variar onde fica o dado: na mão, cravado, ou no chão de cada sala)
check((cegas / 2) * montar >= 3600, `quem salta o DADO e, sem saber por quê, também muda o dado de lugar: ${cegas} tentativas possíveis, ${min((cegas / 2) * montar)} em média (pedido: 1 h)`);

console.log('4. A sorte e a força bruta');
const util = SIT.filter((s) => s.d.muda === undefined && s.e.muda === undefined).length;
check(1 / util <= 1e-3, `uma tentativa ao acaso acerta 1 vez em ${SIT.length}; sem contar as frases riscadas inteiras, 1 em ${util} (a régua: no máximo 1 em 1.000)`);
const T = { acaso: SIT.length * montar, ideal: (util / 2) * montar };
note(`uma tentativa custa ~${montar} s, porque a recusa devolve tudo`);
check(T.ideal >= 5 * K.pensar, `quem já descobriu os NÃOs e testa em ordem, sem ler: ${min(T.ideal)} em média; ao acaso, ${min(T.acaso)}; pensar, ~${min(K.pensar)} (${(T.ideal / K.pensar).toFixed(0)} vezes; a régua pede 5)`);

console.log('5. Os arremessos tortos e os rebotes');
{
  // as caixas como a sala as faz: a palavra (inscription.ts), a frase (c6kit.ts, `frase`) e o NÃO dela, um dedo mais para fora (`tiraNao`)
  const px = S.letra / CELL;
  const larg = (w) => ((semONao(w) ? 2 : 1) * CELL + 2 * PAD) * px;
  const alt = (CELL + 2 * PAD) * px;
  const caixaDe = (n, o, a, b, y0, y1, d0, d1) => (n[0] ? [o[0] + d0, y0, o[1] - b, o[0] + d1, y1, o[1] - a] : [o[0] + a, y0, o[1] + d0, o[0] + b, y1, o[1] + d1]);
  const salas = S.celas.map((c) => {
    const { p, n } = c.frases;
    const cs = [];
    const alvos = [];
    FR.filter((f) => f.cela === c.n).forEach((f, k) => {
      const y = S.altura[k];
      const ws = palavras(f);
      const tot = ws.reduce((a, w) => a + larg(w), 0) + S.letra * 0.55 * (ws.length - 1);
      let u = -tot / 2;
      cs.push({ id: f.id, conf: !!f.conf, c: caixaDe(n, p, u - 0.1, -u + 0.1, y - alt / 2 - 0.12, y + alt / 2 + 0.12, 0, 0.075) });
      const no = (x) => (n[0] ? [p[0] + 0.015, y, p[1] - x] : [p[0] + x, y, p[1] + 0.015]);
      let tem = false;
      for (const w of ws) {
        const l = larg(w);
        if (semONao(w)) {
          tem = true;
          cs.push({ id: `${f.id}.nao`, conf: !!f.conf, c: caixaDe(n, p, u, u + l / 2, y - alt / 2, y + alt / 2, 0, 0.155) });
          alvos.push({ id: `${f.id}.nao`, p: no(u + l / 4) }, { id: f.id, p: no(-tot / 2 + larg(ws[0]) / 2) });
        }
        u += l + S.letra * 0.55;
      }
      if (!tem) alvos.push({ id: f.id, p: no(0) });
    });
    return { c, cs, alvos };
  });
  // a física do dado do NÃO (engine/constants.ts, PHYS 6) numa caixa: a sala; devolve [em que se cravou, quantas vezes bateu antes]
  const [V, UP, G, RES, FR0, RD] = [15, 0.03, 6, 0.35, 4, 0.22];
  const voa = (q, de, w0) => {
    const [x0, z0, x1, z1] = q.c.rect;
    const E = S.parede;
    const cx = q.c.vao[0] === 'E' ? [X0, z0 + E, x1 - E, Z1] : [x0 === X0 ? X0 : x0 + E, z0, x1 === X1 ? X1 : x1 - E, z1 - E];
    const naBoca = (p) => (q.c.vao[0] === 'E' ? p[2] > q.c.vao[1] && p[2] < q.c.vao[2] : p[0] > q.c.vao[1] && p[0] < q.c.vao[2]) && p[1] < S.vao.alto;
    const p = [...de];
    const w = [...w0];
    const dt = 1 / 60;
    let bateu = 0;
    for (let s = 0; s < 400; s++) {
      const b = [0, 1, 2].map((i) => p[i] + w[i] * dt);
      const t = primeira(q.cs.map((o) => ({ id: o.id, caixa: o.c, confirmado: o.conf })), [], p, b, RD);
      if (t && t.como === 'crava') return [t.id, bateu];
      w[1] -= G * dt;
      for (let i = 0; i < 3; i++) p[i] += w[i] * dt;
      let chao = false;
      const lim = [[cx[0], cx[2]], [0, S.alto], [cx[1], cx[3]]];
      for (let i = 0; i < 3; i++) {
        const [lo, hi] = lim[i];
        const sai = (q.c.vao[0] === 'E' && i === 0) || (q.c.vao[0] === 'S' && i === 2);
        if (p[i] < lo + RD) (p[i] = lo + RD), w[i] < 0 && ((w[i] *= -RES), bateu++), i === 1 && (chao = true);
        else if (p[i] > hi - RD) {
          if (sai && naBoca(p)) return ['fora', bateu]; // (saiu pelo vão)
          (p[i] = hi - RD), w[i] > 0 && ((w[i] *= -RES), bateu++);
        }
      }
      if (chao) (w[0] *= Math.exp(-FR0 * dt)), (w[2] *= Math.exp(-FR0 * dt));
      if (Math.hypot(...w) < 0.45) break;
    }
    return ['chao', bateu];
  };
  let sd = 6;
  const rnd = () => (sd = (sd * 48271) % 2147483647) / 2147483647;
  const gau = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
  const RAD = Math.PI / 180;
  const uni = (v) => { const m = Math.hypot(...v); return v.map((x) => x / m); };
  const olho = (q) => {
    const { p, n } = q.c.frases;
    const [d, l] = [1.6 + rnd() * 2.6, (rnd() - 0.5) * 2.2];
    return n[0] ? [p[0] + d, 1.6, p[1] + l] : [p[0] + l, 1.6, p[1] + d];
  };
  // um arremesso: a direção do olhar, a auto-mira (o alvo mais perto dela, dentro do cone), a mão
  const joga = (q, o, dir, cone) => {
    const [yaw, pit] = [Math.atan2(dir[0], dir[2]), Math.asin(dir[1])];
    const m = [o[0] + dir[0] * 0.6 - Math.cos(yaw) * 0.3, o[1] + dir[1] * 0.6 - 0.2, o[2] + dir[2] * 0.6 + Math.sin(yaw) * 0.3];
    let best = null;
    for (const a of q.alvos) {
      const v = uni([0, 1, 2].map((i) => a.p[i] - o[i]));
      const g = Math.acos(Math.min(1, v[0] * dir[0] + v[1] * dir[1] + v[2] * dir[2]));
      if (g < cone * RAD && (!best || g < best.g)) best = { g, a };
    }
    let w = [dir[0] * V, Math.sin(pit) * V + UP * V, dir[2] * V];
    if (best) {
      const d = [0, 1, 2].map((i) => best.a.p[i] - m[i]);
      const h = Math.hypot(d[0], d[2]);
      const t = h / V;
      w = [(d[0] / h) * V, d[1] / t + (G * t) / 2, (d[2] / h) * V];
    }
    return voa(q, m, w);
  };
  const N = 3000;
  const LINHAS = [['mouse', 1, 6], ['controle', 2.5, 9], ['toque', 3, 9]];
  const pior = {};
  for (const [nome, erro, cone] of LINHAS) {
    const c = { certo: 0, frase: 0, outra: 0, nada: 0, rebote: 0 };
    for (const q of salas)
      for (const a of q.alvos.filter((x) => x.id.endsWith('.nao') && !q.cs.find((y) => y.id === x.id).conf))
        for (let k = 0; k < N; k++) {
          const o = olho(q);
          const v = uni([0, 1, 2].map((i) => a.p[i] - o[i]));
          const [y, t] = [Math.atan2(v[0], v[2]) + (gau() * erro * RAD) / Math.cos(Math.asin(v[1])), Math.asin(v[1]) + gau() * erro * RAD];
          const [id, b] = joga(q, o, [Math.sin(y) * Math.cos(t), Math.sin(t), Math.cos(y) * Math.cos(t)], cone);
          if (id === a.id) c.certo++;
          else if (id === 'chao' || id === 'fora') c.nada++;
          else if (b) c.rebote++;
          else if (a.id.startsWith(id)) c.frase++;
          else c.outra++;
        }
    const n = Object.values(c).reduce((x, y) => x + y, 0);
    const pc = (x) => `${((100 * x) / n).toFixed(1)}%`;
    pior[nome] = 1 - c.certo / n;
    note(`${nome} (mão com ${erro}° de erro): no NÃO que ele quis ${pc(c.certo)} · na frase inteira ${pc(c.frase)} · noutra frase ${pc(c.outra)} · por rebote ${pc(c.rebote)} · em nada ${pc(c.nada)}`);
  }
  check(pior.mouse < 0.02 && pior.controle < 0.05 && pior.toque < 0.08, 'mirando um NÃO, o dado vai a ele: erra menos de 2% no mouse, 5% no controle, 8% no toque');
  // o rebote: quem mira uma frase CONFIRMADA (quica) ou joga o dado à toa na sala
  for (const [nome, qual] of [['mirando uma confirmada', 1], ['jogando à toa', 0]]) {
    const c = {};
    let n = 0;
    for (const q of salas)
      for (let k = 0; k < N * 2; k++) {
        const o = olho(q);
        const cf = q.alvos.filter((x) => q.cs.find((y) => y.id === x.id).conf);
        const a = cf[Math.floor(rnd() * cf.length)];
        const v = qual ? uni([0, 1, 2].map((i) => a.p[i] - o[i])) : uni([gau(), gau() * 0.5, gau()]);
        const [id, b] = joga(q, o, v, 9);
        const r = id === 'chao' || id === 'fora' ? id : b ? 'rebote' : 'direto';
        c[r] = (c[r] ?? 0) + 1;
        n++;
      }
    note(`${nome}: ${Object.entries(c).map(([k, x]) => `${{ chao: 'cai no chão', fora: 'sai pelo vão', rebote: 'crava-se de rebote', direto: 'crava-se direto' }[k]} ${((100 * x) / n).toFixed(1)}%`).join(' · ')}`);
    if (qual) check((c.rebote ?? 0) / n < 0.05, 'quicar numa confirmada quase nunca crava o dado noutra frase (menos de 5%)');
  }
}

console.log('6. As palavras');
{
  const V = vocabulario();
  const forte = (w) => !!V.get(w)?.fortes;
  const pede = [...new Set([...FR.flatMap(palavras), ...S.porta.palavras, 'sala', 'n1', 'n2', 'n3'])];
  const aqui = { sem: 'o relevo com figura, no fundo da sala', fora: 'o relevo com figura, no fundo da sala', com: 'SEM sem o NÃO (o relevo o mostra quando se risca) e as duas frases confirmadas COM DADO' };
  const mal = pede.filter((w) => !aqui[w] && !forte(w));
  check(!mal.length, `as palavras que a sala exige já têm achado forte (${pede.filter((w) => !aqui[w]).join(', ')})${mal.length ? `; FALTAM ${mal}` : ''}`);
  for (const [w, o] of Object.entries(aqui)) note(`${w.toUpperCase()}: ${o}`);
  check(FR.every((f) => !f.conf || f.diz === 'com' || semONao(f.diz)) && semONao('sem') === 'com' && semONao('fora') === 'dentro', 'SEM sem o NÃO diz COM; FORA, DENTRO');
  check(![...FR.flatMap(palavras), ...S.porta.palavras].includes('dentro'), 'DENTRO não está escrito em frase nenhuma: o título PENSAR (DIZER + DENTRO) mostra a metade de FORA, mas não diz de que frase tirar o NÃO, nem que se tira');
  const dura = [...FR.flatMap(palavras), ...S.porta.palavras, ...S.laminas.flatMap((l) => l.palavras)];
  check(!dura.some((w) => ['voce', 'casa', 'crime', 'pena', 'condenado', 'sentenca', 'escrivao', 'lancar', 'denovo', 'perg', 'nunca', 'atravessar'].includes(w)), 'nada da acusação nem dos finais está talhado na sala (CONDENADO está a giz, com a figura)');
  const mudas = S.laminas.flatMap((l) => l.palavras).filter((w) => S.coisas.includes(w));
  check(!mudas.length, 'nenhuma lâmina fala das quatro coisas da lousa: o cenário não parece pista');
}

console.log('7. A ficha da régua');
{
  const f = { I: 3, O: 2, M: 2, Inf: 2, F: T.ideal >= 5 * K.pensar && 1 / util <= 1e-3 ? 3 : 1 };
  const t = Object.values(f).reduce((a, b) => a + b, 0);
  check(t >= 10 && f.F === 3, `I ${f.I} · O ${f.O} · M ${f.M} · Inf ${f.Inf} · F ${f.F} = ${t}: faixa 3 (10 a 12)`);
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
