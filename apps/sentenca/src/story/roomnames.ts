// O NOME de cada sala nos três idiomas (src/i18n.ts). O nome em português continua sendo o IDENTIFICADOR da sala no código (a planta, as
// perguntas do dado, as gemas, o mapa e os salvamentos procuram a sala por ele); aqui só se traduz o que aparece na tela.
import { T, tx, type Tx } from '../i18n';

export const ROOM_NAMES: Record<string, Tx> = {
  // ── CAPÍTULO 6 (narrador, docs/cap6/textos.md; as quinze) ──
  'Papel em Pé': T('Folha de Rosto', 'Title Page', 'Portada'), // (s1)
  'Por um Triz': T('Loja de Louça', 'China Shop', 'Cristalería'), // (s2)
  'Boca Fechada': T('Bico Calado', "Mum's the Word", 'Punto en Boca'), // (s3)
  'A Mais Nova': T('Quarto de Hóspedes', 'Guest Room', 'Cuarto de Huéspedes'), // (s4)
  'Retrato': T('Natureza-Morta', 'Still Life', 'Naturaleza Muerta'), // (s5)
  'Corrente de Ar': T('Horário de Visita', 'Visiting Hours', 'Horario de Visitas'), // (s6)
  'Letra Miúda': T('Letra Miúda', 'Fine Print', 'Letra Chica'), // (s7)
  'Lá no Fundo': T('Roupa no Varal', 'Laundry Day', 'Ropa Tendida'), // (s8)
  'Vista Cansada': T('Dor de Cabeça', 'Headache', 'Dolor de Cabeza'), // (s9)
  'Mal Contado': T('Cemitério de Elefantes', 'Elephant Graveyard', 'Cementerio de Elefantes'), // (s10)
  'Pescoço Duro': T('Arranha-Céu', 'Skyscraper', 'Rascacielos'), // (s11)
  'Papel de Seda': T('Última Chamada', 'Last Call', 'Última Llamada'), // (s12)
  'Nem Ninguém': T('Deu Branco', 'Drawing a Blank', 'En Blanco'), // (s13)
  'Passo Curto': T('Depois de Você', 'After You', 'Después de Usted'), // (s14)
  'Vinte Passos': T('Fim da Linha', 'End of the Line', 'Fin de la Línea'), // (s15)
  // o capítulo 7 (docs/cap7/textos.md §1)
  'A Descida': T('Sem Corrimão', 'No Handrail', 'Sin Pasamanos'),
  'O Juiz': T('Cadeira Cativa', 'Best Seat in the House', 'Asiento Reservado'),
  'A Parede Lisa': T('De Cara para a Parede', 'Facing the Wall', 'De Cara a la Pared'),
  // ── CAPÍTULO 5 (narrador, docs/cap5/textos.md) ──
  'Pedra Molhada': T('Piso Molhado', 'Wet Floor', 'Piso Mojado'),
  'Escorregão': T('Joelho Ralado', 'Skinned Knee', 'Rodilla Raspada'),
  'Frio nos Pés': T('Frio nos Pés', 'Cold Feet', 'Pies Fríos'),
  'A Beira': T('Fim do Mundo', "World's End", 'Fin del Mundo'),
  'Água Parada': T('Água Parada', 'Still Waters', 'Aguas Mansas'),
  'Boca Seca': T('Boca Seca', 'Dry Mouth', 'Boca Seca'),
  'Com Licença': T('Com Licença', 'Excuse Me', 'Con Permiso'),
  'Bem Encerado': T('Bem Encerado', 'Freshly Waxed', 'Recién Encerado'),
  'Encosta': T('Sofá', 'The Couch', 'El Sofá'),
  'Quem Vem Lá': T('Casa Cheia', 'Full House', 'Casa Llena'),
  'Parapeito': T('Lugar na Janela', 'Window Seat', 'Asiento de Ventanilla'),
  'Ferrugem': T('Ferro-Velho', 'Scrapyard', 'Chatarra'),
  'O Abismo': T('Frio na Barriga', 'Butterflies', 'Vacío en el Estómago'), // (a s13, o tobogã)
  'Cinza Fria': T('Terra Firme', 'Dry Land', 'Tierra Firme'),
  'Quase Sem Som': T('Pé Ante Pé', 'Tiptoe', 'De Puntillas'),
  'Cinco Linhas': T('Nó na Garganta', 'Lump in the Throat', 'Nudo en la Garganta'),
  'Teste do Abismo': T('Teste do Abismo', 'Abyss Test', 'Prueba del Abismo'), // (?vitrine=abismo, fora do jogo)
  // OS NOMES NA VOZ DELA (aprovados pelo Pedro em 12/12; docs/NOMES_SALAS.md, DESIGN.md §186). Quem deu o nome foi ela, presa, escrevendo no
  // diário: um apelido, uma impressão do corpo, uma piada contra o medo, um pedaço do que escreveu. Nunca o que a sala pede, nem a peça da
  // virada, nem nada do Escrivão, do dado ou dos furos. Onde a frase já está numa folha dela, a tradução é a da folha. A chave (à esquerda) é a
  // de sempre (a planta, os salvamentos, as gemas, as perguntas e os autos procuram a sala por ela); aqui só muda o que aparece na tela.
  // capítulo 1
  'O Poço': T('Embaixo da Luz', 'Under the Light', 'Debajo de la Luz'),
  'O Vestíbulo': T('Na Fila', 'Waiting in Line', 'En la Fila'),
  'A Lousa': T('Acho Que Entendi', 'I Think I Get It', 'Creo que Entendí'),
  'O Fio de Fogo': T('Contra Mim', 'Against Me', 'Contra Mí'),
  'Os Nichos e a Cisterna': T('Onde Dá para Respirar', 'Room to Breathe', 'Donde Se Respira'),
  'A Casa Escreve': T('Tique-Taque', 'Tick-Tock', 'Tic-Tac'),
  'A Chama Curta': T('Atrás das Grades', 'Behind Bars', 'Tras las Rejas'),
  'O Que a Casa Confirma': T('As Gêmeas', 'The Twins', 'Las Gemelas'),
  'Os Banhos Secos': T('Os Banhos Secos', 'The Dry Baths', 'Los Baños Secos'),
  'O Pano': T('Gosto de Poeira', 'A Taste of Dust', 'Sabor a Polvo'),
  'A Biblioteca': T('Livros que Não Sei Ler', "Books I Can't Read", 'Libros que No Sé Leer'),
  'A Balança': T('Pesar', 'Heavy Heart', 'Pesar'),
  'A Ponte de Madeira': T('Lembrei de Cair', 'I Remembered Falling', 'Recordé que Caía'),
  'A Ponte de Frases': T('Não Olhe para Baixo', "Don't Look Down", 'No Mires Abajo'),
  'A Galeria dos Condenados': T('Aqui Morou Gente', 'People Lived Here', 'Aquí Vivió Gente'),
  'A Sombra': T('Quem Está Aí?', "Who's There?", '¿Quién Anda Ahí?'),
  'O Escuro': T('A Toca', 'The Burrow', 'La Madriguera'),
  'A Lei Pequena': T('A Lei Pequena', 'The Small Law', 'La Ley Pequeña'), // (fica: é o erro dela; os autos dizem UM)
  'A Escadaria': T('Janelas de Mentira', 'Pretend Windows', 'Ventanas de Mentira'),
  'O Fogo que Corre': T('Jardim de Pedra', 'Stone Garden', 'Jardín de Piedra'),
  'O Claustro do Vento': T('Quase Lá Fora', 'Almost Outside', 'Casi Afuera'),
  'A Antecâmara Fria': T('A Antecâmara Fria', 'The Cold Antechamber', 'La Antecámara Fría'),
  'A Memória da Casa': T('Trevo sem Sorte', 'Unlucky Clover', 'Trébol sin Suerte'),
  'O Tribunal dos Rumores': T('O Tribunal dos Boatos', 'The Court of Rumors', 'El Tribunal de los Rumores'), // (fica: decidido pelo Pedro)
  // capítulo 2 (DESIGN.md §123)
  'O Poço de Carga': T('Descendo', 'Going Down', 'Bajando'),
  'A Placa': T('O Porão', 'The Cellar', 'El Sótano'),
  'Os Quatro Pratos': T('Mesa para Quatro', 'Table for Four', 'Mesa para Cuatro'),
  'O Contrapeso': T('O Moinho', 'The Mill', 'El Molino'),
  'A Casa das Máquinas': T('Onde Dormi', 'Where I Slept', 'Donde Dormí'),
  'A Lousa de Pedra': T('Dezesseis Casas', 'Sixteen Squares', 'Dieciséis Casillas'),
  'As Gangorras': T('O Parquinho', 'The Playground', 'El Patio de Juegos'),
  'A Balança Acesa': T('O Lustre', 'The Chandelier', 'El Candelabro'),
  'As Pontes Levadiças': T('O Castelo', 'The Castle', 'El Castillo'),
  'A Volta à Biblioteca': T('Gaiola de Passarinho', 'The Birdcage', 'Jaula de Pájaro'),
  'O Arquivo Alto': T('Duzentas e Poucas', 'Two Hundred and Something', 'Doscientas y Pico'), // (a conta da p23, mesma tradução)
  'O Mirante dos Pesos': T('A Plateia', 'The Audience', 'La Platea'),
  'A Lacuna': T('O Caracol', 'The Corkscrew', 'El Caracol'),
  'A Lousa de Giz': T('Lição de Casa', 'Homework', 'Tarea para la Casa'),
  // (fica; em espanhol "El Colgante", porque "El Móvil" lê telefone. Narrador, 30/11)
  'O Móbile': T('O Móbile', 'The Mobile', 'El Colgante'),
  'A Balança que Fala': T('Dia de Feira', 'Market Day', 'Día de Mercado'),
  'O Fio Pesado': T('A Cozinha', 'The Kitchen', 'La Cocina'),
  'O Ensaio': T('O Ensaio', 'The Rehearsal', 'El Ensayo'), // (fica: a palavra de teatro dela; agora tem par, A Estreia)
  'A Balança Grande': T('A Estreia', 'Opening Night', 'El Estreno'),
  // capítulo 3 (só com ?cap3=1; DESIGN.md §191)
  'Até a Rocha': T('Até a Rocha', 'Down to the Rock', 'Hasta la Roca'), // (a descida D, a passagem 2→3; docs/NOMES_SALAS.md)
  'Vertigem': T('Vertigem', 'Vertigo', 'Vértigo'), // (s1; DESIGN.md §192)
  'Temos Visita': T('Temos Visita', 'We Have Company', 'Tenemos Visita'), // (s2; DESIGN.md §192)
  'Sem Resposta': T('Sem Resposta', 'No Answer', 'Sin Respuesta'), // (s3; DESIGN.md §195)
  'Domingo': T('Domingo', 'Sunday', 'Domingo'), // (s4; DESIGN.md §195)
  'A Varanda': T('A Varanda', 'The Veranda', 'La Veranda'), // (s5; DESIGN.md §194)
  'Do Lado de Lá': T('Do Lado de Lá', 'The Far Side', 'Del Otro Lado'), // (s6; DESIGN.md §201; docs/NOMES_SALAS.md)
  'Arrepio': T('Arrepio', 'A Chill', 'Escalofrío'), // (s7; DESIGN.md §201; docs/NOMES_SALAS.md)
  'Ninguém em Casa': T('Ninguém em Casa', 'Nobody Home', 'No Hay Nadie en Casa'), // (s8; DESIGN.md §199; docs/NOMES_SALAS.md)
  'Pela Metade': T('Pela Metade', 'Halfway', 'A Medio Camino'), // (s9; DESIGN.md §204; docs/NOMES_SALAS.md)
  'Fique à Vontade': T('Fique à Vontade', 'Make Yourself at Home', 'Como en Casa'), // (s10; DESIGN.md §206; docs/NOMES_SALAS.md)
  'Pendurada': T('Pendurada', 'Dangling', 'Colgada'), // (s11; DESIGN.md §205; docs/NOMES_SALAS.md)
  'Cinzas': T('Cinzas', 'Ashes', 'Cenizas'), // (s12; DESIGN.md §212; docs/NOMES_SALAS.md)
  'No Fundo': T('No Fundo', 'Deep Down', 'En el Fondo'), // (s13; DESIGN.md §213; docs/NOMES_SALAS.md)
  'Sempre Embaixo da Luz': T('Sempre Embaixo da Luz', 'Always Under the Light', 'Siempre Debajo de la Luz'), // (s14; DESIGN.md §214; docs/NOMES_SALAS.md: a mesma tradução do relato, rima com o Poço)
  'Sozinha': T('Sozinha', 'Alone', 'Sola'), // (s15; DESIGN.md §216; docs/NOMES_SALAS.md)
  'Encharcada': T('Encharcada', 'Soaked', 'Empapada'), // (s16; DESIGN.md §215; docs/NOMES_SALAS.md)
  'Todos Contra Mim': T('Todos Contra Mim', 'All Against Me', 'Todos Contra Mí'), // (s17, o fim do capítulo 3 e o altar da Troca; DESIGN.md §217; docs/NOMES_SALAS.md)
  // capítulo 4 (só com ?cap4=1; DESIGN.md §240). As CHAVES são as da planta (docs/cap4/planta.md); na tela, o nome na voz dela (narrador, 20/12;
  // docs/cap4/textos.md §1)
  'Pedra Solta': T('Emparedada', 'Walled In', 'Emparedada'), // (s1, a chegada da viagem 3→4: o nicho fechado, sentido no corpo dela; nada da pedra que vira ponte)
  'A Obra Parada': T('Desculpe o Transtorno', 'Pardon Our Dust', 'Disculpen las Molestias'), // (s2: a placa de obra, nos três idiomas a placa de cada um; humor contra o medo; nada do eco, da lanterna nem da grade)
  'Colunas Deitadas': T('Dominó', 'Dominoes', 'Dominó'), // (s3: a fileira que caiu, vista como brinquedo; lê a queda em fila, que é justamente a ordem que NÃO serve: não ajuda, e paga depois. Nada da escada, da pilha nem do nome; docs/cap4/textos.md §6)
  'A Nave': T('Torcicolo', 'Stiff Neck', 'Tortícolis'), // (s4: o corpo dela, de tanto olhar para cima na colunata de 10 m; nada das balanças, da galeria nem do eco; docs/cap4/textos.md §6)
  'Onde a Água Cai': T('Corda Bamba', 'Tightrope', 'Cuerda Floja'), // (s5, o respiro 1: ela atravessando a coluna tombada sobre o abismo, como no circo; a piada contra o medo, e a vida dela por um fio. Nada da água acesa nem do furo; docs/cap4/textos.md §11)
  'Por Cima das Casas': T('Cobertura', 'Penthouse', 'Ático'), // (s6: a oficina no alto, por cima da cidade, vista por ela como anúncio de imóvel; o fio da casa (Desculpe o Transtorno). Só o lugar: nada das tábuas, dos ecos, do banco vazio nem da porta; docs/cap4/textos.md §12)
  'O Pátio Partido': T('Tropeço', 'Stumble', 'Tropezón'), // (s7: o chão que desceu um metro, sentido no corpo dela; uma palavra, como Dominó e Torcicolo. Nada dos dois lados, das estelas, do arco nem do portão; docs/cap4/textos.md §13)
  'Entulho': T('Capacete', 'Hard Hat', 'Casco'), // (s8: a abóbada pela metade em cima da cabeça, o fio da obra (Desculpe o Transtorno); a piada contra o medo. Nada das vigas, do óleo, das trancas nem do nicho; docs/cap4/textos.md §13)
  'A Pedra Mais Velha': T('Arco do Triunfo', 'Arc de Triomphe', 'Arco de Triunfo'), // (s9: o arco sozinho no meio da ruína, lido por ela como monumento de cartão-postal; a piada contra o medo, o fio de Cobertura. Não é peça do puzzle. Nada da pedra, da pergunta, do braseiro, dos registros nem do nicho; docs/cap4/textos.md §14)
  'Os Que Ficaram': T('Vizinhos', 'Neighbors', 'Vecinos'), // (s10, o respiro 2: a cidade vista por ela como vizinhança, o fio da casa e das visitas (Temos Visita, Fique à Vontade). Nada das famílias, dos nomes, do canto nem do Contador; docs/cap4/textos.md §14)
  'Portas Iguais': T('Rua sem Saída', 'Cul-de-Sac', 'Calle sin Salida'), // (s11: a rua curta na borda da cidade, lida por ela como endereço; o fio de Vizinhos, e a piada contra o medo. Nada das casas iguais, das placas, dos nomes nem dos ecos; docs/cap4/textos.md §15)
  'Sem Nome': T('Arquivo Morto', 'Dead Files', 'Archivo Muerto'), // (s12: o nome que as repartições dão ao que ninguém mais consulta; humor seco em cima dos que cumpriram. Nada das tábuas soltas, das colunas nem de quem está lá; a chave, na tela, encostaria na p35 ao lado do Escrivão; docs/cap4/textos.md §15)
  'Debaixo do Templo': T('Subsolo 2', 'Sub-Basement', 'Segundo Sótano'), // (s13: o andar de garagem de um prédio, embaixo do Porão do cap. 2 (em inglês e espanhol, o mesmo prédio). Nada da viga, dos pilares nem do peso; docs/cap4/textos.md §16)
  'Verde': T('Estufa', 'Greenhouse', 'Invernadero'), // (s14, o respiro 3: a gruta dos cristais, vista por ela como coisa que cresce. Nada de estrela, de céu nem do chão: seria dica da C10; HISTORIA.md B12; docs/cap4/textos.md §16)
  'Embaixo do Rio': T('Goteira', 'The Leak', 'Gotera'), // (s15: um rio inteiro em cima da cabeça, tratado como defeito da casa. Nada da fila, da frase nem dos ecos; docs/cap4/textos.md §16.2)
  'Céu Pequeno': T('Banho de Sol', 'Yard Time', 'Hora de Patio'), // (s16: a hora de pátio do preso, com uma moeda de luz por sol. Nada das rodas nem da máquina; docs/cap4/textos.md §16.2)
  'Quatro Linhas': T('Sem Fôlego', 'Out of Breath', 'Sin Aliento'), // (s17: o corpo dela, como Torcicolo e Tropeço, no fim do capítulo. Nada da porta, das linhas, do que se conta nem das ombreiras; docs/cap4/textos.md §17)
};
const ROOM = T('Sala', 'Room', 'Sala');

// "Sala 4 · O Fio de Fogo" (o nome completo, como a sala o guarda) -> no idioma escolhido; um nome sem tradução volta como veio
export function roomTitle(name: string): string {
  const m = /^Sala (\d+) · (.+)$/.exec(name);
  if (m) return `${tx(ROOM)} ${m[1]} · ${tx(ROOM_NAMES[m[2]] ?? m[2])}`;
  return tx(ROOM_NAMES[name] ?? name);
}
