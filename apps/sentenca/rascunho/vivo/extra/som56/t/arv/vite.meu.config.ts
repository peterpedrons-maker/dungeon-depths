import { defineConfig, mergeConfig, type ConfigEnv } from "vite";
import base from "./vite.config.ts";
export default defineConfig((env: ConfigEnv) => mergeConfig(typeof base === "function" ? base(env) : base, { cacheDir: "/tmp/claude-0/s/744101831698/scratchpad/som56/t/vitecache", server: { hmr: false, watch: null, fs: { strict: false } } }));
