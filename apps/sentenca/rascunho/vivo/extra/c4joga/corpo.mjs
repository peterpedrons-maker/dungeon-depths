// O CORPO DE CADA CASA contra a caixa do toque dela, em todas as salas: se a colisão do corpo sai da caixa do toque, o dado bate nele e volta sem tocar
import { abre } from './lib.mjs';
const P = await abre(process.argv[2] ?? 'debaixodotemplo'); const { ev } = P;
const out = await ev(async () => {
  const { trocaAlvos } = await import(performance.getEntriesByType('resource').map((e) => e.name).find((n) => n.includes('/engine/troca.ts'))); const D = window.__mdd, res = [];
  D.rooms().forEach((r, i) => {
    let cs; try { cs = trocaAlvos(i); } catch { return; }
    if (!cs.length) return; const l = [];
    for (const c of cs) {
      if (!c.caixa) { l.push(`${c.id}: esfera ${c.raio ?? 0.45}`); continue; }
      const q = c.caixa, m = [0, 1, 2].map((a) => (q[a] + q[a + 3]) / 2);
      for (const b0 of D.boxesNear(i, m[0], m[1], m[2], 0)) { const b = b0.flat ? b0.flat() : b0;
        // o corpo dela: a caixa que contém o meio. Quanto ela sai do alvo, por eixo (0 a 2: para menos; 3 a 5: para mais)
        const sai = [q[0] - b[0], q[1] - b[1], q[2] - b[2], b[3] - q[3], b[4] - q[4], b[5] - q[5]].map((v) => +v.toFixed(3));
        if (sai.some((v) => v > 0.005)) l.push(`${c.id} (${c.conteudo()}): sai ${JSON.stringify(sai)}`); }
    }
    res.push(`${i} ${r.n} casas ${cs.length} :: ${l.join(' | ') || 'todas cobertas'}`);
  });
  return res;
});
console.log(out.join('\n')); await P.browser.close();
