// O CORREIO DO PLAYTEST (instalavel/correio.cjs) contra um canal de mentira: chega inteiro, sem chamar ninguém; sem rede fica guardado e vai depois; o canal que recusa a foto
// recebe o texto; os freios seguram.
import { existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
const { abre } = createRequire(import.meta.url)('../instalavel/correio.cjs');
let erros = 0;
const ok = (c, t) => (console.log(`${c ? '✓' : '✗'} ${t}`), c || erros++);
const pasta = () => mkdtempSync(path.join(tmpdir(), 'correio-'));
let veio = [];
let responde = () => 204;
const srv = http.createServer(async (q, r) => {
  const f = await new Request('http://x/', { method: 'POST', headers: q.headers, body: q, duplex: 'half' }).formData();
  veio.push({ j: JSON.parse(f.get('payload_json')), foto: f.get('files[0]'), ponto: JSON.parse(await f.get('files[1]').text()) });
  r.writeHead(responde(veio.at(-1))).end();
});
await new Promise((f) => srv.listen(0, '127.0.0.1', f));
const url = `http://127.0.0.1:${srv.address().port}/`;
const relato = (mais = {}) => ({
  tipo: 'erro', texto: 'A porta não abriu. @everyone `teste`', foto: 'data:image/jpeg;base64,' + Buffer.from('foto').toString('base64'), versao: 'v1', imagem: 'alta', video: 'GPU', tela: '1280×720', idioma: 'pt', ultimoErro: '',
  onde: { sala: 'Sala 3 · A Lousa', capitulo: 1, x: 1, z: 2, altura: 0, resolvida: false, minutos: 12, naTelaInicial: false }, marcos: ['intro'], ...mais,
});
const A = pasta();
let c = abre({ pasta: A, url });
ok((await c.poe(relato())) === 'foi' && c.fila() === 0, 'com rede, o relato vai na hora');
const e = veio[0].j.embeds[0];
ok(e.description.startsWith('A porta não abriu.') && e.fields.some((f) => f.value.includes('A Lousa')) && e.fields.some((f) => f.name === 'Computador' && f.value.length > 5), 'com o texto, a sala e o computador');
ok(JSON.stringify(veio[0].j.allowed_mentions) === '{"parse":[]}', 'e não chama ninguém no canal');
ok((await veio[0].foto.text()) === 'foto' && veio[0].ponto.marcos[0] === 'intro', 'com a foto e o ponto do jogo');
ok(e.fields.every((f) => f.value && f.value.length <= 1024 && f.name.length <= 256) && e.description.length <= 4096 && e.fields.length <= 25, 'dentro dos tamanhos que o canal aceita');
ok((await c.poe(relato({ texto: 'x'.repeat(9000), ultimoErro: '`'.repeat(5000), video: 'g'.repeat(900) }))) === 'foi' && veio.at(-1).j.embeds[0].fields.every((f) => f.value.length <= 1024), 'um texto enorme é cortado');
ok((await c.poe(relato({ texto: '   ' }))) === 'falhou' && (await c.poe(null)) === 'falhou', 'um relato vazio não vai');
c.fecha();

const B = pasta();
c = abre({ pasta: B, url: 'http://127.0.0.1:9/' });
ok((await c.poe(relato({ texto: 'primeiro' }))) === 'guardado' && (await c.poe(relato({ texto: 'segundo' }))) === 'guardado' && c.fila() === 2, 'sem rede, ficam guardados');
c.fecha();
writeFileSync(path.join(B, 'relatos', '1-estragado.json'), '{');
veio = [];
c = abre({ pasta: B, url, cadaMs: 50 });
for (let i = 0; i < 60 && c.fila(); i++) await new Promise((f) => setTimeout(f, 50));
ok(c.fila() === 0 && veio.map((v) => v.j.embeds[0].description).join() === 'primeiro,segundo', 'quando a rede volta, vão sozinhos, na ordem; um arquivo estragado não trava a fila');
veio = [];
responde = () => 429;
ok((await c.poe(relato())) === 'guardado', 'o canal pediu calma: fica guardado');
responde = () => 204;
for (let i = 0; i < 60 && c.fila(); i++) await new Promise((f) => setTimeout(f, 50));
ok(c.fila() === 0, 'e vai depois');
responde = (v) => (v.foto ? 413 : 204);
veio = [];
ok((await c.poe(relato())) === 'foi' && veio.length === 2 && !veio[1].foto, 'a foto recusada: vai só o texto');
responde = () => 400;
ok((await c.poe(relato())) === 'falhou' && c.fila() === 0, 'o canal recusa tudo: o jogador fica sabendo, e a fila não entope');
responde = () => 204;
let ultimo = 'foi';
for (let i = 0; i < 25; i++) ultimo = await c.poe(relato());
ok(ultimo === 'cheio', 'no máximo 20 por dia');
c.fecha();
const D = pasta();
c = abre({ pasta: D, url: '' });
ok((await c.poe(relato())) === 'guardado' && readdirSync(path.join(D, 'relatos')).length === 2, 'sem endereço, fica no computador');
c.fecha();
// o endereço do canal é segredo: nunca num arquivo do projeto
const RAIZ = path.resolve(import.meta.dirname, '..');
const acha = [];
for (const d of ['src', 'instalavel', 'tools', 'docs', 'loja'])
  for (const f of readdirSync(path.join(RAIZ, d), { recursive: true }).map(String))
    if (!/node_modules|^fora/.test(f) && /\.(ts|tsx|mjs|cjs|js|json|md|txt)$/.test(f) && existsSync(path.join(RAIZ, d, f)) && /api\/webhooks\/\d{5,}\//.test(readFileSync(path.join(RAIZ, d, f), 'utf8'))) acha.push(`${d}/${f}`);
ok(!acha.length, 'o endereço do canal não está em nenhum arquivo do projeto' + (acha.length ? ': ' + acha : ''));
srv.close();
console.log(erros ? `${erros} FALHA(S)` : 'TUDO CERTO');
process.exit(erros ? 1 : 0);
