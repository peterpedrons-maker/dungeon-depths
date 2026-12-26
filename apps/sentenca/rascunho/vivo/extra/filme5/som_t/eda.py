import re
exec(open('/tmp/claude-0/s/744101831698/scratchpad/ed.py').read())
R='/home/user/dungeon-depths/apps/sentenca/'
F='/tmp/claude-0/s/744101831698/scratchpad/filme5/sons_ms.tsv'
# os traços, do desenho (sons_ms.tsv), em ms no plano
T={}
for l in open(F,encoding='utf8'):
    c=l.rstrip('\n').split('\t')
    if len(c)>4 and c[1]=='giz': T[int(c[0])]=[tuple(map(int,q.split('-'))) for q in c[4].split('): ')[1].split()]
linhas='\n'.join('  %d: [%s],'%(k,', '.join('[%d, %d]'%q for q in v)) for k,v in sorted(T.items()))
open(R+'src/scene/gizConto5.ts','w',encoding='utf8').write("""// O GIZ DE «TAMANHO ÚNICO» (docs/cap6/historia5.md; docs/cap6/som.md): o coração do filme. Cada traço que se vê na parede tem o seu som, no instante dele, na mão de quem escreve.
// Sempre o giz do Sofá (cap. 5, aprovado): um toque macio quando a ponta encosta e, nos traços compridos, o giz a correr, escuro. Nunca arranha: nada acima dos 4 kHz.
type Traco = [number, number]; // (ms no plano: de quando a quando a ponta anda)

// A MÃO DE CADA UM: o toque (volume, altura, duração, brilho) e o correr (volume, altura, brilho, de quanto em quanto tempo a mão faz uma curva)
export interface Mao5 { toque: [number, number, number, number]; corre: [number, number, number, number] }
export const MAOS5: Mao5[] = [
  { toque: [0.24, 0.86, 0.085, 2900], corre: [0.3, 0.7, 1600, 0.36] }, // 1º: a pauta certa, igual ao de sempre
  { toque: [0.21, 1.0, 0.075, 3300], corre: [0.27, 0.78, 1800, 0.3] }, // 2º, na ponta dos pés: mais leve e mais agudo
  { toque: [0.2, 0.74, 0.1, 2500], corre: [0.36, 0.62, 1450, 0.5] }, // 3º, o alto: traços compridos e deitados, quase sem bater
  { toque: [0.2, 1.24, 0.05, 3900], corre: [0.17, 0.95, 2100, 0.18] }, // 4º, a pequena: picadinho, miúdo
  { toque: [0.34, 0.62, 0.13, 2200], corre: [0.4, 0.56, 1300, 0.46] }, // 5º, o largo: grosso e macio
];
// os traços, medidos nos quadros do filme (12 por segundo). Os planos 1, 2 e 10 não mostram a mão: é a escrita de quem não se vê
const ROTINA: Traco[] = [[0, 210], [420, 500], [630, 920], [1170, 1250], [1420, 1670], [1880, 2130]];
const rotina = (ate: number, volta = 2460, k = 1): Traco[] => {
  const r: Traco[] = [];
  for (let t = 0; t < ate; t += volta) for (const [a, b] of ROTINA) if (t + a * k < ate) r.push([t + a * k, t + b * k]);
  return r;
};
const TRACOS: Record<number, Traco[]> = {
"""+linhas+"""
};
// a mão (0 a 4), e de onde se ouve: [volume, brilho (vezes o da mão), sala, lado], do começo ao fim do plano
export type Longe5 = [number, number, number, number];
export const GIZ5: Record<number, { mao: number; tr: Traco[]; de: Longe5; ate: Longe5; dur: number }> = {
  1: { mao: 0, tr: rotina(5500), de: [0.24, 0.4, 0.9, 0.55], ate: [0.34, 0.5, 0.8, 0.55], dur: 5500 },
  2: { mao: 0, tr: rotina(6200).filter(([a]) => a < 5500), de: [0.36, 0.5, 0.75, 0.55], ate: [1.0, 0.95, 0.3, 0.4], dur: 5500 },
  3: { mao: 0, tr: [], de: [0, 1, 0, 0], ate: [0, 1, 0, 0], dur: 1 }, // ninguém: a mudança de plano cala-o a meio de um traço
  4: { mao: 1, tr: TRACOS[4], de: [1.15, 1, 0.2, 0.15], ate: [1.15, 1, 0.2, 0.15], dur: 6500 },
  5: { mao: 1, tr: TRACOS[5], de: [0.9, 1, 0.25, 0.25], ate: [0.6, 0.75, 0.45, 0.3], dur: 4500 },
  6: { mao: 1, tr: TRACOS[6], de: [0.75, 0.9, 0.3, 0.15], ate: [1.05, 1, 0.22, 0.2], dur: 7500 },
  7: { mao: 1, tr: TRACOS[7], de: [0.6, 0.75, 0.5, 0.45], ate: [0.6, 0.75, 0.5, 0.45], dur: 5000 },
  8: { mao: 1, tr: TRACOS[8], de: [0.95, 1, 0.25, 0.3], ate: [1.1, 1, 0.2, 0.25], dur: 5000 },
  9: { mao: 2, tr: TRACOS[9], de: [1.1, 1, 0.2, 0.2], ate: [1.1, 1, 0.2, 0.2], dur: 5500 },
  10: { mao: 2, tr: rotina(5500, 2900, 1.18), de: [0.75, 0.9, 0.35, -0.3], ate: [0.3, 0.55, 0.8, -0.55], dur: 5500 },
  11: { mao: 2, tr: TRACOS[11], de: [0.95, 1, 0.25, 0.2], ate: [1.05, 1, 0.2, 0.25], dur: 6000 },
  12: { mao: 3, tr: TRACOS[12], de: [1.1, 1, 0.2, 0.15], ate: [1.0, 1, 0.3, -0.35], dur: 4500 },
  13: { mao: 4, tr: TRACOS[13], de: [1.1, 1, 0.2, 0.2], ate: [0.3, 0.45, 1, 0.5], dur: 6000 },
  14: { mao: 4, tr: TRACOS[14], de: [1.0, 1.1, 0.12, 0.3], ate: [1.15, 1.15, 0.08, 0.35], dur: 7500 },
};
// no 11 e no 12 o giz recomeça já na mão de quem chegou
export const TROCA5: Record<number, [number, number]> = { 11: [5000, 3], 12: [2000, 4] };
""")
fx="""      // ── a 5ª história («Tamanho Único», docs/cap6/som.md) ── o giz (`c5g` + plano) é uma partitura (gizConto5.ts); o resto são pés, pano e madeira, baixos. Nenhuma marca, nem quem é a sombra
      case 'c5ar': surge(s('c2_air', 0.1, 0.8, 0, 0.3, 0, 700), 1.5); break; // (o ar da Casa, 18 s: os três planos sem música)
      case 'c5po': for (let i = 0; i < 15; i++) s(i % 2 ? 'step_rubble_l' : 'step_rubble_r', 0.03 + 0.03 * Math.sin((i / 14) * Math.PI), 1.6 + ((i * 7) % 5) * 0.12, i * 0.135 + (i % 3) * 0.03, 0.5, (i % 2 ? 1 : -1) * (0.3 - i * 0.02), 2600); break;
      case 'c5respira': juiz('puxa', 0.1, 1.08, 0, 0.25, 0, 2600); break;
      case 'c5treme': juiz('solta', 0.09, 1.12, 0.25, 0.25, 0, 2400); s('swap2', 0.05, 0.95, 0, 0.15, 0, 2200); break;
      case 'c5calca': s('step_rug', 0.1, 0.9, 0, 0.3, 0, 1500); break;
      case 'c5pe': s((this.contoVez.get(nome) ?? 1) % 2 ? 'step_rug' : 'step_stone_l', (this.contoVez.get(nome) ?? 1) % 2 ? 0.15 : 0.07, 0.95, 0, 0.3, -0.05, 1500); break;
      case 'c5linha': s('erase', 0.022, 0.6, 0.2, 0.2, 0.15, 1100, 1.1, 0.05); s('erase', 0.02, 0.56, 2.1, 0.2, 0.15, 1000, 1.1, 0.05); break;
      // o banco que ainda balança: três batidas, a mesma madeira, cada vez menos; e o giz que rola até ele
      case 'c5banco': { const k = Math.min(3, this.contoVez.get(nome) ?? 1) - 1; const p = [0.18, 0.02, 0.12][k]; s('c4_tabua', [0.34, 0.27, 0.17][k], [0.92, 1.0, 0.95][k], 0, 0.4, p, 2600, 0.3); s('put2', [0.26, 0.2, 0.13][k], [0.62, 0.68, 0.65][k], 0, 0.4, p, 1500); break; }
      case 'c5rola': for (let i = 0; i < 10; i++) s('chalk1', 0.07 * (1 - i * 0.055), 0.95 + (i % 2) * 0.08, 0.05 + i * 0.13 + i * i * 0.0062, 0.35, -0.3 + i * 0.045, 2600, 0.05, 0.3); break;
      case 'c5chega': s('chalk1', 0.15, 0.8, 0, 0.35, 0.1, 2600, 0.08, 0.3); s('put2', 0.05, 1.2, 0, 0.35, 0.1, 1800); break;
      case 'c5baixa': s('swap1', 0.05, 0.85, 0, 0.15, 0, 2200); break;
      case 'c5toc': s('land', 0.12, 1.25, 0, 0.2, 0.05, 1300, 0.2); s('swap2', 0.05, 1.1, 0, 0.15, 0.05, 1900, 0.2); break;
      // o manto: um pano pesado
      case 'c5puxap': s('c4_pano', 0.12, 0.8, 0, 0.2, 0.05, 2000, 0.6); break;
      case 'c5ergue': s('c4_pano', 0.16, 0.92, 0, 0.2, 0, 2400, 0.55, 0.9); s('swap2', 0.09, 0.8, 0.3, 0.2, -0.05, 2200); break;
      case 'c5veste': s('land', 0.2, 0.75, 0, 0.25, 0, 900, 0.4); s('c4_pano', 0.18, 0.72, 0, 0.25, 0, 1900, 0.8); juiz('solta', 0.14, 1, 0.42, 0.2, 0, 2800); break;
      case 'c5apanha': s('chalk1', 0.1, 0.9, 0, 0.2, 0.05, 2700, 0.07, 0.3); s('swap1', 0.06, 0.9, 0.45, 0.15, 0, 2200); break;
      case 'c5agarra': s('swap2', 0.12, 1.05, 0, 0.12, 0, 2400); juiz('puxa', 0.09, 0.9, 0.05, 0.15, 0, 2200); [0.35, 0.78, 1.22].forEach((t, i) => s(i % 2 ? 'step_rug' : 'land', 0.1, 0.85, t, 0.2, -0.05, 1100, 0.25)); break;
      case 'c5fio': [0, 0.11, 0.25, 0.42, 0.66, 0.9].forEach((t, i) => s(i % 2 ? 'step_rubble_l' : 'step_rubble_r', 0.05 - i * 0.005, 1.8 + (i % 3) * 0.12, t, 0.7, -0.2, 2300)); break;
      case 'c5capuz': s('swap1', 0.08, 0.75, 0, 0.18, 0, 2000); break;
      // os que passam: cada pé no instante em que pousa (contado no desenho). Depois, só os dela
      case 'c5passam': [[1.17, -0.05, 0], [1.03, -0.45, 1], [1.63, -0.4, 2], [1.58, -0.5, 1], [2.4, 0.05, 1], [2.56, 0.4, 0], [2.9, 0.2, 2], [3.11, -0.3, 1], [3.76, 0.5, 1], [3.94, 0.75, 0], [4.17, 0.6, 2]].forEach(([t, p, k]) => s(['step_stone_l', 'step_stone_r', 'step_stair_l'][k], t < 3.2 ? 0.1 : 0.065, [0.86, 1.02, 0.94][k], t, 0.3, p, 1900)); break;
      case 'c5para': s('step_stone_l', 0.08, 1.02, 0, 0.25, -0.3, 1800); break;
      case 'c5aconchega': s('swap1', 0.13, 0.85, 0, 0.15, -0.2, 2200); s('c4_pano', 0.07, 0.95, 0.05, 0.15, -0.2, 1900, 0.4); break;
      case 'c5segue': [[0.94, -0.05], [1.77, 0.45]].forEach(([t, p], i) => s(i % 2 ? 'step_stone_l' : 'step_stone_r', 0.13 - i * 0.03, 1.0, t, 0.35, p, 1900)); break;
      // botas: couro e peso
      case 'c5bota': case 'c5bota2': { const k = nome === 'c5bota' ? 1 : 0.6; s('step_stair_l', 0.42 * k, 0.72, 0, 0.6, -0.35, 1800); s('land', 0.24 * k, 0.7, 0, 0.5, -0.35, 700, 0.35); break; }
      case 'c5botas': [0, 0.48, 0.96, 1.44].forEach((t, i) => { s(i % 2 ? 'step_stair_r' : 'step_stair_l', 0.27, 0.74 + (i % 2) * 0.03, t, 0.3, -0.6 + i * 0.13, 1900); s('land', 0.14, 0.72, t, 0.25, -0.6 + i * 0.13, 700, 0.3); }); break;
      case 'c5braco': s('swap1', 0.06, 0.8, 0, 0.15, -0.1, 2000); break;
      // o dedo no ombro: mole, no pano. O segundo cala tudo
      case 'c5toque': case 'c5cala': s('land', 0.2, 1.15, 0, 0.12, 0.05, 1100, 0.2); s('swap2', 0.08, 1.05, 0, 0.1, 0.05, 1800, 0.18); break;
      case 'c5vira': s('swap1', 0.1, 0.7, 0, 0.2, 0.05, 1900); break;
      case 'c5passag': s('chalk1', 0.09, 0.95, 0, 0.15, 0, 2700, 0.06, 0.3); s('catch', 0.04, 0.8, 0.02, 0.12, 0, 1500); break;
      case 'c5escorre9': s('c4_pano', 0.15, 0.62, 0, 0.25, 0.05, 1700, 1.1); s('c4_pano', 0.13, 0.8, 1.12, 0.25, -0.1, 1900, 0.5, 0.9); break;
      case 'c5escorre11': s('c4_pano', 0.15, 0.85, 0, 0.25, 0, 1900, 0.5); break;
      case 'c5escorre12': s('c4_pano', 0.15, 0.9, 0, 0.25, 0, 1900, 0.42); break;
      case 'c5assentap': s('land', 0.16, 0.75, 0, 0.25, -0.1, 900, 0.35); s('swap2', 0.09, 0.8, 0.02, 0.2, -0.1, 1900); break;
      // livre: ri, salta, e tem frio
      case 'c5mao': s('swap2', 0.035, 1.3, 0, 0.15, 0.05, 2200, 0.15); break;
      case 'c5ri': [0, 0.13, 0.25].forEach((t, i) => s('juiz_gente', 0.13 - i * 0.025, 1.35 + i * 0.05, t, 0.25, 0, 2800, 0.1, JUIZ.solta[0] + 0.06)); break;
      case 'c5pousa': s('step_rug', 0.2, 0.85, 0, 0.3, 0, 1600); s('land', 0.1, 0.95, 0, 0.3, 0, 900, 0.25); break;
      case 'c5frio': juiz('puxa', 0.1, 1.15, 0, 0.3, 0, 2400); break;
      // tamancos: madeira pequena, 190 em 190 ms
      case 'c5tamancos': for (let i = 0; i < 7; i++) { s('c4_tabua', 0.13 + 0.012 * i, i % 2 ? 1.75 : 1.6, i * 0.19, 0.25, -0.65 + i * 0.09, 3200, 0.12); s('put1', 0.1, i % 2 ? 1.0 : 0.92, i * 0.19, 0.2, -0.65 + i * 0.09, 2600); } break;
      case 'c5pulo': s('swap1', 0.05, 1.2, 0, 0.12, -0.1, 2400); break;
      case 'c5cai': case 'c5desce': s('c4_tabua', 0.24, 1.55, 0, 0.25, nome === 'c5cai' ? -0.1 : 0.15, 3000, 0.14); s('c4_tabua', 0.2, 1.7, 0.025, 0.25, 0, 3000, 0.12); s('put1', 0.12, 0.85, 0, 0.2, 0, 2200); break;
      case 'c5barra': s('c4_pano', 0.12, 1.1, 0, 0.12, -0.05, 2300, 0.2, 0.9); s('swap2', 0.07, 1.1, 0, 0.12, -0.05, 2200, 0.2); break;
      case 'c5trouxa': s('land', 0.17, 0.95, 0, 0.25, -0.3, 1100, 0.35); break;
      case 'c5emcima': s('land', 0.22, 0.7, 0, 0.25, -0.05, 900, 0.42); s('c4_pano', 0.16, 0.7, 0, 0.25, -0.05, 1800, 0.7); break;
      case 'c5arrasta': s('c5_assento', 0.09, 0.8, 0, 0.2, 0.05, 1300, 0.6, 0.3); [0.14, 0.33, 0.5].forEach((t, i) => s('c4_tabua', 0.09, i % 2 ? 1.75 : 1.6, t, 0.2, 0, 2600, 0.1)); s('step_stair_l', 0.1, 0.74, 0.35, 0.4, 0.5, 1500); break;
      case 'c5sobeb': s('c4_tabua', 0.24, 1.1, 0, 0.25, 0.1, 2600, 0.25); s('put1', 0.12, 0.8, 0, 0.2, 0.1, 2000); break;
      case 'c5pesado': [0.185, 0.45].forEach((t, i) => { s(i ? 'step_stone_r' : 'step_stone_l', 0.24 - 0.05 * i, 0.68, t, 0.25, -0.4, 1500); s('land', 0.2 - 0.05 * i, 0.62, t, 0.25, -0.4, 600, 0.35); }); break;
      // a sombra: três passos de qualquer pessoa, atrás de nós, abafados; e o braço dela não se ouve
      case 'c5sombra': [1.65, 2.6, 3.56].forEach((t, i) => s(i % 2 ? 'step_stone_r' : 'step_stone_l', 0.12 + 0.03 * i, 0.92, t, 0.5 - 0.1 * i, -0.25, 1100 + 150 * i)); break;
      // O GIZ CALA-SE: a sala também
      case 'c5fica': this.contoSeca(1.4); break;
      case 'c3vazio':"""
A=R+'src/scene/audio.ts'
ed(A,[
("import { CONTO_INST, deixaConto, instDoConto } from './musicConto';\n","import { CONTO_INST, deixaConto, instDoConto } from './musicConto';\nimport { GIZ5, MAOS5, TROCA5 } from './gizConto5';\n"),
("  private contoN: 0 | 1 | 2 | 3 | 4 = 0;","  private contoN: 0 | 1 | 2 | 3 | 4 | 5 = 0;"),
("  conto(n: 1 | 2 | 3 | 4, ev: ProEvento, k = 0) {","  conto(n: 1 | 2 | 3 | 4 | 5, ev: ProEvento, k = 0) {"),
("      this.contoV = this.contoV.filter((q) => {\n        const vive = CONTO_VIVE[q.nome];\n","      this.contoV = this.contoV.filter((q) => {\n        const vive = q.nome.startsWith('c5g') && nome.startsWith('c5g') ? [] : CONTO_VIVE[q.nome]; // (o giz da história 5: o de um plano acaba quando o do seguinte começa)\n"),
("    if (!/^c[1234]/.test(nome)) return false; // (`c1…` a `c4…`)","    if (!/^c[1-5]/.test(nome)) return false; // (`c1…` a `c5…`)"),
("      case 'c3vazio':",fx),
("    const caco = (k: number, vol: number, rate: number, verb: number, pan = 0) =>","""    if (/^c5g\\d/.test(nome)) {
      this.gizConto5(+nome.slice(3), s);
      return true;
    }
    const caco = (k: number, vol: number, rate: number, verb: number, pan = 0) =>"""),
("  // o filme acabou (a tela volta para a parede): o que ainda soar se desfaz,","""  // a partitura do giz da 5ª história (gizConto5.ts): cada traço do plano `nr`, no instante dele. Um toque quando a ponta encosta; e, se o traço é comprido, o giz a correr, com as curvas da mão
  private gizConto5(nr: number, s: (n: string, vol: number, rate: number, delay: number, verb: number, pan: number, lp: number, dur: number, off: number) => { s: AudioBufferSourceNode; g: GainNode } | null) {
    const P = GIZ5[nr];
    if (!P || !this.ac) return;
    const now = this.ac.currentTime;
    P.tr.forEach(([a, b], i) => {
      const u = Math.min(1, a / P.dur);
      const [v, br, sala, lado] = P.de.map((x, k) => x + (P.ate[k] - x) * u);
      const M = MAOS5[TROCA5[nr] && a >= TROCA5[nr][0] ? TROCA5[nr][1] : P.mao];
      const t = a / 1000;
      const L = (b - a) / 1000;
      const [tv, tr, td, tl] = M.toque;
      const g = [1, 0.8, 1.12, 0.88, 1.04][i % 5]; // (a mão não bate sempre igual; sem sorteio)
      s('chalk1', tv * g * v, tr * [1, 1.06, 0.95][i % 3], t, sala, lado, tl * br, td, 0.3);
      if (L < 0.12) return;
      const [cv, cr, cl, curva] = M.corre;
      // (o laço de giz tem 3,6 s: um traço mais comprido que a gravação que sobra começa noutro ponto dela)
      const h = s('pro_giz', cv * v, cr, t, sala, lado, cl * br, L + 0.05, [0.7, 0.15, 0.95, 0.4][i % 4]);
      if (!h) return;
      const G = h.g.gain;
      const R = h.s.playbackRate;
      const t0 = now + t;
      const n = Math.max(1, Math.round(L / curva));
      G.cancelScheduledValues(0);
      G.setValueAtTime(0, t0);
      R.setValueAtTime(cr * 0.86, t0);
      for (let k = 0; k < n; k++) {
        const c = t0 + (L * k) / n;
        const d = L / n;
        G.linearRampToValueAtTime(cv * v * g, c + d * 0.35);
        G.linearRampToValueAtTime(cv * v * (k < n - 1 ? 0.45 : 0.7) * g, c + d * 0.92);
        R.linearRampToValueAtTime(cr * (k % 2 ? 1.16 : 1.24), c + d * 0.4);
        R.linearRampToValueAtTime(cr * 0.88, c + d);
        if (k) s('chalk1', tv * 0.5 * g * v, tr, t + (L * k) / n, sala, lado, tl * br, td, 0.3);
      }
      G.linearRampToValueAtTime(0, t0 + L + 0.045);
    });
  }
  // o filme acabou (a tela volta para a parede): o que ainda soar se desfaz,"""),
])
ed(R+'src/scene/audioRender.ts',[("'conto', 1 | 2 | 3 | 4, ProEvento","'conto', 1 | 2 | 3 | 4 | 5, ProEvento")])
