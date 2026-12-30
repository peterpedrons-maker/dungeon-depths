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

// O JOGO INSTALADO (docs/STEAM.md §3): `vite build --mode steam` → `dist-steam`, que o `instalavel/monta.mjs` fecha num arquivo só. Nenhuma chave da
// URL (`?ir=`, `?vitrine=`, `?fim=`...): cada leitura dela vira «não veio», e as salas de teste que só elas abriam saem do pacote.
const semChaves = (): Plugin => ({
  name: "sentenca-sem-chaves",
  apply: "build",
  enforce: "pre",
  transform(code, id) {
    if (!/\/src\/.*\.tsx?$/.test(id.replace(/\\/g, "/")) || !code.includes("location.search")) return null;
    const novo = code
      .replace(/new URLSearchParams\(location\.search\)\.has\('[^']*'\)/g, "false")
      .replace(/new URLSearchParams\(location\.search\)\.get\('[^']*'\)/g, "(null as string | null)")
      .replace(/\b(window\.)?location\.search\b/g, "''");
    return { code: novo, map: null };
  },
});
// as anotações de trabalho (as chaves `_` dos .json e os comentários dentro dos shaders) não vão
const semNotas = (): Plugin => ({
  name: "sentenca-sem-notas",
  apply: "build",
  enforce: "pre",
  transform(code, id) {
    const f = id.replace(/\\/g, "/");
    if (/\/src\/.*\.json$/.test(f)) return { code: JSON.stringify(JSON.parse(code, (k, v) => (k.startsWith("_") ? undefined : v))), map: null };
    return null;
  },
  // (os pedaços de texto entre crases que são GLSL, achados pela árvore do código e não por adivinhação)
  renderChunk(code) {
    const acha: [number, number][] = [];
    const anda = (n: unknown) => {
      if (Array.isArray(n)) return n.forEach(anda);
      if (!n || typeof n !== "object") return;
      const o = n as Record<string, unknown> & { type?: string; start: number; end: number };
      if (o.type === "TemplateElement") acha.push([o.start, o.end]);
      else for (const k in o) if (k !== "parent") anda(o[k]);
    };
    anda(this.parse(code));
    let novo = code;
    for (const [a, b] of acha.sort((x, y) => y[0] - x[0])) {
      const t = code.slice(a, b);
      if (!t.includes("//") || !/[;{}]/.test(t) || !/\b(gl_\w+|vec[234]|diffuseColor|uniform|varying|float)\b/.test(t)) continue;
      novo = novo.slice(0, a) + t.replace(/(^|[^:])\/\/[^\n`]*(?=\n)/g, "$1") + novo.slice(b);
    }
    return novo === code ? null : { code: novo, map: null };
  },
});
const steamHtml = (): Plugin => ({
  name: "sentenca-steam-html",
  transformIndexHtml: {
    order: "pre",
    handler: (html) =>
      html
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/\s*<(meta|link)\b(?![^>]*(charset|name="viewport"))[^>]*>/g, "")
        .replace(/<title>[^<]*<\/title>/, "<title>SENTENÇA</title>"),
  },
});
const FORA_DO_INSTALADO = /\/src\/(scene\/rooms\/(lab|vitrine|juiz|trailerfrase|ecoconversa|escrivaodesenho|contador|casafrase|estilosFundo)[^/]*|scene\/engine\/ir|book\/mapdemo)\.ts$/;

const FORA_DA_DEMO = /\/src\/(scene\/rooms\/(c2|c3|cap\d|lab|vitrine|juiz|trailerfrase|ecoconversa|escrivaodesenho|contador|casafrase|estilosFundo)[^/]*|scene\/engine\/ir|book\/mapdemo)\.ts$/;

// O INSTALÁVEL (instalavel/monta.mjs): o jogo inteiro (`--mode steam`) ou a demo (`--mode demo` com SENTENCA_INSTALADO=1)
const instalado = (mode: string) => mode === "steam" || (mode === "demo" && !!process.env.SENTENCA_INSTALADO);
// ATÉ QUE CAPÍTULO vai o pacote (o playtest: `monta.mjs --playtest --ate 3`; DESIGN.md §337): o que é dos capítulos de depois sai dele
// (a demo é o caso 1). As salas saem por `CAPn` (scene/plan.ts); os finais, os filmes e as conversas, por `__ATE__`; e o `semDepois` tira os nomes.
const DEMO_ = process.argv.includes("demo");
const ATE = DEMO_ ? 1 : Math.min(7, Math.max(1, Number(process.env.SENTENCA_ATE) || 7));
const DEPOIS = ATE < 7 ? new RegExp(`/src/(scene/rooms|story)/(${[2, 3, 4, 5, 6, 7].filter((n) => n > ATE).map((n) => `c${n}`).join("|")})[^/]*\\.ts$`) : null;
// O QUE SOBRA EM DADOS dos capítulos de depois: as plantas, o mapa, os nomes de sala, os títulos dos autos, as perguntas e as pegadas; e, em todo pacote
// instalado, as notas de onde está cada gema (`where`, que o jogo nunca lê)
const semDepois = (instala: boolean): Plugin => {
  const nomes = new Set<string>();
  for (const n of [2, 3, 4, 5, 6, 7]) if (n > ATE) for (const s of JSON.parse(readFileSync(new URL(`./src/scene/planta_cap${n}.json`, import.meta.url), "utf8")).salas) nomes.add(s.n);
  const linha = (l: string) => {
    const m = /^\s*(?:(['"])(.+?)\1|([\p{L}\d]+)):/u.exec(l);
    return (m && nomes.has(m[2] ?? m[3])) || (/^\s*\{ id: 'q\d+'/.test(l) && nomes.has(/room: '([^']+)'/.exec(l)?.[1] ?? ""));
  };
  return {
    name: "sem-depois",
    enforce: "pre",
    transform(code, id) {
      const f = id.replace(/\\/g, "/").split("?")[0];
      if (instala && f.endsWith("/src/story/gems.ts")) return { code: code.replace(/where: '(?:[^'\\]|\\.)*'/g, "where: ''"), map: null };
      if (!nomes.size) return;
      const p = /\/src\/scene\/planta_cap(\d)\.json$/.exec(f);
      if (p && +p[1] > ATE) return { code: JSON.stringify({ salas: +p[1] === 7 ? [{ n: "" }, { n: "" }, { n: "" }] : [] }), map: null };
      if (f.endsWith("/src/scene/mapa_metades.json")) {
        const d = JSON.parse(code) as { salas: { k: string; n: string }[]; paths: { a: string; b: string }[] }[];
        const fora = new Set(d.flatMap((m) => m.salas.filter((s) => nomes.has(s.n)).map((s) => s.k)));
        return { code: JSON.stringify(d.map((m) => ({ ...m, salas: m.salas.filter((s) => !fora.has(s.k)), paths: m.paths.filter((c) => !fora.has(c.a) && !fora.has(c.b)) }))), map: null };
      }
      if (f.endsWith("/src/scene/pe.json")) return { code: JSON.stringify(Object.fromEntries(Object.entries(JSON.parse(code)).filter(([k]) => !nomes.has(k)))), map: null };
      if (/\/src\/(story\/(roomnames|autos|quiz)|scene\/velas)\.ts$/.test(f)) return { code: code.split("\n").filter((l) => !linha(l)).join("\n"), map: null };
    },
    // as chaves que o código de antes ainda compara (nunca se mostram): o mesmo nome troca-se em toda parte por um que não diz nada
    renderChunk(code) {
      let r = code;
      [...nomes].forEach((n, i) => n.includes(" ") && (r = r.replace(new RegExp(`(?<![\\p{L}])${n}(?![\\p{L}])`, "gu"), `x${i}`)));
      return r === code ? null : { code: r, map: null };
    },
  };
};
export default defineConfig(({ mode }) => ({
  // Servido em https://<user>.github.io/dungeon-depths/sentenca/ no GitHub Pages (a demo, na raiz do Vercel).
  base: mode === "production" ? "/dungeon-depths/sentenca/" : "/",
  server: { port: 8083 },
  plugins: instalado(mode) ? [semDepois(true), semNotas(), semChaves(), react(), semTraducoes(), steamHtml()] : mode === "demo" ? [semDepois(false), react(), semTraducoes(), demoHtml()] : [react(), semTraducoes()],
  // (o desenho do carregamento corre à parte, num «worker», DESIGN.md §341: é outro pacote, e passa pelos mesmos cortes)
  worker: {
    plugins: () => (instalado(mode) ? [semDepois(true), semNotas(), semChaves(), semTraducoes()] : mode === "demo" ? [semDepois(false), semTraducoes()] : [semTraducoes()]),
    ...(mode === "production"
      ? {}
      : {
          rolldownOptions: {
            optimization: { inlineConst: { mode: "all" as const, pass: 3 } },
            treeshake: { moduleSideEffects: (id: string) => ((mode === "demo" ? FORA_DA_DEMO : FORA_DO_INSTALADO).test(id.replace(/\\/g, "/")) || DEPOIS?.test(id.replace(/\\/g, "/")) ? false : undefined) },
          },
        }),
  },
  define: { __VERSAO__: JSON.stringify(VERSAO), __MODELOS__: JSON.stringify(MODELOS), __INSTALADO__: JSON.stringify(instalado(mode)), __PLAYTEST__: JSON.stringify(!!process.env.SENTENCA_PLAYTEST && mode !== "production"), __ATE__: String(ATE) },
  // (a demo: os ramos dos outros capítulos viram `false` e as importações deles saem do pacote; `inlineConst` leva as constantes de um arquivo
  // para o outro, para o corte valer também onde a chave é lida, e não só onde ela nasce; e os arquivos que só os outros capítulos, as salas de
  // teste e as vitrines usam são marcados «sem efeito ao carregar», para saírem inteiros quando nada deles é usado)
  ...(mode === "demo"
    ? {
        build: {
          outDir: instalado(mode) ? "dist-steam-demo" : "dist-demo",
          rolldownOptions: {
            optimization: { inlineConst: { mode: "all" as const, pass: 3 } },
            treeshake: { moduleSideEffects: (id: string) => (FORA_DA_DEMO.test(id.replace(/\\/g, "/")) ? false : undefined) },
          },
        },
      }
    : mode === "steam"
      ? {
          build: {
            outDir: "dist-steam",
            rolldownOptions: {
              optimization: { inlineConst: { mode: "all" as const, pass: 3 } },
              treeshake: { moduleSideEffects: (id: string) => (FORA_DO_INSTALADO.test(id.replace(/\\/g, "/")) || DEPOIS?.test(id.replace(/\\/g, "/")) ? false : undefined) },
            },
          },
        }
      : {}),
}));
