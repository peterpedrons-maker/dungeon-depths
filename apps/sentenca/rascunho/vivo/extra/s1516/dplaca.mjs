import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
import { readFileSync } from 'node:fs';
const src = readFileSync('/home/user/dungeon-depths/apps/sentenca/tools/verify_c5_salvo.mjs','utf8');
// roda o caso com diagnóstico
let s = src.replace("ok(await ate(() => window.__c5cinco().placas[0] !== '_', null, 12000), 'uma placa escrita');", "for (let k=0;k<8;k++){ await page.waitForTimeout(1500); console.log(JSON.stringify(await page.evaluate(()=>{const q=window.__mdd.quiz().why;const c=window.__c5cinco();return {st:q.dieState,q,die:window.__mdd.state().die,f:c.fase,p:c.placas,feet:window.__mdd.state().feet,prompt:window.__mdd.inv().prompt}})).slice(0,700)); }");
import { writeFileSync } from 'node:fs'; writeFileSync(process.argv[2], s);
