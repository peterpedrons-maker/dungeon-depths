// O servidor das conferências que precisam do jogo no ar (tools/verificar.mjs --tudo, verify_colisao, verify_gema): a mesma configuração do
// vite.config.ts, sem o recarregamento automático (HMR), para um arquivo salvo no meio da conferência não reiniciar a página.
import { defineConfig, mergeConfig, type UserConfig } from 'vite';
import base from './vite.config';

export default defineConfig((env) => {
  const cfg = (typeof base === 'function' ? base(env) : base) as UserConfig;
  return mergeConfig(cfg, { server: { hmr: false } });
});
