// O COFRE: o jogo inteiro num arquivo só (`jogo.dat`), cifrado e sem nome de arquivo à vista. Não é segredo de banco (a chave tem de vir com o jogo);
// é para que ninguém tropece numa solução ao abrir a pasta. O mesmo arquivo dá sempre os mesmos bytes: uma atualização na Steam só baixa o que mudou.
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const { createCipheriv, createDecipheriv, createHash } = require('node:crypto');

const MARCA = Buffer.from('5RISCOS1');
const CHAVE = createHash('sha256').update([53, 114, 105, 115, 99, 111, 115, 46, 21, 6].join('·')).digest();
const cifra = (iv, b, abre) => {
  const c = (abre ? createDecipheriv : createCipheriv)('aes-256-ctr', CHAVE, iv);
  return Buffer.concat([c.update(b), c.final()]);
};
const TIPO = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', ogg: 'audio/ogg', mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', glb: 'model/gltf-binary', woff2: 'font/woff2', otf: 'font/otf', ttf: 'font/ttf' };
const ext = (p) => path.extname(p).slice(1).toLowerCase();
const APERTA = new Set(['html', 'js', 'css', 'json', 'glb', 'otf', 'ttf', 'wav']);

// arquivos = [[caminho no jogo, Buffer]]
exports.fecha = (arquivos, destino) => {
  const indice = {};
  const partes = [];
  let onde = 0;
  for (const [p, cru] of [...arquivos].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    const z = APERTA.has(ext(p)) ? zlib.brotliCompressSync(cru, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } }) : cru;
    const iv = createHash('sha256').update(p).update(cru).digest().subarray(0, 16);
    partes.push(cifra(iv, z));
    indice[p] = [onde, z.length, iv.toString('hex'), z === cru ? 0 : 1];
    onde += z.length;
  }
  const j = Buffer.from(JSON.stringify(indice));
  const iv = createHash('sha256').update(j).digest().subarray(0, 16);
  const fim = cifra(iv, j);
  // (o índice vai no fim: uma mudança num arquivo não desloca os outros)
  const rabo = Buffer.alloc(16 + 8);
  iv.copy(rabo, 0);
  rabo.writeUInt32LE(fim.length, 16);
  fs.writeFileSync(destino, Buffer.concat([MARCA, ...partes, fim, rabo]));
};

exports.abre = (arquivo) => {
  const fd = fs.openSync(arquivo, 'r');
  const le = (a, n) => {
    const b = Buffer.alloc(n);
    let k = 0;
    while (k < n) {
      const r = fs.readSync(fd, b, k, n - k, a + k);
      if (!r) throw new Error('jogo.dat incompleto');
      k += r;
    }
    return b;
  };
  const total = fs.fstatSync(fd).size;
  if (!le(0, 8).equals(MARCA)) throw new Error('jogo.dat estranho');
  const rabo = le(total - 24, 24);
  const n = rabo.readUInt32LE(16);
  const indice = JSON.parse(cifra(rabo.subarray(0, 16), le(total - 24 - n, n), true));
  return {
    lista: () => Object.keys(indice),
    le(p) {
      const e = Object.hasOwn(indice, p) ? indice[p] : null;
      if (!e) return null;
      const b = cifra(Buffer.from(e[2], 'hex'), le(8 + e[0], e[1]), true);
      return { tipo: TIPO[ext(p)] ?? 'application/octet-stream', dados: e[3] ? zlib.brotliDecompressSync(b) : b };
    },
  };
};
