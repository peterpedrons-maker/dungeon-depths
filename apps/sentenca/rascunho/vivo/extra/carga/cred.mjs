// fotos dos créditos: node cred.mjs <porta> <id> <w> <h> <segundos,...> <saida>
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const [porta, ids, w, h, ss, out] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
for (const id of ids.split(',')) {
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  p.on('pageerror', (e) => console.log('ERRO', e.message));
  // só a tela dos créditos, sem o jogo: um html vazio do servidor, com o módulo React montado à mão
  await p.route('**/creditos-teste.html', (r) => r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="pt"><body style="margin:0;background:#000"><div id="root" class="app" style="position:fixed;inset:0"></div><script type="module">
    import RefreshRuntime from '/@react-refresh'; RefreshRuntime.injectIntoGlobalHook(window); window.$RefreshReg$=()=>{}; window.$RefreshSig$=()=>(t)=>t; window.__vite_plugin_react_preamble_installed__=true;
    const M = await import('/src/teste-creditos.tsx'); M.monta('${id}');</script></body></html>` }));
  await p.route('**/src/teste-creditos.tsx*', (r) => r.fulfill({ contentType: 'application/javascript', body: '' }));
  await p.goto(`http://127.0.0.1:${porta}/creditos-teste.html`);
}
await b.close();
