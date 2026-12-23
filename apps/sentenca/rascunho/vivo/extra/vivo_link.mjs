import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
await Promise.all(['pedramolhada', 'escorregao'].map(async (s) => {
  const p = await b.newPage({ viewport: { width: 640, height: 360 } });
  p.on('pageerror', (e) => console.log(s, 'ERRO', e.message));
  await p.goto(`https://peterpedrons-maker.github.io/dungeon-depths/sentenca/?cap5=1&ir=${s}&lang=pt`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(40000);
  await p.screenshot({ path: `${process.argv[2]}/link_${s}.png` });
}));
await b.close();
