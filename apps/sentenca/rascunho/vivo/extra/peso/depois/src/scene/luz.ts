// DOIS AJUSTES NA LUZ DE TODO MATERIAL (DESIGN.md §268; pedidos do Pedro, 22/12: «pode mexer na luz das salas» e «melhorar as águas»). Mexe nos
// pedaços de shader do three.js antes de qualquer material ser montado: tem de ser a PRIMEIRA importação da cena (scene.ts).
//  1. A LUZ QUE VOLTA: na vida, a tocha acende a parede e a parede acende o resto. Aqui uma chama só clareava o que olhava para ela; o lado de trás, o teto
//     logo acima e o chão embaixo de uma peça ficavam no escuro chapado. Agora uma fração de cada chama chega a tudo o que está perto dela, olhe
//     para onde olhar (na sombra dela, não: a sombra continua sombra). Uma soma por luz, nada de luz nova.
//  2. A FUNDURA NO ALFA: o que é opaco grava no alfa da imagem a distância até o olho (m). O pós-processo não usa esse canal, e a ÁGUA lê nele o que há
//     embaixo e em volta dela (agua.ts). (Nunca menos que 1: para quem lê o alfa como «há algo aqui», como o dado da mão, continua valendo 1.)
import * as THREE from 'three';

const VOLTA = 0.13;
const C = THREE.ShaderChunk as Record<string, string>;
const troca = (nome: string, de: string, para: string) => {
  if (!C[nome].includes(de)) console.error('luz.ts: o three.js mudou em', nome); // i18n-ok
  C[nome] = C[nome].replace(de, para);
};
troca('lights_lambert_pars_fragment', 'vec3 irradiance = dotNL * directLight.color;', `vec3 irradiance = ( dotNL * ${(1 - VOLTA).toFixed(2)} + ${VOLTA.toFixed(2)} ) * directLight.color;`);
troca('lights_phong_pars_fragment', 'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', `reflectedLight.directDiffuse += ( irradiance * ${(1 - VOLTA).toFixed(2)} + ${VOLTA.toFixed(2)} * directLight.color ) * BRDF_Lambert( material.diffuseColor );`);
troca('opaque_fragment', 'gl_FragColor = vec4( outgoingLight, diffuseColor.a );', `gl_FragColor = vec4( outgoingLight, diffuseColor.a );
#ifdef OPAQUE
gl_FragColor.a = max( 1.0, 1.0 / gl_FragCoord.w );
#endif`);
