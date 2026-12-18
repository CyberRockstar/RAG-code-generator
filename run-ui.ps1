# Start backend (7860) + new frontend UI (8080) with one command.
# Usage:  .\run-ui.ps1
#         npm run ui

$ErrorActionPreference = "Stop"
$Root = $PSScriptRoot
$Frontend = Join-Path $Root "frontend"
$BackendPort = 7860
$FrontendPort = 8080

function Get-Python {
    $venvPy = Join-Path $Root ".venv\Scripts\python.exe"
    if (Test-Path $venvPy) { return $venvPy }
    return "python"
}

function Wait-ForPort([int]$Port, [int]$Seconds = 45) {
    1..$Seconds | ForEach-Object {
        if (Test-NetConnection -ComputerName 127.0.0.1 -Port $Port -InformationLevel Quiet -WarningAction SilentlyContinue) {
            return $true
        }
        Start-Sleep -Seconds 1
    }
    return $false
}

Write-Host ""
Write-Host "RAG Code Weaver — starting backend + UI" -ForegroundColor Cyan
Write-Host ""

if (-not (Test-Path $Frontend)) {
    throw "Frontend folder not found: $Frontend"
}

if (-not (Test-Path (Join-Path $Frontend "node_modules"))) {
    Write-Host "Installing frontend dependencies (first run)..." -ForegroundColor Yellow
    Push-Location $Frontend
    npm install
    Pop-Location
}

$py = Get-Python
Write-Host "Backend:  http://localhost:$BackendPort  ($py web.py)" -ForegroundColor Green
Write-Host "Frontend: http://localhost:$FrontendPort  (npm run dev)" -ForegroundColor Green
Write-Host ""

$backend = Start-Process `
    -FilePath $py `
    -ArgumentList "web.py" `
    -WorkingDirectory $Root `
    -PassThru `
    -WindowStyle Minimized

if (-not (Wait-ForPort $BackendPort)) {
    if ($backend -and -not $backend.HasExited) {
        Stop-Process -Id $backend.Id -Force -ErrorAction SilentlyContinue
    }
    throw "Backend did not start on port $BackendPort. Check GROQ_API_KEY in .env and try again."
}

Write-Host "Backend is already running. Starting frontend..." -ForegroundColor Cyan
Write-Host "Press Ctrl+C here to stop the frontend (backend window will close too)." -ForegroundColor DarkGray
Write-Host ""

Push-Location $Frontend
try {
    npm run dev -- --port $FrontendPort --host
}
finally {
    Pop-Location
    if ($backend -and -not $backend.HasExited) {
        Write-Host "Stopping backend..." -ForegroundColor DarkGray
        Stop-Process -Id $backend.Id -Force -ErrorAction SilentlyContinue
    }
}
