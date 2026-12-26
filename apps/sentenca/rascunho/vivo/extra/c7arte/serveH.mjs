// um servidor só meu, sem recarregar quando os outros editam (fotografa o código da 1ª visita)
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const R = '/tmp/claude-0/s/744101831698/scratchpad/head/apps/sentenca';
const { createServer } = await import(pathToFileURL(R + '/node_modules/vite/dist/node/index.js').href);
process.chdir(R);
const s = await createServer({ root: R, cacheDir: '/tmp/claude-0/s/744101831698/scratchpad/c7arte/.viteH', server: { port: 5350, strictPort: true, host: '127.0.0.1', hmr: false, fs: { strict: false }, watch: null } });
await s.listen(); console.log('ok');
