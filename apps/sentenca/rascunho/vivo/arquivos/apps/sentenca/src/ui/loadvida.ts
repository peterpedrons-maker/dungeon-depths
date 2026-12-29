import type { LifeTarget } from '../scene/dielife';
import type { LoadArt } from './loadart';

// PARA ONDE O DADO DO CANTO OLHA na tela de carregamento (DESIGN.md §80): quase sempre para o jogador; de vez em quando, para a ponta da luz que corre na frase (a barra).
// Serve às duas telas: a que o motor pinta e a que anda sozinha (ui/loadtrab.ts).
export function makeLoadVida(art: LoadArt) {
  let lookT = 1.5;
  let atBar = false;
  return {
    alvo(shown: number, dt = 1 / 60): LifeTarget {
      lookT -= dt;
      const pronto = shown >= 0.999;
      if (lookT <= 0) {
        // carregando: quase sempre de olho na luz, de vez em quando no jogador; pronto: no jogador, espiando a frase às vezes
        atBar = pronto ? !atBar && Math.random() < 0.3 : !atBar || Math.random() < 0.5;
        lookT = atBar ? (pronto ? 0.8 : 1.6 + Math.random() * 1.6) : 1.2 + Math.random() * 1.8;
      }
      if (!atBar) return { dx: 0, dy: 0, player: true };
      const dd = art.dieAt();
      // logo depois de a luz chegar num símbolo, o desenho que ele iluminou; senão, a ponta da luz (ou, tudo aceso, um desenho qualquer)
      const tg = (lookT > 0.4 || pronto ? art.focusAt() : null) ?? art.headAt();
      return { dx: (tg.x - dd.x) * 2, dy: -(tg.y - dd.y) * 2 };
    },
    // a luz chegou num símbolo: ele espia o desenho que apareceu
    chegou() {
      atBar = true;
      lookT = 1.1;
    },
  };
}
