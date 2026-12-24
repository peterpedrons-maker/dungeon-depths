// Verifica «A MAIS NOVA» (capítulo 6, s4; CENA, sem puzzle; docs/cap6/puzzles.md §5): a planta; a sentença dela como a bíblia a dá (HISTORIA.md F6, C1); o dado que
// quica em toda ela, pela regra do jogo (src/scene/naoRegra.js); o gatilho do pensamento; nada que aponte a marca que falta ao jogador (docs/cap6/textos.md §5).
// Uso: node tools/verify_c6_amaisnova.mjs
import { readFileSync } from 'node:fs';
import { chega } from './entao_modelo.mjs';
import { lerSala6, planta6 } from './nao_modelo.mjs';
import { primeira } from '../src/scene/naoRegra.js';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const S = lerSala6('c6amaisnova');
const fonte = readFileSync(new URL('../src/scene/rooms/c6amaisnova.ts', import.meta.url), 'utf8');
const codigo = fonte.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
const j = planta6('A Mais Nova');
check(!!j && j.x === S.mundo.origem[0] && j.z === S.mundo.origem[1] && j.y === S.planta.nivel && j.saida.join() === `R,${S.mundo.saida.z}` && j.entrada.join() === `L,${S.mundo.entrada.z}`, 'a origem, o chão, a entrada e a saída são os da planta aprovada');
const T = S.tabua;
const [x0, y0, z0, x1, y1, z1] = T.caixa;
const vai = chega(S.caixa, [[x0, z0, x1, z1]], [-5, S.mundo.entrada.z]);
check(vai([5.4, S.mundo.saida.z]) && vai([x0 - 1.2, (z0 + z1) / 2]), 'chega-se de perto à tábua, e dá-se a volta nela até a saída');
check(S.linhas.every((l) => l.at(-1) === 'conf') && S.giz.join(' ') === 'voce condenado perg', `${S.linhas.length} linhas talhadas, todas com CONFIRMADO, e a última: ${S.giz.join(' ')}`);
check(/words: SALA\.giz[^\n]*chalk: true/.test(codigo) && /frase\(kit, `dela[^\n]*confirmado: true/.test(codigo), 'a última está a giz (não se risca, C3); as outras são coisas confirmadas');
{
  // de vários lugares, o dado vai a cada linha, e à de giz: nunca se crava
  const cs = S.linhas.map((l, i) => ({ id: `dela${i + 1}`, confirmado: true, caixa: [x0 - 0.075, T.y0 - i * T.passo - 0.3, (z0 + z1) / 2 - 1.3, x0 + 0.045, T.y0 - i * T.passo + 0.3, (z0 + z1) / 2 + 1.3] }));
  const r = { crava: 0, quica: 0, pedra: 0 };
  for (const de of [[-4, 1.6, -6], [-1, 1.6, -4.5], [0, 1.6, -8]])
    for (let y = 0.3; y < y1; y += 0.1) for (let z = z0 + 0.1; z < z1; z += 0.2) {
      const t = primeira(cs, [T.caixa], de, [x0, y, z], 0.2);
      r[t ? t.como : 'pedra']++;
    }
  check(r.crava === 0 && r.quica > 0 && r.pedra > 0, `${r.quica + r.pedra} arremessos na tábua: quica em ${r.quica} nas linhas e em ${r.pedra} na pedra e no giz; não se crava em nenhum`);
  const fundo = T.y0 - S.linhas.length * T.passo - 0.12 - T.letra / 2;
  check(fundo > 0.2 && T.y0 + T.letra / 2 < y1, `a escrita cabe na tábua (de ${fundo.toFixed(2)} a ${(T.y0 + T.letra / 2).toFixed(2)} m)`);
}
check(S.pensa.quicou > 0.5 && /f\.quicou = /.test(codigo) && (codigo.match(/ctx\.say\(/g) ?? []).length === 1 && /ctx\.flag\('dela6'\)/.test(codigo), `o pensamento vem uma vez no jogo, ${S.pensa.quicou} s depois de o dado quicar numa linha (ou ${S.pensa.olhou} s olhando de perto; ou na saída, tendo olhado)`);
check(/isSolved: \(\) => true/.test(codigo) && !/recusa\(/.test(codigo), 'não há puzzle: a saída está aberta, e nada recusa');
{
  const insc = (codigo.match(/kit\.inscribe\(/g) ?? []).length;
  check(insc === 2 && !/words: \[/.test(codigo), 'a câmara é lisa: nada está escrito fora da tábua');
  const txt = readFileSync(new URL('../src/story/c6textos.ts', import.meta.url), 'utf8');
  check(txt.includes("T('A dela tem a marca.', 'Hers has the mark.', 'La de ella tiene la marca.')") && !/minha|mine|\bmía\b/i.test(txt.replace(/\/\/.*/g, '')), 'o texto é o da bíblia, e nada diz «a minha»');
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
