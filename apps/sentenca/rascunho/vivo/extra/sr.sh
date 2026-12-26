#!/bin/bash
# CÓPIA DE SEGURANÇA do trabalho em andamento: copia para rascunho/vivo/ tudo o que mudou e ainda não foi publicado e envia ao GitHub, sem publicar o jogo
# ([skip ci]). Uso: tools/salva_rascunho.sh           uma vez
#                   tools/salva_rascunho.sh --sempre  a cada 30 minutos (INTERVALO, em segundos; cada envio conta como uma montagem da demo na Vercel,
#                                                     que aceita 100 por dia no plano grátis: 5 minutos estourava o limite) (PASTA_EXTRA = uma pasta de fora cujos scripts e textos também vão)
# Para voltar: os arquivos estão em rascunho/vivo/arquivos/ com o caminho de sempre; BASE.txt diz sobre qual commit e o que foi apagado.
# Quem publica segura a trava antes: flock /tmp/rascunho.lock <comando>, para o último commit do envio ser o do jogo.
set -u
RAIZ=$(git -C "$(dirname "$0")" rev-parse --show-toplevel); cd "$RAIZ" || exit 1
uma() (
  exec 9>/tmp/rascunho.lock; flock 9
  D=apps/sentenca/rascunho/vivo; N=$(mktemp -d)
  mkdir -p "$N/arquivos"
  git ls-files -z -m -o --exclude-standard -- . ':!apps/sentenca/rascunho' | while IFS= read -r -d '' f; do
    if [ -f "$f" ]; then
      if [ "$(stat -c %s "$f")" -lt 20000000 ]; then mkdir -p "$N/arquivos/$(dirname "$f")"; cp "$f" "$N/arquivos/$f"; else echo "grande demais: $f" >> "$N/fora.txt"; fi
    else echo "apagado: $f" >> "$N/fora.txt"; fi
  done
  git diff --cached --name-only | grep -v '/rascunho/' | while read -r f; do [ -f "$f" ] && mkdir -p "$N/arquivos/$(dirname "$f")" && cp "$f" "$N/arquivos/$f"; done
  if [ -n "${PASTA_EXTRA:-}" ]; then
    (cd "$PASTA_EXTRA" && find . -type f \( -name '*.mjs' -o -name '*.py' -o -name '*.sh' -o -name '*.md' -o -name '*.ts' -o -name '*.glb' \) -size -2000k -not -path '*/node_modules/*' -not -path './recuperado/*' -not -path '*/apps/sentenca/*' -not -path './wt*/*' -not -path './estrela/q/*' -not -path '*/venv/*' -not -path '*/dist/*' -not -path './pub/*' -not -path '*/site-packages/*' -not -path '*/.vitecache/*' -not -path '*/src/scene/*' -not -path '*/src/ui/*' -not -path '*/src/story/*' -not -path '*/src/book/*' -not -path '*/models/*' -not -path './b[0-9][0-9]*/*' -not -path './velha/*' -not -path './pubdist/*' -print0 | while IFS= read -r -d '' f; do mkdir -p "$N/extra/$(dirname "$f")"; cp "$f" "$N/extra/$f"; done)
  fi
  git log -1 --format='base: %h, sem contar rascunho/' -- . ':!apps/sentenca/rascunho' > "$N/BASE.txt"; [ -f "$N/fora.txt" ] && cat "$N/fora.txt" >> "$N/BASE.txt" && rm "$N/fora.txt"
  # nada de dado pessoal nem de chave secreta: o repositório é público
  local ruim; ruim=$(grep -rlIE '[A-Za-z0-9._%+-]+@[g]mail\.com|sb_[s]ecret_|service_[r]ole.{0,9}eyJ|BEGIN [A-Z ]*PRIVATE KEY|gh[pousr]_[A-Za-z0-9]{30}' "$N")
  if [ -n "$ruim" ]; then echo "$(date -u +%H:%M) PAROU: dado pessoal ou chave em: ${ruim//$N/}"; rm -rf "$N"; exit 1; fi
  rm -rf "$D"; mkdir -p "$(dirname "$D")"; mv "$N" "$D"; chmod 755 "$D"
  git add -A apps/sentenca/rascunho
  if ! git diff --cached --quiet -- apps/sentenca/rascunho; then
    git commit -q --only -m "Rascunho: cópia automática do trabalho em andamento [skip ci]

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UAtqhwPNkqQkST7VsZfnuj" -- apps/sentenca/rascunho || { echo "$(date -u +%H:%M) commit falhou"; exit 1; }
  fi
  if [ -n "$(git log --format=%h '@{u}..HEAD' 2>/dev/null)" ]; then
    # (só envia se tudo o que falta enviar for rascunho: um commit do jogo é enviado por quem publica)
    if git log --format=%s '@{u}..HEAD' | grep -qv '^Rascunho'; then echo "$(date -u +%H:%M) espera: há commit do jogo por enviar"; exit 0; fi
    # outra sessão pode ter enviado algo para o mesmo ramo (24/12: a Vila do Forno parou a cópia por uma hora e meia): junta, sem forçar, e envia
    for i in 2 4 8 16; do
      git push -q origin HEAD:claude/criar-algo-9inrfg 2>/dev/null && break
      if git fetch -q origin claude/criar-algo-9inrfg && ! git merge-base --is-ancestor FETCH_HEAD HEAD; then
        git merge -q --no-edit -m "Rascunho: junta o que outra sessão enviou [skip ci]" FETCH_HEAD || { git merge --abort 2>/dev/null; echo "$(date -u +%H:%M) NÃO ENVIADO: o que veio de fora não se junta sozinho"; break; }
      fi
      sleep $i
    done
  fi
  [ -z "$(git log --format=%h '@{u}..HEAD')" ] && echo "$(date -u +%H:%M) salvo $(git rev-parse --short HEAD) ($(find $D -type f | wc -l) arquivos, $(du -sh $D | cut -f1))" || echo "$(date -u +%H:%M) NÃO ENVIADO"
)
if [ "${1:-}" = --sempre ]; then while true; do uma; sleep "${INTERVALO:-1800}"; done; else uma; fi
