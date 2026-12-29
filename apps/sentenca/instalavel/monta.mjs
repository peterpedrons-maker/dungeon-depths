// MONTA O JOGO INSTALÁVEL (docs/STEAM.md §3): node instalavel/monta.mjs [--demo] [--playtest] [--so-jogo] [--plataformas win32,linux]
//   (`--demo`: só o capítulo 1, em `instalavel/fora-demo/`, com o nome e a pasta de salvos dela)
//   (`--ate N`: o playtest vai só até o capítulo N; sem dizer, 2. O resto não está no arquivo)
//   (`--playtest`: com «Relatar um problema»; o endereço do canal vem de SENTENCA_CORREIO, NUNCA de um arquivo do projeto; com `--demo`, só o capítulo 1)
//   1. `vite build --mode steam`; 2. o jogo inteiro no `jogo.dat` (cofre.cjs); 3. o verificador do pacote; 4. o Electron de cada plataforma em
//   `instalavel/fora/`. Antes, uma vez: `npm install` dentro de `instalavel/`.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { minifySync } from 'vite';

const AQUI = import.meta.dirname;
const RAIZ = path.dirname(AQUI);
const DEMO = process.argv.includes('--demo');
const PLAYTEST = process.argv.includes('--playtest');
const FORA = path.join(AQUI, PLAYTEST ? 'fora-playtest' : DEMO ? 'fora-demo' : 'fora');
// até que capítulo vai o pacote (o playtest: 2, se não se disser outro com `--ate`; o jogo inteiro nunca vai num playtest sem pedir `--ate 7`)
const ATE = DEMO ? 1 : PLAYTEST ? Number(process.argv.includes('--ate') ? process.argv[process.argv.indexOf('--ate') + 1] : 2) : 7;
if (!(ATE >= 1 && ATE <= 7)) throw new Error('--ate: de 1 a 7');
const CORREIO = PLAYTEST ? (process.env.SENTENCA_CORREIO ?? '') : '';
if (CORREIO && !/^https:\/\/(discord|discordapp)\.com\/api\/webhooks\/\d+\/[\w-]+$/.test(CORREIO)) throw new Error('SENTENCA_CORREIO não parece um webhook do Discord'); // (sem o mostrar)
if (PLAYTEST && !CORREIO) console.log('AVISO: sem SENTENCA_CORREIO, os relatos só ficam guardados no computador de quem joga');
const APP = path.join(FORA, 'app');
const NOME = PLAYTEST ? 'SentencaPlaytest' : DEMO ? 'SentencaDemo' : 'Sentenca';
const TITULO = PLAYTEST ? 'SENTENÇA Playtest' : DEMO ? 'SENTENÇA Demo' : 'SENTENÇA';
const require = createRequire(import.meta.url);
const cofre = require('./cofre.cjs');
const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d);

execFileSync('npx', ['vite', 'build', '--mode', DEMO ? 'demo' : 'steam', '--logLevel', 'error'], { cwd: RAIZ, env: { ...process.env, SENTENCA_INSTALADO: '1', SENTENCA_PLAYTEST: PLAYTEST ? '1' : '', SENTENCA_ATE: String(ATE) }, stdio: 'inherit', shell: process.platform === 'win32' });

// os quadros do caderno de conversas que este pacote não tem (os capítulos de depois)
const conversas = readFileSync(path.join(RAIZ, 'src/story/conversas.ts'), 'utf8').split(/\n(?=  \{)/);
const DEPOIS = new Set(conversas.flatMap((c) => (Number(/cap: (\d)/.exec(c)?.[1] ?? 0) > ATE ? [...c.matchAll(/\{ id: '([^']+)'/g)].map((m) => m[1]) : [])));
const quadroDeDepois = (p) => p.startsWith('conversas/') && DEPOIS.has(path.basename(p, '.png'));

// o que é só do site não vai
const SITE = /^(sw\.js|manifest\.webmanifest|og\.jpg|icons\/|audio\/CREDITS\.txt)/;
const D = path.join(RAIZ, DEMO ? 'dist-steam-demo' : 'dist-steam');
const arquivos = readdirSync(D, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile())
  .map((e) => path.join(e.parentPath, e.name))
  .map((f) => [path.relative(D, f).split(path.sep).join('/'), f])
  .filter(([p]) => !SITE.test(p) && !quadroDeDepois(p))
  .map(([p, f]) => [p, readFileSync(f)]);
if (CORREIO) arquivos.push(['correio.json', Buffer.from(JSON.stringify({ url: CORREIO }))]);

rmSync(APP, { recursive: true, force: true });
mkdirSync(APP, { recursive: true });
cofre.fecha(arquivos, path.join(FORA, 'jogo.dat'));
for (const f of ['principal.cjs', 'ponte.cjs', 'salvos.cjs', 'resolucao.cjs', 'cofre.cjs', ...(PLAYTEST ? ['correio.cjs'] : [])]) {
  const r = minifySync(f, readFileSync(path.join(AQUI, f), 'utf8'), { module: false, compress: true, mangle: { toplevel: false } });
  if (r.errors?.length) throw new Error(JSON.stringify(r.errors));
  writeFileSync(path.join(APP, f), r.code);
}
const pk = JSON.parse(readFileSync(path.join(AQUI, 'package.json'), 'utf8'));
delete pk.devDependencies;
if (DEMO) pk.loja = pk.steamAppId; // (a página do jogo completo, para a lista de desejos)
if (DEMO || PLAYTEST) Object.assign(pk, { name: NOME.toLowerCase(), productName: TITULO, pasta: NOME, steamAppId: PLAYTEST ? pk.steamPlaytestAppId : pk.steamDemoAppId, playtest: PLAYTEST });
delete pk.steamDemoAppId;
delete pk.steamPlaytestAppId;
writeFileSync(path.join(APP, 'package.json'), JSON.stringify(pk));
cpSync(path.join(RAIZ, 'public/icons/icon-512.png'), path.join(APP, 'icone.png'));
// o .ico do Windows: um PNG de 256 dentro da moldura do formato
const png = readFileSync(path.join(AQUI, 'icone256.png'));
const ico = Buffer.alloc(22);
ico.writeUInt16LE(1, 2), ico.writeUInt16LE(1, 4), ico.writeUInt16LE(1, 10), ico.writeUInt16LE(32, 12), ico.writeUInt32LE(png.length, 14), ico.writeUInt32LE(22, 18);
writeFileSync(path.join(FORA, 'icone.ico'), Buffer.concat([ico, png]));
// as licenças do que o jogo usa vão ao lado dele, à vista
const lic = [readFileSync(path.join(AQUI, 'licencas.txt'), 'utf8')];
for (const m of ['three', 'react', 'react-dom', 'scheduler', 'steamworks.js']) {
  const pasta = [RAIZ, AQUI].map((d) => path.join(d, 'node_modules', m)).find(existsSync);
  const f = pasta && readdirSync(pasta).find((n) => /^licen[sc]e/i.test(n));
  if (f) lic.push(`  ${m}\n\n${readFileSync(path.join(pasta, f), 'utf8').trim().replace(/^/gm, '    ')}\n`);
  else console.log('sem licença à mão:', m);
}
writeFileSync(path.join(FORA, 'LICENCAS.txt'), lic.join('\n').replace(/\r?\n/g, '\r\n'));
console.log(`jogo.dat: ${arquivos.length} arquivos, ${(readFileSync(path.join(FORA, 'jogo.dat')).length / 1e6).toFixed(1)} MB`);

if (!process.argv.includes('--so-jogo')) {
  const { packager } = await import('@electron/packager');
  const { flipFuses, FuseV1Options, FuseVersion } = await import('@electron/fuses');
  for (const platform of arg('--plataformas', 'win32,linux').split(',')) {
    // (da ponte com a Steam, só os arquivos desta plataforma)
    const sw = path.join(APP, 'node_modules/steamworks.js');
    rmSync(path.join(APP, 'node_modules'), { recursive: true, force: true });
    const de = path.join(AQUI, 'node_modules/steamworks.js');
    const pasta = { win32: 'win64', linux: 'linux64' }[platform];
    if (existsSync(de)) {
      mkdirSync(path.join(sw, 'dist'), { recursive: true });
      for (const f of ['index.js', 'package.json', 'LICENSE']) if (existsSync(path.join(de, f))) cpSync(path.join(de, f), path.join(sw, f));
      cpSync(path.join(de, 'dist', pasta), path.join(sw, 'dist', pasta), { recursive: true });
    }
    const [saida] = await packager({
      dir: APP,
      out: FORA,
      name: NOME,
      platform,
      arch: 'x64',
      overwrite: true,
      prune: false,
      quiet: true,
      electronVersion: require('./node_modules/electron/package.json').version,
      asar: { unpack: '**/*.{node,dll,so,lib}' },
      extraResource: [path.join(FORA, 'jogo.dat')],
      icon: path.join(FORA, 'icone.ico'),
      appCopyright: 'Cinco Riscos',
      win32metadata: { CompanyName: 'Cinco Riscos', FileDescription: TITULO, ProductName: TITULO },
    });
    const exe = path.join(saida, platform === 'win32' ? `${NOME}.exe` : NOME);
    await flipFuses(exe, {
      version: FuseVersion.V1,
      [FuseV1Options.RunAsNode]: false,
      [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
      [FuseV1Options.EnableNodeCliInspectArguments]: false,
      [FuseV1Options.OnlyLoadAppFromAsar]: true,
    });
    for (const f of readdirSync(path.join(saida, 'locales'))) if (!/^(pt-BR|en-US|es|es-419)\.pak$/.test(f)) rmSync(path.join(saida, 'locales', f));
    cpSync(path.join(FORA, 'LICENCAS.txt'), path.join(saida, 'LICENCAS.txt'));
    console.log('pronto:', path.relative(RAIZ, saida));
  }
}
execFileSync('node', [path.join(RAIZ, 'tools/verify_instalavel.mjs'), '--ja', ...(PLAYTEST ? ['--playtest'] : DEMO ? ['--demo'] : []), `--ate=${ATE}`], { stdio: 'inherit' });
