// O painel embaixo do palco, o mesmo em todo o jogo: uma frase e os botões
export const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const msgEl = document.getElementById('msg'), menu = document.getElementById('menu');
export const fotos = { folha: null };
export const foto = (fig, tam = 104) => { const c = el('canvas', 'foto'); c.width = c.height = tam; c.setAttribute('aria-hidden', 'true'); if (fotos.folha) c.getContext('2d').drawImage(fotos.folha, 76 - tam / 2, (fig - 6) * 152 + 138 - tam, tam, tam, 0, 0, tam, tam); return c; };
export const diz = (t, quem, ...mais) => { msgEl.replaceChildren(...(quem ? [el('b', '', quem + ': ')] : []), t, ...mais.map((m) => el('small', '', m))); };
export const limpa = () => menu.replaceChildren();
// opção: { t título, s explicação, el elemento (a cor da beirada), custo fôlego, foto ou fotos = figuras, cl classe, v valor, nao desligada, barra 0..1 }
export function botoes(ops, clique, cl = '') {
  menu.className = cl;
  menu.replaceChildren(...ops.map((o, i) => {
    const b = el('button', o.cl ?? ''); b.type = 'button'; if (o.el) b.dataset.e = o.el; if (o.foto !== undefined) { b.append(foto(o.foto)); b.classList.add('comfoto'); } if (o.fotos) { const f = el('span', 'trio'); f.append(...o.fotos.map((x) => foto(x))); b.append(f); }
    const d = el('span', 'txt'), t = el('strong', '', o.t); if (o.custo !== undefined) { const c = el('i', 'custo'); c.setAttribute('aria-label', o.custo ? `gasta ${o.custo} de fôlego` : 'devolve 2 de fôlego'); c.textContent = o.custo ? '●'.repeat(o.custo) : '+2'; if (!o.custo) c.classList.add('mais'); t.append(c); }
    d.append(t); if (o.barra !== undefined) { const v = el('span', 'vida'), n = el('span'); n.style.width = o.barra * 100 + '%'; n.dataset.n = o.barra > 0.5 ? 'a' : o.barra > 0.22 ? 'b' : 'c'; v.append(n); d.append(v); } if (o.s) d.append(el('small', '', o.s)); b.append(d);
    b.disabled = !!o.nao; if (o.preso !== undefined) b.setAttribute('aria-pressed', o.preso); b.dataset.k = i + 1; b.onclick = () => clique(o.v, b); return b;
  }));
}
export const escolhe = (ops, cl) => new Promise((ok) => botoes(ops, (v) => { limpa(); ok(v); }, cl));
export const segue = (t = 'Continuar', s) => escolhe([{ t, s, v: 1 }], 'um');
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.tagName === 'INPUT') return;
  if (!janela.hidden) { if (e.key === 'Escape') janela.querySelector('.fecha')?.click(); return; }
  const b = Number(e.key) ? menu.querySelector(`button[data-k="${e.key}"]`) : ['Enter', ' ', 'e', 'E'].includes(e.key) && !e.target.closest?.('button') ? menu.querySelector(menu.classList.contains('um') ? 'button' : 'button.acao') : null;
  if (b && !b.disabled) { e.preventDefault(); b.click(); }
});
// a janela do menu, por cima de tudo: `monta(corpo, fecha)` desenha; a promessa termina com o valor passado a fecha()
const janela = document.getElementById('janela');
export const abreJanela = (monta) => new Promise((ok) => { janela.hidden = false; monta(janela, (v) => { janela.hidden = true; janela.replaceChildren(); ok(v); }); janela.querySelector('button,input')?.focus({ preventScroll: true }); });
export const botao = (t, cl, f) => { const b = el('button', cl, t); b.type = 'button'; b.onclick = f; return b; };
