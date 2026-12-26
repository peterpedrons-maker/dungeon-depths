// Verifica «O ABISMO» (capítulo 5, s13; cena jogável; docs/cap5/puzzles.md §13). Lê o bloco SALA (src/scene/rooms/c5abismo.ts) e usa a MESMA regra do jogo
// (src/scene/escorregaRegra.js). Prova:
//   1. a planta; 2. escorregar: acaba sempre, com qualquer mão, sem pressa e sem parar; 3. a vista: quantos graus por segundo; 4. a gema: uma resposta só, a
//   sorte e a força bruta, as leituras erradas; 5. as palavras; 6. nada do capítulo 6.
// (o que só o jogo prova, andar de volta, não cair, salvar no meio: tools/verify_c5_jogo.mjs --sala abismo)
// Uso: node tools/verify_c5_abismo.mjs
import { readFileSync } from 'node:fs';
import { CatmullRomCurve3, Vector3 } from 'three';
import { abreTranca, comeca, conta, E, escorrega, valor, vista } from '../src/scene/escorregaRegra.js';
import { dados, lerSala, plantaJogo, vocabulario } from './entao_modelo.mjs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const h = (s) => (s < 5400 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(1)} h`);
const { SALA, fonte } = lerSala('c5abismo');
console.log(`(o bloco SALA de ${fonte})`);

// a linha da calha, refeita dos pontos da planta como em src/scene/abismo.ts (LINHA)
const src = readFileSync(new URL('../src/scene/abismo.ts', import.meta.url), 'utf8');
const TOB = JSON.parse(/const TOBOGA: \[number, number, number\]\[\] = (\[\[.*?\]\]);/s.exec(src)[1]);
const curva = (() => {
  const P = TOB.map(([x, y, a]) => new Vector3(x - 52, a + 128, y - 106));
  const G = [P[0].clone().add(new Vector3(0, 0, 1.1)), P[0]];
  for (let i = 0; i < P.length - 1; i++) {
    const L = P[i].distanceTo(P[i + 1]);
    const k = Math.min(1.5, L * 0.36) / L;
    G.push(P[i].clone().lerp(P[i + 1], k));
    if (L > 8) for (const f of [0.35, 0.65]) G.push(P[i].clone().lerp(P[i + 1], f));
    G.push(P[i].clone().lerp(P[i + 1], 1 - k), P[i + 1]);
  }
  const c = new CatmullRomCurve3(G, false, 'centripetal');
  c.arcLengthDivisions = 600;
  return c;
})();
const L = curva.getLength();
const N = Math.round(L / 0.5);
const giros = Array.from({ length: N + 1 }, (_, i) => {
  const t = curva.getTangentAt(i / N);
  return Math.atan2(-t.x, -t.z);
});
const volta = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const noS = (s) => {
  const u = Math.max(0, Math.min(N - 0.001, (s / L) * N));
  const i = Math.floor(u);
  const d = volta(giros[i + 1] - giros[i]);
  return { giro: giros[i] + d * (u - i), curva: Math.min(1, Math.abs(d) / (L / N) / 0.45) };
};

console.log('1. A planta');
{
  const j = plantaJogo('O Abismo');
  check(!!j && j.x === 52 && j.z === 106 && j.y === -128 && j.entrada.join() === 'F,8' && j.saida.join() === 'R,-12', 'a origem, a boca do tobogã (sul) e a porta do fundo (leste) são as da planta');
  const c5 = readFileSync(new URL('../src/scene/rooms/c5abismo.ts', import.meta.url), 'utf8');
  check(!/linkedEntry/.test(c5), 'e entra-se de verdade: a sala está ligada à s12 e à s14');
}

console.log('2. Escorregar');
const desce = (mao, reduz, fps = 60) => {
  const e = comeca(E.S0);
  let t = 0;
  let vmin = 99;
  let vmax = 0;
  let giro = 0;
  let falta = 0;
  let r = 'vai';
  while (r !== 'chega' && t < 200) {
    const s0 = e.s;
    const q = mao(t, e.s);
    r = escorrega(e, 1 / fps, q, L, noS(e.s).curva, reduz);
    if (r === 'sobe') r = 'vai';
    const g = vista(e, 1 / fps, volta(noS(e.s).giro - noS(s0).giro), reduz);
    giro = Math.max(giro, Math.abs(g) * fps * (180 / Math.PI));
    falta = Math.max(falta, Math.abs(e.falta) * (180 / Math.PI));
    if (e.s <= s0) return { t: Infinity };
    vmin = Math.min(vmin, e.v);
    vmax = Math.max(vmax, e.v);
    t += 1 / fps;
  }
  return { t, vmin, vmax, giro, falta };
};
{
  const M = { 'sem tocar em nada': () => ({ f: 0, s: 0 }), 'para a frente': () => ({ f: 1, s: 0 }), freando: () => ({ f: -1, s: 0 }) };
  const T0 = {};
  for (const [n, m] of Object.entries(M)) {
    const r = desce(m, false);
    T0[n] = r.t;
    note(`${n}: ${r.t.toFixed(1)} s, de ${r.vmin.toFixed(1)} a ${r.vmax.toFixed(1)} m/s`);
  }
  check(T0['sem tocar em nada'] >= 18 && T0['sem tocar em nada'] <= 30, `a calha tem ${L.toFixed(0)} m; quem só se deixa ir desce em ${T0['sem tocar em nada'].toFixed(0)} s`);
  const rnd = dados(513);
  let pior = 0;
  for (let k = 0; k < 300; k++) {
    let q = { f: 0, s: 0 };
    let ate = 0;
    const r = desce((t) => {
      if (t > ate) [q, ate] = [{ f: rnd() * 2 - 1, s: rnd() * 2 - 1 }, t + rnd() * 2];
      return q;
    }, k % 2 === 1, [20, 60, 144][k % 3]);
    pior = Math.max(pior, r.t);
  }
  check(pior < 60, `com 300 mãos ao acaso (a 20, 60 e 144 quadros por segundo) ela nunca para nem volta, e acaba sempre: ${pior.toFixed(0)} s no pior caso`);
}

console.log('3. A vista');
{
  const a = desce(() => ({ f: 1, s: 0 }), false);
  const b = desce(() => ({ f: 1, s: 1 }), true);
  check(a.giro <= E.GIRO + 0.5 && a.falta < 60, `no mais depressa, a vista gira no máximo ${a.giro.toFixed(0)}° por segundo e fica no máximo ${a.falta.toFixed(0)}° atrás da calha`);
  check(b.giro <= E.GIRO_REDUZ + 0.5 && b.vmax <= E.REDUZ + 0.05 && b.falta < 75, `com «reduzir movimento»: ${b.t.toFixed(0)} s, sempre a ${b.vmax.toFixed(1)} m/s, até ${b.giro.toFixed(0)}° por segundo (${b.falta.toFixed(0)}° atrás), sem se deitar para os lados`);
}

console.log('4. A gema do desvio');
{
  const s12 = readFileSync(new URL('../src/scene/rooms/c5parapeito.ts', import.meta.url), 'utf8');
  const palavras = JSON.parse(/"resposta": (\[[^\]]*\])/.exec(s12)[1]);
  const R = conta(palavras);
  check(R.join() === SALA.desvio.resposta.join(), `na descida da s12 (${palavras.length} palavras) o dado foi ACIMA ${R[0]} vezes e ABAIXO ${R[1]}: é o que a tranca pede`);
  check(/if \(solved\) grande\.poe\(SALA\.resposta/.test(s12), 'e a lousa da s12, resolvida, mostra sempre essa descida (mesmo depois do segredo da folha p43)');
  const alg = [null, 0, 1, 2, 3, 4, 5];
  const linhas = alg.flatMap((a) => alg.map((b) => [a, b]));
  const vals = new Set(linhas.map(valor).filter((v) => v !== null));
  const abrem = linhas.flatMap((a) => linhas.map((b) => [a, b])).filter((x) => abreTranca(x, R));
  const modos = abrem.map((x) => x.map((l) => l.map((n) => n ?? '_').join('')).join(' / '));
  check(vals.size === 36 && abrem.every((x) => valor(x[0]) === 6 && valor(x[1]) === 5), `cada linha vale de 0 a ${Math.max(...vals)}; um só par de números abre (${modos.join('  ou  ')})`);
  const p1 = 1 / vals.size ** 2;
  check(p1 <= 1 / 1000, `ao acaso, 1 em ${vals.size ** 2}`);
  const c = SALA.custo;
  const uma = 4 * 3 * c.clique + c.tentar + c.recusa + c.voltar;
  check((vals.size ** 2 / 2) * uma >= 5 * c.pensar, `testar um por um: ${h((vals.size ** 2 / 2) * uma)} em média (${uma.toFixed(0)} s cada); pensar, contando mais uma ou duas descidas para ler, uns ${h(c.pensar)}`);
  const erra = (l, m) => check(!abreTranca(l, R), m);
  erra([[null, 5], [1, 0]], 'trocar as linhas (ABAIXO em cima): recusa');
  erra([[null, 2], [null, 2]], 'contar os braseiros de cada lado: recusa');
  erra([[1, 1], [null, 4]], 'contar todas as palavras (onze) e os braseiros: recusa');
  const soma = [...Array(12).keys()].filter((a) => abreTranca([[Math.floor(a / 6) || null, a % 6], [Math.floor((11 - a) / 6) || null, (11 - a) % 6]], R)).length;
  note(`(o ponto fraco, dito como é: quem já sabe que são as palavras e que somam onze, mas não conta, tem 12 pares a testar, e ${soma} serve)`);
}

console.log('5. As palavras');
{
  const V5 = vocabulario();
  const usa = ['dado', 'n0', 'n1', 'n5'];
  const falta = usa.filter((w) => !V5.get(w)?.fortes);
  check(!falta.length, `DADO e os algarismos já foram ensinados${falta.length ? ` (FALTAM ${falta})` : ''}; ACIMA e ABAIXO, na s5 e na s12`);
  check(SALA.riscos.map((r) => r.palavra).join() === 'dado,acima,abaixo', 'na ordem em que se escorrega: DADO, ACIMA, ABAIXO');
  // cada palavra numa reta, longe o bastante de uma curva para se ver chegar
  for (const r of SALA.riscos) {
    const gr = [];
    for (let s = r.s - 3; s <= r.s + r.comp; s += 0.5) gr.push(noS(s).giro);
    const dif = Math.max(...gr.map((g) => Math.abs(volta(g - gr[0])))) * (180 / Math.PI);
    check(dif < 20, `${r.palavra}: de ${r.s} a ${(r.s + r.comp).toFixed(1)} m, na reta (${dif.toFixed(0)}° de desvio desde 3 m antes)`);
  }
}

console.log('6. Nada do que vem depois');
check(!/lancar|juiz|julgar/i.test(JSON.stringify(SALA)), 'nem LANÇAR, nem o Juiz');
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
