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

$packPy = @'
import os, sys, zipfile
stage, zip_path = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
    for root, dirs, files in os.walk(stage):
        for name in files:
            full = os.path.join(root, name)
            rel = os.path.relpath(full, stage).replace("\\", "/")
            zf.write(full, rel)
'@
$pyFile = Join-Path $dist 'pack_zip.py'
Set-Content -Path $pyFile -Value $packPy -Encoding ASCII
python $pyFile $stage $zip
Remove-Item -Force $pyFile
Remove-Item -Recurse -Force $stage

Write-Host "packed $zip"
