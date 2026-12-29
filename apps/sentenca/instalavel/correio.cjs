// O CORREIO DO PLAYTEST (docs/STEAM.md §3 item 7): recebe da página o relato do jogador e manda ao canal do Pedro (um webhook do Discord). Só esta parte fala com a internet, só
// neste pacote e só quando há relato. Sem rede, cada relato fica num arquivo e vai depois: de minuto em minuto, e na próxima vez que o jogo abrir.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const POR_DIA = 20;
const NA_FILA = 30;
const CORES = { erro: 0xc8553d, preso: 0xd8a03c, texto: 0x6f8fc0, ideia: 0x6fae7a };
const NOMES = { erro: 'Erro', preso: 'Fiquei preso', texto: 'Texto', ideia: 'Ideia' };
const corta = (t, n) => (t = String(t ?? '')).length > n ? t.slice(0, n - 1) + '…' : t;
const limpa = (t) => corta(t, 200).replace(/[`*_~|<>@]/g, '') || '?';

exports.abre = ({ pasta, url, pede = fetch, cadaMs = 60000 }) => {
  const FILA = path.join(pasta, 'relatos');
  fs.mkdirSync(FILA, { recursive: true });
  const DIA = path.join(FILA, 'hoje.txt');
  const hoje = () => new Date().toISOString().slice(0, 10);
  const conta = () => {
    try {
      const [d, n] = fs.readFileSync(DIA, 'utf8').split(' ');
      return d === hoje() ? +n || 0 : 0;
    } catch {
      return 0;
    }
  };
  const lista = () => fs.readdirSync(FILA).filter((f) => f.endsWith('.json')).sort();

  const corpo = (r) => {
    const o = r.onde;
    const campos = [
      ['Sala', o ? `${limpa(o.sala)} (cap. ${+o.capitulo || '?'}${o.resolvida ? ', já resolvida' : ''}${o.naTelaInicial ? ', escrito na tela inicial' : ''})` : 'nenhum jogo começado'],
      ['Lugar', o ? `x ${+o.x}, z ${+o.z}, altura ${+o.altura}` : '-'],
      ['Tempo de jogo', o ? `${+o.minutos} min` : '-'],
      ['Versão', limpa(r.versao)],
      ['Computador', limpa(r.computador)],
      ['Vídeo', limpa(r.video)],
      ['Tela e imagem', limpa(`${r.tela} · ${r.imagem}`)],
      ['Idioma', limpa(r.idioma)],
      ['Quando', limpa(r.quando)],
    ].map(([name, value]) => ({ name, value, inline: true }));
    if (r.ultimoErro) campos.push({ name: 'Último erro guardado', value: '```' + corta(r.ultimoErro, 900).replace(/`/g, "'") + '```', inline: false });
    const f = new FormData();
    const foto = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(r.foto ?? '');
    f.append(
      'payload_json',
      JSON.stringify({
        allowed_mentions: { parse: [] }, // (ninguém é chamado, escreva o jogador o que escrever)
        embeds: [{ title: NOMES[r.tipo] ?? 'Relato', description: corta(r.texto, 1600), color: CORES[r.tipo] ?? 0x888888, fields: campos, ...(foto ? { image: { url: 'attachment://tela.jpg' } } : {}) }],
      })
    );
    if (foto) f.append('files[0]', new Blob([Buffer.from(foto[1], 'base64')], { type: 'image/jpeg' }), 'tela.jpg');
    f.append('files[1]', new Blob([JSON.stringify({ onde: o, marcos: r.marcos })], { type: 'application/json' }), 'ponto_do_jogo.json');
    return f;
  };
  // 'foi', 'depois' (sem rede, ou o canal pediu calma) ou 'recusado' (o canal nunca vai aceitar este relato: não adianta insistir)
  const manda = async (r) => {
    if (!url) return 'depois';
    try {
      const p = await pede(url, { method: 'POST', body: corpo(r), signal: AbortSignal.timeout(15000) });
      return p.ok ? 'foi' : p.status === 400 || p.status === 413 ? 'recusado' : 'depois';
    } catch {
      return 'depois';
    }
  };
  const recusados = new Set();
  let indo = null;
  const tenta = () =>
    (indo ??= (async () => {
      for (const f of lista()) {
        let r = null;
        try {
          r = JSON.parse(fs.readFileSync(path.join(FILA, f), 'utf8'));
        } catch {
          /* estragado: sai da fila */
        }
        let fim = r ? await manda(r) : 'recusado';
        if (fim === 'recusado' && r?.foto) fim = await manda({ ...r, foto: null }); // (a foto pode ser o problema)
        if (fim === 'depois') break;
        if (fim === 'recusado') recusados.add(f);
        fs.rmSync(path.join(FILA, f), { force: true });
      }
    })().finally(() => (indo = null)));
  const relogio = setInterval(() => lista().length && tenta(), cadaMs);
  relogio.unref?.();
  if (lista().length) tenta();

  return {
    async poe(r) {
      if (!r || typeof r.texto !== 'string' || !r.texto.trim() || JSON.stringify(r).length > 6e6) return 'falhou';
      const n = conta();
      if (n >= POR_DIA || lista().length >= NA_FILA) return 'cheio';
      const nome = `${Date.now()}-${randomUUID().slice(0, 8)}.json`;
      try {
        const gb = Math.round(os.totalmem() / 2 ** 30);
        fs.writeFileSync(path.join(FILA, nome), JSON.stringify({ ...r, computador: `${process.platform === 'win32' ? os.version() : os.type()} ${os.release()} · ${os.cpus()[0]?.model.trim() ?? '?'} · ${gb} GB`, quando: new Date().toISOString() }));
        fs.writeFileSync(DIA, `${hoje()} ${n + 1}`);
      } catch {
        return 'falhou';
      }
      await indo;
      await tenta();
      return recusados.has(nome) ? 'falhou' : fs.existsSync(path.join(FILA, nome)) ? 'guardado' : 'foi';
    },
    fila: () => lista().length,
    fecha: () => clearInterval(relogio),
  };
};
