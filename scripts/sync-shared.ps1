<#
.SYNOPSIS
  Sincroniza los archivos compartidos entre Plataforma-Ingles (fuente) y Plataforma-Japones.
.DESCRIPTION
  Ambas plataformas son clones gemelos: estos archivos deben ser idénticos en los dos repos.
  Tras editar uno aquí, ejecuta este script para propagarlo a la de japonés (y verifica con git diff).
  NO se sincroniza gamificationService.ts (las insignias difieren por idioma) ni seeds/contenido.
#>
param([switch]$DryRun)

$src = Split-Path -Parent $PSScriptRoot
$dst = Join-Path (Split-Path -Parent $src) "Plataforma-Japones"

$files = @(
  "server/src/services/srsService.ts",
  "server/src/middlewares/security.ts",
  "client/public/sw.js",
  "client/src/components/InstallPrompt.tsx",
  "client/src/components/LessonPlayer.tsx"
)

foreach ($rel in $files) {
  $from = Join-Path $src $rel
  $to = Join-Path $dst $rel
  if (-not (Test-Path $from)) { Write-Warning "No existe en origen: $rel"; continue }
  $same = (Test-Path $to) -and ((Get-FileHash $from).Hash -eq (Get-FileHash $to).Hash)
  if ($same) {
    Write-Host "OK (ya sincronizado) $rel"
  } elseif ($DryRun) {
    Write-Host "PENDIENTE $rel"
  } else {
    Copy-Item $from $to -Force
    Write-Host "Sincronizado $rel"
  }
}
Write-Host "Destino: $dst"
