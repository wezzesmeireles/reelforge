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

if (Test-Path $dest) {
  $backup = "$dest.bak-" + (Get-Date -Format "yyyyMMddHHmmss")
  Move-Item $dest $backup
  Write-Host "  - versao anterior guardada em $backup" -ForegroundColor DarkGray
}
New-Item -ItemType Directory -Force (Split-Path $dest) | Out-Null
Copy-Item -Recurse (Join-Path $src.FullName "skills\reelforge") $dest
Remove-Item -Recurse -Force $tmp, $zip

Write-Host "  OK  skill instalada em $dest" -ForegroundColor Green
Write-Host ""
Write-Host "  Abra o Claude Code e peca:  " -NoNewline
Write-Host '"cria um reels animado sobre <seu tema>"' -ForegroundColor Cyan
Write-Host ""
