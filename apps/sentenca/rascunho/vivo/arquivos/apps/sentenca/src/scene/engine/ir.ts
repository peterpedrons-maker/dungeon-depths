// O LINK DE TESTE DO CAPÍTULO 3 (pedido do Pedro, 13/12; DESIGN.md §191): andar nas salas novas sem jogar tudo.
//  · ?cap3=1&ir=rocha   começa na Balança Grande (o fim do capítulo 2) já resolvida, com o altar dado (Fogo, Peso e Eco na mão), de frente para a
//                       porta leste: um passo pela porta e vem a passagem 2→3 (o fecho por cima da imagem e a descida «Até a Rocha»);
//  · ?cap3=1&ir=<sala>  começa direto numa sala pela chave dela (o nome, sem acento, maiúscula nem espaço: ir=vertigem, ir=atearocha), com as
//                       faces dos capítulos 1 a 3 e a passagem 2→3 já vista.
//  · ?cap4=1&ir=<sala>  (DESIGN.md §240, §243, §250, §252, §254) uma sala do capítulo 4 (ir=pedrasolta, ir=obraparada, ir=colunasdeitadas, ir=nave, ir=ondeaaguacai, ir=porcimadascasas, ir=opatiopartido, ir=entulho, ir=apedramaisvelha, ir=osqueficaram, ir=portasiguais, ir=semnome, ir=debaixodotemplo, ir=verde, ir=embaixodorio, ir=ceupequeno, ir=quatrolinhas): a sala é da METADE B do mundo (§234), que é
//                       montada na hora (no carregamento, sem viagem); com o capítulo 3 terminado (a passagem 3→4 já feita) e a TROCA na mão
//                       (Fogo, Peso, Eco e Troca).
//  · ?cap4=1&ir=museu   (docs/cap4/puzzles.md §18) a volta à Biblioteca, na entrada do Museu dos Nomes, com a Troca na mão (a gema `museu`); e
//    ?cap5=1&ir=seguir: a volta a «O Fogo que Corre» com o Deslizar (docs/cap5/puzzles.md §17); ?cap6=1&ir=arquivo6: a volta a «O Arquivo Alto» com o Atravessar
//    ?cap6=1&ir=escada3 (ou ir=ponte3): os portões da escada de serviço do poço do capítulo 3, o do pé (ou o do alto), com o Atravessar (docs/cap6/puzzles.md §20)
//    ?cap4=1&ir=museupeso, antes da Troca (só a folha p22, com o Peso)
//  · ?cap6=1&ir=<sala>  uma sala do capítulo 6 (ir=papelempe, ir=porumtriz, ir=bocafechada, ir=amaisnova... ir=vintepassos, esta com o limiar já passado), com o 5 terminado e o Atravessar na mão. ?cap6=1&ir=abismo: diante do lago,
//                       com o Atravessar também: o portão PEQUENO sobe para quem chega nele
//  · ...&gemas=21     (Pedro, 26/12) com tantas gemas no caderno: para ver o final secreto na Parede Lisa sem juntar as 21 (?cap7=1&ir=paredelisa&gemas=21)
// É um jogo de teste: NADA vai para o aparelho (o espaço, os marcos, o caderno e as perguntas ficam só na memória, scene.ts), e o salvamento de
// verdade do jogador fica como estava. Sem ?cap3=1, `IR` é null e nada daqui roda.
import * as THREE from 'three';
import { progress, type Flag } from '../../story/progress';
import { METADES, metadeDe, mundo } from './constants';
import { diary } from '../../story/diary';
import { GEMS } from '../../story/gems';
import { roomTitle } from '../../story/roomnames';
import type { Text } from '../../i18n';
import { CAP4, CAP5, CAP6 } from '../plan';
import type { Place } from '../place';
import type { Room } from '../types';

export interface IrCtx {
  readonly rooms: Room[];
  readonly places: Place[];
  readonly announced: Set<number>;
  readonly spawnIn: (i: number) => void;
  readonly applyFace: (n: number) => void;
  readonly caption: (title: Text, sub: Text, color: string, kind?: 'room' | 'recusa') => void | undefined;
  readonly toW: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  readonly pos: THREE.Vector3;
  readonly EYE: number;
  readonly hasDie: boolean;
  readonly trocaAgora: (metade: number) => boolean; // (§234) monta a outra metade do mundo de uma vez (a tela de carregamento)
  feetY: number;
  yaw: number;
  pitch: number;
  saveIn: number;
}

// os marcos de quem terminou os capítulos 1 e 2 e ganhou o Eco no altar da Balança Grande (no `rocha`, a passagem 2→3 ainda por ver)
export function irFlags(ir: string): Flag[] {
  const base: Flag[] = ['intro', 'dado', 'giz', 'caderno', 'fogo', 'dois', 'tres', 'escrivao', 'selo', 'brasas', 'peso', 'gema', 'cap1', 'passagem1', 'corredor1', 'eco'];
  if (CAP5 && ir === 'seguir') return [...base, 'cap2', 'passagem2', 'cap3', 'troca', 'passagem3', 'elevador', 'cap4', 'fim4', 'deslizar'];
  if (CAP6 && (ir === 'arquivo6' || ir === 'escada3' || ir === 'ponte3')) return [...base, 'cap2', 'passagem2', 'cap3', 'troca', 'passagem3', 'elevador', 'cap4', 'fim4', 'deslizar', 'abismo5', 'atravessar', 'cap5', 'fim5', 'cidade6'];
  return ir === 'rocha' ? base : [...base, 'cap2', 'passagem2'];
}

// a chave de uma sala: o nome em português (a chave dela no código), sem «Sala N ·», sem acento, maiúscula, espaço nem pontuação
const bare = (n: string) => n.replace(/^Sala \d+ · /, '');
export const chaveDe = (n: string) =>
  bare(n)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

export function irStart(cx: IrCtx, ir: string | null = new URLSearchParams(location.search).get('ir')) {
  if (!ir) return;
  const key = chaveDe(ir);
  const rocha = key === 'rocha';
  const museu = CAP4 && (key === 'museu' || key === 'museupeso');
  const seguir = CAP5 && key === 'seguir'; // (a gema 4 do cap. 5: O Fogo que Corre já resolvida, com o Deslizar na mão; os marcos já vêm do `irFlags`)
  const arquivo6 = CAP6 && key === 'arquivo6'; // (a gema 4 do cap. 6: O Arquivo Alto já resolvido, com o Atravessar na mão; docs/cap6/gema4.md)
  // (os portões da escada de serviço do poço, com o Atravessar na mão: diante do do pé, e na ponte, diante do do alto; docs/cap6/puzzles.md §20)
  const escada3 = CAP6 && (key === 'escada3' || key === 'ponte3');
  let idx = escada3 ? cx.rooms.findIndex((r) => bare(r.name) === (key === 'ponte3' ? 'A Varanda' : 'Sempre Embaixo da Luz')) : arquivo6 ? cx.rooms.findIndex((r) => bare(r.name) === 'O Arquivo Alto') : seguir ? cx.rooms.findIndex((r) => bare(r.name) === 'O Fogo que Corre') : museu ? cx.rooms.findIndex((r) => bare(r.name) === 'A Biblioteca') : rocha ? cx.rooms.findIndex((r) => bare(r.name) === 'A Balança Grande') : cx.rooms.findIndex((r) => chaveDe(r.name) === key); // i18n-ok (a chave da sala)
  if (idx < 0 && !rocha) idx = cx.rooms.findIndex((r) => chaveDe(r.name).includes(key));
  // (§240) não está na metade montada: a sala pode ser da outra (as do capítulo 4, com ?cap4=1). Monta-se a metade B e procura-se de novo
  if (idx < 0 && !rocha && mundo.metade === 0 && METADES[1].length) {
    cx.trocaAgora(1);
    idx = cx.rooms.findIndex((r) => chaveDe(r.name) === key);
    if (idx < 0) idx = cx.rooms.findIndex((r) => chaveDe(r.name).includes(key) && r.name !== '');
  }
  if (idx < 0) {
    console.warn(`[ir] sala não encontrada: «${ir}». As chaves:`, cx.rooms.map((r) => chaveDe(r.name)).join(', ')); // i18n-ok (aviso de teste, no console)
    return;
  }
  // as salas de antes ficam resolvidas, como num jogo carregado
  for (let i = 0; i < idx; i++) cx.rooms[i].skip?.();
  if (rocha || seguir || arquivo6) cx.rooms[idx].skip?.(); // (a Balança Grande resolvida; com o marco `eco`, o altar dado, a placa em cima e a porta aberta)
  cx.spawnIn(idx);
  const r = cx.rooms[idx];
  if (rocha) {
    // dentro do salão, 2,6 m antes da porta leste (a porta é a do fundo da sala, `doorZ`), de frente para ela: um passo e a passagem começa
    const p = new THREE.Vector3(0, 0, r.doorZ + 2.6);
    p.y = r.groundY(p.x, p.z, 0);
    cx.toW(idx, p, cx.pos);
    cx.feetY = cx.pos.y;
    cx.pos.y = cx.feetY + cx.EYE;
    cx.yaw = cx.places[idx].yaw;
    cx.pitch = -0.04;
  }
  if (escada3) {
    const p = key === 'ponte3' ? new THREE.Vector3(-20.2, 0, -42.8) : new THREE.Vector3(-4.75, 2, -4.1);
    cx.toW(idx, p, cx.pos);
    cx.feetY = cx.pos.y;
    cx.pos.y = cx.feetY + cx.EYE;
    cx.yaw = cx.places[idx].yaw + (key === 'ponte3' ? 0.6 : Math.PI);
    cx.pitch = -0.1;
    for (const f of ['cap3', 'cap4', 'cap5'] as const) progress.set(f);
  }
  if (museu) {
    // (no Átrio, diante da passagem do Museu, de frente para ele: o leste da sala)
    const p = new THREE.Vector3(4.6, 0, -7);
    cx.toW(idx, p, cx.pos);
    cx.feetY = cx.pos.y;
    cx.pos.y = cx.feetY + cx.EYE;
    cx.yaw = cx.places[idx].yaw - Math.PI / 2;
    cx.pitch = -0.1;
    if (key === 'museu') for (const f of ['cap3', 'troca', 'passagem3', 'elevador'] as const) progress.set(f);
  }
  // (§240) numa sala do capítulo 4: o capítulo 3 terminado, a descida 3→4 feita e a Troca na mão (a face do capítulo 4)
  const cap4 = metadeDe(idx) === 1;
  if (cap4) for (const f of ['cap3', 'troca', 'passagem3'] as const) progress.set(f);
  // (?cap5=1&ir=<sala>) numa sala do capítulo 5: o 4 terminado e o Deslizar na mão (a face do capítulo 5)
  // (?cap6=1&ir=<sala>) e numa do 6: também o 5 terminado e o Atravessar na mão
  // (?cap7=1&ir=<sala>) e numa do 7: também o 6 terminado, com o último altar
  const cap7 = cx.rooms[idx].chapter === 7;
  if (cap7) for (const f of ['cidade6', 'varal6fim', 'limiar6viu', 'limiar6', 'limiar6foi', 'cap6', 'fim6'] as const) progress.set(f);
  const cap6 = cap7 || cx.rooms[idx].chapter === 6;
  if (cap6) for (const f of ['atravessar', 'cap5', 'fim5'] as const) progress.set(f);
  if (cap6 && bare(r.name) === 'Vinte Passos') for (const f of ['limiar6viu', 'limiar6', 'limiar6foi'] as const) progress.set(f); // (a s14 já vazia: ele já lá não está)
  const cap5 = cap6 || cx.rooms[idx].chapter === 5;
  if (cap5) for (const f of ['cap4', 'fim4', 'deslizar'] as const) progress.set(f);
  // (?cap6=1&ir=abismo: o caminho do capítulo 6 começa no portão do fundo; o 5 já terminado)
  if (CAP6 && key.endsWith('abismo')) for (const f of ['abismo5', 'atravessar', 'cap5', 'fim5'] as const) progress.set(f);
  if (cx.hasDie) cx.applyFace(cap6 || arquivo6 || escada3 ? 6 : cap5 || seguir ? 5 : cap4 || key === 'museu' ? 4 : key === 'museupeso' ? 2 : 1); // (o Eco na mão: a face do capítulo 3; a Troca no capítulo 4)
  const gemas = Number(new URLSearchParams(location.search).get('gemas')) || 0;
  for (const g of GEMS.slice(0, gemas)) diary.addGem(g.id);
  for (let i = 0; i < idx; i++) cx.announced.add(i);
  cx.announced.add(idx);
  diary.visitRoom(r.name);
  window.setTimeout(() => cx.caption(roomTitle(r.name), r.subtitle, '#ffd36b', 'room'), 600);
  cx.saveIn = Infinity;
}
