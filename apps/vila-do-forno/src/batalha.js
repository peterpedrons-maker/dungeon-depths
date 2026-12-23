// A TELA DA BATALHA: conta, um por um, os acontecimentos que saem de regras.js, e oferece as escolhas
import * as R from './regras.js';
const C = 152, CHAO = 132, AW = 400, AH = 300;
const CORES = { barro: ['#ffd8a8', '#e08a54', '#b8583a', '#7c2c2c'], madeira: ['#ecc490', '#a46a44', '#7c4834', '#542c28'], luz: ['#fffbd0', '#ffe060', '#ffa82c', '#f25a18'], vidro: ['#ffffff', '#90f4e4', '#40a0f0', '#f05c80'], la: ['#ffffff', '#ccb8fc', '#f894a4', '#7c68cc'], ferro: ['#ffffff', '#b8b8c8', '#ffb440', '#646074'] };
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };

export function criaBatalha(raiz, { luta: folha, praca }) {
  // a transparência da folha, para as rachaduras só aparecerem em cima do corpo
  const k = document.createElement('canvas'); k.width = folha.width; k.height = folha.height; const kg = k.getContext('2d', { willReadFrequently: true }); kg.drawImage(folha, 0, 0); const PX = kg.getImageData(0, 0, k.width, k.height).data;
  const cheio = (lin, q, x, y) => x >= 0 && y >= 0 && x < C && y < C && PX[((lin * C + y) * k.width + q * C + x) * 4 + 3] > 128;
  const brancos = {}; // cada quadro em silhueta clara (clarão, evolução)
  const branco = (lin, q) => { const h = lin * 8 + q; if (!brancos[h]) { const c = document.createElement('canvas'); c.width = c.height = C; const x = c.getContext('2d'); x.drawImage(folha, q * C, lin * C, C, C, 0, 0, C, C); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff8d8'; x.fillRect(0, 0, C, C); brancos[h] = c; } return brancos[h]; };
  const racho = {}; // o caminho de cada rachadura: anda de cima para baixo pelo corpo
  const caminho = (lin, n) => { const h = lin * 10 + n; if (racho[h]) return racho[h]; let s = h * 7919 + 13; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; const p = []; for (let t = 0; t < 400; t++) { let x = Math.floor(35 + r() * 82), y = Math.floor(48 + r() * 50); if (!cheio(lin, 0, x, y) || !cheio(lin, 0, x, y + 14)) continue; for (let i = 0; i < 26; i++) { p.push([x, y]); if (r() < .7) y++; x += r() < .5 ? -1 : 1; if (i % 9 === 8) p.push([x + 1, y], [x + 2, y - 1]); } break; } return (racho[h] = p); };

  const arena = el('div', 'arena'), cv = el('canvas'); cv.width = AW; cv.height = AH; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const ficha = (cl) => { const f = el('div', 'ficha ' + cl), nome = el('b'), mat = el('i'), nv = el('span'), bar = el('div', 'vida'), en = el('div'), num = el('small'), cal = el('div', 'calor'); bar.append(en); const t = el('div', 'topo'); t.append(nome, nv); f.append(t, mat, bar, num); if (cl === 'nossa') { cal.append(el('em', '', 'Calor')); for (let i = 0; i < R.CALOR_MAX; i++) cal.append(el('u')); f.append(cal); } return { f, nome, mat, nv, en, num, cal, bar }; };
  const fn = ficha('nossa'), fd = ficha('dele'), filaEl = el('div', 'fila'); arena.append(cv, fn.f, fd.f, filaEl);
  const msg = el('p', 'msg'); msg.setAttribute('aria-live', 'polite'); const menu = el('div', 'menu'); raiz.replaceChildren(arena, msg, menu);

  let L = null, aoFim = null, vel = 1, ligada = false, T = 0, ult = 0, treme = 0, clarao = 0, nums = [], pts = [];
  const novoAtor = (lado) => ({ lado, x: lado === 'nosso' ? 104 : 296, y: lado === 'nosso' ? 274 : 262, dx: lado === 'nosso' ? -200 : 200, alvo: 0, q: 0, branco: 0, some: 1, linha: 0, visto: 0, vida: 0 });
  let A = { nosso: novoAtor('nosso'), dele: novoAtor('dele') };
  let apressa = false; arena.onclick = () => { apressa = true; };
  const dorme = (ms) => new Promise((ok) => setTimeout(ok, (apressa ? ms * .3 : ms) / vel));
  const un = (l) => (l === 'nosso' ? R.nosso(L) : L.ini);

  // ── desenho ──
  const pinta = () => {
    const tx = treme > 0 ? Math.round((Math.random() * 2 - 1) * treme * 14) : 0, ty = treme > 0 ? Math.round((Math.random() * 2 - 1) * treme * 9) : 0;
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(praca, 0, 0); g.setTransform(1, 0, 0, 1, tx, ty); g.drawImage(praca, 0, 0);
    for (const a of [A.dele, A.nosso]) {
      const u = L && un(a.lado), px = Math.round(a.x + a.dx), q = a.q === 0 ? (Math.floor(T * 1.1 + (a.lado === 'dele' ? 1.4 : 0)) % 4 === 3 && T % 1 < .14 ? 4 : Math.floor(T * 4) % 4) : a.q;
      g.globalAlpha = .55 * a.some; g.fillStyle = '#221e30'; g.beginPath(); g.ellipse(px, a.y - 2, a.linha === 8 || a.linha === 11 || a.linha === 1 ? 40 : 30, 9, 0, 0, 7); g.fill(); g.globalAlpha = a.some;
      if (a.branco > 0 && (a.branco > .9 || Math.floor(T * 22) % 2)) g.drawImage(branco(a.linha, q), px - C / 2, a.y - CHAO);
      else {
        g.drawImage(folha, q * C, a.linha * C, C, C, px - C / 2, a.y - CHAO, C, C);
        if (u && a.lado === 'nosso') { const de = u.linha, tot = u.ref.rachas + u.ref.emendas; for (let n = 0; n < tot; n++) for (const [x, y] of caminho(de, n)) if (cheio(de, q, x, y)) { g.fillStyle = n < u.ref.emendas ? '#ffd84c' : '#1c1024'; g.fillRect(px - C / 2 + x, a.y - CHAO + y, 2, 1); } }
      }
      g.globalAlpha = 1;
      if (u && u.queima && Math.random() < .5) pts.push({ x: px + (Math.random() - .5) * 70, y: a.y - Math.random() * 60, vx: 0, vy: -50, g: 0, t: 0, v: .6, r: 2, c: CORES.luz });
      if (u && u.fervendo && Math.random() < .7) pts.push({ x: px - 40 + Math.random() * 60, y: a.y - 85, vx: (Math.random() - .5) * 40, vy: -70, g: 0, t: 0, v: .8, r: 3.4, c: ['#fff', '#f0e8e0', '#d0c8d0', '#a8a0b0'] });
    }
    for (const p of pts) { if (p.t < 0) continue; const k2 = p.t / p.v; g.fillStyle = p.c[Math.min(p.c.length - 1, Math.floor(k2 * p.c.length))]; const r = Math.max(1, Math.round(p.r * (1 - k2 * .5))); g.fillRect(Math.round(p.x - r / 2), Math.round(p.y - r / 2), r + (p.lon ?? 0), r); }
    if (clarao > 0) { g.globalAlpha = Math.min(.7, clarao); g.fillStyle = '#fff6d8'; g.fillRect(-20, -20, AW + 40, AH + 40); g.globalAlpha = 1; }
    g.textAlign = 'center'; g.lineJoin = 'round';
    for (const n of nums) { const s = n.t < .12 ? 1.5 : 1, y = n.y - Math.min(1, n.t * 3) * 26; g.font = `400 ${Math.round(n.tam * 1.35 * s)}px "Jersey 15",monospace`; g.lineWidth = 5; g.strokeStyle = '#1c1024'; g.strokeText(n.s, n.x, y); g.fillStyle = n.cor; g.fillText(n.s, n.x, y); }
    g.setTransform(1, 0, 0, 1, 0, 0);
  };
  const laco = (t) => {
    if (!ligada) return; const dt = Math.min(.05, (t - ult) / 1000 || 0) * vel; ult = t; T += dt; treme = Math.max(0, treme - dt * 2.2); clarao = Math.max(0, clarao - dt * 2);
    for (const a of [A.nosso, A.dele]) { a.dx += (a.alvo - a.dx) * Math.min(1, dt * 13); a.branco = Math.max(0, a.branco - dt); }
    for (let i = pts.length; i--;) { const p = pts[i]; p.t += dt; if (p.t < 0) continue; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > p.v) pts.splice(i, 1); }
    for (let i = nums.length; i--;) if ((nums[i].t += dt) > 1.1) nums.splice(i, 1);
    pinta(); requestAnimationFrame(laco);
  };
  const numero = (l, s, cor = '#fff', tam = 24) => nums.push({ x: A[l].x + (Math.random() * 16 - 8), y: A[l].y - 74, s: String(s), cor, tam, t: 0 });
  const estoura = (l, mat, n = 34) => { const a = A[l]; for (let i = 0; i < n; i++) { const k2 = Math.random() * 6.283, v = 50 + Math.random() * 150; pts.push({ x: a.x, y: a.y - 42, vx: Math.cos(k2) * v, vy: Math.sin(k2) * v - 40, g: 260, t: 0, v: .35 + Math.random() * .4, r: 3 + Math.random() * 4, c: CORES[mat] }); } };
  // cada material viaja do seu jeito até o alvo
  const lanca = (de, para, mat, forte) => { const a = A[de], b = A[para], s = Math.sign(b.x - a.x), n = forte ? 90 : 44; for (let i = 0; i < n; i++) { const t0 = i / n * .34, d = .34, x = a.x + s * 38, y = a.y - 46, X = b.x - s * 8 + (Math.random() - .5) * 26, Y = b.y - 44 + (Math.random() - .5) * 34;
    if (mat === 'vidro') { pts.push({ x: b.x + (i / n - .5) * 100, y: b.y + 2, vx: 0, vy: -130 - Math.random() * 190, g: 500, t: -t0, v: .5, r: 5 + Math.random() * 4, c: CORES.vidro }); continue; }
    const arco = mat === 'barro' ? 420 : mat === 'madeira' ? 260 : 0; pts.push({ x, y, vx: (X - x) / d, vy: (Y - y) / d - arco * d / 2, g: arco, t: -t0, v: d, r: (mat === 'luz' ? 5 + i / n * 8 : 4 + Math.random() * 3) * (forte ? 1.25 : 1), lon: mat === 'la' || mat === 'ferro' ? 6 : 0, c: CORES[mat] }); } };

  // ── fichas e fila ──
  const mostra = () => {
    for (const [f, u, a] of [[fn, R.nosso(L), A.nosso], [fd, L.ini, A.dele]]) { f.nome.textContent = u.nome; f.nv.textContent = 'Nv ' + u.nivel; f.mat.textContent = R.MATERIAIS[u.mat].nome; f.mat.dataset.m = u.mat; const p = a.vida / u.max; f.en.style.width = Math.max(0, p * 100) + '%'; f.en.style.background = p > .5 ? '#5ad46c' : p > .22 ? '#f8c848' : '#f0523c'; f.num.textContent = `${a.vida} / ${u.max}`; }
    const u = R.nosso(L); [...fn.cal.querySelectorAll('u')].forEach((c, i) => { c.className = u.queima ? 'q' : i < u.calor ? 'c' : ''; });
    filaEl.replaceChildren(...R.fila(L).map((q, i) => { const s = el('span', q + (i ? '' : ' ja'), q === 'nosso' ? u.nome.slice(0, 3) : L.ini.nome.slice(0, 3)); return s; }));
  };
  const conta = async (ev) => {
    for (const e of ev) {
      const a = e.alvo && A[e.alvo];
      if (e.tipo === 'golpe') { const eu = A[e.quem], ou = e.quem === 'nosso' ? 'dele' : 'nosso', s = e.quem === 'nosso' ? 1 : -1; msg.textContent = `${e.nome} usa ${e.golpe}!`; eu.q = 5; eu.alvo = -10 * s; await dorme(380); eu.q = 6; const gg = R.GOLPES[e.id]; if (e.apoio) { eu.alvo = 0; eu.branco = .35; await dorme(420); } else if (gg.calor || gg.poder > 40) { eu.alvo = 14 * s; lanca(e.quem, ou, e.mat, gg.poder > 38); if (gg.poder > 38) treme = .5; await dorme(480); } else { eu.alvo = 128 * s; await dorme(230); } }
      if (e.tipo === 'dano') { const m = ev.filter((x) => x.tipo === 'golpe').pop(); a.vida = e.vida; a.q = 7; a.branco = .16; treme = e.forte ? .55 : .25; estoura(e.alvo, m?.mat ?? 'barro', e.forte ? 60 : 30); numero(e.alvo, e.n, e.forte ? '#ffe060' : e.fraco ? '#b8b8c8' : '#fff', e.forte ? 32 : 25); mostra(); if (e.forte) msg.textContent = 'Material forte! O golpe pegou em cheio.'; if (e.fraco) msg.textContent = 'O material resiste a esse golpe.'; if (e.guarda) msg.textContent = 'A casca segurou metade do golpe.'; await dorme(560); A.nosso.alvo = A.dele.alvo = 0; A.nosso.q = A.dele.q = 0; await dorme(180); }
      if (e.tipo === 'cura') { a.vida = e.vida; numero(e.alvo, '+' + e.n, '#8cf09c'); mostra(); await dorme(420); }
      if (e.tipo === 'calor') { mostra(); await dorme(140); }
      if (e.tipo === 'texto' || e.tipo === 'item') { A.nosso.q = A.dele.q = 0; A.nosso.alvo = A.dele.alvo = 0; msg.textContent = e.t; await dorme(820); }
      if (e.tipo === 'pista') { msg.textContent = `Pista ${e.k} de 3 · ${e.t}`; A.dele.branco = .3; await dorme(1900); if (e.k === 3) { msg.textContent = 'Lia acha que sabe quem ele era. Dá para tentar consertar!'; await dorme(1300); } }
      if (e.tipo === 'racha') { treme = .6; clarao = .5; msg.textContent = e.fora ? `${e.nome} rachou e saiu da luta.` : `Calor demais! ${e.nome} ganhou uma rachadura.`; numero('nosso', 'crac!', '#ff9c74', 26); if (e.fora) { A.nosso.q = 7; for (let i = 0; i < 12; i++) { A.nosso.some = 1 - i / 12; await dorme(45); } A.nosso.some = 0; } await dorme(900); }
      if (e.tipo === 'troca') { A.nosso.alvo = -220; if (A.nosso.some) await dorme(260); const u = R.nosso(L); Object.assign(A.nosso, { linha: u.linha, vida: u.vida, dx: -220, alvo: 0, some: 1, q: 0 }); msg.textContent = `Vai, ${e.nome}!`; mostra(); await dorme(520); }
      if (e.tipo === 'queima') { msg.textContent = `${e.de} volta ao fogo...`; const de = A.nosso.linha, para = R.nosso(L).linha; for (let i = 0; i < 16; i++) { A.nosso.linha = i % 2 ? para : de; A.nosso.branco = 1; for (let j = 0; j < 7; j++) { const an = Math.random() * 6.283; pts.push({ x: A.nosso.x + Math.cos(an) * 80, y: A.nosso.y - 40 + Math.sin(an) * 60, vx: -Math.cos(an) * 190, vy: -Math.sin(an) * 140, g: 0, t: 0, v: .4, r: 4, c: CORES.luz }); } await dorme(150 - i * 6); } A.nosso.linha = para; A.nosso.branco = 0; A.nosso.vida = e.vida; clarao = 1; treme = .6; estoura('nosso', 'luz', 90); msg.textContent = `Segunda Queima! Agora é ${e.nome}!`; mostra(); await dorme(1100); }
      if (e.tipo === 'apaga') { A.nosso.branco = .5; await dorme(250); A.nosso.linha = R.nosso(L).linha; msg.textContent = `O fogo baixou. ${e.nome} voltou, bem frio.`; mostra(); await dorme(900); }
      if (e.tipo === 'fim') await acaba(e.como);
    }
    if (L) { A.nosso.vida = R.nosso(L).vida; mostra(); }
  };

  // ── escolhas ──
  const escolhe = (ops, cl = '') => new Promise((ok) => { menu.className = 'menu ' + cl; menu.replaceChildren(...ops.map((o, i) => { const b = el('button', o.cl ?? ''); b.type = 'button'; b.append(el('strong', '', o.t)); if (o.s) b.append(el('small', '', o.s)); if (o.m) { b.dataset.m = o.m; } b.disabled = !!o.nao; b.onclick = () => { menu.replaceChildren(); apressa = false; ok(o.v); }; b.dataset.k = i + 1; return b; })); });
  const tecla = (e) => { if (!ligada || e.ctrlKey || e.metaKey || e.altKey) return; const n = Number(e.key); if (n) { const b = menu.querySelector(`button[data-k="${n}"]`); if (b && !b.disabled) { e.preventDefault(); b.click(); } } };
  addEventListener('keydown', tecla);
  const minhaVez = async () => {
    for (;;) {
      const u = R.nosso(L); mostra(); msg.textContent = `O que ${u.nome} faz?`;
      const dica = (id) => { const x = R.GOLPES[id]; if (!x.poder) return x.diz; const e = R.encaixe(x.mat, L.ini.mat), v = R.vaiRachar(L, id); return `${R.MATERIAIS[x.mat].nome} · força ${x.poder}${x.calor && !u.queima ? ` · calor +${x.calor}` : ''}${e > 1 ? ' · forte!' : e < 1 ? ' · fraco' : ''}${v ? ' · VAI RACHAR' : ''}`; };
      const ops = R.golpesDe(L).map((id) => ({ t: R.GOLPES[id].nome, s: dica(id), m: R.GOLPES[id].mat, cl: R.vaiRachar(L, id) ? 'risco' : '', v: { tipo: 'golpe', id } }));
      if (R.podeQueimar(L)) ops.unshift({ t: 'Segunda Queima!', s: `Vira ${R.FEITOS[u.id].queima.nome} por 3 turnos e ainda golpeia`, cl: 'fogo', v: { tipo: 'queimar' } });
      ops.push({ t: 'Trocar', s: 'Gasta a vez; no banco esfria', cl: 'aux', v: 'trocar', nao: L.lado.filter((o) => !o.fora).length < 2 }, { t: 'Mão da Lia', s: `${L.itens.agua + L.itens.unguento} itens`, cl: 'aux', v: 'item', nao: !(L.itens.agua + L.itens.unguento) }, { t: 'Consertar', s: R.podeConsertar(L) ? 'Dizer quem ele era' : `Pistas: ${L.ini.pistas} de 3`, cl: 'aux' + (R.podeConsertar(L) ? ' brilha' : ''), v: 'consertar', nao: !R.podeConsertar(L) }, { t: 'Fugir', s: 'Volta para a vila', cl: 'aux', v: 'fugir' });
      let v = await escolhe(ops);
      if (v === 'fugir') { L.fim = 'fugiu'; return; }
      if (v === 'trocar') { v = await troca(true); if (!v) continue; }
      if (v === 'item') { v = await escolhe([...Object.entries(R.ITENS).map(([id, x]) => ({ t: `${x.nome} ×${L.itens[id]}`, s: x.diz, nao: !L.itens[id] || (id === 'agua' ? !u.calor || !!u.queima : u.vida >= u.max), v: { tipo: 'item', id } })), { t: 'Voltar', cl: 'aux', v: null }]); if (!v) continue; }
      if (v === 'consertar') { const D = R.DESFEITOS[L.ini.id]; msg.replaceChildren(el('strong', '', 'Quem era ele?'), ...D.pistas.map((p) => el('span', 'pista', p))); const op = [D.era, ...D.erradas].map((t) => ({ t: t[0].toUpperCase() + t.slice(1), v: { tipo: 'consertar', certo: t === D.era }, o: Math.random() })).sort((a, b) => a.o - b.o); v = await escolhe([...op, { t: 'Ainda não sei', cl: 'aux', v: null }]); if (!v) continue; }
      await conta(R.age(L, v)); if (v.tipo === 'queimar') continue; return;
    }
  };
  const troca = (volta) => { msg.textContent = 'Quem entra?'; return escolhe([...L.lado.map((o, i) => ({ t: o.nome, s: o.fora ? 'rachado' : `${o.vida}/${o.max} de vida · calor ${o.calor} · ${R.MATERIAIS[o.mat].nome}`, m: o.mat, nao: o.fora || i === L.ativo, v: { tipo: 'trocar', i } })), ...(volta ? [{ t: 'Voltar', cl: 'aux', v: null }] : [])]); };
  const acaba = async (como) => {
    const D = R.DESFEITOS[L.ini.id];
    if (como === 'quebrou') { A.dele.q = 7; estoura('dele', L.ini.mat, 80); msg.textContent = `${D.nome} se desfez em pedaços.`; for (let i = 0; i < 14; i++) { A.dele.some = 1 - i / 14; await dorme(50); } A.dele.some = 0; await dorme(700); }
    if (como === 'consertou') { msg.textContent = `Lia segura firme e diz: "Você era ${D.era}."`; for (let i = 0; i < 18; i++) { A.dele.branco = 1; A.dele.linha = D.linha + (i % 2 ? 3 : 0); if (i % 3 === 0) estoura('dele', 'luz', 14); await dorme(100); } A.dele.linha = D.linha + 3; A.dele.branco = 0; clarao = 1; L.ini.nome = D.volta; mostra(); msg.textContent = `${D.volta}: "${D.fala}"`; await dorme(2600); }
    if (como === 'perdeu') { msg.textContent = 'O time inteiro rachou. Lia volta para a vila com os três no colo.'; await dorme(1800); }
  };
  const premio = async (time) => {
    const D = R.DESFEITOS[L.ini.id], xp = Math.round(D.xp * (L.fim === 'consertou' ? 1.25 : 1));
    for (const f of time) {
      const d = R.FEITOS[f.id], r = R.ganha(f, xp); if (!r.niveis.length) continue;
      msg.textContent = `${d.nome} chegou ao nível ${f.nivel}!`; await escolhe([{ t: 'Continuar', s: r.aprendeu.map((i) => 'Aprendeu ' + R.GOLPES[i].nome).join(' · ') || 'Mais vida, força e defesa', v: 1 }], 'um');
      for (const novo of r.escolher) { const x = R.GOLPES[novo]; msg.textContent = `${d.nome} quer aprender ${x.nome} (${R.MATERIAIS[x.mat].nome}, força ${x.poder}, calor +${x.calor}). Só cabem quatro. Qual sai?`; const v = await escolhe([...f.golpes.map((i) => ({ t: R.GOLPES[i].nome, s: R.GOLPES[i].poder ? `${R.MATERIAIS[R.GOLPES[i].mat].nome} · força ${R.GOLPES[i].poder}` : R.GOLPES[i].diz, m: R.GOLPES[i].mat, v: i })), { t: 'Não aprender', cl: 'aux', v: null }]); if (v) f.golpes[f.golpes.indexOf(v)] = novo; }
      if (r.queima) { msg.textContent = `${d.nome} já aguenta a Segunda Queima! Com o Calor cheio, ele vira ${d.queima.nome} no meio da luta.`; await escolhe([{ t: 'Continuar', v: 1 }], 'um'); }
    }
    return xp;
  };
  const roda = async (time) => {
    const D = R.DESFEITOS[L.ini.id]; msg.textContent = `${D.nome} apareceu! Ele esqueceu quem era.`; menu.replaceChildren(); mostra(); await dorme(1300);
    while (!L.fim) {
      if (L.precisaTrocar) { const v = await troca(false); await conta(R.age(L, v)); continue; }
      if (R.vezDe(L) === 'dele') await conta(R.ageInimigo(L)); else await minhaVez();
    }
    const como = L.fim; if (como === 'quebrou' || como === 'consertou') { await premio(time); msg.textContent = como === 'consertou' ? `${D.volta} vai morar na vila.` : 'Vocês venceram. Os cacos ficaram no chão.'; await escolhe([{ t: 'Voltar para a vila', v: 1 }], 'um'); }
    ligada = false; const f = aoFim; aoFim = null; f(como);
  };
  return {
    abre(id, time, fim) { L = R.criaLuta(time, id); aoFim = fim; A = { nosso: novoAtor('nosso'), dele: novoAtor('dele') }; A.nosso.linha = R.nosso(L).linha; A.nosso.vida = R.nosso(L).vida; A.dele.linha = L.ini.linha; A.dele.vida = L.ini.vida; nums = []; pts = []; apressa = false; ligada = true; ult = performance.now(); requestAnimationFrame(laco); void roda(time); },
    get luta() { return L; }, set vel(v) { vel = v; }, get aberta() { return ligada; },
  };
}
