---
name: reelforge-atualizar
description: Atualiza a skill ReelForge (vídeos verticais animados) para a última versão publicada no GitHub e mostra o que mudou. Use quando o usuário digitar /reelforge-atualizar, pedir para "atualizar a ReelForge", "atualizar a skill de vídeos/reels", perguntar se há versão nova da ReelForge ou qual versão está instalada.
---

# Atualizar a ReelForge

A versão instalada fica em `~/.claude/skills/reelforge/VERSION`. A mais nova é a última release de `github.com/wezzesmeireles/reelforge`.

1. **Descubra como ela foi instalada.**
   - Pelo plugin: existe uma pasta `reelforge` em `~/.claude/plugins/`. Nesse caso:
     - rode `claude plugin marketplace update reelforge` e depois `claude plugin update reelforge@reelforge`;
     - se o CLI `claude` não estiver disponível no terminal, peça ao usuário para digitar `/plugin marketplace update reelforge` no Claude Code.
   - Caso contrário, a instalação foi pelo instalador ou manual: siga o passo 2.
2. **Rode o atualizador do sistema:**
   - Windows (PowerShell): `irm https://raw.githubusercontent.com/wezzesmeireles/reelforge/main/update.ps1 | iex`
   - macOS / Linux / Git Bash: `curl -fsSL https://raw.githubusercontent.com/wezzesmeireles/reelforge/main/update.sh | sh`

   Ele compara as versões e só baixa se houver novidade. Se o usuário pedir para reinstalar mesmo assim, use `REELFORGE_FORCE=1` (no PowerShell: `$env:REELFORGE_FORCE = "1"` antes do comando).
3. **Responda em uma ou duas linhas:**
   - versão antiga → nova, ou "já está na mais nova";
   - as novidades que o atualizador listou.

   A versão nova é carregada na **próxima sessão** do Claude Code. Avise isso.

O atualizador guarda a versão anterior em `~/.claude/reelforge-backups/reelforge.bak-<data>` (fora da pasta de skills) e mantém só o backup mais recente. Se o usuário tinha editado arquivos da skill, diga onde está esse backup.
