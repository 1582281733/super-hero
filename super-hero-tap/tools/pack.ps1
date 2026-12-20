$ErrorActionPreference = 'Stop'

$scriptDir = $PSScriptRoot
if (-not $scriptDir) {
  $scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
}
$root = Split-Path -Parent $scriptDir
$dist = Join-Path $root 'dist'
$stage = Join-Path $dist 'stage'
$zip = Join-Path $dist 'super-hero-tap.zip'
$zipTemp = Join-Path $dist 'super-hero-tap.zip.tmp'

$copyItems = @(
  'game.js',
  'game.json',
  'project.config.json',
  'js',
  'images',
  'audio'
)

foreach ($item in $copyItems) {
  $src = Join-Path $root $item
  if (-not (Test-Path $src)) {
    throw "missing pack input: $src"
  }
}

New-Item -ItemType Directory -Force -Path $stage | Out-Null
if (Test-Path $stage) {
  Get-ChildItem -Force $stage | Remove-Item -Recurse -Force
}
if (Test-Path $zipTemp) {
  Remove-Item -Force $zipTemp
}

foreach ($item in $copyItems) {
  $src = Join-Path $root $item
  Copy-Item -Path $src -Destination (Join-Path $stage $item) -Recurse -Force
}

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$zipStream = [System.IO.File]::Open($zipTemp, [System.IO.FileMode]::Create)
$archive = New-Object System.IO.Compression.ZipArchive($zipStream, [System.IO.Compression.ZipArchiveMode]::Create)
try {
  $stageFull = (Resolve-Path $stage).Path
  Get-ChildItem -Path $stageFull -Recurse -File | ForEach-Object {
    $rel = $_.FullName.Substring($stageFull.Length).TrimStart('\', '/').Replace('\', '/')
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
      $archive,
      $_.FullName,
      $rel,
      [System.IO.Compression.CompressionLevel]::Optimal
    ) | Out-Null
  }
}
finally {
  $archive.Dispose()
  $zipStream.Dispose()
}

$check = [System.IO.Compression.ZipFile]::OpenRead($zipTemp)
try {
  $names = @($check.Entries | ForEach-Object { $_.FullName })
}
finally {
  $check.Dispose()
}

if ($names -notcontains 'game.js' -or $names -notcontains 'game.json' -or $names -notcontains 'project.config.json') {
  Remove-Item -Force $zipTemp
  throw 'packed zip is missing game.js, game.json, or project.config.json at the root'
}

if (Test-Path $zip) {
  Remove-Item -Force $zip
}
Move-Item -Force $zipTemp $zip
Remove-Item -Recurse -Force $stage

Write-Host "packed $zip"
