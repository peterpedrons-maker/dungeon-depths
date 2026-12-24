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
# o outro chat guarda rascunhos do «Sentença» nessa branch, marcados [skip ci] para NÃO irem ao site; o nosso envio publicaria junto. Se mexerem no jogo, para
U=$(git log FETCH_HEAD -1 --format=%H --fixed-strings --invert-grep --grep='[skip ci]')
X=$(git diff --name-only "$U" FETCH_HEAD | grep -v -e '^apps/sentenca/rascunho/' -e "^$A/" || true)
[ -z "$X" ] || { echo "há rascunho do Sentença ainda não publicado: parei, para não levar junto"; echo "$X" | head; exit 1; }
 git worktree add -q --detach "$W/w" FETCH_HEAD; cd "$W/w"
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
