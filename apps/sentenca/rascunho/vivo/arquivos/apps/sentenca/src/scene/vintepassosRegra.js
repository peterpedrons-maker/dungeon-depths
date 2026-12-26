// A REGRA DA SALA 15 DO CAPÍTULO 6, «Vinte Passos» (docs/cap6/puzzles.md §16), num lugar só, sem Three.js: a sala (rooms/c6vintepassos.ts) e o verificador
// (tools/verify_c6_vintepassos.mjs) usam estas mesmas funções. A porta é a lista das pedras nos sete lugares: a fileira de cima (4) e a de baixo (3).
export const FALA = 0.55; // s: o arco fala e as duas pedras trocam de lugar
export const LAJE = 0.75; // s: a laje cede, e a porta responde

// o par de uma frase «EM VEZ DE x, y» (com ou sem CONFIRMADO): a ordem não conta
export const par = (frase) => [frase[1], frase[2]];
// as pedras `a` e `b` trocam de lugar, estejam onde estiverem. null = nada mexe: uma delas não está na porta, é a mesma palavra, ou tem um peso em cima
export function troca(porta, a, b, presas = []) {
  const [i, j] = [porta.indexOf(a), porta.indexOf(b)];
  if (i < 0 || j < 0 || i === j || presas.includes(a) || presas.includes(b)) return null;
  const nova = [...porta];
  [nova[i], nova[j]] = [b, a];
  return nova;
}
// o que a porta responde a quem volta à laje
export function julga(porta, comeco, certa) {
  const k = porta.join();
  return k === certa.join() ? 'abre' : k === comeco.join() ? 'igual' : 'recusa';
}

// A FILA: a Casa ouve uma frase de cada vez (o arco; depois, até ao fim, o pulso que ele fez partir; só então o arco seguinte, ou o julgamento). Cada passagem guarda o que o
// arco dizia e o que pesava na porta NO INSTANTE em que se passou: o que se mexe depois já não conta.
//   { tipo: 'arco', arco, par, presas, pulso }  pulso = havia rastro a partir dele      { tipo: 'juiz' }
export const novaFila = () => ({ itens: [], agora: null, t: 0, noPulso: null });
export function ouve(F, item) {
  F.itens.push(item);
}
export const calada = (F) => !F.agora && !F.itens.length;
// `o`: arco(item) = ele fala, agora; pulsa(item) = o pulso parte; luzes() = quantos pulsos ainda correm; cede() = a laje desce; juiz() = a porta responde
export function anda(F, dt, o) {
  if (!F.agora) {
    F.agora = F.itens.shift() ?? null;
    F.t = 0;
    if (!F.agora) return;
    if (F.agora.tipo === 'juiz') return o.cede();
    o.arco(F.agora);
    if (F.agora.pulso) o.pulsa((F.noPulso = F.agora));
    return;
  }
  F.t += dt;
  if (F.agora.tipo === 'juiz') {
    if (F.t < LAJE) return;
    F.agora = null;
    return o.juiz();
  }
  if (F.agora.pulso && o.luzes() > 0) F.t = 0; // (e, quando ele chega, o tempo de a frase de lá falar)
  else if (F.t >= FALA) F.agora = F.noPulso = null;
}
