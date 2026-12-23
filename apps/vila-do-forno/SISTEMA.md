# O sistema de jogo (1ª versão, para o Pedro aprovar)

**Decidido pelo Pedro:** é um **RPG de batalhas por turno** com parceiros: explorar as vilas em vista isométrica, montar um time, lutar, evoluir.
Cada personagem
tem as próprias habilidades, ganha novas com o tempo e **evolui ao chegar a certo nível**. O resto desta página é proposta. As regras são nossas e nascem do universo (`HISTORIA.md`).

## O ciclo

Vila (conversar, comprar, consertar) → estrada (Desfeitos à vista no mapa, nada de luta sorteada a cada passo) → o forno da região (a masmorra)
→ chefe → o Lume volta, a vila muda, abre a próxima estrada.

## A batalha

- **Time de três**, um em campo de cada vez. Trocar gasta o turno.
- **A fila dos turnos fica à vista.** Quem é mais rápido age antes; golpes pesados atrasam a próxima vez.
- **Quatro comandos:** Golpe, Trocar, Mão da Lia (usar um item) e **Consertar** (só contra Desfeitos).

### O Calor (no lugar de pontos de magia)

Cada Feito tem uma barra de Calor de 0 a 6. Golpe simples não esquenta; golpe forte esquenta 1 a 3. No banco, esfria 1 por turno.

- **Calor cheio** abre a **Segunda Queima**: evolui em plena luta por 3 turnos, com golpes maiores, e depois volta frio.
- **Passar do limite racha.** Usar golpe forte com o Calor cheio, sem queimar, abre uma rachadura.

A escolha de todo turno: esquentar para evoluir, ou trocar antes de rachar?

### Rachar e colar com ouro

- Vida zero não mata: o Feito **racha** e sai da luta. Cada rachadura (até 3) tira 10% da vida máxima e aparece no desenho dele.
- No forno de uma vila, Brás ou um mestre **cola com ouro**: a vida volta e a emenda dá uma **habilidade permanente**, ligada a como ele rachou.
- Perder deixa marca, e a marca vira força. Limite de 3 emendas por Feito, para ninguém rachar de propósito sem pensar.

### Os seis materiais

| Material | É forte contra | Por quê |
|---|---|---|
| **Barro** | Luz, Ferro | abafa a chama; a umidade enferruja |
| **Madeira** | Barro, Vidro | a raiz racha o barro; o galho estilhaça |
| **Luz** | Madeira, Lã | queima os dois |
| **Vidro** | Luz, Lã | desvia a luz; corta o fio |
| **Lã** | Ferro, Barro | abafa o golpe; suga a umidade |
| **Ferro** | Vidro, Madeira | quebra; corta |

Cada um vence dois e perde para dois. Forte: dano × 1,5. Fraco: × 0,67. Cobalto conta como Barro (porcelana).

### Consertar, no lugar de capturar

Um Desfeito enfraquecido pode ser consertado. Lia tem de **lembrar a ele quem era**: durante a luta ele deixa escapar três pistas (um gesto, uma
palavra, um pedaço da forma antiga), e o jogador escolhe a lembrança certa entre quatro. Acertou, ele recupera cor e nome e pode entrar no time ou voltar
para a vila. Errou, ele se enfurece e ganha Calor.

## Crescer

- **Nível**, com vida, força, defesa e rapidez.
- **Golpes de ofício:** cada mestre ensina técnicas do seu material, então um Feito de barro pode aprender um golpe de luz. Quatro golpes por vez.
- **Esmaltes:** o equipamento. Mudam a cor do Feito na tela e dão resistência a um material.
- **Histórias:** ouvir o que o parceiro guarda sobe o **Laço**, e o Laço é o que libera a Segunda Queima de cada um.

## O que muda na história

- **Ivo** é o rival de várias batalhas, com um time que cresce junto com o do jogador.
- **Os Frios** são chefes com regra própria: Retalho copia um golpe seu por turno; Ferrugem só obedece à ordem que ouviu no turno anterior; Pavio
  encolhe sozinho, e a luta é aguentar.
- **Alva**, no fim: a cada máscara perdida, o comando Golpe perde força e surge um novo, **Contar**. A luta por turnos vira conversa.

## O que já está no jogo

Telhinho, Cobalto e Vitral (nível 5) contra três Desfeitos soltos na vila: **Emaranho** (Lã), **Toco** (Madeira) e o chefe **Chaleirão** (Ferro).
Os números moram em `src/regras.js`.

- Golpes novos nos níveis 6 e 8; cabem quatro, e o jogador escolhe qual esquecer.
- A Segunda Queima abre no **nível 7**: com o Calor cheio, o Feito evolui por 3 turnos, sem gastar a vez. (O Laço, acima, fica para depois.)
- Consertar pede as três pistas, que saem com a vida do Desfeito em 80%, 60% e 42%. Errar cura 15% dele e o enfurece. Consertado, ele mora na
  vila e dá um pouco mais de experiência; ainda não entra no time.
- A emenda de ouro dá +5% de força. As habilidades ligadas a como ele rachou, os esmaltes e os mestres ainda não existem.
- Balanço (`tools/simula.mjs`): quem escolhe bem vence sempre; quem aperta ao acaso perde do Chaleirão mais da metade das vezes; quem só repete
  o golpe simples não passa do Toco.

## Em aberto

Os números (só jogando) · quantos Feitos dá para ter ao todo · se há luta de duplas.
