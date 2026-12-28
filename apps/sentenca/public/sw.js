// Service worker: deixa o jogo abrir offline depois da primeira visita.
// - navegação: rede primeiro (pega versões novas), cache como reserva
// - arquivos do build (nomes com hash): cache primeiro
// - OS SONS E OS MODELOS (endereços com `?v=`, DESIGN.md §317) num cache próprio, que passa de uma versão do jogo para a outra: publicar o jogo não faz o
//   aparelho baixar de novo o que não mudou. Quando um deles ganha outro `?v=`, o antigo sai
const CACHE = 'sentenca-v449';
const MIDIA = 'sentenca-midia';
const ehMidia = (u) => new URL(u).searchParams.has('v');
const guarda = async (req, res) => {
  const url = typeof req === 'string' ? req : req.url;
  if (!ehMidia(url)) return (await caches.open(CACHE)).put(req, res);
  const c = await caches.open(MIDIA);
  await c.put(req, res);
  const velhos = await c.keys(req, { ignoreSearch: true });
  await Promise.all(velhos.filter((k) => k.url !== new URL(url, self.location.href).href).map((k) => c.delete(k)));
};
const SHELL = ['./', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE && k !== MIDIA && k.startsWith('sentenca-'))
            .map(async (k) => {
              try {
                // (os sons e os modelos que a versão de antes já tinha baixado mudam para o cache deles)
                const velho = await caches.open(k);
                const novo = await caches.open(MIDIA);
                for (const q of await velho.keys()) {
                  if (!ehMidia(q.url) || (await novo.match(q))) continue;
                  const res = await velho.match(q);
                  if (res) await novo.put(q, res);
                }
              } catch {
                /* sem a mudança: baixa de novo */
              }
              return caches.delete(k);
            }),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (e) => {
  // a página manda a lista do que já carregou, pra primeira visita também ficar offline
  if (e.data && e.data.type === 'cache' && Array.isArray(e.data.urls)) {
    e.waitUntil(
      Promise.all(
        e.data.urls
          .filter((u) => u.startsWith(self.location.origin))
          .map(async (u) => {
            try {
              if (ehMidia(u) && (await caches.match(u, { ignoreVary: true }))) return;
              const res = await fetch(u);
              if (res.ok) await guarda(u, res);
            } catch {
              /* sem este arquivo */
            }
          }),
      ),
    );
  }
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('./', copy));
          return res;
        })
        .catch(() => caches.match('./', { ignoreVary: true })),
    );
    return;
  }
  e.respondWith(
    caches.match(req, { ignoreVary: true }).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok) {
            guarda(req, res.clone()).catch(() => {});
          }
          return res;
        }),
    ),
  );
});
