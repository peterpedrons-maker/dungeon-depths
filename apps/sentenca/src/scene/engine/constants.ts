// Constantes do motor (fora do createScene): as chaves da URL, a lista das salas (a ordem do jogo) e as faces do dado.
// (Saiu do scene.ts: DESIGN.md §145.)
import { CAP2, CAP3, CAP4, CAP5, CAP6, CAP7, DURO, JUIZ } from '../plan';
import { DEMO } from '../../demo';
declare const __ATE__: number; // (../../demo.ts)
import type { RoomBuilder } from '../types';
import { buildVestibulo } from '../rooms/vestibulo';
import { buildFireRoom } from '../rooms/fire';
import { buildRespiro5 } from '../rooms/respiro5';
import { buildRespiro4 } from '../rooms/respiro4';
import { buildRespiro3 } from '../rooms/respiro3';
import { buildBiblioteca } from '../rooms/biblioteca';
import { buildTribunal } from '../rooms/tribunal';
import { buildC2Placa } from '../rooms/c2placa';
import { buildC2Pratos } from '../rooms/c2pratos';
import { buildC2Contrapeso } from '../rooms/c2contrapeso';
import { buildC2Maquinas } from '../rooms/c2maquinas';
import { buildC2LousaPedra } from '../rooms/c2lousapedra';
import { buildC2Gangorras } from '../rooms/c2gangorras';
import { buildC2BalancaAcesa } from '../rooms/c2balancaacesa';
import { buildC2Levadicas } from '../rooms/c2levadicas';
import { buildC2Elevador } from '../rooms/c2elevador';
import { buildC2Arquivo } from '../rooms/c2arquivo';
import { buildC2Mirante } from '../rooms/c2mirante';
import { buildC2Lacuna } from '../rooms/c2lacuna';
import { buildC2LousaGiz } from '../rooms/c2lousagiz';
import { buildC2Movel } from '../rooms/c2movel';
import { buildC2Cestos } from '../rooms/c2cestos';
import { buildC2FioPesado } from '../rooms/c2fiopesado';
import { buildC2Ensaio } from '../rooms/c2ensaio';
import { buildC2BalancaGrande } from '../rooms/c2balancagrande';
import { buildC3Descida } from '../rooms/c3descida';
import { buildC3Vertigem } from '../rooms/c3vertigem';
import { buildC3Visita } from '../rooms/c3visita';
import { buildC3SemResposta } from '../rooms/c3semresposta';
import { buildC3Domingo } from '../rooms/c3domingo';
import { buildC3Varanda } from '../rooms/c3varanda';
import { buildC3LadoDeLa } from '../rooms/c3ladodela';
import { buildC3Arrepio } from '../rooms/c3arrepio';
import { buildC3Ninguem } from '../rooms/c3ninguem';
import { buildC3PelaMetade } from '../rooms/c3pelametade';
import { buildC3FiqueAVontade } from '../rooms/c3fiqueavontade';
import { buildC3Pendurada } from '../rooms/c3pendurada';
import { buildC3Cinzas } from '../rooms/c3cinzas';
import { buildC3NoFundo } from '../rooms/c3nofundo';
import { buildC3SempreEmbaixo } from '../rooms/c3sempreembaixo';
import { buildC3Sozinha } from '../rooms/c3sozinha';
import { buildC3Encharcada } from '../rooms/c3encharcada';
import { buildC3TodosContraMim } from '../rooms/c3todoscontramim';
import { buildC2Descida } from '../rooms/c2descida';
import { buildLab } from '../rooms/lab';
import { buildVitrine } from '../rooms/vitrine';
import { buildTrailerFrase } from '../rooms/trailerfrase';
import { buildCap2Estilo } from '../rooms/cap2estilo';
import { buildCap3Estilo } from '../rooms/cap3estilo';
import { buildContador } from '../rooms/contador';
import { buildEcoConversa } from '../rooms/ecoconversa';
import { buildEscrivaoDesenho } from '../rooms/escrivaodesenho';
import { buildCap4Estilo } from '../rooms/cap4estilo';
import { buildC4PedraSolta } from '../rooms/c4pedrasolta';
import { buildC4ObraParada } from '../rooms/c4obraparada';
import { buildC4ColunasDeitadas } from '../rooms/c4colunasdeitadas';
import { buildC4Nave } from '../rooms/c4nave';
import { buildC4OndeAAguaCai } from '../rooms/c4ondeaaguacai';
import { buildC4PorCimaDasCasas } from '../rooms/c4porcimadascasas';
import { buildC4PatioPartido } from '../rooms/c4patiopartido';
import { buildC4Entulho } from '../rooms/c4entulho';
import { buildC4PedraMaisVelha } from '../rooms/c4pedramaisvelha';
import { buildC4OsQueFicaram } from '../rooms/c4osqueficaram';
import { buildC4PortasIguais } from '../rooms/c4portasiguais';
import { buildC4SemNome } from '../rooms/c4semnome';
import { buildC4DebaixoDoTemplo } from '../rooms/c4debaixodotemplo';
import { buildC4Verde } from '../rooms/c4verde';
import { buildC4EmbaixoDoRio } from '../rooms/c4embaixodorio';
import { buildC4CeuPequeno } from '../rooms/c4ceupequeno';
import { buildC4QuatroLinhas } from '../rooms/c4quatrolinhas';
import { buildC5PedraMolhada } from '../rooms/c5pedramolhada';
import { buildC5Escorregao } from '../rooms/c5escorregao';
import { buildC5FrioNosPes } from '../rooms/c5frionospes';
import { buildC5Beira } from '../rooms/c5beira';
import { buildC5FerroVelho } from '../rooms/c5ferrovelho';
import { buildC5AguaParada } from '../rooms/c5aguaparada';
import { buildC5BocaSeca } from '../rooms/c5bocaseca';
import { buildC5ComLicenca } from '../rooms/c5comlicenca';
import { buildC5BemEncerado } from '../rooms/c5bemencerado';
import { buildC5Encosta } from '../rooms/c5encosta';
import { buildC5QuemVemLa } from '../rooms/c5quemvemla';
import { buildC5Parapeito } from '../rooms/c5parapeito';
import { buildC5Abismo } from '../rooms/c5abismo';
import { buildC5CinzaFria } from '../rooms/c5cinzafria';
import { buildC5QuaseSemSom } from '../rooms/c5quasesemsom';
import { buildC5CincoLinhas } from '../rooms/c5cincolinhas';
import { buildAguaEstilo } from '../rooms/aguaestilo';
import { buildEntaoLab } from '../rooms/entaolab';
import { buildNaoLab } from '../rooms/naolab';
import { buildC6PapelEmPe } from '../rooms/c6papelempe';
import { buildC6PorUmTriz } from '../rooms/c6porumtriz';
import { buildC6BocaFechada } from '../rooms/c6bocafechada';
import { buildC6AMaisNova } from '../rooms/c6amaisnova';
import { buildC6Retrato } from '../rooms/c6retrato';
import { buildC6Corrente } from '../rooms/c6corrente';
import { buildC6LetraMiuda } from '../rooms/c6letramiuda';
import { buildC6Fundo } from '../rooms/c6fundo';
import { buildC6VistaCansada } from '../rooms/c6vistacansada';
import { buildC6MalContado } from '../rooms/c6malcontado';
import { buildC6Pescoco } from '../rooms/c6pescoco';
import { buildC6PapelDeSeda } from '../rooms/c6papeldeseda';
import { buildC6NemNinguem } from '../rooms/c6nemninguem';
import { buildC6PassoCurto } from '../rooms/c6passocurto';
import { buildC6VintePassos } from '../rooms/c6vintepassos';
import { buildC7Descida } from '../rooms/c7descida';
import { buildC7Juiz } from '../rooms/c7juiz';
import { buildC7Parede } from '../rooms/c7parede';
import { buildAbismoLab } from '../rooms/abismolab';
import { ESTILOS_FUNDO } from '../rooms/estilosFundo';
import { buildJuizSala } from '../rooms/juizsala';
import { FIRE_CASA_ESCREVE, FIRE_CONFIRMA, FIRE_PANO } from '../rooms/chapter1';
import { FIRE_PONTE_FRASES } from '../rooms/chapter1c';
import { FIRE_ESCURO, FIRE_FOGO_CORRE, FIRE_LEI, FIRE_MEMORIA, FIRE_MEMORIA_DURO, FIRE_SOMBRA, FIRE_VENTO, FIRE_VENTO_DURO } from '../rooms/chapter1b';
import { buildLousa } from '../rooms/lousa';
import { buildFio } from '../rooms/fio';
import { buildChamaCurta } from '../rooms/chamaCurta';
import { buildRespiro1 } from '../rooms/respiro1';
import { buildPonte } from '../rooms/ponte';
import { buildRespiro2 } from '../rooms/respiro2';
import { buildBalanca } from '../rooms/balanca';

export const FOG = '#0b0912';
// O Vestíbulo (3 salas) abre o jogo; depois vêm a Entrada, a Lacuna e as salas antigas.
// ?lab=1: sala de teste isolada (só a sala nova, com todas as ferramentas e nada salvo no aparelho)
export const LAB = !DEMO && new URLSearchParams(location.search).has('lab'); // (na demo, §224, nenhuma chave de teste vale)
// ?vitrine=1: a vitrine dos objetos em modelo 3D (rooms/vitrine.ts), também isolada e sem salvar
export const VITRINE = !DEMO && new URLSearchParams(location.search).has('vitrine');
// O TESTE DE DESEMPENHO (?bench=1, ui/Bench.tsx, DESIGN.md §102): a câmera passeia sozinha por salas pesadas; nada é gravado no aparelho
export const BENCH = !DEMO && new URLSearchParams(location.search).has('bench');
// (som) `?quarto=N`: o ambiente do capítulo N em qualquer sala, para ouvir antes de as salas existirem (docs/cap2/som.md)
export const QUARTO = DEMO ? 0 : Number(new URLSearchParams(location.search).get('quarto')) || 0;
// (?vitrine=cap3, cap4: as SALAS-QUADRO DE ESTILO dos capítulos 3 e 4, rooms/cap3estilo.ts e cap4estilo.ts; docs/cap3/arte.md, docs/cap4/arte.md)
// (?vitrine=contador: o CONTADOR, quadro de teste no cenário do capítulo 3, rooms/contador.ts; docs/cap3/arte.md)
// (?vitrine=conto: a TELA DO CONTO, a 1ª história do Contador em desenho, por cima da sala dele; protótipo, ui/conto/ e App.tsx; ROTEIRO.md «COMO SE CONTA»)
// (?vitrine=trailerfrase: a frase completada a giz do TRAILER, rooms/trailerfrase.ts; docs/TRAILER_ROTEIRO.md, «Versão 4»)
// (?vitrine=ecoconversa: o teste visual da CONVERSA COM O ECO pelo giz, rooms/ecoconversa.ts; docs/IDEIAS_PUZZLES.md, ideia 20)
// (?vitrine=agua: a SALA DE TESTE DA ÁGUA, a cachoeira, o rio, o canal com reflexo, a poça que se pisa e as gotas, rooms/aguaestilo.ts e o kit
//  agua.ts; DESIGN.md §237)
// (?vitrine=abismo: a SALA DE TESTE DO ABISMO do capítulo 5, rooms/abismolab.ts e a peça abismo.ts; &de=beira|parapeito|fundo, &aceso=1)
// (?vitrine=entao: a SALA DE TESTE DO DESLIZAR, rooms/entaolab.ts; engine/entao.ts, tools/verify_entao_jogo.mjs)
// (?vitrine=nao: a SALA DE TESTE DO ATRAVESSAR, rooms/naolab.ts; engine/nao.ts, tools/verify_nao_jogo.mjs)
// (?vitrine=escrivao: ELA DESENHADA, cor chapada + traço, &fase=0..4, rooms/escrivaodesenho.ts; DIRECAO_DE_ARTE.md §10.1, proposta em teste;
//  a vitrine antiga do Escrivão de código ao lado do animado ficou em ?vitrine=escrivao0)
const ESTILOS_MEIO: Record<string, RoomBuilder> = { cap3: buildCap3Estilo, cap4: buildCap4Estilo, contador: buildContador, conto: buildContador, ecoconversa: buildEcoConversa, escrivao: buildEscrivaoDesenho, trailerfrase: buildTrailerFrase, agua: buildAguaEstilo, entao: buildEntaoLab, nao: buildNaoLab, abismo: buildAbismoLab };
// (?vitrine=cap2: a SALA-QUADRO DE ESTILO do capítulo 2, rooms/cap2estilo.ts; fora do jogo, só para ver o visual: docs/cap2/arte.md)
// (?vitrine=cap5, cap6, cap7, casafrase: as dos capítulos fundos, rooms/estilosFundo.ts; docs/cap5/arte.md e seguintes, docs/casa_frase.md)
// (?ir=juizprova: A SALA DO JUIZ, rooms/juizsala.ts; DESIGN.md §210: uma sala só, fora da planta e sem salvar)
// (A DEMO, §224: só a lista do jogo, e nela só o capítulo 1; as salas de teste, as vitrines e os outros capítulos ficam fora do pacote)
// (a condição escrita por extenso, e não `DEMO`: o Vite a troca por `true`/`false` no próprio arquivo, antes de o Rollup decidir o que entra)
export const BUILDERS: RoomBuilder[] = import.meta.env.MODE === 'demo' ? MAIN_BUILDERS() : JUIZ ? [buildJuizSala] : VITRINE ? [new URLSearchParams(location.search).get('vitrine') === 'cap2' ? buildCap2Estilo : ESTILOS_FUNDO[new URLSearchParams(location.search).get('vitrine') ?? ''] ?? ESTILOS_MEIO[new URLSearchParams(location.search).get('vitrine') ?? ''] ?? buildVitrine] : LAB ? [buildLab] : MAIN_BUILDERS();
// AS DUAS METADES DO MUNDO (DESIGN.md §234; a regra é do Pedro, CLAUDE.md «O MUNDO EM DUAS METADES»): os capítulos 1 a 3 e os capítulos 4 a 7.
// O motor monta só a metade em que o jogador está; as salas da outra ficam como FANTASMAS (objetos vazios, no mesmo índice: nada que guarda o
// índice de uma sala muda). `SALAS` é a lista inteira, na ordem dos índices; `metadeDe(i)` diz de que metade é a sala i; `mundo.metade` é a
// que está montada. A metade B ainda não tem sala (o capítulo 4 começa pela planta); `?metades=teste` põe nela a sala de estilo do capítulo 4,
// só para exercitar a troca (tools/verify_metades.mjs).
const METADE_TESTE = import.meta.env.MODE !== 'demo' && !JUIZ && !VITRINE && new URLSearchParams(location.search).get('metades') === 'teste';
// O CAPÍTULO 4 (DESIGN.md §240; publicado desde 23/12: plan.ts): a metade B tem as salas feitas do capítulo, na ordem da planta
// (docs/cap4/planta.md): a 1ª é a sala de chegada da viagem do fim do capítulo 3 (engine/viagem.ts). Com a chave, a sala de teste do
// `?metades=teste` sai do lugar
const CAP5_SALAS: RoomBuilder[] = import.meta.env.MODE !== 'demo' && __ATE__ >= 5 && CAP5 ? [buildC5PedraMolhada, buildC5Escorregao, buildC5FrioNosPes, buildC5Beira, buildC5FerroVelho, buildC5AguaParada, buildC5BocaSeca, buildC5ComLicenca, buildC5BemEncerado, buildC5Encosta, buildC5QuemVemLa, buildC5Parapeito, buildC5Abismo, buildC5CinzaFria, buildC5QuaseSemSom, buildC5CincoLinhas] : []; // (o capítulo 5, só com ?cap5=1; docs/cap5/planta.md)
const CAP6_SALAS: RoomBuilder[] = import.meta.env.MODE !== 'demo' && __ATE__ >= 6 && CAP6 ? [buildC6PapelEmPe, buildC6PorUmTriz, buildC6BocaFechada, buildC6AMaisNova, buildC6Retrato, buildC6Corrente, buildC6LetraMiuda, buildC6Fundo, buildC6VistaCansada, buildC6MalContado, buildC6Pescoco, buildC6PapelDeSeda, buildC6NemNinguem, buildC6PassoCurto, buildC6VintePassos] : []; // (o capítulo 6, só com ?cap6=1; docs/cap6/planta.md)
const CAP7_SALAS: RoomBuilder[] = import.meta.env.MODE !== 'demo' && __ATE__ >= 7 && CAP7 ? [buildC7Descida, buildC7Juiz, buildC7Parede] : []; // (o capítulo 7, só com ?cap7=1; docs/cap7/planta.md)
const CAP4_SALAS: RoomBuilder[] = import.meta.env.MODE !== 'demo' && __ATE__ >= 4 && CAP4 && !JUIZ && !VITRINE && !LAB ? [buildC4PedraSolta, buildC4ObraParada, buildC4ColunasDeitadas, buildC4Nave, buildC4OndeAAguaCai, buildC4PorCimaDasCasas, buildC4PatioPartido, buildC4Entulho, buildC4PedraMaisVelha, buildC4OsQueFicaram, buildC4PortasIguais, buildC4SemNome, buildC4DebaixoDoTemplo, buildC4Verde, buildC4EmbaixoDoRio, buildC4CeuPequeno, buildC4QuatroLinhas, ...CAP5_SALAS, ...CAP6_SALAS, ...CAP7_SALAS] : [];
export const METADES: RoomBuilder[][] = [BUILDERS, CAP4_SALAS.length ? CAP4_SALAS : METADE_TESTE ? [buildCap4Estilo] : []];
export const SALAS: RoomBuilder[] = METADES.flat();
export const metadeDe = (i: number) => (i < METADES[0].length ? 0 : 1);
export const mundo = { metade: 0, versao: 0 }; // (`versao`: sobe quando uma sala entra ou sai do mundo; quem guarda uma lista tirada das salas a refaz)
// o mundo montado pela PLANTA NOVA do capítulo 1 (DESIGN.md §73; plan.ts), o padrão: cada sala no seu lugar e com o seu giro, ligadas por
// corredores com curvas. ?planta=0: a fila antiga (para comparar).
function MAIN_BUILDERS(): RoomBuilder[] {
  // Capítulo 1 (só Fogo), curva da sessão de projeto de puzzles (PUZZLES_PROPOSTAS.md §2): da sala 3 em diante só sobe. Níveis: 1, 1, 2, 3, 3, 4, 5, 5, 6, 6 ... 10.
  // Faltam (propostas ainda sem detalhe): A Sombra, O Escuro, A Lei Pequena, O Fogo que Corre, Os Que Dizem o Mesmo, A Memória da Casa.
  const cap1: RoomBuilder[] = [
    (c) => buildVestibulo(c, 1), // O Poço
    (c) => buildVestibulo(c, 2), // O Vestíbulo: o número é exato
    buildLousa, // NÍVEL 2. A LOUSA: acender em grade é escrever; os números são as faces do dado (porta = QUATRO)
    buildFio, // NÍVEL 3. O FIO DE FOGO: o fogo corre por canaletas; «ACENDER DOIS» = duas ignições
    buildRespiro1, // RESPIRO R1 (sem trava): o Corredor dos Nichos e o Pátio da Cisterna; segredos opcionais (folhas dela, o reflexo)
    (c) => buildFireRoom(c, FIRE_CASA_ESCREVE), // NÍVEL 3. A CASA ESCREVE: a lousa da Casa é o mapa do salão (+ constelação C1)
    buildChamaCurta, // NÍVEL 4. TEMPO + PAVIO: as chamas se apagam; um labirinto no chão é um pavio que acende o mínimo do fundo sozinho
    (c) => buildFireRoom(c, FIRE_CONFIRMA), // NÍVEL 5. Duas partes: as marcas numa lousa (QUATRO CONFIRMADO × TRÊS BOATO); depois 3 frases confirmadas -> pilares -> 2, 4, 1, 3
    buildRespiro2, // RESPIRO R2 (sem trava): Os Banhos Secos; piscinas vazias, a fonte seca, o estandarte; puzzle opcional (exatamente DOIS)
    (c) => buildFireRoom(c, FIRE_PANO), // NÍVEL 5. O PANO: o fogo queima o boato tecido e mostra a pedra (+ constelação C2)
    buildBiblioteca, // A BIBLIOTECA (térreo, área livre): o Átrio de 9 mesas (C-Bib), as alas, o Museu dos Nomes, a Sala de Aula, o escritório do Escrivão
    buildBalanca, // NÍVEL 6. A BALANÇA (rotunda): o dado queima cordas e os pesos caem nos pratos; GRANDE, PEQUENO e IGUAL pelo peso
    buildPonte, // NÍVEL 6. A PONTE DE MADEIRA: o fosso com rampa em espiral; o fogo queima a ponte e corta o próprio caminho (+ constelação C3)
    (c) => buildFireRoom(c, FIRE_PONTE_FRASES), // NÍVEL 6. A PONTE DE FRASES: o fosso; cada frase acesa ergue uma laje; as falsas cedem; ACENDER VERDADE
    buildRespiro3, // RESPIRO R3 A GALERIA DOS CONDENADOS: marcas de giz, o Escrivão sentado, duas folhas dela; puzzle opcional da lei (2, 3, 1)
    (c) => buildFireRoom(c, FIRE_SOMBRA), // NÍVEL 7. A SOMBRA: a luz escreve na moldura da frase; a frase tem de ser verdade (o número de acesos)
    (c) => buildFireRoom(c, FIRE_ESCURO), // NÍVEL 7. O ESCURO: errar de propósito; no escuro de 4 s, a cal no teto dá a ordem
    (c) => buildFireRoom(c, FIRE_LEI), // NÍVEL 8. A LEI PEQUENA: a sala sobe; «UM BOATO IGUAL VERDADE», dois boatos que dizem o mesmo
    buildRespiro4, // RESPIRO R4 A ESCADARIA: o poço com três lances; janelas para salas já feitas; a porta dos seis pontos (fechada)
    (c) => buildFireRoom(c, FIRE_FOGO_CORRE), // NÍVEL 8. O FOGO QUE CORRE: 5,5 s de chama, uma vez; canaletas com tempo; os quatro cantos num instante (+ C5)
    (c) => buildFireRoom(c, DURO ? FIRE_VENTO_DURO : FIRE_VENTO), // (o Claustro duro, DESIGN.md §163: o padrão desde §182; o antigo só com ?cap2=0) NÍVEL 9. O CLAUSTRO DO VENTO: o vento leva as fagulhas de um fogaréu; queimar UM estandarte (o boato sai da conta) e acender na ordem (+ C6)
    buildRespiro5, // RESPIRO R5 A ANTECÂMARA FRIA (sem puzzle): o soquete frio traz o escuro e a cal na moldura; a porta abre (ensina a sala seguinte)
    (c) => buildFireRoom(c, DURO ? FIRE_MEMORIA_DURO : FIRE_MEMORIA), // (a Memória dura, a memória do último fogo, DESIGN.md §163: o padrão desde §182; a antiga só com ?cap2=0) NÍVEL 9. A MEMÓRIA DA CASA: hub + três anexos; a confirmada escondida no quadro vazio (soquete frio → escuro)
    buildTribunal, // NÍVEL 10. O TRIBUNAL DOS RUMORES: o fim do capítulo 1
  ];
  // (A VERSÃO DEMO, DESIGN.md §224: só o capítulo 1; as salas dos outros capítulos ficam fora do pacote)
  if (import.meta.env.MODE === 'demo') return cap1;
  return [
    ...cap1,
    // ── CAPÍTULO 2 · PESO (DESIGN.md §123; publicado desde 08/12, §182: fora só com ?cap2=0, o jogo antigo para teste) ──
    ...(CAP2 ? [buildC2Descida] : []), // O POÇO DE CARGA (sem puzzle): a descida do capítulo 1 para o 2, o cenário da passagem (DESIGN.md §123.1)
    ...(CAP2 ? [buildC2Placa] : []), // NÍVEL 2. A PLACA: o Peso segura; as correntes cruzam (só o Peso)
    ...(CAP2 ? [buildC2Pratos] : []), // NÍVEL 3. OS QUATRO PRATOS: a balança; o dado pesa junto com o que está no prato (só o Peso)
    ...(CAP2 ? [buildC2Contrapeso] : []), // NÍVEL 4. O CONTRAPESO: a corrente na roda; o IGUAL segura o píer e o elevador leva quem recolhe de dentro (só o Peso)
    ...(CAP2 ? [buildC2Maquinas] : []), // RESPIRO 1 do capítulo 2 (sem trava). A CASA DAS MÁQUINAS: a grande descida (7,6 m), o relevo do E, a folha p20, a constelação C7 (DESIGN.md §129)
    ...(CAP2 ? [buildC2LousaPedra] : []), // NÍVEL 4. A LOUSA DE PEDRA (Fogo + Peso): o fogo derruba as pedras nas placas, o dado de Peso é o último ponto (DESIGN.md §130)
    ...(CAP2 ? [buildC2Gangorras] : []), // NÍVEL 5. AS GANGORRAS (Fogo + Peso): o chão do Fio com calhas que viram; o peso decide para onde o fogo corre (DESIGN.md §131)
    ...(CAP2 ? [buildC2BalancaAcesa] : []), // FAIXA 3. A BALANÇA ACESA (Fogo + Peso): sete braseiros pendurados; o Fogo derruba aceso (nas brasas) ou apagado (na corda); a balança pesa o que caiu, a lei conta o que arde (DESIGN.md §169; a 1ª versão, §132)
    ...(CAP2 ? [buildC2Levadicas] : []), // FAIXA 3. AS PONTES LEVADIÇAS (Fogo + Peso; refeita pela régua, DESIGN.md §170): três pontes em contrapeso, cinco cordas em cadeia cada; a X e a Y passam do ponto e se acertam pelo contrapeso que sai da caixa, a Z fica IGUAL embaixo e sobe com o dado na volta; a placa julga «IGUAL TODOS»
    ...(CAP2 ? [buildC2Elevador] : []), // NÍVEL 6. A VOLTA À BIBLIOTECA (Fogo + Peso): o poço do elevador ao lado da Biblioteca; queimar o PEQUENO e subir de dentro (DESIGN.md §134)
    ...(CAP2 ? [buildC2Arquivo] : []), // FAIXA 3. O ARQUIVO ALTO (Fogo + Peso + giz): as frases que pesam (os boatos são tábuas de madeira nas bacias: o Fogo as tira do prato e da lei; a lisa do CRIME; DESIGN.md §167); entra-se pela porta alta da Biblioteca (§136)
    ...(CAP2 ? [buildC2Mirante] : []), // RESPIRO 2 do capítulo 2 (sem trava). O MIRANTE DOS PESOS: a galeria sobre o salão de pesos, o mural da PENA, a folha p24, a constelação C8 (DESIGN.md §137)
    ...(CAP2 ? [buildC2Lacuna] : []), // NÍVEL 7. A LACUNA (Fogo + Peso + giz): o giz escreve o NOME nas casas da ordem, o fogo a acende e queima a corda; o nome não é o peso (DESIGN.md §139)
    ...(CAP2 ? [buildC2LousaGiz] : []), // NÍVEL 7. A LOUSA DE GIZ (Fogo + Peso + giz): pedras, o dado e o giz escrevem JULGAR; o centro começa afundado e só sobe pelo IGUAL da roda (DESIGN.md §140)
    ...(CAP2 ? [buildC2Movel] : []), // NÍVEL 8. O MÓBILE (Fogo + Peso + giz): uma balança pendurada noutra (P = Q, P + Q = R); o fogo põe e tira peso, «COLOCAR ▢ PEQUENO»: o número antes da coisa é quantidade (DESIGN.md §141)
    ...(CAP2 ? [buildC2Cestos] : []), // faixa 3. A BALANÇA QUE FALA (Fogo + Peso; refeita em 06/12): as cordas cruzadas (seis arcos com duas roldanas, uma coisa em cima de cada prato; a altura pela regra da roda é a informação que falta; o leve recolhido só cai depois do par, no outro prato); o Escrivão escreve do alto; a gema da borda (DESIGN.md §142, §166)
    ...(CAP2 ? [buildC2FioPesado] : []), // NÍVEL 9. O FIO PESADO (Fogo + Peso + giz): escrever ESCREVER no chão do Fio; o fogo põe os pontos (um braseiro de parede acende dois, por fora), o peso fecha as saídas e segura a que pende enquanto o fogo desce a parede (o tempo), o giz risca a linha por cima do apagado (DESIGN.md §143)
    ...(CAP2 ? [buildC2Ensaio] : []), // NÍVEL 9. O ENSAIO (Fogo + Peso): a Casa pesa duas vezes (uma balança CRIME/PENA, duas linhas na porta julgadas juntas; cestos em V, coisas nos braços, o peso do QUATRO no fundo dele); a grade do salão e a folha p27 (DESIGN.md §157, §165)
    ...(CAP2 ? [buildC2BalancaGrande] : []), // FIM DO CAPÍTULO 2 (faixa 4). A BALANÇA GRANDE (Fogo + Peso + giz): o salão de pesos; o prato do CRIME e a viga da PENA com dois pratos (tudo assenta: A = B e A + B = CRIME); quatro cestos em V (a perna queimada manda o cesto para o prato da outra), o CINCO no braço do CRIME, duas pedras nos braços; a lisa do CRIME é boato (e a lei só fecha se ela for verdade); o julgamento só diz sim ou não (DESIGN.md §160)
    // ── CAPÍTULO 3 · ECO (só com ?cap3=1; a planta em docs/cap3/planta.md) ──
    ...(CAP3 ? [buildC3Descida] : []), // ATÉ A ROCHA (sem puzzle): a descida do capítulo 2 para o 3, o caminho do fecho «DOIS · A Medida»; a escada de um lance só, da cantaria à rocha (DESIGN.md §191)
    ...(CAP3 ? [buildC3Vertigem] : []), // INTRODUÇÃO DO ECO 1 (faixa 2). VERTIGEM (Fogo + Peso + Eco): a ponta norte da fenda; a boca parte a sala, a ponte levadiça (A), a porta de duas metades (B no balcão, C do outro lado): o eco segura a placa que fica para trás (DESIGN.md §192)
    ...(CAP3 ? [buildC3Visita] : []), // INTRODUÇÃO DO ECO 2 (faixa 2). TEMOS VISITA (Fogo + Peso + Eco): braseiros de vigília; o eco segura a porta de pedra para entrar e, refeito de fora, mantém o fogo cuja luz acende a porta (um eco por vez; o julgamento é o Peso em J) (DESIGN.md §192)
    ...(CAP3 ? [buildC3SemResposta] : []), // FAIXA 3. SEM RESPOSTA (Fogo + Peso + Eco; os ecos como peça): o salão escuro do tabuleiro; as testemunhas só aparecem na luz (as do meio, com dois braseiros: o dado e o eco) e cada uma bate quantas lajes travadas VÊ na linha dela, até a coluna; o Peso em J julga se todas dizem a verdade (DESIGN.md §195)
    ...(CAP3 ? [buildC3Domingo] : []), // FAIXA 3. DOMINGO (Peso + Eco; máquina): os quatro sinos e a partitura; a sala devolve a nota anterior depois de cada nota, e o eco do Peso numa placa prende o sino (a sala não o devolve); o Peso em J julga as últimas dez notas (DESIGN.md §195)
    ...(CAP3 ? [buildC3Varanda] : []), // RESPIRO 1 do capítulo 3 (sem puzzle; DEPOIS da s4 «Domingo»). A VARANDA: a galeria longa à beira da fenda; do outro lado o Escrivão escreve e a parede de cá repete os riscos dele; o furo da face 5 (noroeste) (DESIGN.md §194)
    ...(CAP3 ? [buildC3LadoDeLa] : []), // FAIXA 3. DO LADO DE LÁ (só língua, sem o dado): dez testemunhas com frases talhadas sobre quem acendeu os braseiros do outro lado do muro; apagar a lamparina de quem mente (ALGUÉM/NINGUÉM ACENDER: a fuligem; EU VER: a linha do banco passa por uma janela?); tentar abrir a laje julga (DESIGN.md §201)
    ...(CAP3 ? [buildC3Arrepio] : []), // FAIXA 3. ARREPIO (a conversa com o eco pelo giz): o eco lê o que se escreve na casa de pontos dele e responde em pontos de luz com os pontos da palavra seguinte da frase dele; a porta pede a frase inteira, com as linhas e a moldura que ele perdeu (DESIGN.md §201)
    ...(CAP3 ? [buildC3Ninguem] : []), // FAIXA 3. NINGUÉM EM CASA (a porta-puzzle; Eco + o que se vê): o painel de ligar pontos na porta da casa; os vizinhos (ecos) ensinam as regras nos armários (o número = os lados que a linha percorre; a coisa = quantas há DENTRO); pelas janelas se conta; o DADO de dentro é zero, e o jogador faz dois (o dado e o eco lá dentro) (DESIGN.md §199). Fica DEPOIS das s6 e s7 quando elas entrarem
    ...(CAP3 ? [buildC3PelaMetade] : []), // FAIXA 4. PELA METADE (Eco + Peso no vazio): a ponte existe até o pilar do meio; a laje do vão sobe com o Peso em R e não para no nível sozinha; a língua sai do pilar com Q (longe, na galeria). O eco não se mexe: refeito na língua, ele tira o eco de Q, a língua recolhe e ele fica NO AR; a laje que sobe encosta nele e para: a ponte inteira. Cair no vão é a recusa. A gema C9: a constelação lida do meio da laje (DESIGN.md §204)
    ...(CAP3 ? [buildC3FiqueAVontade] : []), // RESPIRO 2 do capítulo 3 (sem trava; DEPOIS da s9 «Pela Metade», que entra ANTES desta linha). FIQUE À VONTADE: a contadoria; o CONTADOR (o giz da vitrine, rooms/contador.ts) conta os passos do jogador na base 6 e diz o número dele, UM ZERO ZERO ZERO; a torre da escada de serviço, o atalho até o alçapão do poço do contrapeso (a Volta à Biblioteca); o ábaco, o gancho da gema (DESIGN.md §206)
    ...(CAP3 ? [buildC3Pendurada] : []), // FAIXA 3. PENDURADA (Peso + Eco; máquina, a cabine): a cabine e o cesto do contrapeso são os dois pratos de uma balança; o painel (ZERO a TRÊS) diz quantas pedras o cesto leva; o chão da cabine é grade (o dado cai); o dado no cesto, quando os dois se cruzam, e o eco dele no trilho do cesto penduram a cabine na altura espelhada (o nicho B); o portão do fundo pede as placas T e B (DESIGN.md §205)
    ...(CAP3 ? [buildC3Cinzas] : []), // FAIXA 3. CINZAS (Fogo + Eco; o eco do passado): a ronda de uma condenada antiga (os braseiros e o LAMPIÃO de madeira que queimou); a Casa só conta o que VÊ (o braseiro que acende com a porta já iluminada); só C e E iluminam a porta, e os dois estão na anotação dela: E aceso no escuro primeiro, o eco nele, e o eco passa para C (DESIGN.md §212)
    ...(CAP3 ? [buildC3NoFundo] : []), // FAIXA 4. NO FUNDO (a conversa com os ecos, um mente; sem o dado): a parede dos nove nichos é uma casa de pontos grande; cada eco lê os PONTOS do que se escreve na casa dele e responde quantas pedras há nos nichos desses pontos (MAIS a partir de seis); o do meio conta a parede espelhada (só se trai nas palavras que separam a esquerda da direita: PENA, DIZER); as oito tampas pedem a conta (DESIGN.md §213)
    ...(CAP3 ? [buildC3SempreEmbaixo] : []), // RESPIRO 3 do capítulo 3 (sem puzzle). SEMPRE EMBAIXO DA LUZ: o fundo do poço do eco, o tambor de cantaria e a coluna do furo do meio da face 5; a voz do Escrivão chega antes, em eco (VOCÊ LER ?), e ele atravessa a ponte lá em cima; a folha no caminho (DESIGN.md §214)
    ...(CAP3 ? [buildC3Sozinha] : []), // FAIXA 4. SOZINHA (Peso + Eco; máquina, a luz do furo: a ideia 1 do Pedro): oito pilares de espelho numa grade e o console MAIS, MENOS, ABRIR; o console gira tudo o que está em pé (o receptor sempre), o Peso no telhado afunda o pilar (não gira, a luz passa por cima); o dado no telhado barra a luz, o eco não; ABRIR: a Casa só abre o céu para a luz que chega ao disco da porta (DESIGN.md §216)
    ...(CAP3 ? [buildC3Encharcada] : []), // FAIXA 4. ENCHARCADA (Fogo + Peso + Eco; máquina, a água; DEPOIS da s15 «Sozinha», que entra ANTES desta linha): a cisterna de três bacias; as comportas IGUAL só se abrem à luz do braseiro delas, no fundo; o fogo do dado se afoga (mede), o do eco não; o ralo de Peso leva a água que não volta; o Peso em J julga as três boias (DESIGN.md §215)
    ...(CAP3 ? [buildC3TodosContraMim] : []), // FIM DO CAPÍTULO 3 (faixa 4). TODOS CONTRA MIM (Fogo + Peso + Eco + giz; a porta-puzzle e o tribunal dos ecos): sete testemunhas em cadeiras que giram com o Peso na placa; cada uma ergue a chama quando VÊ ACONTECER o que olha (o braseiro pegar fogo: viu; outra testemunha erguer: repetiu, o boato); a porta pede «TODOS VER VOCÊ ACENDER BRASEIRO ▢» com o nome a giz; o eco segura a cadeira e o dado acende de novo, na ordem de quem olha quem; depois, o altar da Troca e a linha 3 (DESIGN.md §217)
    // Reserva (fora do jogo por ora): vestibulo.ts v3 (Os Quatro) e FIRE_ORDEM (A Ordem), que as novas 3 e 5 substituem; room1.ts (A Entrada, cena do
    // Escrivão que dá o giz), vestibulo.ts v4 (A Lacuna), room2.ts (O Selo), room3.ts (O Salão das Brasas), room4.ts (O Mirante); FIRE_SEGREDO
    // (A Confirmação, Mastermind) em fireRooms.ts; lab.ts (A Placa que Julga). Usam Peso e giz, que só chegam no capítulo 2 (o Peso no fim do 1, no Tribunal; o giz no meio do 2).
  ];
}

// Ordem dos materiais do BoxGeometry: +x, -x, +y, -y, +z, -z (opostas somam 7).
export const DIE_FACES = [3, 4, 1, 6, 2, 5];
// Rotação que leva a normal de cada face para +z (de frente pra câmera).
export const FACE_EULER: Record<number, [number, number, number]> = {
  1: [Math.PI / 2, 0, 0],
  2: [0, 0, 0],
  3: [0, -Math.PI / 2, 0],
  4: [0, Math.PI / 2, 0],
  5: [0, Math.PI, 0],
  6: [-Math.PI / 2, 0, 0],
};
