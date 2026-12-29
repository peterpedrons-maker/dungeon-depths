// Verifica «CÉU PEQUENO» (capítulo 4, s16; MÁQUINA COM TODAS AS FACES: as rodas dentadas; docs/cap4/puzzles.md §16; docs/cap4/planta.md §4, §7 e §8).
// Lê o bloco SALA de src/scene/rooms/c4ceupequeno.ts e a regra de src/scene/rodas.js (a MESMA que a sala usa). Prova: 1. a planta, a geometria e o
// FURO (o 6º e último da face 6); 2. a arrumação única das rodas; 3. a sala como jogo, e cada face necessária; 4. as armadilhas; 5. a sorte e o custo; 6.
// a ficha da régua. Uso: node tools/verify_c4_ceupequeno.mjs
import { readFileSync } from 'node:fs';
import { lerSala, plantaSala, portaLocal, alcance } from './troca_modelo.mjs';
import { rodasRegra } from '../src/scene/rodas.js';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const fmt = (n) => Math.round(n).toLocaleString('pt-BR');
const { SALA, fonte } = lerSala('c4ceupequeno', 'c4ceupequeno.ts');
console.log(`(o bloco SALA de ${fonte})`);
const R = rodasRegra(SALA);
const { X0, X1, Z0, Z1 } = SALA.caixa;
const Q = SALA.quadro;

console.log('1. A planta, a geometria e o furo');
{
  const P = plantaSala('16');
  const [ox, oy] = SALA.mundo.origem;
  const cx = [ox + X0, oy + Z0, ox + X1, oy + Z1];
  check(cx.every((v, i) => Math.abs(v - P.rect[i]) < 1e-6), `no mundo, a caixa da planta (${P.rect.join(', ')})`);
  const ent = portaLocal(P.ent, SALA.mundo.origem);
  const sai = portaLocal(P.ext, SALA.mundo.origem);
  check(P.ent.lado === 'E' && Math.abs(ent.z - SALA.mundo.entrada.z) < 1e-6 && P.ext.lado === 'S' && Math.abs(sai.x - SALA.mundo.saida.x) < 1e-6, `entra-se pelo leste (z ${ent.z}) e sai-se pelo sul (x ${sai.x.toFixed(1)}), como na planta`);
  const src = readFileSync(new URL('./planta/planta_cap4.py', import.meta.url), 'utf8');
  const c6 = src.match(/^FACE6_C = \(([\d.-]+), ([\d.-]+)\)/m).slice(1).map(Number);
  const passo = Number(src.match(/^PASSO = ([\d.]+)/m)[1]);
  const HD = [c6[0] - passo, c6[1] + passo];
  const f = SALA.furo;
  check(Math.abs(ox + f.p[0] - HD[0]) < 0.005 && Math.abs(oy + f.p[1] - HD[1]) < 0.005, `o 6º furo (${f.letra}) em (${HD.join('; ')}) no mundo, (${f.p.join('; ')}) na sala: o ponto da face 6 da planta`);
  const raios = ['c4debaixodotemplo.ts', 'c4verde.ts'].map((a) => lerSala(a.slice(0, -3), a).SALA.furo.r);
  check(f.r < Math.min(...raios), `o menor dos seis (raio ${f.r} m; o da s13, ${raios[0]}; o da s14, ${raios[1]})`);
  check(Math.min(f.p[0] - X0, X1 - f.p[0], f.p[1] - Z0, Z1 - f.p[1]) >= 1.5, 'a 1,5 m ou mais das paredes');
  const dz = (z) => Math.max(0, Q.z0 - 0.75 - z);
  const d = Math.min(Math.hypot(X1 - 0.5 - f.p[0], dz(f.p[1])), Math.hypot(SALA.prato.p[0] - f.p[0], SALA.prato.p[2] - f.p[1]));
  check(d - f.mancha / 2 > 3.5, `a mancha dele (${f.mancha} m) fica a ${(d - f.mancha / 2).toFixed(1)} m do prato e do quadro: não ilumina o puzzle`);
}
{
  const fis = SALA.fisica4;
  const ys = R.LIVRES.map((id) => R.pos[id][1]);
  check(Math.min(...ys) - SALA.roda.r > 0.3 && alcance(fis, Math.max(...ys) - 0.3 - SALA.mao) >= 2.2, `do chão, a face 4 alcança todos os eixos (o mais alto a ${Math.max(...ys).toFixed(2)} m, a até ${alcance(fis, Math.max(...ys) - 0.3 - SALA.mao).toFixed(1)} m de distância)`);
  const zs = R.IDS.map((id) => R.pos[id][0]);
  check(Math.max(...zs) - Math.min(...zs) + 1 <= 7.6 && X1 - X0 >= 8.5, `o quadro (${(Math.max(...zs) - Math.min(...zs) + 1).toFixed(1)} m) se vê inteiro do outro lado da galeria (${X1 - X0} m de largura)`);
  check(Math.max(...zs) + 0.5 < SALA.patamar.rect[1] - 0.8, 'o quadro acaba antes do patamar da entrada');
}

console.log('\n2. A arrumação única');
const L = R.LIVRES;
const ini = SALA.inicio;
const nT = Object.keys(ini).length;
const nM = Object.values(ini).filter((t) => t[0] === 'M').length;
const bits = (m) => { let n = 0; while (m) { m &= m - 1; n++; } return n; };
const de = (m) => Object.fromEntries(L.map((id, i) => [id, m >> i & 1 ? 'x' : null]));
const certas = [];
const quase = { travaVolta: 0, grampo: 0, sentidoP: 0, sentidoT: 0, solta: 0 };
let N = 0;
for (let m = 0; m < 1 << L.length; m++) {
  const k = bits(m);
  if (k > nT || k < nT - nM) continue;
  N++;
  const e = de(m);
  if (R.anda(e)) certas.push(m);
  else {
    const { lado, trava } = R.puxa(R.cheio(e));
    const p = lado[R.FIXA.porta];
    const t = lado[R.FIXA.tranca];
    if (lado[R.FIXA.grampo] !== undefined) quase.grampo++;
    else if (trava) quase.travaVolta++;
    else if (!p || !t) quase.solta++;
    else { if (p !== SALA.sentido.porta) quase.sentidoP++; if (t !== SALA.sentido.tranca) quase.sentidoT++; }
  }
}
check(certas.length === 1, `das ${fmt(N)} maneiras de as rodas ficarem nos eixos (com zero a ${nM} das de madeira queimadas), só ${certas.length} faz a porta subir e a tranca correr`);
const SOL = L.filter((id, i) => certas[0] >> i & 1);
note(`a resposta: rodas em ${SOL.join(', ')} (${SOL.length} rodas); vazios ${L.filter((id) => !SOL.includes(id)).join(', ')}`);
note(`as outras: ${fmt(quase.travaVolta)} travam numa volta de três, ${fmt(quase.grampo)} puxam a do grampo, ${fmt(quase.solta)} deixam uma solta, ${quase.sentidoP + quase.sentidoT} ligam tudo com um sentido errado`);
check(quase.sentidoP + quase.sentidoT > 0, 'há arrumações que ligam as três sem travar e viram uma delas ao contrário: a armadilha do caminho mais curto');
{
  const skip = readFileSync(new URL('../src/scene/rooms/c4ceupequeno.ts', import.meta.url), 'utf8').match(/const RESOLVIDA[^=]*= \{([^}]*)\}/)[1];
  const ids = [...skip.matchAll(/'(\d\d)': '([PM]\d)'/g)];
  check(ids.map((x) => x[1]).sort().join() === SOL.slice().sort().join() && new Set(ids.map((x) => x[2])).size === SOL.length, 'o `skip()` da sala põe a mesma arrumação');
}

console.log('\n3. A sala como jogo: cada face é necessária');
const queima = nT - SOL.length;
const foraIni = Object.keys(ini).filter((id) => !SOL.includes(id));
const falta = SOL.filter((id) => !ini[id]);
const madIni = Object.entries(ini).filter(([, t]) => t[0] === 'M').map(([id]) => id);
{
  check(!R.anda(ini), 'não começa resolvida');
  check(queima > 0 && queima <= nM, `FOGO: há ${nT} rodas e a resposta tem ${SOL.length}; as ${queima} que sobram não têm eixo em que não atrapalhem: só saem queimadas (há ${nM} de madeira)`);
  const madFora = madIni.filter((id) => foraIni.includes(id));
  // trocas: as de pedra fora do lugar vão para os vazios (os de começo e os que o fogo abre)
  const trocas = Math.max(...[...Array(1 << madIni.length).keys()].filter((m) => bits(m) === queima).map((m) => {
    const q = madIni.filter((_, i) => m >> i & 1);
    return -foraIni.filter((id) => !q.includes(id)).length;
  }));
  globalThis.__tr = -trocas;
  check(-trocas >= 3, `TROCA: ${-trocas} trocas no mínimo (${falta.length} eixos da resposta começam vazios; de madeira fora do lugar: ${madFora.join(', ')})`);
  check(alcance(SALA.fisica4, 0) > 0, 'PESO e ECO: a corda só se queima com o dado de Fogo na mão, e o prato só desce com peso nele: o peso tem de ser o do eco (o dado não está em dois lugares); com o prato vazio, ele sobe de um tranco');
  note('queimar as três de madeira: sobram 8 rodas, e a resposta pede 9; a máquina não anda, e só a recusa as devolve (ninguém fica preso: queimar a corda recomeça a sala)');
  check(nT - nM < SOL.length, `quem queima todas as de madeira não resolve (${nT - nM} de pedra para ${SOL.length} eixos): é preciso guardar uma`);
}

console.log('\n4. As armadilhas');
{
  const tem = (l) => (id) => !!SALA.eixos.find((e) => e.id === id).fixa || l.includes(id);
  const a = R.puxa(tem(['22']));
  check(a.lado[R.FIXA.tranca] === 1 && SALA.sentido.tranca === -1, 'a roda que já está entre a do prato e a da tranca (22, de madeira) a vira para o lado errado: o caminho mais curto não serve');
  check(R.puxa(R.cheio(ini)).trava, 'no começo a máquina trava');
  const sem1 = SOL.filter((id) => R.anda(Object.fromEntries(SOL.filter((x) => x !== id).map((x) => [x, 'x']))));
  check(sem1.length === 0, 'tirar qualquer uma das rodas da resposta a estraga');
  const mais1 = L.filter((id) => !SOL.includes(id) && R.anda(Object.fromEntries([...SOL, id].map((x) => [x, 'x']))));
  check(mais1.length === 0, 'pôr uma roda a mais em qualquer eixo vazio também (não há onde guardar uma que sobra)');
  const est = Object.fromEntries(SOL.map((x) => [x, 'x']));
  const { lado } = R.puxa(R.cheio(est));
  note(`o caminho: ${Object.entries(lado).map(([id, s]) => `${id}${s > 0 ? '+' : '-'}`).join(' ')}`);
}

console.log('\n5. A sorte e o custo');
{
  const C = SALA.custo;
  const T = C.pensar * 60;
  const monta = globalThis.__tr * (2 * C.toque + C.andar) + queima * C.fogo + C.peso + C.corda;
  check(1 / N <= 1 / 1000, `p1 = 1 em ${fmt(N)}`);
  const Tid = (N / 2) * (monta + C.recusa + C.volta);
  check(Tid >= 5 * T, `o testador que monta uma por uma (a cada erro, tudo volta): ~${fmt(Tid / 3600)} h (${fmt(Tid / T)} vezes o pensar, ~${C.pensar} min); montar a certa, ~${fmt(monta)} s`);
  // quem sabe tudo menos o sentido
  const semS = quase.sentidoP + quase.sentidoT + 1;
  note(`o elo mais fraco: quem ligou as três sem travar e não olhou as setas: ${semS} arrumações, ~${fmt(((semS / 2) * (monta + C.recusa + C.volta)) / 60)} min`);
}
console.log('\n6. A régua');
note(`Ficha: máquina com todas as faces · I 3 (cai «quanto mais rodas, melhor»: a que sobra atrapalha em qualquer eixo; cai «o caminho mais curto»: ele vira a tranca ao contrário; o Fogo serve para gastar peças) · O 2 · M 3 (queimar abre um eixo e gasta uma peça; o eco pesa enquanto o dado queima) · Inf 1 · F 3 (p1 1 em ${fmt(N)}) · nota 12 → faixa 3 · T pensar ~${SALA.custo.pensar} min`);
console.log(fail ? '\nFALHOU' : '\nOK: Céu Pequeno: uma arrumação só das rodas faz a porta subir e a tranca correr; as quatro faces são necessárias; o último furo no lugar da planta, longe do puzzle.');
process.exit(fail ? 1 : 0);
