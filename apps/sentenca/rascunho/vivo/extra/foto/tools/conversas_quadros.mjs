// OS QUADROS DAS CONVERSAS DO CADERNO (DESIGN.md §232; src/story/conversas.ts). Para cada trecho de fala, leva o jogo até o momento exato
// daquelas falas, tira o quadro (só a cena: sem interface) e o grava como uma gravura pequena (100×50, nos tons de tinta do caderno, com
// pontilhado) em public/conversas/<id>.png. As páginas do caderno (src/book/pages.ts) só carregam o quadro ao abrir a folha.
// Uso (com o servidor de desenvolvimento no ar):
//   node tools/conversas_quadros.mjs [--url http://localhost:5173/dungeon-depths/sentenca/] [--so poco-a,giz-b] [--cru pasta]
//   --so   só estes trechos (os outros arquivos ficam como estão)
//   --cru  também grava o quadro inteiro, colorido, nessa pasta (para conferir o enquadramento)
//   --de   não abre o jogo: refaz as gravuras a partir dos quadros inteiros já gravados nessa pasta (para ajustar recorte e tons)
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { desenhar } from '../src/scene/gizPontos.js';

let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'));
}
const arg = (n, d = null) => {
  const i = process.argv.indexOf(`--${n}`);
  return i > 0 ? process.argv[i + 1] : d;
};
const URL0 = arg('url', 'http://localhost:5173/dungeon-depths/sentenca/');
const SO = arg('so') ? new Set(arg('so').split(',')) : null;
const CRU = arg('cru');
const DE = arg('de');
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'conversas');
const W = 960;
const H = 540;
const HIDE = '#root *{visibility:hidden!important} #root canvas{visibility:visible!important} .clicktoplay,.hint{display:none!important}';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── as cenas ──
// `recorte`: [x, y, largura] do retângulo 2:1 tirado do quadro de 960×540 (o padrão é o meio: [0, 30, 960])
// A ABERTURA (O Poço): o jogo novo, do começo; os três quadros saem da mesma passada (as fases de `__mdd.opening().ph`)
async function abertura(page, shot) {
  await page.goto(`${URL0}?splash=0&titulo=0&lang=pt`, { waitUntil: 'load' });
  await page.addStyleTag({ content: HIDE });
  const ph = () => page.evaluate(() => globalThis.__mdd?.opening?.().ph ?? null);
  const ate = async (alvo, max = 240000) => {
    const t0 = Date.now();
    for (;;) {
      const p = await ph();
      if (p !== null && p >= alvo) return p;
      if (Date.now() - t0 > max) throw new Error(`a abertura não chegou à fase ${alvo} (está em ${p})`);
      // (os pensamentos que travam a cena: passa)
      await page.keyboard.press('Enter').catch(() => {});
      await sleep(350);
    }
  };
  // o começo: os pensamentos de quem acorda (passa), depois a porta trancada (é ela que chama a cena do poço), e então a cena anda sozinha
  // até as falas dele (5.5: a 1ª fala está na tela; não apertar nada até tirar o quadro)
  await page.mouse.click(W / 2, H / 2).catch(() => {});
  const t0 = Date.now();
  let porta = false;
  for (;;) {
    const st = await page.evaluate(() => ({ ph: globalThis.__mdd?.opening?.().ph ?? null, intro: globalThis.__mdd?.cine?.().intro ?? null, modo: globalThis.__mdd?.boot?.().mode ?? null }));
    if (st.ph !== null && st.ph >= 5.5) break;
    if (Date.now() - t0 > 300000) throw new Error(`a abertura não chegou às falas do Escrivão (fase ${st.ph}, intro ${st.intro})`);
    if (st.ph === null && st.intro === null && st.modo === 'play' && !porta) {
      porta = true;
      await sleep(800);
      await page.evaluate(() => globalThis.__mdd.placeIn(0, 0, globalThis.__mdd.rooms()[0].door + 2.2, 0, 0));
      await sleep(800); // (o aviso «Tentar abrir a porta» precisa de um quadro para aparecer)
      await page.evaluate(() => globalThis.__mdd.interact());
    }
    if (st.ph === null || st.ph < 5) await page.keyboard.press('Enter').catch(() => {});
    await sleep(350);
  }
  await sleep(1200);
  await shot('poco-a');
  // 6 a 7: o braço sai com o dado
  await ate(6);
  await sleep(2200);
  await shot('poco-b');
  // 11.5: o dado no chão, falando
  await ate(11.5);
  await sleep(1500);
  await shot('poco-c');
}

// UMA SALA: `?ir=`, a câmera posta com `placeIn` (coordenadas locais da sala: [x, z, giro, inclinação]) e o que mais a cena pedir.
//   dado: true  = o dado na mão aparece (as falas dele);  pes = a altura dos pés (local);  antes = o que rodar na página antes do quadro;
//   fala = a fala que o dado está dizendo no quadro (o rosto dele falando);  espera = ms antes do quadro
const sala = (ir, cam, o = {}) => async (page, shot, id) => {
  await page.goto(`${URL0}?ir=${ir}&splash=0&titulo=0&intro=0&lang=pt`, { waitUntil: 'load' });
  await page.addStyleTag({ content: HIDE });
  await page.waitForFunction(() => globalThis.__mdd?.boot?.().mode === 'play', null, { timeout: 240000 });
  await sleep(2500);
  const poe = () =>
    page.evaluate(
      ([cam, hud, pes]) => {
        const m = globalThis.__mdd;
        const i = m.state().room;
        m.noHud(!hud);
        if (pes != null) m.placeIn(i, cam[0], cam[1], cam[2], cam[3], pes);
        else m.placeIn(i, cam[0], cam[1], cam[2], cam[3]);
      },
      [cam, !!o.dado, o.pes ?? null],
    );
  await poe();
  if (o.antes) await page.evaluate(o.antes);
  await sleep(o.espera ?? 1800);
  if (o.fala) {
    await page.evaluate((g) => globalThis.__mdd.dieSay(g), o.fala);
    await sleep(1300);
  }
  await poe();
  await sleep(400);
  await shot(id);
};

// A CENA DO GIZ (a passarela do 2º andar da Biblioteca): a cena de verdade; os dois quadros dele saem da mesma passada (`__giz().ph`: 2 e 3 =
// as duas linhas grandes, 8 = a linha pequena de baixo)
async function cenaGiz(page, shot) {
  await page.goto(`${URL0}?ir=abiblioteca&splash=0&titulo=0&intro=0&lang=pt`, { waitUntil: 'load' });
  await page.addStyleTag({ content: HIDE });
  await page.waitForFunction(() => globalThis.__mdd?.boot?.().mode === 'play', null, { timeout: 240000 });
  await sleep(2500);
  await page.mouse.click(W / 2, H / 2).catch(() => {});
  await page.evaluate(() => {
    const m = globalThis.__mdd;
    m.noHud(true);
    m.placeIn(m.state().room, 5.25, -15.4, 0, 0, 8.8);
  });
  const ph = () => page.evaluate(() => globalThis.__giz?.().ph ?? -1);
  const ate = async (alvo, aperta) => {
    const t0 = Date.now();
    for (;;) {
      const p = await ph();
      if (p >= alvo) return p;
      if (Date.now() - t0 > 150000) throw new Error(`a cena do giz não chegou à fase ${alvo} (está em ${p})`);
      if (aperta) await page.keyboard.press('Enter').catch(() => {});
      await sleep(400);
    }
  };
  await ate(3, true); // (o pensamento e a 1ª linha passam; na 2ª, as duas estão no friso)
  await sleep(2600);
  await shot('giz-a');
  await ate(8, true);
  await sleep(2200);
  await shot('giz-b');
  // ele foi embora e deixou o giz na mureta: o jogador pega, e o dado diz «VOCÊ ESCREVER»
  await ate(10, true);
  await sleep(1200);
  await page.evaluate(() => {
    const m = globalThis.__mdd;
    m.noHud(false);
    m.placeIn(m.state().room, 5.3, -18.5, -0.35, -0.3, 8.8);
  });
  await sleep(900);
  await page.evaluate(() => globalThis.__mdd.interact());
  await sleep(900);
  await page.keyboard.press('Enter').catch(() => {}); // («Deixou para mim.»)
  await sleep(400);
  await page.keyboard.press('Enter').catch(() => {});
  await sleep(2600); // (o dado fala 0,6 s depois)
  await shot('giz-c');
}

// ROUPA NO VARAL (cap. 6, s8): a frase do Contador ao lado dele, e as três respostas dela a giz, cada uma a uma pergunta escrita de verdade na fila
// (a mesma conversa de tools/verify_c6_jogo.mjs --sala fundo). `vai` = [x, z, para onde olha: x, y, z]
const entra6 = async (page, ir) => {
  await page.goto(`${URL0}?cap6=1&ir=${ir}&splash=0&titulo=0&intro=0&lang=pt`, { waitUntil: 'load' });
  await page.waitForFunction(() => globalThis.__mdd?.nao && globalThis.__mdd.boot().mode === 'play', null, { timeout: 240000 });
  await sleep(2500);
  await page.addStyleTag({ content: HIDE });
  await page.evaluate(() => globalThis.__mdd.noHud(true));
  return {
    vai: (x, z, a, y, c) =>
      page.evaluate(([x, z, a, y, c]) => {
        const m = globalThis.__mdd;
        m.placeIn(m.state().room, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(y - 1.6, Math.hypot(a - x, c - z)), 0);
      }, [x, z, a, y, c]),
    ate: (f, v, ms = 120000) => page.waitForFunction(f, v, { timeout: ms, polling: 100 }),
  };
};
async function cenaVaral(page, shot) {
  const LEX = JSON.parse(fs.readFileSync(new URL('../src/story/lexicon.json', import.meta.url), 'utf8'));
  const g = (id) => (Array.isArray(LEX) ? LEX : LEX.words).find((w) => w.id === id).g;
  const { vai, ate } = await entra6(page, 'lanofundo');
  if (!SO || SO.has('varal-a')) {
    await vai(3.7, -17.6, 4.1, 1.6, -14.7);
    await ate(() => globalThis.__mdd.flags().conta6frase === true);
    await vai(4.7, -17.7, 5.0, 1.45, -14.6);
    await sleep(700);
    await shot('varal-a');
  }
  await vai(-5.4, -4.4, -7.3, 1, -2.5);
  await ate(() => globalThis.__mdd.flags().varal6 === true);
  const casas = await page.evaluate(() => globalThis.__c6fundo().casas);
  for (const [id, r, ws] of [['varal-b', 'desvia', ['voce', 'escrever', 'agente']], ['varal-c', 'esquece', ['voce', 'ver', 'mem']], ['varal-d', 'devolve', ['voce', 'igual', 'vida']]]) {
    if (SO && !SO.has(id)) continue;
    await page.evaluate(() => (globalThis.__c6fundoLimpa(), globalThis.__mdd.tool('chalk')));
    for (let k = 0; k < ws.length; k++) {
      const c = casas[k];
      await vai(c.c[0], c.c[2] - 1.4, c.c[0], c.c[1], c.c[2]);
      await sleep(450);
      await page.evaluate(([c, pts]) => {
        const m = globalThis.__mdd;
        const i = m.state().room;
        for (const [u, v] of pts) m.stroke([m.ndc(...m.w(i, c.c[0] + c.r[0] * u, c.c[1] + v, c.c[2] + c.r[2] * u))]);
      }, [c, desenhar(g(ws[k]), 0.13, 0.22)]);
      await ate(([k, w]) => globalThis.__c6fundo().lidas[k] === w, [k, ws[k]], 20000);
    }
    await vai(-5.5, -5.0, -6.6, 1.05, -2);
    await ate((r) => !globalThis.__c6fundo().ocupada && globalThis.__c6fundo().naParede === r, r);
    await sleep(500);
    await shot(id);
  }
}
// DEPOIS DE VOCÊ (cap. 6, s14): frente a frente, a mão do giz erguida entre os dois, enquanto a frase está no ar
async function cenaLimiar(page, shot) {
  const { vai, ate } = await entra6(page, 'passocurto');
  await vai(5.2, -11.35, 3.5, 1.3, -13);
  await ate(() => globalThis.__c6passo().f === 'fala');
  await sleep(1800);
  await shot('limiar-a');
}

// SEM NOME (cap. 4, s12): ele sentado no degrau, a mão estendida (VOCÊ DAR DADO ?), e depois de o jogador ficar com o dado, só a espera
async function cenaSemNome(page, shot) {
  const { vai, ate } = await entra6(page, 'semnome');
  await vai(6.3, -4.35, 8.3, 1.45, -4.6);
  await ate(() => globalThis.__mdd.inv().prompt === 'Ouvir'); // i18n-ok
  await page.evaluate(() => globalThis.__mdd.interact());
  await sleep(3400);
  await shot('semnome-a');
  const passa = async (f, ms = 60000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < ms && !(await page.evaluate(f))) (await page.keyboard.press('Enter'), await sleep(500));
  };
  await passa(() => !!document.querySelector('.quiz button'));
  await page.evaluate(() => [...document.querySelectorAll('.quiz button')].at(-1)?.click());
  await passa(() => globalThis.__semnome().cena.estado?.().f === 'fala' || globalThis.__semnome().cena.f === 'fala');
  await sleep(1500);
  await shot('semnome-b');
}
// ÁGUA PARADA (cap. 5, s6): do outro lado do lago, depois de o jogador ler a nota (VOCÊ LER ?)
async function cenaNota(page, shot) {
  const { vai, ate } = await entra6(page, 'aguaparada');
  const f = (v) => ate((v) => globalThis.__c5agua().f === v, v);
  await vai(0.2, -15.2, 8.9, 5, -6.6);
  await f('chao');
  await vai(0.2, -15.2, 1.4, 1, -15.6);
  await ate(() => globalThis.__mdd.inv().prompt === 'Pegar a folha'); // i18n-ok
  await page.evaluate(() => globalThis.__mdd.interact());
  await f('le');
  await ate(() => globalThis.__mdd.newPage() === null);
  await page.evaluate(() => globalThis.__mdd.diary(false));
  await vai(0.2, -15.2, 8.9, 5, -6.6);
  await f('pergunta');
  await sleep(1500);
  await shot('nota-a');
}

const CENAS = [
  { ids: ['semnome-a', 'semnome-b'], faz: cenaSemNome },
  { ids: ['nota-a'], faz: cenaNota },
  { ids: ['varal-a', 'varal-b', 'varal-c', 'varal-d'], faz: cenaVaral },
  { ids: ['limiar-a'], faz: cenaLimiar },
  { ids: ['poco-a', 'poco-b', 'poco-c'], faz: abertura },
  { ids: ['giz-a', 'giz-b', 'giz-c'], faz: cenaGiz },
];
const SALAS = {
  // o dado na mão, falando (o recorte fica do lado dele)
  'vest-a': sala('ovestibulo', [0, -2.2, 0, -0.08], { dado: true, fala: ['voce', 'condenado', 'boato'] }),
  'vest-b': sala('ovestibulo', [0, -2.2, 1.05, -0.08], { dado: true, fala: ['eu', 'sentir', 'alegria'] }),
  'museu-a': sala('abiblioteca', [10.3, -4.4, 0, -0.55]),
  'cinzas-a': sala('cinzas', [0, -1.5, 0, -0.08], { dado: true, fala: ['eu', 'ver', 'voce', 'acender', 'conf'] }),
  // os altares: o nicho onde o dado entra
  'trib-a': sala('otribunaldosrumores', [3.73, -12.7, 0, -0.22]),
  'eco-a': sala('abalancagrande', [-6.5, -7.8, Math.PI / 2, -0.22], { pes: 0 }),
  'troca-a': sala('todoscontramim', [-3.5, -20.6, Math.PI / 2, -0.22]),
  'deslizar-a': sala('quatrolinhas', [-5.2, -5.0, Math.PI / 2, -0.3], { pes: 0 }),
  'atravessar-a': sala('cincolinhas&cap5=1', [-5.1, -11.0, Math.PI / 2, -0.3], { pes: 0 }),
  // (cap. 5) o dado, na mão, diz que conhece o Escrivão, que está diante da porta
  'licenca-a': sala('comlicenca&cap5=1', [1.2, -4.2, -2.28, -0.08], { dado: true, fala: ['eu', 'lembrar', 'ele'] }),
  // ele lá em cima, na ponte, com o lampião (`__sempreX` o põe parado num ponto do tabuleiro)
  'sempre-a': sala('sempreembaixodaluz', [1.2, -6, Math.PI, 1.15], {
    antes: () => {
      globalThis.__sempreVoz = true;
      globalThis.__sempreX = 1.2;
    },
    espera: 5000,
  }),
};
for (const [id, f] of Object.entries(SALAS)) CENAS.push({ ids: [id], faz: (page, shot) => f(page, shot, id) });

// ── a gravura: reduz o recorte a 100×50 e passa para cinco tons de tinta sobre papel, com pontilhado ordenado (dentro do navegador) ──
const RECORTES = {
  'poco-a': [260, 50, 440], 'poco-b': [280, 60, 440], 'poco-c': [220, 140, 500],
  'vest-a': [500, 270, 440], 'vest-b': [500, 270, 440], 'cinzas-a': [500, 270, 440], 'giz-c': [520, 250, 420],
  'giz-a': [300, 170, 420], 'giz-b': [380, 220, 260], 'museu-a': [300, 130, 420],
  'trib-a': [240, 90, 480], 'eco-a': [260, 130, 440], 'troca-a': [240, 150, 460], 'deslizar-a': [170, 124, 620], 'atravessar-a': [170, 134, 620],
  'sempre-a': [290, 30, 380], 'licenca-a': [500, 270, 440],
  'semnome-a': [190, 118, 580], 'semnome-b': [190, 118, 580], 'nota-a': [370, 236, 230],
  'varal-a': [250, 200, 430], 'varal-b': [310, 200, 390], 'varal-c': [310, 200, 390], 'varal-d': [310, 200, 390], 'limiar-a': [250, 80, 620],
  // a conversa a giz do sofá (cap. 5, s10): capturas de 1280×720 com a resposta na parede, pela opção --de
  'sofa-a': [640, 90, 560], 'sofa-b': [450, 290, 580],
  // o prólogo (o filme a giz, §261): quadros de 1280×720 da tela cheia (telaviva.ts em 214×120, sem a cidade atrás: a briga, «vejam», a boca 2 com a
  // frase inteira, o cerco), pela opção --de
  'conto1-a': [0, 0, 1240], 'conto1-b': [230, 60, 1040], 'conto1-c': [200, 40, 1000], 'conto1-d': [0, 0, 1240], 'conto1-e': [140, 0, 1100],
  'conto2-a': [0, 40, 1160], 'conto2-b': [40, 20, 1200], 'conto2-c': [0, 40, 1160], 'conto2-d': [130, 20, 1100], 'conto2-e': [180, 90, 1040],
  'conto3-a': [150, 120, 1000], 'conto3-b': [130, 200, 1020], 'conto3-c': [0, 60, 1240], 'conto3-d': [0, 14, 1240],
  // (a 4ª, cap. 6: quadros de 1920×1080 dos planos 2, 4, 6, 10 e 12: o dado na quina, a parede e a cidade que chega, o dado parado, a rua que se abre, ele e o dado)
  'conto4-a': [300, 90, 1560], 'conto4-b': [80, 230, 1100], 'conto4-c': [390, 165, 1470], 'conto4-d': [180, 180, 1560], 'conto4-e': [240, 270, 1500],
  // (a 5ª, cap. 6: quadros de 960×540 dos planos 5, 6, 7 e 12: a palavra a sair pelo buraco de luz, a mão aberta para trás e a manta, a roda de luz vazia, os três no banco)
  'conto5-a': [237, 45, 300], 'conto5-b': [150, 40, 680], 'conto5-c': [60, 130, 820], 'conto5-d': [310, 210, 640],
  // (conversas_giz.mjs: o altar que não dá nada, o Juiz, a parede lisa; e os finais, dos murais dos créditos)
  'silencio-a': [0, 0, 1000], 'silencio-b': [0, 0, 1000], 'veredito-a': [0, 0, 1000], 'veredito-b': [0, 0, 1000],
  'fim-conf': [660, 330, 560], 'fim-nao': [760, 330, 440], 'fim-denovo': [480, 250, 800], 'fim-lancar': [740, 400, 400],
  'pro-1': [0, 60, 1280], 'pro-2': [0, 60, 1280], 'pro-3': [0, 20, 1280], 'pro-4': [0, 40, 1280],
};
async function gravura(page, png, rec) {
  return page.evaluate(
    async ([b64, rec]) => {
      const img = new Image();
      await new Promise((ok, no) => {
        img.onload = ok;
        img.onerror = no;
        img.src = `data:image/png;base64,${b64}`;
      });
      const [sx, sy, sw] = rec;
      const sh = sw / 2;
      // reduz em passos (a média de cada bloco), para não serrilhar
      let c = document.createElement('canvas');
      c.width = sw;
      c.height = sh;
      c.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
      while (c.width > 200) {
        const n = document.createElement('canvas');
        n.width = Math.max(100, Math.round(c.width / 2));
        n.height = n.width / 2;
        const g = n.getContext('2d');
        g.imageSmoothingQuality = 'high';
        g.drawImage(c, 0, 0, n.width, n.height);
        c = n;
      }
      const o = document.createElement('canvas');
      o.width = 100;
      o.height = 50;
      const g = o.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(c, 0, 0, 100, 50);
      const d = g.getImageData(0, 0, 100, 50);
      const L = new Float32Array(5000);
      for (let i = 0; i < 5000; i++) L[i] = (0.299 * d.data[i * 4] + 0.587 * d.data[i * 4 + 1] + 0.114 * d.data[i * 4 + 2]) / 255;
      // estica o contraste entre o 2º e o 98º percentil (as salas do jogo são escuras: no papel, o claro tem de aparecer)
      const s = Array.from(L).sort((a, b) => a - b);
      const lo = s[100];
      const hi = Math.max(lo + 0.08, s[4900]);
      // os tons: da tinta ao papel claro (as cores de book/pages.ts)
      const TONS = [[0x3a, 0x22, 0x14], [0x5e, 0x3c, 0x22], [0x8a, 0x5a, 0x34], [0xb8, 0x8c, 0x58], [0xe3, 0xbb, 0x84], [0xf6, 0xd9, 0xa0]];
      const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
      for (let y = 0; y < 50; y++) {
        for (let x = 0; x < 100; x++) {
          const i = y * 100 + x;
          let v = Math.min(1, Math.max(0, (L[i] - lo) / (hi - lo)));
          v = Math.pow(v, 0.8) * (TONS.length - 1);
          // (meio pontilhado: o bastante para as passagens de tom, sem chuvisco nas áreas lisas)
          const k = Math.min(TONS.length - 1, Math.max(0, Math.floor(v + 0.25 + ((B[(y & 3) * 4 + (x & 3)] + 0.5) / 16) * 0.5)));
          d.data[i * 4] = TONS[k][0];
          d.data[i * 4 + 1] = TONS[k][1];
          d.data[i * 4 + 2] = TONS[k][2];
          d.data[i * 4 + 3] = 255;
        }
      }
      g.putImageData(d, 0, 0);
      return o.toDataURL('image/png').split(',')[1];
    },
    [png.toString('base64'), rec],
  );
}

fs.mkdirSync(OUT, { recursive: true });
if (CRU) fs.mkdirSync(CRU, { recursive: true });
let falhas = 0;
if (DE) {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const f of fs.readdirSync(DE).filter((n) => n.endsWith('.png'))) {
    const id = f.replace(/\.png$/, '');
    if (SO && !SO.has(id)) continue;
    const b64 = await gravura(page, fs.readFileSync(path.join(DE, f)), RECORTES[id] ?? [0, 30, 960]);
    fs.writeFileSync(path.join(OUT, `${id}.png`), Buffer.from(b64, 'base64'));
    console.log(`✓ ${id} (da pasta)`);
  }
  await browser.close();
  process.exit(0);
}
for (const cena of CENAS) {
  if (SO && !cena.ids.some((id) => SO.has(id))) continue;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  const shot = async (id) => {
    if (SO && !SO.has(id)) return;
    const png = await page.screenshot({ type: 'png' });
    if (CRU) fs.writeFileSync(path.join(CRU, `${id}.png`), png);
    const b64 = await gravura(page, png, RECORTES[id] ?? [0, 30, 960]);
    fs.writeFileSync(path.join(OUT, `${id}.png`), Buffer.from(b64, 'base64'));
    console.log(`✓ ${id}`);
  };
  try {
    await cena.faz(page, shot);
  } catch (e) {
    falhas++;
    console.log(`✗ ${cena.ids.join(', ')}: ${String(e).slice(0, 200)}`);
  }
  await browser.close();
}
process.exit(falhas ? 1 : 0);
