import { carrega } from '/home/user/dungeon-depths/apps/sentenca/tools/verify_escrivao_pano.mjs';
const m = await carrega('/home/user/dungeon-depths/apps/sentenca/');
for (const F of [60]) { const sc = m.makeScribeRig(); await sc.ready; sc.group.scale.setScalar(.92); const p = sc.tecido(); let a = null; const S = []; let vol = 0, d0 = null;
for (let i = 1; i <= 14 * F; i++) { const t = i / F; const P = t < 4 ? { lean: 1, rest: 1, press: .2, ledgeY: .75, write: 1, writeAt: [-.08, .86, .62], headPitch: .25 } : { lean: 0, press: .2 }; sc.group.updateMatrixWorld(true); sc.animate(1 / F, t, P);
 const X = p.pos.array; if (a && t > 4) { const s = Math.floor((t - 4) * 2); S[s] ??= [0, 0]; for (let k = 0; k < X.length; k += 3) { const v = Math.hypot(X[k] - a[k], X[k + 1] - a[k + 1], X[k + 2] - a[k + 2]) * F * 1000; S[s][0] = Math.max(S[s][0], v); if (v > 25) S[s][1]++; if (v > 150 && t > 9.3) console.log(t.toFixed(2), "v", k / 3, "casa", p.casas.findIndex((H) => [...H.v].includes(k / 3)), v.toFixed(0), [0, 1, 2].map((q) => (X[k + q] * 1000).toFixed(0)).join()); } } a = Float32Array.from(X); }
console.log(F, S.map((s) => `${s[0].toFixed(0)}/${(s[1] / (F / 2)).toFixed(0)}`).join(' ')); }
