# ReelForge - atualizador da skill para Claude Code (Windows / PowerShell)
#   irm https://raw.githubusercontent.com/wezzesmeireles/reelforge/main/update.ps1 | iex
# Compara a versao instalada com a ultima release do GitHub e so atualiza se houver novidade.
# Para forcar: $env:REELFORGE_FORCE = "1" antes do comando.
$ErrorActionPreference = "Stop"
$repo  = "wezzesmeireles/reelforge"
$dest  = Join-Path $HOME ".claude\skills\reelforge"
$local = "0.0.0"
if (Test-Path (Join-Path $dest "VERSION")) { $local = (Get-Content (Join-Path $dest "VERSION") -Raw).Trim() }

Write-Host ""
Write-Host "  ReelForge  " -BackgroundColor DarkYellow -ForegroundColor Black -NoNewline
Write-Host "  procurando atualizacao..." -ForegroundColor Yellow

[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$rel = Invoke-RestMethod "https://api.github.com/repos/$repo/releases/latest" -Headers @{ "User-Agent" = "reelforge-updater" }
$latest = $rel.tag_name.TrimStart("v")

Write-Host "  - instalada: $local" -ForegroundColor DarkGray
Write-Host "  - mais nova: $latest" -ForegroundColor DarkGray

if (-not $env:REELFORGE_FORCE -and ([version]$local -ge [version]$latest)) {
  Write-Host ""
  Write-Host "  OK  a ReelForge ja esta na versao mais nova ($local)." -ForegroundColor Green
  Write-Host ""
} else {
  Write-Host ""
  Write-Host "  Novidades da $($rel.tag_name):" -ForegroundColor Cyan
  ($rel.body -split "`n") | Where-Object { $_ -match "^\s*-" } | Select-Object -First 8 | ForEach-Object { Write-Host "   $($_.Trim())" }
  Write-Host ""
  Invoke-Expression (Invoke-RestMethod "https://raw.githubusercontent.com/$repo/main/install.ps1")
  Write-Host "  Atualizada: $local -> $latest. Abra uma sessao nova do Claude Code para carregar a versao nova." -ForegroundColor Green
  Write-Host ""
}
