// A REGRA DE «ENTULHO» (a s8 do capítulo 4; docs/cap4/puzzles.md §8; PUZZLES.md Sala 69): o fogo que corre pelas canaletas do cimbre. JavaScript
// puro, sem dependências: a sala (rooms/c4entulho.ts) e o verificador (tools/verify_c4_entulho.mjs) usam ESTE arquivo, como a de «Por Cima das
// Casas» (porcimaLeitura.js). Os tipos estão em entulhoFogo.d.ts.
//
// `entulhoFogo(SALA)` lê o bloco SALA da sala e devolve a regra:
//  · `fogo(pedra)`: o fogo entra pela boca (O) e corre canaleta abaixo; cada viga de MADEIRA por onde ele passa queima (e some), e ele segue; a de
//    PEDRA o para. `pedra` = o conjunto das casas de pedra agora. Devolve o conjunto das que queimam;
//  · `julga(pedra)`: o julgamento, depois do fogo: queimou escora (cai a abóbada: a recusa); senão, as três trancas queimadas abrem a porta;
//    sobrou tranca: a recusa. { ok, caiu, q, motivo };
//  · `corrida(pedra, v)`: a mesma corrida no tempo (a sala a mostra): quando o fogo chega a cada ponta (s, a `v` m/s pelo chão) e por quais
//    canaletas ele corre (a canaleta corre se o fogo chega à ponta de cima dela: O, ou uma viga que queimou; ela acende até a ponta de baixo, de
//    pedra ou de madeira).
export function entulhoFogo(SALA) {
  const CASAS = SALA.casas;
  const ID = CASAS.map((c) => c.id);
  const TIPO = Object.fromEntries(CASAS.map((c) => [c.id, c.tipo]));
  const ESC = ID.filter((i) => TIPO[i] === 'escora');
  const TRA = ID.filter((i) => TIPO[i] === 'tranca');
  const TRV = ID.filter((i) => TIPO[i] === 'travessa');
  const KUN = ID.filter((i) => TIPO[i] === 'cunha');
  const XZ = (c) => (c.p.length === 3 ? [c.p[0], c.p[2]] : c.p);
  const POS = Object.fromEntries(CASAS.map((c) => [c.id, c.cuba ?? XZ(c)])); // onde o fogo chega (a tranca: a cuba do pé do suporte)
  POS.O = [SALA.fogo.O.p[0], SALA.fogo.O.p[2]];
  const SAI = {};
  for (const [a, b] of SALA.canaletas) (SAI[a] ??= []).push(b);

  function fogo(pedra) {
    const queima = new Set();
    const pilha = ['O'];
    while (pilha.length) {
      const n = pilha.pop();
      for (const m of SAI[n] ?? []) {
        if (pedra.has(m) || queima.has(m)) continue;
        queima.add(m);
        pilha.push(m);
      }
    }
    return queima;
  }

  function julga(pedra) {
    const q = fogo(pedra);
    const caiu = ESC.filter((e) => q.has(e));
    if (caiu.length) return { ok: false, caiu, q, motivo: `a escora ${caiu.join(', ')} queima e a abóbada cai` }; // i18n-ok (testes)
    const sobra = TRA.filter((t) => !q.has(t));
    if (sobra.length) return { ok: false, caiu, q, motivo: `sobra a tranca ${sobra.join(', ')} (${sobra.map((t) => (pedra.has(t) ? 'de pedra' : 'o fogo não chega')).join('; ')})` }; // i18n-ok (testes)
    return { ok: true, caiu, q };
  }

  // a corrida no tempo: t[n] = quando o fogo chega à ponta n; `canais` = as canaletas por onde ele corre, com o começo e o fim (s)
  function corrida(pedra, v = 12) {
    const q = fogo(pedra);
    const t = { O: 0 };
    const canais = [];
    const fila = ['O'];
    while (fila.length) {
      const a = fila.shift();
      for (const b of SAI[a] ?? []) {
        const L = Math.hypot(POS[b][0] - POS[a][0], POS[b][1] - POS[a][1]);
        const t1 = t[a] + L / v;
        canais.push({ a, b, t0: t[a], t1 });
        if (t[b] === undefined || t1 < t[b]) t[b] = t1;
        if (q.has(b)) fila.push(b);
      }
    }
    const fim = Math.max(0, ...canais.map((c) => c.t1));
    return { q, t, canais, fim };
  }

  return { ID, TIPO, ESC, TRA, TRV, KUN, POS, SAI, fogo, julga, corrida };
}
