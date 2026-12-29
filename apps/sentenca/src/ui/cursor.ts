// O CURSOR DO JOGO (DESIGN.md §340, pedido do Pedro, 29/12: «um ícone de mouse melhor que o do próprio Windows»): uma lasca de osso com a ponta em brasa e, em cima do que se
// clica, a mesma lasca em ouro com a brasa acesa. Desenhado aqui, pixel a pixel (16 × 16, cada um com 2 pontos: 32 × 32, o maior tamanho que o navegador não troca pelo do
// sistema perto da borda). As folhas de estilo usam `--cur-seta` e `--cur-mao`; quem decide se ele aparece é o App (`data-mouse` na raiz).
const LASCA = [
  'kk..............',
  'krk.............',
  'krrk............',
  'kwrrk...........',
  'kwwwrk..........',
  'kwwwwwk.........',
  'kwwwwwwk........',
  'kwwwwwwwk.......',
  'kwwwwwwwsk......',
  'kwwwwwwsssk.....',
  'kwwwwwkkkkkk....',
  'kwwkwwsk........',
  'kwk.kwwsk.......',
  'kk..kwwsk.......',
  '.....kwsk.......',
  '.....kkkk.......',
];
const SETA: Record<string, string> = { k: '#0a0810', w: '#e9dcc0', s: '#a8946c', r: '#c9571f' };
const MAO: Record<string, string> = { k: '#0a0810', w: '#ffd36b', s: '#c9a35a', r: '#ff8a3a' };

const desenha = (cor: Record<string, string>) => {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d')!;
  LASCA.forEach((r, y) =>
    [...r].forEach((ch, x) => {
      if (ch === '.') return;
      g.fillStyle = cor[ch];
      g.fillRect(x * 2, y * 2, 2, 2);
    }),
  );
  return `url(${c.toDataURL('image/png')}) 1 1`;
};
export const poeCursor = () => {
  try {
    const st = document.documentElement.style;
    st.setProperty('--cur-seta', `${desenha(SETA)}, default`);
    st.setProperty('--cur-mao', `${desenha(MAO)}, pointer`);
  } catch {
    /* sem desenho 2D: fica o do sistema */
  }
};
