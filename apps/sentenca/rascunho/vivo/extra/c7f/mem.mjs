// mede a memória de cada processo do navegador a cada passo do rato preso
import { readFileSync, writeFileSync } from 'node:fs';
let t = readFileSync('tools/verify_c7_jogo.mjs', 'utf8');
t = t.replace("const so = opt('--so');", "globalThis.__pid = null;\nconst so = opt('--so');");
writeFileSync('/dev/null', t);
