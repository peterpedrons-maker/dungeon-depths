// GUARDAR NO APARELHO, E DIZER QUANDO NÃO DEU (ROTEIRO, «antes do lançamento»). Todo arquivo do jogo grava por aqui. Se o aparelho recusar (sem espaço, armazenamento
// bloqueado), o que faltou gravar fica na memória, é tentado de novo sozinho, e a tela avisa o jogador (ui/Menus.tsx, SaveIndicator) até dar certo. Antes a falha
// era calada, e o dado do canto dizia «Salvando o jogo» mesmo sem salvar nada.
import { aoFalharSalvo, STEAM } from '../instalado';
import { createStore } from './store';

export const falhaStore = createStore(false); // há alguma coisa do jogo que não foi guardada?
const falta = new Map<string, string>();
let noArquivo = false; // (o jogo instalado: quem diz é o computador, instalavel/salvos.cjs)
let relogio = 0;

const poe = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
    return true;
  } catch {
    return false;
  }
};
const conta = () => {
  falhaStore.set(falta.size > 0 || noArquivo);
  if (falta.size && !relogio)
    relogio = window.setTimeout(() => {
      relogio = 0;
      for (const [k, v] of [...falta]) if (poe(k, v)) falta.delete(k);
      conta();
    }, 5000);
};
export function guarda(k: string, v: string) {
  if (poe(k, v)) falta.delete(k);
  else falta.set(k, v);
  conta();
}
// (um espaço apagado ou recomeçado: o que faltava gravar dele não volta por cima)
export function esquece(k: string) {
  if (falta.delete(k)) conta();
}
if (STEAM)
  aoFalharSalvo((sim) => {
    noArquivo = sim;
    conta();
  });
