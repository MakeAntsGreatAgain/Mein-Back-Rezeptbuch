# Release-Check fuer das Rezeptbuch.
# Vergleicht jede lokale App-Datei byte-genau mit dem GitHub-Repo
# (MakeAntsGreatAgain/Mein-Back-Rezeptbuch) und prueft, ob die Live-Seite
# (GitHub Pages) antwortet. Nutzung: powershell -File tools\release-check.ps1
param([string]$Repo = 'MakeAntsGreatAgain/Mein-Back-Rezeptbuch')

$Root = Split-Path -Parent $PSScriptRoot
$Live = 'https://makeantsgreatagain.github.io/Mein-Back-Rezeptbuch/'
$fail = 0

function Check([string]$name, [bool]$ok) {
  if ($ok) { Write-Host "  OK    $name" }
  else { Write-Host "  FEHLER $name" -ForegroundColor Red; $script:fail++ }
}

# Alle App-Dateien (ohne tools/ und ohne Doku ausser README)
$files = @(
  'index.html', 'app.js', 'style.css', 'service-worker.js',
  'manifest.webmanifest', 'README.md',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/rezeptbuch.ico')

$sha = [System.Security.Cryptography.SHA256]::Create()
foreach ($f in $files) {
  $localPath = Join-Path $Root ($f -replace '/', '\')
  if (-not (Test-Path -LiteralPath $localPath)) { Check "$f lokal vorhanden" $false; continue }
  $localBytes = [System.IO.File]::ReadAllBytes($localPath)
  $api = "https://api.github.com/repos/$Repo/contents/$([uri]::EscapeDataString($f))?ref=main"
  try {
    $r = Invoke-RestMethod -UseBasicParsing -Uri $api -Headers @{ 'User-Agent' = 'rezeptbuch-release-check' }
    $remoteBytes = [System.Convert]::FromBase64String(($r.content -replace "`n", ''))
    if ($f -match '\.(html|js|css|md|webmanifest)$') {
      # Textdateien: Zeilenenden (CRLF/LF) ignorieren, Inhalt muss gleich sein
      $a = [System.Text.Encoding]::UTF8.GetString($remoteBytes).Replace("`r`n", "`n")
      $b = [System.Text.Encoding]::UTF8.GetString($localBytes).Replace("`r`n", "`n")
      $same = ($a -ceq $b)
    } else {
      $same = ($remoteBytes.Length -eq $localBytes.Length) -and
              (@(Compare-Object -ReferenceObject $remoteBytes -DifferenceObject $localBytes -SyncWindow 0).Count -eq 0)
    }
    Check "$f identisch mit GitHub" $same
  } catch {
    Check "$f von GitHub abrufbar" $false
  }
}

try {
  $live = Invoke-WebRequest -UseBasicParsing -Uri $Live
  Check 'Live-Seite (GitHub Pages) antwortet (200)' ($live.StatusCode -eq 200)
} catch {
  Check 'Live-Seite (GitHub Pages) antwortet (200)' $false
}

if ($fail -eq 0) {
  Write-Host 'Release-Check: alles gleich und live.' -ForegroundColor Green
  exit 0
} else {
  Write-Host "Release-Check: $fail Abweichung/Fehler - vor dem Veroeffentlichen loesen." -ForegroundColor Red
  exit 1
}