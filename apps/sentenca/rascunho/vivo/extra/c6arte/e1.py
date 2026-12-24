import re
p='src/scene/rooms/c6kit.ts'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)>=1,(p,a[:60]); s=s.replace(a,b,n)
sub("import type { Box, Rect, Riscavel } from '../types';","import type { Box, Rect, Riscavel } from '../types';\nimport { Desfaz, emCinza, pedra6, pontosDoQueNaoE, type Fio6, type Luz6 } from './c6arte';")
sub("""  corpo: THREE.Group;
}
// (chamar DEPOIS""","""  corpo: THREE.Group;
  anda(dt: number): void; // (com a arte) a onda que a desfaz e a refaz, e a luz da frase
}
// (chamar DEPOIS""")
sub("export function lamina(kit: Kit, l: LaminaDef, seed: number, ocupado?: () => boolean): Lamina {","export function lamina(kit: Kit, l: LaminaDef, seed: number, ocupado?: () => boolean, luz?: Luz6): Lamina {")
sub("""  const folha = new THREE.Mesh(geo, mats6().lamina);""","""  // (com a arte: a pedra em folhas, que se abre numa onda; docs/cap6/arte.md)
  const D = luz ? new Desfaz(Math.max(w, d), h) : null;
  if (D) {
    const p = geo.attributes.position as THREE.BufferAttribute;
    geo.setAttribute('aQ', new THREE.Float32BufferAttribute(Array.from({ length: p.count }, (_, i) => [(l.eixo === 'x' ? p.getZ(i) : p.getX(i)) + D.w / 2, p.getY(i) + h / 2]).flat(), 2));
  }
  const pele = luz && D ? pedra6(luz, { desfaz: D, tom: l.palavras.at(-1) === 'conf' ? 0.82 : 1 }) : mats6().lamina;
  const folha = new THREE.Mesh(geo, pele);""")
sub("""  const vulto = new THREE.Mesh(geo, mats6().nada);""","""  const vulto = D ? pontosDoQueNaoE(D, new THREE.PlaneGeometry(D.w, h), { alto: Math.min(8, h * 1.6) }) : new THREE.Mesh(geo, mats6().nada);""")
sub("""  some.add(vulto);
  some.visible = false;""","""  some.add(vulto);
  const resto = D ? new THREE.Mesh(geo, pele) : null; // (a pedra que ainda não se abriu, enquanto a onda passa)
  if (D && resto) {
    vulto.geometry.setAttribute('aQ', new THREE.Float32BufferAttribute([0, h, D.w, h, 0, 0, D.w, 0], 2));
    if (l.eixo === 'x') vulto.rotation.y = -Math.PI / 2;
    resto.position.copy(folha.position);
    resto.visible = false; // (a leitura não olha se o pai se vê: uma malha opaca acesa aqui taparia a vista)
    resto.userData.noPlan = resto.userData.noCollide = resto.userData.noShadow = true;
    some.add(resto);
  }
  some.visible = false;""")
sub("""  // a frase, dos dois lados""","""  const letras: THREE.Material[] = [];
  const fios: Fio6[] = [];
  // a frase, dos dois lados""")
sub("""        apagada(ins, corpo, some);
      }
    }
  }""","""        if (luz) for (const q of ins.panels) letras.push(emCinza(q.mat, 1.5));
        apagada(ins, corpo, some, !!luz);
      }
    }
    if (luz) {
      const y = (l.y0 ?? 0) + (l.nivel ?? 1.9);
      for (const lado of [-1, 1]) {
        const N = l.eixo === 'x' ? V(lado, 0, 0) : V(0, 0, lado);
        const em = (a: number) => (l.eixo === 'x' ? V(l.c + (lado * ESPESSURA) / 2, y, a) : V(a, y, l.c + (lado * ESPESSURA) / 2));
        fios.push(luz.linha(em(l.de + 0.3), em(l.ate - 0.3), N, { forca: 1.15, alcance: 6, frases: n }));
      }
    }
  }
  if (luz && (l.y0 ?? 0) < 0.1) luz.rego(c[0] - 0.05, c[2] - 0.05, c[3] + 0.05, c[5] + 0.05);""")
sub("""riscar: (on) => poe(!on) }
    : null;""","""riscar: (on) => poe(!on), espera: D ? (on) => D.espera(on) : undefined }
    : null;""")
sub("""    risc.riscar = (on) => ((e = !on), r0(on));
  }""","""    risc.riscar = (on, onde) => {
      e = !on;
      r0(on);
      if (!D || !resto) return;
      D.risca(on, on && onde ? [(l.eixo === 'x' ? onde.z : onde.x) - l.de, onde.y - c[1]] : undefined);
      resto.visible = on;
    };
    if (D) risc.semPontos = true;
  }
  const anda = (dt: number) => {
    if (!D || !resto || !D.anda(dt)) return;
    for (const f of fios) f.liga(1 - D.k);
    for (const m of letras) m.opacity = 1 - D.k;
    if (D.aberta) resto.visible = false;
  };""")
sub("return { id: l.id, risc, box, corpo, rects:","return { id: l.id, risc, box, corpo, anda, rects:")
sub("export function apagada(ins: Inscription, corpo: THREE.Group, some: THREE.Group) {","export function apagada(ins: Inscription, corpo: THREE.Group, some: THREE.Group, cinza = false) {")
sub("""    m.position.copy(mesh.position);
    m.quaternion""","""    if (cinza) emCinza(m.material as THREE.MeshLambertMaterial);
    m.position.copy(mesh.position);
    m.quaternion""")
open(p,'w').write(s)

p='src/scene/types.ts'; s=open(p).read()
sub("""  riscar(on: boolean): void; // true = deixou de ser; false = voltou
}""","""  riscar(on: boolean, onde?: THREE.Vector3): void; // true = deixou de ser (`onde` = por onde o dado ou o eco entrou, na sala); false = voltou
  espera?(on: boolean): void; // (o desenho) ninguém mais a risca, mas há alguém dentro: ela ainda não voltou
  semPontos?: boolean; // a sala desenha o que sobra dela; o motor não põe o contorno de pontos
}""")
open(p,'w').write(s)

p='src/scene/engine/nao.ts'; s=open(p).read()
sub("""    if ((antes === 'e') !== (dep === 'e')) c.riscar(dep !== 'e');
    poeContorno""","""    if ((antes === 'e') !== (dep === 'e')) c.riscar(dep !== 'e', dep !== 'e' ? (dado?.room === ri && dado.id === c.id ? cx!.dieP : ecoBruto(ri)?.pos) : undefined);
    c.espera?.(dep === 'espera');
    poeContorno""")
sub("  if (!on || !c.solido?.length) {","  if (!on || !c.solido?.length || c.semPontos) {")
sub("""  c.riscar(true);
  poeContorno(ri, c, true);""","""  c.riscar(true);
  c.espera?.(true);
  poeContorno(ri, c, true);""")
open(p,'w').write(s)
p='src/scene/engine/ambience.ts'; s=open(p).read()
sub("""    4: [new THREE.Vector3(0.94, 1.01, 1.03), new THREE.Vector3(0.96, 1.01, 1.01)],
""","""    4: [new THREE.Vector3(0.94, 1.01, 1.03), new THREE.Vector3(0.96, 1.01, 1.01)],
    6: [new THREE.Vector3(1, 1, 1), new THREE.Vector3(1, 1, 1)], // (o capítulo 6 quase não tem cor: o banho do 1 levava os cinzas dele para o roxo)
""")
open(p,'w').write(s)
