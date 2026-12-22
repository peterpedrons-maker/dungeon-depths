// Roda todas as conferências de antes do commit com um comando só (o pedido do CLAUDE.md «antes de commitar»).
// Uso (dentro de apps/sentenca):
//   npm run verificar            os tipos (tsc) e todos os tools/verify_*.mjs que não pedem servidor (inclusive o verify_i18n)
//   npm run verificar -- --tudo  isso e mais o build, a colisão de todas as salas, a cena da gema, os relatórios de erro e a recusa (sobe um vite
//                                próprio e o fecha no fim)
//   npm run verificar -- --rapido  só os verificadores, sem o tsc
// O verify_desempenho fica de fora (é uma medição, não um passa/falha; rode à mão quando mexer no laço ou na qualidade).
// Sai com código 1 se qualquer conferência falhar e mostra a saída das que falharam.
import { readdirSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const TUDO = args.includes('--tudo');
const RAPIDO = args.includes('--rapido');
const SERVIDOR = new Set(['verify_colisao.mjs', 'verify_gema.mjs', 'verify_desempenho.mjs', 'verify_relatorios.mjs', 'verify_recusa.mjs', 'verify_automira.mjs', 'verify_metades.mjs']);
const PORTA = 5317;

const falhas = [];
function roda(nome, cmd, cmdArgs) {
  const t0 = Date.now();
  const r = spawnSync(cmd, cmdArgs, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const ok = r.status === 0;
  const s = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`${ok ? 'ok   ' : 'FALHOU'} ${nome} (${s} s)`);
  if (!ok) falhas.push({ nome, saida: `${r.stdout ?? ''}${r.stderr ?? ''}`.trim().split('\n').slice(-30).join('\n') });
  return ok;
}

if (!RAPIDO) roda('tsc', 'npx', ['tsc', '--noEmit', '-p', '.']);
if (TUDO) roda('build', 'npm', ['run', 'build']);

const verificadores = readdirSync(join(ROOT, 'tools')).filter((f) => /^verify_.*\.mjs$/.test(f) && !SERVIDOR.has(f)).sort();
for (const f of verificadores) roda(f, 'node', [join('tools', f)]);

if (TUDO) {
  const vite = spawn('npx', ['vite', '--config', 'vite.nohmr.config.ts', '--host', '127.0.0.1', '--port', String(PORTA), '--strictPort'], {
    cwd: ROOT, stdio: 'ignore', detached: true, // (a saída não é lida: com 'pipe' o cano enchia com os avisos do navegador e o vite parava no meio)
  });
  const url = `http://127.0.0.1:${PORTA}/`;
  let pronto = false;
  for (let i = 0; i < 60 && !pronto; i++) {
    await new Promise((r) => setTimeout(r, 500));
    try { pronto = (await fetch(url)).ok; } catch { /* ainda subindo */ }
  }
  if (!pronto) falhas.push({ nome: 'servidor vite', saida: `não subiu na porta ${PORTA}` });
  else {
    roda('verify_colisao.mjs', 'node', ['tools/verify_colisao.mjs', '--url', url]);
    roda('verify_gema.mjs', 'node', ['tools/verify_gema.mjs', '--url', url]);
    roda('verify_relatorios.mjs', 'node', ['tools/verify_relatorios.mjs', '--url', url]);
    roda('verify_recusa.mjs', 'node', ['tools/verify_recusa.mjs', '--url', url]); // (a lei L3: a recusa da Casa em toda sala de puzzle; DESIGN.md §159)
    roda('verify_automira.mjs', 'node', ['tools/verify_automira.mjs', '--url', url]); // (?painel=1: a auto-mira e as lousas-painel; DESIGN.md §184)
    roda('verify_metades.mjs', 'node', ['tools/verify_metades.mjs', '--url', url]); // (as duas metades do mundo: a troca nos dois sentidos; DESIGN.md §234)
  }
  try { process.kill(-vite.pid); } catch { /* já saiu */ }
}

if (falhas.length) {
  console.log(`\n${falhas.length} conferência(s) falharam:`);
  for (const f of falhas) console.log(`\n--- ${f.nome}\n${f.saida}`);
  process.exit(1);
}
console.log('\ntudo certo');
