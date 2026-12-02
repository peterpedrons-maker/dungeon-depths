import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";

// a versão do jogo nos relatórios de erro (DESIGN.md §148): o nome do cache do service worker, que sobe a cada mudança publicada
const VERSAO = /const CACHE = '([^']+)'/.exec(readFileSync(new URL("./public/sw.js", import.meta.url), "utf8"))?.[1] ?? "?";

export default defineConfig(({ mode }) => ({
  // Servido em https://<user>.github.io/dungeon-depths/sentenca/ no GitHub Pages.
  base: mode === "production" ? "/dungeon-depths/sentenca/" : "/",
  server: { port: 8083 },
  plugins: [react()],
  define: { __VERSAO__: JSON.stringify(VERSAO) },
}));
