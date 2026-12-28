// OS TEXTOS DAS CONQUISTAS, os mesmos de docs/CONQUISTAS.md (tools/verify_conquistas.mjs confere que são iguais). Mudou um: mude lá e aqui.
import { T, type Tx } from '../i18n';

export interface Conquista {
  id: string;
  oculta: boolean; // só mostra o nome e o texto depois de ganha
  nome: Tx;
  texto: Tx;
}
export const CONQUISTAS: Conquista[] = [
  { id: 'S01', oculta: false, nome: T('Fundo do Poço', 'Rock Bottom', 'Fondo del Pozo'), texto: T('Acorde onde você caiu.', 'Wake up where you fell.', 'Despierta donde caíste.') },
  { id: 'S02', oculta: false, nome: T('Primeira Brasa', 'First Ember', 'Primera Brasa'), texto: T('Acenda a primeira luz.', 'Light the first fire.', 'Enciende la primera luz.') },
  { id: 'S03', oculta: false, nome: T('Letra de Outra Pessoa', 'Someone Else\'s Handwriting', 'Letra Ajena'), texto: T('Pegue o caderno.', 'Take the notebook.', 'Recoge el cuaderno.') },
  { id: 'S04', oculta: false, nome: T('O Ato', 'The Act', 'El Acto'), texto: T('Termine o capítulo 1.', 'Finish chapter 1.', 'Termina el capítulo 1.') },
  { id: 'S05', oculta: false, nome: T('A Medida', 'The Measure', 'La Medida'), texto: T('Termine o capítulo 2.', 'Finish chapter 2.', 'Termina el capítulo 2.') },
  { id: 'S06', oculta: false, nome: T('As Testemunhas', 'The Witnesses', 'Los Testigos'), texto: T('Termine o capítulo 3.', 'Finish chapter 3.', 'Termina el capítulo 3.') },
  { id: 'S07', oculta: false, nome: T('O Nome', 'The Name', 'El Nombre'), texto: T('Termine o capítulo 4.', 'Finish chapter 4.', 'Termina el capítulo 4.') },
  { id: 'S08', oculta: false, nome: T('A Ordem', 'The Order', 'El Orden'), texto: T('Termine o capítulo 5.', 'Finish chapter 5.', 'Termina el capítulo 5.') },
  { id: 'S09', oculta: false, nome: T('O Silêncio', 'The Silence', 'El Silencio'), texto: T('Termine o capítulo 6.', 'Finish chapter 6.', 'Termina el capítulo 6.') },
  { id: 'S10', oculta: true, nome: T('O Veredito', 'The Verdict', 'El Veredicto'), texto: T('Chegue ao último capítulo.', 'Reach the last chapter.', 'Llega al último capítulo.') },
  { id: 'S11', oculta: false, nome: T('A Casa Inteira', 'The Whole House', 'La Casa Entera'), texto: T('Entre em todas as salas.', 'Enter every room.', 'Entra en todas las salas.') },
  { id: 'S12', oculta: false, nome: T('Um Furo', 'One Hole', 'Un Agujero'), texto: T('Ache uma gema.', 'Find a gem.', 'Encuentra una gema.') },
  { id: 'S13', oculta: false, nome: T('Par', 'Pair', 'Pareja'), texto: T('Ache 3 gemas.', 'Find 3 gems.', 'Encuentra 3 gemas.') },
  { id: 'S14', oculta: false, nome: T('Trinca', 'Three of a Kind', 'Trío'), texto: T('Ache 6 gemas.', 'Find 6 gems.', 'Encuentra 6 gemas.') },
  { id: 'S15', oculta: false, nome: T('Quadra', 'Four of a Kind', 'Póker'), texto: T('Ache 10 gemas.', 'Find 10 gems.', 'Encuentra 10 gemas.') },
  { id: 'S16', oculta: false, nome: T('Quina', 'Five of a Kind', 'Repóker'), texto: T('Ache 15 gemas.', 'Find 15 gems.', 'Encuentra 15 gemas.') },
  { id: 'S17', oculta: false, nome: T('Dado Cheio', 'Full Die', 'Dado Lleno'), texto: T('Ache as 21 gemas.', 'Find all 21 gems.', 'Encuentra las 21 gemas.') },
  { id: 'S18', oculta: true, nome: T('Olhar para Cima', 'Look Up', 'Mirar Arriba'), texto: T('Leia o céu de uma sala.', 'Read a room\'s sky.', 'Lee el cielo de una sala.') },
  { id: 'S19', oculta: true, nome: T('Já Estive Aqui', 'I\'ve Been Here Before', 'Ya Estuve Aquí'), texto: T('Volte e ache o que faltava.', 'Go back and find what was missing.', 'Vuelve y encuentra lo que faltaba.') },
  { id: 'S20', oculta: false, nome: T('Folha Solta', 'Loose Page', 'Hoja Suelta'), texto: T('Ache uma folha arrancada.', 'Find a torn-out page.', 'Encuentra una hoja arrancada.') },
  { id: 'S21', oculta: false, nome: T('Caderno Inteiro', 'The Whole Notebook', 'El Cuaderno Entero'), texto: T('Ache todas as folhas.', 'Find every page.', 'Encuentra todas las hojas.') },
  { id: 'S22', oculta: false, nome: T('Cartógrafo', 'Mapmaker', 'Cartógrafo'), texto: T('Risque o mapa sem ninguém pedir.', 'Draw on the map without being asked.', 'Dibuja en el mapa sin que nadie te lo pida.') },
  { id: 'S23', oculta: false, nome: T('Eu Sabia', 'I Knew It', 'Lo Sabía'), texto: T('Acerte uma pergunta do dado.', 'Get one of the die\'s questions right.', 'Acierta una pregunta del dado.') },
  { id: 'S24', oculta: false, nome: T('Fluente', 'Fluent', 'Con Fluidez'), texto: T('Acerte todas as perguntas do dado.', 'Get all of the die\'s questions right.', 'Acierta todas las preguntas del dado.') },
  { id: 'S25', oculta: true, nome: T('Sem Sotaque', 'No Accent', 'Sin Acento'), texto: T('Acerte de primeira todas as perguntas do dado.', 'Get all of the die\'s questions right on the first try.', 'Acierta a la primera todas las preguntas del dado.') },
  { id: 'S26', oculta: true, nome: T('Pelo Menos Honesto', 'At Least I\'m Honest', 'Al Menos Soy Honesto'), texto: T('Diga que não sabe.', 'Say you don\'t know.', 'Di que no lo sabes.') },
  { id: 'S27', oculta: true, nome: T('Minha Letra', 'My Own Handwriting', 'Mi Propia Letra'), texto: T('Escreva a giz pela primeira vez.', 'Write in chalk for the first time.', 'Escribe con tiza por primera vez.') },
  { id: 'S28', oculta: true, nome: T('Boa Conversa', 'Good Talk', 'Buena Charla'), texto: T('Converse a giz com alguém.', 'Have a chat in chalk.', 'Conversa a tiza con alguien.') },
  { id: 'S29', oculta: true, nome: T('Era Uma Vez', 'Once Upon a Time', 'Érase una Vez'), texto: T('Ouça uma história até o fim.', 'Hear a story through to the end.', 'Escucha una historia hasta el final.') },
  { id: 'S30', oculta: true, nome: T('Plateia Fiel', 'Loyal Audience', 'Público Fiel'), texto: T('Ouça todas as histórias.', 'Hear every story.', 'Escucha todas las historias.') },
  { id: 'S31', oculta: false, nome: T('A Casa Recusou', 'The House Refused', 'La Casa lo Rechazó'), texto: T('Erre uma vez.', 'Get it wrong once.', 'Equivócate una vez.') },
  { id: 'S32', oculta: true, nome: T('Teimosia', 'Stubborn', 'Terquedad'), texto: T('Seja recusado 50 vezes.', 'Get refused 50 times.', 'Que te rechacen 50 veces.') },
  { id: 'S33', oculta: true, nome: T('De Primeira', 'First Try', 'A la Primera'), texto: T('Passe pela última sala de um capítulo sem errar.', 'Clear the last room of a chapter without a mistake.', 'Supera la última sala de un capítulo sin equivocarte.') },
  { id: 'S34', oculta: true, nome: T('Volta Aqui!', 'Come Back Here!', '¡Vuelve Aquí!'), texto: T('Perca o dado num buraco sem fundo.', 'Lose the die down a bottomless pit.', 'Pierde el dado en un agujero sin fondo.') },
  { id: 'S35', oculta: true, nome: T('Como Está Escrito', 'As It Is Written', 'Como Está Escrito'), texto: T('Termine o jogo.', 'Finish the game.', 'Termina el juego.') },
  { id: 'S36', oculta: true, nome: T('Céu Aberto', 'Open Sky', 'Cielo Abierto'), texto: T('Termine o jogo.', 'Finish the game.', 'Termina el juego.') },
  { id: 'S37', oculta: true, nome: T('Outra Vez', 'Once More', 'Una Vez Más'), texto: T('Termine o jogo.', 'Finish the game.', 'Termina el juego.') },
  { id: 'S38', oculta: true, nome: T('Do Outro Lado', 'On the Other Side', 'Al Otro Lado'), texto: T('Termine o jogo.', 'Finish the game.', 'Termina el juego.') },
  { id: 'S39', oculta: false, nome: T('Até a Última Linha', 'Down to the Last Line', 'Hasta la Última Línea'), texto: T('Veja os créditos até o fim.', 'Watch the credits to the end.', 'Mira los créditos hasta el final.') },
];
