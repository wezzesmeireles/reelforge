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
  # backup FORA da pasta de skills (senão o Claude carrega o backup como skill duplicada)
  mkdir -p "$HOME/.claude/reelforge-backups"
  BAK="$HOME/.claude/reelforge-backups/reelforge.bak-$(date +%Y%m%d%H%M%S)"
  mv "$DEST" "$BAK"
  printf '  \033[90m- versão anterior guardada em %s\033[0m\n' "$BAK"
fi
SKILLS="$(dirname "$DEST")"
mkdir -p "$SKILLS"
cp -R "$SRC/skills/reelforge" "$DEST"
# skill do comando /reelforge-atualizar
rm -rf "$SKILLS/reelforge-atualizar"
cp -R "$SRC/skills/reelforge-atualizar" "$SKILLS/reelforge-atualizar"
# mantém só o backup mais recente
rm -rf "$SKILLS"/reelforge.bak-* 2>/dev/null || true
ls -1d "$HOME/.claude/reelforge-backups"/reelforge.bak-* 2>/dev/null | sort -r | tail -n +2 | while read -r old; do rm -rf "$old"; done

printf '  \033[32mOK\033[0m  ReelForge %s instalada em %s\n' "$(tr -d '[:space:]' < "$DEST/VERSION")" "$DEST"
printf '      \033[90mpara atualizar depois: /reelforge-atualizar no Claude Code\033[0m\n\n'
printf '  Abra o Claude Code e peça:  \033[36m"cria um reels animado sobre <seu tema>"\033[0m\n\n'
