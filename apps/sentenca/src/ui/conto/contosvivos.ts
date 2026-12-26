// OS FILMES DO CONTADOR (cap. 4; o roteiro: docs/cap4/historias_contador.md): os planos de cada história, na ordem, no mesmo formato do prólogo
// (prologovivo.ts), com a LEGENDA que o Contador diz em cada um (`leg`: [a linha de story/c4contador.ts, de quando, até quando], em segundos do
// plano; a mesma linha em planos seguidos = ela fica na tela, já dita). A tela que toca isto: FilmeScreen.tsx.
import { HISTORIA1, HISTORIA2 } from '../../story/c4contador';
import { HISTORIA3 } from '../../story/c5contador';
import { HISTORIA4 } from '../../story/c6contador';
import type { ContoN } from '../../story/conto';
import { aLuzDesce, naoHaFogo } from './baldes';
import { aFilaNoMuro, oReflexo } from './baldes2';
import { aPalavraVem, oClarao } from './baldes3';
import { aFila, aFilaVolta, aSubidaDosBaldes, enchem } from './baldes4';
import { aMaoNaLuz, aPedraFria, naPraca11, oBaldeCheio } from './baldes5';
import { celeiro, consertam, jarroCai, naQuina, partida, pequenoDemais, ruaDeDia, ultimoTijolo } from './casafeita';
import { aSombra, cacoAoPe, cidadeComCasa, luzEntra, mesmaCorda, osAnos, tamanhoDoMorro } from './casafeita2';
import { aSubida, aTabua, doisNos } from './noitefeita';
import { aTrava, oQuadroGira } from './noitefeita2';
import { aAgua, aguaVolta, elaPartiu, osDedos, quebrada, seco } from './noitecanal';
import { aColher, aEspera, aManha, asCabecas, casaNaCova, oPreto } from './noitefeita3';
import { oPontoDesce } from './perguntar';
import { aEsperaDoBarulho } from './perguntar2';
import { ninguemJoga } from './perguntar3';
import { aFraseNaParede, aManta, aPalavraEncolhe, aPalavraQueFica, aPracaVazia, asMaosVazias, oLivro, oPontoEmCima, sobrouEle, T0P } from './perguntar4';
import { oDadoCai, oDadoEspera } from './perguntar5';
import { aMarcaNova, oCaminhoAberto, perguntarAUmaPedra } from './perguntar6';
import type { Plano } from './prologovivo';
import { HORA, type VCena } from './vivo';

export type PlanoConto = Plano & { leg?: [number, number?, number?]; nr?: number }; // (`nr`: o número do plano no roteiro, enquanto a lista não está inteira)
export interface Filme {
  linhas: string[][];
  planos: PlanoConto[];
  dur: number;
  fim: () => VCena; // o desenho que fica na parede quando o filme acaba
  abre?: (t: number) => VCena; // (a 4ª) o que ele risca na parede antes de começar, em vez do primeiro quadro; e a tela entra pelo ponto
  giz?: (t: number) => boolean; // (idem) quando o giz toca a parede, nessa abertura (o som)
  volta?: (e: number) => VCena; // (idem) na volta à parede: `e` 1 → 0, do último quadro ao desenho que fica
}
const monta = (linhas: string[][], lista: PlanoConto[], fim: () => VCena): Filme => {
  let soma = 0;
  const planos = lista.map((p) => {
    const ini = soma;
    soma += p.d;
    return { ...p, f: (t: number, passo: number) => ((HORA.t = ini + t), p.f(t, passo)) }; // (respirar e piscar não recomeçam a cada plano)
  });
  return { linhas, planos, dur: soma, fim };
};

// ══ 1 · A CASA («O Que Ele Contou»): os atos da música: 0 a cidade · 1 o celeiro, a cidade partida · 2 a ideia do menino · 3 a obra · 4 a Casa pronta
// (os sons que começam por `c1` são só desta história: scene/audio.ts)
const LISTA1: PlanoConto[] = [
  { d: 5.5, f: ruaDeDia, ato: 0, leg: [0, 1.2], sons: [[0, 'c1rua']] }, // 1 a rua, de dia; o morro liso
  { d: 4.0, f: ultimoTijolo, ato: 0, leg: [0, 0, 2.2], sons: [[1.9, 'c1tijolo']] }, // 2 o último tijolo
  { d: 4.0, f: jarroCai, ato: 0, sons: [[0.7, 'jarro']] }, // 3 o jarro; os dois apontam
  { d: 5.0, f: naQuina, ato: 0, leg: [1, 2.8], sons: [[0.25, 'c1rola'], [1.2, 'c1quina'], [2.3, 'c1para']] }, // 4 o dado na quina
  { d: 4.0, f: consertam, ato: 0, leg: [1, 0, 2.4], sons: [[1.7, 'c1encaixa'], [2.5, 'c1riso']] }, // 5 consertam juntos
  { d: 4.5, f: celeiro, ato: 1, sons: [[0.3, 'c1porta']] }, // 6 o celeiro
  { d: 5.5, f: partida, ato: 1, sons: [[0.8, 'balao'], [1.7, 'balao'], [2.0, 'c1murmurio']] }, // 7 a cidade partida
  { d: 4.5, f: pequenoDemais, ato: 1, sons: [[0.3, 'c1cacoGrande'], [1.9, 'c1dadoMiudo']] }, // 8 pequeno demais
  { d: 8.0, f: tamanhoDoMorro, ato: 2, sons: [[4.3, 'c1cala'], [5.9, 'c1traco']] }, // 9 o dado do tamanho do morro
  { d: 5.5, f: mesmaCorda, ato: 3, sons: [[0.3, 'c1corda'], [1.1, 'c1arrasta'], [2.9, 'c1corda'], [3.5, 'c1arrasta']] }, // 10 todos na mesma corda
  { d: 7.0, f: osAnos, ato: 3, leg: [2, 1.0, 6.4], sons: [[0.2, 'c1martelos']] }, // 11 os anos
  { d: 5.5, f: luzEntra, ato: 3, sons: [[0.7, 'c1batida'], [1.5, 'c1batida'], [2.1, 'c1pedraCai'], [2.5, 'c1luz'], [3.2, 'c1criancas']] }, // 12 a luz entra
  { d: 5.0, f: cacoAoPe, ato: 4, leg: [3, 0.8], sons: [[0.5, 'c1caco'], [1.2, 'vento']] }, // 13 o caco ao pé da Casa
  { d: 6.0, f: aSombra, ato: 4, sons: [[0.2, 'c1criancas'], [4.6, 'c1sombra']] }, // 14 a sombra
];
// ══ 2 · O JULGAMENTO («Noite em Claro») ══
const LISTA2: PlanoConto[] = [
  { d: 4.5, f: aAgua, ato: 0, sons: [[0, 'c2canal'], [2.8, 'c2comporta'], [3.4, 'c2pes']] }, // 1 a água, até a comporta
  { d: 4.0, f: seco, ato: 0, sons: [[0, 'c2seca']] }, // 2 o mesmo caminho, seco
  { d: 4.5, f: quebrada, ato: 1, leg: [0, 0.5], sons: [[0.2, 'c2passos']] }, // 3 ele, dentro do canal, com metade da tábua
  { d: 4.0, f: elaPartiu, ato: 1, sons: [[0.8, 'c2eu'], [2.0, 'c2pilar']] }, // 4 ele quer explicar
  { d: 4.0, f: osDedos, ato: 1, sons: [[0.6, 'c2ele'], [1.4, 'c2eles'], [2.2, 'c2racha']] }, // 5 os dedos
  { d: 3.5, f: aSubida, ato: 2, sons: [[0, 'c2sobem']] }, // 6 a cidade sobe
  { d: 4.0, f: doisNos, ato: 2, sons: [[0.4, 'c2pano'], [1.7, 'c2no'], [3.1, 'c2dedo']] }, // 7 os dois nós
  { d: 5.5, f: aTabua, ato: 2, leg: [1, 0.3, 3.1], sons: [[0, 'c2tabua'], [3.3, 'c2aceno'], [3.8, 'c2maos']] }, // 8 a tábua
  { d: 5.5, f: aTrava, ato: 3, sons: [[0.1, 'c2puxam'], [2.1, 'c2trava'], [3.0, 'c2quina'], [4.0, 'c2cai']] }, // 9 a trava
  { d: 5.5, f: oQuadroGira, ato: 3, sons: [[0, 'c2dentro'], [0.8, 'c2boca'], [2.2, 'c2boca'], [3.6, 'c2boca']] }, // 10 dentro
  { d: 5.5, f: aEspera, ato: 3, leg: [2, 0.8, 5.0], sons: [[0, 'c2espera']] }, // 11
  { d: 5.5, f: aManha, ato: 3, leg: [3, 2.8], sons: [[0, 'c2aurora'], [0.6, 'c2quina'], [2.3, 'c2assenta'], [3.0, 'c2passaros']] }, // 12
  { d: 6.5, f: asCabecas, ato: 4, leg: [3, 0, 1.4], sons: [[1.8, 'c2cabecas'], [3.6, 'c2desce']] }, // 13
  { d: 4.0, f: aguaVolta, ato: 4, sons: [[0.6, 'c2encaixa'], [1.4, 'c2volta']] }, // 14 a tábua nova; a água volta
  { d: 6.0, f: aColher, ato: 4, sons: [[0, 'c2festa'], [2.6, 'c2colher']] }, // 15
  { d: 3.5, f: oPreto, ato: 4, sons: [[0, 'c2longe'], [1.7, 'c2preto']] }, // 16
];

// ══ 3 · A ESTRELA («Balde de Água Fria», cap. 5; docs/cap5/historia_estrela.md) ══ os treze planos, com os sons (docs/cap5/som.md); toca na praça depois do sino da beira do abismo (`?vitrine=conto&h=3`)
const LISTA3: PlanoConto[] = [
  { nr: 1, d: 5.0, f: oClarao, ato: 0, sons: [[0, 'c3dorme'], [1.3, 'c3clarao'], [2.6, 'c3baque'], [3.05, 'c3senta']] }, // 1 o clarão na janela
  { nr: 2, d: 5.5, f: aPalavraVem, ato: 0, sons: [[1.75, 'c3porta'], [2.6, 'c3porta'], [3.4, 'c3porta'], [4.35, 'c3sai']] }, // 2 a palavra vem sozinha pela rua
  { nr: 3, d: 4.5, f: enchem, ato: 1, sons: [[0.25, 'c3mergulha'], [0.75, 'c3ergue'], [1.0, 'c3mergulha'], [1.15, 'c3poe'], [1.35, 'c3ergue'], [1.6, 'c3mergulha'], [1.7, 'c3poe'], [1.85, 'c3ergue'], [2.15, 'c3poe'], [2.15, 'c3mergulha'], [2.6, 'c3puxa'], [3.4, 'c3remendo']] }, // 3 enchem os baldes no canal
  { nr: 4, d: 6.0, f: aFila, ato: 1, leg: [0, 1.5], sons: [[0, 'c3fila'], [0.38, 'c3passa'], [1.12, 'c3passa'], [1.88, 'c3passa'], [2.62, 'c3passa'], [3.38, 'c3passa'], [4.12, 'c3passa'], [4.88, 'c3passa'], [5.62, 'c3passa']] }, // 4 a fila, de mão em mão
  { nr: 5, d: 4.5, f: aSubidaDosBaldes, ato: 1, sons: [[0, 'c3sobem']] }, // 5 a subida
  { nr: 6, d: 6.5, f: naoHaFogo, ato: 2, sons: [[2.6, 'c3param'], [3.55, 'c3passaro'], [5.0, 'c3chao'], [5.25, 'c3chao'], [5.5, 'c3chao'], [5.75, 'c3chao']] }, // 6 chegam prontos para jogar a água; não há fogo
  { nr: 7, d: 5.5, f: aPedraFria, ato: 2, sons: [[0, 'c3vento'], [1.1, 'c3encosta'], [1.3, 'c3tira'], [2.2, 'c3deixa'], [4.4, 'c3palmas']] }, // 7 a pedra fria, o ninho
  { nr: 8, d: 6.5, f: aMaoNaLuz, ato: 3, sons: [[0.3, 'c3fio'], [1.9, 'c3mao'], [2.2, 'c3larga'], [3.2, 'c3ri'], [4.6, 'c3ombro']] }, // 8 a criança põe a mão na luz
  { nr: 9, d: 7.0, f: aLuzDesce, ato: 3, sons: [[0, 'c3corre'], [2.3, 'c3trinca'], [5.0, 'c3gruta'], [6.6, 'c3some']] }, // 9 a luz desce pela rocha com a água
  { nr: 10, d: 5.0, f: aFilaVolta, ato: 4, leg: [1, 1.2], sons: [[0, 'c3volta']] }, // 10 a fila, voltando
  { nr: 11, d: 6.0, f: naPraca11, ato: 4, sons: [[0, 'c3praca'], [4.2, 'c3fala']] }, // 11 a palavra já está na praça
  { nr: 12, d: 5.0, f: oBaldeCheio, ato: 4, sons: [[0.8, 'c3cheio'], [1.6, 'c3passam'], [3.6, 'c3baixa']] }, // 12 o balde cheio, e ninguém olha
  { nr: 13, d: 7.5, f: oReflexo, ato: 5, sons: [[0.8, 'c3ajoelha'], [1.6, 'c3despeja'], [4.5, 'c3vazio'], [5.8, 'c3inteiros']] }, // 13 a palavra refletida no canal: a água a quebra, e ela se refaz
];

// ══ 4 · O JUIZ («Perguntar Não Ofende», cap. 6; docs/cap6/historia4.md) ══ por enquanto, os três planos de prova (`nr` = o número do roteiro); sem som. `?vitrine=conto&h=4`
const LISTA4: PlanoConto[] = [
  { nr: 1, d: 5.0, f: asMaosVazias, ato: 0, sons: [[0, 'c4rua'], [1.45, 'c4escapa']] }, // 1 as mãos vazias, a barriga quadrada
  { nr: 2, d: 5.5, f: oDadoCai, ato: 0, leg: [0, 3.0], sons: [[0, 'c4rola'], [1.2, 'c4quina'], [2.4, 'c4cai']] }, // 2 o dado na quina; o ponto cai com ele
  { nr: 3, d: 4.5, f: oLivro, ato: 0, leg: [0, 0, 1.5], sons: [[1.62, 'c4livro'], [2.05, 'c4ri'], [3.05, 'c4leem']] }, // 3 o livro escorrega
  { nr: 4, d: 5.5, f: aFraseNaParede, ato: 1, sons: [[0.4, 'c4chegam'], [1.5, 'c4glifo'], [1.8, 'c4glifo'], [2.15, 'c4glifo'], [3.34, 'c4glifo']] }, // 4 o balão da 3ª história vira giz na parede
  { nr: 5, d: 6.5, f: aEsperaDoBarulho, ato: 1, sons: [[1.0, 'c4puxa'], [1.8, 'c4alto'], [5.2, 'c4posto']] }, // 5 a cidade de frente, à espera do barulho
  { nr: 6, d: 4.5, f: oDadoEspera, ato: 1, leg: [1, 1.2] }, // 6 o dado espera
  { nr: 7, d: 5.5, f: aMarcaNova, ato: 2, sons: [[1.4, 'c4parte'], [3.2, 'c4viram']] }, // 7 o ponto parte-se em dois; viram-se para a Casa
  { nr: 8, d: 5.0, f: perguntarAUmaPedra, ato: 2, sons: [[0, 'c4vento'], [0.7, 'c4folha'], [3.4, 'c4fio'], [4.45, 'c4atras']] }, // 8 nada; um fio de pó
  { nr: 9, d: 5.5, f: oPontoDesce, ato: 2, sons: [[1.8, 'c4voce'], [3.78, 'c4junta']] }, // 9 ALGUÉM vira VOCÊ
  { nr: 10, d: 6.5, f: oCaminhoAberto, ato: 3, leg: [2, 1.0, 5.0], sons: [[1.3, 'c4recuam'], [3.33, 'c4vem']] }, // 10 a cidade abre-se; ele vem contente
  { nr: 11, d: 5.0, f: sobrouEle, ato: 3, sons: [[1.0, 'c4pousa']] }, // 11 sobrou ele; as mãos vazias
  { nr: 12, d: 7.0, f: ninguemJoga, ato: 4, sons: [[0.8, 'c4toca'], [1.28, 'c4toca'], [1.76, 'c4toca'], [4.4, 'c4degrau']] }, // 12 ele empurra o dado; ninguém o joga; a marca desce assim mesmo
  { nr: 13, d: 5.0, f: aManta, ato: 4, sons: [[0.55, 'c4po'], [2.42, 'c4manta'], [2.85, 'c4alivio'], [3.35, 'c4vao']] }, // 13 desfaz-se; a manta cai vazia
  { nr: 14, d: 8.0, f: aPalavraQueFica, ato: 5, sons: [[0.62, 'c4dobra'], [2.4, 'c4olha'], [2.95, 'c4foge'], [5.0, 'c4fim']] }, // 14 a palavra fica, e vem até nós
];

// (a 5ª é o FILME5, em filme5.ts: a tela do filme junta-a)
export const CONTOS: Record<Exclude<ContoN, 5>, Filme> = {
  1: monta(HISTORIA1, LISTA1, cidadeComCasa),
  2: monta(HISTORIA2, LISTA2, casaNaCova),
  3: monta(HISTORIA3, LISTA3, aFilaNoMuro),
  4: { ...monta(HISTORIA4, LISTA4, aPracaVazia), abre: oPontoEmCima, giz: (t) => (t > T0P.risca - 0.05 && t < T0P.chega) || (t > T0P.ponto - 0.03 && t < T0P.ponto + 0.1), volta: aPalavraEncolhe },
};
