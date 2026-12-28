# O trailer da Steam (28/12)

**A ideia (aprovada pelo Pedro em 28/12): o trailer ensina a ler.** Começa com «Você não sabe ler isto. Ainda.» e acaba com o dado perguntando, só em
símbolos e sem tradução, «VOCÊ LER ?» (uma fala do próprio jogo): quem assistiu lê sozinho. ~75 s, 1920 × 1080, 60 quadros por segundo, uma versão
por idioma (pt, en, es). Tem de funcionar **mudo** (os textos são curtos e a imagem conta tudo).

**Regras.** Só o jogo de verdade, pelos olhos do jogador (a mão com o dado, o olhar com mola, o andar do analógico; nada de câmera em trilho nem
cena inventada: `docs/TRAILER_ROTEIRO.md`, as versões 1 a 4). **Fica de fora:** o Juiz e todo o capítulo 7, os finais, a 6ª face (Atravessar), que
a Casa é um dado, os Escrivães de antes, a marca que falta, as 21 gemas, e qualquer solução de puzzle inteira.

| # | tempo | plano (`tools/trailer/steam/`) | o que se vê |
|---|---|---|---|
| 1 | 0,0–5,6 | `abre_frase` | A Ponte de Frases: o dado voa, o fogo corre pela escrita, a laje sobe do fosso |
| — | 5,6–9,0 | cartão | «Você não sabe ler isto.» … «Ainda.» |
| 2 | 9,0–12,4 | `aprende_fogo` | O Vestíbulo: a frase na parede, o braseiro frio, o dado, a chama |
| 3 | 12,4–14,9 | `caderno_brasa` | o caderno: o símbolo do braseiro, a anotação escrita à mão |
| 4 | 14,9–17,4 | `dado_voce` | o dado no centro olha para quem assiste e diz VOCÊ |
| 5 | 17,4–23,8 | `caderno_voce`, `caderno_ler`, `caderno_perg` | as três palavras do fim, anotadas |
| — | 23,8–25,5 | cartão | «Um dado. Seis faces.» |
| 6 | 25,5–45,5 | `face_fogo`, `face_peso`, `face_eco`, `face_troca`, `face_deslizar` | ~4 s cada, cortes no compasso; a 6ª não aparece |
| 7 | 45,5–62,0 | `mundo_*` | os lugares mais bonitos de cada cor (verde-cristal, roxo, cinza), a cidade dos ecos, o eco que responde ao giz, o Escrivão de longe |
| 8 | 62,0–69,0 | `fim_dado` | o dado pergunta «VOCÊ LER ?», sem tradução |
| — | 69,0–75,0 | logo | SENTENÇA e o convite para a lista de desejos |

**Como se grava.** Servidor sem recarga (`npx vite --config vite.nohmr.config.ts --port 5321 --strictPort --host 127.0.0.1`), depois
`TRAILER_OUT=<pasta>/ node tools/trailer/steam/grava.mjs <plano>… [prova=8]`. Os planos são medidos em segundos: o rascunho sai com os valores de
sempre (`FPS=20 TW=960 TH=540`) e a gravação final com `FPS=60 TW=1920 TH=1080`; `TLANG=pt|en|es` muda o idioma do caderno.
