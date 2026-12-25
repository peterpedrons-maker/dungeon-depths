import re
R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def sub(f,a,b,n=1):
    s=open(R+f).read(); assert s.count(a)==n,(f,a[:50],s.count(a)); open(R+f,'w').write(s.replace(a,b))
sub('fundo.ts',"// (chaves das paletas das salas-quadro","""// ÚLTIMA CHAMADA (cap. 6, s12): a do 6 com quatro tons entre a brasa e a chama, para a pedra fina que o fogo atravessa e a luz que passa pelos vãos dela. Só ali: nas outras
// salas do capítulo a pedra perto do fogo continua a cair nos cinzas
export const PALETTE_SEDA = [...PALETTE_CAP6, '#3e2a24', '#7c4424', '#c4702a', '#ffd46a'];
// (chaves das paletas das salas-quadro""")
sub('fundo.ts',"62: PALETTE_CAP7 };","62: PALETTE_CAP7, 63: PALETTE_SEDA };")
sub('engine/ambience.ts',"o banho do 1 levava os cinzas dele para o roxo)\n","o banho do 1 levava os cinzas dele para o roxo)\n    63: [new THREE.Vector3(1, 1, 1), new THREE.Vector3(1, 1, 1)], // (a paleta da s12 do capítulo 6, «Papel de Seda», fundo.ts)\n")
sub('engine/world.ts',"nada de engasgo ao cruzar de um capítulo para o outro)\n","nada de engasgo ao cruzar de um capítulo para o outro)\n    if (room.chapter === 6 && room.paleta) cx.lutFor(room.paleta(0, 0, 0).de); // (a s12 tem uns tons só dela)\n")
sub('rooms/c6papeldeseda.ts',"    chapter: 6,\n","    chapter: 6,\n    paleta: () => PALETA, // (arte: os tons do fogo na pedra fina)\n")
sub('rooms/c6papeldeseda.ts',"  comeca6();\n","  comeca6();\n  const PALETA = { de: usePalette(63), para: 63, k: 0 };\n")
sub('rooms/c6papeldeseda.ts',"import { solido } from './c4kit';","import { usePalette } from '../fundo';\nimport { solido } from './c4kit';")
f='rooms/c6papeldesedaArte.ts'
s=open(R+f).read()
a=s.index("        float r2 = dot(P6.xy - F12.xy"); b=s.index("        cor12 = mix(cor12, cg, smoothstep(0.0, 0.25, F12.w));")
s=s[:a]+"""        // de onde se está, a chama vê-se através da pedra: uma mancha mais clara no sítio dela, que anda com quem anda
        vec3 olho = (uInv * vec4(cameraPosition, 1.0)).xyz;
        vec3 vai = F12.xyz - olho;
        vec2 ve = olho.xy + vai.xy * clamp((P6.z - olho.z) / (abs(vai.z) < 0.1 ? 0.1 : vai.z), 0.0, 1.0);
        vec2 ch = F12.xy + 0.05 * vec2(sin(uT * 5.3) + sin(uT * 8.9 + 1.0), sin(uT * 6.7 + 2.0));
        float r2 = dot(P6.xy - ch, P6.xy - ch), v2 = dot(P6.xy - ve, P6.xy - ve);
        float perto = 1.0 / (1.0 + 0.62 * r2);
        float g = 0.75 + 4.1 * perto + 0.9 * exp(-v2 * 5.0) * (0.35 + 0.65 * perto);
        // a pedra: nuvens largas, veios que se dobram, e fibras finas; tudo mais escuro contra a luz
        vec2 dob = q12 + 0.34 * (vec2(ru6(q12 * 1.7 + ${n3(i * 7.3)}), ru6(q12 * 1.7 + ${n3(i * 7.3 + 40)})) - 0.5);
        float nuvem = ru6(dob * vec2(2.3, 1.5) + ${n3(i * 7.3)}) * 0.6 + ru6(dob * vec2(6.0, 3.6) + ${n3(i * 3.1 + 5)}) * 0.4;
        float v_a = abs(2.0 * ru6(vec2(dob.x * 1.5 + 0.9 * dob.y, dob.y * 1.9 - 0.7 * dob.x) + ${n3(i * 11.7)}) - 1.0);
        float v_b = abs(2.0 * ru6(vec2(dob.x * 3.1 - 1.7 * dob.y, dob.y * 2.6 + 1.2 * dob.x) + ${n3(i * 5.9 + 30)}) - 1.0);
        float veio = max(smoothstep(0.075, 0.0, v_a), 0.65 * smoothstep(0.07, 0.0, v_b)) + 0.4 * smoothstep(0.3, 0.0, v_a);
        float fibra = ru6(vec2(dob.x * 26.0 + 9.0 * dob.y, dob.y * 3.0)) - 0.5;
        float letra = smoothstep(0.95, 0.45, length(dq * vec2(1.0, 0.95))); // (em volta do talho a pedra é mais limpa)
        g += (2.3 * (nuvem - 0.5) + 0.55 * fibra) * (1.0 - 0.55 * letra) - 1.05 * min(veio, 1.0) * (1.0 - 0.6 * letra);
        g += 0.35 * (ru6(q12 * 38.0) - 0.5);
        // a beira: a luz morre a chegar lá, e no último dedo, onde a pedra é um fio, passa outra vez
        float ent = min(min(${n3(w / 2)} - abs(q12.x), ${n3(h)} - q12.y), q12.y) + 0.03 * (ru6(q12 * 9.0) - 0.5);
        g -= 1.5 * smoothstep(0.3, 0.02, ent);
        g += 1.7 * smoothstep(0.045, 0.012, ent);
        if (!cara) g = 1.0 + 2.4 * perto + 1.2 * nuvem;
        g = mix(g, min(g, 3.05), letra); // (e nunca tão clara que coma a letra)
        g = clamp(g * (0.25 + 0.75 * F12.w), 0.0, 5.99);
        // a rampa da paleta, do escuro à chama, pontilhada entre um tom e o outro
        vec2 bp = floor(mod(gl_FragCoord.xy, 4.0));
        vec2 b2 = floor(bp * 0.5), b1 = mod(bp, 2.0);
        float by = fract(b2.x * 0.5 + b2.y * b2.y * 0.75) * 0.25 + fract(b1.x * 0.5 + b1.y * b1.y * 0.75) + 0.03;
        float gi = floor(g) + step(by, smoothstep(0.12, 0.88, fract(g)));
        vec3 cg = ${RAMPA.map((c, k) => (k < RAMPA.length - 1 ? `gi < ${k}.5 ? ${c} : ` : c)).join('')};
"""+s[b:]
s=s.replace("""  // por trás, a luz: o miolo, onde se talhou, é o mais fino; a beira e o pé, mais grossos; e umas fibras, como no papel de seda. A cor anda pelos tons do fogo da paleta, do escuro ao
  // claro, sem passar pelo vermelho
""","""  // por trás, a luz: nasce onde está a chama e cai em seis tons até à beira; a folha longe do fogo, mais apagada que a de perto
""")
s=s.replace("""        // (os degraus da paleta: a pedra no escuro, o castanho e o dourado do fogo)
""","")
s=s.replace("// ══ AS FOLHAS ══ uma placa","""// (os tons por onde a luz cai, da beira à chama; `PALETTE_SEDA`, fundo.ts)
const RAMPA = ['#1e1e22', '#3e2a24', '#7c4424', '#c4702a', '#ffb02e', '#ffd46a', '#fff3a8'].map((h) => `vec3(${new THREE.Color(h).toArray().map(n3).join(', ')})`);

// ══ AS FOLHAS ══ uma placa""")
open(R+f,'w').write(s)
