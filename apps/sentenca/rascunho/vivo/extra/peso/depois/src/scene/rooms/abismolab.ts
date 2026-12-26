// A SALA DE TESTE DO ABISMO (?vitrine=abismo; docs/cap5/planta.md §11). FORA do jogo: sem puzzle, nada salvo, nenhum furo. Serve para o Pedro ver o lugar
// e para medir se ele cabe, antes de a s4 («A Beira») e as outras que o veem existirem. O abismo inteiro é a peça ../abismo.ts; aqui só se põe o chão de
// onde se olha: a BEIRA (em cima, ao norte), o PARAPEITO (13 m abaixo, em frente) e o fundo. A calha também se anda (do parapeito ao fundo e de volta).
//   &de=beira (padrão) | parapeito | fundo: onde se começa
//   &aceso=1: os quatro braseiros acesos (como fica depois da s13)
import * as THREE from 'three';
import { AB, BOCAS, bocaGeo, bloco, calhaPerto, folhaGeo, fundoY, juntaPedras, makeAbismo, type Boca } from '../abismo';
import { usePalette } from '../fundo';
import { Kit } from '../kit';
import type { Ctx, Room, Surface } from '../types';
import { T } from '../../i18n';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const [X, Y, Z] = [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)];
const N = (v: THREE.Vector3) => v.clone().negate();
const LOJA = { x0: 0.6, x1: 9.8, z0: 0.5, z1: 3.9, y1: 16.6 }; // o parapeito: a faixa de rocha entre a s12 e o abismo
const FUNDO_BEIRA = -30.5;

export function buildAbismoLab(ctx: Ctx): Room {
  usePalette(5);
  const q = new URLSearchParams(location.search);
  const de = q.get('de') ?? 'beira';
  const kit = new Kit('crypt');
  kit.lively = true;
  const ab = makeAbismo(kit, ctx, { abertas: ['s12', 's13'] });

  // ── A BEIRA (a s4, 24 × 4,5 m): o chão liso, a parede de trás, o teto baixo e as duas bocas dos corredores ──
  {
    const B = AB.BEIRA;
    const T1 = AB.BEIRA_TETO;
    const leste: Boca = { c: V(12, B, -28.25), n: [-1, 0], w: 2.2, h: 2.7, prof: 2 };
    const oeste: Boca = { c: V(-12, B, -28.25), n: [1, 0], w: 2.2, h: 2.7, prof: 2 };
    const claro = (_x: number, _y: number, z: number) => 0.7 + 0.45 * Math.max(0, Math.min(1, (z + 30.5) / 4));
    const m = new THREE.Mesh(
      juntaPedras([
        folhaGeo({ o: V(-12.3, B, -26.42), u: X, v: N(Z), lu: 24.6, lv: 4.4, cell: 0.8, amp: 0, k: claro }),
        folhaGeo({ o: V(-12.3, B - 0.2, FUNDO_BEIRA), u: X, v: Y, lu: 24.6, lv: 7.6, cell: 0.8, amp: 0.8, seed: 31, k: (_x, y) => 1.05 - 0.05 * (y - B) }),
        folhaGeo({ o: V(-12.3, T1 - 0.2, -31), u: X, v: Z, lu: 24.6, lv: 5.3, cell: 0.9, amp: 0.7, seed: 32, k: 0.65 }),
        folhaGeo({ o: V(12, B - 0.2, -31), u: Z, v: Y, lu: 5.2, lv: 7.6, cell: 0.5, amp: 0.4, seed: 33, furos: [leste], k: 0.9 }),
        folhaGeo({ o: V(-12, B - 0.2, -25.8), u: N(Z), v: Y, lu: 5.2, lv: 7.6, cell: 0.5, amp: 0.4, seed: 34, furos: [oeste], k: 0.9 }),
        bocaGeo(leste),
        bocaGeo(oeste),
      ]),
      ab.pedra,
    );
    m.userData.noShadow = true;
    m.receiveShadow = true;
    kit.add(m);
  }
  // ── O PARAPEITO (a s12): uma galeria rasa na rocha, com o peitoril baixo e gasto, a boca do tobogã ao lado e a passagem para a sala atrás ──
  {
    const { x0, x1, z0, z1, y1 } = LOJA;
    const P = AB.PARAPEITO;
    const sala: Boca = { c: V(8, P, z1), n: [0, -1], w: 2.0, h: 2.7, prof: 1.6 };
    const dentro = (b: Boca): Boca => ({ ...b, c: b.c.clone().setZ(z0), n: [0, 1], prof: 0.45, aro: 0.32 });
    const furos = [dentro(BOCAS.s12), dentro(BOCAS.s13)];
    const m = new THREE.Mesh(
      juntaPedras([
        bloco(x0 - 0.3, x1 + 0.3, P - 0.4, P, -0.35, z1 + 0.2, 0.95, 0.9),
        folhaGeo({ o: V(x0 - 0.2, P - 0.1, z0), u: X, v: Y, lu: x1 - x0 + 0.4, lv: y1 - P + 0.2, cell: 0.35, amp: 0, furos, k: 0.8 }),
        folhaGeo({ o: V(x1 + 0.2, P - 0.1, z1), u: N(X), v: Y, lu: x1 - x0 + 0.4, lv: y1 - P + 0.2, cell: 0.5, amp: 0.35, seed: 41, furos: [sala], k: 0.8 }),
        folhaGeo({ o: V(x0, P - 0.1, z1 + 0.1), u: N(Z), v: Y, lu: z1 - z0 + 0.2, lv: y1 - P + 0.2, cell: 0.7, amp: 0.3, seed: 42, k: 0.75 }),
        folhaGeo({ o: V(x1, P - 0.1, z0 - 0.1), u: Z, v: Y, lu: z1 - z0 + 0.2, lv: y1 - P + 0.2, cell: 0.7, amp: 0.3, seed: 43, k: 0.75 }),
        folhaGeo({ o: V(x0 - 0.2, y1, z0 - 0.1), u: X, v: Z, lu: x1 - x0 + 0.4, lv: z1 - z0 + 0.3, cell: 0.7, amp: 0.4, seed: 44, k: 0.55 }),
        ...furos.map((b) => bocaGeo(b, true)),
        bocaGeo(sala),
      ]),
      ab.pedra,
    );
    m.userData.noShadow = true;
    m.receiveShadow = true;
    kit.add(m);
  }

  if (q.has('aceso')) for (let i = 0; i < 4; i++) ab.acende(i, true, true);
  kit.bake();

  // ── por onde se anda: a beira, o parapeito, e o que o abismo diz (a calha, a margem, a água rasa) ──
  const chao = (x: number, z: number, pes: number): number | null => {
    if (Math.abs(pes - AB.BEIRA) < 1.5 && Math.abs(x) < 11.55 && z > FUNDO_BEIRA + 0.55 && z < -26.4) return AB.BEIRA;
    if (Math.abs(pes - AB.PARAPEITO) < 0.9) {
      const boca = Math.abs(x - 8) < 0.9 && z > -0.45 && z <= LOJA.z0 + 0.35;
      if (boca || (x > LOJA.x0 + 0.45 && x < LOJA.x1 - 0.45 && z > LOJA.z0 + 0.35 && z < LOJA.z1 - 0.5)) return AB.PARAPEITO;
    }
    return ab.chao(x, z, pes);
  };
  const ult = V(1e9, 0, 0);
  const comeca = { beira: [V(5.5, AB.BEIRA, -26.6), Math.PI * 0.84], parapeito: [V(4, AB.PARAPEITO, 0.95), 0], fundo: [V(8.2, 0, -9), Math.PI / 2] } as Record<string, [THREE.Vector3, number]>;
  const [start, startYaw] = comeca[de] ?? comeca.beira;

  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__abismo = { ab, chao, acende: (on: boolean) => ab.braseiros.forEach((_, i) => ab.acende(i, on, true)) };

  return {
    chapter: 5,
    name: 'Teste do Abismo', // i18n-ok (o identificador; a tela mostra roomTitle, nos três idiomas)
    subtitle: T('O abismo.', 'The abyss.', 'El abismo.'),
    theme: 'crypt',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: FUNDO_BEIRA - 1,
    entranceZ: 5,
    start,
    startYaw,
    // (a câmera corta em 40 m: a névoa fecha antes, e o corte nunca se vê; o progresso do jogador ainda empurra o `far` 3,5 m, scene.ts)
    fog: { color: '#0a0814', near: 19, far: 38.5 },
    ambient: { color: 0x6e6890, intensity: 1.0 },
    boxes: [...kit.boxes],
    rects: () => [],
    ambience: { size: 1 },
    clampPlayer(p) {
      const pes = p.y - 1.6;
      if (Math.hypot(p.x - ult.x, p.z - ult.z) > 1.5) {
        ult.copy(p); // (um teletransporte dos testes)
        return;
      }
      if (chao(p.x, p.z, pes) !== null) {
        ult.copy(p);
        return;
      }
      // (barrado: escorrega ao longo da borda)
      if (chao(p.x, ult.z, pes) !== null) p.z = ult.z;
      else if (chao(ult.x, p.z, pes) !== null) p.x = ult.x;
      else {
        p.x = ult.x;
        p.z = ult.z;
      }
      ult.copy(p);
    },
    surfaceAt: (x, z): Surface => (start.y < 3 && fundoY(x, z) < AB.AGUA && z > AB.Z0 && z < 0 ? 'water' : 'stone'),
    onStep(_k, x, z) {
      if (ab.molhado(x, z, fundoY(x, z))) ab.anel(x, z);
    },
    clampDie(p, v, e, R) {
      const bate = (eixo: 'x' | 'z', lim: number, s: 1 | -1) => {
        if ((p[eixo] - lim) * s > 0) {
          p[eixo] = lim;
          if (v[eixo] * s > 0) v[eixo] *= -e;
        }
      };
      bate('x', 12 - R, 1);
      bate('x', -12 + R, -1);
      bate('z', FUNDO_BEIRA + 0.4 + R, -1);
      bate('z', LOJA.z1 - 0.3 - R, 1);
      if (p.z < AB.Z0 && p.y < AB.BEIRA - 0.3) bate('z', AB.Z0 + R, -1);
      if (p.z > AB.Z1 - R && (p.y < AB.PARAPEITO - 0.3 || p.y > LOJA.y1)) bate('z', AB.Z1 - R, 1);
      const c = calhaPerto(p.x, p.z);
      const y = c.y + Math.min(1.1, c.lat * c.lat) * 0.7;
      if (!c.fora && Math.abs(c.lat) < 1.5 && p.y < y + R && p.y > y - 0.9 && v.y < 0) {
        p.y = y + R;
        v.y *= -e;
      }
    },
    groundY: (x, z, pes) => chao(x, z, pes ?? start.y) ?? (z < AB.Z0 ? AB.BEIRA : z > AB.Z1 ? AB.PARAPEITO : fundoY(x, z)),
    dieFloor: (x, z) => (z < AB.Z0 - 0.2 ? AB.BEIRA : z > AB.Z1 ? AB.PARAPEITO : fundoY(x, z)),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      ab.update(dt, t);
    },
    reset() {},
    dispose: () => ab.dispose(),
  };
}
