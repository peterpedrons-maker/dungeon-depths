// O mundo da Vila do Forno: os lugares, quem anda neles, as conversas, os grupos do mato e a pintura pixel a pixel (ver README.md)
import { base as raiz_, tomDe, tinge as tinta_ } from './tons.js';
import * as R from './regras.js';
import { som } from './som.js';
import { criaBatalha, voz } from './batalha.js';
import { el, ico, botao, diz, semPainel, botoes, escolhe, segue, limpa, fotos, abreJanela } from './ui.js';
import { estado, guarda, recomeca, carrega } from './estado.js';
import PASSOS from './ui/passos.json';
import { criaHeroi, menuJogo } from './janelas.js';
import { naImagem } from './mapa.js';
import { CASAS, PORTAS } from './casas.js';

const PPM = 36, C = 96, CHAO = 82, R2 = Math.SQRT2, $ = (i) => document.getElementById(i);
// figura = folha×6 + linha. [raio do corpo, meia largura da sombra]
const VOA = new Set([20, 21, 39, 51, 63, 71]); // estes voam: a sombra fica no chão, e o corpo não
const GORDO = { 0: [0.25, 13], 1: [0.25, 13], 2: [0.25, 14], 3: [0.3, 17], 37: [0.62, 27], 64: [0.62, 30], 65: [0.6, 25], 42: [0.25, 14], 43: [0.25, 14] }, corpo = (fig, f = raiz_(fig)) => GORDO[f] ?? (R.evoluida(f) ? [0.28, 16] : [0.26, 14]); // gente · evoluídos · os outros
const dentro = (x, y, a, b, c, d) => x >= a && x <= b && y >= c && y <= d, xy = (u, v) => [(u - v) / R2, (u + v) / R2];

function altura(x, y) { const m = this.chao, i = ((x + y) / R2 + 28) / 0.25, j = ((y - x) / R2 + 33) / 0.25, a = Math.floor(i), b = Math.floor(j); if (a < 0 || b < 0 || a >= m.w - 1 || b >= m.h - 1 || !m.d[Math.round(j) * m.w + Math.round(i)]) return null; let s = 0, p = 0; for (const [q, r] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const v = m.d[(b + r) * m.w + a + q]; if (!v) continue; const k = (q ? i - a : 1 - i + a) * (r ? j - b : 1 - j + b) + 1e-6; s += v * k; p += k; } return ((s / p - 1) / 254) * 7 - 3; } // a altura do chão, lida do mapa do lugar (0 = não dá para andar)
const DE_LA = ['galhim', 'sapumelo', 'caranoz', 'bicatoco'], LUGARES = {
  vila: {
    nome: 'Vila do Forno', W: 1080, H: 1020, CY: 5, inicio: [3.8, -5],
    alt(x, y) {
      if (dentro(x, y, 5.45, 8.15, -1.15, 0.35)) return 0.05 + 0.42 * Math.sin(Math.PI * Math.min(1, Math.max(0, (x - 5.5) / 2.6)));
      if (dentro(x, y, -7.45, -3.1, -0.85, 1.45)) return 2.4 * Math.min(1, Math.max(0, (-3.55 - x) / 3.45));
      if (dentro(x, y, -3.05, -0.75, 5.1, 9.65)) return 2.4 * Math.min(1, Math.max(0, (y - 5.55) / 3.45));
      if (dentro(x, y, -7.3, -3.2, -1.5, 2.1) || dentro(x, y, -3.7, -0.1, 5.2, 9.3)) return null;
      if (dentro(x, y, -6.75, 5.6, -8.45, 8.8) || dentro(x, y, 8, 11.45, -8.45, 8.8)) return 0;
      if (dentro(x, y, 11.4, 17.8, -6.15, -4.65)) return -0.27;
      if (x < -13 && y > 14) return null;
      return dentro(x, y, -24, -7.4, -8.4, 24) || dentro(x, y, -7.5, 5.6, 9.6, 24) || dentro(x, y, 8, 24, 9.6, 24) ? 2.4 : null;
    },
    fumaca: [-8.6, 14.6, 11.5], boca: [-8.6, 11.55, 3.35], barco: [16.0, -5.4], gruta: [-6.2, -7.9],
  },
  estrada: {
    nome: 'Estrada do Barreiro', W: 1800, H: 1140, CY: 0, inicio: xy(-17.8, -16.9), barco: xy(-19.6, -17.9), lampiao: xy(-16.4, -17.6), tronco: xy(17.6, 22.4), fornovelho: xy(8.4, 17.9), baus: [{ p: xy(-21.2, 25.1), k: 'b_estrada1', ganha: ['pena', 1, 'Você guardou a Pena leve, um amuleto. O time pode usar: Menu, Equipar.'] }, { p: xy(23.4, -21.1), k: 'b_estrada2', ganha: ['gorro', 1, 'Você guardou o Gorro de lã. O time pode usar: Menu, Equipar.'] }],
    passagens: [{ p: xy(17.6, 22.4), r: 1.1, para: 'nogueiral', se: (e) => e.tronco }],
    alt: altura,
    // os três trechos: onde ficam os grupos (u, v), os níveis e quem aparece
    trechos: [
      { nome: 'campo', nv: [1, 3], quem: ['ourico', 'lebre', 'lontra', 'coruja'], onde: [[-6, -19.5], [6.5, -13.5], [16.5, -20.5], [16, -10], [-21, -9.8]] },
      { nome: 'barreiro', nv: [4, 6], quem: ['toupeira', 'lontra', 'esquilo', 'ourico', 'coruja'], onde: [[-12, 0.4], [-4.4, 12.4], [-13, 17.6], [-20.6, 4.4]] },
      { nome: 'mata', nv: [7, 9], quem: ['esquilo', 'coruja', 'lebre', 'toupeira', 'folhipe', 'morcefolha'], onde: [[9.4, 9.2], [5.2, 14.8], [12.6, 21]] },
      { nome: 'tronco', nv: [10, 12], quem: [...DE_LA, 'galhardo', 'quebranoz'], onde: [[18.8, 14.6], [21.8, 17.6], [-2.4, 22.4]] }, // os que desceram de Nogueiral
    ],
  },
  nogueiral: {
    nome: 'Nogueiral', W: 1800, H: 1140, CY: 1, inicio: xy(-18.3, -26.6), saida: xy(-18.6, -29), forno: xy(-7.4, -2.5), boca: [...xy(-7.4, -1.6), 0.7], porta: xy(10.5, 21.9), roda: xy(-20.6, 20.4), lampiao: xy(1.8, 13.2), copa: xy(-3.6, 1.4), casa: xy(-8.6, -5.2), baus: [{ p: xy(-20.8, 13.7), k: 'b_nogueiral1', ganha: ['hortela', 1, 'Você guardou o Raminho de hortelã, um amuleto.'] }, { p: xy(9.5, -26.8), k: 'b_nogueiral2', ganha: ['moedas', 60, 'Você guardou 60 moedas.'] }],
    passagens: [{ p: xy(-18.6, -29), r: 1.5, para: 'estrada', pos: xy(16.2, 20.4) }, { p: xy(10.5, 21.9), r: 1.2, para: 'raizes', se: (e) => e.raizes.aberta }],
    alt: altura,
    trechos: [
      { nome: 'trilha', nv: [10, 11], quem: [...DE_LA, 'galhardo', 'quebranoz'], onde: [[-6.6, -21.4], [6.4, -20.4], [17, -12.6]] },
      { nome: 'funda', nv: [12, 14], quem: ['galhardo', 'quebranoz', 'galhardo', 'quebranoz', 'galhardo', 'quebranoz', 'galhim', 'caranoz', 'bicatoco'], onde: [[21.4, 3.6], [6.6, 21.2], [17.4, 18.4], [-9.4, 15.6], [-16.6, 24]] },
    ],
  },
  raizes: {
    nome: 'As Raízes', W: 1800, H: 1140, CY: 0, escuro: 0.36, inicio: xy(-17.6, -20.6), lampiao: xy(5.4, 2.0), descanso: 'Descansar no musgo morno', piras: [xy(-19.4, -3.4), xy(15.4, -14.6), xy(18.6, 15.4)], portoes: [xy(3.4, -15.8), xy(-2, -6.8), xy(1.3, 8.2)], toca: xy(1.4, 18.8), tunel: xy(1.0, 25.4), baus: [{ p: xy(-21.0, 12.1), k: 'b_raizes1', ganha: ['emenda', 1, 'Você guardou a Emenda de ouro, um amuleto raro.'] }, { p: xy(23.8, 15.3), k: 'b_raizes2', ganha: ['moedas', 90, 'Você guardou 90 moedas.'] }],
    alt: altura, passagens: [{ p: xy(-20.0, -20.8), r: 1.0, para: 'nogueiral', pos: xy(10.5, 19.2) }, { p: xy(1.0, 26.0), r: 1.2, para: 'brejo', se: (e) => e.raizes.chefe }],
    trechos: [
      { nome: 'raizes', nv: [14, 16], quem: ['morcefolha', 'quebranoz', 'galhardo', 'morcefolha', 'quebranoz', 'besolume', 'tiritico', 'toupinza', 'tiritico'], onde: [[-7.4, -13.4], [14.2, -17], [17.6, -0.8], [1.6, -0.6], [-14.4, 12.6]] },
    ],
  },
  brejo: {
    nome: 'Brejo Baixo', W: 1800, H: 1140, CY: 0, tarde: true, vau: -0.27, est: 'brejo', inicio: xy(-19.2, -24.8), lampiao: xy(4.6, -3.6), piras: [xy(19.6, -23), xy(-20.6, -6.8), xy(20.2, 14.6)], donos: ['Anselmo', 'Nina', 'Cira'], portoes: [xy(2, 18.2)], poco: xy(-21.6, 24.6), santuario: xy(19.4, 17.2), ponte: xy(2, 21),
    baus: [{ p: xy(-19.0, 15.6), k: 'b_brejo1', ganha: ['moedas', 130, 'Você guardou 130 moedas.'] }, { p: xy(21.0, -17.6), k: 'b_brejo2', ganha: ['mel', 2, 'Você guardou 2 potes de mel.'] }],
    alt: altura, passagens: [{ p: xy(-20.6, -22.3), r: 0.9, para: 'raizes', pos: xy(1.0, 23.4) }, { p: xy(2.0, 26.9), r: 1.3, para: 'candeia' }],
    trechos: [
      { nome: 'baixo', nv: [17, 18], quem: ['axolume', 'lodim', 'libelim', 'taboruga', 'quebralodo'], onde: [[-3, -21.6], [15.4, -20.6]] },
      { nome: 'taboal', nv: [18, 18], quem: ['taboruga', 'libelim', 'lodim', 'axolume', 'brejardo'], onde: [[-16.0, -2.2]] },
      { nome: 'cais', nv: [19, 19], quem: ['sapolume', 'axolume', 'jacandil', 'libelim'], onde: [[18.2, -3.8]] },
      { nome: 'alto', nv: [19, 20], quem: ['axolume', 'lodim', 'taboruga', 'libelim', 'sapolume', 'jacandil', 'brejardo'], onde: [[-14.6, 12.6], [16.4, 12.6]] },
    ],
  },
  candeia: {
    nome: 'Candeia', W: 1800, H: 1140, CY: 1, noturno: true, inicio: xy(-17.2, -25.4), saida: xy(-20.6, -26.6), casa: xy(-1.4, -4.6), forno: xy(0, -2.0), boca: [...xy(0, -1.15), 0.95], torre: xy(3.8, 24.2), semporta: xy(18.2, -24.0), mirante: xy(2, 21.6),
    baus: [{ p: xy(-7.6, 26.6), k: 'b_candeia1', ganha: ['moedas', 160, 'Você guardou 160 moedas.'] }, { p: xy(22.6, 10.4), k: 'b_candeia2', ganha: ['cha', 3, 'Você guardou 3 chás.'] }],
    alt: altura, passagens: [{ p: xy(-20.6, -26.6), r: 1.2, para: 'brejo', pos: xy(2, 24.0) }],
    coisas: [
      { p: xy(-3.3, -0.6), r: 0.6, rot: 'Ver as lamparinas', falas: ['Lamparinas miúdas em volta da Candeia-Mãe, cada uma com um nome.', 'Três brilham mais que as outras: Anselmo, Nina, Cira. Foi você quem acendeu.'] },
      { p: xy(2.9, -8.4), r: 0.5, rot: 'Ler o caderno do Girino', falas: ['«Aniversários de que me lembrei esta semana: 42. Presentes que estou devendo: 42.»', 'Na linha de baixo: «vender mais lanternas».'] },
    ],
    trechos: [
      { nome: 'afogada', nv: [20, 21], quem: ['axolume', 'taboruga', 'libelim', 'sapolume', 'jacandil', 'morcenoite', 'quebralodo', 'brejardo'], onde: [[-19, 13.2], [19.4, 11.6]] },
      { nome: 'fundos', nv: [20, 21], quem: ['axolume', 'taboruga', 'libelim', 'sapolume', 'jacandil', 'morcenoite', 'quebralodo', 'brejardo'], onde: [[-11.4, 24.8]], se: (e) => !(e.barco.pediu && !e.barco.breu) },
      { nome: 'breu', nv: [21, 21], quem: ['quebralodo'], onde: [[-11.4, 24.8]], se: (e) => !!e.barco.pediu && !e.barco.breu, missao: 'breu' }, // os três que se esfregaram no breu que falta para o barco
    ],
  },
  // A TORRE AFUNDADA: um poço de quatro andares. Cada registro faz a água descer um deles (as peças agua1 a agua3 de tools/torre.py)
  torre: {
    nome: 'Torre Afundada', W: 1800, H: 1140, CY: 1, est: 'torre', inicio: xy(-18.4, -2.2), escada: xy(-20.0, -1.3), lampiao: xy(-1.4, 18.4), descanso: 'Descansar na cama do faroleiro', registros: [xy(2.6, 17.8), xy(-13.8, -5.8), xy(8.6, -9.6)], toca: xy(0, -6.6), centro: [xy(0, 2), xy(0, -1.5), xy(0, -7)],
    baus: [{ p: xy(13.4, 14.4), k: 'b_torre1', ganha: ['moedas', 180, 'Você guardou 180 moedas.'] }, { p: xy(-2.6, 12.4), k: 'b_torre2', ganha: ['elmo', 1, 'Você guardou o Elmo de escafandro. O time pode usar: Menu, Equipar.'] }, { p: xy(8.2, 1.8), k: 'b_torre3', ganha: ['mel', 3, 'Você guardou 3 potes de mel.'] }],
    alt: altura, passagens: [],
    coisas: [
      { p: xy(-6.4, 17.0), r: 0.7, z: 3.4, rot: 'Ler o caderno', falas: ['«Caderno do farol. Bento, faroleiro, por obrigação e por gosto.»', '«Hoje nasceu um peixinho dentro do fogo da Candeia. Coube na minha xícara. Dei a ele o nome de Miúdo.»', '«Cira diz que peixe não se cria em xícara. Cira diz muita coisa. Foi por isso que casei com ela.»'] },
      { p: xy(10.4, 15.6), r: 0.6, z: 3.4, rot: 'Olhar o relógio', falas: ['Parado às três e dez. O pêndulo está amarrado com uma fita, para não balançar mais.'] },
      { p: xy(-11.6, 7.2), r: 0.8, z: 1.4, rot: 'Ler o bilhete na roda', falas: ['Um papel preso entre os dentes da roda, quase apagado.', '«O Miúdo não cabe mais na xícara. Nem na tina. Nem na banheira. Hoje dormiu na caixa-d’água.»', '«Vou ali fora ver o tempo e já volto. Ensinei a ele: se eu demorar, tome conta da luz até eu chegar.»'] },
      { p: xy(0, 6.0), r: 1.0, z: -0.6, rot: 'Olhar as lamparinas', falas: ['Dezenas de lamparinas, todas acesas, arrumadas em roda, da maior para a menor.', 'No pé de cada uma, um nome. São as que caíram na água, uma por uma, em muitos anos. Alguém foi buscar todas.'] },
      { p: xy(-6.6, -1.4), r: 0.9, z: -0.6, rot: 'Olhar a mesa', falas: ['Uma mesa posta para dois. Dois pratos, duas cadeiras, uma cama feita, um par de botas do lado.', 'Nada combina com nada. É uma casa montada por quem só viu uma casa de longe, e gostou muito.'] },
    ],
    trechos: [
      { nome: 'farolalto', nv: [22, 22], quem: ['caramparina', 'medulume', 'axolume', 'jacandil', 'escafolume'], onde: [[-13.0, 11.6], [15.6, 9.6]] },
      { nome: 'maquinas', nv: [22, 23], quem: ['caramparina', 'escafolume', 'jacandeia', 'medulume', 'sapolume', 'jacandil'], onde: [[13.0, 4.4], [-12.8, 3.0]], se: (e) => !!e.torre.p1 },
      { nome: 'jardim', nv: [23, 23], quem: ['escafolume', 'jacandeia', 'caramparina', 'morcenoite', 'jacandil', 'axolume'], onde: [[2.4, 2.0]], se: (e) => !!e.torre.p2 },
      { nome: 'guarda', nv: [24, 24], quem: ['escafolume', 'jacandeia', 'escafolume'], onde: [[9.8, -5.4]], se: (e) => !!e.torre.p2 && !e.torre.guarda, missao: 'guarda', junto: true },
    ],
  },
};
Object.assign(LUGARES, CASAS); for (const [k, v] of Object.entries(PORTAS)) LUGARES[k].portas = v;
const FALAS = { vitral: 'Vitral abre as penas para você ver melhor.', cobalto: 'Cobalto finge que não viu você. O rabo entrega.', trisco: 'Trisco sobe no seu ombro, puxa seu cabelo e desce. Tudo em um segundo.', telhinho: 'Telhinho se enrola, rola até o seu pé e abre um olho.', capim: 'Capim encosta em você e fica. Só isso.', nuvelo: 'Nuvelo está dormindo em pé.', bolota: 'Bolota oferece uma avelã. É a última dele.', lumari: 'Lumari pousa na sua mão um instante. É quentinha.', tamico: 'Tamico cheira o seu bolso inteiro. Não achou nada.' };

export function ligaMundo({ bg, busca, folhas, retratos, tintas }) {
  fotos.folha = retratos;
  const tela = $('tela'), g = tela.getContext('2d'), arena = $('arena'), titulo = $('titulo'), placa = $('placa'), luta = criaBatalha(arena, tela);
  let M = null, eu = null, todos = [], parceiros = [], grupos = [], livre = false, folga = 0, T = 0, ult = 0, modo = 'menu', perto = null, agora = '', veu = 0, primeira = true, VW = 0, VH = 300, perto_ = false, atores = [], olho = null, pular = false, vel = 1, brasP = null, tomeP = null, jatobaP = null, aceso = 0, brasas = [0, 0, 0], noite = 0, fornoV = 1, foco = null, caneca = null, olaP = null, ivoP = null, pavioP = null, ciraP = null, anselmoP = null, ninaP = null; const um_ = (l) => l[Math.floor(Math.random() * l.length)], perto3 = [];
  const cam = [0, 0], fum = [], po = [], rastro = [], tec = new Set(); let dedo = null;
  for (const [k, m] of Object.entries(LUGARES)) Object.assign(m, bg[k]);
  const proj = (x, y, z) => [M.W / 2 + (PPM * (x + y)) / R2, M.H / 2 - PPM * (((y - x) / R2) * 0.5 + z * 0.8660254 - M.CY)];

  // a paleta de cada figura: a do herói tem a tinta dele, e a das variantes, o tom delas
  const palDe = (F, fig) => { if (fig < 2) return F.palH; const tom = tomDe(fig); if (!tom) return F.pal; F.tons ??= {}; if (!F.tons[tom]) { const p = (F.tons[tom] = F.pal.slice()); for (let i = 3; i < p.length; i += 3) [p[i], p[i + 1], p[i + 2]] = tinta_(tom, p[i], p[i + 1], p[i + 2]); } return F.tons[tom]; };
  // a tinta do herói: troca pele, cabelo e roupa na paleta da folha (os pixels não mudam)
  const LINHA = [10, 5, 18], pinteHeroi = (h) => { for (const f of [folhas[0], folhas.at(-2)]) tinge(f, h); }, tinge = (f, h) => { const de = { skinD: h.pele, hairS: h.cabelo, teal: h.roupa }, m = new Map(), k3 = (c) => (Math.round(c[0]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[2]); for (const [a, b] of Object.entries(de)) { tintas[a].forEach((c, i) => m.set(k3(c), tintas[b][i])); const x = tintas[a][0], y = tintas[b][0]; m.set(k3(x.map((v, i) => v * 0.3 + LINHA[i])), y.map((v, i) => v * 0.3 + LINHA[i])); } f.palH = f.pal.slice(); for (let i = 3; i < f.pal.length; i += 3) { const n = m.get((f.pal[i] << 16) | (f.pal[i + 1] << 8) | f.pal[i + 2]); if (n) for (let q = 0; q < 3; q++) f.palH[i + q] = n[q]; } };
  const boneco = (c, fig, d, q) => { const g2 = c.getContext('2d'), id = g2.createImageData(C, C), f = folhas[(raiz_(fig) / 6) | 0], P = palDe(f, fig); for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) { const n = f.ix[((raiz_(fig) % 6) * 8 + d) * C * f.w + j * f.w + q * C + i]; if (!n) continue; const e = (j * C + i) * 4; id.data[e] = P[n * 3]; id.data[e + 1] = P[n * 3 + 1]; id.data[e + 2] = P[n * 3 + 2]; id.data[e + 3] = 255; } g2.putImageData(id, 0, 0); };
  pinteHeroi(estado.heroi);
  // o retrato de quem fala, recortado do próprio boneco
  const GENTE = { Tomé: 2, Brás: 3, 'Dona Jatobá': 4, Pinho: 5, 'Dona Olá': 43, Mascarado: 42, 'Dona Filó': 44, 'Seu Damião': 45, 'Dona Cira': 46, 'Seu Anselmo': 47, Girino: 54, Nina: 55, Pavio: 56 };
  fotos.gente = (n) => { const fig = GENTE[n] ?? (n === estado.heroi.nome ? estado.heroi.fig : null); if (fig === null) return null; const a = el('canvas'), c = el('canvas', 'gente'); a.width = a.height = C; c.width = c.height = 38; boneco(a, fig, 0, 8); c.getContext('2d').drawImage(a, C / 2 - 19, CHAO - (fig === 43 ? 47 : 59), 38, 38, 0, 0, 38, 38); c.setAttribute('aria-hidden', 'true'); return c; };
  // os botões de canto do palco: moedas, som, mapa e menu
  const hud = el('div', 'hud'), bolsa = el('span', 'bolsa'), moedas = el('b'), alto = botao('', 'canto', () => { som.muda('mudo', !som.ajuste.mudo); pintaHud(); som.toca('clica'); }), canto = (i, t, f) => { const b = botao('', 'canto', f, i); b.setAttribute('aria-label', t); b.title = t; b.lastChild.remove(); return b; };
  const bMapa = canto('mapa', 'Abrir o mapa', () => void faz(() => abreMenu(0, 'Mapa'))), bMenu = canto('menu', 'Abrir o menu (M)', () => void faz(() => abreMenu(0))); const bVel = botao('1×', 'canto veloz', () => { estado.rapido = !estado.rapido; guarda(); luta.vel = estado.rapido ? 2 : 1; pintaHud(); }); bolsa.append(ico('moeda', 'mini'), moedas); hud.append(bolsa, bVel, alto, bMapa, bMenu); arena.after(hud);
  const pintaHud = () => { const m = som.ajuste.mudo; alto.replaceChildren(ico(m ? 'mudo' : 'som')); alto.setAttribute('aria-label', m ? 'Ligar o som' : 'Desligar o som'); alto.title = m ? 'Ligar o som' : 'Desligar o som'; moedas.textContent = estado.moedas; const anda = modo === 'mundo'; bVel.hidden = modo !== 'luta'; bVel.textContent = estado.rapido ? '2×' : '1×'; const vt = estado.rapido ? 'Luta na velocidade normal' : 'Luta duas vezes mais rápida'; bVel.setAttribute('aria-label', vt); bVel.title = vt; bolsa.hidden = !anda; bMapa.hidden = bMenu.hidden = !anda; bMapa.disabled = bMenu.disabled = !livre; };
  // o chão que o passo pisa: a cor do cenário diz se é grama, pedra ou terra
  const chao = (a) => { if (M.interior) return M.piso ?? 'terra'; const [p, q] = proj(a.x, a.y, a.z), e = ((q | 0) * M.W + (p | 0)) * 4, r = M.tc[e], v = M.tc[e + 1], b = M.tc[e + 2]; return v > r * 1.04 && v > b ? 'grama' : estado.lugar === 'raizes' || estado.lugar === 'estrada' || (NOBREJO() && a.z < 0.2) ? 'terra' : 'pedra'; };
  let passada = 0; const NOBREJO = () => ['brejo', 'candeia', 'torre'].includes(estado.lugar), acesa = (i) => !!estado[M.est ?? 'raizes'][`p${i + 1}`]; // as piras das Raízes e as lamparinas do brejo guardam o seu estado cada uma no seu lugar

  // ── andar ── o ritmo das pernas sai do tamanho do passo de cada um (tools/passos.py): enquanto o corpo passa, o pé fica no mesmo lugar do chão
  const cadencia = (a) => { const p = PASSOS[raiz_(a.fig)] ?? [4, 5.5], v = a.empurra && !a.anda ? 1.4 : a.v ?? 3; return a.corre ? Math.max(14, Math.min(22, (v * PPM) / p[1])) : Math.max(5, Math.min(19, (v * PPM) / p[0])); };
  const visivel = (x, y, z) => { const [a, b] = proj(x, y, z); return a > 12 && a < M.W - 12 && b > 40 && b < M.H - 6; };
  // cercas, postes, vasos, muretas: o mapa do que é sólido, uma casa a cada 0,125 m. Quem já está encostado pode sair, mas nunca entrar mais
  const bate_ = (x, y, r) => { const S = M.solido; if (!S) return 0; const u = ((x + y) / R2 + 28) / 0.125, v = ((y - x) / R2 + 33) / 0.125, q = Math.min(r, 0.21) / 0.125; let n = 0; for (let j = Math.floor(v - q); j <= v + q; j++) for (let i = Math.floor(u - q); i <= u + q; i++) if (i >= 0 && j >= 0 && i < S.w && j < S.h && S.d[j * S.w + i] && (i + 0.5 - u) ** 2 + (j + 0.5 - v) ** 2 < q * q) n++; return n; };
  const pode = (a, x, y) => { const z = M.alt(x, y); if (z === null || Math.abs(z - a.z) > 0.36 || !visivel(x, y, z)) return null; if (M.solido) { const n = bate_(x, y, a.r); if (n) { const m = bate_(a.x, a.y, a.r); if (n > m || (n === m && n > 2)) return null; } } for (const o of M.obst) if (Math.abs(o[3] - z) < 1 && Math.hypot(x - o[0], y - o[1]) < o[2] + a.r && Math.hypot(x - o[0], y - o[1]) < Math.hypot(a.x - o[0], a.y - o[1])) return null; return z; };
  const cria = (fig, [x, y], d = 0, o = {}) => ({ fig, x, y, z: M.alt(x, y) ?? 0, r: corpo(fig)[0], some: 1, d, f: Math.random() * 8, anda: false, t: Math.random() * 2, vx: 0, vy: 0, casa: [x, y], solto: 1.8, ...o });
  const mover = (a, vx, vy, dt) => {
    const l = Math.hypot(vx, vy); if (l < 0.01) { a.anda = false; return false; } const v = a.v || 2.9; vx *= v / l; vy *= v / l; let ok = false;
    const L_ = a.lado || 1; for (const [g, s] of [[0, 1], [0.35, L_], [0.35, -L_], [0.7, L_], [0.7, -L_], [1.05, L_], [1.05, -L_], [1.4, L_], [1.4, -L_]]) { const co = Math.cos(g) * (g ? Math.max(0.35, Math.cos(g)) : 1), se = Math.sin(g) * s * (g ? Math.max(0.35, Math.cos(g)) : 1), X = vx * co - vy * se, Y = vx * se + vy * co; const z = pode(a, a.x + X * dt, a.y + Y * dt); if (z !== null) { a.x += X * dt; a.y += Y * dt; a.z = z; ok = true; if (g) a.lado = s; break; } }
    const sx = (vx + vy) / R2, sy = -(vy - vx) / R2, an = Math.atan2(sx, sy) / (Math.PI / 4); let dif = Math.abs(an - a.d); dif = Math.min(dif, Math.abs(8 - dif), Math.abs(dif - 8)); if (!a.anda || dif > 0.68) a.d = (Math.round(an) + 8) % 8; a.anda = true; return ok; // direção na tela → uma das 8 poses; perto da divisa entre duas, fica na que já estava
  };
  const vira = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y; a.d = (Math.round(Math.atan2((dx + dy) / R2, -(dy - dx) / R2) / (Math.PI / 4)) + 8) % 8; a.anda = false; };
  const passeia = (b, dt) => {
    b.t -= dt; if (b.t < 0) { if (Math.hypot(b.x - b.casa[0], b.y - b.casa[1]) > b.solto) { b.vx = b.casa[0] - b.x; b.vy = b.casa[1] - b.y; b.t = 1; } else if (b.vx || b.vy) { b.vx = b.vy = 0; b.t = 1.5 + Math.random() * 3; } else { const an = (Math.floor(Math.random() * 8) * Math.PI) / 4; b.vx = Math.cos(an); b.vy = Math.sin(an); b.t = 0.6 + Math.random() * 1.2; } }
    b.v = 0.95; if (!mover(b, b.vx, b.vy, dt) && b.anda) { b.vx = b.vy = 0; b.anda = false; }
  };
  const largo = (b) => (R.evoluida(b.fig) ? 1.1 : 1), vista = (dx, dy) => Math.hypot(((dx + dy) / R2) * PPM / 50, (((dy - dx) / R2) * PPM * 0.5) / 30); // 1 = um corpo de distância na tela
  const atras = (trilha, n) => { let d = 0; for (let i = trilha.length - 1; i > 0; i--) { d += vista(trilha[i][0] - trilha[i - 1][0], trilha[i][1] - trilha[i - 1][1]); if (d >= n) return trilha[i - 1]; } return null; }; // o ponto da trilha a n corpos de quem vai na frente
  const pisa = (trilha, a) => { const l = trilha.at(-1); if (!l || Math.hypot(l[0] - a.x, l[1] - a.y) > 0.1) { trilha.push([a.x, a.y, a.z]); if (trilha.length > 130) trilha.shift(); } };
  // ── SEGUIR ── cada companheiro tem um lugar na trilha de quem vai na frente (`atras`). Ele corta caminho em linha reta quando dá; quando não dá, vai pela própria trilha, que é
  // caminho certo porque alguém já passou por ali; e, fora dela, procura a volta (`contorna`). Se mesmo assim ficar preso ou para trás, some numa poeirinha e aparece no lugar dele (`busca_`)
  const cabe = (b) => Math.min(b.r, 0.2); // na trilha, ninguém é mais largo do que quem a abriu
  const reto = (b, p) => { const dx = p[0] - b.x, dy = p[1] - b.y, l = Math.hypot(dx, dy), n = Math.ceil(l / 0.16); let a = { x: b.x, y: b.y, z: b.z, r: cabe(b) }; for (let i = 1; i <= n; i++) { const x = b.x + (dx * i) / n, y = b.y + (dy * i) / n, z = pode(a, x, y); if (z === null) return false; a = { x, y, z, r: a.r }; } return Math.abs(a.z - (p[2] ?? a.z)) < 0.7; };
  // a volta: procura casa por casa, a partir dele, até alcançar o alvo ou um ponto da trilha
  const contorna = (b, alvo) => {
    const G = 0.32, k = (i, j) => i * 4096 + j, vem = new Map([[k(0, 0), null]]), fila = [{ i: 0, j: 0, x: b.x, y: b.y, z: b.z, r: cabe(b) }]; for (let n = 0; n < fila.length && n < 1400; n++) {
      const a = fila[n]; if (Math.hypot(a.x - alvo[0], a.y - alvo[1]) < 0.42 && Math.abs(a.z - (alvo[2] ?? a.z)) < 0.7) { const r = [alvo]; for (let q = a; q && (q.i || q.j); q = vem.get(k(q.i, q.j))) r.unshift([q.x, q.y, q.z]); return r; }
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const i = a.i + di, j = a.j + dj, c = k(i, j); if (vem.has(c)) continue; const x = b.x + i * G, y = b.y + j * G, z = pode(a, x, y); if (z === null) continue; vem.set(c, a); fila.push({ i, j, x, y, z, r: a.r }); }
    } return null;
  };
  const rumo = (b, trilha, k) => { // para onde ele vai agora, sabendo que o lugar dele é trilha[k]
    const p = trilha[k]; if (reto(b, p)) { b.volta = null; return p; } if (b.volta?.length && Math.hypot(b.volta.at(-1)[0] - p[0], b.volta.at(-1)[1] - p[1]) > 1.6) b.volta = null; // o lugar já mudou: pensa de novo
    if (b.volta?.length) { while (b.volta.length > 1 && (Math.hypot(b.volta[0][0] - b.x, b.volta[0][1] - b.y) < 0.2 || reto(b, b.volta[1]))) b.volta.shift(); if (b.volta.length === 1 && Math.hypot(b.volta[0][0] - b.x, b.volta[0][1] - b.y) < 0.25) b.volta = null; else return b.volta[0]; }
    if (b.meta && b.meta.t > 0 && Math.hypot(b.meta.p[0] - b.x, b.meta.p[1] - b.y) > 0.12) return b.meta.p; // segura a decisão um instante, para não ficar trocando de ideia
    for (let i = k; i >= 0; i -= 3) { const q = trilha[i], d = Math.hypot(q[0] - b.x, q[1] - b.y); if (d < 3.4 && d > 0.12 && reto(b, q)) { b.meta = { p: q, t: 0.2 }; return q; } } // o ponto mais adiantado da trilha a que dá para ir em linha reta
    return null;
  };
  const busca_ = (b, trilha, n, lider) => { if (!b.some_) b.some_ = { t: 0, trilha, n, lider }; };
  const sumico = (b, dt) => { // some, troca de lugar e aparece
    const q = b.some_, A = 0.16; q.t += dt; b.anda = b.corre = false; if (q.t < A) { b.some = Math.max(0.05, 1 - q.t / A); return; }
    if (!q.foi) { q.foi = true; const pof = () => { for (let i = 0; i < 7; i++) po.push({ x: b.x + (Math.random() - 0.5) * 0.5, y: b.y + (Math.random() - 0.5) * 0.5, z: b.z + Math.random() * 0.5, t: -Math.random() * 0.08, s: Math.random() * 10 - 5 }); }; if (parceiros.includes(b)) pof(); const l = q.lider, tr = q.trilha; let c = null; for (let i = 0; i < tr.length && !c; i++) { const k = indice(tr, q.n) - i; for (const e of [k, k + 2 * i]) { const p = tr[e]; if (p && !c && vista(p[0] - l.x, p[1] - l.y) > 0.75) c = p; } } c ??= [l.x, l.y, l.z]; [b.x, b.y, b.z] = c; b.volta = b.meta = null; b.ritmo = 3; b.preso = b.longe = 0; b.atrasado = false; vira(b, l); if (parceiros.includes(b)) pof(); }
    b.some = Math.min(1, (q.t - A) / 0.22); if (b.some >= 1) b.some_ = null;
  };
  const indice = (trilha, n) => { let d = 0; for (let i = trilha.length - 1; i > 0; i--) { d += vista(trilha[i][0] - trilha[i - 1][0], trilha[i][1] - trilha[i - 1][1]); if (d >= n) return i - 1; } return 0; };
  const comitiva = (lider, fila, trilha, dt, v) => {
    let n = 0, antes = lider; for (const b of fila) {
      n += 0.52 * (largo(antes) + largo(b)); antes = b; if (b.rota) continue; if (b.some_) { sumico(b, dt); continue; } if (b.cedeu > 0) { b.preso = 0; continue; } const dl = vista(b.x - lider.x, b.y - lider.y), k = indice(trilha, n), p = trilha[k]; if (!p) { b.anda = false; continue; } const d = Math.hypot(p[0] - b.x, p[1] - b.y);
      b.longe = dl > n + 4.5 ? (b.longe ?? 0) + dt : 0; if (b.longe > 1 || dl > 13) { busca_(b, trilha, n, lider); continue; } // ficou para trás de vez
      if (dl < 0.8 && Math.abs(b.z - lider.z) < 0.6) { b.anda = false; b.atrasado = true; b.preso = 0; continue; } // encostado em quem ele segue: espera abrir espaço
      if (!lider.anda && !b.atrasado && d < 1.4 && dl < n + 1.2) { b.anda = false; b.preso = 0; continue; } b.sossego = Math.max(0, (b.sossego ?? 0) - dt); if (b.sossego && d < 1.5) { b.anda = false; if (d > 0.8 && lider.anda) b.preso = (b.preso ?? 0) + dt; else if (d > 0.8) b.preso = (b.preso ?? 0) + dt * 0.6; if (b.preso > 1.2 && dl > n + 0.8) busca_(b, trilha, n, lider); continue; } b.atrasado = d > 0.3; if (d <= 0.14) { b.anda = false; b.preso = 0; b.volta = null; continue; }
      if (b.meta) b.meta.t -= dt; let alvo = rumo(b, trilha, k); b.pensa = Math.max(0, (b.pensa ?? 0) - dt); if (!alvo && !b.pensa) { b.pensa = 0.35; b.volta = contorna(b, p); alvo = b.volta?.[0] ?? null; }
      const x0 = b.x, y0 = b.y, d0 = b.d; let foi = 0; if (alvo) { const da = Math.hypot(alvo[0] - b.x, alvo[1] - b.y), r = b.r; b.v = alvo === p ? Math.min(d * 9, d > 0.9 ? v * 1.45 : v * 1.04) : v * (d > 0.9 ? 1.45 : 1.1); b.r = cabe(b); if (mover(b, alvo[0] - b.x, alvo[1] - b.y, Math.min(dt, da / b.v))) foi = Math.hypot(b.x - x0, b.y - y0) / Math.max(1e-6, Math.min(dt * b.v, da)); b.r = r; }
      // olhar para os lados só quando a direção nova se firma: sem isso ele treme nas curvas
      if (b.d !== d0 && b.anda) { b.quer = b.quer?.[0] === b.d ? [b.d, b.quer[1] + dt] : [b.d, 0]; if (b.quer[1] < 0.05) b.d = d0; } else b.quer = null;
      // travou? as pernas param, ele tenta outra volta, e em pouco mais de um segundo aparece no lugar certo (se já está perto, só espera: alguém está no lugar dele)
      if (foi < 0.35 || (d > 0.8 && (b.ritmo ?? 9) < 0.6)) { b.preso = (b.preso ?? 0) + dt; if (b.preso > 0.12) b.anda = false; if (b.preso > 0.3 && !b.pensa) { b.pensa = 0.45; b.volta = contorna(b, p); } if (b.preso > 1.2 && d > 0.6 && dl > n + 0.8) busca_(b, trilha, n, lider); } else if ((b.ritmo ?? 9) > 0.8) b.preso = Math.max(0, (b.preso ?? 0) - dt * 2);
    }
  };
  // ninguém atrapalha quem manda: se o herói vem na direção de um companheiro, ele sai para o lado antes; e, se ficar na frente do herói, fica transparente
  const licenca = (dt) => {
    const dx = eu.x - (eu.lx ?? eu.x), dy = eu.y - (eu.ly ?? eu.y), l = Math.hypot(dx, dy); eu.lx = eu.x; eu.ly = eu.y; if (eu.anda && l > 0.001 && l < 0.5) { eu.rx = dx / l; eu.ry = dy / l; }
    for (const b of parceiros) {
      const ex = b.x - eu.x, ey = b.y - eu.y, perto_h = vista(ex, ey); b.vidro = Math.max(0, Math.min(1, (b.vidro ?? 0) + (perto_h < 0.85 && ex - ey > -0.02 && !b.some_ ? dt : -dt) * 7)); // ex − ey < 0: está na frente dele, para quem olha
      if (!eu.anda || b.some_ || b.rota || eu.rx === undefined) continue; const f = ex * eu.rx + ey * eu.ry, s = ex * -eu.ry + ey * eu.rx; if (f < -0.1 || f > 2.1 || Math.abs(s) > 0.75) continue;
      const lado = b.cede && Math.abs(s) < 0.35 ? b.cede : s >= 0 ? 1 : -1, v = (eu.corre ? 6.4 : 4.2) * dt, r = b.r; b.r = 0.14; let foi = false; for (const q of [lado, -lado]) { for (const [a, c] of [[q, 0], [q * 0.8, 0.6], [q * 0.5, 0.86]]) { const z = pode(b, b.x + (-eu.ry * a + eu.rx * c) * v, b.y + (eu.rx * a + eu.ry * c) * v); if (z !== null) { b.x += (-eu.ry * a + eu.rx * c) * v; b.y += (eu.rx * a + eu.ry * c) * v; b.z = z; b.cede = q; foi = true; break; } } if (foi) break; } b.r = r; if (foi) { b.cedeu = 0.35; b.empurra = 0.15; b.v = 3.4; }
    } for (const b of parceiros) if ((b.cedeu = (b.cedeu ?? 0) - dt) <= 0) b.cede = 0;
  };
  const separa = (fila, outros, dt) => { // colisão: ninguém entra no corpo de ninguém; quem está sobrando dá um passo para o lado
    for (const b of fila) { if (b.some_ || b.rota) continue; let ex = 0, ey = 0; for (const c of outros) { if (c === b || Math.abs(c.z - b.z) > 0.8 || c.some < 1) continue; let dx = b.x - c.x, dy = b.y - c.y; const d = vista(dx, dy), m = 0.49 * (largo(b) + largo(c)), forca = c === eu ? 2.4 : 1; if (d >= m) continue; if (d < 0.05) { const k = fila.indexOf(b) * 2.1 + 0.7; dx = Math.cos(k); dy = Math.sin(k); } const l = Math.hypot(dx, dy) || 1; ex += (dx / l) * (1 - d / m) * forca; ey += (dy / l) * (1 - d / m) * forca; }
      const e = Math.hypot(ex, ey); if (e < 0.06) continue; const q = (Math.min(1, e * 2.6) * (eu.corre ? 6.2 : 4.4) * dt) / e, r = b.r; b.r *= 0.6; for (const [X, Y] of [[ex, ey], [ex, 0], [0, ey], [-ey, ex], [ey, -ex]]) { const z = pode(b, b.x + X * q, b.y + Y * q); if (z !== null) { b.x += X * q; b.y += Y * q; b.z = z; break; } } b.r = r; if (!b.anda && e > 0.2) { b.empurra = 0.18; b.v = 3; } }
  };
  // depois dos empurrões, o que conta é quanto cada um saiu do lugar de verdade: quem marcha sem avançar sossega, e só volta a andar quando o lugar dele se afastar um pouco
  const acalma = (lider, fila, dt) => { for (const b of fila) { const an = b.ax === undefined ? 0 : Math.hypot(b.x - b.ax, b.y - b.ay) / Math.max(1e-4, dt); b.ax = b.x; b.ay = b.y; b.ritmo = (b.ritmo ?? 0) + (Math.min(8, an) - (b.ritmo ?? 0)) * Math.min(1, dt * 9); if (b.anda && b.ritmo < 0.5) { b.toa = (b.toa ?? 0) + dt; if (b.toa > 0.1) { b.anda = b.corre = false; b.sossego = 0.25; if (!lider.anda) b.atrasado = false; } } else b.toa = 0; } };
  const enfileira = (lider, fila, trilha) => { // ao chegar num lugar: cada um num canto livre em volta, e a trilha passa por eles
    const postos = [lider]; for (const [i, b] of fila.entries()) { let m = null; for (let r = 0.8; r < 4 && !m; r += 0.3) for (let k = 0; k < 16; k++) { const an = Math.PI * (0.9 + i * 0.35) + (k % 2 ? -1 : 1) * ((k + 1) >> 1) * 0.39, x = lider.x + r * Math.cos(an), y = lider.y + r * Math.sin(an), z = pode({ ...b, x: lider.x, y: lider.y, z: lider.z, r: b.r }, x, y); if (z === null || M.obst.some((o) => Math.abs(o[3] - z) < 1 && Math.hypot(x - o[0], y - o[1]) < o[2] + b.r) || postos.some((o) => vista(x - o.x, y - o.y) < 0.5 * (largo(b) + largo(o)))) continue; m = [x, y, z]; break; } if (m) [b.x, b.y, b.z] = m; else [b.x, b.y, b.z] = [lider.x, lider.y, lider.z]; b.atrasado = false; b.anda = false; b.volta = b.meta = b.some_ = null; b.preso = b.longe = 0; if (b.some < 1 && lider === eu) b.some = 1; postos.push(b); }
    trilha.length = 0; const pts = [...fila].reverse().concat(lider); for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 10; k++) { const a = pts[i], c = pts[i + 1], q = k / 10; trilha.push([a.x + (c.x - a.x) * q, a.y + (c.y - a.y) * q, a.z + (c.z - a.z) * q]); } trilha.push([lider.x, lider.y, lider.z]);
  };

  const mimo = (fig) => { som.toca('carinho'); voz(fig, { t: 0.12 }); };

  // ── entrar num lugar ──
  const vai = (nome, pos) => {
    M = LUGARES[nome]; estado.lugar = nome; if (modo !== 'menu') estado.foi = { ...estado.foi, vila: 1, [nome]: 1, ...(nome === 'brejo' && { candeia: 1 }) }; const p = pos ?? M.inicio; eu = cria(estado.heroi.fig, p, 1); todos = [eu]; grupos = []; fum.length = 0; primeira = true; folga = 2.5; perto = null; olho = null;
    parceiros = estado.time.map((f, i) => cria(R.figDe(f), [eu.x, eu.y], 1, { ref: f })); if (M.baus && !M.comBaus) { M.comBaus = true; M.obst0 = [...M.obst0, ...M.baus.map((q) => [...q.p, 0.42, M.alt(...q.p) ?? 0])]; M.obst = M.obst0; } enfileira(eu, parceiros, rastro); abrePortoes(); if (M.est === 'torre' && M.medeAgua) { for (const p of M.pecas) if (p.nome && p.fora) { p.q = 1; p.n = 8; refaz(p); } M.agua = M.medeAgua(M.zv); } brasas = [0, 1, 2].map((i) => (acesa(i) ? 1 : 0)); if (modo !== 'menu') { som.musica(M.de ?? nome); som.ambiente(M.interior ? null : nome === 'torre' ? 'raizes' : nome); if (nome !== 'vila' && !M.interior) som.prepara('luta', ...(nome === 'raizes' && !estado.raizes.chefe ? ['chefe'] : nome === 'torre' && !estado.torre.chefe ? ['miudo'] : [])); }
    if (nome === 'vila') {
      brasP = cria(3, [-1.0, -2.6], 7, { fala: bras, rot: 'Falar com Brás', parado: true }); tomeP = cria(2, [-0.6, -5.0], 0, { fala: tome, rot: 'Falar com Tomé', parado: true }); olaP = cria(43, [3.4, -4.7], 7, { fala: ola, rot: 'Falar com Dona Olá', parado: true }); todos.push(brasP, tomeP, olaP);
      const casas = { telhinho: [-9.2, 8.2], cobalto: [-9.6, 1.2], vitral: [3.6, 3.2], lumari: [4.6, -0.6], bolota: [9.4, -1.2], nuvelo: [-4.6, 11], trisco: [-8.2, -2.6], capim: [9.6, 4.6], tamico: [0.4, 10.6] };
      for (const [id, c] of Object.entries(casas)) if (!estado.time.some((f) => f.id === id)) todos.push(cria(R.PARCEIROS[id].fig, c, 1, { bicho: id, rot: `Fazer carinho em ${R.PARCEIROS[id].nome}`, fala: async () => { const b = todos.find((x) => x.bicho === id); b.salta = true; b.bal = '♥'; mimo(b.fig); diz(FALAS[id]); await segue(); b.salta = false; b.bal = null; } }));
    } else if (!M.interior) nasce();
    for (const q of M.gente ?? []) todos.push(cria(q.fig, q.p, q.d, { rot: `Falar com ${q.nome}`, parado: true, fala: () => prosa(q) }));
    ivoP = null; if (nome === 'estrada' && !estado.ivo && !estado.tronco) { ivoP = cria(42, xy(...IVO), 0, { parado: true }); todos.push(ivoP); }
    if (nome === 'nogueiral') {
      jatobaP = cria(4, xy(-10.2, -4.2), 1, { fala: jatoba, rot: 'Falar com Dona Jatobá', parado: true }); todos.push(jatobaP, cria(5, xy(-3.2, -9.4), 0, { fala: () => loja('Pinho', 'Noz, chá e mel! A casca vai de brinde. Eu uso a minha.'), rot: 'Falar com Pinho', parado: true }));
      for (const [fig, n, c, f] of [[30, 'Galhim', [-3, -4.4], 'O Galhim deixa você contar as folhas dele. Hoje são nove.'], [32, 'Caranoz', [-10.6, -8.6], 'O Caranoz sai da noz devagarinho, olha você e volta. Foi um elogio.'], [34, 'Sapumelo', [5.6, -10], 'O Sapumelo pisca o chapéu três vezes. Deve ser bom-dia.']]) { const b = cria(fig, xy(...c), 1, { rot: `Fazer carinho no ${n}`, fala: async () => { b.salta = true; b.bal = '♥'; mimo(b.fig); diz(f); await segue(); b.salta = false; b.bal = null; } }); todos.push(b); }
    }
    if (nome === 'raizes' && estado.raizes.chefe) {
      const mima = (b, f) => async () => { b.salta = !R.grande(b.fig); b.bal = '♥'; mimo(b.fig); diz(f); await segue(); b.salta = false; b.bal = null; }, T = cria(37, xy(1.4, 19.4), 0, { rot: 'Fazer carinho no Tiritão', parado: true }); T.fala = mima(T, 'O Tiritão abre um olho, encosta o focinho quentinho em você e volta a dormir. Parou de tremer.'); todos.push(T);
      for (const [u, v] of [[-1.8, 17.8], [4.4, 18.2]]) { const b = cria(36, xy(u, v), 1, { rot: 'Fazer carinho no Tiritico' }); b.fala = mima(b, 'O Tiritico mostra o cachecol. Alguém fez para ele, faz muito tempo.'); todos.push(b); }
    }
    if (nome === 'brejo') todos.push((pavioP = cria(56, estado.brejo.p1 && estado.brejo.p2 && estado.brejo.p3 ? xy(3.6, 23.2) : xy(0.2, -3.0), 0, { fala: pavio, rot: 'Falar com Pavio', parado: true })));
    if (nome === 'candeia') {
      ciraP = cria(46, xy(-2.3, -3.6), 1, { fala: cira, rot: 'Falar com Dona Cira', parado: true }); todos.push(ciraP, cria(54, xy(3.0, -5.6), 0, { fala: girino, rot: 'Falar com Girino', parado: true }), (anselmoP = cria(47, xy(15.7, -20.4), 0, { fala: anselmo, rot: 'Falar com Seu Anselmo', parado: true })), (ninaP = cria(55, xy(-3.6, -8.2), 1, { fala: nina, rot: 'Falar com Nina', parado: true })), (pavioP = cria(56, estado.torre.oleo ? xy(3.4, -9.0) : xy(0.0, 23.0), 1, { fala: pavio, rot: 'Falar com Pavio', parado: true }))); if (estado.torre.oleo) poeMiudo();
      for (const [fig, n, c, f] of [[48, 'Axolume', [1.2, -7.6], 'O Axolume acende as brânquias, uma de cada vez. Está mostrando que sabe contar até seis.'], [52, 'Sapolume', [-5.0, -5.4], 'O Sapolume enche o papo de luz, muito sério, e solta um «coac» do tamanho de uma ervilha.'], [51, 'Libelim', [4.6, -2.0], 'A Libelim para no ar, entorta a cabeça e vê você de cabeça para baixo. Parece preferir assim.']]) { const b = cria(fig, xy(...c), 1, { rot: `Fazer carinho em ${n}`, fala: async () => { b.salta = true; b.bal = '♥'; mimo(b.fig); diz(f); await segue(); b.salta = false; b.bal = null; } }); todos.push(b); }
    }
    if (nome === 'raizes' && estado.raizes.chefe) void busca('brejo').catch(() => 0); if (nome === 'brejo') void busca('candeia').catch(() => 0);
    if (nome === 'nogueiral' && estado.forno) void busca('raizes').catch(() => 0);
    if (nome === 'estrada' && estado.time.some((f) => Object.keys(f.formas).length || f.nivel > 6)) void busca('nogueiral').catch(() => 0); // já vai buscando a próxima vila
    placa.textContent = M.nome; placa.classList.remove('some'); void placa.offsetWidth; placa.classList.add('some'); veu = 1;
  };
  const entra = async (nome, pos) => { // como `vai`, mas busca o lugar se ele ainda não veio
    if (!LUGARES[nome].cor) { if (!CASAS[nome]) diz('Um instante, a trilha é comprida...'); try { Object.assign(LUGARES[nome], await busca(nome)); } catch { diz('Não consegui carregar este lugar. Confira a internet e tente de novo.'); await segue(); return false; } }
    vai(nome, pos); larga(nome); return true;
  };
  // a memória do celular: ficam o lugar de agora, a vila e os dois últimos; os mais antigos se carregam de novo quando se volta a eles
  const larga = (nome) => { if (CASAS[nome]) return; const i = perto3.indexOf(nome); if (i >= 0) perto3.splice(i, 1); perto3.push(nome); for (const [n, q] of Object.entries(LUGARES)) if (q.cor && !q.interior && n !== 'vila' && n !== nome && !perto3.slice(-3).includes(n) && !(nome === 'brejo' && n === 'candeia')) { for (const k of ['cor', 'vivo', 'z', 'zv', 'tc', 'tz', 'pecas', 'agua', 'chao', 'casco', 'forno_', 'comBaus', 'medeAgua']) delete q[k]; busca.larga?.(n); } };
  // os portões de raiz são peças do cenário com nome: abertos, somem de vez e deixam de barrar
  const aberto = (n) => { if (n === 'sempre') return true; const r = estado[M.est ?? 'raizes']; if (M.est === 'brejo') return !!(r.p1 && r.p2 && r.p3); if (M.est === 'torre') return !!r['p' + n.slice(-1)]; return n === 'portao1' ? r.p1 : n === 'portao2' ? r.p2 : n === 'portao3' ? r.p1 && r.p2 && r.p3 : false; };
  const abrePortoes = () => { if (!M.obst0) return; for (const p of M.pecas) if (p.nome) p.fora = !!aberto(p.nome); M.obst = M.obst0.filter((o) => !o[4] || !aberto(o[4])); };
  // ── as casas: a porta que abre, a trancada, quem mora ali e as coisas para olhar (casas.js) ──
  const some_ = async () => { for (let i = 1; i <= 8; i++) { veu = i / 7; await pausa(28); } veu = 1.2; }; // a tela escurece antes de trocar de cenário
  const bate = (q) => async () => {
    if (q.para) { eu.anda = false; som.toca('porta', { v: 0.8 }); const pronto = LUGARES[q.para].cor ? null : busca(q.para).catch(() => 0); await some_(); if (pronto) { const t = setInterval(() => { veu = 1.2; }, 30); await pronto; clearInterval(t); } if (await entra(q.para, null)) guarda(); return; }
    som.toca('tranca'); eu.bal = '...'; await pausa(420); eu.bal = null; await diga(q.diz);
  };
  const ganha = async ([id, n, aviso], k) => { estado.achou = { ...estado.achou, [k]: 1 }; if (id === 'moedas') estado.moedas += n; else if (R.EQUIPOS[id]) estado.equip[id] = (estado.equip[id] ?? 0) + n; else estado.itens[id] = (estado.itens[id] ?? 0) + n; guarda(); som.toca('achou'); await diga(aviso); };
  const olha = (c) => async () => {
    const nova = c.ganha && !estado.achou[c.k]; for (const f of nova ? c.antes : c.falas) await diga(...(Array.isArray(f) ? f : [f])); if (nova) await ganha(c.ganha, c.k);
    if (c.dorme) { diz('Descansar um pouco?', '', 'O time se recupera.'); if (await escolhe([{ t: 'Descansar', ico: 'descansar', cl: 'acao', v: 1 }, { t: 'Agora não', ico: 'voltar', cl: 'aux', v: 0 }], 'tres')) { limpa(); await some_(); void som.vinheta('descanso'); descansa(); const t = setInterval(() => { veu = 1.2; }, 30); await pausa(900); clearInterval(t); guarda(); } }
  };
  const prosa = async (q) => {
    const n = estado.falou[q.k] ?? 0, fs = n ? q.falas[(n - 1) % q.falas.length] : q.primeira(estado), b = todos.find((a) => a.fig === q.fig); estado.falou = { ...estado.falou, [q.k]: n + 1 }; guarda();
    for (const f of fs) { if (f === '...') { b.bal = '...'; await pausa(1000); b.bal = null; } else await diga(f, q.nome); } if (!n && q.ganha) await ganha(q.ganha, q.k);
  };
  // os baús escondidos: abrem uma vez só
  const abreBau = (q) => async () => { if (estado.achou[q.k]) return void (await diga('Vazio. Você já passou por aqui.')); som.toca('abre'); estado.achou = { ...estado.achou, [q.k]: 1 }; eu.bal = '!'; await pausa(450); eu.bal = null; await ganha(q.ganha, q.k); };
  const nasce = (mais = false) => { // os grupos de três voltam a cada visita; `mais` = só os que passaram a existir agora
    if (!mais) grupos = []; for (const t of M.trechos) { if (t.se && !t.se(estado)) continue; if (mais && grupos.some((x) => x.trecho === t.nome)) continue; if (mais && !t.se) continue; for (const [i, o] of t.onde.entries()) { const nv = Math.min(t.nv[1], t.nv[0] + Math.floor((i / t.onde.length) * (t.nv[1] - t.nv[0] + 1))), c = xy(...o), ids = [0, 1, 2].map((k) => (t.junto ? t.quem[k] : t.quem[Math.floor(Math.random() * t.quem.length)])); grupos.push({ nv, trecho: t.nome, missao: t.missao, ids, casa: c, rastro: [], m: ids.map((id, k) => cria(R.MATO[id].fig, [c[0] - 0.5 * k, c[1]], 1, { casa: c, solto: 2.6 })) }); const gr = grupos.at(-1); enfileira(gr.m[0], gr.m.slice(1), gr.rastro); } }
    if (M.est === 'torre') { if (estado.torre.p3 && !estado.torre.chefe && !grupos.some((x) => x.chefe)) grupos.push({ nv: 25, trecho: 'chefe', ids: ['medulume', 'miudo', 'medulume'], casa: M.toca, rastro: [], chefe: true, m: [[-4.4, -9.9, 63], [0, -6.6, 64], [4.4, -9.9, 63]].map(([u, v, f]) => cria(f, xy(u, v), 0, f === 64 ? { z: -2.5, submerso: 15 } : {})) }); return; }
    if (M.toca && !estado.raizes.chefe) grupos.push({ nv: 17, trecho: 'chefe', ids: ['tiritico', 'tiritao', 'tiritico'], casa: M.toca, rastro: [], chefe: true, m: [[-1.6, 17.6, 36], [1.4, 19.4, 37], [4.4, 17.8, 36]].map(([u, v, f]) => cria(f, xy(u, v), 0)) });
  };
  const IVO = [4.8, 4.4];
  const descansa = () => { for (const f of estado.time) f.vida = null; };

  // ── conversas ──
  const bras = async () => { const cansado = estado.time.some((f) => f.vida !== null); descansa(); guarda(); if (cansado) void som.vinheta('descanso'); diz(cansado ? 'Sopa quente e cobertor. Pronto, todo mundo novo!' : 'Todos bem-dispostos! O barco está no píer, do outro lado da ponte.', 'Brás'); await segue(); };
  // as lojas: o balcão de sempre, e as peças que cada um vende
  const PECAS = { Tomé: ['palha', 'gorro', 'lenco', 'colete', 'sino'], Pinho: ['faixa', 'noz', 'flores', 'cinto', 'folhas', 'pena', 'espelhinho', 'chumbo'], Girino: ['chuva', 'tiara', 'galocha', 'cortica', 'rede', 'toco', 'oculos'] };
  const ARMAS = { Tomé: ['luva', 'testeira', 'fita'], Pinho: ['garra', 'tora', 'trama'], Girino: ['anzol', 'ancora', 'lume'] };
  const lojaPecas = async (quem, armas) => {
    let f = armas ? (quem === 'Tomé' ? 'Cada arma pede um corpo. Já vi ovelha de garra. Não foi bonito.' : quem === 'Girino' ? 'Arma de brejo! Quem fez foi o seu Anselmo, com sobra de pescaria.' : 'Escolha pelo corpo de quem vai usar: pata, testa ou asa.') : quem === 'Tomé' ? 'Tudo usado só uma vez. Por mim. Para testar.' : quem === 'Girino' ? 'Peça de brejo: não enferruja, não afunda e quase não chora.' : 'Peça boa, feita na mata! Prove antes de levar. Ou leve antes de provar.';
    for (;;) { diz(f, quem, `Você tem ${estado.moedas} moedas.`); const v = await escolhe([...(armas ? ARMAS : PECAS)[quem].map((id) => { const x = R.EQUIPOS[id], tem = (estado.equip[id] ?? 0) + estado.time.filter((q) => Object.values(q.equip).includes(id)).length, meus = x.tipo && estado.time.filter((q) => R.TIPO_ARMA[x.tipo].includes(q.id)).map(R.nomeDe); return { t: x.nome, ico: id, preco: x.preco, som: 'moedas', s: `${x.tipo ? (meus.length ? `Para ${meus.join(' e ')}. ` : 'Ninguém do seu time usa. ') : R.LUGAR_EQ[x.em] + '. '}${R.textoEq(id) || x.diz}${x.mais ? '.' : ''}${tem ? ` Você tem ${tem}.` : ''}`, nao: estado.moedas < x.preco, v: id }; }), { t: 'Voltar ao balcão', ico: 'voltar', cl: 'aux', v: null }], 'tres'); if (!v) return; estado.moedas -= R.EQUIPOS[v].preco; estado.equip[v] = (estado.equip[v] ?? 0) + 1; guarda(); f = `${R.EQUIPOS[v].nome}! Para usar, abra o Menu, em Equipar.`; }
  };
  const loja = async (quem, f) => {
    for (;;) { diz(f, quem, `Você tem ${estado.moedas} moedas.`); const v = await escolhe([...Object.entries(R.ITENS).map(([id, x]) => ({ t: x.nome, ico: id, preco: x.preco, som: 'moedas', s: `${x.diz} Na mochila: ${estado.itens[id] ?? 0}`, nao: estado.moedas < x.preco, v: id })), { t: 'Ver armas', ico: 'luva', s: 'Uma para cada tipo de corpo: patas, testa ou asas.', v: '?' }, { t: 'Ver equipamentos', ico: 'equipar', s: 'Chapéus, lenços e amuletos para o time.', v: '!' }, { t: 'Até logo', ico: 'voltar', cl: 'aux', v: null }], 'tres'); if (!v) return; if (v === '!' || v === '?') { await lojaPecas(quem, v === '?'); f = 'Mais alguma coisa?'; continue; } estado.moedas -= R.ITENS[v].preco; estado.itens[v] = (estado.itens[v] ?? 0) + 1; guarda(); f = 'Boa escolha! Mais alguma coisa?'; }
  };
  const tome = () => loja('Tomé', 'Fruta, chá e mel, tudo fresco. Só não me pergunte o caminho de volta.');
  const jatoba = async () => {
    const cansado = estado.time.some((f) => f.vida !== null); descansa(); guarda(); if (cansado) void som.vinheta('descanso');
    diz(cansado ? 'Sopa de castanha e um banquinho para cada um. Pronto, inteiros de novo!' : estado.vivo ? 'Escute só o forno! Hoje de manhã nasceu um Feito. O primeiro em dois meses. E eu chorei em cima da massa.' : estado.forno ? 'A porta das Raízes fica no fundo da mata, depois das pontes. Leve gente forte.' : 'Visita! Fazia tempo. Se vieram pelo forno, ele fica ali, nas raízes da Nogueira.', 'Dona Jatobá'); await segue();
    if (!estado.vivo && !estado.cantiga) { estado.cantiga = 1; guarda(); som.vinheta('derrota', 0.6); await diga('Laiá, laiá... Repare não. Faz dois meses que eu acordo com essa cantiga na cabeça.', 'Dona Jatobá'); await diga('Não sei onde aprendi. Mas quando canto me dá uma saudade, menina... De quê, também não sei.'.replace('menina', estado.heroi.fig ? 'menino' : 'menina'), 'Dona Jatobá'); }
    else if (estado.vivo && estado.cantiga < 2) { estado.cantiga = 2; guarda(); await diga(`${estado.heroi.nome} pergunta da cantiga.`); await diga('Cantiga? Que cantiga? Eu não canto. Nunca cantei.', 'Dona Jatobá'); eu.bal = '...'; await diga('Ela não está brincando.'); eu.bal = null; }
  };
  // Dona Olá pergunta o seu nome todo dia (HISTORIA.md, §5)
  const ola = async () => {
    const h = estado.heroi.nome, D = 'Dona Olá', F = [
      ['Bom dia! Que carinha boa. Como é mesmo o seu nome?', `${h}. Bonito. Vou guardar.`],
      ['Ah, gente nova na vila! Como é mesmo o seu nome?', `${h}! Tenho a impressão de que já varri esse nome.`],
      ['Está vendo este chão? Todo dia eu varro, e todo dia ele esquece. Como é mesmo o seu nome?', `${h}. O chão e eu nos damos bem.`],
      ['Você anda com três! Eu acho que já tive um Feito. Um grande. Ou foi um sonho. Como é mesmo o seu nome?', `${h}. Se eu lembrar do sonho, conto.`],
      estado.vivo ? ['Hoje acordei com frio, e agora passou. Engraçado, não é? Como é mesmo o seu nome?', `${h}. Obrigada. Não sei por quê, mas obrigada.`] : ['Tem dias em que eu quase lembro de uma coisa. Aí o forno estala, e passa. Como é mesmo o seu nome?', `${h}. Isso. Quase.`],
    ], [a, b] = F[Math.min(estado.ola, 9) % F.length]; estado.ola++; guarda(); await diga(a, D); await diga(b, D);
  };
  // o mascarado: a primeira vez que ele aparece de dia (HISTORIA.md, §4)
  const duelo = async () => {
    livre = false; tec.clear(); dedo = null; perto = null; const I = ivoP, h = estado.heroi, eles = R.TIMES[R.CONTRA[R.timeDe(estado.time)]].ids, nv = Math.max(5, Math.min(...estado.time.map((f) => f.nivel))), Q = 'Mascarado'; for (const a of [eu, ...parceiros]) { a.anda = false; a.corre = false; } limpa(); som.musica('raizes', { s: 0.6 }); vira(I, eu); vira(eu, I);
    foco = I; await pausa(900); foco = null; olho = null;
    if (!estado.viuIvo) {
      eu.bal = '!'; await diga('A lanterna esquenta de repente na sua mão. A Brasa nunca tinha feito isso.'); eu.bal = null;
      await diga('Essa brasa. Onde você arrumou isso?', Q); I.bal = '...'; await pausa(700); I.bal = null; await diga('Não. Não responde. Volta para casa. A estrada não é lugar para você.', Q);
      parceiros[0].salta = true; voz(parceiros[0].fig); await diga(`${R.nomeDe(estado.time[0])} entra na sua frente e não sai.`); parceiros[0].salta = false; await diga('Está bem. Então me mostra que você aguenta.', Q); estado.viuIvo = 1; guarda();
    } else await diga('De novo? Você sempre foi assim. Digo... parece que é assim. Vamos.', Q);
    const m = eles.map((id, i) => cria(R.PARCEIROS[id].fig + (nv > R.NV_EVOLUI ? 1 : 0), [I.x + 0.5 * (i - 1), I.y + 0.5], I.d, { espelho: true })), gr = { nv, ids: eles, m, casa: [I.x, I.y], rastro: [], trecho: 'ivo', rival: true }; grupos.push(gr);
    const como = await encontra(gr); if (como !== 'venceu') return; livre = false; limpa(); estado.ivo = 1; estado.itens.mel = (estado.itens.mel ?? 0) + 1; guarda(); vira(I, eu); vira(eu, I); som.musica('raizes', { s: 0.6 });
    await diga('...Melhorou.', Q); eu.bal = '?'; await pausa(600); eu.bal = null; await diga('Esquece. Eu não disse nada.', Q); await diga('Você vai acender o forno de Nogueiral, não vai? Então faz uma coisa: pergunta à carpinteira da cantiga dela. Pergunta antes. E pergunta depois.', Q);
    I.parado = false; foco = null; void anda(I, [xy(IVO[0] + 3.4, IVO[1] + 3.6)], 3.6); await pausa(900); for (let i = 10; i >= 0; i--) { I.some = i / 10; await pausa(60); } todos = todos.filter((a) => a !== I); ivoP = null; som.toca('achou');
    estado.equip.azul = (estado.equip.azul ?? 0) + 1; guarda(); await diga('No lugar em que ele estava, ficou um pote de mel, do tipo que só a sua vila faz. Está embrulhado num lenço azul.', '', 'Você guardou 1 pote de mel e o Lenço azul. O time pode usar: Menu, Equipar.'); som.musica('estrada'); livre = true; painel(true);
  };
  const forno = async () => {
    if (estado.vivo) return void (await diga('O forno ronca baixinho. A Nogueira inteira cheira a pão.'));
    const J = 'Dona Jatobá';
    if (estado.forno) return void (await diga('O forno está frio. Uma das pedras ainda guarda um restinho de calor.'));
    vira(jatobaP, eu); jatobaP.bal = '!'; await diga('Isso na sua lanterna... é uma brasa do forno do Brás? Faz dois meses que esta boca não esquenta.', J); jatobaP.bal = null;
    await diga(`${estado.heroi.nome} abre a lanterna e põe a Brasa no forno.`); som.toca('pira'); for (let i = 0; i <= 20; i++) { aceso = i / 20; await pausa(45); } for (const b of todos.slice(1)) b.salta = true; await pausa(900); for (const b of todos.slice(1)) b.salta = false;
    await diga('O fogo pega, ronca, e a Nogueira inteira estala. Por um instante, é verão.'); for (let i = 20; i >= 0; i--) { aceso = (i / 20) * (0.7 + Math.random() * 0.3); await pausa(55); } aceso = 0; eu.bal = '...';
    await diga('E apaga. Como se alguém tivesse soprado por baixo.'); eu.bal = null; await diga('Então não era falta de brasa. Tem alguma coisa lá embaixo bebendo o calor.', J);
    await diga('As raízes da Nogueira vão até o fundo da mata. Lá tem uma porta, e ela se fechou sozinha na noite em que o forno morreu.', J); await diga('Guarde o que sobrou da Brasa. E, quando o time cansar, a minha casa é de vocês.', J); estado.forno = true; guarda();
  };
  const porta = async () => {
    estado.porta = true; guarda(); if (!estado.forno) { diz('Raízes trançadas fecham a porta. Do outro lado, bem longe, alguma coisa respira.'); await segue(); return; }
    diz('A lanterna esquenta na sua mão. As raízes sentem a Brasa, estalam e se afastam, uma por uma.'); som.toca('raiz'); await segue(); estado.raizes = { ...estado.raizes, aberta: true }; guarda();
  };
  // ── As Raízes ──
  const diga = async (t, q, ...x) => { diz(t, q, ...x); await segue(); };
  const olhaPara = async (p, ms) => { olho = [...p]; olho.z = M.alt(...p) ?? 0; await pausa(ms); };
  const pira = (i) => async () => {
    if (M.est === 'brejo') return void (await lamparina(i));
    const n = `p${i + 1}`; if (estado.raizes[n]) return void (await diga('A pira queima baixinho. O ar em volta ficou mais leve.'));
    await diga('Uma pira de pedra, fria faz tempo. Você encosta a Brasa.'); estado.raizes = { ...estado.raizes, [n]: true }; som.toca('pira'); for (let k = 0; k <= 16; k++) { brasas[i] = k / 16; await pausa(40); } guarda();
    const abriu = i === 0 ? 0 : i === 1 ? 1 : -1, todas = estado.raizes.p1 && estado.raizes.p2 && estado.raizes.p3, faltam = 3 - ['p1', 'p2', 'p3'].filter((k) => estado.raizes[k]).length;
    for (const k of [abriu, todas ? 2 : -1]) if (k >= 0) { await olhaPara(M.portoes[k], 900); abrePortoes(); som.toca('raiz'); await pausa(1300); }
    olho = null; await diga(todas ? 'As três piras estão acesas. O portão grande, no meio, se desfez.' : abriu >= 0 ? 'As raízes não gostam de calor: um portão se abriu.' : 'O fogo pegou. O portão grande estremeceu, mas não abriu.', '', todas ? '' : `Falta${faltam > 1 ? 'm' : ''} ${faltam} ${faltam > 1 ? 'piras' : 'pira'} para o portão do meio.`);
  };
  const chefe = async (gr) => {
    if (M.est === 'torre') return void (await chefeTorre(gr));
    livre = false; tec.clear(); dedo = null; perto = null; for (const a of [eu, ...parceiros]) { a.anda = false; a.corre = false; } limpa(); const T = gr.m[1];
    if (!estado.raizes.viuChefe) {
      await olhaPara(M.toca, 1100); await diga('O chão treme. Não é terremoto: é alguém tremendo de frio.'); T.bal = '...'; som.toca('vozgrande', { v: 0.7 }); await diga('Uma salamandra enorme, enrolada num ninho de folhas. A barriga dela brilha. É o calor do forno de Nogueiral.'); T.bal = '!';
      await diga('Ela bebeu tudo, e mesmo assim não esquentou. E acaba de ver a sua Brasa.'); T.bal = null; estado.raizes = { ...estado.raizes, viuChefe: true }; olho = null; await pausa(500);
    }
    const como = await encontra(gr); if (como !== 'venceu') return; livre = false; limpa(); estado.raizes = { ...estado.raizes, chefe: true }; estado.vivo = true; estado.itens.fruta = (estado.itens.fruta ?? 0) + 4; estado.itens.mel = (estado.itens.mel ?? 0) + 1; estado.moedas += 120; estado.equip.cachecol = (estado.equip.cachecol ?? 0) + 1; for (const f of estado.time) R.muda(f, 'laco', 8);
    vai('raizes', [eu.x, eu.y]); guarda(); const G = todos.find((a) => a.fig === 37); await olhaPara(M.toca, 900); G.bal = '...'; await diga('O Tiritão senta, cansado. Ainda treme.'); await diga(`${estado.heroi.nome} chega perto e abre a lanterna. Não para tirar o calor dele. Para dividir.`); G.bal = '♥'; mimo(37); for (const b of todos.slice(1)) if (b.fig === 36) b.bal = '♥';
    await diga('Ele encosta o focinho na Brasa, bem de leve. E, pela primeira vez em muito tempo, para de tremer.'); void som.vinheta('vitoria', 0.8); await diga('O calor que ele guardava sobe pelas raízes, devagar, de volta para casa.', '', 'O forno de Nogueiral acendeu.', 'Você recebeu 120 moedas, 4 frutas doces, 1 pote de mel e o Cachecol do Tiritão.'); for (const b of todos) b.bal = null; olho = null; livre = true; painel(true);
  };
  // ── O brejo das luzes ── as lamparinas: acender é tirar de alguém a saudade que ela guarda. Ninguém diz isso (HISTORIA.md, §2)
  const CHAMA = [['Na chama, uma voz de homem: «Volta Logo. É assim que o barco vai se chamar. Volta Logo.»', 'Alguém ri, bem de perto. Uma risada de criança.'], ['Na chama, uma menina chama: «Pipoca! Desce daí, Pipoca!» E um miado, lá em cima.'], ['Na chama, dois pares de pés dançam num cais molhado. Alguém canta baixinho, fora do tom.']];
  const lamparina = async (i) => {
    const n = `p${i + 1}`, dono = M.donos[i]; if (estado.brejo[n]) return void (await diga(`A lamparina de ${dono} queima quieta. Já não se ouve nada nela.`));
    await diga(`Uma lamparina de louça, do tamanho de um banco. No pé, uma plaquinha: «${dono}».`); await diga('Você encosta a Brasa no pavio.'); estado.brejo = { ...estado.brejo, [n]: true }; som.toca('pira'); for (let k = 0; k <= 16; k++) { brasas[i] = k / 16; await pausa(40); } guarda();
    som.vinheta('derrota', 0.5); for (const f of CHAMA[i]) await diga(f); eu.bal = '...'; await diga('Depois, só o fogo.'); eu.bal = null; const faltam = 3 - [0, 1, 2].filter(acesa).length;
    if (!faltam) { await olhaPara(M.portoes[0], 900); abrePortoes(); som.toca('raiz'); await pausa(1300); olho = null; await diga('As três estão acesas. Na Ponte das Lamparinas, o portão de taboa se desmancha sozinho.'); if (pavioP) { [pavioP.x, pavioP.y] = xy(3.6, 23.2); pavioP.z = M.alt(pavioP.x, pavioP.y) ?? pavioP.z; } }
    else await diga('Longe dali, no portão da ponte, uma das três tigelas se acende.', '', `Falta${faltam > 1 ? 'm' : ''} ${faltam} ${faltam > 1 ? 'lamparinas' : 'lamparina'}.`);
  };
  const conta = (k) => { const n = estado.falou[k] ?? 0; estado.falou = { ...estado.falou, [k]: n + 1 }; guarda(); return n; };
  const pavio = async () => {
    const P = 'Pavio', l = [0, 1, 2].filter((i) => estado.brejo[`p${i + 1}`]).length; vira(pavioP, eu);
    if (estado.torre.oleo) return void (await diga(um_(['Pode ficar com raiva. Eu fico até você terminar.', 'Em Vidraça o vidro mostra de onde as coisas vieram. Vá. Depois a gente conversa, se você quiser.']), P));
    if (estado.lugar === 'candeia') {
      if (conta('pavio3')) return void (await diga(um_(['Se for à torre, leve alguém que enxergue no escuro. A minha luz não chega mais.', 'Bonita, a cidade daqui. Conte quantas janelas estão acesas. Depois conte de novo, outro dia.']), P));
      await diga('Bom lugar para olhar, não acha? Aquela torre era o farol. Dali vinha o óleo de todas as lamparinas.', P); await diga('Numa noite, um peixe a engoliu. Um peixe! Do tamanho da saudade de uma cidade inteira.', P);
      await diga('Chamam ele de O Afogado. Não é um bom nome. Ninguém perguntou qual era o dele.', P); pavioP.bal = '...'; await pausa(900); pavioP.bal = null; await diga('A luz de Pavio pisca, falha, e volta mais fraca.'); await diga('Não é nada. É a idade.', P); return;
    }
    if (l === 3) {
      if (conta('pavio2')) return void (await diga('Vá, vá. Candeia é logo ali. Peça um bolinho à Dona Cira. Ela finge que não gosta de elogio.', P));
      await diga('Viu só? Três pessoas vão dormir sem chorar esta noite. Por sua causa.', P); await diga('Agora me faça um favor. Quando chegar a hora, lembre-se de que eu fui educado. E de que ajudei.', P); await diga('Por quê?', estado.heroi.nome); await diga('Porque você vai me odiar assim mesmo.', P);
      await diga('Ele tira o chapéu para você. A luz dele fica um pouco mais fraca.'); return;
    }
    if (conta('pavio1')) return void (await diga(l === 2 ? 'Só mais uma! O portão já está até tremendo.' : 'Três lamparinas: uma lá embaixo, depois do campo; uma no Taboal, à esquerda; e uma no alto, depois do Cais dos Sapos.', P, `Acesas: ${l} de 3.`));
    pavioP.bal = '!'; await pausa(400); pavioP.bal = null; await diga('Boa tarde! Ou boa noite. Aqui é sempre quase, nunca sei o que dizer.', P); await diga('Pavio, às suas ordens. Vaga-lume, aposentado. A luz já foi melhor. Não repare.', P);
    await diga('A Ponte das Lamparinas só se abre para quem traz luz. São três no caminho, todas apagadas. Essa sua Brasa dá conta.', P); await diga('Cada uma é de alguém de Candeia. Acenda sem medo. Eles vão dormir melhor.', P); await diga('Quando diz isso, ele olha para o chão.');
  };
  const cira = async () => {
    if (estado.torre.chefe && !estado.torre.oleo) return void (await acendeMae());
    const C_ = 'Dona Cira', cansado = estado.time.some((f) => f.vida !== null); vira(ciraP, eu); descansa(); guarda(); if (cansado) void som.vinheta('descanso');
    if (!estado.brejo.cira) {
      await diga('Entre, entre! Cuidado com a terceira tábua. Ela tem opinião.', C_); await diga('Esta é a Candeia-Mãe. É o nosso forno: fui eu que acendi, faz trinta anos. Cada lamparina miúda em volta dela é de um de nós.', C_);
      await diga('De umas semanas para cá, ela fraqueja. E quando ela fraqueja, as pessoas se lembram. De tudo, ao mesmo tempo.', C_); await diga('Escute só. Parece chuva, mas é gente chorando.', C_);
      await diga('Eu mesma passei a manhã assim. Agora há pouco parou. Que coisa: parou, e fiquei com os pés doendo, feito quem dançou a noite toda.', C_); eu.bal = '...'; await diga('Ela está descalça.'); eu.bal = null;
      await diga('O óleo vinha da torre, lá atrás. Vá ver, do mirante. E, quando o time cansar, a minha casa é a do telhado cor de telha.', C_); estado.brejo = { ...estado.brejo, cira: true }; guarda(); return;
    }
    if (estado.barco.pediu && !estado.barco.tabua) {
      await diga('Uma tábua boa, para o barco do Anselmo? Madeira que não apodrece? Leve a terceira. Essa aqui, a que tem opinião.', C_); await diga('Range toda vez que eu piso. Trinta anos pensando em trocar, e nunca tive coragem. Nem sei por quê.', C_); eu.bal = '...'; await pausa(700); eu.bal = null;
      await diga('Embaixo da tábua, riscado a canivete: «B + C, primeira dança».'); await diga('Que letrinha caprichada. De quem será?', C_, 'Você guardou a Terceira tábua.'); estado.barco = { ...estado.barco, tabua: true }; som.toca('achou'); guarda(); return;
    }
    if (estado.torre.oleo) return void (await diga(cansado ? 'Caldo de taboa e cobertor. Pronto! E o feioso manda lembranças.' : um_(['Ele só come se eu cantar. Eu nem sei onde aprendi essa música.', 'Vidraça fica depois das dunas. Leve a lente embrulhada, que vidro é bicho sentido.', 'Ninguém chora mais aqui. Não é bom? É bom. Só ficou quieto demais.']), C_));
    await diga(cansado ? 'Caldo de taboa e cobertor. Pronto! Todo mundo aceso de novo.' : estado.brejo.torre ? 'Então você viu. O Seu Anselmo está remendando o barco. Só ele chega lá, e só quando a água deixa.' : um_(['O mirante fica depois da ponte de trás. Dali se vê a torre inteira. O que sobrou dela.', 'Trinta anos acesa! Devia ter tido festa. Acho que teve. Com quem será que eu dancei?']), C_);
  };
  const anselmo = async () => {
    vira(anselmoP, eu); const n = conta('anselmo'), A = 'Seu Anselmo', B = estado.barco;
    if (!n) { await diga('Bonito nome para um barco, não acha? Volta Logo. Está pintado ali, na proa.', A); await diga('Só não sei quem é que tinha de voltar.', A); eu.bal = '...'; await pausa(900); eu.bal = null; await diga('Acordei com o travesseiro molhado. Deve ser goteira.', A); if (!estado.brejo.torre) return; }
    if (!estado.brejo.torre) return void (await diga(um_(['Peixe, hoje, nenhum. Fugiram todos para o fundo. Alguma coisa grande passou por aqui.', 'A vara pequena? É minha. Não sei por que é pequena.']), A));
    if (!B.pediu) {
      await diga('Para a torre? Levar, eu levo. Mas o casco está com um furo do tamanho de um pão.', A); await diga('Preciso de uma tábua que não apodreça. A Dona Cira entende de tábua. E de breu, para vedar. Breu do bom, só na Vila Afogada: os Quebralodos se esfregam nele.', A);
      await diga('E preciso do caminho. Entre aqui e a torre, é pedra até onde a vista alcança.', A); await diga('Engraçado. Eu sabia esse caminho de cor. Remava com... com quem eu remava?', A); eu.bal = '...'; await pausa(900); eu.bal = null;
      await diga('Pergunte ao Girino. A lamparina dele está quase apagada, coitado. Ele anda se lembrando de tudo.', A, 'Para o barco: a tábua (Dona Cira), o breu (Vila Afogada) e o caminho (Girino).'); estado.barco = { ...B, pediu: true }; guarda(); nasce(); return;
    }
    if (!B.pronto) {
      const falta = [!B.tabua && 'a tábua, com a Dona Cira', !B.breu && 'o breu, na Vila Afogada, atrás da praça', !B.rota && 'o caminho, com o Girino'].filter(Boolean); if (falta.length) return void (await diga(`Ainda falta ${falta.length > 1 ? falta.slice(0, -1).join(', ') + ' e ' + falta.at(-1) : falta[0]}.`, A));
      await diga('Tábua de dança, breu de Quebralodo e memória de vendedor. Nunca vi barco mais bem remendado.', A); await some_(); som.toca('bate1', { v: 0.7 }); await pausa(300); som.toca('bate2', { v: 0.7 }); await pausa(300); som.toca('bate1', { v: 0.7 }); await pausa(500); som.toca('achou'); await diga('Pronto. O Volta Logo volta a boiar.', A); estado.barco = { ...estado.barco, pronto: true }; guarda();
    }
    diz(estado.torre.oleo ? 'De barco até a torre? Agora é passeio! Ele até acena para a gente.' : 'Três pedras à esquerda, a torta, e nunca a quarta. Vamos?', A, estado.torre.chefe ? '' : 'Na Torre Afundada, os grupos têm nível 22 a 24.');
    if (!(await escolhe([{ t: 'Ir para a torre', s: 'Dá para voltar quando quiser', ico: 'barco', cl: 'ouro acao', v: 1 }, { t: 'Agora não', ico: 'voltar', cl: 'aux', v: 0 }], 'tres'))) return;
    const pronto = LUGARES.torre.cor ? null : busca('torre').catch(() => 0); som.toca('barco'); await some_(); if (pronto) { const t = setInterval(() => { veu = 1.2; }, 30); await pronto; clearInterval(t); } if (await entra('torre', null)) { guarda(); await chega('torre'); }
  };
  const girino = async () => {
    if (estado.barco.pediu && !estado.barco.rota) {
      const G = 'Girino'; await diga('O caminho da torre? Lembro! Lembro até do que não vivi, esta semana. Três pedras à esquerda, a torta, e nunca, nunca a quarta.', G); await diga('O Anselmo me ensinou. Ele e a menina dele. Ela remava na frente e cantava errado de propósito.', G); await diga('...Não conte a ele que eu contei. Ele me olhou, ontem, como se eu falasse de outra pessoa.', G, 'Você aprendeu o caminho até a torre.');
      estado.barco = { ...estado.barco, rota: true }; som.toca('achou'); guarda(); return;
    }
    await loja('Girino', estado.torre.oleo ? um_(['Sabe que esqueci o aniversário de todo mundo? Que alívio. Que... enfim. Uma vela?', 'Lanterna, corda, chapéu! Lenço ninguém compra mais.']) : um_(['Lanterna, corda, chapéu! E um lenço, que você vai precisar.', 'Lembrei hoje do nome de todos os meus professores. Todos! Quer uma vela?', 'Pode olhar à vontade. Eu choro um pouquinho, mas dou troco certo.']));
  };
  const nina = async () => { vira(ninaP, eu); const n = conta('nina'), N = 'Nina'; if (!n) { await diga('Eu não estava chorando. Quem disse?', N); await diga('Olha que esquisito: meu bolso está cheio de biscoito de gato. E eu não tenho gato.', N); eu.bal = '...'; await pausa(900); eu.bal = null; await diga('Quer fruta? Eu troco. Não troco, não. Toma.', N); await ganha(['fruta', 2, 'Nina lhe deu 2 frutas doces.'], 'nina'); return; } await diga(um_(['O sapo grande canta quando eu fico triste. Ontem ele cantou até tarde. Mas eu nem fico triste.', 'De noite eu deixo a janela aberta. Não sei por quê. Entra um vento bom.', 'Se você vir um bichinho no telhado, me avisa? Não é meu. É só para saber.']), N); };
  const poco = async () => { if (estado.brejo.poco) return void (await diga('Os vaga-lumes sobem, veem que é você e descem de novo.')); await diga('Um poço sem água. No fundo, centenas de vaga-lumes. Você se debruça, e eles sobem todos ao mesmo tempo.'); await diga('Quando a luz baixa, tem um potinho na beirada. Alguém deixou ali para quem viesse pelas folhas.'); estado.brejo = { ...estado.brejo, poco: true }; await ganha(['potinho', 1, 'Você guardou o Potinho de luz, um amuleto raro.'], 'poco'); };
  const torre = async () => {
    await olhaPara(xy(14.6, 22.0), 1500); if (estado.torre.oleo) { await diga('A torre endireitou um palmo. No alto, a luz gira outra vez, vai longe por cima do brejo e bate em alguma coisa que brilha, lá nas dunas.'); olho = null; return; }
    await diga('No meio da água, uma torre torta. Lá embaixo, uma luz verde acende e apaga, bem devagar. Como quem respira.'); if (!estado.brejo.torre) { som.toca('vozgrande', { v: 0.6, r: 0.6 }); eu.bal = '!'; await diga('Alguma coisa enorme se mexe em volta dela. As lanternas da cidade balançam todas juntas.'); eu.bal = null; estado.brejo = { ...estado.brejo, torre: true }; guarda(); } olho = null; await diga('Só de barco se chega lá.', '', estado.barco.pronto ? 'O Volta Logo espera no cais, com o Seu Anselmo.' : 'O Seu Anselmo tem um barco, no cais, à direita da entrada da cidade.');
  };
  // ── A TORRE AFUNDADA ── os registros, a escada, quem guarda, o chefe e a volta. A história: HISTORIA.md, §4 e §6
  const daTorre = () => [
    ...M.registros.map((q, i) => ({ x: q[0], y: q[1], z: [3.4, 1.4, -0.6][i], r: 1.0, rot: estado.torre['p' + (i + 1)] ? 'Ver o registro' : 'Girar o registro', fala: registro(i) })),
    { x: xy(0, 12.4)[0], y: xy(0, 12.4)[1], z: 1.4, r: 1.4, rot: 'Olhar a caldeira', fala: caldeira }, { x: xy(-10.9, -7.0)[0], y: xy(-10.9, -7.0)[1], z: -0.6, r: 0.9, rot: estado.torre.nanquim ? 'Olhar a porta solta' : 'Bater na porta solta', fala: portasolta },
  ];
  const caldeira = async () => {
    if (estado.torre.lata) return void (await diga('A caldeira ainda está morna. Um peixe pequeno mora no medidor de pressão.')); await diga('Uma caldeira de cobre, do tamanho de uma casa de bicho. No pé dela, uma latinha de bico comprido: óleo de máquina.'); estado.torre = { ...estado.torre, lata: true }; som.toca('achou'); guarda(); await diga('Isso solta qualquer coisa emperrada.', '', 'Você guardou a Latinha de óleo.');
  };
  const registro = (i) => async () => {
    const k = 'p' + (i + 1), e = estado.torre; if (e[k]) return void (await diga(['O registro amarelo, todo aberto. Lá embaixo, a água ainda pinga.', 'O registro azul gira macio. Cheira a óleo.', 'O registro vermelho. A pena branca continua presa nele.'][i]));
    if (i === 1 && !e.lata) return void (await diga('O registro azul não se mexe nem com o time inteiro empurrando. A ferrugem comeu o eixo.', '', 'Óleo de máquina resolveria. Numa casa de máquinas deve haver algum.'));
    if (i === 2 && !e.guarda) return void (await diga('Um Escafolume põe o corpo na frente do registro. Ele não quer lutar. Ele só não quer que você gire.', '', 'Primeiro, os três que estão de guarda.'));
    if (i === 2) await diga('Presa no volante, uma pena branca, comprida, de um bicho que não é daqui.'); await diga(['Um volante amarelo, maior do que você. O time todo ajuda a girar.', 'Uma gota, duas, três. O registro azul suspira e cede.', 'Você gira o registro vermelho até o fim.'][i]);
    som.toca('rola'); await pausa(700); await olhaPara(M.centro[i], 700); som.toca('onda'); estado.torre = { ...estado.torre, [k]: true }; abrePortoes(); await pausa(1500); M.agua = M.medeAgua(M.zv); nasce(true); guarda(); som.toca('onda', { v: 0.6, r: 0.8 });
    await diga(['A água desce, reclamando, e para um andar abaixo. Havia uma casa de máquinas inteira ali.', 'Mais um andar aparece, devagar. Luzinhas. Dezenas de luzinhas, todas acesas.', 'A última água vai embora. No fundo, alguma coisa dourada brilha. E respira.'][i]); olho = null; await pausa(300);
  };
  const sobeEscada = async () => { diz('Lá em cima, amarrado na claraboia, o Volta Logo espera.'); if (!(await escolhe([{ t: 'Voltar para Candeia', ico: 'barco', cl: 'acao', v: 1 }, { t: 'Ficar', ico: 'voltar', cl: 'aux', v: 0 }], 'tres'))) return; som.toca('barco'); await some_(); if (await entra('candeia', xy(14.8, -19.4))) guarda(); };
  const cumpre = async (gr) => { // um grupo que guarda uma coisa da história: vencido, não volta
    const como = await encontra(gr); if (como !== 'venceu') return; livre = false; limpa();
    if (gr.missao === 'breu') { estado.barco = { ...estado.barco, breu: true }; som.toca('achou'); guarda(); await diga('O maior dos três se sacode, satisfeito. Do casco dele cai um bocado de breu, preto e cheiroso.', '', 'Você guardou o Breu do bom.'); }
    if (gr.missao === 'guarda') { estado.torre = { ...estado.torre, guarda: true }; guarda(); await diga('Os três saem da frente, sem pressa. O Escafolume olha para o fundo do poço, olha para você, e baixa a cabeça.', '', 'O registro vermelho está livre.'); }
    livre = true; painel(true);
  };
  const portasolta = async () => {
    const N = 'Nanquim', nv = 40; if (estado.torre.nanquim) return void (await diga('Uma porta sem casa. Do outro lado, alguém cantarola e carimba papéis.'));
    if (!estado.torre.bateu) { await diga('Três portas encostadas na parede. Só portas. Atrás delas não há nada.'); await diga('Você bate na do meio, por educação.'); som.toca('porta'); eu.bal = '!'; await pausa(700); eu.bal = null; await diga('«Um momento!», diz alguém, lá de dentro.'); } else { await diga('Você bate de novo.'); som.toca('porta'); await pausa(500); }
    const p = xy(-8.4, -8.4), Q = cria(65, p, 1, { parado: true, some: 0, z: -0.6 }); todos.push(Q); for (let i = 1; i <= 8; i++) { Q.some = i / 8; await pausa(60); } mimo(65);
    if (!estado.torre.bateu) { await diga('Boa noite. Ou bom dia. Perdi a janela junto com o resto da casa.', N); await diga('Nanquim, guardador de chaves. Tenho a chave de todas as portas que já não existem. É um serviço muito calmo.', N); estado.torre = { ...estado.torre, bateu: true }; guarda(); }
    diz('Dou uma destas chaves a quem me vencer. Vou logo avisando que sou bom nisso.', N, `Nível ${nv}. É opcional, e muito difícil. Dá para voltar quando quiser.`);
    if (!(await escolhe([{ t: 'Aceitar o desafio', s: `Nanquim, nível ${nv}`, ico: 'alvo', cl: 'acao', v: 1 }, { t: 'Hoje não', ico: 'voltar', cl: 'aux', v: 0 }], 'tres'))) { await diga('Sem pressa. A porta não vai a lugar nenhum. Nem a casa.', N); for (let i = 8; i >= 0; i--) { Q.some = i / 8; await pausa(50); } todos = todos.filter((b) => b !== Q); return; }
    const casa = xy(-3.0, 1.6), gr = { nv, trecho: 'segredo', ids: ['lamparina_', 'nanquim', 'lamparina_'].map((x) => (x === 'nanquim' ? x : 'medulume')), casa, rastro: [], chefe: true, fala: 'Nanquim ajeita a xícara na cabeça e abre os oito braços.', m: [cria(63, casa, 0, { z: -0.6 }), Q, cria(63, casa, 0, { z: -0.6 })] }; todos = todos.filter((b) => b !== Q); grupos.push(gr);
    const como = await encontra(gr); grupos = grupos.filter((x) => x !== gr); if (como !== 'venceu') return; livre = false; estado.torre = { ...estado.torre, nanquim: true }; estado.equip.perola = (estado.equip.perola ?? 0) + 1; estado.moedas += 900; guarda();
    await diga('Ora, ora. Faz quarenta anos que ninguém me despenteia.', N); await diga('Tome. É a chave de uma casa sem porta. Quando a porta aparecer, você já tem a chave. As pessoas costumam fazer ao contrário.', N, 'Você recebeu a Chave da casa sem porta, a Pérola negra e 900 moedas.'); livre = true; painel(true);
  };
  const chefeTorre = async (gr) => {
    livre = false; tec.clear(); dedo = null; perto = null; for (const a of [eu, ...parceiros]) { a.anda = false; a.corre = false; } limpa(); const T_ = gr.m[1], H = estado.heroi.nome;
    if (!estado.torre.viuChefe) {
      await olhaPara(M.toca, 1200); await diga('No meio do óleo, uma coisa do tamanho de um barco. A luz da torre está dentro dela. Acende e apaga, devagar.'); som.toca('vozgrande', { v: 0.7, r: 0.7 }); T_.bal = '!'; await diga('Ela se vira depressa, contente, para ver quem desceu a escada.'); await pausa(500); T_.bal = '...'; await diga('E não é quem ela esperava.'); T_.bal = null; estado.torre = { ...estado.torre, viuChefe: true }; olho = null; await pausa(400);
    }
    const como = await encontra(gr); if (como !== 'venceu') return; livre = false; limpa(); estado.torre = { ...estado.torre, chefe: true }; estado.moedas += 260; estado.itens.mel = (estado.itens.mel ?? 0) + 2; estado.equip.boia = (estado.equip.boia ?? 0) + 1; for (const f of estado.time) R.muda(f, 'laco', 8); guarda();
    const G = cria(64, M.toca, 0, { z: -2.5, submerso: 26, parado: true }); todos.push(G); grupos = grupos.filter((x) => x !== gr); som.musica('candeia', { s: 1.6 }); await olhaPara(M.toca, 900); G.bal = '...'; await diga('O Afogado afunda até os olhos. Cansou de ser grande.'); G.bal = null; await diga('No pescoço dele, apertada, uma boia velha. Tem uma plaquinha. Você tira as cracas com a manga.'); await diga('«MIÚDO. Se eu me perder, devolver ao Bento.»'); eu.bal = '...'; await pausa(900); eu.bal = null;
    await diga('Miúdo?', H); G.bal = '!'; for (let i = 26; i >= 12; i--) { G.submerso = i; await pausa(45); } som.toca('vozgrande', { v: 0.6, r: 1.1 }); await diga('Fazia muito tempo que ninguém o chamava assim.'); G.bal = '♥'; await diga('Ele não engoliu a luz. Mandaram tomar conta dela até alguém voltar. E ele tomou.'); await diga('Miúdo abre a boca, com muito cuidado, e põe a lente no chão, na sua frente. Depois empurra uma jarra de óleo com o focinho.'); void som.vinheta('vitoria', 0.8);
    await diga('Para a Candeia-Mãe, dá e sobra.', '', 'Você recebeu o Óleo do Farol e a Lente do Farol.', 'E mais: a Boia do Miúdo, 260 moedas e 2 potes de mel.'); G.bal = null; olho = null; livre = true; diz('Miúdo encosta as costas na beirada do tanque. Parece uma oferta.', '');
    if (await escolhe([{ t: 'Subir nas costas do Miúdo', s: 'Direto para Candeia', ico: 'barco', cl: 'ouro acao', v: 1 }, { t: 'Ainda não', s: 'O barco espera lá em cima', ico: 'voltar', cl: 'aux', v: 0 }], 'tres')) { livre = false; som.toca('onda'); await some_(); if (await entra('candeia', xy(1.6, -8.2))) { guarda(); await diga('Vocês saem da água no meio da praça, pingando. A cidade inteira olha.'); } } livre = true; painel(true);
  };
  const poeMiudo = () => { const b = cria(64, xy(5.6, -11.2), 7, { z: -0.70, submerso: 13, parado: true, rot: 'Fazer carinho no Miúdo' }); b.fala = async () => { b.bal = '♥'; mimo(64); await diga(um_(['Miúdo fecha os olhos. A água em volta dele fica morna.', 'Miúdo olha por cima do seu ombro, para ver se tem mais alguém com você. Não tem. Ele encosta em você mesmo assim.', 'Dona Cira passou aqui e deixou um prato. Miúdo guardou metade, do outro lado da mesa.'])); b.bal = null; }; todos.push(b); return b; };
  const acendeMae = async () => {
    const C_ = 'Dona Cira', P = 'Pavio'; vira(ciraP, eu); await diga('Isso aí na sua mão... Cheira a farol. Cheira a sábado.', C_); await diga('Ponha você. Foi você quem foi buscar.', C_); await olhaPara(M.forno, 700); await diga(`${estado.heroi.nome} despeja o óleo na Candeia-Mãe. A chama engole, tosse, e sobe.`); som.toca('pira'); for (let i = 0; i <= 26; i++) { aceso = 0.8 + i / 40; await pausa(45); } void som.vinheta('vitoria', 0.8); await diga('A cidade inteira fica da cor do meio-dia.');
    som.musica(null, { s: 1.2 }); await pausa(1400); eu.bal = '...'; await diga('E o barulho de chuva para. Em todas as casas, no mesmo minuto.'); eu.bal = null; await diga('Alguém, numa janela, olha para o lenço molhado na própria mão e não sabe de quem é.'); olho = null; estado.torre = { ...estado.torre, oleo: true }; guarda();
    const G = poeMiudo(); G.some = 0; await olhaPara([G.x, G.y], 500); som.toca('onda', { v: 0.7 }); for (let i = 1; i <= 8; i++) { G.some = i / 8; await pausa(50); } await diga('Na beira do tablado, um peixe enorme encosta o queixo na madeira. Olha para a Dona Cira. Só para ela.'); vira(ciraP, G); ciraP.bal = '?'; await pausa(600); ciraP.bal = null; await diga('Que bicho mais feio.', C_); await diga('...Por que é que ele me olha desse jeito?', C_); await diga('Tem uma marca aqui, de boia. E um nome riscado na nadadeira. «Bento.»', C_); eu.bal = '...'; await pausa(700); eu.bal = null; await diga('Quem é Bento?', C_); G.bal = '...'; await pausa(1500); G.bal = null;
    await diga('Bom. Aqui, bicho sem dono come. Vem cá, feioso.', C_); G.bal = '♥'; await diga('Ela coça a cabeça dele com a ponta do pé, marcando um compasso. Três por quatro. Ela não repara.'); G.bal = null; olho = null; som.musica('candeia', { s: 2 }); [pavioP.x, pavioP.y] = xy(3.4, -9.0); pavioP.z = M.alt(pavioP.x, pavioP.y) ?? pavioP.z; pavioP.some = 0; for (let i = 1; i <= 8; i++) { pavioP.some = i / 8; await pausa(50); } vira(pavioP, eu); vira(eu, pavioP);
    await diga('Eu avisei que você ia me odiar.', P); await diga('Um forno aceso devolve o calor. E cobra. Você nunca perguntou o quê.', P); await diga('A luz de Pavio está quase no fim. Ele sorri do mesmo jeito.'); await diga('Vá a Vidraça. Lá o vidro mostra de onde cada coisa veio. Leve essa lente. E leve essa sua Brasa.', P); vira(ciraP, eu);
    await diga('Essa lente rachou bem no meio, olhe. Em Vidraça eles emendam. Fica depois das dunas, onde a luz da torre está batendo.', C_, 'A estrada para Vidraça ainda está sendo feita.'); await diga('Volte quando quiser. Aqui, agora, é sempre dia de festa. Só não me lembro de qual.', C_);
  };
  const roda = async () => { if (estado.roda) diz('A roda de cogumelos está quieta. O chão no meio dela é morno.'); else { estado.roda = true; estado.itens.mel = (estado.itens.mel ?? 0) + 2; guarda(); som.toca('achou'); diz('Uma roda de cogumelos, escondida no canto da mata. No meio, alguém deixou dois potes de mel e um bilhete: «Para quem procura.»', '', 'Você guardou 2 potes de mel.'); } await segue(); };
  // os lugares trancados: dá para achar cedo e voltar muito depois
  const trancado = (k, ...t) => async () => { estado.viu = { ...estado.viu, [k]: 1 }; guarda(); som.toca('tranca'); diz(t[0], '', t[1], 'O lugar ficou marcado no mapa, com um cadeado.'); await segue(); };
  const gruta = trancado('gruta', 'Do outro lado da água, na pedra, há uma gruta que só aparece na maré baixa.', 'Não dá para ir a nado. Precisa de um Feito que navegue.'), fornovelho = trancado('fornovelho', 'A porta do forno velho está enferrujada por dentro. Alguma coisa bate, bem devagar, do outro lado.', 'Pela porta não dá. Talvez por baixo da terra.'), santuario = trancado('santuario', 'Do outro lado da água, uma porta de pedra com um sol gravado. A luz sai pelas frestas.', 'Não adianta bater. Quem guarda esta porta espera alguém que já tenha visto a terra sem sol.'), semporta = trancado('semporta', 'Na ilha em frente, uma casa branca com três janelas acesas. Você procura a porta, e não há nenhuma.', 'Alguém passa pela luz, lá dentro. Talvez a porta só exista na noite certa.'), copa = trancado('copa', 'Lá no alto da Nogueira-Mãe, no meio das folhas, há uma portinha com a luz acesa.', 'Não tem escada nem corda. Quem mora ali chega voando.');
  const barco = async () => { const la = estado.lugar === 'vila' ? 'estrada' : 'vila'; diz(la === 'vila' ? 'Voltar de barco para a vila?' : 'Atravessar para a Estrada do Barreiro?'); if (await escolhe([{ t: 'Embarcar', ico: 'barco', som: 'barco', cl: 'acao', v: 1 }, { t: 'Ficar', ico: 'voltar', cl: 'aux', v: 0 }], 'tres')) { if (await entra(la, la === 'vila' ? [14.4, -5.4] : null)) guarda(); } };
  const lampiao = async () => { diz('A luz é boa e a grama é macia. Descansar aqui?', '', 'O time se recupera, e os bichinhos do mato voltam para os lugares deles.'); if (await escolhe([{ t: 'Descansar', ico: 'descansar', cl: 'acao', v: 1 }, { t: 'Agora não', ico: 'voltar', cl: 'aux', v: 0 }], 'tres')) { void som.vinheta('descanso'); descansa(); nasce(); veu = 1; guarda(); } };
  const tronco = async () => {
    const f = estado.time.find((x) => Object.keys(x.formas).length); if (!f && !estado.tronco) { diz('Nogueiral fica adiante, mas um tronco fechou o caminho. Você empurra, e ele nem se mexe.', estado.heroi.nome, 'Com a força de um Feito evoluído, talvez.'); await segue(); return; }
    if (!estado.tronco) { diz(`${R.nomeDe(f)} põe o ombro no tronco. Você empurra junto. Ele range, rola um palmo, e abre uma passagem.`); som.toca('rola'); await segue(); estado.tronco = true; guarda(); }
    await passa(M.passagens[0]);
  };

  // ── as passagens: anda-se de um lugar para o outro, sem menu ──
  const passa = async (q) => { livre = false; som.toca(M.interior ? 'fecha' : 'passo_mapa'); tec.clear(); dedo = null; perto = null; for (const a of [eu, ...parceiros]) a.anda = false; limpa(); if (M.interior) await some_(); const ok = await entra(q.para, q.pos ?? null); if (!ok) { const k = M.inicio; eu.x += Math.sign(k[0] - eu.x) * 0.8; } else { guarda(); await chega(q.para); } livre = true; painel(true); };
  // a primeira vez em cada lugar: a câmera vai na frente e mostra aonde se chegou
  const CHEGA = {
    torre: [[xy(0, 1), 1900, 'A escada de corda acaba dentro do farol. O chão é um anel. No meio, onde devia haver uma escada, há água.'], [xy(1.6, 16.6), 1500, 'E a água está cheia de luz. Vem lá de baixo.']],
    brejo: [[xy(2, 3), 1900, 'O túnel acaba em água. Adiante, uma ponte comprida, cheia de lanternas. Está fechada.'], [xy(-17.2, -4.8), 1300, 'Não é dia nem noite. Aqui parece que é sempre a mesma hora.']],
    candeia: [[xy(0, 0.6), 2000, 'Uma cidade inteira em cima da água. No meio dela, uma lamparina do tamanho de uma casa.'], [xy(-13.6, -11), 1500, 'Tem um barulho no ar que parece chuva. Não é chuva.']],
  };
  const chega = async (n) => { if (!CHEGA[n] || estado.viu['chegou_' + n]) return; estado.viu = { ...estado.viu, ['chegou_' + n]: 1 }; guarda(); semPainel(); await pausa(900); for (const [p, ms, t] of CHEGA[n]) { await olhaPara(p, ms); await diga(t); } olho = null; await pausa(500); };

  // ── cenas: os personagens andam sozinhos, por um roteiro ──
  const anda = (a, pontos, v = 3.4) => new Promise((ok) => { if (pular) { const p = pontos.at(-1); [a.x, a.y] = p; a.z = M.alt(...p) ?? a.z; a.anda = false; ok(); return; } a.rota = { p: pontos.map((x) => [...x]), v, ok, t: 0 }; });
  const roteiro = (a, dt) => { const r = a.rota, [x, y] = r.p[0], d = Math.hypot(x - a.x, y - a.y); r.t += dt; if (pular || d < 0.16 || r.t > 0.6 + d / r.v * 2.5 + 3) { if (d >= 0.16) { a.x = x; a.y = y; a.z = M.alt(x, y) ?? a.z; } r.p.shift(); r.t = 0; if (pular && r.p.length) { [a.x, a.y] = r.p.at(-1); a.z = M.alt(a.x, a.y) ?? a.z; r.p.length = 0; } if (!r.p.length) { a.rota = null; a.anda = false; r.ok(); } return; } a.v = r.v; if (!mover(a, x - a.x, y - a.y, dt)) r.t += dt * 4; };
  const fala = async (quem, t) => { if (pular) return; diz(t, quem); if (await escolhe([{ t: 'Continuar', ico: 'avancar', cl: 'ouro acao', v: 0 }, { t: 'Pular a cena', ico: 'rapidez', cl: 'aux', v: 1 }], 'cena')) pular = true; semPainel(); };
  const pausa = (ms) => (pular ? Promise.resolve() : new Promise((r) => setTimeout(r, ms / vel)));
  // A ABERTURA (HISTORIA.md): o mundo visto de cima; a madrugada em que alguém tenta apagar o forno; a caneca na porta; e a manhã
  const cinema = (s) => document.documentElement.classList.toggle('cinema', s);
  const mundoDeCima = async () => { // a pintura do mapa-múndi, passeando do Forno-Mãe até a vila
    const q = el('div', 'prologo'), im = new Image(); im.src = 'mundo.png'; im.alt = ''; q.append(im); $('palco').append(q); await new Promise((ok) => { im.onload = im.onerror = ok; });
    const vista = (id, k, dy = 0) => { const [x, y] = naImagem(id), s = (k * Math.max(innerWidth / 1280, innerHeight / 900)); return `translate(${innerWidth / 2 - x * s}px,${innerHeight * 0.42 - (y + dy) * s}px) scale(${s})`; }, vaiPara = (id, k, seg, dy) => { im.style.transition = `transform ${seg / vel}s cubic-bezier(.35,0,.3,1)`; im.style.transform = vista(id, k, dy); };
    im.style.transform = vista('forno', 3.0, -62); void im.offsetWidth; q.classList.add('aberto'); vaiPara('forno', 2.5, 9, -40);
    await fala('', 'No alto da montanha mora o fogo mais velho do mundo. Chamam ele de Forno-Mãe.'); vaiPara('nogueiral', 1.9, 6); await fala('', 'Dele saiu uma brasa para cada vila. É do calor desses fornos que nascem os Feitos.'); vaiPara('costa', 2.6, 7);
    await fala('', 'Eles nascem, olham em volta e escolhem alguém. Nunca explicam por quê.'); await fala('', 'Faz dois meses, um dos fornos se apagou. Ninguém soube dizer como.'); limpa(); vaiPara('costa', 4.4, 3); await pausa(700); noite = 0.74; veu = 1; q.classList.add('fecha'); await pausa(900); setTimeout(() => q.remove(), 900);
  };
  const madrugada = async () => {
    noite = 0.74; fornoV = 1; som.musica('raizes', { doComeco: true }); som.ambiente('vila'); vai('vila', [-7.8, -5.6]); som.musica('raizes'); eu.some = 0; tomeP.some = brasP.some = olaP.some = 0; for (const b of todos) if (b.bicho) b.some = 0;
    const T = todos.find((a) => a.bicho === 'telhinho'), N = todos.find((a) => a.bicho === 'nuvelo'); T.x = -10.2; T.y = 10.4; N.x = -6.6; N.y = 10.2; for (const b of [T, N]) { b.z = M.alt(b.x, b.y) ?? 2.4; b.some = 1; b.parado = true; b.bal = 'z'; b.casa = [b.x, b.y]; } T.d = 1; N.d = 7;
    const I = cria(42, [-13.2, 6.2], 1, { parado: true }); todos.push(I); foco = I; await pausa(1300); await anda(I, [[-11.5, 6.9], [-9.7, 7.0], [-8.8, 7.9], [-8.7, 9.5]], 2.0); I.d = 3; await pausa(700);
    I.bal = '...'; await pausa(900); I.bal = null; som.toca('folha', { v: 0.7, r: 0.7 }); for (let i = 0; i <= 26; i++) { fornoV = 1 - 0.88 * (i / 26); await pausa(60); } T.bal = '!'; T.salta = true; som.toca('voz5', { r: 1.1 }); await pausa(500); T.salta = false; vira(T, I); await pausa(500); vira(I, T); T.bal = '?'; await pausa(1100); I.bal = '...'; await pausa(900); T.bal = I.bal = null;
    await fala('Brás', 'Quem está aí? Eu estou armado! Com uma pá!'); som.toca('pira', { v: 0.6 }); for (let i = 0; i <= 10; i++) { fornoV = 0.12 + 0.5 * (i / 10); await pausa(40); }
    limpa(); await anda(I, [[-8.6, 7.6], [-8.3, 5.4], [-8, 3], [-8, 0], [-8, -2.6], [-7.8, -4.1]], 4.6); I.d = 0; await pausa(700); await fala('', 'Na porta de uma casa, ele para. Fica ali um tempo, sem bater.'); limpa(); I.bal = '...'; await pausa(1000); I.bal = null; caneca = [-7.25, -4.75]; som.toca('guarda', { v: 0.7 }); await pausa(1000);
    void anda(I, [[-8, -2.6], [-8, 0.5]], 2.6); await pausa(700); veu = 1; for (let i = 0; i < 24 && !pular; i++) { veu = i / 20; await pausa(50); } foco = null; todos = todos.filter((a) => a !== I); noite = 0;
  };
  const abertura = async () => {
    modo = 'cena'; livre = false; pular = false; limpa(); cinema(true); const h = estado.heroi, moca = h.fig === 0; await mundoDeCima(); if (!pular) await madrugada(); foco = null; noite = 0; fornoV = 0.7; caneca = [-7.25, -4.75];
    vai('vila', [-7.8, -5.6]); eu.some = 0; tomeP.x = -7.75; tomeP.y = 1.0; tomeP.z = M.alt(-7.75, 1) ?? 2.4; brasP.d = 7; olaP.x = -3.4; olaP.y = -2.6; olaP.z = M.alt(-3.4, -2.6) ?? 0;
    const bichos = todos.filter((a) => a.bicho), roda = [[3.6, 1.8], [-1.6, 1.4], [3.9, -2.6], [1.2, 3.1], [4.4, 0.2], [-2.2, 0.4], [1.6, -3.3], [2.8, 3.2], [3.2, -3.6]]; bichos.forEach((b, i) => { b.casa = roda[i]; [b.x, b.y] = roda[i]; b.z = M.alt(b.x, b.y) ?? 0; b.solto = 1.5; });
    await pausa(1300); for (let i = 0; i <= 10 && !pular; i++) { eu.some = i / 10; await pausa(50); } eu.some = 1; eu.d = 1; await pausa(300); await anda(eu, [[-7.7, -5.1]], 2.2); eu.d = 1; eu.bal = '?'; await fala('', `De manhã, ${h.nome} abre a porta e quase pisa numa caneca. Azul, com a borda lascada.`); eu.bal = null; caneca = null; som.toca('guarda');
    await fala('', 'Faz par com a sua. Engraçado: você nunca soube que a sua tinha par.');
    await anda(tomeP, [[-7.8, -1.2], [-7.85, -3.8]], 3.8); vira(eu, tomeP); vira(tomeP, eu); eu.bal = tomeP.bal = '!'; await fala('Tomé', `${h.nome}! O forno quase apagou essa noite! O Brás está com cara de velório. A outra cara, não a de sempre.`); eu.bal = tomeP.bal = null;
    const desce = [[-7.8, -1.2], [-7.7, 0.3], [-2.7, 0.3]]; void anda(tomeP, [...desce, [-2.2, -1.2], [-1.6, -3.9], [-0.6, -5.0]], 3.5); await pausa(500); await anda(eu, [...desce, [-2.5, -1.4]], 3.3); limpa();
    vira(eu, olaP); vira(olaP, eu); await fala('Dona Olá', 'Bom dia! Que carinha boa. Como é mesmo o seu nome?'); await fala(h.nome, `${h.nome}, Dona Olá. Igual a ontem.`); await fala('Tomé', 'Ela pergunta todo dia. Eu já disse que era o prefeito. Ela me deu os parabéns.'); estado.ola = 1;
    await anda(eu, [[-2.2, -2.8], [-2.4, -3.5]], 3.0); vira(eu, brasP); vira(brasP, eu); await fala('Brás', 'Entraram aqui de madrugada. Alguém tentou apagar o nosso forno com as próprias mãos.'); await fala('Brás', 'Em Nogueiral, conseguiram. Faz dois meses que não nasce um Feito lá, e os que existem só sentem frio.');
    eu.bal = '...'; await fala('Brás', 'Uma brasa do nosso fogo pode acender o de lá. Eu iria, mas alguém precisa ficar aqui com a pá.'); eu.bal = null; await fala('Brás', `Vai você. E não vai ${moca ? 'sozinha' : 'sozinho'}. Ei, vocês! Formem os times!`);
    // os nove correm para os lugares: três trios em volta da fonte
    const lugar = { ofensivo: [[-2.6, 2.2], [-1.6, 3.2], [-2.9, 3.5]], defensivo: [[2.6, 3.4], [3.9, 2.7], [4.4, 3.9]], equilibrado: [[3.1, -3.3], [4.4, -2.6], [4.5, -4.0]] }, por = {}; olho = [0.9, -0.2];
    await Promise.all(Object.entries(lugar).flatMap(([t, ps]) => R.TIMES[t].ids.map((id, i) => { const b = bichos.find((x) => x.bicho === id); b.parado = true; (por[t] ??= []).push(b); return anda(b, [ps[i]], 3.9); }))); for (const b of bichos) vira(b, eu); pular = false;
    diz('Três times, e cada um tem o seu jeito. Vocês vão andar juntos por muito tempo, então escolha com calma.', 'Brás');
    const t = await new Promise((ok) => { let visto = null; const mostra = () => { for (const [k, bs] of Object.entries(por)) for (const b of bs) b.salta = b.seta = k === visto; if (visto) diz(R.TIMES[visto].nome, '', R.TIMES[visto].diz, R.TIMES[visto].ids.map((i) => `${R.PARCEIROS[i].nome}: ${R.PARCEIROS[i].diz}`).join(' ')); botoes([...Object.entries(R.TIMES).map(([k, x]) => ({ t: x.nome, s: x.ids.map((i) => `${R.PARCEIROS[i].nome} (${R.ELEMENTOS[R.PARCEIROS[i].el].nome})`).join(', '), fotos: x.ids.map((i) => R.PARCEIROS[i].fig), preso: k === visto, v: k })), { t: visto ? `Levar o ${R.TIMES[visto].nome}` : 'Toque num time para conhecer', ico: 'time', cl: visto ? 'ouro acao largo' : 'aux largo', nao: !visto, v: '!' }], (v) => { if (v === '!') { limpa(); ok(visto); } else { visto = v; R.TIMES[v].ids.forEach((i, k) => voz(R.PARCEIROS[i].fig, { t: k * 0.16 })); mostra(); } }, 'times'); }; mostra(); });
    estado.time = R.TIMES[t].ids.map((id) => R.novoParceiro(id, 1)); for (const b of bichos) { b.seta = b.salta = false; b.parado = false; } parceiros = por[t].map((b, i) => Object.assign(b, { ref: estado.time[i], fala: null, rot: null })); todos = todos.filter((a) => !parceiros.includes(a));
    await Promise.all(parceiros.map((b, i) => anda(b, [[[-2.2, -2.2], [-2.6, -0.9], [-1.4, -1.3]][i]], 3.9))); olho = null; const n = estado.time.map(R.nomeDe); eu.bal = '♥'; await fala('Brás', `${n[0]}, ${n[1]} e ${n[2]}. Bom time! Quando cansarem, venham me ver.`); eu.bal = null; await fala('Brás', 'E leve uma brasa do forno. Não, essa não. Leve esta aqui. Esta é a... Esta nunca apaga.'); brasP.bal = '...'; await fala(h.nome, 'De onde ela veio?'); await fala('Brás', 'Do forno, ora. Tudo vem do forno. Vai, vai, que a estrada é comprida.'); brasP.bal = null; await fala('', `${h.nome} guardou a Brasa na lanterna. É quente como uma mão.`); await fala('Brás', 'O barco está no píer, do outro lado da ponte. Cuide deles, que eles cuidam de você.');
    pular = false; cinema(false); fornoV = 1; estado.caneca = 1; for (const b of todos) if (b.bicho) b.solto = 1.8; enfileira(eu, parceiros, rastro); estado.pos = [eu.x, eu.y]; modo = 'mundo'; guarda(); livre = true; painel(true);
  };

  // ── o painel quando se está andando ──
  const objetivo = () => {
    const nv = Math.min(...estado.time.map((f) => f.nivel));
    if (M.interior) return `${M.nome}. Chegue perto das coisas para olhar; a saída é pela porta da frente.`;
    if (estado.lugar === 'vila') return estado.time.some((f) => R.vidaDe(f) < R.vidaMax(f)) ? 'O time está cansado. O Brás cuida deles.' : 'Leve a brasa até Nogueiral. O barco está no píer, do outro lado da ponte.';
    if (estado.lugar === 'raizes') { const n = ['p1', 'p2', 'p3'].filter((k) => estado.raizes[k]).length; return estado.raizes.chefe ? 'O calor voltou para Nogueiral. Atrás do ninho, um túnel desce para o brejo: é o caminho para Candeia.' : estado.time.every((f) => R.vidaDe(f) < R.vidaMax(f) * 0.5) ? 'O time está cansado. No meio das Raízes há um musgo morno, bom de descansar.' : n < 3 ? `Está escuro, e alguma coisa bebe o calor. Acenda as piras com a Brasa: ${n} de 3.` : 'O portão do meio se abriu. Alguém treme lá dentro.'; }
    if (estado.lugar === 'brejo') { const n = [0, 1, 2].filter(acesa).length; return estado.time.every((f) => R.vidaDe(f) < R.vidaMax(f) * 0.5) ? 'O time está cansado. No meio do brejo há uma lanterna boa de descansar embaixo.' : n < 3 ? `Está quase noite no brejo. Acenda com a Brasa as três lamparinas que abrem a ponte: ${n} de 3.` : 'O portão se abriu. Candeia fica do outro lado da Ponte das Lamparinas.'; }
    if (estado.lugar === 'candeia') return estado.time.some((f) => R.vidaDe(f) < R.vidaMax(f) * 0.5) ? 'O time está cansado. Dona Cira cuida deles, na praça.' : !estado.brejo.cira ? 'Procure quem cuida da Candeia-Mãe, a lamparina gigante, no meio da praça.' : !estado.brejo.torre ? 'Vá até o mirante, atrás da praça, e veja o que aconteceu com a torre.' : estado.torre.oleo ? 'A luz da torre aponta para Vidraça, além das dunas. A estrada até lá ainda está sendo feita.' : estado.torre.chefe ? 'Leve o Óleo do Farol à Dona Cira, na praça. É para a Candeia-Mãe.' : estado.barco.pronto ? 'O barco está pronto. O Seu Anselmo leva você até a Torre Afundada.' : !estado.barco.pediu ? 'Só de barco se chega à torre. O Seu Anselmo, no cais à direita, tem um.' : (() => { const B = estado.barco, f = [!B.tabua && 'a tábua (Dona Cira)', !B.breu && 'o breu (três Quebralodos, na Vila Afogada)', !B.rota && 'o caminho (Girino)'].filter(Boolean); return f.length ? `Para consertar o barco, falta: ${f.join(', ')}.` : 'Você tem tudo. Leve ao Seu Anselmo, no cais.'; })();
    if (estado.lugar === 'torre') { const e = estado.torre; return e.chefe ? 'O óleo é para a Candeia-Mãe. Volte pela escada de corda, lá em cima.' : estado.time.every((f) => R.vidaDe(f) < R.vidaMax(f) * 0.5) ? 'O time está cansado. No andar de cima, a cama do faroleiro ainda serve.' : !e.p1 ? 'A água tampa a torre. Procure o registro amarelo, neste andar.' : !e.p2 ? (e.lata ? 'Com o óleo de máquina, o registro azul vai girar. Fica no fim do andar das máquinas.' : 'O registro azul está emperrado ou perto disso. Procure óleo de máquina neste andar.') : !e.p3 ? (e.guarda ? 'Gire o registro vermelho.' : 'O registro vermelho tem três guardas, no fim do jardim das lamparinas.') : 'O fundo da torre secou. Alguém espera lá embaixo.'; }
    if (estado.lugar === 'nogueiral' && estado.vivo) return 'O forno de Nogueiral voltou! A viagem segue pelas Raízes, no túnel atrás do ninho.';
    if (estado.lugar === 'nogueiral') return estado.time.some((f) => R.vidaDe(f) < R.vidaMax(f) * 0.5) ? 'O time está cansado. Dona Jatobá cuida deles, na praça.' : !estado.forno ? 'Siga a trilha até a vila e leve a brasa ao forno, nas raízes da árvore grande.' : !estado.porta ? 'Procure a porta das Raízes, no fundo da mata. Há duas pontes no riacho.' : !estado.raizes.aberta ? 'Volte à porta das Raízes com a Brasa.' : 'Entre nas Raízes e descubra quem está bebendo o calor. Lá os grupos têm nível 14 a 16.';
    if (nv < 4) return 'Treine no campo, antes da ponte. Encoste num grupo para brincar de luta.'; if (nv < 7) return 'Passe a ponte: no barreiro os grupos têm nível 4 a 6.'; return nv < R.NV_EVOLUI ? 'Falta pouco para a evolução. A mata, lá no alto, é nível 7 a 9.' : estado.tronco ? 'A trilha para Nogueiral está aberta, no alto da estrada.' : 'O time evoluiu! Agora dá para empurrar o tronco que fecha a trilha para Nogueiral.';
  };
  const ICO_DE = [[/carinho/, 'laco'], [/lamparina$/, 'brasa'], [/Falar/, 'falar'], [/Descansar/, 'descansar'], [/barco|mar/, 'barco'], [/registro/, 'girar'], [/escada/, 'sair'], [/porta solta/, 'porta'], [/Entrar n|Entrar em casa|Bater/, 'porta'], [/pira|forno/, 'brasa'], [/baú/, 'bau'], [/^(Ver|Ler|Olhar)/, 'olhar'], [/./, 'mao']];
  const alvoEl = $('msg'); let lido = 0, texto = ''; alvoEl.addEventListener('click', () => { if (modo === 'mundo' && livre) { lido = lido > 9 ? 0 : 99; } });
  const painel = (forca) => {
    if (!livre) return; const novato = estado.tempo < 45, ch = [objetivo(), novato, perto?.rot, estado.moedas, ...estado.time.map((f) => R.vidaDe(f) + f.id + f.nivel + f.xp)].join('|'); if (ch === agora && !forca) return; agora = ch; if (objetivo() !== texto) { texto = objetivo(); lido = 0; } diz(objetivo(), '', ...(novato ? [document.documentElement.classList.contains('toque') ? 'Ande com o direcional. Empurre até o fim para correr.' : 'Ande com as setas ou WASD. Shift corre.'] : [])); pintaHud();
    botoes([...estado.time.map((f, i) => ({ t: R.nomeDe(f), nv: f.nivel, foto: R.figDe(f), barra: R.vidaDe(f) / R.vidaMax(f), s: `${R.vidaDe(f)}/${R.vidaMax(f)}`, el: R.dados(f).el, v: i })), ...(perto ? [{ t: perto.rot, s: document.documentElement.classList.contains('toque') ? '' : 'Espaço, ou clique aqui', ico: ICO_DE.find(([q]) => q.test(perto.rot))[1], cl: 'acao ouro', v: 'acao' }] : [])], (v) => { if (v === 'acao') void faz(perto?.fala, perto); else void faz(() => abreMenu(v)); }, 'mundo');
  };
  const faz = async (f, quem) => { if (!f || !livre) return; livre = false; pintaHud(); tec.clear(); dedo = null; for (const a of [eu, ...parceiros]) a.anda = false; if (quem?.fig !== undefined) { vira(quem, eu); vira(eu, quem); } limpa(); await f(); if (modo === 'mundo') { livre = true; painel(true); } };
  const abreMenu = async (i, aba) => { const v = await menuJogo({ estado, boneco, lugar: M.nome, i, aba, guarda }); for (const b of parceiros) if (b.ref && b.fig !== R.figDe(b.ref)) { b.fig = R.figDe(b.ref); b.r = corpo(b.fig)[0]; } pintaHud(); if (v === 'inicio') { estado.pos = [eu.x, eu.y]; guarda(); void menu(); } };
  addEventListener('keydown', (e) => { if (e.code === 'KeyM' && livre && !e.repeat && !e.ctrlKey && !e.metaKey) { e.preventDefault(); void faz(() => abreMenu(0)); } });

  // ── a luta, aqui mesmo: acha um lugar limpo, some com todo mundo e põe cada um na posição ──
  // as fileiras: no celular em pé, mais altas e com o herói mais para dentro; deitado, mais juntas. ALTO: quanto o conjunto ocupa acima e abaixo do centro
  const LONGE = (t) => (t === 'pe' ? 4.9 : t === 'dt' ? 2.4 : 2.8), TELA = () => (innerHeight > innerWidth ? 'pe' : innerHeight < 480 ? 'dt' : 'pc'), postos = () => { const t = TELA(), l = LONGE(t), n = t === 'pe' ? [[-1.7, l], [-2.4, 0], [-3.1, -l]] : [[-2.7, l], [-3.6, 0], [-4.5, -l]]; return [...n, ...n.map(([u, v]) => [-u, -v]).reverse(), t === 'pe' ? [-3.9, l * 0.55] : [-5.1, l * 0.58]]; }; // duas fileiras inclinadas, cada uma no seu lado da tela, uma de frente para a outra
  const limpo = (x, y) => { const z = M.alt(x, y); if (z === null || !visivel(x, y, z)) return null; for (const o of M.obst) if (Math.abs(o[3] - z) < 1.2 && Math.hypot(x - o[0], y - o[1]) < o[2] + 0.3) return null; return z; };
  // quanto o que NÃO some (cerca, cesto, pedra: tudo o que está pintado no chão, `tz`) taparia de um bicho parado ali
  const tapado = (x, y, z, tudo) => { const [a, b] = proj(x, y, z), base = 100 - (0.6123724 * (x - y) + 0.5 * z); let n = 0; for (const i of [-24, -18, -12, -6, 0, 6, 12, 18, 24]) for (const j of [3, 9, 15, 21, 27, 33, 40]) { const m = (Math.round(b) - j) * M.W + Math.round(a) + i, f = (!tudo && M.tz[m]) || M.z[m]; if (f < base - (0.5 * j) / (PPM * 0.866) - 0.55) n++; } return n * 0.4; };
  const arena3x3 = (cx, cy) => { // procura o centro mais perto em que os sete lugares servem, com o mínimo de coisas na frente
    const POSTOS = postos(); let m = null; for (let r = 0; r <= 9; r += 0.6) for (let k = 0; k < (r ? 18 : 1); k++) {
      const c = [cx + r * Math.cos((k * Math.PI) / 9), cy + r * Math.sin((k * Math.PI) / 9)], z0 = M.alt(...c); if (z0 === null) continue; const ps = POSTOS.map((o) => { const [a, b] = xy(...o), z = limpo(c[0] + a, c[1] + b); return z === null || Math.abs(z - z0) > 1.3 ? null : [c[0] + a, c[1] + b, z]; }); const ruins = ps.filter((x) => !x).length, custo = ruins * 30 + r + ps.reduce((s, x) => s + (x ? tapado(...x) : 0), 0) * 0.45; if (!m || custo < m.custo) m = { custo, ps, c, z0, ruins };
    }
    const usados = []; m.ps = m.ps.map((p, i) => { if (!p) { const [a, b] = xy(...POSTOS[i]); let q = null; for (let r = 0.3; r < 5 && !q; r += 0.3) for (let k = 0; k < 16 && !q; k++) { const x = m.c[0] + a + r * Math.cos(k * 0.39), y = m.c[1] + b + r * Math.sin(k * 0.39), z = limpo(x, y); if (z !== null && usados.every((o) => Math.hypot(o[0] - x, o[1] - y) > 0.85)) q = [x, y, z]; } p = q ?? [...m.c, m.z0]; } usados.push(p); return p; });
    m.ps.forEach((p, i) => { // quem ficou atrás de uma cerca dá um passinho para onde se vê melhor
      let t = tapado(...p), q = p; if (!t) return; for (let r = 0.3; r <= 1.8 && t; r += 0.3) for (let k = 0; k < 16; k++) { const x = p[0] + r * Math.cos(k * 0.3927), y = p[1] + r * Math.sin(k * 0.3927), z = limpo(x, y); if (z === null || m.ps.some((o, n) => n !== i && vista(o[0] - x, o[1] - y) < 1.05)) continue; const c = tapado(x, y, z); if (c < t) { t = c; q = [x, y, z]; } } m.ps[i] = q; });
    return m;
  };
  const esvai = async (lista, para) => { for (let i = 0; i <= 6; i++) { for (const a of lista) a.some = para ? i / 6 : 1 - i / 6; await luta.dorme(42); } };
  // a câmera desliza do mapa até o campo da luta (e de volta), chegando mais perto no caminho, sem cortar a cena
  const desliza = async (entra_) => {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) { enche(entra_); await luta.dorme(300); return; }
    const de = [cam[0] + VW / 2, cam[1] + (VH - sobra) / 2]; if (entra_) { document.documentElement.classList.add('lutando'); barraH = BARRA[TELA()] * escalaUI(); }
    await new Promise((ok) => { voo = { t: 0, d: entra_ ? 0.85 : 0.55, de, entra: entra_, ok }; }); perto_ = entra_; document.documentElement.classList.toggle('lutando', entra_); primeira = true;
  };
  const encontra = async (gr) => {
    livre = false; tec.clear(); dedo = null; perto = null; estado.pos = [eu.x, eu.y]; for (const a of [eu, ...parceiros, ...gr.m]) a.anda = false; for (const b of gr.m) vira(b, eu); for (const b of [eu, ...parceiros]) vira(b, gr.m[0]); eu.bal = '!'; som.toca('encontro'); som.musica(gr.rival ? 'ivo' : gr.chefe ? (M.est === 'torre' ? 'miudo' : 'chefe') : 'luta', { s: 0.25, doComeco: true }); for (const b of gr.m) b.salta = true; await luta.dorme(460); eu.bal = null; for (const b of gr.m) b.salta = false; modo = 'luta'; document.documentElement.classList.add('lutando'); if (vel === 1) luta.vel = estado.rapido ? 2 : 1; pintaHud(); placa.classList.remove('some'); const outros = grupos; let volta = null;
    const campo = { monta: async (us) => {
      const f = arena3x3((eu.x + gr.m[0].x) / 2, (eu.y + gr.m[0].y) / 2), es = [...parceiros, ...gr.m]; volta = [eu.x, eu.y, eu.z]; await esvai([eu, ...es], 0); grupos = [gr]; olho = f.c; olho.z = f.z0; const l = LONGE(TELA()); cena = [-4.6, -2.3, 0, 2.3, 4.6].flatMap((u) => [-1, -0.5, 0, 0.5, 1].map((v) => { const [a, b] = xy(u, v * l); return { x: f.c[0] + a, y: f.c[1] + b, z: M.alt(f.c[0] + a, f.c[1] + b) ?? f.z0, at: true }; })).map((q) => [q, ...proj(q.x, q.y, q.z)]); await desliza(true);
      [...es, eu].forEach((e, i) => { [e.x, e.y, e.z] = f.ps[i]; e.d = i < 3 || i === 6 ? 2 : 6; }); for (const e of es) e.some = 1; atores = es.map((e, i) => (e.at = { e, fig: us[i].fig, x: 0, y: 0, some: 0 })); if (gr.rival) { const [a, b] = xy(5.1, -1.6), q = [f.c[0] + a, f.c[1] + b], z = M.alt(...q); if (z !== null) { [ivoP.x, ivoP.y] = q; ivoP.z = z; } ivoP.d = 6; } void esvai([eu], 1); await luta.dorme(60); for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame); return atores; }, fala: gr.fala ? gr.fala : gr.chefe ? (M.est === 'torre' ? 'O Afogado fecha as nadadeiras em volta da luz. Ninguém vai levar.' : 'Tiritão treme tanto que o chão treme junto!') : gr.rival ? 'O mascarado levanta a mão, e o time dele avança.' : null, semFuga: gr.rival, premio: gr.rival || gr.chefe ? 'E ainda não acabou...' : null,
      // a comemoração: o herói vai para o meio, de frente, e o time em volta dele; a câmera sobe para o resumo caber em cima
      festeja: async () => { const f = olho, t = TELA(), k = t === 'pe' ? 0.8 : 1; await esvai([eu, ...parceiros], 0); const ps = (t === 'dt' ? [[-1.1, -0.4], [-3.4, -0.2], [1.2, -0.2], [3.5, -0.4]] : [[0, -0.9], [-2.1 * k, -0.5], [2.1 * k, -0.5], [-0.05, -2.9]]).map(([u, v]) => { const [a, b] = xy(u, v - (t === 'pc' ? 0.5 : 0)), z = M.alt(f[0] + a, f[1] + b); return [f[0] + a, f[1] + b, z ?? f.z ?? 0]; });
        [eu, ...parceiros].forEach((e, i) => { [e.x, e.y, e.z] = ps[i]; e.d = 0; if (e.at) { e.at.ox = e.at.oy = e.at.tx = e.at.ty = 0; e.at.nosso = true; e.vira = i > (t === 'dt' ? 1 : 9) || i === 2; } }); { const [a, b] = xy(0, t === 'pe' ? 8 : t === 'dt' ? 1.6 : 0); olho = [f[0] + a, f[1] + b]; olho.z = f.z; } if (gr.rival) ivoP.some = 0; eu.festa = T; await esvai([eu, ...parceiros], 1); },
      sossega: () => { eu.festa = null; } };
    const r = await luta.luta(estado.time, gr.ids.map((id, i) => (gr.rival ? { id, nivel: gr.nv, rival: true } : { id, nivel: Math.max(1, gr.nv - (i === 2 ? 1 : 0)) })), estado.itens, campo, estado.heroi.nome); estado.moedas += r.moedas; for (const { id } of r.achou) { const c = R.ITENS[id] ? estado.itens : estado.equip; c[id] = (c[id] ?? 0) + 1; } eu.festa = null; for (const b of parceiros) b.vira = false; if (r.como === 'venceu') estado.vitorias++;
    grupos = []; await esvai([eu, ...parceiros], 0); for (const e of [...parceiros, ...gr.m]) { e.at = null; e.some = 1; } atores = []; cena = []; if (r.como === 'perdeu') enche(false); else { [eu.x, eu.y, eu.z] = volta; await desliza(false); } olho = null; modo = 'mundo'; if (vel === 1) luta.vel = 1; som.musica(estado.lugar, { s: 1.6 }); folga = 3; eu.some = 1;
    if (r.como === 'perdeu') { descansa(); if (NOBREJO() && estado.brejo.cira && (await entra('candeia', LUGARES.candeia.casa))) vira(eu, ciraP); else if (['nogueiral', 'raizes', 'brejo', 'candeia'].includes(estado.lugar) && (await entra('nogueiral', LUGARES.nogueiral.casa))) vira(eu, jatobaP); else { vai('vila', [-2.4, -3.5]); vira(eu, brasP); } }
    else { [eu.x, eu.y, eu.z] = volta; for (const b of parceiros) { b.fig = R.figDe(b.ref); b.r = corpo(b.fig)[0]; } enfileira(eu, parceiros, rastro); grupos = r.como === 'venceu' || gr.rival ? outros.filter((x) => x !== gr) : outros; if (gr.rival) { ivoP.some = 1; [ivoP.x, ivoP.y] = gr.casa; ivoP.z = M.alt(...gr.casa) ?? ivoP.z; } if (r.como === 'fugiu') { gr.m.forEach((b) => { [b.x, b.y] = gr.casa; b.z = M.alt(...gr.casa) ?? b.z; }); gr.rastro.length = 0; folga = 5; } eu.some = 0; for (const b of parceiros) b.some = 0; await esvai([eu, ...parceiros], 1); }
    estado.pos = [eu.x, eu.y]; guarda(); livre = true; painel(true);
    return r.como;
  };

  // ── começo ──
  const menu = async () => {
    modo = 'menu'; livre = false; limpa(); const tem = carrega(), onde = estado.lugar; pinteHeroi(estado.heroi); vai('vila', [-1.2, 3.2]); estado.lugar = onde; placa.classList.remove('some'); todos.shift(); parceiros = []; titulo.hidden = false; som.musica('titulo'); som.ambiente('vila'); pintaHud();
    for (;;) {
      diz(tem ? `Guardado: ${estado.heroi.nome}, com ${estado.time.map((f) => `${R.nomeDe(f)} Nv ${f.nivel}`).join(', ')}.` : 'Um RPG de bichinhos, para jogar sem pressa.');
      const v = await escolhe([...(tem ? [{ t: 'Continuar', ico: 'avancar', cl: 'ouro acao', v: 'c' }] : []), { t: 'Novo jogo', ico: 'novo', cl: tem ? '' : 'ouro acao', v: 'n' }, { t: 'Como se joga', ico: 'ajuda', cl: 'aux', v: 'j' }], 'tres');
      if (v === 'j') { diz('No celular, ande com o direcional: encoste o polegar em qualquer lugar do cenário, e empurre até o fim para correr. No computador, use as setas ou WASD, e Shift corre. O botão dourado (ou Espaço) conversa, e M abre o menu.', '', 'Na luta são três contra três, todos em campo. Quem tem mais Rapidez age antes: as carinhas no alto mostram a ordem. O balão em cima de cada adversário avisa o golpe e em quem ele vai bater.', 'Golpe simples devolve fôlego e abala o equilíbrio do adversário (as marcas azuis). Quando elas acabam, ele cai: larga o golpe que preparava, perde a vez e leva 60% a mais. É a hora dos golpes fortes. Balão vermelho é golpe pesado: proteja quem vai levar, ou derrube antes.'); await segue('Entendi'); continue; }
      if (v === 'n') { if (tem) { diz('Começar de novo apaga o jogo guardado. Tem certeza?'); if (!(await escolhe([{ t: 'Não, voltar', ico: 'voltar', v: 0 }, { t: 'Apagar e começar', ico: 'novo', cl: 'aux', v: 1 }], 'tres'))) continue; } diz('Quem vai sair em viagem?'); const h = await criaHeroi({ boneco, pinteHeroi }); if (!h) { pinteHeroi(estado.heroi); continue; } recomeca(); estado.heroi = h; pinteHeroi(h); }
      titulo.hidden = true; if (v === 'n') { await abertura(); return; } modo = 'mundo'; if (!(await entra(estado.lugar, estado.pos))) { vai('vila', null); } guarda(); livre = true; painel(true); return;
    }
  };

  // ── teclas e dedo ──
  const T_ = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1] };
  addEventListener('keydown', (e) => { if (T_[e.code] && !e.ctrlKey && !e.metaKey && livre) { tec.add(e.code); e.preventDefault(); } }); addEventListener('keydown', (e) => { if (e.key === 'Shift' && livre) tec.add('corre'); }); addEventListener('keyup', (e) => { tec.delete(e.code); if (e.key === 'Shift') tec.delete('corre'); }); addEventListener('blur', () => tec.clear());
  // ── o direcional do celular: nasce onde o polegar encosta; empurrar até o fim corre ──
  const RAIO = 46, manche = el('div', 'manche'), pino = el('i'), man = { id: null, x: 0, y: 0, v: [0, 0] }; let toque = matchMedia('(pointer:coarse)').matches, manVisto = null; manche.append(pino); manche.setAttribute('aria-hidden', 'true'); manche.hidden = true; hud.after(manche);
  const usaToque = (s) => { toque = s; document.documentElement.classList.toggle('toque', s); agora = ''; }; usaToque(toque);
  const poeManche = () => { const usa = man.id !== null; manche.classList.toggle('ativo', usa); manche.style.left = usa ? man.x + 'px' : ''; manche.style.top = usa ? man.y + 'px' : ''; manche.style.bottom = usa ? 'auto' : ''; pino.style.transform = `translate(${man.v[0] * RAIO}px,${man.v[1] * RAIO}px)`; };
  const soltaManche = () => { man.id = null; man.v = [0, 0]; poeManche(); };
  const moveManche = (e) => { let dx = e.clientX - man.x, dy = e.clientY - man.y; const d = Math.hypot(dx, dy); if (d > RAIO) { man.x += dx * (1 - RAIO / d); man.y += dy * (1 - RAIO / d); dx *= RAIO / d; dy *= RAIO / d; } man.v = [dx / RAIO, dy / RAIO]; poeManche(); }; // passou da beirada, o prato vai atrás do dedo
  tela.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch') { if (toque) usaToque(false); return; } if (!toque) usaToque(true); if (!livre || man.id !== null) return; tela.setPointerCapture(e.pointerId); man.id = e.pointerId; man.x = Math.max(66, Math.min(innerWidth - 66, e.clientX)); man.y = Math.max(66, Math.min(innerHeight - 66, e.clientY)); man.v = [0, 0]; moveManche(e); });
  tela.addEventListener('pointermove', (e) => { if (e.pointerId === man.id && livre) moveManche(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) tela.addEventListener(n, (e) => { if (e.pointerId === man.id) soltaManche(); });
  tela.addEventListener('contextmenu', (e) => e.preventDefault()); addEventListener('blur', soltaManche);
  // com um polegar no direcional, o navegador não transforma o toque do outro dedo em clique: faz-se aqui
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' && man.id !== null && e.pointerId !== man.id) { const b = e.target.closest?.('button'); if (b && !b.disabled) { e.preventDefault(); b.click(); } } });
  const pega = (e) => { const r = tela.getBoundingClientRect(); dedo = [((e.clientX - r.left) * VW) / r.width, ((e.clientY - r.top) * VH) / r.height]; };
  tela.addEventListener('pointerdown', (e) => { if (!livre || e.pointerType === 'touch') return; tela.setPointerCapture(e.pointerId); pega(e); }); tela.addEventListener('pointermove', (e) => { if (dedo) pega(e); }); for (const n of ['pointerup', 'pointercancel']) tela.addEventListener(n, () => { dedo = null; });

  const passo = (dt) => {
    { const v = toque && livre && modo === 'mundo'; if (v !== manVisto) { manVisto = v; manche.hidden = !v; } }
    folga -= dt; for (const a of [...todos, ...parceiros, ...grupos.flatMap((x) => x.m)]) { a.empurra = Math.max(0, (a.empurra ?? 0) - dt); a.f = (a.f + dt * (a.corre || a.anda || a.empurra ? cadencia(a) : 4.5)) % 8000; a.pisca = (a.pisca ?? 0) - dt; if (a.pisca < -2.2 - ((a.fig * 7) % 5) * 0.4) a.pisca = 0.13; if (a.rota) roteiro(a, dt); if (a.anda && (a.v ?? 3) > 1.9 && Math.floor(a.f / 4) !== a.pe) { a.pe = Math.floor(a.f / 4); if (a === eu && modo !== 'menu') { passada = (passada + 1 + Math.floor(Math.random() * 2)) % 3; som.toca(chao(a) + (passada + 1), { v: (a.pe % 2 ? 0.5 : 1) * (a.corre ? 0.5 : 0.34), r: 0.95 + Math.random() * 0.1 }); } po.push({ x: a.x, y: a.y, z: a.z, t: 0, s: Math.random() * 6 - 3 }); } if (!R.ehGente(a.fig) && !a.anda && modo === 'mundo') { a.festa = (a.festa ?? 3 + Math.random() * 9) - dt; if (a.festa < 0) { a.salta = a.festa > -0.62; if (a.festa < -0.7) a.festa = 5 + Math.random() * 10; } } else if (modo === 'mundo') a.salta = false; } for (let i = po.length; i--;) if ((po[i].t += dt) > 0.45) po.splice(i, 1);
    lido += dt; alvoEl.classList.toggle('curto', modo === 'mundo' && livre && lido > 9);
    if (modo === 'luta') { luta.passo(dt); return; }
    if (modo === 'mundo') {
      estado.tempo += dt; let ix = 0, iy = 0; if (livre) { for (const k of tec) { if (!T_[k]) continue; ix += T_[k][0]; iy += T_[k][1]; } if (dedo) { const [p, q] = proj(eu.x, eu.y, eu.z), dx = dedo[0] + cam[0] - p, dy = -(dedo[1] + cam[1] - q); if (Math.hypot(dx, dy) > 8) { ix = dx; iy = dy * 2; } } }
      const forca = Math.hypot(...man.v), manda = livre && forca > 0.16; if (manda) { ix = man.v[0]; iy = -man.v[1] * 2; } if (!livre && forca) { man.v = [0, 0]; poeManche(); }
      if (livre) { const longe = dedo && Math.hypot(ix, iy / 2) > VW * 0.27; eu.corre = (tec.has('corre') || longe || (manda && forca > (eu.corre ? 0.72 : 0.94))) && Math.hypot(ix, iy) > 0; { const q = eu.corre ? 4.9 : manda ? 1.8 + 1.0 * Math.min(1, forca / 0.7) : 2.75; eu.v = eu.anda ? eu.v + Math.max(-14 * dt, Math.min(14 * dt, q - eu.v)) : Math.min(q, 2.4); } const n = Math.hypot(ix, iy) || 1; mover(eu, (ix - iy) / n / R2, (ix + iy) / n / R2, dt); if (!eu.anda) eu.corre = false; }
      pisa(rastro, eu); comitiva(eu, parceiros, rastro, dt, eu.corre ? 5.1 : 3.1); licenca(dt); separa(parceiros, [eu, ...parceiros, ...todos.slice(1)], dt); acalma(eu, parceiros, dt); for (const b of parceiros) b.corre = b.anda && b.v > 3.9;
      if (livre) for (const gr of grupos) { // o grupo passeia; se a gente chega perto, vem brincar
        const [a, ...resto] = gr.m, d = Math.hypot(a.x - eu.x, a.y - eu.y); if (gr.chefe) { if (folga <= 0 && Math.hypot(eu.x - gr.casa[0], eu.y - gr.casa[1]) < 4.4 && Math.abs(eu.z - gr.m[0].z) < 1) { void chefe(gr); return; } continue; }
        gr.viu = folga <= 0 && d < 3.6 && Math.hypot(a.x - gr.casa[0], a.y - gr.casa[1]) < 6; if (gr.viu && Math.abs(a.z - eu.z) < 1) { a.v = 2.6; mover(a, eu.x - a.x, eu.y - a.y, dt); } else passeia(a, dt); if (d < 7) for (const b of gr.m) if (!b.anda && Math.hypot(b.x - eu.x, b.y - eu.y) < 7) vira(b, eu);
        pisa(gr.rastro, a); comitiva(a, resto, gr.rastro, dt, gr.viu ? 2.6 : 1.2); separa(resto, gr.m, dt); acalma(a, resto, dt); for (const b of gr.m) b.corre = gr.viu && b.anda;
        if (folga <= 0 && gr.m.some((b) => Math.abs(b.z - eu.z) < 0.6 && Math.hypot(b.x - eu.x, b.y - eu.y) < b.r + eu.r + 0.25)) { void (gr.missao ? cumpre(gr) : encontra(gr)); return; }
      }
      if (livre && ivoP) { const u = (eu.x + eu.y) / R2, v = (eu.y - eu.x) / R2; if (Math.hypot(eu.x - ivoP.x, eu.y - ivoP.y) < 4.2 || (u > 5 && v > 2.5)) { void duelo(); return; } }
      if (livre) for (const q of M.passagens ?? []) if ((!q.se || q.se(estado)) && Math.hypot(eu.x - q.p[0], eu.y - q.p[1]) < q.r) { void passa(q); return; }
      const ativa = (k) => M.passagens?.some((q) => (!q.se || q.se(estado)) && Math.hypot(q.p[0] - M[k][0], q.p[1] - M[k][1]) < 0.5), P = [...todos.slice(1).filter((a) => a.fala), ...(M.baus ?? []).map((q) => ({ x: q.p[0], y: q.p[1], r: 0.42, rot: estado.achou[q.k] ? 'Ver o baú' : 'Abrir o baú', fala: abreBau(q) })), ...(M.coisas ?? []).map((c) => ({ x: c.p[0], y: c.p[1], z: c.z, r: c.r, rot: c.rot, fala: olha(c) })), ...(M.est === 'torre' ? daTorre() : []), ...(M.portas ?? []).map((q) => ({ x: q.p[0], y: q.p[1], r: 0.35, rot: q.rot ?? 'Bater à porta', para: q.para, fala: bate(q) })), ...(M.piras ?? []).map((q, i) => ({ x: q[0], y: q[1], r: 1.0, rot: M.est === 'brejo' ? (acesa(i) ? 'Ver a lamparina' : 'Acender a lamparina') : acesa(i) ? 'Ver a pira' : 'Acender a pira', fala: pira(i) })), ...[['barco', 'Pegar o barco', barco, 1], ['lampiao', M.descanso ?? 'Descansar no lampião', lampiao, 0.8], ['tronco', 'Ver o tronco', tronco, 1], ['forno', 'Ver o forno', forno, 1.1], ['porta', 'Ver a porta', porta, 1.4], ['roda', 'Entrar na roda', roda, 1.6], ['poco', 'Olhar o poço', poco, 1.5], ['torre', 'Ver a torre', torre, 1.2], ['escada', 'Subir a escada de corda', sobeEscada, 0.9], ['santuario', 'Olhar a porta de pedra', santuario, 1.0], ['semporta', 'Olhar a casa da ilha', semporta, 0.9], ['gruta', 'Olhar o mar', gruta, 0.9], ['fornovelho', 'Ver o forno velho', fornovelho, 1.2], ['copa', 'Olhar para cima', copa, 1.0]].filter(([k]) => M[k] && !ativa(k)).map(([k, rot, fala, r]) => ({ x: M[k][0], y: M[k][1], rot, fala, r }))];
      let m = null; for (const a of P) { if (a.z !== undefined && Math.abs(a.z - eu.z) > 1.3) continue; const d = Math.hypot(a.x - eu.x, a.y - eu.y) - (a.r ?? 0.4); if (d < 1.05 && (!m || d < m[0])) m = [d, a]; } perto = m?.[1] ?? null; if (perto?.para && !LUGARES[perto.para].cor) void busca(perto.para).catch(() => 0); painel();
    }
    if (!livre && modo === 'mundo') return;
    for (const b of todos) if (b !== eu && !b.parado && !b.rota) { passeia(b, dt); for (const c of todos) { if (c === b || Math.abs(c.z - b.z) > 1) continue; const dx = b.x - c.x, dy = b.y - c.y, d = Math.hypot(dx, dy) || 0.01, m = b.r + c.r + 0.25; if (d < m) { const f = Math.min(m - d, dt * 2.4) / d, z = pode(b, b.x + dx * f, b.y + dy * f); if (z !== null) { b.x += dx * f; b.y += dy * f; b.z = z; } } } }
    if (M.fumaca) { if (Math.random() < dt * 3.2) fum.push({ t: 0, x: Math.random() * 8 - 4, r: 3 + Math.random() * 3 }); for (let k = fum.length; k--;) if ((fum[k].t += dt) > 4) fum.splice(k, 1); }
  };

  // ── a pintura: cada pixel de um bicho respeita o que está na frente dele no cenário ──
  const poe = (o, p, r, gg, b, a) => { const i = p * 4; o[i] += (r - o[i]) * a; o[i + 1] += (gg - o[i + 1]) * a; o[i + 2] += (b - o[i + 2]) * a; };
  // remonta o pedaço da imagem onde está uma peça alta: por pixel, vale a peça mais perto que não sumiu; se não sobrou nenhuma, o chão
  const refaz = (P) => { versao++;
    const { W, cor, vivo, z, zv, tc, tz } = M;
    for (let j = 0; j < P.h; j++) for (let i = 0; i < P.w; i++) {
      if (!P.z[j * P.w + i]) continue; const x = P.x + i, y = P.y + j, m = y * W + x; let zt = 1e9, za = 1e9, Q = null, qk = 0;
      for (const q of P.viz) { const a = x - q.x, b = y - q.y; if (a < 0 || b < 0 || a >= q.w || b >= q.h) continue; const k = b * q.w + a, d = q.z[k]; if (!d) continue; if (d < zt) zt = d; if (d < za && q.lim[k] > q.n) { za = d; Q = q; qk = k; } }
      const e = m * 4; if (Q && za === zt) { vivo[e] = cor[e]; vivo[e + 1] = cor[e + 1]; vivo[e + 2] = cor[e + 2]; zv[m] = z[m]; } else if (Q) { vivo[e] = Q.cor[qk * 3]; vivo[e + 1] = Q.cor[qk * 3 + 1]; vivo[e + 2] = Q.cor[qk * 3 + 2]; zv[m] = za; } else { vivo[e] = tc[e]; vivo[e + 1] = tc[e + 1]; vivo[e + 2] = tc[e + 2]; zv[m] = tz[m]; }
    }
  };
  const FESTA = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 10, 9, 10, 11, 10, 9, 10, 11, 12, 12, 12, 13, 13, 13, 12, 12, 12, 13, 13, 13];
  const quadro = (a) => (a.corre ? 13 + (Math.floor(a.f) % 8) : a.fig === 20 || a.fig === 21 || a.anda || a.empurra ? Math.floor(a.f) % 8 : a.pisca > 0 ? 12 : 8 + (Math.floor(a.f / 2) % 4));
  let tinta = null, dtQ = 0; const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // o palco toma a tela toda: quantos pixels de cenário cabem, e quanto a interface tapa embaixo. Andando, a vista é mais larga que na luta
  const cheia = (perto_, solto) => { const w = innerWidth, h = innerHeight, d = devicePixelRatio || 1, pe = h > w; const baixa = h < 480; let k = (perto_ ? (pe ? Math.min(w / 335, (h - barraH) / 270) : Math.min(w / 415, (h - barraH) / (baixa ? 176 : 210))) : pe ? w / 360 : baixa ? h / 250 : Math.min(w / 560, h / 330)) * d; if (perto_ ? k >= 1.9 && Math.abs(Math.round(k) - k) < k * 0.035 : !pe && k >= 1.75) k = Math.round(k); k = Math.max(k, (w * d) / M.W, (h * d) / M.H); if (solto) return [k, ((perto_ ? barraH : 0) * d) / k]; return [Math.min(M.W, Math.ceil((w * d) / k)), Math.min(M.H, Math.ceil((h * d) / k)), ((perto_ ? barraH : modo === 'menu' ? 0 : Math.max(tampa, pe ? 60 : 0)) * d) / k]; };
  const cimaDe = (vh = VH, so = sobra) => { const t = TELA(), l = LONGE(t) * 18, c = l + (t === 'dt' ? 68 : 86), b = l + (t === 'pc' ? 26 : 21); return c + Math.max(0, (vh - so - c - b) / 2); };
  let tampa = 0; { const q = $('painel'), mede = () => { tampa = Math.min(innerHeight * 0.62, q.offsetHeight); }; new ResizeObserver(mede).observe(q); } // quanto o painel de conversa cobre: a câmera sobe para quem fala continuar à vista
  let barraH = 150, sobra = 0, cena = [], voo = null; const escalaUI = () => Number(getComputedStyle(document.documentElement).getPropertyValue('--z')) || 1, BARRA = { pe: 342, dt: 122, pc: 170 }, enche = (sim) => { perto_ = sim; veu = 1.25; document.documentElement.classList.toggle('lutando', sim); if (sim) barraH = BARRA[TELA()] * escalaUI(); primeira = true; };
  const MEIO = [[0, 4], [0, 14], [0, 24], [0, 34], [-9, 10], [9, 10], [-9, 24], [9, 24]], CORPO = [-32, -24, -16, -8, 0, 8, 16, 24, 32].flatMap((i) => [3, 10, 18, 26, 34, 42, 50, 58].map((h) => [i, h]));
  const estadoLugar = () => (M === LUGARES.vila ? 'vila' : estado.lugar);
  const CANECA = ['.kkkkk..', 'kwwwwwkk', 'kbccbk.k', 'kbcbbk.k', 'kbbbbkk.', 'kbbbak..', '.kkkk...'], CORC = { k: [28, 16, 36], w: [212, 238, 255], b: [70, 128, 214], c: [150, 200, 250], a: [44, 80, 160] };
  const BAU = [['...kkkkkkkkkkkk...', '..kwyoooooooywk...', '.kwoyoooooooyook..', '.kooyoooooooyook..', '.kooyoooooooyook..', 'kkkkkkkkkkkkkkkkk.', 'kddyddkyykddydddk.', 'kooyookyykooyoook.', 'kooyoookkoooyoook.', 'kooyooooooooyoook.', 'kddydddddddddyddk.', '.kkkkkkkkkkkkkkk..'], ['..kkkkkkkkkkkkk...', '.kddyddddddddydk..', '.kddyddddddddydk..', '.kkkkkkkkkkkkkkk..', 'knnnnnnnnnnnnnnnk.', 'knnnnnnnnnnnnnnnk.', 'kkkkkkkkkkkkkkkkk.', 'kooyoooooooyooook.', 'kooyoooooooyooook.', 'kooyoooooooyooook.', 'kddydddddddyddddk.', '.kkkkkkkkkkkkkkk..']], CORB = { k: [28, 16, 36], w: [232, 164, 104], o: [184, 108, 56], d: [124, 66, 40], y: [255, 206, 74], n: [44, 24, 40] };
  const sacode = (i) => { const n = Math.floor(T * 22) * 2 + i; return ((Math.sin(n * 127.1) * 43758.5) % 1); }; // o tremor anda em passos, 22 por segundo
  // ── O PÉ NO CHÃO ── a figura de um sprite que se vai pintar: folha, começo do quadro e se está espelhada
  const figura = (b) => { const t = b.at, fig = t?.fig ?? b.fig, fe = b === eu && eu.festa != null, F = t ? folhas.at(t.quadro >= 100 ? -3 : -1) : fe ? folhas.at(-2) : folhas[(raiz_(fig) / 6) | 0]; return [F, (t ? (t.quadro ?? 0) % 100 : fe ? FESTA[Math.floor((T - eu.festa) * 17.6 * luta.vel) % FESTA.length] : quadro(b)) * C, (t ? R.linhaDe(fig) : fe ? fig : (raiz_(fig) % 6) * 8 + b.d) * C, !!t && (b.vira ?? false) !== !!b.espelho]; };
  // onde cada quadro encosta no chão: `baixo` = a última linha pintada de cada coluna, se for pé; `pes` = [meio, linha, metade da largura] de cada pé; `fatias` = [linha, começo, fim] do corpo, para a sombra
  const apoios = new Map(), apoio = (F, fx, fy) => {
    F.n ??= folhas.indexOf(F); const k = F.n * 1e8 + fy * 1e4 + fx; let a = apoios.get(k); if (a) return a; const b = new Int16Array(C).fill(-1); let m = 0; for (let i = 0; i < C; i++) for (let j = C - 1; j >= 40; j--) if (F.ix[(fy + j) * F.w + fx + i]) { b[i] = j; if (j > m) m = j; break; }
    const pes = []; let q = null; for (let i = 0; i <= C; i++) { const j = i < C && b[i] >= m - 7 ? b[i] : -1; if (j < 0 && i < C) b[i] = -1; if (j >= 0 && q && Math.abs(j - q.u) <= 2) { q.f = i; q.u = j; q.j = Math.max(q.j, j); } else { if (q && q.f - q.i >= 2) pes.push([(q.i + q.f) / 2, q.j, (q.f - q.i + 1) / 2]); q = j >= 0 ? { i, f: i, u: j, j } : null; } }
    const fatias = []; for (let j = 6; j < C; j += 2) for (let i = 0, i0 = -1; i <= C; i++) { const c = i < C && F.ix[(fy + j) * F.w + fx + i]; if (c && i0 < 0) i0 = i; if (!c && i0 >= 0) { if (i - i0 > 1) fatias.push([j, i0, i - 1]); i0 = -1; } }
    a = { baixo: b, pes, m, fatias }; apoios.set(k, a); return a;
  };
  // A SOMBRA: a silhueta deitada no chão, para o mesmo lado das árvores e das casas (o sol de tools/vila.py), e o escuro de contato só onde o pé encosta.
  // Dentro de casa, de noite e nas Raízes não há sol: fica o contato e uma sombra macia
  const SOL = [1.0486, 0.1633], PISO = CHAO + 2; let masc = null, tocados = null, nt = 0; // masc: quanto escurece cada ponto da tela; tocados: a lista dos que foram tocados
  const sombras = (o, ord, X, Y, esc) => {
    const { W, zv: Z } = M, sol = !M.interior && !M.escuro && !noite; if (!masc || masc.length !== VW * VH) { masc = new Uint8Array(VW * VH); tocados = new Int32Array(VW * VH); } nt = 0;
    for (const [b, bx, by] of ord) {
      const t = b.at, [F, fx, fy, inv] = figura(b), al = b.some * (t?.some ?? 1); if (al < 0.05) continue; const voa = VOA.has(raiz_(t?.fig ?? b.fig)), pulo = (t?.pulo ?? 0) + (b.salta ? Math.round(Math.abs(Math.sin(T * 5 + b.fig)) * 6) : 0), cx = Math.round(bx), cy = Math.round(by), base = 100 - (0.6123724 * (b.x - b.y) + 0.5 * b.z), A = apoio(F, fx, fy);
      const pinga = (wx, wy, v, folga = 0.3) => { const p = wx - X, q = wy - Y; if (p < 0 || q < 0 || p >= VW || q >= VH) return; const d = base + ((cy - wy) / (PPM * 0.5)) * 0.8660254, z = Z[wy * W + wx]; if (z < d - folga || z > d + 0.7) return; const e = q * VW + p, u = masc[e]; if (v > u) { masc[e] = v; if (!u && masc[e]) tocados[nt++] = e; } };
      // cada linha do corpo vira uma fatia redonda deitada no chão: a sombra tem o volume dele, e não só o recorte
      if (sol) for (const [j, i0, i1] of A.fatias) { const h = Math.max(0, PISO - j) + pulo, m = (i0 + i1) / 2, l = (i1 - i0 + 1) / 2, r = Math.max(1.2, l * 0.4 * Math.min(1, h / 9)), x = cx - C / 2 + (inv ? C - 1 - m : m) + h * SOL[0], y = cy + Math.max(j, PISO) - CHAO - h * SOL[1] - r * 0.5; for (let q = -Math.ceil(r); q <= r; q++) { const w = l * Math.sqrt(Math.max(0, 1 - (q / (r + 0.3)) ** 2)), wy = Math.round(y + q); if (wy < Y || wy >= Y + VH) continue; const d = base + ((cy - wy) / (PPM * 0.5)) * 0.8660254, a = Math.max(X, Math.round(x - w)), f = Math.min(X + VW - 1, x + w), lz = wy * W, le = (wy - Y) * VW - X; for (let wx = a; wx <= f; wx++) { const e = le + wx; if (masc[e]) continue; const z = Z[lz + wx]; if (z < d - 0.3 || z > d + 0.7 || (al < 1 && ((wx * 7 + wy * 3) & 7) / 8 >= al)) continue; masc[e] = 150; tocados[nt++] = e; } } }
      const rx = corpo(t?.fig ?? b.fig)[1] * (sol ? 0.72 : 0.95) * (1 - Math.min(0.5, pulo / 90)), ry = rx * 0.36, yc = voa || pulo > 4 ? cy : cy + Math.max(0, A.m - CHAO) - Math.round(ry), forte = (sol ? 70 : 105) * al; for (let j = -Math.ceil(ry); j <= ry; j++) for (let i = -Math.ceil(rx); i <= rx; i++) { const d = (i / rx) ** 2 + (j / ry) ** 2; if (d <= 1 && (d < 0.6 || (cx + i + cy + j) & 1)) pinga(cx + i, yc + j, forte); } // embaixo da barriga
      if (!voa && pulo < 5) for (const [m, l, r] of A.pes) { const px = cx - C / 2 + (inv ? C - 1 - m : m), py = cy + l - CHAO, k = al * (1 - pulo / 5) * (1 - (A.m - l) / 10), a = r + 1.5, c = Math.max(1.4, a * 0.34); for (let j = -Math.ceil(c); j <= c; j++) for (let i = -Math.ceil(a); i <= a; i++) { const d = (i / a) ** 2 + (j / c) ** 2; if (d <= 1) pinga(Math.round(px + i), py - 1 + j, (d < 0.55 ? 200 : 165) * k, 0.45); } }
    }
    const cl = 1 / Math.max(0.3, 1 - esc); for (let n = 0; n < nt; n++) { const q = tocados[n], e = q * 4, v = masc[q]; masc[q] = 0; const L = (o[e] + o[e + 1] + o[e + 2]) * cl, k = (v / 255) * (0.35 + 0.65 * Math.max(0, Math.min(1, (L - 130) / 150))); o[e] *= 1 - k; o[e + 1] *= 1 - k * 0.84; o[e + 2] *= 1 - k * 0.72; } // onde o chão já está na sombra, quase não escurece de novo
  };
  const preso_ = [null, null], canto_ = [0, 0]; let versao = 0, fundo = null; const sombra = { s: -1, a: new Uint8Array(256), b: new Uint8Array(256) }; // o escurecer das skills, numa tabela pronta
  const pinta = () => {
    if (foco) { olho = [foco.x, foco.y]; olho.z = foco.z; }
    if (voo) { // no meio do deslize: o tamanho e o centro andam juntos, do mapa para a luta ou de volta
      voo.t += (dtQ * luta.vel) / voo.d; const q = Math.min(1, voo.t), e = q < 0.5 ? 4 * q ** 3 : 1 - (2 - 2 * q) ** 3 / 2, z = voo.entra ? e : 1 - e, [k0, s0] = cheia(false, true), [k1, s1] = cheia(true, true), d = devicePixelRatio || 1, k = k0 * (k1 / k0) ** z;
      VW = Math.min(M.W, Math.ceil((innerWidth * d) / k)); VH = Math.min(M.H, Math.ceil((innerHeight * d) / k)); sobra = (s0 * k0 * (1 - z) + s1 * k1 * z) / k; tela.width = VW; tela.height = VH;
      const vh1 = (innerHeight * d) / k1, [ax, ay] = voo.entra ? proj(olho[0], olho[1], olho.z ?? 0) : proj(eu.x, eu.y, eu.z), fy = voo.entra ? ay - cimaDe(vh1, s1) + (vh1 - s1) / 2 : ay - 18, cx = voo.de[0] + (ax - voo.de[0]) * e, cy = voo.de[1] + (fy - voo.de[1]) * e;
      cam[0] = Math.max(0, Math.min(M.W - VW, cx - VW / 2)); cam[1] = Math.max(0, Math.min(M.H - VH + sobra, cy - (VH - sobra) / 2)); if (q >= 1) { const { ok, entra } = voo; voo = null; perto_ = entra; primeira = true; ok(); }
    }
    if (!voo) { const [a, b, c] = cheia(perto_); sobra = c; if (VW !== a || VH !== b) { VW = a; VH = b; tela.width = VW; tela.height = VH; } }
    const { W, H, vivo, zv: Z, agua, pecas } = M; let px, py, sobe = 18; if (modo === 'menu') { px = 500 + Math.sin(T * 0.07) * 220; py = 520 + Math.cos(T * 0.055) * 190; } else if (olho) { [px, py] = proj(olho[0], olho[1], olho.z ?? 0); sobe = perto_ ? 0 : 10; } else if (M.interior) { const [a, b] = proj(0, 0, 0.9), [c, d] = proj(eu.x, eu.y, eu.z), k = VW > 430 ? 0.22 : 0.8, ky = VH - sobra < 300 ? 0.7 : 0.22; px = a + (c - a) * k; py = b + (d - b) * ky - (VH - sobra < 300 ? 6 : 0); } else [px, py] = proj(eu.x, eu.y, eu.z);
    const tx = voo ? cam[0] : Math.max(0, Math.min(W - VW, px - VW / 2)), ty = voo ? cam[1] : perto_ ? Math.max(0, Math.min(H - VH + sobra, py - cimaDe())) : Math.max(0, Math.min(H - VH + sobra, py - (VH - sobra) / 2 - sobe)), k = primeira ? 1 : 1 - (1 - (olho ? 0.09 : 0.12)) ** (Math.max(0.004, dtQ) * 60); cam[0] += (tx - cam[0]) * k; cam[1] += (ty - cam[1]) * k; if (Math.abs(tx - cam[0]) < 0.4) cam[0] = tx; if (Math.abs(ty - cam[1]) < 0.4) cam[1] = ty; primeira = false; const tr = modo === 'luta' ? luta.treme : 0, junto = modo === 'mundo' && !voo && !olho && !M.interior, liso = (i, p) => { if (!junto) { preso_[i] = null; return Math.round(cam[i]); } const d = cam[i] - p; if (preso_[i] === null || Math.abs(d - preso_[i]) > 0.8) preso_[i] = Math.round(d); return Math.round(p) + preso_[i]; }, // o boneco e a câmera arredondam juntos: sem isso ele treme um ponto a cada passo
      X = Math.max(0, Math.min(W - VW, liso(0, px) + Math.round(sacode(0) * tr * 9))), Y = Math.max(0, Math.min(Math.ceil(H - VH + sobra), liso(1, py) + Math.round(sacode(1) * tr * 6)));
    canto_[0] = X; canto_[1] = Y;
    const ord = [...todos, ...parceiros, ...grupos.flatMap((x) => x.m)].filter((b) => (b.at?.some ?? 1) * b.some > 0).map((b) => { const [a, c] = proj(b.x, b.y, b.z), t = b.at; if (t) { t.x = Math.round(a + t.ox || a) - X; t.y = Math.round(c + t.oy || c) - Y; } return [b, a + (t?.ox || 0), c + (t?.oy || 0)]; }).filter(([, a, b]) => a > X - 50 && a < X + VW + 50 && b > Y - 20 && b < Y + VH + 85).sort((m, n) => m[0].x - m[0].y - (n[0].x - n[0].y));
    // QUEM ESTÁ ATRÁS CONTINUA ATRÁS: a árvore, a casa ou a barraca na frente de um dos nossos (ou de quem luta) some inteira, e fica só o pé dela
    for (const p of pecas) p.t -= dtQ;
    for (const [b, bx, by] of [...ord, ...cena]) {
      if (!(b === eu || (b === ivoP && modo === 'luta') || b.at || parceiros.includes(b))) continue; const luta_ = modo === 'luta', pts = luta_ ? CORPO : MEIO, base = 100 - (0.6123724 * (b.x - b.y) + 0.5 * b.z), cx = Math.round(bx), cy = Math.round(by);
      for (const p of pecas) {
        if (cx + 34 < p.x || cx - 34 >= p.x + p.w || cy < p.y || cy - 60 >= p.y + p.h) continue; let n = 0;
        for (const [i, h] of pts) { const a = cx + i - p.x, c = cy - h - p.y; if (a < 0 || c < 0 || a >= p.w || c >= p.h) continue; const k = c * p.w + a; if (p.z[k] && p.lim[k] < 255 && p.z[k] < base - (0.5 * h) / (PPM * 0.8660254) - 0.3) n++; }
        if (p.nome?.startsWith('agua')) continue; if (n >= 2 || (n && (luta_ || p.t > 0))) p.t = 0.35;
      }
    }
    for (const p of pecas) { const q = Math.max(0, Math.min(1, p.q + (p.t > 0 || p.fora ? dtQ : -dtQ) / (p.nome ? 0.9 : 0.22))); if (q === p.q) continue; p.q = q; const n = Math.round(q * 8); if (n !== p.n) { p.n = n; refaz(p); } }
    if (!tinta || tinta.width !== VW || tinta.height !== VH) { tinta = g.createImageData(VW, VH); fundo = null; } const id = tinta, o = id.data;
    // o fundo (cenário, água e o escuro da skill) fica guardado, e só se refaz quando a câmera, a água ou alguma peça muda
    const escura = modo === 'luta' ? Math.round(luta.escuro * 16) * 2 : 0, kA = 1 - escura / 32, kB = 1 - (escura / 32) * 0.75, chave = [M.nome ?? M.W, X, Y, VW, VH, Math.floor(T * 8), escura, versao].join(); if (fundo && fundo.k === chave && fundo.M === M) o.set(fundo.o); else {
    if (escura) { // na skill o cenário já é copiado escuro, por uma tabela pronta, e os bichos ficam
      if (escura !== sombra.s) { sombra.s = escura; for (let i = 0; i < 256; i++) { sombra.a[i] = i * kA; sombra.b[i] = i * kB; } } const { a, b } = sombra, de = (vivo.u32 ??= new Uint32Array(vivo.buffer, vivo.byteOffset, vivo.length >> 2)), pa = new Uint32Array(o.buffer);
      for (let q = 0, e = 0; q < VH; q++) { if (q + Y >= H) { pa.fill(0xff332a08, e, e + VW); e += VW; continue; } for (let k = (q + Y) * W + X, f = k + VW; k < f; k++, e++) { const c = de[k]; pa[e] = 0xff000000 | (b[(c >> 16) & 255] << 16) | (a[(c >> 8) & 255] << 8) | a[c & 255]; } }
    } else
    for (let q = 0; q < VH; q++) { const a = ((q + Y) * W + X) * 4; if (q + Y < H) o.set(vivo.subarray(a, a + VW * 4), q * VW * 4); else for (let e = q * VW * 4, f = e + VW * 4; e < f; e += 4) { o[e] = 8; o[e + 1] = 42; o[e + 2] = 51; o[e + 3] = 255; } } const tt = Math.floor(T * 8) / 8;
    const at = Math.floor(T * 8), D = 24; if (!agua.est) { agua.est = new Uint8Array(agua.px.length); agua.t = -1; } if (agua.t !== at || X < agua.x0 || Y < agua.y0 || X + VW > agua.x1 || Y + VH > agua.y1) { // com folga em volta, para o tremor não pedir tudo de novo
      agua.t = at; agua.x0 = X - D; agua.y0 = Y - D; agua.x1 = X + VW + D; agua.y1 = Y + VH + D; for (let n = agua.linha[Math.max(0, Y - D)], f = agua.linha[Math.min(H, Y + VH + D)]; n < f; n++) { const p = agua.px[n]; if (p < agua.x0 || p >= agua.x1) continue; const x = agua.xs[n], y = agua.ys[n], w = Math.sin(x * 2.3 + tt * 1.1 + Math.sin(y * 1.7 - tt * 0.7) * 1.6) + Math.sin(y * 2.9 - tt * 1.3 + Math.sin(x * 1.3 + tt * 0.5) * 1.8); agua.est[n] = w > 1.72 ? 1 : w > 1.45 ? 2 : w < -1.6 ? 3 : 0; }
    }
    for (let q = 0; q < VH && q + Y < H; q++) for (let n = agua.linha[q + Y], f = agua.linha[q + Y + 1]; n < f; n++) { const v = agua.est[n]; if (!v) continue; const p = agua.px[n] - X; if (p < 0 || p >= VW) continue; if (M.tarde) { if (v === 1) poe(o, q * VW + p, 255 * kA, 236 * kA, 190 * kB, 0.42); else if (v === 2) poe(o, q * VW + p, 250 * kA, 190 * kA, 150 * kB, 0.24); else poe(o, q * VW + p, 96 * kA, 62 * kA, 96 * kB, 0.16); } else if (M.noturno) { if (v === 1) poe(o, q * VW + p, 96 * kA, 176 * kA, 214 * kB, 0.34); else if (v === 2) poe(o, q * VW + p, 52 * kA, 128 * kA, 178 * kB, 0.26); else poe(o, q * VW + p, 8 * kA, 34 * kA, 70 * kB, 0.2); } else if (v === 1) poe(o, q * VW + p, 190 * kA, 250 * kA, 240 * kB, 0.62); else if (v === 2) poe(o, q * VW + p, 90 * kA, 215 * kA, 215 * kB, 0.4); else poe(o, q * VW + p, 10 * kA, 90 * kA, 130 * kB, 0.22); }
    if (fundo) fundo.o.set(o); else fundo = { o: o.slice() }; fundo.k = chave; fundo.M = M; }
    sombras(o, ord, X, Y, escura / 32);
    if (modo === 'luta') luta.porBaixo(o, VW, VH); // círculos, poças e marcas ficam no chão, embaixo dos bichos
    const fogos = (M.piras ?? []).map((q, i) => [...proj(q[0], q[1], (M.alt(...q) ?? 0) + 1.05), brasas[i]]);
    if (M.boca) { const [a, b] = proj(M.boca[0], M.boca[1], M.boca[2] - 0.45); M.casco ??= pecas.filter((p) => a > p.x && a < p.x + p.w && b > p.y && b < p.y + p.h).sort((m, n) => n.w * n.h - m.w * m.h)[0]; fogos.push([a, b, (M.interior ? 1.1 : estadoLugar() === 'vila' ? 0.95 * fornoV : 0.8 * Math.max(aceso, estado.vivo ? 1 : 0)) * (1 - (M.casco?.q ?? 0))]); }
    fogos.forEach(([fx, fy, s]) => { if (s < 0.05) return; for (let n = 0; n < 26; n++) { const f = (T * (1.3 + (n % 5) * 0.17) + n * 0.173) % 1, r = Math.max(1, Math.round((5.5 * (1 - f) + 0.5) * s)), x = Math.round(fx - X + Math.sin(n * 7.3 + T * 4) * 8 * (1 - f * 0.7)), y = Math.round(fy - Y - f * 30 * s), c = f < 0.25 ? [255, 240, 170] : f < 0.5 ? [255, 196, 70] : f < 0.78 ? [250, 128, 40] : [190, 50, 30]; for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) { const p = x + k, q = y + j; if (k * k + j * j > r * r || p < 0 || q < 0 || p >= VW || q >= VH) continue; poe(o, q * VW + p, ...c, 0.9); } } }); // as piras acesas, e a boca do forno de Nogueiral
    for (const q of M.baus ?? []) { const z = M.alt(...q.p) ?? 0, [a, b] = proj(...q.p, z), F = BAU[estado.achou[q.k] ? 1 : 0], x0 = Math.round(a) - 17, y0 = Math.round(b) - 21, base = 100 - (0.6123724 * (q.p[0] - q.p[1]) + 0.5 * z); if (x0 + 36 < X || x0 > X + VW || y0 + 26 < Y || y0 > Y + VH) continue; for (let j = 0; j < 24; j++) for (let i = 0; i < 36; i++) { const c = F[j >> 1][i >> 1]; if (c === '.' || c === undefined) continue; const p = x0 + i - X, r = y0 + j - Y, m = (y0 + j) * W + x0 + i; if (p < 0 || r < 0 || p >= VW || r >= VH || Z[m] < base - 0.9) continue; poe(o, r * VW + p, ...CORB[c], 1); } if (!estado.achou[q.k] && Math.floor(T * 1.4) % 3 === 0) { const s = (T * 1.4) % 1, x = x0 + 26 - X, y = y0 + 3 - Y; for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], ...(s > 0.3 && s < 0.7 ? [[2, 0], [-2, 0], [0, 2], [0, -2]] : [])]) if (x + i >= 0 && x + i < VW && y + j >= 0 && y + j < VH) poe(o, (y + j) * VW + x + i, 255, 250, 210, 0.95); } }
    if (caneca) { const [a, b] = proj(caneca[0], caneca[1], M.alt(caneca[0], caneca[1]) ?? 0); CANECA.forEach((l, j) => [...l].forEach((c, i) => { const p = Math.round(a) - 4 + i - X, q = Math.round(b) - 6 + j - Y; if (c !== '.' && p >= 0 && q >= 0 && p < VW && q < VH) poe(o, q * VW + p, ...CORC[c], 1); })); }
    for (const f of po) { const [a, b] = proj(f.x, f.y, f.z), k = f.t / 0.45, r = 1 + Math.round(k * 2); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const p = Math.round(a + f.s) + i - X, q = Math.round(b - k * 5) + j - Y; if (i * i + j * j > r * r || p < 0 || q < 0 || p >= VW || q >= VH) continue; poe(o, q * VW + p, 240, 224, 190, 0.55 * (1 - k)); } }
    for (const [b, bx, by] of ord) {
      const t = b.at, fig = t?.fig ?? b.fig, fe = b === eu && eu.festa != null, F = t ? folhas.at(t.quadro >= 100 ? -3 : -1) : fe ? folhas.at(-2) : folhas[(raiz_(fig) / 6) | 0], P = palDe(F, fig), sm = b.some * (t?.some ?? 1) * (t ? 1 : 1 - 0.55 * (b.vidro ?? 0)), claro = t?.branco > 0 && (t.branco > 1 || Math.floor(T * 22) % 2), pulo = (t?.pulo ?? 0) + (b.salta ? Math.round(Math.abs(Math.sin(T * 5 + fig)) * 6) : 0), ox = Math.round(bx) - C / 2, oy = Math.round(by) - CHAO - pulo, noChao = pulo < 3 && !VOA.has(raiz_(fig)), fx = (t ? (t.quadro ?? 0) % 100 : fe ? FESTA[Math.floor((T - eu.festa) * 17.6 * luta.vel) % FESTA.length] : quadro(b)) * C, fy = (t ? R.linhaDe(fig) : fe ? fig : (raiz_(fig) % 6) * 8 + b.d) * C, base = 100 - (0.6123724 * (b.x - b.y) + 0.5 * b.z); let vistos = 0, tapados = 0;
      const inv = !!t && (b.vira ?? false) !== !!b.espelho;
      for (const v of t?.vulto ?? []) { // o vulto de quem passa depressa: o mesmo desenho, em pontinhos claros que somem
        const k = 1 - v.t / 0.17, G = folhas.at(v.quadro >= 100 ? -3 : -1), gx = (v.quadro % 100) * C, ex = (inv ? -1 : 1) * (Math.abs(v.ex) < 0.1 ? 0.1 : v.ex), co = Math.cos(v.gi), se = Math.sin(v.gi), hc = R.alturaDe(fig) * 0.44 * v.ey, cx = Math.round(bx - t.ox + v.ox), cy = Math.round(by - t.oy + v.oy) - v.pulo;
        for (let j = -78; j <= 22; j++) for (let i = -56; i <= 56; i++) { if ((cx + i + cy + j) & 1 || BAYER4[(((cy + j) & 3) << 2) | ((cx + i) & 3)] / 16 > k * 0.9) continue; const u = i + 0.5, w = j + 0.5 + hc, x = (u * co + w * se) / ex + C / 2, y = (-u * se + w * co - hc) / v.ey + CHAO; if (x < 0 || y < 0 || x >= C || y >= C) continue; const n = G.ix[(fy + Math.floor(y)) * G.w + gx + Math.floor(x)]; if (!n) continue; const p = cx + i - X, q = cy + j - Y; if (p < 0 || q < 0 || p >= VW || q >= VH) continue; const e = (q * VW + p) * 4, c = palDe(G, fig); o[e] = o[e] * 0.3 + c[n * 3] * 0.35 + 88; o[e + 1] = o[e + 1] * 0.3 + c[n * 3 + 1] * 0.35 + 88; o[e + 2] = o[e + 2] * 0.3 + c[n * 3 + 2] * 0.35 + 88; }
      }
      if (t && (t.gi || t.ex !== 1 || t.ey !== 1)) { // o corpo gira, estica ou vira: cada ponto da tela busca o seu ponto no desenho (o pé é o eixo do tamanho; a barriga, o do giro)
        const ex = (inv ? -1 : 1) * (Math.abs(t.ex) < 0.1 ? 0.1 : t.ex), ey = t.ey, co = Math.cos(t.gi), se = Math.sin(t.gi), hc = R.alturaDe(fig) * 0.44 * ey, cx = Math.round(bx), cy = Math.round(by) - pulo, R0 = 66;
        for (let j = -R0 - 22; j <= 26; j++) for (let i = -R0; i <= R0; i++) { const u = i + 0.5, v = j + 0.5 + hc, a = (u * co + v * se) / ex + C / 2, d = (-u * se + v * co - hc) / ey + CHAO; if (a < 0 || d < 0 || a >= C || d >= C) continue; const n = F.ix[(fy + Math.floor(d)) * F.w + fx + Math.floor(a)]; if (!n) continue; const wx = cx + i, wy = cy + j, p = wx - X, q = wy - Y; if (p < 0 || q < 0 || p >= VW || q >= VH || (sm < 1 && ((wx * 7 + wy * 3) & 7) / 8 >= sm) || Z[wy * W + wx] < base + (0.5 * Math.min(0, j)) / (PPM * 0.8660254) - 0.55) continue; const e = (q * VW + p) * 4; if (claro) { o[e] = 255; o[e + 1] = 248; o[e + 2] = 216; } else { o[e] = P[n * 3]; o[e + 1] = P[n * 3 + 1]; o[e + 2] = P[n * 3 + 2]; } }
        b.tapa = 0; continue;
      }
      const baixo = noChao ? apoio(F, fx, fy).baixo : null, vau = noChao && b.z < (M.vau ?? -9) ? 5 : 0; // no raso, os pés ficam dentro da água
      for (let j = 0; j < C - (b.submerso && !t ? C - CHAO + b.submerso + Math.round(Math.sin(T * 1.6)) : 0); j++) for (let i = 0; i < C; i++) { const n = F.ix[(fy + j) * F.w + fx + (inv ? C - 1 - i : i)]; if (!n || (vau && j > CHAO - vau + ((i >> 2) & 1))) continue; const wx = ox + i, wy = oy + j, p = wx - X, q = wy - Y;
        if (baixo && j > 74) { const u = baixo[inv ? C - 1 - i : i]; if (u >= 0 && j > u - 3) { const e = (wy * W + wx) * 4, r_ = vivo[e], g_ = vivo[e + 1], mato = g_ > r_ * 1.03 && g_ > vivo[e + 2] * 1.3; if (j > u - (mato ? [1, 3, 1, 2][(wx * 5 + (wx >> 2) * 3) & 3] : 1)) continue; } } // o pé afunda um tiquinho: some o contorno de baixo, e na grama uns fiapos passam na frente
        if (p < 0 || q < 0 || p >= VW || q >= VH || (sm < 1 && ((wx * 7 + wy * 3) & 7) / 8 >= sm)) continue; if (Z[wy * W + wx] < base - (0.5 * (CHAO - j)) / (PPM * 0.8660254) - 0.55) { tapados++; continue; } vistos++; const e = (q * VW + p) * 4; if (claro) { o[e] = 255; o[e + 1] = 248; o[e + 2] = 216; } else { o[e] = P[n * 3]; o[e + 1] = P[n * 3 + 1]; o[e + 2] = P[n * 3 + 2]; } } b.tapa = tapados / (vistos + tapados || 1);
      if (vau && sm > 0.5) for (const [f0, k0] of [[0, 0.7], [0.5, 0.45]]) { const f = b.anda || t ? (T * 1.5 + f0) % 1 : 0.15 + f0 * 0.5 + Math.sin(T * 1.8 + fig) * 0.05, rx = corpo(fig)[1] * 0.62 + f * 9, al = k0 * (1 - f * 0.8); for (let k = 0; k < 64; k++) { const an = k * 0.0982, p = Math.round(bx + Math.cos(an) * rx) - X, q = Math.round(by - vau + 1 + Math.sin(an) * rx * 0.42) - Y; if (p < 0 || q < 0 || p >= VW || q >= VH || (Math.sin(an) < -0.1 && Math.abs(Math.cos(an)) < 0.75)) continue; const g = (q + Y) * W + p + X; if (Z[g] < base - 0.75) continue; poe(o, q * VW + p, 255, 238, 206, al); } } // a ondinha em volta das pernas
    }
    if (M.fumaca) { const [kx, ky] = proj(...M.fumaca); M.forno_ ??= pecas.filter((p) => kx > p.x && kx < p.x + p.w && ky + 20 > p.y && ky < p.y + 40).sort((a, b) => b.h - a.h)[0]; for (const f of fum) { const r = f.r + f.t * 2.6, mx = kx + f.x + f.t * 9 + Math.sin(f.t * 2 + f.x) * 2 - X, my = ky - f.t * 15 - Y, al = 0.75 * (1 - f.t / 4) * (1 - (M.forno_?.q ?? 0)); for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) { const p = Math.round(mx + i), q = Math.round(my + j); if (i * i + j * j > r * r || p < 0 || q < 0 || p >= VW || q >= VH || (((p + X) * 7 + (q + Y) * 3) % 4) / 4 > al * 1.25) continue; poe(o, q * VW + p, ...(i + j < -r * 0.4 ? [255, 246, 232] : i + j > r * 0.6 ? [168, 152, 184] : [222, 208, 214]), 0.8); } } }
    const claroes = []; const fv = M.interior ? 0.8 : estadoLugar() === 'vila' ? fornoV * (noite ? 1 : 0.35) : Math.max(aceso, estado.vivo ? 0.8 : 0); if (M.boca && fv > 0.01) claroes.push([...M.boca, fv, noite ? 210 : 170]); for (const q of M.lumes ?? []) claroes.push(q); (M.piras ?? []).forEach((q, i) => brasas[i] > 0.01 && claroes.push([q[0], q[1], (M.alt(...q) ?? 0) + 1.1, brasas[i], 190]));
    const esc = Math.max(M.escuro ?? 0, noite); if (esc) { // debaixo da terra: a luz anda com a gente; piras, ninho e luta clareiam
      const w4 = Math.ceil(VW / 4) + 1, h4 = Math.ceil(VH / 4) + 1, L4 = new Float32Array(w4 * h4).fill(1 - esc), soma = (x, y, r, k) => { const cx = (x - X) / 4, cy = (y - Y) / 4, R4 = r / 4; for (let q = Math.max(0, Math.floor(cy - R4)); q < Math.min(h4, cy + R4); q++) for (let p = Math.max(0, Math.floor(cx - R4)); p < Math.min(w4, cx + R4); p++) { const d = Math.hypot(p - cx, (q - cy) * 1.2) / R4; if (d < 1) L4[q * w4 + p] += k * (1 - d) * (1 - d) * (1 + 2 * d); } };
      if (modo === 'luta') soma(X + VW / 2, Y + VH * 0.6, VW * 1.1, 0.5); else { const [a, b] = proj(eu.x, eu.y, eu.z); if (!noite) soma(a, b - 20, 185 + Math.sin(T * 5) * 2, 0.5); if (noite) { if (foco) soma(...proj(foco.x, foco.y, foco.z + 0.8), 120, 0.42); for (const q of [[-6.6, -5.0, 4.2], [-7.3, 1.9, 4.4], [-3.0, 5.0, 4.4], [2.4, -5.4, 2.4]]) soma(...proj(...q), 110, 0.4); } if (olho && !noite) soma(...proj(olho[0], olho[1], olho.z ?? 0), 210, 0.5); } for (const [x, y, z, k, r] of claroes) soma(...proj(x, y, z), r * 1.35, 0.6 * k); if (M.toca) soma(...proj(...M.toca, 0.5), 170, 0.4);
      for (let q = 0; q < VH; q++) for (let p = 0; p < VW; p++) { const j = BAYER4[((q & 3) << 2) | (p & 3)] / 4, l = Math.min(1.08, L4[((q + j) >> 2) * w4 + ((p + j) >> 2)]), e = (q * VW + p) * 4; if (noite) { const c = Math.max(0, 1 - l) * noite; o[e] *= l * (1 - 0.32 * c); o[e + 1] *= l * (1 - 0.1 * c); o[e + 2] = o[e + 2] * Math.min(1.08, l + 0.12) + 14 * c; } else { o[e] *= l; o[e + 1] *= l; o[e + 2] *= Math.min(1.08, l + 0.06); } }
    }
    for (const [bx0, by0, bz, k0, r] of claroes) { const [bx, by] = proj(bx0, by0, bz), k = k0 * (0.86 + 0.14 * Math.sin(T * 17 + bx0)), x0 = Math.max(0, Math.floor(bx - X - r)), x1 = Math.min(VW, bx - X + r), y0 = Math.max(0, Math.floor(by - Y - r)), y1 = Math.min(VH, by - Y + r); for (let q = y0; q < y1; q++) for (let p = x0; p < x1; p++) { const d = Math.hypot(p + X - bx, (q + Y - by) * 1.25); if (d > r) continue; const l = (1 - d / r) ** 2 * k, e = (q * VW + p) * 4; o[e] += l * 150; o[e + 1] += l * 88; o[e + 2] += l * 26; } } // o clarão do fogo
    if (M.noturno || M.tarde) for (let n = 0; n < (M.tarde ? 24 : 46); n++) { // os vaga-lumes: cada um dá as suas voltas, acende e apaga no seu tempo
      const lar = 120 + (n % 5) * 22, bx = ((n * 397 + 60) % (W - 80)) + 40, by = ((n * 211 + 90) % (H - 120)) + 60, x = Math.round(bx + Math.sin(T * 0.21 + n * 1.7) * lar * 0.5 + Math.sin(T * 0.9 + n) * 9) - X, y = Math.round(by + Math.cos(T * 0.17 + n * 2.3) * lar * 0.28 + Math.sin(T * 1.3 + n * 0.7) * 6) - Y; if (x < 8 || y < 8 || x >= VW - 8 || y >= VH - 8) continue;
      const a = Math.max(0, Math.sin(T * 1.6 + n * 2.1)) ** 1.5 * (modo === 'luta' ? 0.55 : 1); if (a < 0.06) continue; for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const d = Math.hypot(i, j); if (d > 6.4) continue; const e = ((y + j) * VW + x + i) * 4, l = (1 - d / 6.5) ** 2 * a; o[e] += 104 * l; o[e + 1] += 112 * l; o[e + 2] += 30 * l; } for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) poe(o, (y + j) * VW + x + i, 255, 250, 150, Math.min(1, a * 1.2));
    }
    g.putImageData(id, 0, 0);
    if (modo === 'mundo' && livre) avisos(X, Y); for (const b of ord) if (b[0].bal || b[0].seta) { const x = Math.round(b[1] - X), y = Math.round(b[2] - Y) - (R.ehGente(b[0].fig) ? (b[0].fig > 54 ? 60 : 68) : R.grande(b[0].fig) ? 84 : 56); letra(b[0].bal ?? '▼', x, y + Math.round(Math.sin(T * 6) * 2), b[0].bal === '♥' ? '#ff9ab0' : '#ffd84c'); }
    if (modo === 'luta') luta.porCima(g, VW, VH);
    if (veu > 0) { g.globalAlpha = Math.min(1, veu); g.fillStyle = '#082a33'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; }
  };
  const letra = (s, x, y, cor) => { g.font = '17px "Jersey 15",monospace'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = '#1c1024'; g.strokeText(s, x, y); g.fillStyle = cor; g.fillText(s, x, y); };
  const ponto = (k) => (k ? { x: M[k][0], y: M[k][1], z: M.alt(...M[k]) ?? 0 } : null);
  const avisos = (X, Y) => {
    for (const q of M.passagens ?? []) if ((!q.se || q.se(estado)) && Math.hypot(eu.x - q.p[0], eu.y - q.p[1]) < 7) { const [a, b] = proj(q.p[0], q.p[1], M.alt(...q.p) ?? 0); if (M.interior) letra('Sair', a - X, b - Y + 26, '#b8f0ff'); else letra(LUGARES[q.para].nome, Math.max(60, Math.min(VW - 60, a - X)), Math.max(24, b - Y - 40), '#b8f0ff'); }
    const b = Math.round(Math.sin(T * 5) * 2), meu = estado.time.length ? estado.time.reduce((s, f) => s + f.nivel, 0) / estado.time.length : 1;
    for (const gr of grupos) { const a = gr.m[0], [x, y] = proj(a.x, a.y, a.z), px = Math.round(x - X), py = Math.round(y - Y) - 50; if (px < -20 || px > VW + 20 || py < -10 || py > VH + 40) continue; letra(`Nv ${gr.nv}`, px, py, gr.nv > meu + 1.5 ? '#ff9c84' : gr.nv < meu - 1.5 ? '#c8d8d0' : '#fff4c0'); if (gr.viu) letra('!', px, py - 15 + b, '#ffd84c'); }
    // para onde ir: a pessoa ou o lugar do objetivo, com uma seta na beira da tela quando está longe
    const cansado = estado.time.some((f) => R.vidaDe(f) < R.vidaMax(f) * 0.99), al = M.interior ? null : estado.lugar === 'vila' ? (cansado ? brasP : { x: M.barco[0], y: M.barco[1], z: -0.27 }) : estado.lugar === 'nogueiral' ? (cansado && estado.time.some((f) => R.vidaDe(f) < R.vidaMax(f) * 0.5) ? jatobaP : ponto(!estado.forno ? 'forno' : !estado.raizes.chefe ? 'porta' : null)) : estado.lugar === 'candeia' ? (cansado && estado.time.some((f) => R.vidaDe(f) < R.vidaMax(f) * 0.5) ? ciraP : !estado.brejo.cira ? ciraP : !estado.brejo.torre ? ponto('torre') : estado.torre.oleo ? null : estado.torre.chefe ? ciraP : estado.barco.pronto || !estado.barco.pediu ? anselmoP : !estado.barco.tabua ? ciraP : !estado.barco.rota ? todos.find((a) => a.fig === 54) : !estado.barco.breu ? { x: xy(-11.4, 24.8)[0], y: xy(-11.4, 24.8)[1], z: 0.2 } : anselmoP) : estado.lugar === 'brejo' ? (() => { const i = [0, 1, 2].filter((k) => !acesa(k)).sort((a, b) => Math.hypot(M.piras[a][0] - eu.x, M.piras[a][1] - eu.y) - Math.hypot(M.piras[b][0] - eu.x, M.piras[b][1] - eu.y))[0], q = i === undefined ? M.ponte : M.piras[i]; return { x: q[0], y: q[1], z: M.alt(...q) ?? 0 }; })() : estado.lugar === 'torre' ? (() => { const e = estado.torre, q = e.chefe ? M.escada : !e.p1 ? M.registros[0] : !e.p2 ? (e.lata ? M.registros[1] : xy(0, 11)) : !e.p3 ? M.registros[2] : M.toca; return { x: q[0], y: q[1], z: M.alt(...q) ?? (e.p3 && !e.chefe ? -2.6 : e.p2 ? -0.6 : e.p1 ? 1.4 : 3.4) }; })() : estado.lugar === 'raizes' ? (estado.raizes.chefe ? ponto('tunel') : (() => { const i = [0, 1, 2].find((k) => !estado.raizes[`p${k + 1}`]), q = i === undefined ? M.toca : M.piras[i]; return { x: q[0], y: q[1], z: M.alt(...q) ?? 0 }; })()) : estado.time.some((f) => f.forma) ? ponto('tronco') : null; if (!al) return;
    const [ax, ay] = proj(al.x, al.y, al.z), x = ax - X, y = ay - Y - 58 + b, d = x > 14 && x < VW - 14 && y > 14 && y < VH - 14, cx = VW / 2, cy = VH / 2, k = Math.min((VW / 2 - 14) / Math.abs(x - cx || 1), (VH / 2 - 14) / Math.abs(y - cy || 1)), p = d ? [x, y, Math.PI / 2] : [cx + (x - cx) * k, cy + (y - cy) * k, Math.atan2(y - cy, x - cx)];
    for (const [c, r] of [['#1c1024', 11], ['#ffd84c', 8]]) { g.fillStyle = c; g.beginPath(); for (const q of [0, 2.4, -2.4]) g.lineTo(p[0] + Math.cos(p[2] + q) * r, p[1] + Math.sin(p[2] + q) * r); g.fill(); }
  };
  const laco = (t) => { const dt = Math.min(0.05, (t - ult) / 1000 || 0); ult = t; T += dt; veu = Math.max(0, veu - dt * 2.4); passo(dt); dtQ = dt; pinta(); requestAnimationFrame(laco); };
  void menu(); requestAnimationFrame(laco);
  // para os testes: quanto de alguém ainda está coberto por algo alto, e se a imagem volta igual quando todas as peças voltam
  const visto = (b) => { const [a, c] = proj(b.x, b.y, b.z), base = 100 - (0.6123724 * (b.x - b.y) + 0.5 * b.z); return [4, 14, 24, 34].filter((h) => { const m = (Math.round(c) - h) * M.W + Math.round(a); return M.tz[m] && M.zv[m] < base - (0.5 * h) / (PPM * 0.866) - 0.55; }).length; };
  const refeito = () => { let n = M.pecas.filter((p) => p.n).length * 1e6; for (let k = 0; k < M.vivo.length; k++) if (M.vivo[k] !== M.cor[k]) n++; return n; };
  return { estado, som, luta, LUGARES, arena3x3, tapado, visto, refeito, guarda, nasce, pode, xy, proj, encontra, get eu() { return eu; }, get grupos() { return grupos; }, get parceiros() { return parceiros; }, get modo() { return modo; }, get livre() { return livre; }, get perto() { return perto; }, get cam() { return cam; }, get canto() { return canto_; }, get pecas() { return M.pecas; }, abreMenu: (i) => faz(() => abreMenu(i)), poe(x, y) { eu.x = x; eu.y = y; eu.z = M.alt(x, y); primeira = true; enfileira(eu, parceiros, rastro); }, set vel(v) { vel = v; luta.vel = v; }, set folga(v) { folga = v; }, passo };
}
