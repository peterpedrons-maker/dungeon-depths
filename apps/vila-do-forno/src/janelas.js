// As janelas: criar o personagem e o menu do jogo (Time, Caminhos, Mochila, Mapa, Personagem, Elementos)
import * as R from './regras.js';
import { el, ico, comIco, abreJanela, botao, foto } from './ui.js';
import { som } from './som.js';
import { voz } from './batalha.js';
import { paginaMapa } from './mapa.js';
const PELES = [['skinL', '#f0ae84'], ['skinD', '#cf8152'], ['skinE', '#965a3a']], CABELOS = [['hairS', '#b4aede', 'prata'], ['hairK', '#3a3c6c', 'preto'], ['brown', '#a46a44', 'castanho'], ['hairR', '#d45c30', 'ruivo'], ['straw', '#dcaa48', 'loiro'], ['pink', '#dc6484', 'rosa']], ROUPAS = [['teal', '#28ac98', 'verde-água'], ['red', '#e04a3c', 'vermelha'], ['blue', '#4c86dc', 'azul'], ['green', '#54a044', 'verde'], ['plum', '#a054ac', 'roxa'], ['gold', '#f4b834', 'amarela']];

export const criaHeroi = ({ boneco, pinteHeroi }) => abreJanela((j, fecha) => {
  const h = { fig: 0, nome: 'Lia', pele: 'skinD', cabelo: 'hairS', roupa: 'teal' }, c = el('canvas', 'boneco'), nome = el('input'), t0 = performance.now(); let vivo = true; c.width = c.height = 96;
  const laco = (t) => { if (!vivo || !c.isConnected) return; const s = (t - t0) / 1000; boneco(c, h.fig, [0, 1, 2, 3, 4, 5, 6, 7][Math.floor(s / 1.1) % 8], Math.floor(s * 11) % 8); requestAnimationFrame(laco); };
  const grupo = (t, ops, chave) => { const f = el('fieldset'), l = el('legend', '', t); f.append(l); ops.forEach(([v, cor, n], i) => { const b = botao('', 'cor', () => { h[chave] = v; for (const o of f.querySelectorAll('button')) o.setAttribute('aria-pressed', o === b); pinteHeroi(h); }); b.style.background = cor; b.setAttribute('aria-label', `${t} ${n ?? i + 1}`); b.setAttribute('aria-pressed', h[chave] === v); f.append(b); }); return f; };
  const quem = el('fieldset'); quem.append(el('legend', '', 'Quem é você?')); [['Menina', 'Lia'], ['Menino', 'Nico']].forEach(([t, n], i) => { const b = botao(t, '', () => { if (!nome.value.trim() || ['Lia', 'Nico'].includes(nome.value)) nome.value = n; h.fig = i; for (const o of quem.querySelectorAll('button')) o.setAttribute('aria-pressed', o === b); }); b.setAttribute('aria-pressed', i === 0); quem.append(b); });
  nome.id = 'nome'; nome.maxLength = 10; nome.value = 'Lia'; nome.autocomplete = 'off'; const nl = el('label', '', 'Nome'); nl.htmlFor = 'nome'; const nf = el('div', 'campo'); nf.append(nl, nome);
  const fim = (v) => { vivo = false; fecha(v); }, pe = el('div', 'pes'); pe.append(botao('Voltar', 'fecha', () => fim(null)), botao('Começar a viagem', 'ouro', () => fim({ ...h, nome: nome.value.trim() || ['Lia', 'Nico'][h.fig] })));
  const lado = el('div', 'opcoes'); lado.append(quem, nf, grupo('Pele', PELES, 'pele'), grupo('Cabelo', CABELOS, 'cabelo'), grupo('Roupa', ROUPAS, 'roupa'), pe); const caixa = el('div', 'criar'); caixa.append(c, lado); j.replaceChildren(caixa); pinteHeroi(h); requestAnimationFrame(laco);
});

const barra = (v, m, cl = '') => { const b = el('span', 'vida ' + cl), n = el('span'); n.style.width = Math.min(100, (100 * v) / m) + '%'; b.append(n); return b; };
const hora = (s) => `${Math.floor(s / 3600)}h ${String(Math.floor(s / 60) % 60).padStart(2, '0')}min`;
export const menuJogo = ({ estado, boneco, lugar, i = 0, aba: aba0 = 'Time', guarda }) => abreJanela((j, fecha) => {
  let aba = aba0, quem = i, item = null, lugarEq = 'cabeca'; const caixa = el('div', 'rpg'), nav = el('nav'), corpo = el('div', 'corpo');
  const PAG = {
    Time() {
      const lista = el('div', 'trio-abas'); estado.time.forEach((f, k) => { const b = botao('', '', () => { quem = k; voz(R.figDe(f), { v: 0.7 }); mostra(); }); b.append(foto(R.figDe(f)), el('span', '', R.nomeDe(f))); b.setAttribute('aria-pressed', k === quem); b.dataset.e = R.dados(f).el; lista.append(b); });
      const f = estado.time[quem], d = R.dados(f), n = R.numeros(f).map(Math.round), max = [190, 60, 60, 50, 60], ficha = el('div', 'status'), rosto = foto(R.figDe(f), 120); rosto.className = 'rosto';
      const st = el('dl'); R.STATUS.forEach((t, k) => { const v = k ? n[k] : `${R.vidaDe(f)}/${n[0]}`, dd = el('dd', '', String(v)); dd.append(barra(k ? n[k] : R.vidaDe(f), k ? max[k] : n[0])); const dt = el('dt'); dt.append(comIco(R.ICO_STATUS[k], t)); st.append(dt, dd); }); const xp = el('dd', '', `${f.xp}/${R.xpPara(f.nivel)}`); xp.append(barra(f.xp, R.xpPara(f.nivel), 'xp')); const dx = el('dt'); dx.append(comIco('estrela', 'Experiência')); st.append(dx, xp);
      const txt = el('div'); txt.append(el('h2', '', `${R.nomeDe(f)}  Nv ${f.nivel}`), ((q) => { q.prepend(ico(d.el, 'mini'), ' '); return q; })(el('p', '', `${R.ELEMENTOS[d.el].nome} · ${d.papel} · ${f.forma ? `era ${R.PARCEIROS[f.id].nome}` : `evolui a partir do nível ${R.NV_EVOLUI}`}`)), el('p', '', R.PARCEIROS[f.id].diz)); const selos = el('p', 'selos'); selos.append(comIco('laco', `Laço ${f.laco}`), comIco('trofeu', `Venceu ${f.lutas}`), comIco('relogio', `Cansou ${f.cansou}`)); txt.append(selos);
      const mimo = botao(f.mimo ? 'Fazer carinho' : 'Já está feliz', 'mini', () => { R.muda(f, 'laco', 4); f.mimo = false; guarda(); som.toca('carinho'); voz(R.figDe(f), { t: 0.12 }); mostra(); }, 'laco', null); mimo.disabled = !f.mimo; txt.append(mimo); if (!f.forma) txt.append(' ', botao('Ver caminhos', 'mini', () => { aba = 'Caminhos'; mostra(); }, 'caminhos', 'aba')); ficha.append(rosto, txt, st);
      const gs = el('ul', 'golpes'); for (const id of f.golpes) { const x = R.GOLPES[id], li = el('li'); li.dataset.e = x.el; const cu = el('i'); if (x.custo) cu.append(...Array.from({ length: x.custo }, () => ico('folego', 'mini'))); else cu.append('+2', ico('folego', 'mini')); li.append(comIco(x.el, x.nome), cu, el('small', '', (x.poder ? `${R.ELEMENTOS[x.el].nome} ${x.poder}. ` : '') + x.diz)); gs.append(li); } corpo.replaceChildren(lista, ficha, gs);
    },
    Equipar() { // três lugares em cada Feito; embaixo, o que serve no lugar escolhido, com a diferença que faz
      const lista = el('div', 'trio-abas'); estado.time.forEach((f, k) => { const b = botao('', '', () => { quem = k; voz(R.figDe(f), { v: 0.7 }); mostra(); }); b.append(foto(R.figDe(f)), el('span', '', R.nomeDe(f))); b.setAttribute('aria-pressed', k === quem); b.dataset.e = R.dados(f).el; lista.append(b); });
      const f = estado.time[quem], vagas = el('div', 'trio-abas vagas'); for (const [k, t] of Object.entries(R.LUGAR_EQ)) { const id = f.equip[k], b = botao('', id ? '' : 'vazia', () => { lugarEq = k; mostra(); }); const tx = el('span', '', t); tx.append(el('b', '', id ? R.EQUIPOS[id].nome : 'vazio')); b.append(ico(id ?? 'equipar', id ? '' : 'sombra'), tx); b.setAttribute('aria-pressed', k === lugarEq); vagas.append(b); }
      const antes = R.numeros(f).map(Math.round), dl = el('p', 'selos'); R.STATUS.forEach((t, k) => dl.append(comIco(R.ICO_STATUS[k], `${t} ${antes[k]}`)));
      const ul = el('ul', 'golpes'), posto = f.equip[lugarEq], muda = (id) => { R.equipa(f, lugarEq, id, estado.equip); som.toca(id ? 'guarda' : 'volta'); guarda(); mostra(); };
      const linha = (id, seu) => {
        const x = R.EQUIPOS[id], li = el('li', seu ? 'hoje' : ''), d = seu ? null : R.numeros({ ...f, equip: { ...f.equip, [lugarEq]: id } }).map((v, k) => Math.round(v) - antes[k]); li.append(comIco(id, x.nome), el('i', 'quanto', seu ? 'usando' : `×${estado.equip[id]}`), el('small', '', [R.textoEq(id) + (x.mais ? '.' : ''), x.diz].filter((s) => s.length > 1).join(' ')));
        if (d?.some((v) => v)) { const m = el('small', 'muda'); d.forEach((v, k) => v && m.append(el('b', v > 0 ? 'sobe' : 'desce', `${R.STATUS[k]} ${antes[k]} → ${antes[k] + v}`), ' ')); li.append(m); } li.append(botao(seu ? 'Tirar' : 'Pôr', 'mini', () => muda(seu ? null : id), null, null)); return li;
      };
      if (posto) ul.append(linha(posto, true)); for (const [id, x] of Object.entries(R.EQUIPOS)) if (x.em === lugarEq && estado.equip[id] > 0) ul.append(linha(id, false));
      corpo.replaceChildren(lista, vagas, dl, ...(ul.children.length ? [ul] : [el('p', '', `Você não tem nada para ${{ cabeca: 'a cabeça', corpo: 'o corpo', amuleto: 'pendurar de amuleto' }[lugarEq]}. As lojas vendem, e há baús escondidos pelos caminhos.`)]));
    },
    Caminhos() { // o óbvio aparece inteiro; os outros são sombras com uma dica, e mostram os pedidos quando a nota passa da metade
      const lista = el('div', 'trio-abas'); estado.time.forEach((f, k) => { const b = botao('', '', () => { quem = k; voz(R.figDe(f), { v: 0.7 }); mostra(); }); b.append(foto(R.figDe(f)), el('span', '', R.nomeDe(f))); b.setAttribute('aria-pressed', k === quem); b.dataset.e = R.dados(f).el; lista.append(b); });
      const f = estado.time[quem], ul = el('ul', 'golpes caminhos'), v = f.forma ?? R.viraria(f), sabe = (c) => c.obvio || c.id === f.forma;
      for (const c of R.caminhos(f)) {
        const x = R.FORMAS[c.id], li = el('li', c.id === v ? 'hoje' : ''), im = foto(x.fig), t = el('div'), mostraTudo = c.obvio || c.nota >= 0.5; if (!sabe(c)) im.classList.add('sombra'); else li.dataset.e = x.el;
        t.append(el('b', '', sabe(c) ? x.nome : '???'), el('i', '', `${Math.round(c.nota * 100)}%`), barra(c.nota, 1, 'xp'), el('small', '', x.dica)); if (mostraTudo) t.append(el('small', 'pede', c.pedidos.map((p) => `${R.PEDIDO[p.k]} ${p.k === 'cansou' ? `${p.pede} (cansou ${p.tem})` : `${Math.min(p.tem, p.pede)}/${p.pede}`}`).join(' · '))); li.append(im, t); ul.append(li);
      }
      corpo.replaceChildren(lista, el('p', '', f.forma ? `${R.PARCEIROS[f.id].nome} já escolheu o seu caminho.` : 'A cada nível, um treino. A nota é a média do que já foi cumprido: vence a maior, a partir do nível ' + R.NV_EVOLUI + '. Se fosse hoje, seria o caminho marcado.'), ul);
    },
    Mochila() {
      const ul = el('ul', 'golpes'); for (const [id, x] of Object.entries(R.ITENS)) { const li = el('li'); li.append(comIco(id, x.nome), el('i', 'quanto', `×${estado.itens[id] ?? 0}`), el('small', '', x.diz)); if (!estado.itens[id]) li.classList.add('sem'); if (id === 'fruta' && estado.itens[id] && estado.time.some((f) => f.vida !== null)) li.append(botao(item ? 'Dar para quem?' : 'Usar', 'mini', () => { item = item ? null : id; mostra(); })); ul.append(li); }
      corpo.replaceChildren(el('h2', '', 'Mochila'), comIco('moeda', `${estado.moedas} moedas`, 'grana'), ul); if (item) { const l = el('div', 'trio-abas'); for (const f of estado.time) { const b = botao('', '', () => { const n = R.vidaDe(f) + Math.round(R.vidaMax(f) / 2); f.vida = n >= R.vidaMax(f) ? null : n; estado.itens.fruta--; som.toca('come'); som.toca('bom', { t: 0.25 }); R.muda(f, 'laco', 2); item = null; guarda(); mostra(); }, null, null); b.disabled = f.vida === null; b.append(foto(R.figDe(f)), el('span', '', `${R.nomeDe(f)} ${R.vidaDe(f)}/${R.vidaMax(f)}`)); l.append(b); } corpo.append(l); }
    },
    Mapa() { corpo.replaceChildren(...paginaMapa({ estado, boneco, guarda })); },
    Personagem() { const c = el('canvas', 'boneco'); c.width = c.height = 96; boneco(c, estado.heroi.fig, 0, 8); const l = el('dl', 'dados'); for (const [a, b] of [['Lugar', lugar], ['Tempo de viagem', hora(estado.tempo)], ['Lutas vencidas', estado.vitorias], ['Moedas', estado.moedas], ['Leva', estado.forno ? 'o que sobrou da Brasa do Forno' : 'a Brasa do Forno, para Nogueiral']]) { const dt = el('dt'); dt.append(comIco({ Lugar: 'lugar', 'Tempo de viagem': 'relogio', 'Lutas vencidas': 'trofeu', Moedas: 'moeda', Leva: 'brasa' }[a], a)); l.append(dt, el('dd', '', String(b))); } const d = el('div', 'status'); d.append(c, el('h2', '', estado.heroi.nome), l); corpo.replaceChildren(d); },
    Elementos() { const ul = el('ul', 'golpes'); for (const [k, x] of Object.entries(R.ELEMENTOS)) { const li = el('li'); li.dataset.e = k; li.append(comIco(k, x.nome), el('small', '', `Forte contra ${x.vence.map((v) => R.ELEMENTOS[v].nome).join(' e ')}. Fraco contra ${Object.values(R.ELEMENTOS).filter((o) => o.vence.includes(k)).map((o) => o.nome).join(' e ')}.`)); ul.append(li); } corpo.replaceChildren(el('h2', '', 'Elementos'), ul); },
    Som() {
      const f = el('div', 'ajustes'), linha = (k, i, t) => { const l = el('label'), r = el('input'), n = el('output', '', Math.round(som.ajuste[k] * 100) + '%'); r.type = 'range'; r.min = 0; r.max = 100; r.step = 5; r.value = som.ajuste[k] * 100; r.oninput = () => { som.muda(k, r.value / 100); n.textContent = r.value + '%'; if (k === 'efeitos') som.toca('clica'); }; l.append(comIco(i, t), r, n); return l; };
      const m = botao(som.ajuste.mudo ? 'Ligar o som' : 'Desligar o som', '', () => { som.muda('mudo', !som.ajuste.mudo); mostra(); }, som.ajuste.mudo ? 'mudo' : 'som'); f.append(linha('musica', 'nota', 'Música'), linha('efeitos', 'som', 'Efeitos e ambiente'), m); corpo.replaceChildren(el('h2', '', 'Som'), f, el('p', '', 'Fica guardado neste aparelho.'));
    },
  };
  const mostra = () => { nav.replaceChildren(...Object.keys(PAG).map((a) => { const b = botao(a, '', () => { aba = a; item = null; mostra(); nav.querySelector('[aria-pressed=true]')?.focus(); }, { Time: 'time', Equipar: 'equipar', Caminhos: 'caminhos', Mochila: 'mochila', Mapa: 'mapa', Personagem: 'pessoa', Elementos: 'elementos', Som: 'nota' }[a], 'aba'); b.setAttribute('aria-pressed', a === aba); return b; }), botao('Tela inicial', 'aux', () => fecha('inicio'), 'casa'), botao('Fechar', 'fecha ouro', () => fecha(null), 'fechar', null)); PAG[aba](); };
  caixa.append(nav, corpo); j.replaceChildren(caixa); mostra();
});
