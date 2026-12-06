// O NOME de cada sala nos três idiomas (src/i18n.ts). O nome em português continua sendo o IDENTIFICADOR da sala no código (a planta, as
// perguntas do dado, as gemas, o mapa e os salvamentos procuram a sala por ele); aqui só se traduz o que aparece na tela.
import { T, tx, type Tx } from '../i18n';

export const ROOM_NAMES: Record<string, Tx> = {
  'O Poço': T('O Poço', 'The Well', 'El Pozo'),
  'O Vestíbulo': T('O Vestíbulo', 'The Vestibule', 'El Vestíbulo'),
  'A Lousa': T('A Lousa', 'The Slate', 'La Pizarra'),
  // (os nomes que ensinavam a mecânica ficaram abstratos, pedido do Pedro, 06/12: DESIGN.md §164. A chave é a de sempre; na tela, o lugar)
  'O Fio de Fogo': T('O Balcão', 'The Balcony', 'El Balcón'),
  'Os Nichos e a Cisterna': T('Os Nichos e a Cisterna', 'The Niches and the Cistern', 'Los Nichos y la Cisterna'),
  'A Casa Escreve': T('O Relógio', 'The Clock', 'El Reloj'),
  'A Chama Curta': T('O Portão', 'The Gate', 'El Portón'),
  'O Que a Casa Confirma': T('A Câmara Dupla', 'The Double Chamber', 'La Cámara Doble'),
  'Os Banhos Secos': T('Os Banhos Secos', 'The Dry Baths', 'Los Baños Secos'),
  'O Pano': T('O Pano', 'The Cloth', 'El Paño'),
  'A Biblioteca': T('A Biblioteca', 'The Library', 'La Biblioteca'),
  'A Balança': T('A Balança', 'The Scale', 'La Balanza'),
  'A Ponte de Madeira': T('O Fosso', 'The Pit', 'El Foso'),
  'A Ponte de Frases': T('A Ponte', 'The Bridge', 'El Puente'),
  'A Galeria dos Condenados': T('A Galeria dos Condenados', 'The Gallery of the Condemned', 'La Galería de los Condenados'),
  'A Sombra': T('A Sombra', 'The Shadow', 'La Sombra'),
  'O Escuro': T('A Alcova', 'The Alcove', 'La Alcoba'),
  'A Lei Pequena': T('A Lei Pequena', 'The Small Law', 'La Ley Pequeña'),
  'A Escadaria': T('A Escadaria', 'The Staircase', 'La Escalinata'),
  'O Fogo que Corre': T('Os Terraços', 'The Terraces', 'Las Terrazas'),
  'O Claustro do Vento': T('O Claustro', 'The Cloister', 'El Claustro'),
  'A Antecâmara Fria': T('A Antecâmara Fria', 'The Cold Antechamber', 'La Antecámara Fría'),
  'A Memória da Casa': T('A Encruzilhada', 'The Crossroads', 'La Encrucijada'),
  'O Tribunal dos Rumores': T('O Tribunal dos Boatos', 'The Court of Rumors', 'El Tribunal de los Rumores'),
  // capítulo 2 (DESIGN.md §123)
  'O Poço de Carga': T('O Poço de Carga', 'The Cargo Shaft', 'El Pozo de Carga'),
  'A Placa': T('A Placa', 'The Plate', 'La Placa'),
  'Os Quatro Pratos': T('Os Quatro Pratos', 'The Four Pans', 'Los Cuatro Platillos'),
  'O Contrapeso': T('As Rodas', 'The Wheels', 'Las Ruedas'),
  // ("Machine", não "Engine": aqui a máquina é roda, corrente e contrapeso, não motor; e o "House" fica, como a Casa de todas as falas em inglês.
  // Em espanhol, "casa de máquinas" é o nome comum do lugar, como em português)
  'A Casa das Máquinas': T('A Casa das Máquinas', 'The Machine House', 'La Casa de Máquinas'),
  'A Lousa de Pedra': T('A Lousa de Pedra', 'The Stone Slate', 'La Pizarra de Piedra'),
  'A Balança Acesa': T('A Balança de Areia', 'The Sand Scale', 'La Balanza de Arena'), // (§164: «Acesa» dizia que o que se acende pesa)
  'As Pontes Levadiças': T('As Pontes Levadiças', 'The Drawbridges', 'Los Puentes Levadizos'),
  // (o apelido dela é a coisa que ela viu: a gaiola lá em cima, vista do fundo. «A Volta à Biblioteca» é nome de quem já sabe aonde o poço
  // leva, e entregava a chegada. A chave continua a antiga, por causa da planta, como a do Tribunal)
  'A Volta à Biblioteca': T('A Gaiola', 'The Cage', 'La Jaula'),
  // (o apelido dela: o térreo da Biblioteca já é um arquivo de sentenças, e este fica em cima. "Alto" é o andar e as estantes até o teto; e
  // prepara o Arquivo na rocha do cap. 4, o mesmo lugar lá embaixo. Narrador, 30/11)
  'O Arquivo Alto': T('O Arquivo Alto', 'The High Archive', 'El Archivo Alto'),
  // (o apelido dela: o lugar de onde se olhava o salão de pesos. "The Weights Lookout" lia como substantivo empilhado; "over" diz de cima, que é
  // o que o lugar é. Em espanhol, "mirador" já é isso. Narrador, 30/11)
  'O Mirante dos Pesos': T('O Mirante dos Pesos', 'The Lookout over the Weights', 'El Mirador de los Pesos'),
  // (§164: «A Lacuna» apontava a casa vazia que o giz preenche, a virada da 1ª ordem com giz; «A Torre» é o que se vê: entra-se no alto, pela
  // galeria, e desce-se a espiral por dentro. Os autos dizem NOME e já não batem: ela nomeou o lugar; os autos, o que se escreve nele)
  'A Lacuna': T('A Torre', 'The Tower', 'La Torre'),
  // (o apelido dela, o da ficha: a 3ª lousa, depois d'A Lousa (cap. 1) e d'A Lousa de Pedra (s5); ela nomeia pela novidade, como na de Pedra.
  // "Pizarra de Tiza" faz par com "Pizarra de Piedra". Narrador, 30/11)
  'A Lousa de Giz': T('A Lousa de Giz', 'The Chalk Slate', 'La Pizarra de Tiza'),
  // (o apelido dela: o brinquedo que pende sobre o berço, visto da galeria. Em espanhol, "El Móvil" lê telefone (o próprio jogo diz "Gira el
  // móvil" no aviso de girar a tela); "El Colgante" é a coisa que pende, curto como "El Hueco". Narrador, 30/11)
  'O Móbile': T('O Móbile', 'The Mobile', 'El Colgante'),
  // (§164: «A Balança que Fala» dizia que as frases são a balança dizendo o peso; na tela, o que se vê (os cestos fechados), e a família das
  // balanças dela continua. Os autos dizem DIZER e já não batem: ela nomeou os cestos; os autos, o que se diz deles)
  'A Balança que Fala': T('A Balança dos Cestos', 'The Basket Scale', 'La Balanza de los Cestos'),
  // (§164: «O Fio Pesado» somava o fogo que corre e o peso, a mecânica da sala; «O Forno» é a fuligem até o teto da legenda. Os autos dizem
  // ESCREVER e não batem: ela viu o forno; os autos, o que se faz nele)
  'O Fio Pesado': T('O Forno', 'The Furnace', 'El Horno'),
  // (o apelido dela, por comparação: do Mirante ela viu a Balança Grande, e daqui a vê de novo pela grade; a balança desta sala
  // é a mesma máquina, antes da de verdade. Um palpite humano (a palavra é de teatro), como a p24. Em português e em espanhol "ensaio/ensayo" também
  // é o texto escrito, na Casa que escreve; o inglês fica só com o ensaio. Os autos dizem ANTES e batem. Narrador, 05/12)
  'O Ensaio': T('O Ensaio', 'The Rehearsal', 'El Ensayo'),
  // (o apelido dela, pelo tamanho, como A Lei Pequena: a balança que ela viu do Mirante (p24, "Num prato cabe uma pessoa") e que o Ensaio ensaiava.
  // Fecha a família das balanças dela (A Balança, a de Areia, a dos Cestos). "The Great Scale": "great" de tamanho, como em "great hall"
  // ("The Big Scale" soaria infantil). "La Balanza Grande", com o adjetivo depois, como "La Ley Pequeña": "La Gran Balanza" é solene, e ela não é.
  // Os autos dizem AGORA e não batem. Narrador, 06/12)
  'A Balança Grande': T('A Balança Grande', 'The Great Scale', 'La Balanza Grande'),
  'As Gangorras': T('As Gangorras', 'The Seesaws', 'Los Balancines'),
};
const ROOM = T('Sala', 'Room', 'Sala');

// "Sala 4 · O Fio de Fogo" (o nome completo, como a sala o guarda) -> no idioma escolhido; um nome sem tradução volta como veio
export function roomTitle(name: string): string {
  const m = /^Sala (\d+) · (.+)$/.exec(name);
  if (m) return `${tx(ROOM)} ${m[1]} · ${tx(ROOM_NAMES[m[2]] ?? m[2])}`;
  return tx(ROOM_NAMES[name] ?? name);
}
