// Roda todas as conferências de antes do commit com um comando só (o pedido do CLAUDE.md «antes de commitar»).
// Uso (dentro de apps/sentenca):
//   npm run verificar            os tipos (tsc) e todos os tools/verify_*.mjs que não pedem servidor (inclusive o verify_i18n)
//   npm run verificar -- --tudo  isso e mais o build, a colisão de todas as salas, a cena da gema, os relatórios de erro e a recusa (sobe um vite
//                                próprio e o fecha no fim)
//   npm run verificar -- --rapido  só os verificadores, sem o tsc
// O verify_desempenho fica de fora (é uma medição, não um passa/falha; rode à mão quando mexer no laço ou na qualidade).
// Sai com código 1 se qualquer conferência falhar e mostra a saída das que falharam.
import { readdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const TUDO = args.includes('--tudo');
const RAPIDO = args.includes('--rapido');
const SERVIDOR = new Set(['verify_colisao.mjs', 'verify_gema.mjs', 'verify_fio_jogo.mjs', 'verify_conquistas_jogo.mjs', 'verify_desempenho.mjs', 'verify_relatorios.mjs', 'verify_recusa.mjs', 'verify_automira.mjs', 'verify_metades.mjs', 'verify_carga.mjs', 'verify_entao_jogo.mjs', 'verify_c5_jogo.mjs', 'verify_nao_jogo.mjs', 'verify_c6_jogo.mjs', 'verify_c6_maos.mjs', 'verify_c6_escadas.mjs', 'verify_c6_giz.mjs', 'verify_c5_salvo.mjs', 'verify_c5_gema4_jogo.mjs', 'verify_c6_gema4_jogo.mjs', 'verify_c6_portoes_jogo.mjs', 'verify_c7_jogo.mjs', 'verify_c7_anda.mjs']);
const PORTA = 5317;

const falhas = [];
async function roda(nome, cmd, cmdArgs) {
  const t0 = Date.now();
  let saida = '';
  const codigo = await new Promise((fim) => {
    const p = spawn(cmd, cmdArgs, { cwd: ROOT });
    p.stdout.on('data', (d) => (saida += d));
    p.stderr.on('data', (d) => (saida += d));
    p.on('error', (e) => ((saida += e.message), fim(1)));
    p.on('close', (c) => fim(c ?? 1));
  });
  const ok = codigo === 0;
  const s = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`${ok ? 'ok   ' : 'FALHOU'} ${nome} (${s} s)`);
  if (!ok) falhas.push({ nome, saida: saida.trim().split('\n').slice(-30).join('\n') });
  return ok;
}
// (os que não pedem servidor não dependem uns dos outros: correm alguns ao mesmo tempo, deixando um processador livre; --fila volta a um por vez)
const JUNTOS = args.includes('--fila') ? 1 : Math.max(1, Math.min(4, availableParallelism() - 1));
async function todos(lista) {
  const fila = [...lista];
  await Promise.all(Array.from({ length: JUNTOS }, async () => {
    for (let t = fila.shift(); t; t = fila.shift()) await roda(...t);
  }));
}

if (!RAPIDO) await roda('tsc', 'npx', ['tsc', '--noEmit', '-p', '.']);
if (TUDO) await roda('build', 'npm', ['run', 'build']);

const verificadores = readdirSync(join(ROOT, 'tools')).filter((f) => /^verify_.*\.mjs$/.test(f) && !SERVIDOR.has(f)).sort();
await todos(verificadores.map((f) => [f, 'node', [join('tools', f)]]));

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
    await roda('verify_colisao.mjs', 'node', ['tools/verify_colisao.mjs', '--url', url]);
    await roda('verify_gema.mjs', 'node', ['tools/verify_gema.mjs', '--url', url]);
    await roda('verify_conquistas_jogo.mjs', 'node', ['tools/verify_conquistas_jogo.mjs', '--url', url]);
    await roda('verify_relatorios.mjs', 'node', ['tools/verify_relatorios.mjs', '--url', url]);
    await roda('verify_recusa.mjs', 'node', ['tools/verify_recusa.mjs', '--url', url]); // (a lei L3: a recusa da Casa em toda sala de puzzle; DESIGN.md §159)
    await roda('verify_automira.mjs', 'node', ['tools/verify_automira.mjs', '--url', url]); // (?painel=1: a auto-mira e as lousas-painel; DESIGN.md §184)
    await roda('verify_metades.mjs', 'node', ['tools/verify_metades.mjs', '--url', url]);
    await roda('verify_carga.mjs', 'node', ['tools/verify_carga.mjs', '--url', url]); // (o mundo montado aos poucos é o mesmo de uma vez; DESIGN.md §317)
    await roda('verify_entao_jogo.mjs', 'node', ['tools/verify_entao_jogo.mjs', '--url', url]); // (o Deslizar no jogo, na sala de teste)
    await roda('verify_c5_jogo.mjs', 'node', ['tools/verify_c5_jogo.mjs', '--url', url]); // (as salas do capítulo 5 resolvidas com o motor de verdade)
    await roda('verify_nao_jogo.mjs', 'node', ['tools/verify_nao_jogo.mjs', '--url', url]); // (o Atravessar no jogo, na sala de teste)
    await roda('verify_c6_jogo.mjs', 'node', ['tools/verify_c6_jogo.mjs', '--url', url]); // (o portão do abismo e as salas do capítulo 6)
    await roda('verify_c6_maos.mjs', 'node', ['tools/verify_c6_maos.mjs', '--url', url]); // (o toque e o controle nas salas do capítulo 6)
    await roda('verify_fio_jogo.mjs', 'node', ['tools/verify_fio_jogo.mjs', url]); // (as três lousas da sala 4 e a grade, §322)
    await roda('verify_c6_escadas.mjs', 'node', ['tools/verify_c6_escadas.mjs', '--url', url]); // (as escadas da s11, da boca do abismo e da s15, andadas a três ritmos de imagem)
    await roda('verify_c6_giz.mjs', 'node', ['tools/verify_c6_giz.mjs', '--url', url]); // (o giz com ela, no mouse, no toque e no controle)
    await roda('verify_c5_gema4_jogo.mjs', 'node', ['tools/verify_c5_gema4_jogo.mjs', '--url', url]); // (a gema 4, e a sala do cap. 1 igual com e sem a chave)
    await roda('verify_c6_gema4_jogo.mjs', 'node', ['tools/verify_c6_gema4_jogo.mjs', '--url', url]); // (a gema 4 do cap. 6, a s10 do cap. 2 igual sem o NÃO, e a volta a pé)
    await roda('verify_c6_portoes_jogo.mjs', 'node', ['tools/verify_c6_portoes_jogo.mjs', '--url', url]); // (os dois portões de FECHAR do cap. 3, com o NÃO, e a escada entre eles, a pé)
    await roda('verify_c7_anda.mjs', 'node', ['tools/verify_c7_anda.mjs', '--url', url]); // (a pé, da descida ao pé da parede, e de volta)
    await roda('verify_c7_jogo.mjs', 'node', ['tools/verify_c7_jogo.mjs', '--url', url]); // (a parede lisa: as quatro respostas, a PERGUNTA e o desbotar, escritos de verdade)
    await roda('verify_c5_salvo.mjs', 'node', ['tools/verify_c5_salvo.mjs', '--url', url]); // (o jogo salvo e recarregado nas s15 e s16)
    // (as duas metades do mundo: a troca nos dois sentidos; DESIGN.md §234)
  }
  try { process.kill(-vite.pid); } catch { /* já saiu */ }
}

if (falhas.length) {
  console.log(`\n${falhas.length} conferência(s) falharam:`);
  for (const f of falhas) console.log(`\n--- ${f.nome}\n${f.saida}`);
  process.exit(1);
}
console.log('\ntudo certo');
