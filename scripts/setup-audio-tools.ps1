$ErrorActionPreference = 'Stop'

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$nyxmixRoot = Join-Path $repoRoot 'assets\library\nyxmix'
$whisperxRoot = Join-Path $repoRoot 'assets\library\whisperx'
$python312 = 'C:\Python312\python.exe'
if (-not (Test-Path $python312)) {
    $launcher = Get-Command py -ErrorAction SilentlyContinue
    if ($launcher) { $python312 = (& py -3.12 -c "import sys; print(sys.executable)").Trim() }
}
if (-not (Test-Path $python312)) { throw 'Python 3.12 is required for the vendored WhisperX version.' }
if (-not (Get-Command uv -ErrorAction SilentlyContinue)) { throw 'Install uv first: https://docs.astral.sh/uv/' }

# NyxMix's optional local ASR backend. Pin PyAV to the tested compatible version.
Push-Location $nyxmixRoot
try {
    if (-not (Test-Path '.venv\Scripts\python.exe')) { uv venv --python $python312 .venv }
    uv pip install --python '.venv\Scripts\python.exe' --index-url https://pypi.org/simple --exclude-newer 2029-01-01T00:00:00Z 'faster-whisper==1.2.1' 'av==15.1.0'
    npm ci
}
finally { Pop-Location }

# WhisperX CPU build avoids the workstation's limited NVIDIA VRAM.
Push-Location $whisperxRoot
try {
    if (-not (Test-Path '.venv\Scripts\python.exe')) { uv venv --python $python312 .venv }
    $cpuIndex = 'https://download.pytorch.org/whl/cpu'
    $pypi = 'https://pypi.org/simple'
    uv pip install --python '.venv\Scripts\python.exe' --index-url $cpuIndex --extra-index-url $pypi --index-strategy unsafe-best-match --exclude-newer 2029-01-01T00:00:00Z 'torch==2.8.0+cpu' 'torchvision==0.23.0+cpu' 'torchaudio==2.8.0+cpu'
    uv pip install --python '.venv\Scripts\python.exe' --index-url $cpuIndex --extra-index-url $pypi --index-strategy unsafe-best-match --exclude-newer 2029-01-01T00:00:00Z 'av==15.1.0' -e .
    # The project declares a broad torchaudio range; restore the wheel matching pinned torch.
    uv pip install --python '.venv\Scripts\python.exe' --index-url $cpuIndex --extra-index-url $pypi --index-strategy unsafe-best-match --exclude-newer 2029-01-01T00:00:00Z 'torchaudio==2.8.0+cpu'
    & '.venv\Scripts\python.exe' -c "import torch, torchaudio; from importlib.metadata import version; import whisperx; print('WhisperX', version('whisperx'), 'torch', torch.__version__, 'torchaudio', torchaudio.__version__, 'cuda', torch.cuda.is_available())"
    if ($LASTEXITCODE -ne 0) { throw 'WhisperX CPU runtime validation failed.' }
    $nltkData = Join-Path $repoRoot '.local-data\nltk'
    New-Item -ItemType Directory -Force -Path $nltkData | Out-Null
    & '.venv\Scripts\python.exe' -m nltk.downloader -d $nltkData punkt_tab
    if ($LASTEXITCODE -ne 0) { throw 'Could not download WhisperX sentence-boundary data.' }
}
finally { Pop-Location }

Write-Host 'Audio tools installed. Start NyxMix with scripts/start-nyxmix.ps1.'
