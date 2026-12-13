// A CONSTELAÇÃO DA FENDA (C9; a gema do capítulo 3, na s9 «Pela Metade»; DESIGN.md §204; docs/cap3/planta.md, «luzes nas duas paredes da fenda,
// que só se leem do meio da ponte»). JavaScript puro, sem dependências: a sala (rooms/c3pelametade.ts) e o verificador
// (tools/verify_c3_pelametade.mjs) usam ESTE arquivo. Os tipos estão em constelacaoFenda.d.ts.
//
// A ideia: um glifo desenhado numa grade 3×3 que fica ao longe, olhando ao longo da fenda (para o norte ou para o sul), a partir de um ponto só
// (o olho de quem está no meio da ponte). Cada luzinha do desenho (os pontos do glifo e as linhas, em pontinhos) é posta onde o raio do olho até
// ela bate PRIMEIRO numa superfície da fenda: a parede leste, a parede oeste, a rocha do fim (a costela), o teto ou o fundo. As colunas da direita
// e da esquerda caem nas duas paredes; a do meio, na costela. Como as luzes ficam a profundidades diferentes, de qualquer outro lugar elas se
// desencontram (a paralaxe) e o desenho some.
//
// Coordenadas da SALA: x para o norte (a direita de quem entra), z para o leste (a entrada), y para cima (0 = o chão da galeria).
// `o`: { olho: [x, y, z], sentido: 1 (norte) ou -1 (sul), k: a meia abertura da grade (tangente do ângulo do meio até uma coluna do lado),
//        passo: de quanto em quanto (em frações de k) vai uma luz das linhas, paredes: { leste, oeste, norte, sul, teto, fundo }, recuo: quanto a luz
//        fica para fora da superfície (m) }
// `g`: o glifo do léxico ({ p: pontos, l: linhas }). Devolve as luzes: { x, y, z, no (true = ponto do glifo), a, b (o lugar na grade) }.
export function lumes(o, g) {
  const out = [];
  const { olho, sentido, k, paredes: W } = o;
  const recuo = o.recuo ?? 0.18;
  const cel = (i) => [((i % 3) - 1) * k, (1 - Math.floor(i / 3)) * k]; // (a, b): a para a direita de quem olha, b para cima
  const poe = (a, b, no) => {
    // o raio: para a frente (x), para cima (b), para a direita (+z olhando para o norte; -z olhando para o sul)
    const d = [sentido, b, sentido * a];
    let t = Infinity;
    const corta = (eixo, alvo) => {
      const v = d[eixo];
      if (Math.abs(v) < 1e-9) return;
      const tt = (alvo - olho[eixo]) / v;
      if (tt > 0.5 && tt < t) t = tt;
    };
    corta(0, sentido > 0 ? W.norte : W.sul);
    corta(1, b > 0 ? W.teto : W.fundo);
    corta(2, d[2] > 0 ? W.leste : W.oeste);
    const tt = t - recuo / Math.hypot(d[0], d[1], d[2]); // (`recuo` metros para fora da rocha, na direção do olho)
    out.push({ x: olho[0] + d[0] * tt, y: olho[1] + d[1] * tt, z: olho[2] + d[2] * tt, no, a, b });
  };
  for (const i of g.p ?? []) poe(...cel(i), true);
  for (const [i, j] of g.l ?? []) {
    const [a0, b0] = cel(i);
    const [a1, b1] = cel(j);
    const len = Math.hypot(a1 - a0, b1 - b0) / k; // (em passos da grade)
    const n = Math.max(2, Math.round(len / (o.passo ?? 0.2)));
    for (let s = 1; s < n; s++) poe(a0 + ((a1 - a0) * s) / n, b0 + ((b1 - b0) * s) / n, false);
  }
  return out;
}

// O que um olho em `p` vê de uma luz: a direção dela no plano da grade (a, b), olhando no `sentido` (sem girar a cabeça: a mesma base do desenho).
export function projeta(p, sentido, luz) {
  const fx = (luz.x - p[0]) * sentido;
  if (fx <= 0.05) return null;
  return [((luz.z - p[2]) * sentido) / fx, (luz.y - p[1]) / fx];
}

// O FURINHO: cada luz fica no fundo de um furo na rocha apontado para o olho de quem lê. Ela só aparece para quem está perto da linha do furo:
// inteira até `cone[0]` graus fora dela, apagando até `cone[1]`. Devolve de 0 a 1 (a sala faz a mesma conta no shader; o verificador, aqui).
export function brilho(p, luz, olho, cone) {
  const a = [olho[0] - luz.x, olho[1] - luz.y, olho[2] - luz.z];
  const b = [p[0] - luz.x, p[1] - luz.y, p[2] - luz.z];
  const la = Math.hypot(...a);
  const lb = Math.hypot(...b);
  if (la < 1e-6 || lb < 1e-6) return 0;
  const c = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (la * lb);
  const ci = Math.cos((cone[0] * Math.PI) / 180);
  const co = Math.cos((cone[1] * Math.PI) / 180);
  const t = Math.min(1, Math.max(0, (c - co) / (ci - co)));
  return t * t * (3 - 2 * t);
}
