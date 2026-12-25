// A REGRA DO DESLIZAR (a face 5, ENTÃO; docs/REGRAS_FACES.md §3). Num lugar só, sem Three.js: o motor (src/scene/engine/entao.ts) chama daqui, e
// o verificador (tools/verify_entao.mjs) roda estas funções contra o modelo de referência (tools/entao_modelo.mjs): têm de dizer o mesmo.
//
// Uma PARADA: { id, x, y, z, tipo: 'estado' | 'instante' | 'marco' }. (x, y, z) = o chão onde o dado para, local da sala.
// Um RASTRO: { ids: string[], ds: number[] }: as paradas na ordem em que o dado passou; ds[k] = os metros de ids[k] a ids[k + 1].

export const VEL = 2.5; // m/s: a do dado deslizando e a do pulso (a mesma: o tempo se lê no chão)
export const NO_CAMINHO = 0.3; // uma parada a menos disto da linha do dado está no caminho dela: o dado para nela
export const MAX_RASTRO = 24; // (só para não crescer sem fim)

// a distância (no plano) de p à reta a→b e quanto se andou nela, 0 a 1
const naReta = (a, b, x, z) => {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const l2 = dx * dx + dz * dz;
  const u = l2 < 1e-9 ? 0 : Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l2));
  return { u, d: Math.hypot(x - (a.x + dx * u), z - (a.z + dz * u)) };
};

// O EMPURRÃO de `de` mirando `alvo`: devolve a parada em que o dado para (a primeira do caminho) e os metros, ou null se ele não sai.
// `polido` = retângulos [x0, z0, x1, z1, y] (o chão que escorrega); `solidos` = caixas [x0, y0, z0, x1, y1, z1]; `R` = o raio do dado
export function empurrao(paradas, polido, solidos, de, alvo, R) {
  if (de === alvo) return null;
  const a = paradas.find((p) => p.id === de);
  const b0 = paradas.find((p) => p.id === alvo);
  if (!a || !b0 || Math.abs(a.y - b0.y) > 0.06) return null;
  // a primeira parada do caminho
  let b = b0;
  let bu = 1;
  for (const p of paradas) {
    if (p.id === de || p.id === alvo || Math.abs(p.y - a.y) > 0.06) continue;
    const { u, d } = naReta(a, b0, p.x, p.z);
    if (d <= NO_CAMINHO && u > 0 && u < bu) {
      b = p;
      bu = u;
    }
  }
  const m = Math.hypot(b.x - a.x, b.z - a.z);
  if (m < 0.2) return null;
  // o caminho todo no polido (o meio do dado), sem nada sólido na altura dele
  const n = Math.max(2, Math.ceil(m / 0.05));
  const r = R * 0.95;
  for (let k = 0; k <= n; k++) {
    const x = a.x + ((b.x - a.x) * k) / n;
    const z = a.z + ((b.z - a.z) * k) / n;
    if (!polido.some((q) => Math.abs(q[4] - a.y) <= 0.06 && x >= q[0] - 1e-6 && x <= q[2] + 1e-6 && z >= q[1] - 1e-6 && z <= q[3] + 1e-6)) return null;
    for (const s of solidos) {
      if (s[4] <= a.y + 0.05 || s[1] >= a.y + 2 * R) continue; // (o chão embaixo dele; a grade que deixa a fresta)
      const cx = Math.max(s[0], Math.min(s[3], x));
      const cz = Math.max(s[2], Math.min(s[5], z));
      if ((x - cx) ** 2 + (z - cz) ** 2 < r * r) return null;
    }
  }
  return { id: b.id, m };
}

// A CADEIA. `pulsos` = os que correm agora: { r: o índice do rastro, k: o trecho (de ids[k] a ids[k + 1]), t: quando chega }.
// Uma peça ACONTECEU no instante `t`: nasce um pulso em cada lugar dela, em cada rastro vivo (na ordem dos rastros, e do começo para a ponta)
export function acontece(rastros, id, t) {
  const out = [];
  rastros.forEach((ra, r) => {
    if (!ra) return;
    for (let k = 0; k + 1 < ra.ids.length; k++) if (ra.ids[k] === id) out.push({ r, k, t0: t, t: t + ra.ds[k] / VEL });
  });
  return out;
}

// Dois pulsos chegam à MESMA PEÇA no mesmo instante (em lugares diferentes do rastro, ou um em cada rastro)? São um só: ela acontece uma vez
export function mesmaChegada(a, b, rastros) {
  return Math.abs(a.t - b.t) <= 1e-6 && !!rastros[a.r] && !!rastros[b.r] && rastros[a.r].room === rastros[b.r].room && rastros[a.r].ids[a.k + 1] === rastros[b.r].ids[b.k + 1];
}

// Um pulso CHEGOU na peça `tipo`, que está `ligada` ou não: o que fazer? 'para' = nada, a cadeia acaba ali; 'dispara' = o verbo dela (se com isso
// ela passar a ligada, isso é um acontecimento); 'baque' = o verbo dela, e ela acontece já
export function chega(tipo, ligada) {
  if (tipo === 'marco') return 'baque'; // (o marco só passa adiante)
  if (ligada) return 'para';
  return tipo === 'instante' ? 'baque' : 'dispara';
}

// O CORTE (a face 6, NÃO, num rastro; docs/REGRAS_FACES.md §3.2 e §4.1, 2c). `cortado(r, k)` = o trecho k do rastro r está riscado agora; `calada(r, id)` =
// a peça está riscada (ou, com o eco riscado, o rastro dele inteiro). A luz que está num trecho cortado se apaga, e nenhuma entra nele; a peça calada nem
// recebe nem passa. Tirado o corte, a luz que se apagou não volta: só passa a que vier depois
export const semCortados = (pulsos, cortado) => pulsos.filter((p) => !cortado(p.r, p.k));

// a caixa do trecho de a até b que o dado do NÃO toca: ao longo dele quando é reto (em x ou em z), sem os 35 cm de cada ponta (as peças são dos dois trechos);
// numa diagonal, um quadrado no meio
export function caixaDoTrecho(a, b, meia = 0.3) {
  const [dx, dz] = [Math.abs(b.x - a.x), Math.abs(b.z - a.z)];
  const [mx, mz] = [(a.x + b.x) / 2, (a.z + b.z) / 2];
  const reto = Math.min(dx, dz) < 0.05;
  const hx = reto && dx > dz ? Math.max(0.2, dx / 2 - 0.35) : meia;
  const hz = reto && dz > dx ? Math.max(0.2, dz / 2 - 0.35) : meia;
  return [mx - hx, a.y - 0.05, mz - hz, mx + hx, a.y + 0.12, mz + hz];
}
