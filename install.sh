#!/usr/bin/env sh
# ReelForge — instalador da skill para Claude Code (macOS / Linux / Git Bash)
#   curl -fsSL https://raw.githubusercontent.com/wezzesmeireles/reelforge/main/install.sh | sh
set -eu
REPO="wezzesmeireles/reelforge"
DEST="$HOME/.claude/skills/reelforge"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

printf '\n  \033[30;43m ReelForge \033[0m  \033[33minstalando a skill no Claude Code...\033[0m\n\n'
curl -fsSL "https://github.com/$REPO/archive/refs/heads/main.tar.gz" | tar -xz -C "$TMP"
SRC="$(find "$TMP" -mindepth 1 -maxdepth 1 -type d | head -n 1)"

if [ -d "$DEST" ]; then
  BAK="$DEST.bak-$(date +%Y%m%d%H%M%S)"
  mv "$DEST" "$BAK"
  printf '  \033[90m- versão anterior guardada em %s\033[0m\n' "$BAK"
fi
mkdir -p "$(dirname "$DEST")"
cp -R "$SRC/skills/reelforge" "$DEST"

printf '  \033[32mOK\033[0m  skill instalada em %s\n\n' "$DEST"
printf '  Abra o Claude Code e peça:  \033[36m"cria um reels animado sobre <seu tema>"\033[0m\n\n'
