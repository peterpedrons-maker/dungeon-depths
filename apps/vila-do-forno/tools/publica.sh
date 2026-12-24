#!/usr/bin/env bash
# Publica a Vila do Forno no site (GitHub Pages), sem tocar em mais nada: leva SÓ esta pasta, como está no último commit, para a branch principal.
# Pedido do Pedro: a cada versão testada, atualizar também o link público, sem atrapalhar o «Sentença».
# Uso: bash tools/publica.sh ensaio   → monta numa cópia limpa, como o site faz, e não envia nada
#      bash tools/publica.sh          → o ensaio e, se passar, o envio
set -euo pipefail
P=claude/criar-algo-9inrfg; A=apps/vila-do-forno; R=$(git rev-parse --show-toplevel); cd "$R"
[ -z "$(git status --porcelain -- $A)" ] || { echo "há mudanças sem commit em $A"; exit 1; }
DE=$(git rev-parse HEAD); W=$(mktemp -d); trap 'git worktree remove --force "$W/w" 2>/dev/null || true; rm -rf "$W"' EXIT
git fetch -q origin "$P"
# o outro chat guarda na mesma branch trabalho marcado [skip ci] para NÃO ir ao site; o nosso envio publicaria junto. Se ele mexe em algo fora dos
# rascunhos, monta o «Sentença» como está no site e como ficaria: só segue se os dois saírem IDÊNTICOS (documento e planta não entram no jogo)
T=$(git rev-parse FETCH_HEAD); U=$(git log "$T" -1 --format=%H --fixed-strings --invert-grep --grep='[skip ci]')
X=$(git diff --name-only "$U" "$T" | grep -v -e '^apps/sentenca/rascunho/' -e "^$A/" || true)
trap 'for k in w U T; do git -C "$R" worktree remove --force "$W/$k" 2>/dev/null || true; done; rm -rf "$W"' EXIT
if [ -n "$X" ]; then
  echo "o outro chat tem trabalho não publicado; comparando o Sentença:"; echo "$X" | sed 's/^/  /' | head
  if echo "$X" | grep -qv '^apps/sentenca/'; then echo "mexe fora do Sentença: parei"; exit 1; fi
  for k in U T; do git worktree add -q --detach "$W/$k" "${!k}"; done; ps=()
  for k in U T; do (cd "$W/$k/apps/sentenca" && npx -y -p node@20 -c 'npm ci --no-audit --no-fund && npm run build' >"$W/$k.log" 2>&1 && cd dist && find . -type f -exec sha256sum {} + | sort -k2 >"$W/$k.sha") & ps+=($!); done
  for q in "${ps[@]}"; do wait "$q" || { echo "o Sentença não montou: parei"; exit 1; }; done
  [ -s "$W/U.sha" ] && cmp -s "$W/U.sha" "$W/T.sha" || { echo "esse trabalho muda o Sentença: parei, para não levar junto"; exit 1; }
  echo "o Sentença sai idêntico ($(wc -l <"$W/U.sha") arquivos): pode seguir"
fi
git worktree add -q --detach "$W/w" "$T"; cd "$W/w"
git rm -rq --ignore-unmatch "$A"; git checkout "$DE" -- "$A"
git diff --cached --quiet && { echo "o site já está com esta versão"; exit 0; }
[ -z "$(git diff --cached --name-only | grep -v "^$A/" || true)" ] || { echo "mudou coisa fora de $A: parei"; exit 1; }
git diff --cached --stat | tail -1
# o site monta todos os jogos juntos: se este falhasse, o «Sentença» também não atualizaria
(cd "$A" && npx -y -p node@20 -c 'npm ci --no-audit --no-fund && npm run build') >"$W/log" 2>&1 || { tail -20 "$W/log"; echo "a montagem falhou: nada foi enviado"; exit 1; }
[ -s "$A/dist/index.html" ] && echo "ensaio: montou certo"
[ "${1:-}" = ensaio ] && exit 0
git commit -qm "Vila do Forno: atualiza o jogo no site (${DE:0:8})" ${ATRIB:+-m "$ATRIB"}
git push origin "HEAD:refs/heads/$P" 2>&1 | tail -1
echo "https://peterpedrons-maker.github.io/dungeon-depths/vila-do-forno/ (leva um minuto ou dois)"
