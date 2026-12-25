import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url));
const s = await createServer({ root, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true }, appType: 'custom' });
try { await s.ssrLoadModule('/rascunho/s11/' + process.argv[2]); } finally { await s.close(); }
