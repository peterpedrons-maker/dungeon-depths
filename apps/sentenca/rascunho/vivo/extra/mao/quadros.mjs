// (olho e alvo nas coordenadas dele, em metros; `mesa` = a pedra em que ele pousa [altura, frente, fundo]; `parede` = a pedra em pé [x|z, onde])
export const QUADROS = {
  poco: { cena: 'O Poço', t: 7.4, olho: [-1.5, 1.7, 2.3], alvo: [-0.1, 1.05, 0.6], fov: 34, dado: true, mesa: [0.8, 0.12, 0.55] },
  semnome: { cena: 'O Museu (Sem Nome)', t: 8, olho: [-0.75, 1.62, 1.9], alvo: [0, 1.2, 0.35], fov: 34, dado: true },
  lendo: { cena: 'O Museu (Sem Nome)', t: 11, olho: [-0.75, 1.75, 1.75], alvo: [0, 1.25, 0.4], fov: 32, dado: true },
  sofa: { cena: 'O Sofá', t: 6, olho: [0.0, 1.55, 2.4], alvo: [-0.25, 1.35, 0.1], fov: 34 },
  varal: { cena: 'O Varal', t: 6, olho: [0.4, 1.5, 2.4], alvo: [-0.2, 1.3, 0.2], fov: 34 },
  descida: { cena: 'O Juiz', t: 4, olho: [1.4, 1.35, 1.9], alvo: [0.2, 0.85, 0.35], fov: 34, mesa: [0.64, 0.2, 0.6] },
  nota: { cena: 'A nota', t: 5, olho: [-1.1, 1.5, 1.7], alvo: [-0.1, 1.2, 0.35], fov: 34, papel: true },
  notagiz: { cena: 'A nota', t: 12.5, olho: [-1.1, 1.5, 1.7], alvo: [-0.1, 1.25, 0.35], fov: 34 },
  estante: { cena: 'A Biblioteca (escreve', t: 4, olho: [-1.6, 1.5, 0.9], alvo: [-0.1, 1.25, 0.35], fov: 34 },
  limiar: { cena: 'O Limiar', t: 4, olho: [-1.3, 1.5, 1.6], alvo: [-0.1, 1.25, 0.35], fov: 34 },
  maisnova: { cena: 'A Mais Nova', t: 3.4, olho: [-1.5, 1.3, 1.6], alvo: [0, 0.75, 0.5], fov: 36, mesa: [0.489, 0.52, 1.1] },
};
