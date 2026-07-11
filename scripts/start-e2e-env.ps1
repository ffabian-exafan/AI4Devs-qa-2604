# Script de arranque del entorno E2E — LTI
# Uso: .\scripts\start-e2e-env.ps1

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot

Write-Host "=== LTI E2E Environment ===" -ForegroundColor Cyan

# 1. PostgreSQL via Docker
Write-Host "[1/5] Levantando PostgreSQL..." -ForegroundColor Yellow
Set-Location $root
docker-compose up -d
if ($LASTEXITCODE -ne 0) { Write-Error "docker-compose falló" }

# 2. Prisma migrate + seed
Write-Host "[2/5] Aplicando migraciones y seed..." -ForegroundColor Yellow
Set-Location "$root\backend"
npx prisma generate
npx prisma migrate deploy
if ($LASTEXITCODE -ne 0) { npx prisma migrate dev --name init --skip-seed }
npx ts-node prisma/seed.ts
if ($LASTEXITCODE -ne 0) { Write-Warning "Seed puede haber fallado si datos ya existen" }

# 3. Backend
Write-Host "[3/5] Iniciando backend en puerto 3010..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\backend'; npm run dev" -WindowStyle Minimized

# 4. Frontend
Write-Host "[4/5] Iniciando frontend en puerto 3000..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend'; npm start" -WindowStyle Minimized

# 5. Health checks
Write-Host "[5/5] Esperando servicios..." -ForegroundColor Yellow
Set-Location $root
$maxAttempts = 30
$attempt = 0
$backendReady = $false
$frontendReady = $false

while ($attempt -lt $maxAttempts -and (-not $backendReady -or -not $frontendReady)) {
    Start-Sleep -Seconds 3
    $attempt++

    if (-not $backendReady) {
        try {
            $r = Invoke-WebRequest -Uri "http://localhost:3010" -UseBasicParsing -TimeoutSec 2
            if ($r.StatusCode -eq 200) { $backendReady = $true; Write-Host "  Backend OK" -ForegroundColor Green }
        } catch {}
    }

    if (-not $frontendReady) {
        try {
            $r = Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing -TimeoutSec 2
            if ($r.StatusCode -eq 200) { $frontendReady = $true; Write-Host "  Frontend OK" -ForegroundColor Green }
        } catch {}
    }
}

if ($backendReady -and $frontendReady) {
    Write-Host "`nEntorno E2E listo. Ejecutar: npm run cypress:open" -ForegroundColor Green
} else {
    Write-Warning "Timeout esperando servicios. Verificar manualmente."
}
