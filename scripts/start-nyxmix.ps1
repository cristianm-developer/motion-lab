$ErrorActionPreference = 'Stop'

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$nyxmixRoot = Join-Path $repoRoot 'assets\library\nyxmix'
$pythonExe = Join-Path $nyxmixRoot '.venv\Scripts\python.exe'
$dataRoot = Join-Path $repoRoot '.local-data\nyxmix'

if (-not (Test-Path (Join-Path $nyxmixRoot 'node_modules'))) {
    throw "NyxMix dependencies are missing. Run npm ci in $nyxmixRoot"
}
if (-not (Test-Path $pythonExe)) {
    throw "NyxMix Python environment is missing: $pythonExe"
}
New-Item -ItemType Directory -Force -Path $dataRoot | Out-Null

$env:HOST = '127.0.0.1'
$env:PORT = '3950'
$env:NYXMIX_DATA = $dataRoot
$env:KLANG_WHISPER_MODEL = 'small'
$env:KLANG_PYTHON = $pythonExe

Push-Location $nyxmixRoot
try {
    npm start
}
finally {
    Pop-Location
}
