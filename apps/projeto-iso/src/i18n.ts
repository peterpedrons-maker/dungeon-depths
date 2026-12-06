// OS TRÊS IDIOMAS (a mesma regra de Sentença): todo texto que o jogador lê vem em português, inglês e espanhol. O idioma é o do navegador,
// ou o de ?lang=pt|en|es. Os glifos dos Contáveis não mudam (são a língua do mundo).
export type Lang = 'pt' | 'en' | 'es';
export interface Tx {
  pt: string;
  en: string;
  es: string;
}
export const T = (pt: string, en: string, es: string): Tx => ({ pt, en, es });

function escolher(): Lang {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'pt' || q === 'en' || q === 'es') return q;
  for (const l of navigator.languages ?? [navigator.language]) {
    const b = l.slice(0, 2).toLowerCase();
    if (b === 'pt' || b === 'en' || b === 'es') return b;
  }
  return 'en';
}
export const lang: Lang = escolher();
export const tx = (t: Tx) => t[lang];
