import { createStore } from './store';

// (DESIGN.md §339) a placa de vídeo está remontando os materiais (a qualidade ou as sombras mudaram): a interface diz «Preparando os gráficos…»
export const preparoStore = createStore(false);
