// A REGRA DA SALA 6 DO CAPÍTULO 6 («Corrente de Ar», na tela «Horário de Visita»; docs/cap6/puzzles.md §7): a gente que anda. JavaScript puro, sem dependências: a sala
// (rooms/c6corrente.ts) e o verificador (tools/verify_c6_corrente.mjs) usam ESTE arquivo. Os tipos estão em visitaRegra.d.ts.
//
// Cada um tem a sua FAIXA (norte-sul) e nunca sai dela. Só faz quatro coisas:
//   1. ANDA reto para onde está virado; diante de uma lâmina que é, para e ESPERA, virado para ela;
//   2. a lâmina deixa de ser: ele PASSA, e segue até a próxima. Quem já começou a passar acaba de passar (a lâmina espera por ele: REGRAS_FACES.md §4.1, regra 4);
//   3. diante da parede da sala, que ninguém disse, dá MEIA-VOLTA;
//   4. dois da mesma faixa que se dão de frente param: ACHARAM-SE, e não andam mais. Se foi no lugar de uma lâmina, ela fica sem voltar, porque há gente nela.
// Medidas em metros, no z local da sala; `d` = +1 para o sul, -1 para o norte.
export const PARA = 0.55; // a que distância da lâmina ele espera
export const VOLTA = 0.7; // a que distância da parede ele dá meia-volta
export const JUNTO = 0.7; // a que distância os dois param
export const CORPO = 0.38; // meio corpo: a menos disto do plano, ele está dentro da lâmina

const planos = (S, p) => S.faixas[p.faixa].laminas.map((id) => ({ id, z: S.planos[id] }));

// todos nos lugares do começo: `S.gente` = [{ q, faixa, diante, lado, d }]: espera a lâmina `diante`, do `lado` dela (-1 = ao norte)
export const comeca = (S) => S.gente.map((g) => ({ q: g.q, faixa: g.faixa, d: -g.lado, z: S.planos[g.diante] + g.lado * PARA, passa: null, junto: null, anda: false }));

// a próxima lâmina à frente dele (a que ele já passa não conta)
function frente(S, p) {
  let m = null;
  for (const l of planos(S, p)) {
    if (l.id === p.passa || (l.z - p.z) * p.d <= 0) continue;
    if (!m || (l.z - m.z) * p.d < 0) m = l;
  }
  return m;
}
// um passo de `dt` segundos. `aberta(id)` = a lâmina não é, agora. Devolve quem se achou neste passo
export function anda(S, gente, aberta, dt) {
  const achou = [];
  for (const p of gente) {
    p.anda = false;
    if (p.junto) continue;
    let resta = S.passo * dt;
    for (let g = 0; g < 4 && resta > 1e-9; g++) {
      const l = frente(S, p);
      const alvo = l ? l.z - p.d * PARA : p.d < 0 ? S.caixa.Z0 + VOLTA : S.caixa.Z1 - VOLTA;
      let falta = (alvo - p.z) * p.d;
      if (l && falta <= 1e-6) {
        if (!aberta(l.id)) break; // (espera)
        p.passa = l.id;
        continue;
      }
      if (falta < 0) falta = 0;
      const v = Math.min(resta, falta);
      p.z += p.d * v;
      resta -= v;
      p.anda = true;
      if (p.passa && (p.z - S.planos[p.passa]) * p.d > CORPO) p.passa = null;
      if (!l && falta - v <= 1e-9) p.d = -p.d; // (a parede da sala)
    }
  }
  for (let i = 0; i < gente.length; i++)
    for (let j = i + 1; j < gente.length; j++) {
      const [a, b] = gente[i].d > 0 ? [gente[i], gente[j]] : [gente[j], gente[i]];
      if (a.junto || b.junto || a.faixa !== b.faixa || a.d <= 0 || b.d >= 0 || a.z > b.z || b.z - a.z > JUNTO) continue;
      const m = (a.z + b.z) / 2;
      const l = planos(S, a).find((q) => Math.abs(q.z - m) < CORPO && aberta(q.id));
      const c = l ? l.z : m;
      for (const [p, s] of [[a, -1], [b, 1]]) Object.assign(p, { z: c + (s * JUNTO) / 2, junto: l ? l.id : 'sala', passa: null, anda: false });
      achou.push(l ? l.id : 'sala');
    }
  return achou;
}
// há alguém no lugar da lâmina (passando, ou os dois que se acharam ali)?
export const dentro = (S, gente, id) => gente.some((p) => p.junto === id || p.passa === id || (p.junto === 'sala' && S.faixas[p.faixa].laminas.includes(id) && Math.abs(p.z - S.planos[id]) < CORPO));
export const segura = (gente, id) => gente.some((p) => p.junto === id);
export const parados = (gente) => gente.every((p) => !p.anda);
// os três pares, cada um no seu lugar (a sala resolvida, num jogo carregado)
export function resolvida(S) {
  const g = comeca(S);
  g.forEach((p) => {
    const par = g.filter((q) => q.faixa === p.faixa);
    const id = S.solucao.pares[p.faixa];
    Object.assign(p, { junto: id, d: p === par[0] ? 1 : -1, z: S.planos[id] + (p === par[0] ? -JUNTO / 2 : JUNTO / 2) });
  });
  return g;
}
