$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$dist = Join-Path $root 'dist'
$stage = Join-Path $dist 'stage'
$zip = Join-Path $dist 'super-hero-tap.zip'

if (Test-Path $dist) {
  Remove-Item -Recurse -Force $dist
}
New-Item -ItemType Directory -Force -Path $stage | Out-Null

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
  Copy-Item -Path $src -Destination (Join-Path $stage $item) -Recurse -Force
}

if (Test-Path $zip) {
  Remove-Item -Force $zip
}
Compress-Archive -Path (Join-Path $stage '*') -DestinationPath $zip -Force
Remove-Item -Recurse -Force $stage

Write-Host "packed $zip"
