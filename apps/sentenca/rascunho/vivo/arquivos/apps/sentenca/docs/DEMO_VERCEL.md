# A demo de «Sentença» no Vercel (passo a passo)

A demo é o **capítulo 1** do jogo (a versão dura, a de hoje), feita do mesmo projeto, num endereço neutro (por exemplo
`sentenca-demo.vercel.app`), para mostrar em grupos de Discord. O jogo completo continua no github.io como sempre. O que a demo tem e não
tem: `DESIGN.md` §224.

## O que já está pronto no repositório

- `apps/sentenca/vercel.json`: diz ao Vercel como montar a demo (instala com `npm ci`, monta com `npm run build:demo`, publica a pasta
  `dist-demo`).
- `npm run build:demo` (dentro de `apps/sentenca/`): monta a demo no seu computador, se quiser conferir antes (`npx vite preview --mode demo`
  abre ela em `http://localhost:4173/`).

## 1. Criar a conta no Vercel (uma vez só)

1. Abra <https://vercel.com/signup>.
2. Escolha **Hobby** (o plano grátis, para uso pessoal) e escreva um nome.
3. Clique em **Continue with GitHub** e entre com a sua conta do GitHub (a mesma do repositório `dungeon-depths`).
4. O GitHub pergunta se o Vercel pode ver os seus repositórios: pode escolher **Only select repositories** e marcar só o `dungeon-depths`.

## 2. Importar o repositório

1. No painel do Vercel, clique em **Add New… → Project**.
2. Na lista **Import Git Repository**, ache `dungeon-depths` e clique em **Import**.
   (Se ele não aparecer, clique em **Adjust GitHub App Permissions** e libere o repositório.)
3. Na tela **Configure Project**:
   - **Project Name:** é o nome que vira o link. Escreva, por exemplo, `sentenca-demo` (o link fica `sentenca-demo.vercel.app`).
   - **Root Directory:** clique em **Edit** e escolha a pasta **`apps/sentenca`**. **Este é o passo importante.**
   - **Framework Preset:** deve aparecer **Vite** sozinho. Os comandos de build já vêm do `vercel.json`: não precisa mexer em
     **Build and Output Settings** (se mostrar algo diferente, o `vercel.json` vale por cima).
   - **Environment Variables:** nenhuma.
4. Clique em **Deploy**. **Este primeiro deploy vai FALHAR, e é normal:** o Vercel monta a branch principal do GitHub (`main`), e o jogo
   mora na branch de trabalho `claude/criar-algo-9inrfg` (a `main` ainda só tem os jogos antigos).
5. **O passo que conserta:** no projeto, abra **Settings → Environments → Production → Branch Tracking** (em versões antigas do painel:
   **Settings → Git → Production Branch**), troque `main` por **`claude/criar-algo-9inrfg`** e salve.
6. Vá em **Deployments → Create Deployment** (ou faça **Redeploy**) escolhendo a branch `claude/criar-algo-9inrfg`. Agora leva um ou dois
   minutos e aparece a tela de parabéns com a miniatura do jogo.

## 3. O que aparece

- O link fica em **Domains** no painel do projeto, algo como `https://sentenca-demo.vercel.app`. É esse que você manda no Discord.
- Abrindo o link: o carregamento, a escolha do idioma (na 1ª vez), a abertura da editora, a tela inicial e o Poço, como no jogo de sempre.
  No fim do Tribunal aparece **«Obrigado por jogar a demo de SENTENÇA»**, com as gemas, os créditos e o voltar à tela inicial.
- Na demo, nenhuma chave de teste do endereço abre os outros capítulos (`?cap3=1`, `?ir=...`, `?admin=1` etc. não fazem nada), e o salvamento fica separado do jogo completo.
- **Desde 16/12 (Pedro: «não está mostrando as pessoas que jogaram pela demonstração») a demo CONTA**, só no endereço `*.vercel.app`: os
  jogadores e os relatórios de erro aparecem no `?admin=1` do jogo completo com **«DEMO ·»** na frente do aparelho/navegador, e no
  GoatCounter os caminhos começam com **`/demo`**. Para o Pedro não contar a si mesmo na demo: abrir uma vez com `?stats=0`.
- O cartão do link no Discord mostra o título, a frase e a imagem do dado no poço (a mesma do jogo completo), com o endereço da demo.
- O site continua fora dos buscadores (o `noindex` do jogo), como o github.io.

## 4. Trocar o nome do link

O endereço `*.vercel.app` vem do nome do projeto. Para trocar depois:

1. No projeto, abra **Settings → Domains**.
2. Clique em **Add Domain** (ou em **Edit** no domínio que já está lá) e escreva o novo, por exemplo `sentenca-demo.vercel.app`.
   Se o nome já for de outra pessoa, o Vercel avisa: tente outro (`sentenca-jogo-demo.vercel.app`, `sentenca-cap1.vercel.app`...).
3. Se quiser, remova o domínio antigo na mesma tela.
4. Depois de trocar, vá em **Deployments**, nos três pontinhos do mais novo, e clique em **Redeploy**: assim o cartão do link no Discord
   passa a mostrar o endereço novo.

(Também dá para renomear o projeto em **Settings → General → Project Name**, mas isso não muda o domínio que já existe: o que vale é a
lista em **Domains**.)

## 5. Atualizar a demo

**O limite (22/12):** o plano grátis aceita 100 montagens por dia, e TODO envio à branch conta, mesmo com `[skip ci]` (isso só vale para o GitHub) e mesmo cancelado. Por isso a
cópia automática (`tools/salva_rascunho.sh`) envia a cada 30 minutos, não a cada 5. Quem publica roda antes `npm run build:demo` no conjunto exato de arquivos.

**E-mail de erro de OUTRA branch (22/12):** «The specified Root Directory "apps/sentenca" does not exist», numa branch como `claude/arena-guerreiro`, não é
defeito da «Sentença»: o Vercel tenta montar a demo em toda branch do repositório, e nas de outros jogos esta pasta não existe. A demo no ar não muda. Para
parar: **Settings → Environments → Preview → Branch Tracking**, desligar (antes, conferir que em **Production** está `claude/criar-algo-9inrfg`).

Não precisa fazer nada: **a cada push na branch `claude/criar-algo-9inrfg`**, o Vercel monta a demo de novo sozinho (com o capítulo 1 como estiver no
código). Se quiser que ele só monte quando o jogo mudar, em **Settings → Git** ligue a opção de pular quando nada mudou na pasta
(«Ignored Build Step»: escolha **Only build if there are changes in a folder** com `apps/sentenca`).

Para tirar a demo do ar: **Settings → General → Delete Project** (no fim da página). O jogo do github.io não é afetado.
