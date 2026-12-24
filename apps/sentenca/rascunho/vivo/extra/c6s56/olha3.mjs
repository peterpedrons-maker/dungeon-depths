import fs from 'node:fs';
let s = fs.readFileSync(new URL('./olha2.mjs', import.meta.url), 'utf8');
s = s.replace("await p.waitForTimeout(2500);", "if (busca.includes('corrente')) { await p.evaluate(i => window.__mdd.skipRoom(i), i); await p.evaluate(i => window.__mdd.goto(i), i); }\nawait p.waitForTimeout(4500);");
fs.writeFileSync(new URL('./olha4.mjs', import.meta.url), s);
