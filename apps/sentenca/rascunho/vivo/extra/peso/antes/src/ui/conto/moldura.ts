// O QUADRO DA PAREDE do filme a giz (o prólogo e as histórias do Contador): o tipo de um quadro e a MOLDURA de dente de serra. As coordenadas são de
// uma caixa de 120 × 50 unidades (y para baixo); o pintor (contoart.ts) a encaixa no painel.
import type { CItem } from '../../scene/muralgiz';
import type { Vivo } from './vivo';
export type { CDot, CItem, CStroke } from '../../scene/muralgiz';
export interface CFrame {
  items: CItem[];
  line: string[]; // a legenda: as palavras (ids do léxico), na ordem em que o Contador as diz
  draw: number; // segundos para riscar o quadro inteiro
  vivo?: Vivo; // (teste, 22/12) o quadro ANIMADO: em vez de riscado traço a traço, redesenhado 12 vezes por segundo (ui/conto/vivo.ts); `draw` = a duração
}

// A MOLDURA (fica na parede de um quadro para o outro): a faixa de dente de serra em cima e embaixo
export function border(): CItem[] {
  const top: number[][] = [];
  for (let k = 0, x = 2; x <= 118; k++, x += 1.6) top.push([x, k % 2 ? 2.6 : 0.9]);
  const bot: number[][] = [];
  for (let k = 0, x = 2; x <= 118; k++, x += 1.6) bot.push([x, k % 2 ? 49.2 : 47.6]);
  return [
    { p: [[1.5, 0.4], [118.5, 0.4]], keep: true },
    { p: top, keep: true, w: 1 },
    { p: [[1.5, 47.1], [118.5, 47.1]], keep: true },
    { p: bot, keep: true, w: 1 },
    { p: [[1.5, 49.7], [118.5, 49.7]], keep: true },
  ];
}
