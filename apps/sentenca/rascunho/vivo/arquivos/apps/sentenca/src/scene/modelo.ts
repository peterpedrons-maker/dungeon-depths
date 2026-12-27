// o endereço de um modelo de `public/models/`, com a versão DELE (o resumo do arquivo, posto na compilação: vite.config.ts): o service worker guarda-o de uma
// publicação para a outra enquanto não mudar (DESIGN.md §317)
declare const __MODELOS__: Record<string, string> | undefined;
const V: Record<string, string> = typeof __MODELOS__ === 'undefined' ? {} : __MODELOS__;
export const modelo = (base: string, nome: string) => `${base}models/${nome}${V[nome] ? `?v=${V[nome]}` : ''}`;
