import { mergeConfig } from "/home/user/dungeon-depths/apps/sentenca/node_modules/vite/dist/node/index.js";
import base from "/home/user/dungeon-depths/apps/sentenca/vite.config.ts";
export default (env) => mergeConfig(typeof base === "function" ? base(env) : base, { cacheDir: "/tmp/claude-0/s/744101831698/scratchpad/finais/.vite1", server: { hmr: false } });
