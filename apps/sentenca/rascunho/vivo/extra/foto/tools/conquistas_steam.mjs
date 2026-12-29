// AS CONQUISTAS PRONTAS PARA A STEAM: `node tools/conquistas_steam.mjs <pasta>` faz, a partir de docs/CONQUISTAS.md e loja/conquistas/, o que se arrasta para a aba «Bulk Import/Export» das
// conquistas no Steamworks: as duas planilhas (as definições e os textos) e os 78 ícones com o nome que a Steam espera. O formato: partner.steamgames.com/doc/features/achievements/ach_guide
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const RAIZ = path.resolve(import.meta.dirname, '..');
const pasta = process.argv[2];
if (!pasta) throw new Error('falta a pasta de saída');
mkdirSync(pasta, { recursive: true });
const linhas = [...readFileSync(path.join(RAIZ, 'docs/CONQUISTAS.md'), 'utf8').matchAll(/^\| (S\d\d) \| (à vista|oculta) \| \*\*(.+?)\*\*: (.+?) \| \*\*(.+?)\*\*: (.+?) \| \*\*(.+?)\*\*: (.+?) \| .+ \|$/gm)].map(
  ([, id, v, ptN, ptD, enN, enD, esN, esD]) => ({ id, oculta: v === 'oculta', nome: [enN, ptN, esN, esN], texto: [enD, ptD, esD, esD] })
);
if (linhas.length !== 39 || new Set(linhas.map((l) => l.id)).size !== 39) throw new Error(`${linhas.length} conquistas lidas, e são 39`);
const c = (t) => (/[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t);
const grava = (nome, tab) => writeFileSync(path.join(pasta, nome), tab.map((l) => l.map(c).join(',')).join('\r\n') + '\r\n');
grava('sentenca-achievements-definitions.csv', [
  ['api_name', 'setid', 'permission', 'spoiler', 'archived', 'progress_stat_name', 'progress_stat_min', 'progress_stat_max'],
  ...linhas.map((l) => [l.id, '', 'Client', String(l.oculta), 'false', '', '', '']),
]);
// (o espanhol é um só no jogo: vale para a Espanha e para a América Latina)
grava('sentenca-achievements-localization.csv', [['api_name', 'field', 'english', 'brazilian', 'spanish', 'latam'], ...linhas.flatMap((l) => [[l.id, 'name', ...l.nome], [l.id, 'description', ...l.texto]])]);
for (const { id } of linhas)
  for (const [de, para] of [['', 'ACHIEVED'], ['_apagada', 'UNACHIEVED']]) {
    const f = path.join(RAIZ, 'loja/conquistas', `${id}${de}.png`);
    const b = readFileSync(f);
    if (b.readUInt32BE(16) !== 256 || b.readUInt32BE(20) !== 256) throw new Error(`${f} não tem 256×256`);
    copyFileSync(f, path.join(pasta, `${id}_${para}.png`));
  }
console.log(`${linhas.length} conquistas (${linhas.filter((l) => l.oculta).length} ocultas), 2 planilhas e ${linhas.length * 2} ícones em ${pasta}`);
