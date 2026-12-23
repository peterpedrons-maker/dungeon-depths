import { defineConfig, mergeConfig, type ConfigEnv } from "vite";
import base from "./vite.config";

// O servidor dos testes (tools/verificar.mjs --tudo, tools/verify_colisao.mjs, tools/bake_mapa.mjs...): o mesmo jogo, sem recarregar a página
// sozinho quando um arquivo muda (senão uma edição no meio de uma conferência longa a derruba).
export default defineConfig((env: ConfigEnv) => mergeConfig(typeof base === "function" ? base(env) : base, { cacheDir: "/tmp/claude-0/s/744101831698/scratchpad/som56/vitecache", server: { hmr: false, watch: null } }));
