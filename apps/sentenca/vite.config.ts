import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";

// a versão do jogo nos relatórios de erro (DESIGN.md §148): o nome do cache do service worker, que sobe a cada mudança publicada
const VERSAO = /const CACHE = '([^']+)'/.exec(readFileSync(new URL("./public/sw.js", import.meta.url), "utf8"))?.[1] ?? "?";

// a versão de cada modelo 3D (src/scene/modelo.ts): o resumo do arquivo
const PASTA = new URL("./public/models/", import.meta.url);
const MODELOS = Object.fromEntries(
  readdirSync(PASTA)
    .filter((n) => n.endsWith(".glb"))
    .map((n) => [n, createHash("sha1").update(readFileSync(new URL(n, PASTA))).digest("hex").slice(0, 8)]),
);

// A VERSÃO DEMO (DESIGN.md §224, docs/DEMO_VERCEL.md): `npm run build:demo` = `vite build --mode demo`. Só o capítulo 1 (src/demo.ts), servida
// na raiz do Vercel (`base: '/'`), na pasta `dist-demo` (o `dist` do jogo normal fica como está), sem o endereço do github.io no cartão do link:
// no Vercel, o endereço do próprio projeto (`VERCEL_PROJECT_PRODUCTION_URL`, que o Vercel dá no build: o Discord quer a imagem com o endereço
// inteiro); fora dele, a imagem relativa e sem `og:url`.
const demoHtml = (): Plugin => ({
  name: "sentenca-demo-html",
  transformIndexHtml: (html) => {
    const host = (process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "").replace(/[^a-z0-9.-]/gi, "");
    const site = host ? `https://${host}/` : "";
    return html
      .replace(/(<meta property="og:url" content=")[^"]*(")/, site ? `$1${site}$2` : "")
      .replace(/(<meta property="og:image" content=")[^"]*(og\.jpg")/, `$1${site || "/"}$2`);
  },
});

// O DICIONÁRIO SEM AS TRADUÇÕES no jogo publicado (DESIGN.md §328): o jogo desenha os símbolos e não usa o significado escrito deles; quem abrir os
// arquivos do jogo não o acha pronto ali.
const semTraducoes = (): Plugin => ({
  name: "sentenca-sem-traducoes",
  apply: "build",
  enforce: "pre",
  transform(code, id) {
    if (!id.replace(/\\/g, "/").endsWith("/src/story/lexicon.json")) return null;
    const palavras = (JSON.parse(code) as Record<string, unknown>[]).map(({ pt: _pt, en: _en, cap: _cap, lote: _lote, uso: _uso, ...w }) => w);
    return { code: JSON.stringify(palavras), map: null };
  },
});

const FORA_DA_DEMO = /\/src\/(scene\/rooms\/(c2|c3|cap\d|lab|vitrine|juiz|trailerfrase|ecoconversa|escrivaodesenho|contador|casafrase|estilosFundo)[^/]*|scene\/engine\/ir|book\/mapdemo)\.ts$/;

export default defineConfig(({ mode }) => ({
  // Servido em https://<user>.github.io/dungeon-depths/sentenca/ no GitHub Pages (a demo, na raiz do Vercel).
  base: mode === "production" ? "/dungeon-depths/sentenca/" : "/",
  server: { port: 8083 },
  plugins: mode === "demo" ? [react(), semTraducoes(), demoHtml()] : [react(), semTraducoes()],
  define: { __VERSAO__: JSON.stringify(VERSAO), __MODELOS__: JSON.stringify(MODELOS) },
  // (a demo: os ramos dos outros capítulos viram `false` e as importações deles saem do pacote; `inlineConst` leva as constantes de um arquivo
  // para o outro, para o corte valer também onde a chave é lida, e não só onde ela nasce; e os arquivos que só os outros capítulos, as salas de
  // teste e as vitrines usam são marcados «sem efeito ao carregar», para saírem inteiros quando nada deles é usado)
  ...(mode === "demo"
    ? {
        build: {
          outDir: "dist-demo",
          rolldownOptions: {
            optimization: { inlineConst: { mode: "all" as const, pass: 3 } },
            treeshake: { moduleSideEffects: (id: string) => (FORA_DA_DEMO.test(id.replace(/\\/g, "/")) ? false : undefined) },
          },
        },
      }
    : {}),
}));
