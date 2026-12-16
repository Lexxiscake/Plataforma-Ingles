<#
.SYNOPSIS
  Despliega Plataforma-Ingles en la Raspberry Pi por SSH (clave pública).
  Uso:  powershell -ExecutionPolicy Bypass -File scripts\deploy-from-pc.ps1
        powershell -ExecutionPolicy Bypass -File scripts\deploy-from-pc.ps1 -HostName 192.168.1.79 -User pi
.DESCRIPTION
  1. Si no tienes clave SSH, la genera (sin passphrase) y te pide la contraseña
     UNA sola vez para instalar la clave pública en la Pi.
  2. Empaqueta el código (sin node_modules/dist/datos/.env) y lo copia por SCP.
     El .env de la Pi NO se toca: los secretos actuales se conservan.
  3. En la Pi ejecuta scripts/deploy-prod.sh (build Docker de producción + health check).
#>
param(
  [string]$HostName = "servidor.local",
  [string]$User = "panfilo",
  [string]$RemoteDir = "Plataforma-Ingles",
  [int]$AppPort = 4001
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$sshDir = Join-Path $env:USERPROFILE '.ssh'
$key = Join-Path $sshDir 'id_ed25519'
$pub = "$key.pub"
$target = "${User}@${HostName}"

function Test-KeyAuth {
  ssh -o BatchMode=yes -o ConnectTimeout=6 -o PreferredAuthentications=publickey $target 'exit 0' 2>$null | Out-Null
  return $LASTEXITCODE -eq 0
}

Write-Host "==> Objetivo: $target :~/$RemoteDir"

# 1) Clave SSH
if (-not (Test-Path $key)) {
  Write-Host "==> Generando par de claves ed25519 sin passphrase…"
  New-Item -ItemType Directory -Force $sshDir | Out-Null
  # cmd.exe para que -N "" llegue como cadena vacía de verdad (PowerShell la pierde).
  cmd.exe /c "ssh-keygen -t ed25519 -f `"$key`" -N `"`" -C lukal@plataforma-japones" | Out-Null
  if (-not (Test-Path $key)) { throw 'ssh-keygen falló.' }
}

if (-not (Test-KeyAuth)) {
  Write-Host "==> Sin acceso por clave todavía. Instalaré la clave pública (pedirá la contraseña de la Pi una vez)…"
  $secure = Read-Host "Contraseña SSH de $User@$HostName" -AsSecureString
  $plain = [System.Net.NetworkCredential]::new('', $secure).Password
  $askpass = Join-Path $env:TEMP "english-askpass-$PID.cmd"
  try {
    Set-Content -Path $askpass -Value "@echo $plain" -Encoding ascii
    $env:SSH_ASKPASS = $askpass
    $env:SSH_ASKPASS_REQUIRE = 'force'
    Get-Content $pub | ssh -o StrictHostKeyChecking=accept-new -o PreferredAuthentications=password -o PubkeyAuthentication=no $target `
      "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys && echo CLAVE_INSTALADA"
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo instalar la clave pública (¿contraseña incorrecta?).' }
  } finally {
    Remove-Item $askpass -Force -ErrorAction SilentlyContinue
    Remove-Variable plain -ErrorAction SilentlyContinue
    $env:SSH_ASKPASS_REQUIRE = $null
  }
  if (-not (Test-KeyAuth)) { throw 'La clave se instaló pero el acceso por clave sigue fallando. Revisa ~/.ssh/authorized_keys en la Pi.' }
  Write-Host "==> Acceso por clave OK (no se volverá a pedir la contraseña)."
} else {
  Write-Host "==> Acceso por clave ya configurado."
}

# 2) Empaquetar código (nunca node_modules, dist, datos ni .env)
$tarball = Join-Path $env:TEMP "english-deploy.tar.gz"
Write-Host "==> Empaquetando código…"
Push-Location $root
try {
  if (Test-Path $tarball) { Remove-Item $tarball -Force }
  tar.exe -czf $tarball --exclude=.git --exclude=node_modules --exclude=dist --exclude=data --exclude=.env --exclude='*.log' .
  if ($LASTEXITCODE -ne 0) { throw 'tar falló.' }
} finally { Pop-Location }
Write-Host ("    " + [math]::Round((Get-Item $tarball).Length / 1MB, 2) + " MB")

# 3) Copiar y desplegar en la Pi
Write-Host "==> Copiando a la Pi por SCP…"
scp -q $tarball "${target}:~/english-deploy.tar.gz"
if ($LASTEXITCODE -ne 0) { throw 'SCP falló.' }

Write-Host "==> Desplegando en la Pi (build Docker: puede tardar varios minutos)…"
ssh $target "mkdir -p ~/$RemoteDir && tar -xzf ~/english-deploy.tar.gz -C ~/$RemoteDir && cd ~/$RemoteDir && APP_PORT=$AppPort bash scripts/deploy-prod.sh"
if ($LASTEXITCODE -ne 0) {
  Write-Warning "El despliegue falló. Logs: ssh $target 'cd ~/$RemoteDir && docker compose -f docker-compose.prod.yml logs --tail=80 app'"
  Write-Warning "Para volver al modo desarrollo: ssh $target 'cd ~/$RemoteDir && docker compose up -d'"
  exit 1
}

Write-Host ""
Write-Host "==> Listo. Abre http://192.168.1.79:$AppPort"
