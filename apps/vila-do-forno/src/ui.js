// O painel embaixo do palco, o mesmo em todo o jogo: uma frase e os botões
import { som } from './som.js';
import ICO from './ui/icones.json';
export const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const msgEl = document.getElementById('msg'), menu = document.getElementById('menu');
export const fotos = { folha: null, gente: null };
export const foto = (fig, tam = 104) => { const c = el('canvas', 'foto'); c.width = c.height = tam; c.setAttribute('aria-hidden', 'true'); if (fotos.folha) c.getContext('2d').drawImage(fotos.folha, 76 - tam / 2, (fig - 6) * 152 + 138 - tam, tam, tam, 0, 0, tam, tam); return c; };
// só o rosto, para as fichas pequenas: onde ele fica em cada retrato (centro x, centro y, lado), da figura 6 à 39
const ROSTO = [[86, 80, 46], [92, 76, 56], [90, 92, 46], [92, 90, 50], [82, 88, 46], [80, 84, 54], [92, 112, 42], [98, 102, 54], [92, 104, 42], [88, 98, 50], [82, 104, 44], [88, 94, 54], [76, 84, 50], [90, 80, 56], [80, 88, 44], [80, 80, 54], [82, 96, 46], [88, 84, 56], [80, 106, 48], [76, 88, 46], [78, 92, 50], [82, 102, 50], [82, 100, 46], [80, 88, 52], [90, 92, 48], [90, 86, 54], [92, 104, 46], [90, 104, 52], [80, 92, 50], [84, 92, 48], [88, 110, 46], [92, 100, 64], [92, 108, 46], [82, 84, 50]];
export const rosto = (fig) => { const [x, y, l] = ROSTO[fig - 6], c = el('canvas', 'foto cara'); c.width = c.height = l; c.setAttribute('aria-hidden', 'true'); if (fotos.folha) c.getContext('2d').drawImage(fotos.folha, x - l / 2, (fig - 6) * 152 + y - l / 2, l, l, 0, 0, l, l); return c; };
// um ícone da folha src/ui/icones.png (tools/icones.py); g = o dobro do tamanho
export const ico = (n, cl = '') => { const i = el('span', 'ico ' + cl), [x, y] = ICO[n] ?? [0, 0]; i.setAttribute('aria-hidden', 'true'); i.style.setProperty('--x', x); i.style.setProperty('--y', y); return i; };
export const comIco = (n, t, cl = '') => { const e = el('span', 'comico ' + cl); e.append(ico(n), el('span', '', t)); return e; };
// o painel de fala: com retrato, se quem fala é gente (fotos.gente devolve o retrato pelo nome)
export const diz = (t, quem, ...mais) => { const r = quem ? fotos.gente?.(quem) : null, c = el('span', 'fala'); if (quem) c.append(el('b', '', quem + (r ? '' : ': '))); c.append(t, ...mais.map((m) => el('small', '', m))); msgEl.replaceChildren(...(r ? [r] : []), c); msgEl.classList.toggle('gente', !!r); if (r) som.toca('fala', { v: 0.9 }); };
const dicaEl = el('p', 'dica'); dicaEl.hidden = true; menu.before(dicaEl); const dica = (t) => { dicaEl.hidden = !t; dicaEl.textContent = t ?? ''; };
export const semPainel = () => { menu.className = ''; msgEl.replaceChildren(); };
export const limpa = () => { menu.replaceChildren(); dica(); };
export const msg = (...x) => { msgEl.classList.remove('gente'); msgEl.replaceChildren(...x); };
// opção: { ico ícone, som efeito do clique, t título, s explicação, el elemento (a cor da beirada), custo fôlego, foto ou fotos = figuras, cl classe, v valor, nao desligada, barra 0..1 }
export function botoes(ops, clique, cl = '') {
  menu.className = cl; dica();
  menu.replaceChildren(...ops.map((o, i) => {
    const b = el('button', o.cl ?? ''); b.type = 'button'; if (o.el) b.dataset.e = o.el; if (o.foto !== undefined) { b.append(rosto(o.foto)); b.classList.add('comfoto'); } else if (o.ico) b.append(ico(o.ico, o.el ? 'placa' : '')); if (o.fotos) { const f = el('span', 'trio'); f.append(...o.fotos.map((x) => rosto(x))); b.append(f); }
    const d = el('span', 'txt'), t = el('strong', '', o.t); if (o.nv) t.append(el('i', 'nv', 'Nv ' + o.nv)); if (o.custo !== undefined) { const c = el('i', 'custo'); c.setAttribute('aria-label', o.custo ? `gasta ${o.custo} de fôlego` : 'devolve 2 de fôlego'); c.textContent = o.custo || '+2'; c.append(ico('folego', 'mini')); c.classList.toggle('mais', !o.custo); t.append(c); }
    d.append(t); if (o.barra !== undefined) { const v = el('span', 'vida'), n = el('span'); n.style.width = o.barra * 100 + '%'; n.dataset.n = o.barra > 0.5 ? 'a' : o.barra > 0.22 ? 'b' : 'c'; v.append(n); d.append(v); } if (o.s) d.append(el('small', '', o.s)); if (o.preco !== undefined) { const c = el('i', 'preco', String(o.preco)); c.prepend(ico('moeda', 'mini')); t.append(c); } b.append(d);
    b.disabled = !!o.nao; if (o.preso !== undefined) b.setAttribute('aria-pressed', o.preso); b.dataset.k = i + 1; b.onclick = () => { som.toca(o.som ?? (o.v === null || o.ico === 'voltar' ? 'volta' : 'clica')); clique(o.v, b); }; b.onpointerenter = (e) => { if (e.pointerType !== 'mouse') return; if (o.dica) dica(o.dica); o.sobre?.(true); if (!b.disabled) som.toca('passa'); }; b.onpointerleave = () => { if (o.dica) dica(); o.sobre?.(false); }; if (o.dica) { b.onfocus = () => b.matches(':focus-visible') && dica(o.dica); b.onblur = () => dica(); } return b;
  }));
}
export const escolhe = (ops, cl) => new Promise((ok) => botoes(ops, (v) => { limpa(); ok(v); }, cl));
export const segue = (t = 'Continuar', s) => escolhe([{ t, s, ico: 'avancar', v: 1 }], 'um');
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.tagName === 'INPUT') return;
  if (!janela.hidden) { if (e.key === 'Escape') janela.querySelector('.fecha')?.click(); return; }
  const b = Number(e.key) ? menu.querySelector(`button[data-k="${e.key}"]`) : ['Enter', ' ', 'e', 'E'].includes(e.key) && !e.target.closest?.('button') ? menu.querySelector(menu.classList.contains('um') ? 'button' : 'button.acao') : null;
  if (b && !b.disabled) { e.preventDefault(); b.click(); }
});
// a janela do menu, por cima de tudo: `monta(corpo, fecha)` desenha; a promessa termina com o valor passado a fecha()
const janela = document.getElementById('janela');
export const abreJanela = (monta) => new Promise((ok) => { janela.hidden = false; som.toca('abre'); monta(janela, (v) => { janela.hidden = true; som.toca('fecha'); janela.replaceChildren(); ok(v); }); janela.querySelector('button,input')?.focus({ preventScroll: true }); });
export const botao = (t, cl, f, i, s = 'clica') => { const b = el('button', cl); if (i) { b.append(ico(i), el('span', '', t)); b.classList.add('comfoto'); } else b.textContent = t; b.type = 'button'; b.onclick = (e) => { if (s) som.toca(s); f(e); }; return b; };
