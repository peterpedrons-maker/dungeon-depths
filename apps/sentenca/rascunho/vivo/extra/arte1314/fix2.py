R='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
def ed(f,ps):
    s=open(R+f).read()
    for a,b in ps:
        assert s.count(a)==1,(f,a[:80],s.count(a)); s=s.replace(a,b)
    open(R+f,'w').write(s)
ed('c5abismoArte.ts',[
("varying vec2 vU; varying vec3 vP; void main(){ vU = uv; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }'",
 "varying vec2 vU; varying vec3 vV; void main(){ vU = uv; vec4 v = modelViewMatrix * vec4(position, 1.0); vV = v.xyz; gl_Position = projectionMatrix * v; }'"),
("uniform float uT; uniform float uDim; uniform float uW; varying vec2 vU; varying vec3 vP;","uniform float uT; uniform float uDim; uniform float uW; varying vec2 vU; varying vec3 vV;"),
("          float a = 0.0;\n          float claro = 0.0;\n","          float a = 0.0;\n          float claro = 0.0;\n          // (quem escorrega atravessa a cortina: a um palmo do olho, um fio virava uma faixa lisa de cima a baixo. De perto ele afina e some)\n          float longe = smoothstep(1.0, 4.0, length(vV));\n          if (longe < 0.03) discard;\n"),
("on *= step(x, 0.1 + 0.2 * k);","on *= step(x, (0.1 + 0.2 * k) * (0.15 + 0.85 * longe));"),
("vec4(cor * uDim, 0.4 + 0.5 * a);","vec4(cor * uDim, (0.4 + 0.5 * a) * longe);"),
])
ed('c5cinzafria.ts',[
("    const halo = kit.flameGlow(x, y + s * 0.6, z, s * 3);\n",
"""    const halo = kit.flameGlow(x, y + s * 0.6, z, s * 3);
    // (o halo comum é um pontilhado de 24 quadros, feito para tochas ao longe; aqui o fogo está a um metro e meio do olho, e ele virava um xadrez na parede)
    halo.material.map = haloLiso();
"""),
("export function buildC5CinzaFria(","""// o halo das chamas desta sala: liso, sem pontilhado
let liso: THREE.Texture | null = null;
function haloLiso() {
  if (liso) return liso;
  const N = 64;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
  for (const [k, a] of [[0, 0.8], [0.25, 0.42], [0.55, 0.13], [1, 0]]) r.addColorStop(k, `rgba(255,190,100,${a})`);
  g.fillStyle = r;
  g.fillRect(0, 0, N, N);
  return (liso = new THREE.CanvasTexture(c));
}

export function buildC5CinzaFria("""),
])
