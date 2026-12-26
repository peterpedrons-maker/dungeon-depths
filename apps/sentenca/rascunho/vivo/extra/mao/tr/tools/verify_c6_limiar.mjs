// AS SALAS 13 e 14 DO CAPÍTULO 6, «Nem Ninguém» e «Passo Curto» (sem puzzle), no papel: da s13 não se vê o Escrivão, nem com a porta aberta (a folha diz «nem ninguém»); na s14 ele
// está no caminho mas passa-se por ele; a soleira apanha quem não para; e os passos dele não atravessam nada. Uso: node tools/verify_c6_limiar.mjs. (A cena a jogar: verify_c6_jogo.mjs.)
import { readFileSync } from 'node:fs';
const le = (p) => readFileSync(new URL(`../src/scene/${p}`, import.meta.url), 'utf8');
const sala = (a) => JSON.parse(le(`rooms/${a}.ts`).match(/^const SALA = ([^]*?); \/\/ fim da SALA/m)[1]);
const num = (re) => +le('kit.ts').match(re)[1];
const DW = num(/export const DW = ([\d.]+)/);
let fail = 0;
const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) fail++; };
const [A, B] = [sala('c6nemninguem'), sala('c6passocurto')];
const E = B.ele;
const w = (S, [x, z]) => [S.mundo.origem[0] + x, S.mundo.origem[1] + z];
// as duas bocas do corredor entre as salas
const [xa, za] = w(A, [A.caixa.X0, A.mundo.saida.z]);
const [xb, zb] = w(B, [B.caixa.X1, B.mundo.entrada.z]);
ok(Math.abs(za - zb) < 1e-6, `o corredor da s13 à s14 é reto (${(xa - xb).toFixed(1)} m): sem dobra que esconda`);
// a s13 vê um corpo (um círculo de raio r) se alguma reta das duas bocas lhe toca. O pior olho possível está no próprio vão da porta da s13
const folga = ([x, z], r) => {
  const [hx, hz] = w(B, [x, z]);
  let min = 1e9;
  for (let k = 0; k < 360; k++) {
    const [px, pz] = [hx + r * Math.cos((k * Math.PI) / 180), hz + r * Math.sin((k * Math.PI) / 180)];
    for (const s of [-1, 1]) { // a reta que passa rente a cada quina da boca de cá, até o plano da boca da s13
      const z22 = pz + ((zb + s * DW - pz) * (xa - px)) / (xb - px);
      min = Math.min(min, pz < zb ? (s < 0 ? z22 - (za + DW) : 1e9) : s > 0 ? za - DW - z22 : 1e9);
    }
  }
  return min;
};
const f = folga(E.espera, 0.5);
ok(f > 0, `da s13, de qualquer ponto e com a porta aberta, não se vê ninguém na s14 (a reta mais perto passa ${f.toFixed(2)} m ao lado, com o corpo a 0,5 m de raio)`);
ok(folga([0.3, -12.7], 0.5) < 0, '(a conta sabe dizer que não: no primeiro lugar pensado, via-se)');
// no caminho: rente à reta da entrada à saída; e passa-se dos dois lados
const [ex, ez, sx, sz] = [B.caixa.X1, B.mundo.entrada.z, B.mundo.saida.x, B.caixa.Z0];
const L = Math.hypot(sx - ex, sz - ez);
const d = Math.abs((E.espera[0] - ex) * (sz - ez) - (E.espera[1] - ez) * (sx - ex)) / L;
ok(d < 0.3, `ele está no caminho: a ${d.toFixed(2)} m da reta da entrada à saída`);
ok(E.espera[1] - 0.28 - B.caixa.Z0 > 1.5 && B.caixa.X1 - E.espera[0] - 0.28 > 1.5, 'e passa-se por ele dos dois lados');
// a soleira cobre a boca inteira da saída, e nada do lugar dele nem dos lados
const [x0, z0, x1, z1] = E.soleira;
ok(x0 < sx - DW && x1 > sx + DW && z0 < sz && z1 > sz + 0.6, 'a soleira cobre a boca da saída de lado a lado');
ok([E.espera, ...E.lados].every(([x, z]) => x + 0.28 < x0 || x - 0.28 > x1 || z - 0.28 > z1), 'e ele nunca fica nela parado');
ok(E.lados.every(([x, z]) => Math.abs(x - sx) - 0.28 > DW + 0.3 && z - 0.28 > B.caixa.Z0), 'encostado, não tapa a porta nem entra na parede');
const passos = E.lados.map(([x, z]) => Math.hypot(x - E.espera[0], z - E.espera[1]).toFixed(1));
ok(true, `os passos: ${passos[0]} m; se ele estiver barrado, ${passos[1]} m`);
// a folha: ao pé da porta da s13
ok(Math.abs(A.folha.p[1] - A.mundo.saida.z) < 0.5 && A.folha.p[0] - A.caixa.X0 < 0.3, 'a folha está encostada à porta da s13');
console.log(fail ? `\n${fail} FALHOU` : '\nOK');
process.exit(fail ? 1 : 0);
