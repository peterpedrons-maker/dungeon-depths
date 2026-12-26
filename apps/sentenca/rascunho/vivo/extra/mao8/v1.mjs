const b = { TOPO: 2.1, PISO: 1.35, REC: 0.33, alvo: [0.17, 1.79], D: [-0.35, -0.9, -0.2] };
export default [
 ['A dx.42 t.5', { ...b, dx: 0.42, P: { lean: 1, tomba: 0.5, headPitch: -0.2 } }],
 ['B dx.42 t.8 c-.2', { ...b, dx: 0.42, P: { lean: 1, tomba: 0.8, curva: -0.15, headPitch: -0.3 } }],
 ['C yaw-.4 dx.45', { ...b, dx: 0.45, yaw: -0.4, P: { lean: 1, tomba: 0.5, curva: 0.1, headPitch: -0.3 } }],
 ['D linha', { ...b, alvo: [0, 1.62], dx: 0.42, P: { lean: 1, tomba: 0.7, curva: 0.35, headPitch: -0.3 } }],
 ['E linha yaw', { ...b, alvo: [0, 1.62], dx: 0.4, yaw: -0.35, P: { lean: 1, tomba: 0.7, curva: 0.35, headPitch: -0.4 } }],
 ['F linha 2.0', { ...b, TOPO: 2.05, PISO: 1.3, alvo: [0, 1.62], dx: 0.42, P: { lean: 1, tomba: 0.8, curva: 0.2, headPitch: -0.4 } }],
];
