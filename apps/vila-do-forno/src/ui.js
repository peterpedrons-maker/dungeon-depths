// O painel embaixo do palco, o mesmo em todo o jogo: uma frase e os botões
import { som } from './som.js';
import ICO from './ui/icones.json';
import { linhaDe as linha } from './regras.js';
import { tomDe, tinge } from './tons.js';
export const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const msgEl = document.getElementById('msg'), menu = document.getElementById('menu');
export const fotos = { folha: null, gente: null };
// o retrato de uma variante: o mesmo desenho, com o tom dela (guardado, porque a luta redesenha os rostos a toda hora)
const tingidas = {}, folhaDe = (fig, q = fotos.folha) => { const t = tomDe(fig), k = fig; if (!t || !q) return [q, linha(fig) * 152]; if (!tingidas[k]) { const c = el('canvas'), g = c.getContext('2d'); c.width = q.width; c.height = 152; g.drawImage(q, 0, -linha(fig) * 152); const d = g.getImageData(0, 0, c.width, 152), a = d.data; for (let i = 0; i < a.length; i += 4) if (a[i + 3]) [a[i], a[i + 1], a[i + 2]] = tinge(t, a[i], a[i + 1], a[i + 2]); g.putImageData(d, 0, 0); tingidas[k] = c; } return [tingidas[k], 0]; };
export const foto = (fig, tam = 104) => { const c = el('canvas', 'foto'); c.width = c.height = tam; c.setAttribute('aria-hidden', 'true'); const [F, y0] = folhaDe(fig); if (F) c.getContext('2d').drawImage(F, 76 - tam / 2, y0 + 138 - tam, tam, tam, 0, 0, tam, tam); return c; };
// só o rosto, para as fichas pequenas: onde ele fica em cada retrato (centro x, centro y, lado), da figura 6 à 39
const ROSTO = [[86, 86, 46], [87, 81, 50], [91, 100, 46], [94, 97, 50], [81, 96, 46], [82, 92, 50], [90, 116, 46], [98, 107, 50], [89, 107, 46], [92, 103, 50], [89, 108, 46], [95, 101, 50], [80, 95, 46], [84, 81, 50], [78, 94, 46], [79, 86, 50], [79, 96, 46], [80, 92, 50], [87, 118, 46], [80, 93, 46], [80, 96, 46], [78, 105, 46], [82, 104, 46], [85, 103, 46], [88, 96, 46], [90, 91, 50], [90, 110, 46], [94, 111, 50], [81, 102, 46], [81, 92, 46], [91, 114, 46], [100, 106, 60], [89, 118, 46], [81, 85, 46], [91, 111, 50], [92, 117, 50], [86, 102, 50], [87, 90, 50], [82, 98, 50], [86, 102, 50], [90, 111, 50], [86, 102, 50], [86, 108, 50], [82, 94, 46], [103, 101, 60], [86, 95, 60], [84, 90, 50], [87, 95, 50], [88, 100, 50], [89, 118, 50], [89, 112, 50], [81, 82, 50]];
export const rosto = (fig) => { const [x, y, l] = ROSTO[linha(fig)], c = el('canvas', 'foto cara'); c.width = c.height = l; c.setAttribute('aria-hidden', 'true'); const [F, y0] = folhaDe(fig); if (F) c.getContext('2d').drawImage(F, x - l / 2, y0 + y - l / 2, l, l, 0, 0, l, l); return c; };
// um ícone da folha src/ui/icones.png (tools/icones.py); g = o dobro do tamanho
export const ico = (n, cl = '') => { const i = el('span', 'ico ' + cl), [x, y] = ICO[n] ?? [0, 0]; i.setAttribute('aria-hidden', 'true'); i.style.setProperty('--x', x); i.style.setProperty('--y', y); return i; };
export const comIco = (n, t, cl = '') => { const e = el('span', 'comico ' + cl); e.append(ico(n), el('span', '', t)); return e; };
// o painel de fala: com retrato, se quem fala é gente (fotos.gente devolve o retrato pelo nome)
export const diz = (t, quem, ...mais) => { const r = quem ? fotos.gente?.(quem) : null, c = el('span', 'fala'); if (quem) c.append(el('b', '', quem + (r ? '' : ': '))); c.append(t, ...mais.map((m) => el('small', '', m))); msgEl.replaceChildren(...(r ? [r] : []), c); msgEl.classList.toggle('gente', !!r); if (r) som.toca('fala', { v: 0.9 }); };
const dicaEl = el('p', 'dica'); dicaEl.hidden = true; menu.before(dicaEl); const dica = (t) => { dicaEl.hidden = !t; dicaEl.textContent = t ?? ''; };
export const semPainel = () => { menu.className = ''; msgEl.replaceChildren(); };
export const limpa = () => { menu.replaceChildren(); dica(); };
export const msg = (...x) => { msgEl.classList.remove('gente'); msgEl.replaceChildren(...x); };
// opção: { ico ícone, som efeito do clique, t título, s explicação, el elemento (a cor da beirada), custo fôlego, foto ou fotos = figuras, abala marcas de equilíbrio que tira, bom explicação em destaque, cl classe, v valor, nao desligada, barra 0..1 }
export function botoes(ops, clique, cl = '') {
  menu.className = cl; dica();
  menu.replaceChildren(...ops.map((o, i) => {
    const b = el('button', o.cl ?? ''); b.type = 'button'; if (o.el) b.dataset.e = o.el; if (o.foto !== undefined) { b.append(rosto(o.foto)); b.classList.add('comfoto'); } else if (o.ico) b.append(ico(o.ico, o.el ? 'placa' : '')); if (o.fotos) { const f = el('span', 'trio'); f.append(...o.fotos.map((x) => rosto(x))); b.append(f); }
    const d = el('span', 'txt'), t = el('strong', '', o.t); if (o.nv) t.append(el('i', 'nv', 'Nv ' + o.nv)); if (o.custo !== undefined) { const c = el('i', 'custo'); c.setAttribute('aria-label', o.custo ? `gasta ${o.custo} de fôlego` : 'devolve 2 de fôlego'); c.textContent = o.custo || '+2'; c.append(ico('folego', 'mini')); c.classList.toggle('mais', !o.custo); t.append(c); }
    d.append(t); if (o.barra !== undefined) { const v = el('span', 'vida'), n = el('span'); n.style.width = o.barra * 100 + '%'; n.dataset.n = o.barra > 0.5 ? 'a' : o.barra > 0.22 ? 'b' : 'c'; v.append(n); d.append(v); } if (o.s) { const m = el('small', '', o.s); if (o.abala) { m.append(' ', ...Array.from({ length: o.abala }, () => ico('abala', 'mini'))); m.setAttribute('aria-label', `${o.s}, abala ${o.abala}`); } if (o.bom) m.className = 'bom'; d.append(m); } if (o.preco !== undefined) { const c = el('i', 'preco', String(o.preco)); c.prepend(ico('moeda', 'mini')); t.append(c); } b.append(d);
    b.disabled = !!o.nao; if (o.preso !== undefined) b.setAttribute('aria-pressed', o.preso); b.dataset.k = i + 1; b.onclick = () => { som.toca(o.som ?? (o.v === null || o.ico === 'voltar' ? 'volta' : 'clica')); clique(o.v, b); }; b.onpointerenter = (e) => { if (e.pointerType !== 'mouse') return; if (o.dica) dica(o.dica); o.sobre?.(true); if (!b.disabled) som.toca('passa'); }; b.onpointerleave = () => { if (o.dica) dica(); o.sobre?.(false); }; if (o.dica) { b.onfocus = () => { if (b.matches(':focus-visible')) { dica(o.dica); o.sobre?.(true); } }; b.onblur = () => { dica(); o.sobre?.(false); }; } return b;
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
