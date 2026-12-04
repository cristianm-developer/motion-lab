$ErrorActionPreference = 'Stop'
$workspace = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
Push-Location $workspace
try {
  node .\evals\flair\prepare-hyperframes.mjs
  if ($LASTEXITCODE -ne 0) { throw 'Could not prepare local test assets.' }

  corepack pnpm exec hyperframes check .\evals\flair\hyperframes --json --no-cache
  if ($LASTEXITCODE -ne 0) { throw 'The isolated HyperFrames check failed.' }

  corepack pnpm exec hyperframes snapshot .\evals\flair\hyperframes --at 0,0.5,1.5 --no-end --json
  if ($LASTEXITCODE -ne 0) { throw 'The isolated HyperFrames snapshots failed.' }
}
finally {
  Pop-Location
}
