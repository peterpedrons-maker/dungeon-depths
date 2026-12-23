import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
import fs from 'node:fs';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto('http://127.0.0.1:5321/src/ui/conto/vivo.ts');
const src = fs.readFileSync('/home/user/dungeon-depths/apps/sentenca/src/ui/conto/casafeita2.ts','utf8');
const r = await p.evaluate(async () => {
  const { DE_LADO, vez } = await import('/src/ui/conto/maoviva.ts'); const P = await import('/src/ui/conto/pecasvivas.ts');
  const { gx, gy, gz, junta, giro } = P; const G = Math.PI/180;
  const inv = (m) => [0,1,2].map((i) => [0,1,2].map((j) => m[j][i]));
  const BASE=[[0.345,-0.03,0],[0.118,0.03,0.02],[-0.115,0,0.015],[-0.335,-0.1,0]], OSSO=[[0.46,0.28,0.2],[0.5,0.32,0.21],[0.46,0.3,0.21],[0.36,0.21,0.18]];
  const med = (M, S) => { const w = vez(M, [0,-0.98,0]); let mx = 0;
    const pts = []; DE_LADO.dedos.forEach(([a1,a2,a3,ab],i) => { let c = BASE[i], g = 0; [a1,a2,a3].forEach((d,k) => { g += d; const l = OSSO[i][k]; c = [c[0]+Math.sin(ab*G)*Math.cos(g*G)*l, c[1]+Math.cos(g*G)*Math.cos(ab*G)*l, c[2]+Math.sin(g*G)*l]; pts.push(c); }); });
    pts.push(...DE_LADO.pol);
    for (const q of pts) { const v = vez(M, q); mx = Math.max(mx, Math.hypot(v[0]-w[0], v[1]-w[1])); }
    return +((mx + 0.1) * S).toFixed(1); };
  const M9 = giro(17,-48);
  const a = junta(gz(-14), DE_LADO.m);
  const F = junta(junta(giro(22,-48), inv(junta(gx(90), gy(270)))), junta(junta(gx(2), junta(gy(12), gz(-42))), junta(inv(DE_LADO.d), DE_LADO.m)));
  const O = junta(junta(M9, inv(gy(90))), junta(junta(gx(-24), gy(40)), junta(inv(DE_LADO.d), DE_LADO.m)));
  return { mesa: [med(DE_LADO.m, 5.4), med(a, 5.4), 8.6*2.02], frente: [med(F, 5.6), 2*0.092*98], ombro: [med(O, 7.4), 15*2.02], aberta: { mesa: 2.05*5.4, frente: 2.05*5.6, ombro: 2.05*7.4 } };
});
console.log(JSON.stringify(r)); await b.close();
