# ReelForge - instalador da skill para Claude Code (Windows / PowerShell)
#   irm https://raw.githubusercontent.com/wezzesmeireles/reelforge/main/install.ps1 | iex
$ErrorActionPreference = "Stop"
$repo   = "wezzesmeireles/reelforge"
$dest   = Join-Path $HOME ".claude\skills\reelforge"
$tmp    = Join-Path ([IO.Path]::GetTempPath()) ("reelforge-" + [guid]::NewGuid())
$zip    = "$tmp.zip"

Write-Host ""
Write-Host "  ReelForge  " -BackgroundColor DarkYellow -ForegroundColor Black -NoNewline
Write-Host "  instalando a skill no Claude Code..." -ForegroundColor Yellow
Write-Host ""

[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Invoke-WebRequest -UseBasicParsing "https://github.com/$repo/archive/refs/heads/main.zip" -OutFile $zip
Expand-Archive -Path $zip -DestinationPath $tmp -Force
$src = Get-ChildItem $tmp -Directory | Select-Object -First 1

$skills = Split-Path $dest
if (Test-Path $dest) {
  # backup FORA da pasta de skills (senao o Claude carrega o backup como skill duplicada)
  $bakDir = Join-Path $HOME ".claude\reelforge-backups"
  New-Item -ItemType Directory -Force $bakDir | Out-Null
  $backup = Join-Path $bakDir ("reelforge.bak-" + (Get-Date -Format "yyyyMMddHHmmss"))
  Move-Item $dest $backup
  Write-Host "  - versao anterior guardada em $backup" -ForegroundColor DarkGray
}
New-Item -ItemType Directory -Force $skills | Out-Null
Copy-Item -Recurse (Join-Path $src.FullName "skills\reelforge") $dest
# skill do comando /reelforge-atualizar
$upd = Join-Path $skills "reelforge-atualizar"
if (Test-Path $upd) { Remove-Item -Recurse -Force $upd }
Copy-Item -Recurse (Join-Path $src.FullName "skills\reelforge-atualizar") $upd
# mantem so o backup mais recente
Get-ChildItem $skills -Directory -Filter "reelforge.bak-*" | Remove-Item -Recurse -Force
$bakDir = Join-Path $HOME ".claude\reelforge-backups"
if (Test-Path $bakDir) { Get-ChildItem $bakDir -Directory -Filter "reelforge.bak-*" | Sort-Object Name -Descending | Select-Object -Skip 1 | Remove-Item -Recurse -Force }
Remove-Item -Recurse -Force $tmp, $zip

$ver = (Get-Content (Join-Path $dest "VERSION") -Raw).Trim()
Write-Host "  OK  ReelForge $ver instalada em $dest" -ForegroundColor Green
Write-Host "      para atualizar depois: /reelforge-atualizar no Claude Code" -ForegroundColor DarkGray
Write-Host ""
Write-Host "  Abra o Claude Code e peca:  " -NoNewline
Write-Host '"cria um reels animado sobre <seu tema>"' -ForegroundColor Cyan
Write-Host ""
