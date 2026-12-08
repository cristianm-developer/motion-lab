$ErrorActionPreference = 'Stop'

$root = (Get-Location).Path
$dist = Join-Path $root 'dist'
New-Item -ItemType Directory -Force -Path $dist | Out-Null
$archivePath = Join-Path $dist 'remotion-motion-lab.zip'

$files = [System.Collections.Generic.List[System.IO.FileInfo]]::new()
foreach ($relative in @('AGENTS.md', '.gitignore', 'README.md', 'package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml', 'tsconfig.json')) {
  $candidate = Join-Path $root $relative
  if (Test-Path -LiteralPath $candidate -PathType Leaf) {
    $files.Add((Get-Item -LiteralPath $candidate))
  }
}

foreach ($folder in @('src', 'scripts', 'hyperframes')) {
  $folderPath = Join-Path $root $folder
  Get-ChildItem -LiteralPath $folderPath -Recurse -File -Force |
    Where-Object {
      $_.FullName -notmatch '[\\/]node_modules[\\/]' -and
      $_.FullName -notmatch '[\\/]\.hyperframes[\\/]' -and
      $_.FullName -notmatch '[\\/]hyperframes[\\/](?:assets[\\/])?motion-lab\.mp4$'
    } |
    ForEach-Object { $files.Add($_) }
}

$renderPath = Join-Path $root 'renders\motion-lab.mp4'
if (-not (Test-Path -LiteralPath $renderPath -PathType Leaf)) {
  throw 'Missing renders/motion-lab.mp4. Run `corepack pnpm render` first.'
}
$files.Add((Get-Item -LiteralPath $renderPath))

Add-Type -AssemblyName System.IO.Compression.FileSystem
if (Test-Path -LiteralPath $archivePath -PathType Leaf) {
  Remove-Item -LiteralPath $archivePath
}
$zip = [System.IO.Compression.ZipFile]::Open($archivePath, [System.IO.Compression.ZipArchiveMode]::Create)
try {
  foreach ($file in $files) {
    $relativePath = [System.IO.Path]::GetRelativePath($root, $file.FullName).Replace('\', '/')
    $entryName = "remotion-motion-lab/$relativePath"
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
      $zip,
      $file.FullName,
      $entryName,
      [System.IO.Compression.CompressionLevel]::Optimal
    ) | Out-Null
  }
}
finally {
  $zip.Dispose()
}

$verify = [System.IO.Compression.ZipFile]::OpenRead($archivePath)
try {
  $entryCount = $verify.Entries.Count
  if (-not ($verify.Entries.FullName -contains 'remotion-motion-lab/renders/motion-lab.mp4')) {
    throw 'The package archive does not contain the Remotion render.'
  }
}
finally {
  $verify.Dispose()
}

$result = Get-Item -LiteralPath $archivePath
Write-Output "Created $($result.FullName) ($entryCount files, $([math]::Round($result.Length / 1MB, 1)) MB)."
