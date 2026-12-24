// O mapa-múndi, no menu: o mundo em maquete (public/mundo.png, feito em tools/mundo.py) e, por cima, nuvens no que ainda não se conhece.
// Cada pedaço se abre quando se chega nele. O topo do Forno-Mãe aparece desde o começo: é para lá que a viagem vai. O plano inteiro: MUNDO.md
import { el, botao } from './ui.js';
const MW = 1760, MH = 840, P = (a, b) => [880 + (a - 7.6) * 44, 420 - (b * 0.766 + 0.225) * 44]; // do mundo (leste, norte) para a imagem
// lugares: [nome, tipo, leste, norte, quando se conhece]. tipo: c cidade · l lugar · m masmorra · s segredo
export const REGIOES = [
  { id: 'costa', nome: 'Costa do Barro', c: [-6.6, -5.2], de: ['vila', 'estrada'], diz: 'Mar calmo, campo e barro. É aqui que tudo começa.', lugares: [['Vila do Forno', 'c', -8.4, -5.9, (e) => e.foi.vila], ['Estrada do Barreiro', 'l', -3.4, -4.9, (e) => e.foi.estrada], ['Cava de Barro', 'l', -5.1, -3.7, (e) => e.foi.estrada], ['Gruta da Maré', 's', -9.7, -6.5]] },
  { id: 'nogueiral', nome: 'Nogueiral', c: [1.0, -4.4], diz: 'A mata das nogueiras gigantes, com casas em troncos ocos.', lugares: [['Nogueiral', 'c', 1.1, -5.0, (e) => e.foi.nogueiral], ['Mata Funda', 'l', 2.5, -3.5, (e) => e.foi.nogueiral], ['Lago das Nozes', 'l', -1.0, -5.9], ['As Raízes', 'm', -0.1, -2.75, (e) => e.porta]] },
  { id: 'candeia', nome: 'Candeia', c: [6.6, -3.9], diz: 'Um brejo de palafitas, onde cada lamparina tem dono.', lugares: [['Candeia', 'c', 6.5, -3.9], ['Brejo Baixo', 'l', 7.9, -2.8], ['Poço dos Vaga-lumes', 's', 5.0, -2.9], ['Torre Afundada', 'm', 8.35, -4.8]] },
  { id: 'vidraca', nome: 'Vidraça', c: [7.8, 1.1], diz: 'Dunas que viraram vidro, e uma cidade de todas as cores.', lugares: [['Vidraça', 'c', 7.7, 1.1], ['Oásis', 'l', 6.1, 0], ['Cânion das Cores', 'l', 9.6, 2.2], ['Torre dos Vitrais', 'm', 9.0, -0.75]] },
  { id: 'altala', nome: 'Alta Lã', c: [3.0, 5.0], diz: 'A serra das ovelhas, com casas de telhado de lã.', lugares: [['Alta Lã', 'c', 3.0, 4.7], ['Lago Gelado', 'l', 0.9, 4.7], ['Gruta de Gelo', 's', 4.9, 4.75], ['Ninho da Nuvem', 'm', 3.0, 8.4]] },
  { id: 'bigorna', nome: 'Bigorna', c: [-6.0, 3.0], diz: 'O porto de ferro, debaixo de uma rocha em forma de bigorna.', lugares: [['Bigorna', 'c', -5.9, 3.0], ['Minas Fundas', 'l', -3.7, 4.5], ['Navio Encalhado', 's', -8.2, 1.0], ['A Grande Forja', 'm', -7.7, 4.0]] },
  { id: 'forno', nome: 'O Forno-Mãe', c: [0.0, 0.2], diz: 'A montanha que é um forno. Dizem que o primeiro fogo veio daqui.', lugares: [['Cinzal', 'c', -2.8, 2.0], ['Escada das Brasas', 'l', -1.4, -0.9], ['O Coração', 'm', 0.1, 2.4]] },
  { id: 'coralia', nome: 'Corália', c: [16.6, -4.9], diz: 'Praias e recifes, com casas dentro de conchas.', lugares: [['Corália', 'c', 17.0, -4.6], ['Praia das Palmeiras', 'l', 16.2, -2.4], ['Recife Raso', 'l', 14.7, -5.4], ['Palácio Submerso', 'm', 14.6, -7.0]] },
  { id: 'ventania', nome: 'Ventania', c: [17.4, 3.4], diz: 'Um planalto dourado de moinhos, pipas e pedras que flutuam.', lugares: [['Ventania', 'c', 17.6, 3.2], ['Campo das Pipas', 'l', 18.9, 5.2], ['Pedras no Ar', 's', 15.7, 2.6], ['Moinho-Rei', 'm', 16.6, 4.1]] },
  { id: 'breu', nome: 'Breu', c: [23.7, 2.9], diz: 'A terra onde o sol não chega e as pedras acendem.', lugares: [['Breu', 'c', 23.6, 2.7], ['Floresta sem Sol', 'l', 22.2, 3.9], ['Gruta dos Cristais', 's', 22.0, 2.4], ['O Fundo', 'm', 24.4, 3.95]] },
  { id: 'primeira', nome: 'Primeira', c: [22.8, -3.6], diz: 'As ruínas da primeira cidade, engolidas pela selva.', lugares: [['Primeira', 'c', 22.8, -4.9], ['Jardim das Colunas', 'l', 24.4, -3.9], ['Selva Velha', 'l', 21.0, -2.7], ['Templo do Primeiro Fogo', 'm', 22.8, -3.2]] },
  { id: 'mar', nome: 'As ilhas do mar', c: [6.5, -1], tudo: 1, diz: 'Pontinhos no azul. Para chegar neles, só navegando.', lugares: [['Ilha do Farol', 's', -10.7, -0.4], ['As Três Pedras', 's', 11.6, 7.4], ['Ilha-Casco', 's', 13.0, 0.7], ['Ilha da Roda', 's', 10.6, -7.6]] },
];
const COR = { c: '#ffd84c', l: '#fff4d0', m: '#ff7a5c', s: '#c8a0ff' }, W = 1200, H = 573, img = {}, puxa = (n) => (img[n] ??= new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete img[n]; ok(null); }; i.src = n; }));
// as nuvens: uma grade sacudida, cada nuvem do pedaço mais próximo; as do alto da montanha ficam de fora
const PEDACOS = [['vila', -8.4, -5.9], ['estrada', -3.6, -4.6], ...REGIOES.filter((q) => !q.de).map((q) => [q.id, ...q.c])].map(([id, a, b]) => ({ id, p: P(a, b) })), NUVENS = [], PICO = P(0.1, 3.2);
{ let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let y = 16; y < MH + 50; y += 46) for (let x = -20; x < MW + 60; x += 88) { const a = x + (r() - 0.5) * 56 + (Math.floor(y / 46) % 2) * 44, b = y + (r() - 0.5) * 28, d = (q) => Math.hypot(q.p[0] - a, (q.p[1] - b) * 1.25) * (q.id === 'mar' ? 0.8 : 1); if (Math.hypot(a - PICO[0], b - PICO[1]) < 100) continue; const g = PEDACOS.reduce((m, q) => (d(q) < d(m) ? q : m)); NUVENS.push({ x: a, y: b, k: Math.floor(r() * 6), e: 0.58 + r() * 0.2, f: r() * 6.28, id: g.id, vx: a - g.p[0], vy: b - g.p[1] }); } }

export function paginaMapa({ estado, boneco, guarda }) {
  const c = el('canvas', 'mapa'), g = c.getContext('2d'), lista = el('div', 'regioes'), h = el('h2'), p = el('p'), ul = el('ul', 'lugares'), eu = el('canvas'); c.width = W; c.height = H; eu.width = eu.height = 96; boneco(eu, estado.heroi.fig, 0, 8);
  const tudo = estado.foi.tudo, aberto = (id) => !!(tudo || estado.foi[id]), aberta = (q) => (q.de ?? [q.id]).some(aberto), sabe = (l) => !!(tudo || l[4]?.(estado)), EU = { vila: [-8.4, -5.9], estrada: [-3.4, -4.9], nogueiral: [1.1, -4.6] }[estado.lugar], minha = REGIOES.find((q) => (q.de ?? [q.id]).includes(estado.lugar));
  let quem = null; const cam = [MW / 2, MH / 2, W / MW], novos = PEDACOS.filter((q) => estado.foi[q.id] && !estado.visto[q.id]).map((q) => q.id);
  c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Mapa do mundo. Você conhece ${REGIOES.filter(aberta).map((q) => q.nome).join(', ')}.`);
  const mostra = () => {
    const t = botao('O mundo todo', '', () => { quem = null; mostra(); }); t.setAttribute('aria-pressed', !quem); lista.replaceChildren(t, ...REGIOES.map((q) => { const b = botao(aberta(q) ? q.nome : '???', '', () => { quem = q; mostra(); }); b.dataset.v = aberta(q) ? 'sim' : 'nao'; b.setAttribute('aria-pressed', q === quem); return b; }));
    const s = quem && aberta(quem); h.textContent = !quem ? 'O mundo' : s ? quem.nome : quem.id === 'forno' ? 'A montanha no meio de tudo' : 'Terra desconhecida'; p.textContent = !quem ? 'Toque numa região para ver de perto. As nuvens se abrem quando você chega.' : s ? quem.diz : 'As nuvens só se abrem quando você chegar lá.';
    ul.replaceChildren(...(s ? quem.lugares : []).map((l) => { const li = el('li', '', sabe(l) ? l[0] : '???'); li.dataset.t = l[1]; li.append(el('small', '', { c: 'cidade', l: 'lugar', m: 'masmorra', s: 'segredo' }[l[1]])); return li; }));
  };
  c.addEventListener('click', (e) => { const r = c.getBoundingClientRect(), x = cam[0] + (((e.clientX - r.left) / r.width - 0.5) * W) / cam[2], y = cam[1] + (((e.clientY - r.top) / r.height - 0.5) * H) / cam[2], d = (q) => { const [a, b] = P(...q.c); return Math.hypot(a - x, b - y); }; quem = quem ? null : REGIOES.filter((q) => !q.tudo).reduce((a, b) => (d(b) < d(a) ? b : a)); mostra(); });
  const letra = (s, x, y, cor, t = 34) => { g.font = `${t}px "Jersey 15",monospace`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = '#1c1024'; g.strokeText(s, x, y); g.fillStyle = cor; g.fillText(s, x, y); };
  void Promise.all([puxa('mundo.png'), puxa('nuvens.png')]).then(([m, n]) => {
    if (!m || !n) { p.textContent = 'O mapa não carregou. Confira a internet e abra de novo.'; return; } const t0 = performance.now(); let foi = false, ult = t0;
    const pinta = (agora) => {
      if (foi && !c.isConnected) return; if (c.isConnected) foi = true; const T = (agora - t0) / 1000, k0 = 1 - Math.exp(-(agora - ult) / 130); ult = agora;
      const z = quem && !quem.tudo ? 2 : W / MW, hx = W / 2 / z, hy = H / 2 / z, [qx, qy] = quem ? P(...quem.c) : [0, 0], al = [Math.max(hx, Math.min(MW - hx, qx)), Math.max(hy, Math.min(MH - hy, qy)), z]; if (z < 1) { al[0] = MW / 2; al[1] = MH / 2; } for (let i = 0; i < 3; i++) cam[i] += (al[i] - cam[i]) * k0; const S = cam[2], tela = (x, y) => [(x - cam[0]) * S + W / 2, (y - cam[1]) * S + H / 2], perto = S > 1.4;
      g.imageSmoothingEnabled = S < 1.9; g.fillStyle = '#176a9c'; g.fillRect(0, 0, W, H); { const [x, y] = tela(0, 0); g.drawImage(m, Math.round(x), Math.round(y), Math.round(MW * S), Math.round(MH * S)); }
      for (const q of NUVENS) { let a = 1, k = 0; if (aberto(q.id)) { if (!novos.includes(q.id)) continue; k = Math.max(0, (T - 0.7) / 1.8); a = 1 - k; if (a <= 0) continue; } const w = 380 * q.e * S, u = 375 * q.e * S, [x, y] = tela(q.x + Math.sin(T * 0.35 + q.f) * 7 + q.vx * k * 0.9, q.y + Math.cos(T * 0.27 + q.f) * 3 + q.vy * k * 0.9); if (x < -w || y < -u || x > W + w || y > H + u) continue; g.globalAlpha = a; g.drawImage(n, (q.k % 3) * 380, Math.floor(q.k / 3) * 375, 380, 375, x - w / 2, y - u / 2, w, u); }
      g.globalAlpha = 1; const pode = !novos.length || T > 1.6;
      if (perto && quem && aberta(quem)) for (const l of quem.lugares) { const [x, y] = tela(...P(l[2], l[3])); if (quem.de && !tudo && !aberto(l[2] < -7 ? 'vila' : 'estrada')) continue; g.fillStyle = '#1c1024'; g.beginPath(); g.arc(x, y + 22, 11, 0, 7); g.fill(); g.fillStyle = COR[l[1]]; g.beginPath(); g.arc(x, y + 22, 7, 0, 7); g.fill(); letra(sabe(l) ? l[0] : '?', x, y + 58, COR[l[1]], l[1] === 'c' ? 38 : 30); }
      else if (!perto && pode) for (const q of REGIOES) if (!q.tudo && aberta(q)) { const l = q.lugares[0], [x, y] = tela(...P(l[2], l[3])); letra(q.nome, x, y + 44, q === quem ? '#ffd84c' : '#fff4d0', 27); }
      if (EU && (!perto || quem === minha)) { const [x, y] = tela(...P(...EU)), b = Math.round(Math.sin(T * 4) * 3), t = perto ? 144 : 72; g.imageSmoothingEnabled = false; g.drawImage(eu, x - t / 2 + (perto ? 74 : 32), y - t * 0.84 + b, t, t); letra('▼', x + (perto ? 74 : 32), y - t * 0.66 + b, '#ffd84c', 22); }
      if (T > 2.6 && novos.length) { for (const id of novos) estado.visto[id] = 1; novos.length = 0; guarda(); } requestAnimationFrame(pinta);
    }; requestAnimationFrame(pinta);
  });
  mostra(); return [h, p, c, lista, ul];
}
