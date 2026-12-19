#!/usr/bin/env sh
# ReelForge — atualizador da skill para Claude Code (macOS / Linux / Git Bash)
#   curl -fsSL https://raw.githubusercontent.com/wezzesmeireles/reelforge/main/update.sh | sh
# Compara a versão instalada com a última release do GitHub e só atualiza se houver novidade.
# Para forçar: REELFORGE_FORCE=1 antes do comando.
set -eu
REPO="wezzesmeireles/reelforge"
DEST="$HOME/.claude/skills/reelforge"
LOCAL="0.0.0"
[ -f "$DEST/VERSION" ] && LOCAL="$(tr -d '[:space:]' < "$DEST/VERSION")"

printf '\n  \033[30;43m ReelForge \033[0m  \033[33mprocurando atualização...\033[0m\n'
JSON="$(curl -fsSL -H 'User-Agent: reelforge-updater' "https://api.github.com/repos/$REPO/releases/latest")"
TAG="$(printf '%s' "$JSON" | grep -m1 '"tag_name"' | sed -E 's/.*"tag_name": *"([^"]+)".*/\1/')"
LATEST="${TAG#v}"
printf '  \033[90m- instalada: %s\033[0m\n  \033[90m- mais nova: %s\033[0m\n' "$LOCAL" "$LATEST"

newer() { [ "$1" != "$2" ] && [ "$(printf '%s\n%s\n' "$1" "$2" | sort -V | tail -n1)" = "$2" ]; }
if [ -z "${REELFORGE_FORCE:-}" ] && ! newer "$LOCAL" "$LATEST"; then
  printf '\n  \033[32mOK\033[0m  a ReelForge já está na versão mais nova (%s).\n\n' "$LOCAL"
  exit 0
fi
printf '\n  \033[36mNovidades da %s:\033[0m\n' "$TAG"
printf '%s' "$JSON" | grep -m1 '"body"' | sed -E 's/.*"body": *"(.*)".*/\1/' | sed 's/\\r//g; s/\\n/\n/g' | grep -E '^\s*-' | head -n 8 | sed 's/^/   /' || true
printf '\n'
curl -fsSL "https://raw.githubusercontent.com/$REPO/main/install.sh" | sh
printf '  \033[32mAtualizada: %s → %s.\033[0m Abra uma sessão nova do Claude Code para carregar a versão nova.\n\n' "$LOCAL" "$LATEST"
