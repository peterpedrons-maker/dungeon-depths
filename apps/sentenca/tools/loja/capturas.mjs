// AS IMAGENS DO JOGO PARA A PÁGINA DA STEAM (docs/STEAM.md): 1920 × 1080, em PNG, só o jogo de verdade, nos planos do trailer aprovado.
// Regras: nenhuma solução, nenhum sentido certo de símbolo, nada do Juiz, dos finais nem do segredo do dado.
// Com o servidor na 5321:  TLANG=pt FPS=30 TW=1920 TH=1080 node tools/loja/capturas.mjs <pasta> [nomes]  (sem nomes: todas as do idioma)
// prova: nome@1.5,2,2.5 tira o mesmo plano em vários instantes, para escolher.
import { mkdirSync, writeFileSync } from 'fs';
import { fotografa } from '../trailer/steam/lib.mjs';
import { PLANOS } from '../trailer/steam/planos.mjs';
import { PLANOS_PUZZLE } from '../trailer/steam/planos_puzzle.mjs';
import { PLANOS_MUNDO } from '../trailer/steam/planos_mundo.mjs';
const P = { ...PLANOS, ...PLANOS_PUZZLE, ...PLANOS_MUNDO };
// [arquivo, plano, instante, tem texto do jogador na tela (uma por idioma)]
export const FOTOS = [
  ['01_palpites', 'parede_palpite1', 1.4, true], ['02_fogo', 'face_fogo', 1.4], ['03_eco', 'eco_ponte', 2.5], ['04_caderno', 'caderno_porta', 1.8, true],
  ['05_cidade', 'mundo_cidade', 1.8], ['06_mobile', 'puz_movel', 1.5], ['07_giz', 'giz_escreve', 1], ['08_abismo', 'mundo_abismo', 0.8],
  ['09_espelhos', 'puz_espelhos', 0.8], ['10_agua', 'mundo_agua', 1.8], ['11_relogio', 'puz_relogio', 2], ['12_parede', 'parede_b', 2],
];
const [pasta, ...quero] = process.argv.slice(2);
const lang = process.env.TLANG ?? 'pt';
mkdirSync(pasta, { recursive: true });
const pede = quero.length ? quero.map((q) => q.split('@')) : FOTOS.map((f) => [f[0]]);
for (const [n, ts] of pede) {
  const f = FOTOS.find((x) => x[0] === n || x[1] === n) ?? [n, n, 1.5];
  if (!P[f[1]]) { console.log('plano?', f[1]); continue; }
  const t0 = Date.now(), tempos = ts ? ts.split(',').map(Number) : [f[2]];
  try {
    await fotografa(P[f[1]], tempos, (t, b) => writeFileSync(`${pasta}/${f[0]}${f[3] ? '_' + lang : ''}${tempos.length > 1 ? '@' + t : ''}.png`, b), f[3] ? 30 : 5);
    console.log('ok', f[0], Math.round((Date.now() - t0) / 1000) + ' s');
  } catch (e) { console.log('FALHOU', n, e.message.slice(0, 300)); }
}
