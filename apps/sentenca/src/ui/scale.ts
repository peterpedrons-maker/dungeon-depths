import { createStore, useStore } from '../story/store';
import { configStore } from '../story/config';

// Escala da interface: no celular (tela baixa, na horizontal) fica 1; em telas maiores (PC) os glifos, balões e caixas crescem junto,
// para não ficarem minúsculos. Também vira a variável CSS --ui (multiplicador de tamanhos em px).
const calc = () => Math.max(0.8, Math.min(2.6, Math.min(window.innerHeight / 470, window.innerWidth / 900) * (configStore.get().uiSize / 100))); // (o tamanho da interface vem da aba Acessibilidade)
export const uiScaleStore = createStore(1);
// o PIXEL DO KIT DOS MENUS (DESIGN.md §155): o mesmo pixel da letra dos menus (--fm / 10), para a pedra, as teclas e as folhas terem o mesmo
// grão do texto escrito nelas (no celular deitado, ~200 linhas, como o jogo)
export const kitPx = (f = uiScaleStore.get()) => Math.max(2, Math.round(1.4 * f));
const apply = () => {
  const f = Math.round(calc() * 100) / 100;
  uiScaleStore.set(f);
  document.documentElement.style.setProperty('--ui', String(f));
  // tamanhos da fonte de pixels (múltiplos de 10px: cada pixel da letra vira 1, 2, 3 ou 4 pixels da tela, sem borrar)
  const st = document.documentElement.style;
  st.setProperty('--fs', `${10 * Math.max(1, Math.round(f))}px`);
  st.setProperty('--px', `${Math.max(1, Math.round(f))}px`); // 1 pixel das molduras de pedra (frames.css) na tela
  const c = configStore.get();
  document.documentElement.dataset.contrast = c.highContrast ? '1' : '0';
  document.documentElement.dataset.cross = c.crosshair ? '1' : '0';
  // (DESIGN.md §221) «Reduzir o movimento» e «Reduzir clarões» valem para TODA a interface (ui/hud.css): as peças só aparecem, sem deslizar,
  // e nada pisca nem respira
  document.documentElement.dataset.still = c.reduceMotion ? '1' : '0';
  document.documentElement.dataset.calm = c.reduceFlash ? '1' : '0';
  st.setProperty('--fm', `${10 * kitPx(f)}px`);
  st.setProperty('--kp', `${kitPx(f)}px`);
  st.setProperty('--kh', `${Math.ceil(kitPx(f) / 2)}px`); // meio pixel do kit, sempre inteiro (as faces do dado nas folhas de salvamento)
  st.setProperty('--fl', `${10 * Math.max(2, Math.round(1.8 * f))}px`);
};
if (typeof window !== 'undefined') {
  apply();
  window.addEventListener('resize', apply);
  configStore.subscribe(apply);
}
export const useUiScale = () => useStore(uiScaleStore);
