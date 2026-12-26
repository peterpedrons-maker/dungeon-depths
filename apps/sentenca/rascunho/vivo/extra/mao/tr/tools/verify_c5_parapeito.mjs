// Verifica o «PARAPEITO» (capítulo 5, s12; o dado que desce o abismo; docs/cap5/puzzles.md §12). Lê o bloco SALA da sala (src/scene/rooms/c5parapeito.ts) e usa a MESMA
// regra do jogo (src/scene/parapeitoRegra.js). A pista, o que se vê da beira e o desenho das calhas são do verify_c5_pista12.mjs; aqui, a sala.
// Prova: 1. a planta e os pontos, contra a ficha; 2. a galeria se anda e o púlpito se alcança; 3. uma resposta só, e um segredo só; 4. o erro não conta nada;
// 5. nem da escada nem do púlpito se vê o sul; 6. a sorte e a força bruta; 7. as palavras; 8. a ficha.
// Uso: node tools/verify_c5_parapeito.mjs
import { readFileSync } from 'node:fs';
import { ABISMO, CALHAS, descida, ENSAIO, NOS, NOS_ENSAIO, onde, T_AGUA, T_JULGA, trilha, VEL, veredito } from '../src/scene/parapeitoRegra.js';
import { chega, lerSala, plantaJogo, vocabulario } from './entao_modelo.mjs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const le = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const { SALA, fonte } = lerSala('c5parapeito');
console.log(`(o bloco SALA de ${fonte})`);
const C = JSON.parse(le('docs/cap5/puzzles.md').match(/<!-- CALHAS:s12 -->\s*```json\s*([\s\S]*?)```/)[1]);
const [AX, AY, AZ] = SALA.do_abismo;
const G = SALA.galeria;
const E = SALA.escada;
const P = SALA.pulpito;
const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));

console.log('1. A planta e os pontos');
{
  const j = plantaJogo('Parapeito');
  const o = SALA.mundo.origem;
  check(!!j && j.x === o[0] && j.z === o[1] && j.y === SALA.planta.nivel && j.saida.join() === `B,${SALA.mundo.saida.x}` && j.entrada.join() === `R,${SALA.mundo.entrada.z}`, 'a origem, a altura, a entrada (leste) e a saída (norte) são as da planta');
  const q = SALA.caixa;
  check(q.X1 - q.X0 === 17 && q.Z1 - q.Z0 === 12, 'a caixa é a da planta: 17 x 12 m');
  check(52 + 0 === o[0] + AX && 106 === o[1] + AZ && -128 === SALA.planta.nivel + AY, 'a galeria cai no lugar certo do abismo');
  check(C.pontos.length === Object.keys(NOS).length && C.pontos.every((p) => NOS[p.id]?.join() === p.p.join()), `os ${C.pontos.length} pontos da regra (os que o abismo desenha) são os da ficha`);
  const f = (t) => t.map((x) => x.join('>')).sort().join();
  check(f(C.calhas) === f(CALHAS) && C.comeco === ABISMO.comeco && C.pontos.filter((p) => p.quebrada).map((p) => p.id).sort().join() === [...ABISMO.partidas].sort().join(), `e as ${CALHAS.length} calhas, com o lado de cada saída`);
  check(/import \{ CALHAS, NOS \} from '\.\/parapeitoRegra'/.test(le('src/scene/abismo.ts')), 'o abismo desenha destes mesmos pontos');
  check(C.resposta.join() === SALA.resposta.join(), 'a resposta da sala é a da ficha');
}

console.log('2. A galeria');
const degrau = (E.xBaixo - E.xAlto) / E.n;
const altoEm = (x) => 11 + ((P.y - 11) * Math.min(E.n, Math.max(0, Math.floor((E.xBaixo - x) / degrau) + 1))) / E.n;
{
  const sobe = (P.y - 11) / E.n;
  check(sobe <= 0.24 && degrau >= 0.24, `a escada: ${E.n} degraus de ${(sobe * 100).toFixed(1)} por ${(degrau * 100).toFixed(0)} cm`);
  let livre = 9;
  for (let x = E.xAlto - 1; x < E.xBaixo; x += 0.05) livre = Math.min(livre, (x < G.ate ? G.teto_oeste : G.teto) - altoEm(x));
  check(livre >= 2.2, `na escada e no púlpito sobram ${livre.toFixed(2)} m de altura`);
  const L = ABISMO.comeco;
  const [lx, , lh] = NOS[L];
  check(Math.abs(lh + 128 - P.y - 0.35) < 1e-6 && Math.abs(lx - 52 - P.fresta[0]) < 0.3, 'a calha começa 35 cm acima dos pés do púlpito, na fresta');
  // andar: a planta da galeria e da sala, com o que segura o jogador (raio 0,3), nas coordenadas da sala
  const gx = (x) => x + AX;
  const gz = (z) => z + AZ;
  const [a0, a1] = [SALA.arco.x - SALA.arco.w / 2, SALA.arco.x + SALA.arco.w / 2];
  const caixa = { X0: gx(G.x0), X1: 8.5, Z0: gz(0), Z1: 0 };
  const paredes = [
    [caixa.X0 - 1, gz(-1), caixa.X1 + 1, gz(G.limite)], [caixa.X0 - 1, gz(G.z1), a0, -12], [a1, gz(G.z1), 9, -12], [caixa.X0 - 1, -12.1, -8.5, 1], [gx(G.x1), gz(-1), 9, gz(G.z1)],
    [gx(E.xAlto), gz(E.z0) - 0.02, gx(E.xBaixo) - 0.25, gz(E.z0) + 0.12], [gx(P.x1) - 0.14, gz(G.z0), gx(P.x1), gz(E.z0)], [-0.7, -12, 5.9, -11.45],
  ];
  const vai = chega(caixa, paredes, [7.5, -10]);
  const alvos = { 'a lousa de onze': [SALA.lousa.x, -1.3], 'a lousa pequena': [SALA.lousinha.x, -11], 'a janela': [gx(3.7), gz(1.2)], 'o vão pequeno': [gx(P.x1) + 0.7, gz(1.4)], 'o púlpito': [gx(P.fresta[0]), gz(1.4)], 'a boca do tobogã': [gx(8), gz(1.2)] };
  for (const [n, p] of Object.entries(alvos)) check(vai(p), `chega-se a pé: ${n}`);
  check(dist([gx(P.fresta[0]), gz(G.limite + 0.3)], [gx(P.fresta[0]), gz(G.z0)]) < 1, 'do púlpito, a fresta fica à mão');
  check(G.limite + 0.3 >= C.janela.zMin - 1e-9 && G.x0 >= -1.6 && 52 + G.x0 > 50 && 106 + G.z1 < 110, `ninguém chega a menos de ${C.janela.zMin} m da face da rocha, e a galeria cabe nos 4 m de rocha entre a sala e o abismo`);
}

console.log('3. As respostas');
const N = ABISMO.palavras;
const todas = Array.from({ length: 1 << N }, (_, b) => Array.from({ length: N }, (_, i) => ((b >> i) & 1 ? 'abaixo' : 'acima'))).map((pal) => ({ pal, tr: trilha(ABISMO, pal) }));
const quais = (v) => todas.filter((x) => veredito(x.tr.braseiros.length) === v);
{
  const boas = quais('quatro');
  check(SALA.lousa.n === N && boas.length === 1 && boas[0].pal.join() === SALA.resposta.join(), `das ${todas.length} filas de ${N} palavras, ${boas.length} acende os quatro: ${SALA.resposta.join(' ').toUpperCase()}`);
  check(boas[0].tr.usadas === N, 'e gasta as onze');
  const troca = SALA.resposta.map((w, i) => veredito(trilha(ABISMO, SALA.resposta.map((x, k) => (k === i ? (w === 'acima' ? 'abaixo' : 'acima') : x))).braseiros.length));
  check(troca.every((v) => v !== 'quatro') && troca.filter((v) => v === 'um').length === 1 && troca[7] === 'um', 'trocada qualquer uma das onze, a boca não se abre (a oitava trocada é a descida do vão pequeno; as outras dez, a Casa recusa)');
  const um = quais('um');
  check(um.length === 2 && um.every((x) => x.tr.usadas === N - 1 && x.tr.braseiros[0] === 'A') && um.some((x) => x.pal.join() === SALA.segredo.join()), `UM braseiro só: ${um.length} filas, a mesma descida (gasta dez palavras; a última não importa): ${SALA.segredo.slice(0, 10).join(' ').toUpperCase()}`);
  check(um[0].tr.via.slice(0, 11).join() === boas[0].tr.via.slice(0, 11).join(), 'o segredo pede o mesmo sul: só o acha quem já o sabe');
  const en = Array.from({ length: 4 }, (_, b) => [b & 1 ? 'abaixo' : 'acima', b & 2 ? 'abaixo' : 'acima']).filter((p) => trilha(ENSAIO, p).braseiros.length);
  check(en.length === 1 && en[0].join() === SALA.ensaio.join(), `a calha pequena: uma das 4 (${SALA.ensaio.join(' ').toUpperCase()}); é a demonstração, não o puzzle`);
  const T0 = NOS_ENSAIO.T0;
  check(ENSAIO.calhas.every(([a, b]) => NOS_ENSAIO[b][1] < NOS_ENSAIO[a][1] && NOS_ENSAIO[b][0] < NOS_ENSAIO[a][0]) && T0[1] - SALA.patamar.y < 1.5, 'ela desce sempre, e começa à mão de quem está no patamar');
  // ela ensina as duas coisas que a grande cobra: cada bifurcação gasta uma palavra, e a de baixo não é a certa por ser a de baixo
  check(trilha(ENSAIO, ['abaixo', 'abaixo']).usadas === 1, 'quem erra na primeira não gasta a segunda: vê-se ali que a palavra é da bifurcação a que se CHEGA');
}

console.log('4. O que o erro conta');
{
  const sul = todas.filter((x) => x.tr.partida);
  const ponto = (x, t) => onde(descida(x.tr), t).map((v) => v.toFixed(3)).join();
  const um = [...new Map(sul.map((x) => [x.tr.via.join(), x])).values()];
  const aguas = new Set(um.map((x) => descida(x.tr).find((p) => p[2] === 'agua')[0].toFixed(3)));
  check(aguas.size === 1, `errar no sul: ${um.length} caminhos errados, e a água se ouve sempre aos ${[...aguas][0]} s`);
  const J0 = 7.5;
  check([J0, 9, 12, 15, 18, T_JULGA].every((t) => new Set(um.map((x) => ponto(x, t))).size === 1), 'e o que se vê passar na água, apagado, é sempre o mesmo caminho, à mesma hora');
  const fim = Math.max(...todas.map((x) => descida(x.tr).at(-1)[0]));
  check(fim <= T_JULGA, `toda descida acaba antes do julgamento (${fim.toFixed(1)} s de ${T_JULGA}): a hora dele não conta nada`);
  const c = descida(quais('quatro')[0].tr);
  note(`a certa: ${c.filter((p) => ABISMO.braseiros.includes(p[2])).map((p) => `${p[2]} aos ${p[0].toFixed(1)} s`).join(', ')}`);
}

console.log('5. O que se vê da escada e do púlpito');
{
  const src = le('src/scene/abismo.ts');
  const m = src.match(/s12: \{ c: V\(([-\d., ]+)\), n: \[0, -1\], w: ([\d.]+), h: ([\d.]+)/);
  const [cx, cy] = m[1].split(',').map(Number);
  const [w, h] = [+m[2], +m[3]];
  // (só pela janela; a boca do tobogã está tapada: a parede tem meio metro, e o lábio da janela sai 20 cm para fora: o mesmo modelo do verify_c5_pista12)
  const ve = (e, p) => {
    for (let i = -8; i <= 20; i++) {
      const z = G.z0 * (i / 20);
      const k = (z - e[2]) / (p[2] - e[2]);
      const a = z < 0 ? 0.3 : 0;
      const [x, y] = [e[0] + (p[0] - e[0]) * k, e[1] + (p[1] - e[1]) * k];
      if (Math.abs(x - cx) > w / 2 + a || y < cy - a || y > cy + h + a) return false;
    }
    return true;
  };
  const olhos = [];
  for (const pulo of [1.6, 2.4]) {
    for (let x = G.x0 + 0.3; x <= G.x1 - 0.3; x += 0.2) for (let z = G.limite + 0.3; z <= E.z0 - 0.3; z += 0.2) olhos.push([x, (x < P.x1 ? P.y : 11) + pulo, z]);
    for (let x = G.x0 + 0.3; x <= G.x1 - 0.3; x += 0.2) for (let z = E.z0 + 0.3; z <= G.z1 - 0.3; z += 0.15) olhos.push([x, altoEm(x) + pulo, z]);
  }
  const calha = (filtro) => todas.flatMap((x) => (filtro(x) ? descida(x.tr) : []));
  const uni = (ps) => [...new Map(ps.map((p) => [p[1].map((v) => v.toFixed(2)).join(), p[1]])).values()];
  const sul = uni(calha(() => true).filter((p) => p[1][2] > -4 && p[1][0] < -1.21 && p[1][0] > -10.32 && p[1][1] > 0)); // (dali em diante é a virada do canto, depois da última bifurcação do sul)
  const vis = sul.filter((p) => olhos.some((o) => ve(o, p) || ve(o, [p[0], p[1], p[2] - 0.2])));
  check(!vis.length, `da primeira bifurcação em diante, nem o sul nem o dado que cai se veem, de ${olhos.length} lugares da galeria, da escada e do púlpito, nem pulando (${sul.length} pontos)${vis.length ? `: ${vis.length}, ex. ${vis[0]}` : ''}`);
  const boia = descida(todas.find((x) => x.tr.partida).tr).filter((p) => p[0] >= T_AGUA && p[0] <= 7.5);
  check(boia.length === 2 && !boia.some((p) => olhos.some((o) => ve(o, p[1]))), 'o dado caído só aparece depois de os caminhos errados já serem um só');
  const janela = olhos.filter((o) => o[1] === 12.6);
  const alvo = onde(descida(todas.find((x) => x.tr.partida).tr), 17);
  check(janela.filter((o) => ve(o, alvo)).length > 30, `e, da janela, ele se vê passar (${janela.filter((o) => ve(o, alvo)).length} lugares)`);
  const br = ABISMO.braseiros.map((b) => [NOS[b][0] - 52, NOS[b][2] + 128 + 0.6, NOS[b][1] - 106]);
  check(janela.some((o) => br.every((p) => ve(o, p))), `os quatro braseiros se veem juntos de ${janela.filter((o) => br.every((p) => ve(o, p))).length} lugares da janela`);
}

console.log('6. A sorte e a força bruta');
let F = 0;
{
  const c = SALA.custo;
  const gx = (x) => x + AX;
  const gz = (z) => z + AZ;
  const anda = (...ps) => ps.slice(1).reduce((s, p, i) => s + dist(p, ps[i]), 0) / c.passo;
  const [lousa, arco, pe, topo, pul, jan] = [[SALA.lousa.x, -1.5], [SALA.arco.x, -12], [gx(E.xBaixo + 0.4), gz(2.95)], [gx(E.xAlto - 0.5), gz(2.95)], [gx(P.fresta[0]), gz(1.2)], [gx(3.6), gz(1.2)]];
  const ida = anda(lousa, arco, pe, topo, pul);
  const volta = anda(jan, arco, lousa);
  const seg = c.abrir + N * c.palavra + ida + c.soltar + T_JULGA + c.recusa + volta;
  note(`uma tentativa: escrever ${(c.abrir + N * c.palavra).toFixed(0)} s, ir ao púlpito ${ida.toFixed(0)} s, soltar e ver ${(c.soltar + T_JULGA).toFixed(0)} s, a recusa ${c.recusa.toFixed(0)} s, voltar ${volta.toFixed(0)} s = ${seg.toFixed(0)} s`);
  const p1 = 1 / todas.length;
  check(p1 <= 1e-3 && quais('um').length / todas.length <= 1e-3, `ao acaso: a porta, 1 em ${todas.length}; o segredo, 1 em ${todas.length / quais('um').length}`);
  // o melhor testador que não lê: o sul inteiro às cegas (a queda não diz qual palavra errou) e, com ele, o oeste, onde vê cada saída e cada braseiro
  const doSul = C.pontos.filter((p) => p.fork && p.id.startsWith('F')).length;
  const tent = ((1 << doSul) + 1) / 2;
  const h = (s) => `${Math.round(s / 60)} min`;
  const razao = (tent * seg) / c.pensar;
  check(razao >= 5, `quem já leu o oeste e adivinha o sul: ${1 << doSul} filas, ~${Math.round(tent)} tentativas = ${h(tent * seg)}, contra ~${h(c.pensar)} de pensar, voltar à beira e copiar (${razao.toFixed(1)} vezes)`);
  note(`quem não lê nada: 1 em ${todas.length} por tentativa, ~${Math.round(todas.length / 2)} tentativas = ${Math.round((todas.length / 2) * seg / 3600)} h; a tudo ACIMA e a tudo ABAIXO caem na água`);
  check([Array(N).fill('acima'), Array(N).fill('abaixo')].every((p) => trilha(ABISMO, p).partida), 'tudo ACIMA e tudo ABAIXO: a Casa recusa');
  const zig = [0, 1].map((k) => Array.from({ length: N }, (_, i) => ((i + k) % 2 ? 'abaixo' : 'acima')));
  check(zig.every((p) => trilha(ABISMO, p).partida), 'um sim, um não: também');
  if (p1 <= 1e-3 && razao >= 5) F = 3;
}

console.log('7. As palavras');
{
  const Voc = vocabulario();
  const tudo = [...new Set(Object.values(SALA.vergas).flat())];
  const mal = tudo.filter((w) => w !== 'seguir' && !Voc.get(w)?.fortes);
  check(!mal.length, `as três frases usam ${tudo.join(', ')}: já ensinadas${mal.length ? `; FALTAM ${mal.join()}` : ''} (ENTÃO é a face 5)`);
  check(/"teclas": \[[^\]]*"acima", "abaixo"/.test(le('src/scene/rooms/c5ferrovelho.ts')), 'ACIMA e ABAIXO são da s5 (as teclas da máquina)');
  check(Object.values(SALA.vergas).every((v) => v.at(-1) === 'conf'), 'toda frase de porta acaba em CONFIRMADO');
  check(![...tudo, 'acima', 'abaixo'].includes('alguem'), 'ALGUÉM (o título) não está em nenhuma');
  check(Voc.has('n4') && SALA.vergas.boca[1] === 'n4' && SALA.vergas.vao[1] === 'n1', 'a boca pede QUATRO; o vão pequeno, UM');
}

console.log('8. A ficha');
{
  const f = { I: 3, O: 2, M: 1, Inf: 3, F };
  const t = Object.values(f).reduce((a, b) => a + b, 0);
  check(t >= 10 && f.I >= 2 && f.O >= 2 && f.Inf >= 2 && F === 3, `I ${f.I} · O ${f.O} · M ${f.M} · Inf ${f.Inf} · F ${f.F} = ${t}: faixa 3 (10 a 12)`);
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
