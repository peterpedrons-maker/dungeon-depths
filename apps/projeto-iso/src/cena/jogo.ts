// O LAÇO: monta a tela de baixa resolução, a câmera, a luz, o céu, a praça e o Escrivão; roda a simulação em passo fixo (1/60 s) e desenha.
// Parâmetros na URL (para depurar e fotografar): ?pix=240 (altura da imagem interna), ?view=12 (metros na altura da tela), ?night (começa de
// noite), ?dusk=0.35 (o quanto a tarde caiu), ?nolut (sem a paleta), ?camat=x,z (câmera fixa num ponto), ?at=x,z (onde o Escrivão começa).
// Para os testes: window.__contaveis (pronto, estado(), noite(), ir(x, z, yaw), avancar(seg)).
import * as THREE from 'three';
import { Tela, CameraIso, criarLuz, criarCeu, cenaDeQuadro, Ciclo, carregarEscrivao } from '../estilo';
import { montarPraca } from './praca';
import { Jogador } from './jogador';
import { entrada, ligarTeclado } from './entrada';

const Q = new URLSearchParams(location.search);
const num = (k: string, d: number) => {
  const v = Q.get(k);
  return v != null && v !== '' && Number.isFinite(Number(v)) ? Number(v) : d;
};
const par = (k: string) => {
  const v = Q.get(k)?.split(',').map(Number);
  return v && v.length === 2 && v.every(Number.isFinite) ? (v as [number, number]) : null;
};

export interface Jogo {
  parar(): void;
}

export async function iniciarJogo(pai: HTMLElement): Promise<Jogo> {
  const PIX_H = num('pix', 240);
  const VIEW_H = num('view', 12);
  const CAM_FIXA = par('camat');
  const tela = new Tela(pai, PIX_H, { paleta: !Q.has('nolut') });
  const cena = new THREE.Scene();
  const camera = new CameraIso(VIEW_H);
  const ciclo = new Ciclo({ dusk: num('dusk', 0.35), noite: Q.has('night') });
  const luz = criarLuz(cena);
  // o horizonte "fica" na linha v = 11 do mundo e A Casa em u = 14: vista inteira com a câmera afastada (Z) do canto nordeste da praça, e o
  // alto dela aparece por cima dos tetos do norte na vista normal (no mockup: 14 e 21, para a tomada final do vídeo, em cima do telhado)
  const ceu = criarCeu(luz.nevoa, { horizonteV: 11, casaU: 14 });
  const cenaCeu = cenaDeQuadro(ceu.mat);
  const praca = montarPraca(cena, ciclo);
  const heroi = await carregarEscrivao(`${import.meta.env.BASE_URL}models/escrivao.glb`);
  const at = par('at');
  const jogador = new Jogador(cena, heroi, praca.col, praca.part, at ? { x: at[0], z: at[1], yaw: praca.inicio.yaw } : praca.inicio);
  const soltarTeclado = ligarTeclado();

  const redimensionar = () => {
    tela.redimensionar(pai.clientWidth || innerWidth, pai.clientHeight || innerHeight);
    camera.tamanho(tela.W, tela.H);
  };
  addEventListener('resize', redimensionar);
  redimensionar();

  let t = 0;
  let ultimoNoite = entrada.pedidos.noite;
  let ultimoLonge = entrada.pedidos.longe;
  function passo(dt: number) {
    t += dt;
    if (entrada.pedidos.noite !== ultimoNoite) (ultimoNoite = entrada.pedidos.noite), ciclo.alternar();
    if (entrada.pedidos.longe !== ultimoLonge) (ultimoLonge = entrada.pedidos.longe), (jogador.longe = jogador.longe ? 0 : 1);
    ciclo.atualizar(dt);
    luz.atualizar(ciclo.duskEfetivo, ciclo.night);
    const v = jogador.atualizar(dt);
    jogador.seguirCamera(camera, dt, v, VIEW_H, CAM_FIXA);
    praca.atualizar(dt, t, jogador.pos, camera.alvo);
  }
  function desenhar() {
    camera.posicionar();
    luz.seguir(camera.alvo);
    ceu.atualizar(camera.cam, camera.alvo, camera.viewH, tela.W, tela.H, t, ciclo.duskEfetivo, ciclo.night);
    tela.desenhar(cena, camera, cenaCeu);
  }

  // assenta a pose e põe a câmera já no lugar
  for (let i = 0; i < 5; i++) passo(1 / 60);
  camera.alvo.set(jogador.pos.x, 0.9, jogador.pos.z);
  if (CAM_FIXA) camera.alvo.set(CAM_FIXA[0], 0.9, CAM_FIXA[1]);
  desenhar();

  const DT = 1 / 60;
  let acc = 0;
  let ultimo = performance.now();
  let raf = 0;
  let pausado = false;
  const laco = (agora: number) => {
    const el = Math.min(0.1, (agora - ultimo) / 1000);
    ultimo = agora;
    if (!pausado) {
      acc += el;
      while (acc >= DT) {
        passo(DT);
        acc -= DT;
      }
      desenhar();
    }
    raf = requestAnimationFrame(laco);
  };
  raf = requestAnimationFrame(laco);

  // ganchos de teste
  const w = window as unknown as Record<string, unknown>;
  w.__contaveis = {
    pronto: true,
    estado: () => ({ t, pos: jogador.pos.toArray().map((v) => +v.toFixed(2)), noite: +ciclo.night.toFixed(3), quadro: [tela.W, tela.H], chamadas: tela.renderer.info.render.calls, triangulos: tela.renderer.info.render.triangles }),
    noite: (v?: boolean) => {
      ciclo.quer = v === undefined ? (ciclo.quer ? 0 : 1) : v ? 1 : 0;
      return ciclo.quer;
    },
    // vai direto para (x, z); `imediato` também vira a noite de uma vez
    ir: (x: number, z: number, yaw = jogador.yaw) => {
      jogador.pos.set(x, praca.col.chao(x, z), z);
      jogador.yaw = yaw;
      camera.alvo.set(x, jogador.pos.y * 0.6 + 0.9, z);
    },
    // avança a simulação `seg` segundos, parado (para fotografar sem depender do relógio)
    avancar: (seg: number) => {
      pausado = true;
      const n = Math.round(seg / DT);
      for (let i = 0; i < n; i++) passo(DT);
      desenhar();
      return t;
    },
    continuar: () => {
      pausado = false;
      ultimo = performance.now();
      acc = 0;
    },
  };

  return {
    parar() {
      cancelAnimationFrame(raf);
      removeEventListener('resize', redimensionar);
      soltarTeclado();
      tela.descartar();
      delete w.__contaveis;
    },
  };
}
