// o material da s14, antes e agora: o mesmo texto?
import { createRequire } from 'node:module'; import { copyFileSync, unlinkSync, readFileSync } from 'node:fs';
const R = '/home/user/dungeon-depths/apps/sentenca/'; const rq = createRequire(R + 'package.json'); const strip = rq('node:module').stripTypeScriptTypes; const url = 'file://' + R + 'node_modules/three/build/three.module.js';
const S0 = readFileSync(R + 'src/scene/rooms/c6passocurto.ts', 'utf8'); const m = S0.match(/janela: (\{[^}]*\}),\n\s*clara: ([\d.]+)/); console.log(m[0]);
const S = { caixa: { X0: -7.3, X1: 7.3, Z0: -15.5, Z1: 0 }, teto: 8, portas: [{ parede: 'N', c: 1.7 }, { parede: 'L', c: -9.5 }], janela: new Function('return ' + m[1])(), clara: +m[2] };
const out = [];
for (const f of ['/tmp/claude-0/s/744101831698/scratchpad/c6arte/c6brancoArte.antes.ts', R + 'src/scene/rooms/c6brancoArte.ts']) {
  let js = strip(readFileSync(f, 'utf8'), { mode: 'transform' }).replace(/^import .*$/gm, (l) => (l.includes("'three'") ? `import * as THREE from '${url}';` : ''));
  js = `const fxClock = { value: 0 }, fxDim = { value: 1 }; const enfeite = (o) => o, graos = () => 0, rng = () => () => 0.5;\n` + js;
  const M = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
  const A = M.comecaBranca(S); let t = '';
  for (const k of ['pedra', 'laje', 'junta', 'janela']) { const s = { uniforms: {}, vertexShader: '#include <common>\n#include <project_vertex>', fragmentShader: '#include <common>\n#include <opaque_fragment>' }; A[k].onBeforeCompile(s); t += k + s.vertexShader + s.fragmentShader; }
  out.push(t.split('\n').map((l) => l.replace(/\/\/.*/, '').trim()).filter(Boolean));
}
const N = (a) => a.join('').replace(/(\.\d*?)0+(?=\D)/g, '$1').replace(/\s+/g, ''); console.log('iguais:', N(out[0]) === N(out[1]), N(out[0]).length, N(out[1]).length);
