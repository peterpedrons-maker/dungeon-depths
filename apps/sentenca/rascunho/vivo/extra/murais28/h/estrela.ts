import { muralEstrela } from '@/scene/rooms/c4entulhoArte';
import { muralCanvas } from '@/scene/muralgiz';
import { muralBaldes, MURAL_W, MURAL_H } from '@/scene/muralHistorias';
const o = document.getElementById('o') as HTMLCanvasElement; o.width = 1640; o.height = 970; const g = o.getContext('2d')!; g.imageSmoothingEnabled = false; g.fillStyle = '#4e4a48'; g.fillRect(0, 0, 1640, 970);
const c = muralCanvas(muralEstrela(), { w: 80, h: 80, seed: 4401, fundo: 'laje', sulco: true, tone: 0.8, traco: 3, pedra: [62, 57, 51], gasto: 0.1 }); g.drawImage(c, 0, 0, 960, 960);
const b = muralCanvas(muralBaldes(), { w: MURAL_W, h: MURAL_H, ppu: 3, seed: 1703, fundo: 'nada', tone: 0.95, traco: 4 }); g.drawImage(b, 970, 0, b.width * 3.6, b.height * 3.6);
