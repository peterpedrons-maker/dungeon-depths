// A RESOLUÇÃO (29/12, pedido do Pedro; docs/STEAM.md §3): as medidas são em pontos de verdade do monitor, como em qualquer jogo.
// Na JANELA, a resolução é o tamanho dela. Na TELA CHEIA o monitor fica no modo dele, e a página é desenhada como se ele tivesse a resolução escolhida
// (`setZoomFactor`), aumentada até encher a tela: só entram as do mesmo formato do monitor, para nunca esticar nem sobrar faixa preta.
const COMUNS = [[1280, 720], [1280, 800], [1366, 768], [1440, 900], [1600, 900], [1680, 1050], [1920, 1080], [1920, 1200], [2560, 1080], [2560, 1440], [2560, 1600], [3440, 1440], [3840, 1600], [3840, 2160], [5120, 1440]];

const pontos = (d) => [Math.round(d.size.width * d.scaleFactor), Math.round(d.size.height * d.scaleFactor)];
const iguais = (a, b) => !!a && !!b && a[0] === b[0] && a[1] === b[1];

// as que servem neste monitor, da menor para a maior
exports.lista = (d, cheia) => {
  const [W, H] = pontos(d);
  if (cheia) return [...COMUNS.filter(([w, h]) => w < W && h < H && Math.abs(w / h / (W / H) - 1) < 0.02), [W, H]].sort((a, b) => a[1] - b[1]);
  const [aw, ah] = [d.workArea.width * d.scaleFactor, d.workArea.height * d.scaleFactor];
  return COMUNS.filter(([w, h]) => w <= aw && h < ah && w / d.scaleFactor >= 960 && h / d.scaleFactor >= 540).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
};
// quanto a página é aumentada na tela cheia
exports.zoom = (d, cheia, res) => {
  if (!cheia || !exports.lista(d, true).some((r) => iguais(r, res))) return 1; // (outro monitor: a escolha de lá não serve aqui)
  return pontos(d)[1] / res[1];
};
exports.pontos = pontos;
