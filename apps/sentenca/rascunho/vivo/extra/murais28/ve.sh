# ve.sh porta nome larg alt dist [lado] [n] : fotografa o mural de textura larg x alt a `dist` metros
S=/tmp/claude-0/s/744101831698/scratchpad/murais28
cat > $S/_b.txt <<J
await C.ev(()=>window.__mdd.noHud(true));
const q = await C.ev(([w,h,n]) => { const T = window.__mdd.three(); const r = []; T.scene.updateMatrixWorld(true); T.scene.traverse((o) => { const t = o.material && o.material.map; if (t && t.image && t.image.width === w && t.image.height === h && o.geometry.type === 'PlaneGeometry') { const e = o.matrixWorld.elements; r.push([e[12], e[13], e[14], e[8], e[10]]); } }); return r[n] ? [...r[n], r.length] : r.length; }, [$3,$4,${7:-0}]);
if (!Array.isArray(q)) return 'nao achei ' + q;
const [x,y,z,nx,nz] = q; const L = Math.hypot(nx,nz); const d = $5, s = ${6:-0};
const cx = x + nx/L*d + nz/L*s, cz = z + nz/L*d - nx/L*s;
await C.ev(([cx,cz,y,ya]) => window.__mdd.place(cx, cz, ya, 0, y - 1.3), [cx,cz,y,Math.atan2(cx-x, cz-z)]);
await C.step(16, 50);
const g = await C.get(); const P = Math.atan2(y - g.cam[1], Math.hypot(x-g.cam[0], z-g.cam[2]));
await C.ev(([a,b]) => window.__mdd.look(a,b), [Math.atan2(g.cam[0]-x, g.cam[2]-z), P]); await C.step(2, 50);
await C.ev(()=>{window.__mdd.three().scene.traverse(o=>{ if(/^riscoHistoria/.test(o.name)) Object.defineProperty(o,"visible",{get:()=>true,set(){}, configurable:true}); });}); await C.step(1,50); await foto("$2"); return [q, g.cam];
J
curl -s --max-time 100 --data-binary @$S/_b.txt http://127.0.0.1:$1/
