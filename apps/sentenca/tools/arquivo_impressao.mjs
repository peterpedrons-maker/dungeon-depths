// A IMPRESSÃO DIGITAL de uma sala montada (docs/cap6/puzzles.md, a gema 4): tudo o que nela se vê, se toca e colide, numa lista de linhas que se compara com outra.
// O que se mexe sozinho (chamas, lampiões) entra sem a posição: tiram-se duas amostras, e o que mudou entre elas fica só com a forma.
// Os pontos de poeira nascem ao acaso em cada carga: deles conta só quantos são.
// Usada por verify_c6_gema4_jogo.mjs (a sala sem a chave = a sala com a chave e sem o NÃO). `page` = uma página já a jogar; `nome` = o fim do nome da sala.
export async function impressao(page, nome) {
  const tira = () => page.evaluate((nome) => {
    const M = window.__mdd.three().rooms.find((r) => r.name.endsWith(nome));
    const n = (v) => (typeof v === 'number' ? +v.toFixed(3) + 0 : v);
    const h = (a) => { let k = 2166136261; for (let i = 0; i < a.length; i++) k = Math.imul(k ^ Math.round(a[i] * 1000), 16777619); return (k >>> 0).toString(36); };
    const V = (v) => [v.x, v.y, v.z].map(n).join(',');
    const out = [];
    M.group.traverse((o) => {
      const g = o.geometry?.attributes?.position;
      const m = [o.material ?? []].flat();
      const forma = `${o.type} ${g ? `${g.count}/${o.isPoints ? 'pontos' : h(g.array)}` : ''} ${m.map((x) => `${x.type}/${x.transparent}/${x.side}/${!!x.map}`).join(';')}`;
      const jeito = `${V(o.position)} ${[o.rotation.x, o.rotation.y, o.rotation.z].map(n).join(',')} ${V(o.scale)} ${o.visible} ${o.renderOrder} ${m.map((x) => `${x.color?.getHexString?.()}/${n(x.opacity)}/${x.emissive?.getHexString?.()}`).join(';')} ${Object.keys(o.userData).sort().join()}`;
      out.push([forma, jeito]);
    });
    const caixa = (b) => `${V(b.min)} ${V(b.max)}`;
    const mais = [
      `chaves ${Object.keys(M).sort().join()}`,
      `caixas ${M.boxes.map(caixa).join(' | ')}`,
      `retangulos ${M.rects().map((r) => r.map(n).join(',')).join(' | ')}`,
      `interacoes ${(M.interactables ?? []).map((i) => `${JSON.stringify(i.label)} ${V(i.pos)} ${i.r} ${i.enabled()}`).join(' | ')}`,
      `encaixes ${(M.sockets ?? []).map((s) => JSON.stringify(s)).join(' | ')}`,
      `escritas ${(M.inscriptions ?? []).map((i) => `${i.panels.length}/${!!i.hidden}`).join(' ')}`,
      `luzes ${M.emitters.length}`,
      `nao ${!!M.nao} ${typeof M.riscaveis} resolvida ${M.isSolved()} estado ${JSON.stringify(M.estado?.())}`,
    ];
    return { out, mais };
  }, nome);
  const a = await tira();
  await page.waitForTimeout(2500);
  const b = await tira();
  return [...a.out.map(([f, j], i) => (b.out[i]?.[1] === j ? `${f} ${j}` : `${f} (mexe-se)`)), ...b.mais];
}
// o que difere entre duas impressões (o que se mexe numa delas compara-se só pela forma)
export function difere(a, b) {
  const forma = (l) => l.replace(/ \(mexe-se\)$/, '');
  const out = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const [x, y] = [a[i] ?? '(nada)', b[i] ?? '(nada)'];
    if (x === y) continue;
    if (x.endsWith('(mexe-se)') && y.startsWith(forma(x))) continue;
    if (y.endsWith('(mexe-se)') && x.startsWith(forma(y))) continue;
    out.push(`${x.slice(0, 160)} ≠ ${y.slice(0, 160)}`);
  }
  return out;
}
