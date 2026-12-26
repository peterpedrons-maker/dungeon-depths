// A SALA 15 DO CAPÍTULO 6, «Vinte Passos» (docs/cap6/puzzles.md §16). Node puro: a sala confere-se contra o modelo inteiro (tools/vintepassos_modelo.mjs), as TRÊS GARANTIAS têm cada
// uma o seu teste, e a FILA de verdade (src/scene/vintepassosRegra.js) corre com um relógio. Uso: node tools/verify_c6_vintepassos.mjs [--tudo: o modelo todo, cerca de 1 minuto]
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { anda, calada, julga, novaFila, ouve, par, troca, FALA, LAJE } from '../src/scene/vintepassosRegra.js';
import * as M from './vintepassos_modelo.mjs';
let fail = 0;
const ok = (c, m) => (console.log(`${c ? '  ✓' : '  ✗'} ${m}`), c || fail++);
const ler = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const src = ler('../src/scene/rooms/c6vintepassos.ts');
const S = JSON.parse(src.match(/const SALA = (\{[\s\S]*?\n\}); \/\/ fim da SALA/)[1]);
const tx = ler('../src/story/c6textos.ts');
const bloco = tx.slice(tx.indexOf('const C6_CONF'));
const listas = (s) => [...s.matchAll(/\[((?:'[a-z0-9]+'(?:, )?)+)\]/g)].map((m) => m[1].match(/[a-z0-9]+/g));
const campo = (n) => listas(bloco.match(new RegExp(`\\n  ${n}: (\\[.*)`))[1]);
const [porta, certa] = [campo('porta'), campo('certa')];
const [arco1, arco2, longe, estela] = ['arco1', 'arco2', 'entaipado', 'estela'].map((n) => campo(n)[0]);
const conf = Object.fromEntries([...bloco.slice(0, bloco.indexOf('};')).matchAll(/\n  ([a-z]+): (\[.*?\])/g)].map((m) => [m[1], listas(m[2])[0]]));
const parede = campo('parede')[0].map((k) => conf[k]);

console.log('1. As frases da sala são as do modelo');
const W = M.PAL;
const LUG = [0, 2, 4, 5, 6]; // (os cinco lugares que mudam, dos sete)
const daqui = (g) => { const p = porta.flat(); W.forEach((w, k) => (p[LUG[g[k]]] = w)); return p; };
ok(daqui(M.COMECO).join() === porta.flat().join(), `a porta, ao chegar: ${porta.map((f) => f.join(' ')).join(' / ')}`);
ok(daqui(M.ALVO).join() === certa.flat().join(), `a porta certa: ${certa.map((f) => f.join(' ')).join(' / ')}`);
const s0 = M.inicio({});
ok(par(arco1).join() === 'dizer,tempo' && arco1.at(-1) === 'conf', 'o 1º arco: DIZER e TEMPO, com CONFIRMADO');
ok(par(arco2).join() === `${W[s0.w[0]]},${W[s0.w[1]]}` && arco2.length === 3, 'o 2º arco: TEMPO e SINO, sem marca');
ok(par(longe).join() === 'tempo,escuro' && longe.at(-1) === 'conf', 'o entaipado: TEMPO e ESCURO, com CONFIRMADO');
ok(par(estela).join() === `${W[s0.w[2]]},${W[s0.w[3]]}` && estela.length === 3, 'a estela: FOGO e SINO, sem marca');
const lex = JSON.parse(ler('../src/story/lexicon.json'));
const fam = Object.fromEntries((lex.words ?? lex).map((w) => [w.id, w.fam]));
ok(fam.sino === fam.fogo && new Set(['sino', 'tempo', 'escuro', 'dizer', 'trocar'].map((w) => fam[w])).size === 4 && fam.dizer === fam.trocar, `famílias: só SINO e FOGO se trocam entre o arco e a estela (${['sino', 'fogo', 'tempo', 'escuro', 'dizer'].map((w) => `${w} ${fam[w]}`).join(', ')})`);
for (const f of [arco1, arco2, longe, estela]) ok(!(f.includes('fogo') && f.includes('escuro')), `«${f.join(' ')}» não diz a troca que a porta pede`);

console.log('2. A parede do fundo: a porta compara-se com ela, e só uma arrumação serve');
ok(parede.length === 20 && parede.every((f) => f?.at(-1) === 'conf'), 'vinte fileiras, todas com CONFIRMADO');
const diz = new Set(parede.map((f) => f.slice(0, -1).join()));
const perms = (a) => (a.length ? a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r])) : [[]]);
const cabe = perms([0, 1, 2, 3, 4]).map(daqui).filter((p) => diz.has(p.slice(0, 4).join()) && diz.has(p.slice(4).join()));
ok(cabe.length === 1 && cabe[0].join() === certa.flat().join(), `das 120 arrumações, ${cabe.length} tem as duas fileiras escritas na parede: a certa`);
ok(diz.has(porta[1].join()) && !diz.has(porta[0].join()), 'ao chegar, a fileira de baixo já está na parede; a de cima não');
const alturas = (f) => parede.flatMap((q, n) => (q.slice(0, -1).join() === f.join() ? [+((n + 0.5) * 0.75).toFixed(1)] : []));
ok(certa.every((f) => alturas(f)[0] < 4), `as duas leem-se do chão: a do sino a ${alturas(certa[1])[0]} m, a do fogo a ${alturas(certa[0])[0]} m`);

console.log('3. A regra da sala e a do modelo dão a mesma porta');
{
  let r = 1234567;
  const rnd = (n) => ((r = (r * 1103515245 + 12345) & 0x7fffffff) >> 8) % n;
  let difere = 0;
  for (let k = 0; k < 4000; k++) {
    let g = porta.flat();
    const m = { g: [...M.COMECO] };
    for (let i = 0; i < 6; i++) {
      const [a, b, peso] = [rnd(5), rnd(5), rnd(6)];
      g = troca(g, W[a], W[b], peso < 5 ? [W[peso]] : []) ?? g;
      if (a !== b && peso !== a && peso !== b) [m.g[a], m.g[b]] = [m.g[b], m.g[a]];
    }
    if (g.join() !== daqui(m.g).join()) difere++;
  }
  ok(!difere, '4000 sequências de trocas, com e sem peso: iguais');
  ok(troca(porta.flat(), 'pedra', 'sino') === null && troca(porta.flat(), 'sino', 'sino') === null, '«em vez do sino, o sino», ou uma palavra que não está na porta: nada mexe');
  ok(julga(porta.flat(), porta.flat(), certa.flat()) === 'igual' && julga(certa.flat(), porta.flat(), certa.flat()) === 'abre' && julga(troca(porta.flat(), 'sino', 'fogo'), porta.flat(), certa.flat()) === 'recusa', 'o julgamento: igual, abre, recusa');
}

console.log('4. As três garantias (cada uma com o que aconteceria sem ela)');
const abreCom = (o) => M.varre(o).fins.get(M.alvoG)?.d;
const sobra = (o, fs) => fs.filter((x) => abreCom({ ...o, sem: [x] }) !== undefined);
{
  // (1) A FILA, com um relógio: quem passa os arcos a correr enquanto o pulso anda recebe o mesmo que quem espera
  const corre = (passos, dt) => {
    const F = novaFila();
    let [g, t, chega, longeP] = [porta.flat(), 0, -1, null];
    const ordem = [];
    const o = {
      arco: (q) => (ordem.push(q.arco), (g = troca(g, ...q.par, q.presas) ?? g)),
      pulsa: (q) => ((chega = t + 2.15 / 2.5), (longeP = q.presas)),
      luzes: () => (chega >= 0 ? 1 : 0),
      cede: () => ordem.push('laje'),
      juiz: () => ordem.push(julga(g, porta.flat(), certa.flat())),
    };
    const fim = passos.at(-1)[0] + 12;
    for (let k = 0; t < fim; t += dt) {
      while (k < passos.length && passos[k][0] <= t) ouve(F, passos[k++][1]);
      if (chega >= 0 && t >= chega) (ordem.push('longe'), (g = troca(g, ...par(longe), longeP) ?? g), (chega = -1));
      anda(F, dt, o);
    }
    return { g: g.join(), ordem: ordem.join(' '), calada: calada(F) };
  };
  const A = (arco, p, pulso = false, presas = []) => ({ tipo: 'arco', arco, par: p, presas, pulso });
  const seq = (T) => [A('d1', par(arco1), true), A('d2', par(arco2)), A('d2', ['tempo', 'fogo']), A('d1', par(arco1), true), { tipo: 'juiz' }].map((q, i) => [i * T, q]);
  const calmo = corre(seq(6), 1 / 60);
  let iguais = true;
  for (const T of [0.02, 0.1, 0.3, 0.6, 0.9, 1.5]) for (const fps of [15, 30, 60]) { const r = corre(seq(T), 1 / fps); if (r.g !== calmo.g || r.ordem !== calmo.ordem || !r.calada) iguais = false; }
  ok(iguais, `a fila: a correr (0,02 a 1,5 s entre arcos; 15, 30 e 60 quadros) ou a esperar, a mesma ordem: ${calmo.ordem}`);
  const semFila = abreCom({ atraso: 'longo' });
  ok(semFila === 10 && sobra({ atraso: 'longo' }, ['Peso']).length === 1, `  (sem ela, a porta abria em ${semFila} gestos, sem o Peso)`);
  ok(FALA >= 0.4 && LAJE >= 0.5, `  uma frase dura ${FALA} s e a laje ${LAJE} s: vê-se uma coisa de cada vez`);
  // (2) O PESO SÓ DE PERTO
  const alcance = 3.2; // (o de posicionar: engine/die.ts)
  const [sx, sz] = [S.escada.sul.x0, S.escada.sul.z];
  const perto = Math.min(...[-1.5, -0.5, 0.5, 1.5].map((k) => Math.hypot(sx - (S.pedras.x + k * S.pedras.passo), 1.6 + 1 - S.pedras.y[0], sz - (S.muro.z[1] + S.pedras.fundo))));
  ok(perto > alcance + 1, `o Peso: da escada à pedra mais perto são ${perto.toFixed(1)} m, e pousa-se até ${alcance} m`);
  ok(/ctx\.die\.thrown && ctx\.die\.state === 'flying'[^\n]*bb\('z', FZ \+ R, 1\)/.test(src) && /!ctx\.die\.thrown && ctx\.here\(\)\) ve\(/.test(src) && /autoAim: false/.test(src), '  arremessado, bate na porta e cai; não conta; e a mira não gruda nas pedras');
  ok(sobra({ pesoDeLonge: true }, ['NÃO']).length === 1, '  (sem isto, o NÃO sobrava)');
  // (3) NÃO SE SAI DA ESCADA SEM PASSAR PELOS ARCOS: o parapeito, posto em fila, não tem falha
  const E = S.escada;
  ok(E.parapeito >= 0.75 && S.arcos.d1.vao[0] === E.sul.z && S.arcos.d2.vao[0] === E.leste.x && S.arcos.d2.vao[1] === S.caixa.X1 && S.arcos.d1.vao[1] === S.caixa.Z1, `o parapeito (${E.parapeito} m) e os arcos: de parede a parede (andado em tools/verify_c6_escadas.mjs)`);
  const d = Math.hypot(S.estela.x + S.estela.larg / 2 - sx, S.estela.z - sz);
  ok(d > 7 && sobra({ estelaDeLonge: true }, M.FACES).length === 0, `a estela, a ${d.toFixed(1)} m da escada (e alcançada de lá, ainda eram precisas as seis faces)`);
}

console.log('5. O modelo com os alcances de verdade');
{
  const o = { real: true, atraso: 'fila' };
  const r = M.varre(o);
  ok(r.fins.has(M.alvoG), `abre: ${r.fins.get(M.alvoG)?.d} gestos (a espera pelos pulsos conta)`);
  ok(sobra(o, M.FACES).length === 0, 'sem qualquer uma das seis faces, não abre');
}

console.log('6. A forma');
{
  const E = S.escada;
  const L = S.lances;
  ok(E.sul.n + E.leste.n === 20 && Math.abs(1 + 20 * E.espelho - E.alto.y) < 1e-9, 'vinte degraus, da laje ao alto');
  ok(L.tramos.flatMap((t) => t.lances).join() === Array.from({ length: 20 }, (_, i) => i + 1).join() && Math.abs(L.n * 0.75 - S.mundo.volta.y) < 1e-9, 'vinte lances, um por fileira, e o último dá na fresta (15 m)');
  const graus = (Math.atan(0.75 / L.corre) * 180) / Math.PI;
  ok(graus <= 40, `a inclinação deles: ${graus.toFixed(1)}°`);
  // do alto da escada, o altar vê-se por cima do muro
  const [ex, ey, ez] = [6.4, E.alto.y + 1.6, E.alto.z + 0.5];
  const [ax, ay, az] = [S.altar.x0 + 0.5, S.altar.h, S.altar.z];
  const h = ey + ((ay - ey) * (ez - S.muro.z[0])) / (ez - az);
  ok(h > S.muro.topo + 0.15, `do alto, a vista para o altar passa a ${h.toFixed(2)} m sobre um muro de ${S.muro.topo} m (x ${(ex + ((ax - ex) * (ez - S.muro.z[0])) / (ez - az)).toFixed(1)})`);
  const luz = S.mundo.saida.x;
  const sob = L.tramos[2];
  const k = Math.floor((luz - 1 - sob.de) / L.corre) + 9;
  ok((k - 1) * 0.75 > 9, `por cima da porta da luz, o lance passa a ${(k - 1) * 0.75} m`);
}
if (process.argv.includes('--tudo')) {
  console.log('7. O modelo inteiro');
  const r = spawnSync(process.execPath, ['--max-old-space-size=3500', new URL('./vintepassos_modelo.mjs', import.meta.url).pathname], { encoding: 'utf8' });
  console.log(r.stdout.split('\n').map((l) => '  ' + l).join('\n'));
  ok(r.status === 0, 'o modelo');
}
console.log(fail ? `FALHOU (${fail})` : 'OK');
process.exit(fail ? 1 : 0);
