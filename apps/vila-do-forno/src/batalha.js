// A LUTA NO PRÓPRIO CENÁRIO: conta, um por um, os acontecimentos que saem de regras.js. Quem pinta os bichos é o mundo.js;
// aqui ficam os golpes, as partículas, as fichas, a fila das vezes e as escolhas
import * as R from './regras.js';
import { el, diz, limpa, escolhe, botoes, segue } from './ui.js';
export const CORES = { terra: ['#ffe0b0', '#e09a5c', '#b8683a', '#7c3c2c'], folha: ['#f0ffb0', '#a8e060', '#54a044', '#2c6038'], luz: ['#ffffff', '#fff4b0', '#ffd860', '#c89cff'], fogo: ['#fffbd0', '#ffe060', '#ffa02c', '#f0501c'], agua: ['#ffffff', '#a8f0ff', '#48a8f0', '#2c5cc8'], ceu: ['#ffffff', '#fffbc0', '#a8d0ff', '#6080e0'] };

export function criaBatalha(arena, tela) {
  const ladoN = el('div', 'fichas nossa'), ladoD = el('div', 'fichas dele'), filaEl = el('div', 'fila'); arena.replaceChildren(ladoN, ladoD, filaEl);
  let L = null, vel = 1, T = 0, treme = 0, clarao = 0, nums = [], pts = [], A = [], fichas = [], apressa = false, mira = null, ativo = -1;
  const dorme = (ms) => new Promise((ok) => setTimeout(ok, (apressa ? ms * 0.3 : ms) / vel));
  // cada ator é um bicho do mundo.js com: q quadro forçado · branco clarão · some 0..1 · ox, oy deslocamento na tela · tx, ty para onde vai · x, y na tela
  const alto = (a) => (a.fig % 2 && a.fig < 24 ? 56 : 41);
  const seta = (g, x, y, cor) => { const b = Math.round(Math.sin(T * 6) * 2); for (const [c, r] of [['#1c1024', 7], [cor, 4]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - r, y + b - r * 0.7); g.lineTo(x + r, y + b - r * 0.7); g.lineTo(x, y + b + r * 0.8); g.fill(); } };
  const passo = (dt) => {
    dt *= vel; T += dt; treme = Math.max(0, treme - dt * 2.2); clarao = Math.max(0, clarao - dt * 2);
    for (const a of A) { a.ox += (a.tx - a.ox) * Math.min(1, dt * 13); a.oy += (a.ty - a.oy) * Math.min(1, dt * 13); a.branco = Math.max(0, a.branco - dt); a.pulo = a.salta ? Math.round(Math.abs(Math.sin(T * 5 + a.fig)) * 6) : 0; }
    for (let i = pts.length; i--;) { const p = pts[i]; p.t += dt; if (p.t < 0) continue; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > p.v) pts.splice(i, 1); }
    for (let i = nums.length; i--;) if ((nums[i].t += dt) > 1.1) nums.splice(i, 1);
  };
  const porCima = (g, AW, AH) => { // depois que o mundo pintou o cenário e os bichos
    g.textAlign = 'center'; g.lineJoin = 'round';
    for (const a of A) {
      const u = L?.u[a.k]; if (!u) continue;
      if (a.vida <= 0 && u.nosso) { g.font = '16px "Jersey 15",monospace'; g.fillStyle = '#fff8d8'; g.strokeStyle = '#1c1024'; g.lineWidth = 3; const z = (T * 0.7 + a.k * 0.3) % 1; g.strokeText('z', a.x + 12 + z * 6, a.y - 30 - z * 14); g.fillText('z', a.x + 12 + z * 6, a.y - 30 - z * 14); continue; } if (a.vida <= 0) continue;
      if ((u.ef.escudo || u.ef.defende || u.ef.provoca || u.ef.espelho) && !a.q) { g.strokeStyle = u.ef.espelho ? '#d8b0ff' : u.ef.provoca ? '#ffd84c' : '#a8f0ff'; g.lineWidth = 2; g.globalAlpha = 0.6 + 0.3 * Math.sin(T * 4); g.beginPath(); g.ellipse(a.x, a.y - alto(a) * 0.4, alto(a) * 0.5, alto(a) * 0.55, 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
      if (a.k === ativo) seta(g, a.x, a.y - alto(a) - 4, '#ffd84c'); else if (mira?.includes(a.k)) seta(g, a.x, a.y - alto(a) - 4, u.nosso ? '#8cf09c' : '#ff7860');
    }
    for (const p of pts) { if (p.t < 0) continue; const k = p.t / p.v, r = Math.max(1, Math.round(p.r * (1 - k * 0.5))); g.fillStyle = p.c[Math.min(p.c.length - 1, Math.floor(k * p.c.length))]; if (p.raio) { let x = p.x, s = p.raio; for (let y = p.y; y > -4; y -= 6) { s = (s * 9301 + 49297) % 233280; x += (s / 233280 - 0.5) * 10; g.fillRect(Math.round(x) - 1, Math.round(y) - 6, k < 0.4 ? 3 : 1, 7); } continue; } g.fillRect(Math.round(p.x - r / 2), Math.round(p.y - r / 2), r, r); }
    if (clarao > 0) { g.globalAlpha = Math.min(0.7, clarao); g.fillStyle = '#fff6d8'; g.fillRect(0, 0, AW, AH); g.globalAlpha = 1; }
    for (const n of nums) { const y = n.y - Math.min(1, n.t * 3) * 18; g.font = `${Math.round(n.tam * (n.t < 0.12 ? 1.4 : 1))}px "Jersey 15",monospace`; g.lineWidth = 4; g.strokeStyle = '#1c1024'; g.strokeText(n.s, n.x, y); g.fillStyle = n.cor; g.fillText(n.s, n.x, y); }
  };
  const numero = (a, s, cor = '#fff', tam = 24) => nums.push({ x: a.x + Math.random() * 8 - 4, y: a.y - 40, s: String(s), cor, tam, t: 0 });
  const estoura = (a, e, n = 22) => { for (let i = 0; i < n; i++) { const k = Math.random() * 6.283, v = 30 + Math.random() * 90; pts.push({ x: a.x, y: a.y - 20, vx: Math.cos(k) * v, vy: Math.sin(k) * v - 30, g: 200, t: 0, v: 0.35 + Math.random() * 0.35, r: 2 + Math.random() * 3, c: CORES[e] }); } };
  const brilha = (a, e, n = 22) => { for (let i = 0; i < n; i++) pts.push({ x: a.x + (Math.random() - 0.5) * 38, y: a.y - Math.random() * 14, vx: 0, vy: -30 - Math.random() * 45, g: 0, t: -Math.random() * 0.3, v: 0.7, r: 2 + Math.random() * 2, c: CORES[e] }); };
  // cada elemento chega do seu jeito
  const lanca = (a, b, e, forte) => {
    const n = forte ? 60 : 30, l = Math.hypot(b.x - a.x, b.y - a.y) || 1, sx = (b.x - a.x) / l, sy = (b.y - a.y) / l;
    if (e === 'ceu') { for (let i = 0; i < (forte ? 5 : 3); i++) pts.push({ raio: 1 + Math.random() * 9999, x: b.x + (Math.random() - 0.5) * 24, y: b.y - 4, vx: 0, vy: 0, g: 0, t: -0.1 - i * 0.08, v: 0.22, r: 2, c: CORES.ceu }); return; }
    for (let i = 0; i < n; i++) {
      const t0 = (i / n) * 0.3, d = 0.32, x = a.x + sx * 18, y = a.y - 22 + sy * 10, X = b.x + (Math.random() - 0.5) * 18, Y = b.y - 20 + (Math.random() - 0.5) * 20;
      if (e === 'agua') { pts.push({ x: b.x + (i / n - 0.5) * 52, y: b.y + 2, vx: (Math.random() - 0.5) * 20, vy: -80 - Math.random() * 120, g: 360, t: -t0, v: 0.5, r: 3 + Math.random() * 3, c: CORES.agua }); continue; }
      const arco = e === 'terra' ? 340 : e === 'folha' ? 200 : 0; pts.push({ x, y, vx: (X - x) / d, vy: (Y - y) / d - (arco * d) / 2, g: arco, t: -t0, v: d, r: (e === 'fogo' ? 3 + (i / n) * 5 : 2 + Math.random() * 3) * (forte ? 1.2 : 1), c: CORES[e] });
    }
  };

  // ── fichas e a fila das vezes ──
  const montaFichas = () => { fichas = L.u.map((u) => { const f = el('div', 'ficha'), nome = el('b'), nv = el('span'), barra = el('span', 'vida'), en = el('span'), num = el('small'), pe = el('div', 'pe'); f.dataset.e = u.el; barra.append(en); const t = el('div', 'topo'); t.append(nome, nv); f.append(t, barra, pe); if (u.nosso) f.append(num); (u.nosso ? ladoN : ladoD).append(f); return { f, nome, nv, en, num, pe }; }); };
  const mostra = () => {
    L.u.forEach((u, i) => { const f = fichas[i], a = A[i], p = Math.max(0, a.vida / u.max); f.nome.textContent = u.nome; f.nv.textContent = 'Nv ' + u.nivel; f.en.style.width = p * 100 + '%'; f.en.dataset.n = p > 0.5 ? 'a' : p > 0.22 ? 'b' : 'c'; f.num.textContent = `${a.vida}/${u.max}`; f.f.classList.toggle('fora', a.vida <= 0); f.f.classList.toggle('ja', i === ativo);
      if (u.nosso) f.pe.replaceChildren(...Array.from({ length: R.FOLEGO_MAX }, (_, k) => el('u', k < u.folego ? 'c' : ''))); else { const x = R.GOLPES[u.plano.id], b = u.plano.alvo === null ? null : L.u[u.plano.alvo], casco = L.u.find((o) => o.nosso && o.ef.provoca); f.pe.textContent = a.vida <= 0 ? 'foi descansar' : `${x.nome} → ${x.alvo === 'todos' ? 'os três' : x.alvo === 'um' && casco ? casco.nome : b?.nome ?? ''}`; f.pe.classList.toggle('forte', !!x.forte && a.vida > 0); } });
    filaEl.replaceChildren(el('em', '', 'Vez'), ...(L.fim ? [] : R.fila(L)).map((u, i) => el('span', (u.nosso ? 'nosso' : 'dele') + (i ? '' : ' ja'), u.nome.replace(/^(\S{3})\S*( \d)?$/, '$1$2'))));
  };
  const conta = async (ev) => {
    for (let i = 0; i < ev.length; i++) {
      const e = ev[i], a = A[e.k];
      if (e.tipo === 'golpe') {
        const x = R.GOLPES[e.id]; diz(`${e.nome} usa ${x.nome}!`); const b0 = A[e.alvos[0]], dl = Math.hypot(b0.x - a.x, b0.y - a.y) || 1, sx = b0 === a ? 0 : (b0.x - a.x) / dl, sy = b0 === a ? 0 : (b0.y - a.y) / dl; a.q = 13; a.tx = -6 * sx; a.ty = -6 * sy; await dorme(330); a.q = 14;
        if (!x.poder) { a.tx = a.ty = 0; for (const k of e.alvos) brilha(A[k], x.cura ? 'folha' : x.el); await dorme(420); } else if (x.custo || x.forte || x.alvo === 'todos') { a.tx = 9 * sx; a.ty = 9 * sy; const f = x.poder >= 28; for (const k of e.alvos) lanca(a, A[k], x.el, f); if (f) treme = 0.4; await dorme(430); } else { a.tx = b0.x - a.x - 24 * sx; a.ty = b0.y - a.y - 24 * sy; await dorme(240); }
      }
      if (e.tipo === 'dano') {
        a.vida = e.vida; a.q = 13; a.branco = 0.16; a.ox += a.nosso ? -7 : 7; treme = Math.max(treme, e.forte ? 0.45 : 0.2); estoura(a, e.el, e.forte ? 40 : 20); numero(a, e.n, e.forte ? '#ffe060' : e.resiste ? '#c8c8d8' : '#fff', e.forte ? 32 : 24); mostra();
        if (e.forte) diz('Acertou em cheio! O elemento ajudou.'); else if (e.meio) diz('A proteção segurou metade.'); else if (e.resiste) diz('O elemento resistiu.');
        const junto = ev.slice(i + 1).find((o) => o.tipo === 'dano' || o.tipo === 'texto'); if (junto?.tipo === 'dano') { await dorme(130); continue; }
        await dorme(500); for (const o of A) { if (!o.foi) o.tx = o.ty = 0; if (o.vida > 0) o.q = 0; } await dorme(170);
      }
      if (e.tipo === 'cansou') { if (L.u[e.k].nosso) { a.q = 12; a.sentou = true; diz(`${e.nome} cansou e sentou.`); } else { a.foi = true; a.q = 0; a.tx = 60; const some = async () => { for (let k = 0; k < 10; k++) { a.some = 1 - k / 10; await dorme(50); } a.some = 0; }; void some(); diz(`${e.nome} foi descansar no mato.`); } mostra(); await dorme(620); }
      if (e.tipo === 'cura') { a.vida = e.vida; if (e.n) { numero(a, '+' + e.n, '#8cf09c'); brilha(a, 'folha', 14); } mostra(); await dorme(260); }
      if (e.tipo === 'efeito') { numero(a, e.t, e.bom ? '#a8f0ff' : '#d8b0ff', 18); mostra(); await dorme(200); }
      if (e.tipo === 'acorda') { a.sentou = false; a.q = 0; a.branco = 0.3; }
      if (e.tipo === 'texto') { diz(e.t); await dorme(700); }
    }
    L.u.forEach((u, i) => { A[i].vida = u.vida; if (u.vida > 0) A[i].q = 0; if (!A[i].foi) A[i].tx = A[i].ty = 0; }); mostra(); await dorme(160);
  };

  // ── as escolhas ──
  let clicado = null; tela.addEventListener('click', (ev) => { if (!L) return; apressa = true; if (!clicado) return; const r = tela.getBoundingClientRect(), x = ((ev.clientX - r.left) * tela.width) / r.width, y = ((ev.clientY - r.top) * tela.height) / r.height; let m = null; for (const a of A) { if (!clicado.ks.includes(a.k)) continue; const d = Math.hypot(a.x - x, a.y - 22 - y); if (d < 34 && (!m || d < m[0])) m = [d, a.k]; } if (m) clicado.f(m[1]); });
  const aponta = (lista, sobre, titulo) => new Promise((ok) => {
    mira = lista.map((u) => u.k); diz(titulo); const fim = (k) => { mira = null; clicado = null; limpa(); ok(k); }; clicado = { ks: mira, f: fim };
    botoes([...lista.map((u) => ({ t: u.nome, s: sobre(u), el: u.el, barra: u.vida / u.max, foto: u.fig, v: u.k })), { t: 'Voltar', cl: 'aux', v: null }], fim, 'tres');
  });
  const minhaVez = async (u) => {
    for (;;) {
      mostra(); diz(`O que ${u.nome} faz?`);
      const ops = u.golpes.map((id) => { const x = R.GOLPES[id]; return { t: x.nome, s: (x.poder ? `${R.ELEMENTOS[x.el].nome} ${x.poder}${x.alvo === 'todos' ? ' nos três' : ''}. ` : '') + x.diz, el: x.el, custo: x.custo, nao: !R.podeUsar(u, id), v: { tipo: 'golpe', id } }; });
      const tem = Object.values(L.itens).reduce((a, b) => a + b, 0);
      ops.push({ t: 'Proteger', s: 'Metade do dano até a próxima vez.', custo: 0, cl: 'aux', v: { tipo: 'defender' } }, { t: 'Mochila', s: `${tem} ${tem === 1 ? 'item' : 'itens'}`, cl: 'aux', nao: !tem, v: 'item' }, { t: 'Sair da luta', s: 'Volta para a estrada.', cl: 'aux', v: { tipo: 'fugir' } });
      let v = await escolhe(ops, 'golpes'); apressa = false;
      if (v === 'item') { diz('O que usar?'); const id = await escolhe([...Object.entries(R.ITENS).map(([k, x]) => ({ t: `${x.nome} ×${L.itens[k] ?? 0}`, s: x.diz, nao: !L.itens[k] || !R.alvosItem(L, k).length, v: k })), { t: 'Voltar', cl: 'aux', v: null }], 'tres'); if (!id) continue; const k = await aponta(R.alvosItem(L, id), (o) => `${o.vida}/${o.max} · fôlego ${o.folego}`, 'Em quem?'); if (k === null) continue; v = { tipo: 'item', id, alvo: k }; }
      if (v.tipo === 'golpe') { const lista = R.alvosDe(L, u, v.id), x = R.GOLPES[v.id]; if (lista) { let k = lista[0].k; if (lista.length > 1) k = await aponta(lista, (o) => (x.alvo === 'aliado' ? `${o.vida}/${o.max} de vida` : `${R.ELEMENTOS[o.el].nome}${{ 1.5: ' · forte contra ele!', 0.67: ' · ele resiste' }[R.encaixe(x.el, o.el)] ?? ''}`), `${x.nome}: em quem?`); if (k === null) continue; v.alvo = k; } }
      ativo = -1; await conta(R.age(L, v)); return;
    }
  };
  const evolucao = async (a, f, antes) => { // para sempre: quem evoluiu fica evoluído
    diz(`${antes} está brilhando...`); const de = a.fig, para = R.figDe(f); a.q = 0; a.tx = a.ty = 0;
    for (let i = 0; i < 20; i++) { a.fig = i % 2 ? para : de; a.branco = 9; for (let j = 0; j < 7; j++) { const k = Math.random() * 6.283; pts.push({ x: a.x + Math.cos(k) * 56, y: a.y - 24 + Math.sin(k) * 42, vx: -Math.cos(k) * 130, vy: -Math.sin(k) * 100, g: 0, t: 0, v: 0.4, r: 3, c: CORES.luz }); } await dorme(180 - i * 6); }
    a.fig = para; a.branco = 0; clarao = 1; treme = 0.5; estoura(a, 'luz', 90); a.salta = true; diz(`${antes} evoluiu! Agora é ${R.nomeDe(f)}!`); await segue('Que lindo!'); a.salta = false;
  };
  const colhe = async () => {
    const p = R.premio(L), ns = L.u.filter((u) => u.nosso); R.guardaVida(L); for (const u of ns) { const a = A[u.k]; if (!u.vida) u.ref.vida = Math.round(u.max * 0.2); a.vida = R.vidaDe(u.ref); a.sentou = false; a.q = 0; a.salta = true; } ativo = -1; mostra(); // quem cansou levanta com um pouco de vida
    diz('Vocês venceram!'); await segue('Continuar', `+${p.xp} de experiência para cada um · +${p.moedas} moedas`); for (const a of A) a.salta = false;
    for (const u of ns) {
      const antes = u.nome, v0 = R.numeros(u.ref).map(Math.round), r = R.ganha(u.ref, p.xp); if (!r.niveis) continue; const a = A[u.k], v1 = R.numeros(u.ref).map(Math.round); a.salta = true; brilha(a, 'luz', 40); u.nivel = u.ref.nivel; u.max = R.vidaMax(u.ref); a.vida = R.vidaDe(u.ref); mostra();
      const novos = r.aprendeu.filter((id) => !(r.evoluiu && id === R.PARCEIROS[u.ref.id].evolui.golpe)); diz(`${antes} chegou ao nível ${u.ref.nivel}!`, '', R.STATUS.map((n, i) => `${n} ${v0[i]} → ${v1[i]}`).join(' · ')); await segue('Continuar', novos.length ? 'Aprendeu ' + novos.map((id) => R.GOLPES[id].nome).join(' e ') : undefined); a.salta = false;
      if (r.evoluiu) { await evolucao(a, u.ref, antes); u.nome = R.nomeDe(u.ref); u.fig = R.figDe(u.ref); mostra(); const x = R.GOLPES[R.PARCEIROS[u.ref.id].evolui.golpe]; diz(`${u.nome} aprendeu ${x.nome}!`); await segue('Continuar', x.diz); }
    }
    return p;
  };
  const luta = async (time, mato, itens, campo, heroi) => { // campo.monta() some com todo mundo e devolve os seis atores já no lugar
    L = R.criaLuta(time, mato, itens); nums = []; pts = []; mira = null; ativo = -1; apressa = false; limpa();
    const ns = [...new Set(mato.map((m) => R.MATO[m.id].nome))]; diz(`${ns.length > 1 ? ns.slice(0, -1).join(', ') + ' e ' + ns.at(-1) + ' querem' : `Três ${ns[0]}s querem`} brincar de luta!`);
    A = await campo.monta(L.u); A.forEach((a, k) => Object.assign(a, { k, nosso: k < 3, vida: L.u[k].vida, sentou: L.u[k].vida <= 0, q: L.u[k].vida > 0 ? 0 : 12, ox: 0, oy: 0, tx: 0, ty: 0, branco: 0, some: 1, salta: false, foi: false }));
    arena.hidden = false; ladoN.replaceChildren(); ladoD.replaceChildren(); montaFichas(); mostra(); for (const a of A) estoura(a, 'luz', 8); await dorme(900); diz(`${R.vez(L).nome} é mais rápido e começa.`); await dorme(700);
    while (!L.fim) { const u = R.vez(L); ativo = u.k; mostra(); if (u.nosso) await minhaVez(u); else { await dorme(260); ativo = -1; await conta(R.ageMato(L)); } }
    const como = L.fim; let p = null; if (como === 'venceu') p = await colhe(); else { R.guardaVida(L); if (como === 'perdeu') { diz(`Os três cansaram. ${heroi} leva todo mundo no colo para o Brás.`); await segue(); } }
    arena.hidden = true; L = null; A = []; return { como, moedas: p?.moedas ?? 0 };
  };
  return { luta, passo, porCima, dorme, estoura, brilha, get L() { return L; }, get treme() { return treme; }, set vel(v) { vel = v; } };
}
