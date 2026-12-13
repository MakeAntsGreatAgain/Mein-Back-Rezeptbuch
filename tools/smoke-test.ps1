# Regressionstest fuer das Rezeptbuch.
# Startet einen lokalen Test-Server und prueft alle App-Dateien auf
# Erreichbarkeit, Typ und inhaltliche Marker (Schreibfehler-Fix, SW-Version,
# Manifest, Icons). Nutzung:  powershell -File tools\smoke-test.ps1 [-Port 8161]
param([int]$Port = 8161, [switch]$ServeOnly)

$Root = Split-Path -Parent $PSScriptRoot

# --- Modus fuer den Kind-Prozess: nur Server laufen lassen ---
if ($ServeOnly) {
  $listener = [System.Net.HttpListener]::new()
  $listener.Prefixes.Add("http://localhost:$Port/")
  $listener.Start()
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $rel = $ctx.Request.Url.AbsolutePath.TrimStart('/')
    if ($rel -eq '') { $rel = 'index.html' }
    $path = Join-Path $Root $rel
    if (Test-Path -LiteralPath $path -PathType Leaf) {
      $bytes = [System.IO.File]::ReadAllBytes($path)
      $ext = [System.IO.Path]::GetExtension($path)
      $ct = switch ($ext) {
        '.js'   { 'text/javascript; charset=utf-8' }
        '.css'  { 'text/css; charset=utf-8' }
        '.html' { 'text/html; charset=utf-8' }
        '.png'  { 'image/png' }
        '.ico'  { 'image/x-icon' }
        '.webmanifest' { 'application/manifest+json' }
        default { 'application/octet-stream' }
      }
      $ctx.Response.ContentType = $ct
      $ctx.Response.ContentLength64 = $bytes.Length
      $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
      $ctx.Response.StatusCode = 404
    }
    $ctx.Response.OutputStream.Close()
  }
  return
}

# --- Hauptlauf: Server starten, pruefen, Kind beenden ---
$fail = 0
function Check([string]$name, [bool]$ok) {
  if ($ok) { Write-Host "  OK    $name" }
  else { Write-Host "  FEHLER $name" -ForegroundColor Red; $script:fail++ }
}

Write-Host "Test-Server auf Port $Port ..."
$exe = (Get-Process -Id $PID).Path   # gleicher PowerShell-Pfad,pwsh/powershell egal
$proc = Start-Process $exe -WindowStyle Hidden -PassThru -ArgumentList @(
  '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', $PSCommandPath, '-ServeOnly', '-Port', "$Port")
Start-Sleep -Seconds 2

try {
  $base = "http://localhost:$Port/"
  $files = @(
    'index.html', 'app.js', 'style.css', 'service-worker.js',
    'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/rezeptbuch.ico')
  $resp = @{}
  foreach ($f in $files) {
    try {
      $r = Invoke-WebRequest -UseBasicParsing -Uri ($base + $f)
      Check "Datei $f erreichbar (200)" ($r.StatusCode -eq 200)
      $resp[$f] = $r
    } catch { Check "Datei $f erreichbar (200)" $false }
  }
  if ($resp.Count -lt $files.Count) {
    Write-Host 'Abbruch: nicht alle Dateien erreichbar.' -ForegroundColor Red
    exit 1
  }

  $idx = $resp['index.html'].Content
  Check 'index: Schreibfehler-Fix ("Zucker messen")' ($idx -match 'Zucker messen')
  Check 'index: Manifest eingebunden' ($idx -match 'manifest\.webmanifest')

  $sw = $resp['service-worker.js'].Content
  $ver = [regex]::Match($sw, 'var CACHE = "([^"]+)"').Groups[1].Value
  Check 'service-worker: CACHE-Version gesetzt' ($ver -ne '')
  Write-Host "         SW-Version: $ver"

  $app = $resp['app.js'].Content
  Check 'app.js: localStorage-Anbindung' ($app -match 'localStorage')
  Check 'app.js: Service-Worker-Registrierung' ($app -match 'serviceWorker')

  try {
    $manTxt = [System.Text.Encoding]::UTF8.GetString([byte[]]$resp['manifest.webmanifest'].Content)
    $man = $manTxt | ConvertFrom-Json
    Check 'manifest: gueltiges JSON mit Name und Icons' ($man.name -and @($man.icons).Count -ge 2)
  } catch { Check 'manifest: gueltiges JSON mit Name und Icons' $false }

  # PNG/ICO-Magic-Bytes pruefen
  $png192 = [byte[]]$resp['icons/icon-192.png'].Content
  Check 'icon-192: PNG-Magic' ($png192.Length -gt 100 -and $png192[0] -eq 137 -and $png192[1] -eq 80)
  $png512 = [byte[]]$resp['icons/icon-512.png'].Content
  Check 'icon-512: PNG-Magic' ($png512.Length -gt 100 -and $png512[0] -eq 137 -and $png512[1] -eq 80)
  $ico = [byte[]]$resp['icons/rezeptbuch.ico'].Content
  Check 'rezeptbuch.ico: ICO-Magic' ($ico.Length -gt 100 -and $ico[0] -eq 0 -and $ico[1] -eq 0 -and $ico[2] -eq 1 -and $ico[3] -eq 0)
}
finally {
  if ($proc) { Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue }
}

if ($fail -eq 0) {
  Write-Host 'Regressionstest: alles OK.' -ForegroundColor Green
  exit 0
} else {
  Write-Host "Regressionstest: $fail Fehler." -ForegroundColor Red
  exit 1
}