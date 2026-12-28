// OS ERROS FICAM NO APARELHO (DESIGN.md §330): o jogo não manda nada pela internet. O que falha vai para o console, e o último erro do laço fica
// guardado no aparelho (`mdd-erro`, engine/frame.ts), para o jogador poder contar.
export const aviso = (onde: string, e?: unknown) => console.warn(`[sentença] ${onde}`, e ?? ''); // i18n-ok

// o que os serviços de antes (contagem de visitas, jogadores, relatórios de erro) deixaram guardado no aparelho: apagado uma vez
export const limpaAntigos = () => {
  try {
    for (const k of Object.keys(localStorage)) if (/^(demo:)?mdd-(jogador|stats|relatorios)/.test(k)) localStorage.removeItem(k);
  } catch {
    /* sem armazenamento */
  }
};
