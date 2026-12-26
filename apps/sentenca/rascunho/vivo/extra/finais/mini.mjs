// vista rápida do campo sem o jogo: node mini.mjs saida [w h] ; vistas fixas
import { createRequire } from 'node:module';
import fs from 'node:fs';
const req = createRequire('/home/user/dungeon-depths/apps/sentenca/');
const { chromium } = req('playwright');
const [saida, W = 640, H = 280, so = ''] = process.argv.slice(2);
const V = [['boca0', [0.4, 1.4, -2.4], [0.4, 1.7, -8], 54, 1.5], ['boca1', [0.55, 1.65, -3.5], [0.55, 1.85, -7.5], 54, 2.4], ['boca2', [0.75, 1.7, -3.9], [1.43, 0.4, 0], 54, 5.8], ['cad0', [0.05, 1.45, 2.0], [-0.3, 1.2, -3], 42, 9.8], ['cad1', [0.1, 1.55, 2.2], [-0.7, 1.75, -8], 52, 14]].filter((v) => !so || so.includes(v[0]));
const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const pg = await br.newPage({ viewport: { width: 800, height: 600 } });
  pg.on('pageerror', (e) => console.log('ERRO', e.message)); pg.on('console', (m) => m.type() !== 'debug' && console.log(m.text().slice(0, 300)));
  await pg.route('**/__mini.html', (r) => r.fulfill({ contentType: 'text/html', body: '<body></body>' }));
  await pg.goto('http://127.0.0.1:5346/__mini.html');
  const out = await pg.evaluate(async ({ V, W, H }) => {
    const txt = await (await fetch('/src/scene/finais/campo.ts')).text();
    const THREE = await import(/from "([^"]*three[^"]*)"/.exec(txt)[1]);
    const { lugarFora, AR_MANHA } = await import('/src/scene/finais/fora.ts');
    const { PALETTE_MANHA } = await import('/src/scene/fundo.ts');
    const sc = new THREE.Scene(); sc.fog = new THREE.Fog(AR_MANHA.cor, AR_MANHA.perto, AR_MANHA.longe); sc.background = new THREE.Color(AR_MANHA.cor);
    sc.add(new THREE.AmbientLight(AR_MANHA.luz, AR_MANHA.forca));
    const O = new THREE.Vector3(); const grupo = new THREE.Group(); sc.add(grupo);
    const palco = { grupo, O, cenas: [], acende(es) { for (const e of es) { const l = new THREE.PointLight(e.color, e.intensity, e.range, 2); l.position.copy(e.pos); if (e.shadow) { l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -0.006; l.shadow.normalBias = 0.05; } sc.add(l); } } };
    const t0 = performance.now(); let X = lugarFora(palco, []); if (X.next) { let r = X.next(); while (!r.done) r = X.next(); X = r.value; } const ms = performance.now() - t0;
    X.c.g.visible = true;
    const re = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); re.setSize(W, H, false); re.shadowMap.enabled = true;
    const cam = new THREE.PerspectiveCamera(50, W / H, 0.05, 40);
    const pal = PALETTE_MANHA.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
    const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const r = [];
    for (const [nome, p, a, fov, t] of V) {
      cam.fov = fov; cam.updateProjectionMatrix(); cam.position.set(...p); cam.lookAt(...a); X.anda(t); X.mesa.visible = nome.startsWith('cad'); re.render(sc, cam);
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(re.domElement, 0, 0);
      const d = x.getImageData(0, 0, W, H);
      for (let i = 0; i < W * H; i++) { const b = (B[(i % W) % 4 + 4 * (Math.floor(i / W) % 4)] / 16 - 0.5) * 14; const [R, G, Bb] = [d.data[i * 4] + b, d.data[i * 4 + 1] + b, d.data[i * 4 + 2] + b]; let m = 1e9, k = 0; for (let j = 0; j < pal.length; j++) { const e = 0.6 * (R - pal[j][0]) ** 2 + (G - pal[j][1]) ** 2 + 0.45 * (Bb - pal[j][2]) ** 2; if (e < m) (m = e), (k = j); } d.data.set(pal[k], i * 4); }
      x.putImageData(d, 0, 0); r.push([nome, c.toDataURL()]);
    }
    return { ms, info: { ...re.info.render }, r };
  }, { V, W: +W, H: +H });
  console.log('montar', Math.round(out.ms), JSON.stringify(out.info));
  for (const [n, u] of out.r) fs.writeFileSync(`${saida}_${n}.png`, Buffer.from(u.split(',')[1], 'base64'));
} catch (e) { console.log('FALHOU', e.message.slice(0, 500)); }
await br.close();
