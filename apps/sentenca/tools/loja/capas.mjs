// Os enquadramentos. W, H = o tamanho em pixels da ARTE; `px` = quantos pixels do arquivo final vale cada um; `fim` = o tamanho exigido pela Steam (corta a sobra)
// `nome` = [arquivo do logo (loja/logo/), x, y] em pixels da arte. `linhas`: a fiada 2 é a primeira fala do dado
const PE = { dado: [0, 1.0], foco: [0, 2.5], raio: 3.8, giro: -0.4 };
const LADO = { dado: [1.05, 1.1], giro: -0.34, foco: [0.1, 2.3], raio: 4.8, glifo: 0.74, vinheta: 0.4 };
export const CAPAS = {
  topo: { W: 460, H: 215, px: 2, fim: [920, 430], nome: ['263', 20, 118], ...LADO, cam: [-0.66, 1.0, 6.2], olha: [-0.66, 1.18, 0], fov: 27.5, linhas: [[2, 2.3, -0.42], [1, 3.2, 0]], escurece: [[0.32, 0.67, 0.34, 0.24, 0.5]] },
  pequena: { W: 231, H: 87, px: 2, fim: [462, 174], nome: ['176', 6, 25], ...LADO, cam: [-0.86, 0.72, 6.2], olha: [-0.86, 0.72, 0], fov: 17.4, dado: [1.0, 1.1], linhas: [[2, 1.72, -0.1]], raio: 4.4, vinheta: 0.3, fagulhas: 14, escurece: [[0.4, 0.5, 0.42, 0.5, 0.5]] },
  principal: { W: 411, H: 236, px: 3, fim: [1232, 706], nome: ['263', 14, 142], ...LADO, cam: [-0.5, 1.0, 6.2], olha: [-0.5, 1.28, 0], fov: 29, dado: [1.02, 1.1], linhas: [[2, 2.36, -0.42], [1, 3.26, 0]], escurece: [[0.33, 0.7, 0.36, 0.2, 0.5]] },
  vertical: { W: 374, H: 448, px: 2, fim: [748, 896], nome: ['263', 55, 376], ...PE, cam: [0, 1.2, 6.2], olha: [0, 0.94, 0], fov: 38.5, glifo: 0.62, linhas: [[2, 1.92, -0.33], [0, 2.68, 0.1], [1, 3.44, 0]], escurece: [[0.5, 0.9, 0.6, 0.12, 0.55]] },
  biblioteca: { W: 300, H: 450, px: 2, fim: [600, 900], nome: ['263', 18, 372], ...PE, cam: [0, 1.2, 6.2], olha: [0, 1.0, 0], fov: 42, glifo: 0.62, linhas: [[2, 1.92, -0.33], [0, 2.68, 0.1], [1, 3.44, 0]], escurece: [[0.5, 0.91, 0.7, 0.12, 0.55]] },
  fundo_biblioteca: { W: 960, H: 310, px: 4, fim: [3840, 1240], ...PE, cam: [0, 1.05, 6.2], olha: [0, 0.86, 0], fov: 25, dado: [0, 1.0], foco: [0, 2.0], raio: 6, glifo: 0.62, linhas: [[2, 1.76, -0.33], [0, 2.52, 0.1]], vinheta: 0.25 },
  fundo_pagina: { W: 719, H: 405, px: 2, fim: [1438, 810], ...PE, cam: [0, 1.6, 6.4], olha: [0, 1.75, 0], fov: 38, dado: [40, 0], foco: [0, 2.4], raio: 5, glifo: 0.66, linhas: [[2, 1.5, -0.36], [0, 2.4, 0.1], [1, 3.3, 0], [3, 4.2, 0]], exp: 0.6, halo: 0.2, vinheta: 0.3, feixe: 0 },
};
